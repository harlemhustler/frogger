package com.harlemhustler.frogger;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.util.Base64;
import androidx.documentfile.provider.DocumentFile;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.*;

final class FolderStore {
    private static final int LIMIT = 8 * 1024 * 1024;
    private final Context context;
    private final SharedPreferences prefs;
    FolderStore(Context context) { this.context=context; prefs=context.getSharedPreferences("frogger-folders",Context.MODE_PRIVATE); }
    JSONObject remember(Uri uri, boolean writable) throws Exception {
        DocumentFile folder=DocumentFile.fromTreeUri(context,uri);
        if(folder==null || !folder.isDirectory() || !folder.canRead() || (writable && !folder.canWrite())) throw new Exception("This folder does not grant the required access.");
        String id=UUID.randomUUID().toString();
        prefs.edit().putString(id,uri.toString()).putString("last",uri.toString()).apply();
        return new JSONObject().put("id",id).put("name",folder.getName()==null?"Device folder":folder.getName()).put("native",true).put("device",true);
    }
    Uri last() { String last=prefs.getString("last",null); return last==null?null:Uri.parse(last); }
    private DocumentFile resolve(String id, boolean writable) throws Exception {
        UUID.fromString(id);
        String raw=prefs.getString(id,null);
        if(raw==null) throw new Exception("Choose the device folder again.");
        DocumentFile folder=DocumentFile.fromTreeUri(context,Uri.parse(raw));
        if(folder==null || !folder.exists() || !folder.canRead() || (writable&&!folder.canWrite())) throw new Exception("Device folder access expired. Choose it again.");
        return folder;
    }
    private byte[] read(DocumentFile file) throws Exception {
        try(InputStream input=context.getContentResolver().openInputStream(file.getUri()); ByteArrayOutputStream output=new ByteArrayOutputStream()) {
            if(input==null)throw new Exception("Cannot read "+file.getName());
            byte[] buffer=new byte[32768]; int count;
            while((count=input.read(buffer))!=-1){output.write(buffer,0,count);if(output.size()>LIMIT)throw new Exception("Images must total at most 8 MiB.");}
            return output.toByteArray();
        }
    }
    JSONObject readFiles(String id) throws Exception {
        JSONArray files=new JSONArray(); int[] total={0};
        scan(resolve(id,false),files,total,new HashSet<>());
        if(files.length()==0)throw new Exception("This folder contains no supported images.");
        return new JSONObject().put("files",files);
    }
    private void scan(DocumentFile folder, JSONArray files, int[] total, Set<String> visited) throws Exception {
        if(!visited.add(folder.getUri().toString()))return;
        for(DocumentFile child:folder.listFiles()){
            String name=child.getName(); if(name==null||name.startsWith("."))continue;
            if(child.isDirectory()){if(!SortPaths.normalized(name).equals("no bg"))scan(child,files,total,visited);continue;}
            if(!name.toLowerCase(Locale.ROOT).matches(".*\\.(png|jpe?g|webp)$"))continue;
            String stem=SortPaths.normalized(name.replaceFirst("\\.[^.]+$",""));
            if(stem.matches("(?:.* )?(?:nobg|no bg)$"))continue;
            if(files.length()>=20)throw new Exception("Choose at most 20 images.");
            byte[] data=read(child);total[0]+=data.length;
            if(total[0]>LIMIT)throw new Exception("Images must total at most 8 MiB.");
            files.put(new JSONObject().put("name",name).put("data",Base64.encodeToString(data,Base64.NO_WRAP)));
        }
    }
    JSONObject writeFiles(String id, JSONArray files) throws Exception {
        DocumentFile root=resolve(id,true);
        if(files.length()>20)throw new Exception("At most 20 outputs are allowed.");
        Map<String,DocumentFile> existing=new HashMap<>();
        for(DocumentFile child:root.listFiles())if(child.isDirectory()&&child.getName()!=null){
            String key=SortPaths.normalized(child.getName());
            if(existing.put(key,child)!=null)throw new Exception("Multiple matching destination folders: "+child.getName());
        }
        List<JSONObject> ordered=new ArrayList<>(); int total=0;
        for(int i=0;i<files.length();i++){
            JSONObject file=files.getJSONObject(i);SortPaths.checked(file.getString("path"));
            total+=Base64.decode(file.getString("data"),Base64.DEFAULT).length;
            if(total>LIMIT)throw new Exception("Outputs must total at most 8 MiB.");ordered.add(file);
        }
        ordered.sort(Comparator.comparingInt(file->{try{return existing.containsKey(SortPaths.normalized(SortPaths.checked(file.getString("path"))[0]))?0:1;}catch(Exception e){return 1;}}));
        JSONArray successes=new JSONArray(),errors=new JSONArray();
        for(JSONObject file:ordered){
            String path=file.getString("path");
            try{
                String[] parts=SortPaths.checked(path);String key=SortPaths.normalized(parts[0]);
                DocumentFile folder=existing.get(key);
                if(folder==null){folder=root.createDirectory(parts[0]);if(folder==null)throw new Exception("Cannot create "+parts[0]);existing.put(key,folder);}
                byte[] bytes=Base64.decode(file.getString("data"),Base64.DEFAULT);
                int counter=1;String name;DocumentFile collision;
                do{name=SortPaths.candidate(parts[1],counter++);collision=folder.findFile(name);
                    if(collision!=null&&collision.isFile()&&collision.length()==bytes.length&&Arrays.equals(read(collision),bytes))break;
                }while(collision!=null);
                if(collision==null){
                    String lower=name.toLowerCase(Locale.ROOT),mime=lower.endsWith(".png")?"image/png":lower.endsWith(".webp")?"image/webp":"image/jpeg";
                    DocumentFile created=folder.createFile(mime,name);
                    if(created==null)throw new Exception("Cannot create output image.");
                    try{
                        try(OutputStream output=context.getContentResolver().openOutputStream(created.getUri(),"w")){if(output==null)throw new Exception("Cannot open output image.");output.write(bytes);output.flush();}
                        if(!Arrays.equals(read(created),bytes))throw new Exception("Saved image verification failed.");
                    }catch(Exception e){created.delete();throw e;}
                }
                successes.put(new JSONObject().put("path",folder.getName()+"/"+name));
            }catch(Exception e){errors.put(new JSONObject().put("path",path).put("error",e.getMessage()==null?"Device save failed":e.getMessage()));}
        }
        return new JSONObject().put("saved",successes.length()).put("successes",successes).put("errors",errors);
    }
}
