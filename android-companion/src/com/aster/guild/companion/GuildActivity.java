package com.aster.guild.companion;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Bundle;
import android.text.InputFilter;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Consumer;
import javax.net.ssl.SSLException;
import org.json.JSONArray;
import org.json.JSONObject;

public final class GuildActivity extends Activity {
    private static final int INK = Color.rgb(255, 236, 230), ROSE = Color.rgb(255, 155, 155);
    private static final String ROOM = "file:///android_asset/guild.html";
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private LinearLayout root, page;
    private TextView status;
    private boolean busy, inRoom, deferredShare;
    private WebView room;
    private GuildClient client;
    private JSONObject snapshot;
    private String pendingId, pendingBrief;
    private String draft = "";
    private final GuildHandoff handoff = new GuildHandoff();

    private String connectionLabel() {
        return client == null ? "Offline preview · No device paired" : "Paired · Live desktop";
    }

    private void readHandoff(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction()) || !GuildHandoff.PLAIN_TEXT.equals(intent.getType())) return;
        try {
            handoff.offer(intent.getCharSequenceExtra(Intent.EXTRA_TEXT));
        } catch (RuntimeException malformedExtras) {
            handoff.offer(null);
        }
        // Never replay the external payload if Android recreates this Activity.
        setIntent(new Intent(Intent.ACTION_MAIN));
    }

    @Override public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        readHandoff(intent);
        if (!busy) home(connectionLabel());
        else deferredShare = true;
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        readHandoff(getIntent());
        home(connectionLabel());
    }

    private int dp(int value) { return Math.round(getResources().getDisplayMetrics().density * value); }
    private LinearLayout column() {
        LinearLayout view = new LinearLayout(this);
        view.setOrientation(LinearLayout.VERTICAL);
        return view;
    }
    private void frame(String message, boolean scroll) {
        if (room != null) { root.removeView(room); room.destroy(); room = null; }
        root = column();
        root.setBackgroundColor(Color.rgb(24,18,22));
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets p = insets.getInsets(WindowInsets.Type.systemBars() |
                    WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(p.left, p.top, p.right, p.bottom);
                return insets;
            });
        } else root.setFitsSystemWindows(true);
        page = column();
        page.setPadding(dp(22), dp(10), dp(22), dp(16));
        if (scroll) {
            ScrollView content = new ScrollView(this);
            content.setFillViewport(true);
            content.addView(page);
            root.addView(content);
        } else root.addView(page);
        setContentView(root);
        line("ASTER GUILD", 29, INK).setTypeface(Typeface.SERIF, Typeface.BOLD);
        status = line(message, 14, ROSE);
    }
    private TextView line(String value, int size, int color) {
        TextView v = new TextView(this);
        v.setText(value);
        v.setTextColor(color);
        v.setTextSize(size);
        v.setPadding(0, dp(6), 0, dp(6));
        page.addView(v);
        return v;
    }
    private void button(String label, Runnable action) {
        Button b = new Button(this);
        b.setText(label);
        b.setAllCaps(false);
        b.setGravity(Gravity.CENTER);
        b.setMinHeight(dp(48));
        b.setOnClickListener(v -> { if (!busy) action.run(); });
        page.addView(b);
    }
    private EditText input(String hint, int type, int limit) {
        EditText v = new EditText(this);
        v.setHint(hint);
        v.setTextColor(INK);
        v.setSaveEnabled(false);
        v.setInputType(type);
        v.setFilters(new InputFilter[]{new InputFilter.LengthFilter(limit)});
        page.addView(v);
        return v;
    }
    private void demo() {
        inRoom = true;
        frame("Offline workroom · Simulated missions only", false);
        button("Back to Guild", () -> home(client == null ? "Offline preview · No device paired" : "Paired · Live desktop"));
        room = new WebView(this);
        room.getSettings().setJavaScriptEnabled(true);
        room.getSettings().setAllowFileAccess(false);
        room.getSettings().setAllowContentAccess(false);
        room.getSettings().setBlockNetworkLoads(true);
        room.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) { return true; }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) { return true; }
        });
        root.addView(room, new LinearLayout.LayoutParams(-1, 0, 1));
        room.loadUrl(ROOM);
    }
    private void home(String message) {
        inRoom = false;
        deferredShare = false;
        frame(message, true);
        showSharedDraft();
        button("Explore the offline Guild", this::demo);
        if (client == null) {
            line("Pair your desktop", 21, INK);
            line("Connect both devices to your private Tailscale network. Start the Guild bridge on the PC, not a public Funnel.", 15, INK);
            EditText address = input("https://desktop.tailnet.ts.net", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI, 220);
            EditText token = input("64-character desktop token", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD, 64);
            button("Pair and check connection", () -> {
                String text = token.getText().toString().trim();
                try {
                    GuildClient candidate = new GuildClient(address.getText().toString(), text);
                    run("Checking private desktop…", candidate::floor, data -> {
                        token.setText("");
                        client = candidate;
                        snapshot = data;
                        home("Paired · Live desktop");
                    });
                } catch (IllegalArgumentException e) {
                    status.setText("Enter a valid private HTTPS address and 64-character token.");
                }
            });
            return;
        }

        button("Refresh desktop status", () -> refresh("Paired · Live desktop"));
        button("Disconnect", () -> {
            client = null; snapshot = null; pendingId = null; pendingBrief = null; draft = "";
            home("Disconnected · Pair again to view desktop data");
        });
        line("Vesper’s receiving desk", 21, INK);
        line("The first live workflow sends one task at a time to Cinder on your PC. A draft does not run anything.", 15, INK);
        EditText brief = input("Mission, finished result, and boundaries", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE, 3000);
        brief.setMinLines(3);
        brief.setText(pendingBrief != null ? pendingBrief : draft);
        brief.addTextChangedListener(new android.text.TextWatcher() {
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            public void onTextChanged(CharSequence s, int start, int before, int count) { draft = s.toString(); }
            public void afterTextChanged(android.text.Editable s) {}
        });
        button("Review brief before sending", () -> {
            String messageText = brief.getText().toString().trim();
            if (messageText.isEmpty()) { brief.setError("Enter a mission first"); return; }
            if (pendingId != null && !messageText.equals(pendingBrief)) {
                status.setText("The earlier send was not confirmed. Refresh desktop status or retry the original brief.");
                return;
            }
            new AlertDialog.Builder(this).setTitle("Send this mission to the desktop?")
                .setMessage(messageText + "\n\nThe desktop worker may use your configured provider or credits.")
                .setNegativeButton("Keep as draft", null)
                .setPositiveButton("Confirm and send", (d, w) -> {
                    if (pendingId == null) pendingId = UUID.randomUUID().toString().replace("-", "");
                    pendingBrief = messageText;
                    String id = pendingId;
                    run("Sending approved mission…", () -> client.call("task", payload("id", id, "brief", messageText)), result -> {
                        pendingId = null; pendingBrief = null; brief.setText("");
                        refresh(result.optBoolean("blocked") ? "Mission saved · Check the desktop manager" : "Mission sent");
                    });
                }).show();
        });
        if (snapshot == null) return;
        JSONArray desks = snapshot.optJSONArray("desks");
        line("Desktop stations", 21, INK);
        for (int i = 0; i < desks.length(); i++) {
            JSONObject desk = desks.optJSONObject(i);
            if (desk != null) line(desk.optString("role") + " · " + desk.optString("status"), 15, INK);
        }
        if (desks.length() == 0) line("No worker stations are registered.", 15, INK);
        JSONArray tasks = snapshot.optJSONArray("tasks");
        line("Missions and deliveries", 21, INK);
        if (tasks.length() == 0) line("No paired missions yet.", 15, INK);
        for (int i = 0; i < tasks.length(); i++) {
            JSONObject task = tasks.optJSONObject(i);
            if (task == null) continue;
            line(task.optString("title") + "\n" + task.optString("status"), 16, INK);
            JSONArray deliveries = task.optJSONArray("deliveries");
            if (deliveries == null) continue;
            for (int j = 0; j < deliveries.length(); j++) {
                JSONObject delivery = deliveries.optJSONObject(j);
                if (delivery == null) continue;
                JSONArray files = delivery.optJSONArray("files");
                if (files == null) continue;
                line((j == 0 ? "Latest snapshot" : "Earlier snapshot") + " · " + delivery.optString("status"), 14, ROSE);
                for (int k = 0; k < files.length(); k++) {
                    JSONObject file = files.optJSONObject(k);
                    if (file == null) continue;
                    String name = file.optString("name");
                    if (file.optInt("size") > 131072 || !name.matches("(?i).+\\.(patch|diff|md|txt)")) continue;
                    boolean reviewable = j == 0 && !"done".equals(task.optString("status")) && ("new".equals(delivery.optString("status")) || "seen".equals(delivery.optString("status"))) &&
                        name.matches("(?i).+\\.(patch|diff)");
                    button("Read " + name, () -> openFile(task.optString("id"), delivery.optString("id"), name, reviewable));
                }
            }
        }
    }
    private void showSharedDraft() {
        if (handoff.hasError()) {
            line("Share plain text between 1 and 3,000 characters. Your current draft was not changed.", 14, ROSE);
        }
        if (!handoff.hasText()) return;
        line("Text shared to Guild", 21, INK);
        line("Nothing has been sent to your PC. Review the text before using it as a draft.", 15, INK);
        button("Review shared text", () -> {
            String incoming = handoff.text();
            if (incoming == null) return;
            new AlertDialog.Builder(this).setTitle("Use this as a Guild draft?")
                .setMessage(incoming + (draft.isEmpty() ? "" : "\n\nThis replaces your current unsent draft."))
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Use as draft", (d, w) -> {
                    if (pendingId != null) {
                        status.setText("Resolve the earlier send before replacing your draft.");
                        return;
                    }
                    String accepted = handoff.accept(incoming);
                    if (accepted != null) {
                        draft = accepted;
                        home(client == null ? "Draft ready · Pair a desktop when you’re ready" : "Draft ready · Not sent");
                    }
                }).show();
        });
        button("Discard shared text", () -> { handoff.discard(); home(connectionLabel()); });
    }

    private void refresh(String message) {
        run("Refreshing desktop…", client::floor, data -> {
            snapshot = data;
            if (pendingId != null) {
                JSONArray tasks = data.optJSONArray("tasks");
                for (int i = 0; i < tasks.length(); i++) {
                    JSONObject task = tasks.optJSONObject(i);
                    if (task != null && pendingId.equals(task.optString("id"))) { pendingId = null; pendingBrief = null; draft = ""; break; }
                }
            }
            home(message);
        });
    }
    private void openFile(String task, String delivery, String filename, boolean reviewable) {
        run("Opening saved snapshot…", () -> client.call("file", payload("id", task, "delivery", delivery, "file", filename)), result -> {
            if (deferredShare) home(connectionLabel());
            TextView body = new TextView(this);
            body.setText(result.optString("text"));
            body.setTextIsSelectable(true);
            body.setTypeface(Typeface.MONOSPACE);
            body.setPadding(dp(16), dp(12), dp(16), dp(12));
            ScrollView scroll = new ScrollView(this);
            scroll.addView(body);
            AlertDialog.Builder dialog = new AlertDialog.Builder(this).setTitle(filename).setView(scroll).setNeutralButton("Close", null);
            if (reviewable) {
                dialog.setPositiveButton("Approve…", (d, w) -> new AlertDialog.Builder(this)
                    .setTitle("Approve this exact snapshot?").setMessage("This records your approval on the desktop. It does not push or publish changes.")
                    .setNegativeButton("Cancel", null).setPositiveButton("Approve snapshot", (a, b) -> review(task, delivery, "approved", "")).show());
                dialog.setNegativeButton("Request changes…", (d, w) -> requestChanges(task, delivery));
            }
            dialog.show();
            status.setText("Paired · Read-only snapshot preview");
        });
    }
    private void requestChanges(String task, String delivery) {
        EditText feedback = new EditText(this);
        feedback.setHint("What should Cinder change?");
        feedback.setSaveEnabled(false);
        feedback.setFilters(new InputFilter[]{new InputFilter.LengthFilter(1000)});
        AlertDialog box = new AlertDialog.Builder(this).setTitle("Request a new snapshot")
            .setView(feedback).setNegativeButton("Cancel", null).setPositiveButton("Send feedback", null).show();
        box.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> {
            String value = feedback.getText().toString().trim();
            if (value.isEmpty()) { feedback.setError("Describe the change first"); return; }
            box.dismiss(); review(task, delivery, "changes", value);
        });
    }
    private void review(String task, String delivery, String decision, String feedback) {
        run("Saving review…", () -> client.call("review", payload("id", task, "delivery", delivery, "status", decision, "feedback", feedback)),
            result -> refresh(decision.equals("approved") ? "Snapshot approved" : "Changes requested"));
    }
    private static JSONObject payload(String... fields) throws Exception {
        JSONObject data = new JSONObject();
        for (int i = 0; i < fields.length; i += 2) data.put(fields[i], fields[i + 1]);
        return data;
    }
    private void run(String label, Callable<JSONObject> action, Consumer<JSONObject> success) {
        if (busy) return;
        busy = true;
        status.setText(label);
        executor.execute(() -> {
            try {
                JSONObject data = action.call();
                runOnUiThread(() -> {
                    if (isDestroyed()) return;
                    busy = false;
                    success.accept(data);
                });
            } catch (Exception e) {
                runOnUiThread(() -> {
                    if (isDestroyed()) return;
                    busy = false;
                    if (deferredShare) home(connectionLabel());
                    if (e instanceof SSLException) status.setText("The desktop’s HTTPS certificate could not be verified.");
                    else if (e instanceof org.json.JSONException) status.setText("The desktop returned invalid Guild data.");
                    else if (e instanceof java.net.SocketTimeoutException || e instanceof java.net.UnknownHostException ||
                        e instanceof java.net.ConnectException) status.setText("Desktop unreachable. Check Tailscale and the Guild bridge, then retry.");
                    else status.setText(e.getMessage() == null ? "Desktop request failed." : e.getMessage());
                });
            }
        });
    }
    @Override public void onBackPressed() {
        if (busy) return;
        if (inRoom) home(client == null ? "Offline preview · No device paired" : "Paired · Live desktop");
        else super.onBackPressed();
    }
    @Override protected void onDestroy() {
        if (room != null) { root.removeView(room); room.destroy(); room = null; }
        executor.shutdownNow();
        super.onDestroy();
    }
}
