/**
 * Record 0011, decision 2: after Lock, no decrypted member value and not the passphrase is left
 * anywhere in the tab's V8 heap. The heap snapshot covers the whole isolate, including strings
 * held only from GC roots (the #74 retainer was V8's regex last-match info), and a page kept in
 * the back/forward cache.
 *
 * Every value is synthetic and deliberately unlike real data (AGENTS.md rule 2).
 */
import { expect, test, type Page } from '@playwright/test'

const PASSPHRASE = 'qzxv heapcheck passphrase 7k9w'
const MEMBER = {
  displayName: 'Qzxv Heapcheck Name',
  email: 'qzxv.heapcheck@example.invalid',
  phone: '555-0199-4823',
  role: 'Qzxv heapcheck role',
  notes: 'Qzxv heapcheck notes line',
} as const
const EDITED_ROLE = 'Qzxv heapcheck edited role'

const NEEDLES: Record<string, string> = {
  passphrase: PASSPHRASE,
  ...MEMBER,
  editedRole: EDITED_ROLE,
}

/** Every string in a fresh heap snapshot, after forcing garbage collection. */
async function heapStrings(page: Page): Promise<string[]> {
  const cdp = await page.context().newCDPSession(page)
  try {
    await cdp.send('HeapProfiler.enable')
    await cdp.send('HeapProfiler.collectGarbage')
    await cdp.send('HeapProfiler.collectGarbage')
    const chunks: string[] = []
    cdp.on('HeapProfiler.addHeapSnapshotChunk', ({ chunk }) => chunks.push(chunk))
    await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false })
    const snapshot = JSON.parse(chunks.join('')) as { strings: string[] }
    return snapshot.strings
  } finally {
    await cdp.detach()
  }
}

/** Which needles appear in any heap string, case-insensitively (blind indexes lowercase). */
function found(strings: string[]): string[] {
  const haystack = strings.map((s) => s.toLowerCase())
  return Object.entries(NEEDLES)
    .filter(([, value]) => haystack.some((s) => s.includes(value.toLowerCase())))
    .map(([name]) => name)
}

function field(page: Page, label: string) {
  return page.getByRole('textbox', { name: new RegExp(`^${label}\\b`) })
}

test('Lock leaves no member data or passphrase in the heap', async ({ page }) => {
  // Start from a URL with a fragment: replacing it with itself would keep the old realm.
  await page.goto('/app.html#lock-heap-check')

  await expect(page.getByRole('heading', { name: 'Create your ledger' })).toBeVisible()
  await page.getByLabel('Passphrase', { exact: true }).fill(PASSPHRASE)
  await page.getByLabel('Confirm passphrase').fill(PASSPHRASE)
  await page.getByRole('button', { name: 'Create ledger' }).click()
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible({ timeout: 60_000 })

  // Add a member with every sensitive field set.
  await page.getByRole('button', { name: 'Add member' }).click()
  await field(page, 'Name').fill(MEMBER.displayName)
  await field(page, 'Email').fill(MEMBER.email)
  await field(page, 'Phone').fill(MEMBER.phone)
  await field(page, 'Role').fill(MEMBER.role)
  await field(page, 'Notes').fill(MEMBER.notes)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible()

  // Search by email (blind index), open, edit and save, then open again.
  await page.getByRole('searchbox', { name: 'Search members' }).fill(MEMBER.email)
  await page.getByRole('button', { name: 'Search' }).click()
  await page.getByRole('button', { name: MEMBER.displayName }).click()
  await expect(page.getByRole('heading', { name: 'Edit member' })).toBeVisible()
  await field(page, 'Role').fill(EDITED_ROLE)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible()
  await page.getByRole('button', { name: MEMBER.displayName }).click()
  await expect(field(page, 'Email')).toHaveValue(MEMBER.email)

  // Control: the search works, so an empty result after Lock means something.
  expect(found(await heapStrings(page)).sort()).toEqual(
    ['displayName', 'email', 'phone', 'notes', 'editedRole'].sort(),
  )

  // The Unlock screen shows before the reload too, so wait for the new document itself.
  await Promise.all([
    page.waitForURL((url) => url.pathname === '/app.html' && url.hash === '', {
      waitUntil: 'load',
    }),
    page.getByRole('button', { name: 'Lock' }).click(),
  ])
  await expect(page.getByRole('heading', { name: 'Unlock Cadre' })).toBeVisible()

  expect(found(await heapStrings(page))).toEqual([])
})
