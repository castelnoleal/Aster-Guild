package com.aster.guild.companion;

import java.net.URI;
import java.util.Locale;

final class GuildEndpoint {
    private GuildEndpoint() {}

    static URI parse(String input) {
        URI url = URI.create(input.trim());
        String host = url.getHost();
        String path = url.getRawPath();
        if (!"https".equalsIgnoreCase(url.getScheme()) || host == null ||
            !host.toLowerCase(Locale.ROOT).matches("[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\.ts\\.net") ||
            url.getRawUserInfo() != null || url.getRawQuery() != null || url.getRawFragment() != null ||
            !(path.isEmpty() || "/".equals(path)) || (url.getPort() != -1 && url.getPort() != 443 && (url.getPort() < 1024 || url.getPort() > 65535))) {
            throw new IllegalArgumentException("Use the private desktop HTTPS address, such as https://desktop.tailnet.ts.net.");
        }
        return URI.create("https://" + host.toLowerCase(Locale.ROOT) + (url.getPort() == -1 || url.getPort() == 443 ? "" : ":" + url.getPort()));
    }
}
