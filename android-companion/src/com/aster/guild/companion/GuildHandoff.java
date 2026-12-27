package com.aster.guild.companion;

/** Holds one untrusted, session-only handoff. Never sends a desktop request. */
final class GuildHandoff {
    static final String PLAIN_TEXT = "text/plain";
    private static final int LIMIT = 3000;
    private String text;
    private boolean error;

    void offer(CharSequence raw) {
        // Reject long input instead of silently dropping the sender's constraints.
        if (raw == null || raw.length() == 0 || raw.length() > LIMIT) {
            error = true;
            return;
        }
        String clean = raw.toString().replace("\r\n", "\n").replace('\r', '\n');
        if (clean.trim().isEmpty() || clean.codePoints().anyMatch(c -> Character.isISOControl(c) && c != '\n' && c != '\t')) {
            error = true;
            return;
        }
        text = clean.trim();
        error = false;
    }

    boolean hasError() { return error; }
    boolean hasText() { return text != null; }
    String text() { return text; }

    String accept(String shown) {
        if (text == null || !text.equals(shown)) return null;
        String accepted = text;
        discard();
        return accepted;
    }

    void discard() { text = null; error = false; }
}
