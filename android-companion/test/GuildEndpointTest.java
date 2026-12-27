package com.aster.guild.companion;

public final class GuildEndpointTest {
    public static void main(String[] args) {
        allow(" https://DESKTOP.demo.ts.net:443/ ", "https://desktop.demo.ts.net");
        allow("https://desktop.demo.ts.net:8443", "https://desktop.demo.ts.net:8443");
        for (String invalid : new String[] {
            "http://desktop.demo.ts.net", "https://desktop.demo.ts.net:80", "https://desktop.demo.ts.net:99999",
            "https://desktop.demo.ts.net.example.org", "https://desktop.demo.ts.net@evil.com",
            "https://anyone@desktop.demo.ts.net", "https://127.0.0.1", "https://desktop.demo.ts.net/path",
            "https://desktop.demo.ts.net?url=https://evil.com", "https://desktop.demo.ts.net/#secret",
            "//desktop.demo.ts.net", "file:///path"
        }) {
            try { GuildEndpoint.parse(invalid); } catch (IllegalArgumentException expected) { continue; }
            throw new AssertionError("Accepted " + invalid);
        }
        System.out.println("Private Guild address validation passed");
    }
    private static void allow(String input, String expected) {
        String actual = GuildEndpoint.parse(input).toString();
        if (!actual.equals(expected)) throw new AssertionError(input + " resolved to " + actual);
    }
}
