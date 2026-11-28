import type { Session } from './session'

/**
 * The only way the UI locks the ledger (docs/decisions/0011-reload-on-lock.md). It runs
 * `session.lock()`, then replaces the document with a fresh load of the app's path, so the old
 * realm and everything it still references (Vue, the DOM, V8's regex statics) go with it.
 *
 * - The navigation is in `finally`: a lock that throws still reloads, because a failed lock that
 *   left the tab as it was is the worst case for device seizure (threat model A4).
 * - The error is swallowed, not shown or logged: its message could carry member data
 *   (AGENTS.md rule 2), and the reload is what actually releases everything.
 * - It navigates to `pathname` only. Replacing with the same URL plus a `#fragment` is a
 *   same-document navigation that keeps the realm, and the query string is view state.
 *
 * Every lock trigger (the Lock button today; an idle timeout or panic key later) must call this,
 * not `session.lock()` directly.
 */
export async function lockAndReload(
  session: Pick<Session, 'lock'>,
  navigate: (path: string) => void = (path) => window.location.replace(path),
): Promise<void> {
  try {
    await session.lock()
  } catch {
    // Deliberately empty: see above.
  } finally {
    navigate(window.location.pathname)
  }
}
