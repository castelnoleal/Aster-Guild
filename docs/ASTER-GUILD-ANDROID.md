# Aster Guild for Android: paired workflow preview

This native Android companion lives in **Aster Guild**, not in Aster chat. Its application ID is `com.aster.guild.companion`. It bundles the six-Familiar workroom offline. **Explore the offline Guild** shows the simulated 3D room and station animations. It is separate from **Pair your desktop**, which shows real status, missions, and patch reviews as native Android screens. The visual demo cannot send desktop commands.

## Build a test APK locally

Install Node 24, JDK 21, Android SDK Platform 36 and Build Tools 36.0.0. Set `ANDROID_SDK_ROOT` and run:

```sh
tools/build-guild-android.sh
```

The result is `out/guild-android/Aster-Guild-Android-TEST-ONLY.apk`. It supports Android 8.0 and later at the package level, targets API 36, and uses a locally generated test key. This does not build a release AAB or use Google Play signing. Do not upload the generated key. Use the same local test key to test APK upgrades.

## Pair over a private network

1. Connect the Android device and computer to the owner's Tailscale network. The preview requires a trusted HTTPS `machine.tailnet.ts.net` address, whether the devices are on the same network or remote. Plain HTTP, public Funnel, generic web URLs, and arbitrary terminal access are not supported.
2. Before launching the desktop preview, generate a fresh token with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Launch the desktop process with that 64-character value in its `ASTER_GUILD_PAIR_TOKEN` environment variable. The opt-in listener binds only to `127.0.0.1:18745`; it is disabled without this token. Provide private HTTPS access to the listener using Tailscale **Serve**, not Funnel, and ensure tailnet access is limited to your devices.
3. Open a disposable worktree in the desktop Guild and start the manager and the existing worker named Cinder. In the phone app tap **Pair and check connection** with the address and token. Pairing alone only reads station and task status. No desktop provider starts when pairing or viewing the demo.
4. Write a small mission at Vesper's desk. The first live workflow routes only to Cinder, waits for explicit confirmation, and uses the PC's existing provider. You can refresh to check task state. If sending times out, retrying the same confirmed brief in that Android session uses the same task ID; refresh also checks whether the task was created.
5. Open the actual attached `.diff` or `.patch`. Try **Request changes** on the first snapshot, then approve the replacement. Older snapshots remain readable but are no longer reviewable. An approval records the human's decision; it does not push or publish changes. Disconnect clears credentials and data from the app session. To revoke access, stop private serving and relaunch the desktop without the token or with a new one.

Pairing data and drafts are session-only. The demo has no credential bridge, and the native client declines redirects and validates HTTPS using Android's trust store. Android does not run the desktop CLI or arbitrary commands locally in this preview. Native terminal features, local agents, automatic discovery, and full DevLabs parity are outside this milestone.

## Verification

- `npm run test:guild` covers the actual Hive deposit/review logic with temporary folders rather than a live paid provider.
- `tools/test-guild-android-client.sh /path/to/org.json.jar` runs the native Java client against a loopback TLS fixture backed by the actual desktop HTTP bridge. This is a host JVM check, not an Android GUI or owner-tailnet test.
- The remaining acceptance test is a cold launch on Android and one real mission using the owner's phone and desktop: pair, send, receive a patch, request a revision, approve the replacement, disconnect, and confirm nothing was pushed.

## Native handoff from Aster

Guild now receives Android **Share** requests containing plain text. Select just the task brief in Aster and use its Share action if present, then choose **Aster Guild → Review shared text → Use as draft**. If that Aster build cannot share selected text, copy the brief and paste it at Vesper’s receiving desk after pairing. The Guild-side handoff is separate from Aster's current chat, models, voice, and settings. No Aster database or account is shared. A shared brief cannot pair devices, run a mission, change settings, or send credentials. You still confirm the desktop send separately.

For a dedicated Aster button, add the following to Aster's native Android integration once the owner approves touching that repo. Call it only after the user selects the exact text to share. Keep the existing Aster routes and features unchanged:

```kotlin
fun Activity.openGuildDraft(selectedText: String): Boolean {
    val brief = selectedText.trim()
    if (brief.isEmpty() || brief.length > 3000) return false
    val intent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        setPackage("com.aster.guild.companion")
        putExtra(Intent.EXTRA_TEXT, brief)
    }
    return try {
        startActivity(intent)
        true
    } catch (_: ActivityNotFoundException) {
        false
    }
}
```

Imports: `android.app.Activity`, `android.content.Intent`, `android.content.ActivityNotFoundException`. On false, keep the selected text in Aster and show the install/length guidance. Do not fall back to sending the text to a website or any other app. A later embedded integration can use the same versioned desktop protocol, but this preview intentionally opens Guild for status and patch review rather than putting those screens inside Aster.

Device smoke test: open Guild and leave a draft in progress. In a second app share a short plain-text brief. Verify that Guild reuses its screen, shows the shared text separately, and never starts a mission when opening, cancelling, or importing it. Pair if needed, send once explicitly, and verify the existing task-review workflow. Also verify that the demo still opens offline. Test reachability through the owner's Aster build separately.

The optional [Aster chat menu patch](../integrations/aster-android/chat-share-to-guild.patch) adds **Share to Aster Guild** to the existing Android message menu and passes only the visible text of the selected bubble to Android's share sheet. It is stored here, not applied to Aster. It was checked against Aster main at `a65eb5a`; recheck it against the checkout actually being edited and run Aster's tests before distributing a new Aster APK.
