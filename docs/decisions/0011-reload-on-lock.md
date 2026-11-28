# 0011 — Lock reloads the page

**Status:** accepted (Oak, 2026-11-28, on merge of PR #75)
**Date:** 2026-11-28
**Issue:** #74. Builds on 0007 (key derivation, `lock()`) and #15 (the Lock button).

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

The reload removes every live reference. It does not zero freed memory: R3 still applies, and a
raw memory dump of the browser process may still find old strings until that memory is reused.
The implementation PR updates A4 to say Lock now reloads, and keeps R3's caveat (added in #73)
that the safe step before handing over a device is to close the browser, or power the device
off.

## Alternatives considered

- **Clear the known retainers instead.** For example, run a harmless match such as
  `/(?:)/.exec('')` inside `lock()` to replace the pinned regex subject, and blank form inputs
  before unmounting them. Each fix is cheap, but each covers only the retainer we happened to
  find, and the heap test would turn into a list of whack-a-mole fixes. The reload already
  covers this one, so these steps add nothing to it.
- **Stop running regexes on decrypted values.** That is out of Cadre's hands. Vue, PGlite and
  the browser's own `type="email"` validation all run regexes on strings Cadre gives them.
- **Close the tab on Lock (`window.close()`).** Browsers only let a script close a window that
  a script opened, so this fails silently in the normal case. Closing also loses the unlock
  screen the operator expects.
- **Document the caveat and change nothing.** #73 already does this for R3. On its own it leaves
  Lock weaker than an operator reading the button would expect, which is the A4 gap.

## Consequences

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
