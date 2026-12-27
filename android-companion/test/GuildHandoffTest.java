package com.aster.guild.companion;

public final class GuildHandoffTest {
    public static void main(String[] args) {
        GuildHandoff queue = new GuildHandoff();
        check(!queue.hasText());
        queue.offer(" Keep the tests.\r\nNo push. ");
        check(queue.text().equals("Keep the tests.\nNo push."));
        String original = queue.text();
        queue.offer("x".repeat(3001));
        check(queue.hasError() && queue.text().equals(original));
        queue.offer(" \n ");
        check(queue.hasError() && queue.text().equals(original));
        queue.offer("x\u0000");
        check(queue.hasError() && queue.text().equals(original));
        queue.offer("Revised task");
        check(!queue.hasError() && queue.accept(original) == null);
        check(queue.accept("Revised task").equals("Revised task"));
        check(queue.accept("Revised task") == null);
        queue.offer("<script>not executed</script>");
        check(queue.text().equals("<script>not executed</script>"));
        queue.discard();
        check(!queue.hasText() && !queue.hasError());
        System.out.println("Guild handoff text, bounds, replacement and consume-once tests passed");
    }
    private static void check(boolean ok) { if (!ok) throw new AssertionError("Unexpected handoff state"); }
}
