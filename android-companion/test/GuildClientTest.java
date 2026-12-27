package com.aster.guild.companion;

import java.io.IOException;
import org.json.JSONObject;

public final class GuildClientTest {
    private static final String TOKEN = "a".repeat(64), ID = "b".repeat(32);
    public static void main(String[] args) throws Exception {
        GuildClient client = new GuildClient(args[0], TOKEN);
        GuildClient denied = new GuildClient(args[0], "c".repeat(64));
        rejects("Pairing denied", denied::floor);
        check(client.floor().getJSONArray("tasks").length() == 0);
        JSONObject request = new JSONObject().put("id", ID).put("brief", "Adjust the sample README title.");
        check(client.call("task", request).getBoolean("ok"));
        check(client.call("task", request).getBoolean("ok"));
        check(client.floor().getJSONArray("tasks").length() == 1);
        JSONObject patch = new JSONObject().put("id", ID).put("delivery", "fixture");
        check(client.call("file", new JSONObject(patch.toString()).put("file", "sample.diff")).getString("text").equals("+ Guild fixture"));
        check(client.call("review", new JSONObject(patch.toString()).put("status", "changes").put("feedback", "Shorten it.")).getBoolean("ok"));
        check(client.call("review", new JSONObject(patch.toString()).put("status", "approved").put("feedback", "")).getBoolean("ok"));
        rejects("redirect", new GuildClient(args[1], TOKEN)::floor);
        System.out.println("Android companion transport passed against the Guild HTTPS fixture");
    }
    private static void rejects(String expected, Throwing op) throws Exception {
        try { op.run(); } catch (IOException e) {
            if (e.getMessage().contains(expected)) return;
            throw e;
        }
        throw new AssertionError("Expected failure: " + expected);
    }
    private static void check(boolean ok) { if (!ok) throw new AssertionError("Unexpected result"); }
    private interface Throwing { void run() throws Exception; }
}
