package com.harlemhustler.frogger;

import java.util.Locale;

final class SortPaths {
    static String normalized(String text) { return text.toLowerCase(Locale.ROOT).replaceAll("[_-]+", " ").replaceAll("\\s+", " ").trim(); }
    static String[] checked(String path) {
        String[] parts = path.split("/", -1);
        if (parts.length != 2) throw new IllegalArgumentException("Invalid output path");
        for (String part : parts) {
            if (part.isEmpty() || part.equals(".") || part.equals("..") || part.indexOf('\\') >= 0 || part.indexOf('\0') >= 0 || part.length() > 240)
                throw new IllegalArgumentException("Invalid output name");
        }
        return parts;
    }
    static String candidate(String name, int counter) {
        if (counter == 1) return name;
        int dot = name.lastIndexOf('.');
        if (dot < 1) return name + "_" + counter;
        return name.substring(0, dot) + "_" + counter + name.substring(dot);
    }
}
