package com.harlemhustler.frogger;
import org.junit.Test;
import static org.junit.Assert.*;
public class SortPathsTest {
    @Test public void equivalentFolders() { assertEquals(SortPaths.normalized("Navy_Blue"), SortPaths.normalized("Navy-Blue")); }
    @Test public void safeNestedOutput() { assertArrayEquals(new String[]{"Baby Blue","Bear.png"}, SortPaths.checked("Baby Blue/Bear.png")); }
    @Test public void uniqueNamesPreserveExtension() { assertEquals("Bear_2.png", SortPaths.candidate("Bear.png",2)); }
    @Test public void pathsCannotEscapeSelection() {
        for(String path:new String[]{"../a.png","a/../../b.png","/a.png","a/..","a\\b/c.png","a/"}) {
            try { SortPaths.checked(path); fail(path); } catch(IllegalArgumentException expected) {}
        }
    }
}
