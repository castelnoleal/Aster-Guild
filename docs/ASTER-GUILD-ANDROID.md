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
