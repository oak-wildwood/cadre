import { afterEach, describe, expect, it, vi } from 'vitest'

import { lockAndReload } from './lockAndReload'

describe('lockAndReload (record 0011)', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('locks first, then navigates to the path without its query or fragment', async () => {
    window.history.replaceState(null, '', '/app.html?view=settings#members')
    const order: string[] = []
    const session = { lock: vi.fn(async () => void order.push('lock')) }
    const navigate = vi.fn((path: string) => void order.push(`navigate ${path}`))

    await lockAndReload(session, navigate)

    expect(order).toEqual(['lock', 'navigate /app.html'])
  })

  it('waits for lock() to settle before navigating', async () => {
    let finish!: () => void
    const session = { lock: vi.fn(() => new Promise<void>((resolve) => (finish = resolve))) }
    const navigate = vi.fn()

    const done = lockAndReload(session, navigate)
    await Promise.resolve()
    expect(navigate).not.toHaveBeenCalled()

    finish()
    await done
    expect(navigate).toHaveBeenCalledOnce()
  })

  it('still navigates when lock() rejects, without rethrowing or logging the error', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const session = { lock: vi.fn().mockRejectedValue(new Error('member@example.invalid')) }
    const navigate = vi.fn()

    await expect(lockAndReload(session, navigate)).resolves.toBeUndefined()

    expect(navigate).toHaveBeenCalledWith('/')
    expect(error).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
    error.mockRestore()
    warn.mockRestore()
  })
})
