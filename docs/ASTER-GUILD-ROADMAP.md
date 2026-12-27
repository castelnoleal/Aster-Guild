# Aster Guild: from preview to first working release

Aster Guild is a separate desktop workspace with a phone-friendly companion concept. Aster chat and its source repository are outside this project. Avoid building unrelated parity features until the core work loop is proven.

## Present baseline

- Vesper receives, clarifies, and stages a mission before the explicit desktop send action. No model is changed merely by viewing a form.
- The sample workroom has six fixed stations and role-specific equipment. The phone preview has interactive but non-live data; it does not use provider accounts, microphones, cameras, or repository credentials.
- The desktop renderer consumes the existing Guild worker states and physical seats. Its source build is not evidence that a real configured worker finished a mission on the owner’s machine.
- Preserve the upstream notices and the isolated desktop data directory. Keep the existing Aster, main branch and Play release workflows out of test changes.

## Milestone 1: one desktop mission completed end to end

1. Run `npm run test:guild` and `npm run typecheck`, then start the preview branch with `npm run dev` on a supported desktop. Use a disposable repository or worktree and an owner-approved, already configured CLI.
2. With the manager and one named worker available, submit a small README mission. Answer the receiving prompt. Verify no job appears until approval. Check the task board for the same mission and its assigned worker.
3. Verify the worker walks, turns, sits and produces a patch. Preview the saved snapshot, request one revision, then approve the replacement. Confirm nothing is pushed or published.
4. Test a cancelled draft, an offline provider, an interrupted worker, and restart recovery. Stop once the recorded patch, checks and approval are available. A summary alone does not close the test.

## Milestone 2: standalone mobile connection and review

- Decide how the phone pairs privately with one desktop. Keep transport and storage isolated from Aster; no shared sign-in requirement for the visual preview.
- Bind status and deliveries to the exact approved task. Test disconnect and reconnection, stale reviews, and permission denials. No public terminal or anonymous submission endpoint.
- Keep the Android proof limited to one brief and one reviewable delivery. Add sign-in or push only when that workflow requires it.

## Milestone 3: distribute only after acceptance

- Verify a signed desktop installer on real devices, upgrades, reset/migration, and correctly configured release URLs.
- Establish a separate Android build and signing flow only after the paired workflow meets the criteria above. No installer or store build is implied by this roadmap.

### Android preview implementation

The [native companion guide](ASTER-GUILD-ANDROID.md) covers the isolated APK build and private desktop pairing, explicit dispatch to Cinder, status and patch review. The APK does not add local CLI execution. A paired acceptance test with the owner's Android phone and desktop is still required before expanding parity or distribution.
