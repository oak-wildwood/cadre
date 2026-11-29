# 0011 — Lock reloads the page

**Status:** accepted (Oak, 2026-11-28, on merge of PR #75)
**Date:** 2026-11-28
**Issue:** #74. Builds on 0007 (key derivation, `lock()`) and #15 (the Lock button).
**Amended:** 2026-11-28, in the implementation PR. The heap test found that the retainer was
not in the page's realm, so the reload alone did not remove it. See decision 4.

During #16's acceptance testing, a member's decrypted email was still in the tab's JavaScript
heap after Lock. Names and notes were gone. The retainer was V8's `RegExpMatchInfo`, which
keeps the subject string of the last successful regular-expression match for the legacy
`RegExp.input` / `RegExp.lastMatch` statics. It hangs off the realm under GC roots, so no app
object or DOM node holds it, and nothing the app releases can reach it. This matters for A4
(device seizure): Lock is the control an operator uses before stepping away, and a heap or
memory dump of a "locked" tab should not contain the roster. Row names (A4, R3) refer to
[the threat model](../threat-model.md).

## Decisions

### 1. After `lock()` finishes, Lock navigates the tab to a fresh document

The Lock action first runs `session.lock()` as today (close the database, wipe the key ring,
clear the reactive state), then calls `location.replace(location.pathname)`. The new
navigation gets a new realm, so every reference the old document held is dropped together:
the app's, Vue's, the DOM's, Blink's form and accessibility state, and V8's per-realm caches
such as the regex statics. The operator lands on the unlock screen, which is where Lock
already leaves them.

The reload covers retainers we haven't found yet. The email was found only because it
happened to be the last string a regex matched, and the next leak could come from code Cadre
doesn't own (Vue, PGlite, the browser). Fixing them one at a time can't be shown to be
complete.

- **`replace`, not `reload()`.** `location.reload()` keeps the history entry, and browsers can
  restore form-control values from it. `replace` starts a new navigation and leaves no entry
  for Back to return to.
- **The path only, never `location.href`.** If the current URL has a `#fragment`, replacing it
  with the same URL is a same-document fragment navigation: the browser scrolls and keeps the
  old realm, so nothing is released. Cadre has no router today, but a hash-mode router added
  later would silently break the guarantee. Navigating to `location.pathname` drops the
  fragment, and drops the query string too, so no view state carries across. The heap test
  starts from a URL with a fragment so that a regression here fails it.
- **One lock path.** The reload lives in the single function the Lock button calls, and any
  later lock trigger (an idle timeout, a panic shortcut in Phase 6) must call that function,
  not `session.lock()` directly. `session.lock()` itself stays reload-free so the unit tests,
  which run in Node and jsdom, keep working.
- **Order matters, but failure still reloads.** The reload waits for `session.lock()` to
  settle, so on the normal path the database is closed and its writes are flushed before the
  document goes away. The navigation sits in a `finally`, so it also runs if `session.lock()`
  rejects (closing the database or wiping the key ring throws). A failed lock that left the tab
  as it was would be the worst outcome for A4, and the reload releases the key ring and the
  database handle along with everything else. The error is not shown or logged, since its
  message could carry member data (AGENTS.md rule 2). A unit test covers the rejecting path.

### 2. A heap-snapshot regression test, in CI

A Playwright test drives Chromium against a production build:

1. Open the app at a URL with a `#fragment` (see decision 1), unlock a new store with a
   distinctive test passphrase, and add one member with every field in `SENSITIVE_FIELDS` set
   to a distinctive synthetic value (no real-looking data, per AGENTS.md rule 2). Open that
   member, edit it and search for it by email, so the form, validation and blind-index paths
   all run.
2. **Control:** force GC through the DevTools protocol (`HeapProfiler.collectGarbage`), take a
   heap snapshot, and assert that the values _are_ found. Without this, a broken search would
   pass silently.
3. Press Lock and wait for the unlock screen to load in the new document. Force GC, take a
   second snapshot, and assert that none of the field values or the passphrase appear in any
   string in it. The test searches every string in the snapshot, not only those reachable from
   the DOM, because this retainer sat under GC roots.

The snapshot covers the renderer's whole V8 isolate, so it would also catch the old document
surviving in the back/forward cache. Running the test in CI needs Chromium in the `check` job,
so the implementation PR edits `.github/workflows/ci.yml` and is Oak's to merge.

### 3. Operator guidance stays "close the tab"

The reload removes every live reference the page holds. It does not zero freed memory, and it
can't reach memory the renderer keeps outside the page (decision 4): R3 still applies, and a
raw memory dump of the browser process may still find old strings until that memory is reused.
The implementation PR updates A4 to say Lock now reloads, and keeps R3's caveat (added in #73)
that the safe step before handing over a device is to close the browser, or power the device
off.

### 4. Sensitive values never go through the browser's regex validation (amendment)

The heap test showed that the reload by itself did not clear the email. The `RegExpMatchInfo`
holding it did not belong to the page. It belonged to a separate context that Chromium's
renderer keeps for the whole process, and uses for its own regex work, such as checking an
`<input type="email">` value or a `pattern="…"` attribute. Same-site navigations reuse the
renderer, so that context, and the last value it matched, outlive the page. Nothing a page
does can release it, except running another such check.

So the member form's email field is `type="text"` with `inputmode="email"`, which keeps the
email keyboard on phones, and no field that holds a sensitive value uses `type="email"` or
`pattern`. The browser no longer checks the email's format, which matches what Cadre needs:
an email is any text the operator types, and the blind index (record 0008) only needs to
match it exactly. A `MemberForm` unit test guards the attributes. The heap test is what
proves the fix, and it fails if `type="email"` comes back.

The reload stays. With the email field fixed, the test also passes without the reload, so the
reload isn't what clears the values the test knows about. It is still the only step that
releases whatever the app's own realm holds that this test doesn't search for. Decision 1's
reasoning about retainers no one has found yet applies, and decision 4 is a reminder that
those retainers can sit outside the page.

## Alternatives considered

- **Clear the known retainers instead.** For example, run a harmless match such as
  `/(?:)/.exec('')` inside `lock()` to replace the pinned regex subject, and blank form inputs
  before unmounting them. Each fix is cheap, but each covers only the retainer we happened to
  find, and the heap test would turn into a list of whack-a-mole fixes. The `exec` trick also
  runs in the page's realm, so it would not have reached the retainer the test found (decision
  4). Running a dummy `type="email"` check on Lock would. It was rejected because it only
  replaces the leak with whatever was matched last, and removing the regex check is simpler.
- **Stop running regexes on decrypted values everywhere.** Only partly in Cadre's hands. Vue
  and PGlite run regexes in the page's realm, and the reload covers those. The browser's own
  validation is the one case Cadre controls, and decision 4 removes it.
- **Close the tab on Lock (`window.close()`).** Browsers only let a script close a window that
  a script opened, so this fails silently in the normal case. Closing also loses the unlock
  screen the operator expects.
- **Document the caveat and change nothing.** #73 already does this for R3. On its own it leaves
  Lock weaker than an operator reading the button would expect, which is the A4 gap.

## Consequences

- Browser extensions are outside what Lock can clear. An extension that can read the page,
  such as a password manager, sees field values and may keep them, or hand them to the
  browser's own regex checks, where neither the reload nor decision 4 reaches. In Oak's
  manual check on 2026-11-28, a member's email was still in the heap after Lock with 1Password
  installed. In a window with no extensions, it was gone. That run didn't isolate the cause
  (an outdated checkout is also possible), but the threat model now tells operators to run
  the ledger in a browser profile with no extensions. The heap test runs without extensions,
  so it can't catch this.

- Lock makes a network request for the app's HTML and scripts. With no network and no HTTP
  cache, the operator gets the browser's offline page instead of the unlock screen. The data is
  still locked and still in IndexedDB, and unlocks once the page loads again. Making Lock work
  offline (a service worker) is a separate, later decision.
- Lock takes a page load longer, and a member form with unsaved edits is lost. Lock already
  discards those edits, since it unmounts the views.
- The heap test runs only in Chromium, since it uses the DevTools protocol (CDP), which
  Firefox and Safari don't offer through Playwright. The reload itself is a standard navigation
  and works the same in every browser, so the automated test checks the mechanism and one
  browser stands in for the rest. Firefox and Safari get one manual check before release, using
  each browser's own memory tools to search for a member's values after Lock. It is bundled with
  #53's Firefox measurement so it costs no extra test session.
