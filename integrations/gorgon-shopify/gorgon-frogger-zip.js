/* Bounded ZIP sources for Frogger. DEFLATE: vendored fflate 0.8.3 (MIT). */
(() => {
  const maxBytes=8*1024*1024,maxFiles=20;
  const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let n=0;n<8;n++)c=(c>>>1)^((c&1)?0xedb88320:0);return c>>>0;});
  const crc=(value,bytes)=>{for(const byte of bytes)value=(value>>>8)^table[(value^byte)&255];return value;};
  const zip=file=>/\.zip$/i.test(file.name);
  const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
  function nameOf(bytes){if(bytes.some(b=>b>127)){try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{throw Error('Use UTF-8 filenames in the ZIP.');}}return new TextDecoder().decode(bytes);}
  function safePath(value){const path=value.replaceAll('\\','/').replace(/^(\.\/)+/,'');if(!path||path.length>512||path.startsWith('/')||/[\x00-\x1f:]/.test(path)||path.split('/').some((part,i,parts)=>part==='..'||part==='.'||!part&&i!==parts.length-1))throw Error('ZIP contains an unsafe file path.');return path;}
  function index(bytes){
    const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let end=-1;
    for(let p=bytes.length-22;p>=Math.max(0,bytes.length-65557);p--)if(view.getUint32(p,true)===0x06054b50&&p+22+view.getUint16(p+20,true)===bytes.length){end=p;break;}
    if(end<0)throw Error('Invalid or incomplete ZIP archive.');
    const count=view.getUint16(end+10,true),start=view.getUint32(end+16,true),length=view.getUint32(end+12,true);
    if(view.getUint16(end+4,true)||view.getUint16(end+6,true)||view.getUint16(end+8,true)!==count)throw Error('Split ZIP archives are not supported.');
    if(count===65535||start===0xffffffff||length===0xffffffff)throw Error('ZIP64 archives are not supported.');
    if(count>1000||start+length>end)throw Error('ZIP directory is invalid or too large.');
    const entries=[],names=new Set();let position=start,total=0;
    for(let n=0;n<count;n++){
      if(position+46>start+length||view.getUint32(position,true)!==0x02014b50)throw Error('Invalid ZIP directory entry.');
      const flags=view.getUint16(position+8,true),method=view.getUint16(position+10,true),checksum=view.getUint32(position+16,true),compressed=view.getUint32(position+20,true),size=view.getUint32(position+24,true),nameLength=view.getUint16(position+28,true),extra=view.getUint16(position+30,true),comment=view.getUint16(position+32,true),offset=view.getUint32(position+42,true);
      if(position+46+nameLength+extra+comment>start+length)throw Error('Truncated ZIP entry.');
      const rawName=bytes.subarray(position+46,position+46+nameLength),path=safePath(nameOf(rawName));
      if(flags&1||flags&64)throw Error('Password-protected ZIPs are not supported.');
      if(view.getUint16(position+34,true)||size===0xffffffff||compressed===0xffffffff||offset===0xffffffff)throw Error('Split/ZIP64 entries are not supported.');
      if(((view.getUint32(position+38,true)>>>16)&0xf000)===0xa000)throw Error('ZIP symbolic links are not supported.');
      position+=46+nameLength+extra+comment;
      if(path.endsWith('/')||path.split('/').some(part=>part==='__MACOSX'||part==='.DS_Store'||part.startsWith('._')))continue;
      if(names.has(path))throw Error('ZIP repeats a file path: '+path);names.add(path);
      if(/\.zip$/i.test(path))throw Error('Nested ZIPs are not supported. Extract one level before uploading.');
      if(method===8&&!compressed)throw Error('Invalid empty DEFLATE stream.');
      if(![0,8].includes(method))throw Error('Unsupported ZIP compression method. Use standard ZIP/Deflate.');
      total+=size;if(total>maxBytes||entries.length>=maxFiles)throw Error('ZIP input supports at most 20 extracted files / 8 MiB.');
      if(offset+30>start||view.getUint32(offset,true)!==0x04034b50||view.getUint16(offset+8,true)!==method||view.getUint16(offset+6,true)!==flags)throw Error('ZIP local header does not match its directory.');
      const localName=view.getUint16(offset+26,true),localExtra=view.getUint16(offset+28,true),data=offset+30+localName+localExtra;
      if(localName!==rawName.length||!rawName.every((b,i)=>bytes[offset+30+i]===b)||data+compressed>start||method===0&&compressed!==size)throw Error('Invalid ZIP file data.');
      entries.push({path,size,compressed,data,method,checksum});
    }
    if(position!==start+length)throw Error('ZIP directory size mismatch.');
    return entries;
  }
  async function expand(files){
    if(!files.length||files.length>maxFiles||files.reduce((sum,file)=>sum+file.size,0)>maxBytes)throw Error('Choose up to 20 input files / 8 MiB.');
    const output=[];let total=0;
    for(const input of files){
      if(!zip(input)){total+=input.size;output.push(input);continue;}
      const bytes=new Uint8Array(await input.arrayBuffer()),entries=index(bytes);
      if(!entries.length)throw Error('ZIP contains no usable files.');
      for(const entry of entries){
        if(output.length>=maxFiles||total+entry.size>maxBytes)throw Error('Combined ZIP input supports at most 20 extracted files / 8 MiB.');
        const chunks=[];let actual=0,checksum=0xffffffff;
        const receive=chunk=>{actual+=chunk.length;if(actual>entry.size||total+actual>maxBytes)throw Error('ZIP expanded beyond its declared size or input limit.');checksum=crc(checksum,chunk);chunks.push(chunk.slice());};
        const data=bytes.subarray(entry.data,entry.data+entry.compressed);
        if(entry.method===0)receive(data);
        else{
          if(!window.fflate?.Inflate)throw Error('ZIP decoder unavailable. Reload Gorgon.');
          const decoder=new window.fflate.Inflate((chunk)=>receive(chunk));
          for(let i=0;i<data.length;i+=1024){decoder.push(data.subarray(i,i+1024),i+1024>=data.length);if(i&&i%65536===0)await tick();}
        }
        if(actual!==entry.size||((checksum^0xffffffff)>>>0)!==entry.checksum)throw Error('ZIP file is corrupt: '+entry.path);
        total+=actual;const name=entry.path.split('/').at(-1),type=/\.png$/i.test(name)?'image/png':/\.jpe?g$/i.test(name)?'image/jpeg':/\.webp$/i.test(name)?'image/webp':'application/octet-stream';
        const file=new File(chunks,name,{type});file.froggerRelativePath=(input.froggerRelativePath||input.name)+'/'+entry.path;file.froggerArchive={name:input.name,path:entry.path};file.froggerOriginalParent=input.froggerSource?.parent;output.push(file);await tick();
      }
    }
    if(output.length>maxFiles||total>maxBytes)throw Error('Combined input supports at most 20 files / 8 MiB.');
    return output;
  }
  window.GorgonFroggerZip={expand};
})();
