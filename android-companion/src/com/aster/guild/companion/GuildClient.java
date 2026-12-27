package com.aster.guild.companion;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

final class GuildClient {
    private final URI origin;
    private final String token;

    GuildClient(String endpoint, String token) {
        origin = GuildEndpoint.parse(endpoint);
        if (!token.matches("[a-f0-9]{64}")) throw new IllegalArgumentException("Enter the 64-character pairing token.");
        this.token = token;
    }

    JSONObject floor() throws Exception {
        JSONObject data = call("floor", null);
        if (data.optInt("version") != 1 || data.optJSONArray("tasks") == null ||
            data.optJSONArray("desks") == null) throw new IOException("This desktop is not running a compatible Guild bridge.");
        return data;
    }

    JSONObject call(String route, JSONObject body) throws Exception {
        if (!(route.equals("floor") || route.equals("task") || route.equals("file") || route.equals("review"))) {
            throw new IllegalArgumentException("Unknown Guild action.");
        }
        HttpsURLConnection conn = (HttpsURLConnection) origin.resolve("/guild/v1/" + route).toURL().openConnection();
        try {
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(7000);
            conn.setReadTimeout(8000);
            conn.setUseCaches(false);
            conn.setRequestProperty("Authorization", "Bearer " + token);
            conn.setRequestProperty("Accept", "application/json");
            if (body != null) {
                byte[] bytes = body.toString().getBytes(StandardCharsets.UTF_8);
                conn.setRequestMethod("POST");
                conn.setDoOutput(true);
                conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                conn.setFixedLengthStreamingMode(bytes.length);
                try (OutputStream output = conn.getOutputStream()) { output.write(bytes); }
            }
            int code = conn.getResponseCode();
            if (code == 401) throw new IOException("Pairing denied. Check the desktop token.");
            if (code >= 300 && code < 400) throw new IOException("The desktop returned a redirect. No redirect was followed.");
            if (code != 200) throw new IOException("Guild desktop could not complete the request (" + code + ").");
            String content = conn.getContentType();
            if (content == null || !content.toLowerCase(java.util.Locale.ROOT).startsWith("application/json")) {
                throw new IOException("This address did not return Guild data.");
            }
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            try (InputStream input = conn.getInputStream()) {
                byte[] buffer = new byte[4096];
                int n;
                while ((n = input.read(buffer)) != -1) {
                    if (bytes.size() + n > 850000) throw new IOException("The desktop response is too large.");
                    bytes.write(buffer, 0, n);
                }
            }
            JSONObject data = new JSONObject(new String(bytes.toByteArray(), StandardCharsets.UTF_8));
            if (data.has("error")) throw new IOException(data.optString("error", "Guild desktop declined the request."));
            return data;
        } finally { conn.disconnect(); }
    }
}
