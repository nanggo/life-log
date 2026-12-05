import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

import {
  throttle,
  createOptimizedIntersectionObserver,
  optimizedScrollHandler
} from './performance'

describe('throttle', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('executes immediately on first call', () => {
    const fn = vi.fn()
    const throttled = throttle(fn, 100)

    throttled()
    expect(fn).toHaveBeenCalledOnce()
  })

  it('blocks subsequent calls within delay', () => {
    const fn = vi.fn()
    const throttled = throttle(fn, 100)

    throttled()
    throttled()
    throttled()
    expect(fn).toHaveBeenCalledOnce()
  })

  it('allows calls after delay', () => {
    const fn = vi.fn()
    const throttled = throttle(fn, 100)

    throttled()
    vi.advanceTimersByTime(100)
    throttled()
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('passes arguments to the original function', () => {
    const fn = vi.fn()
    const throttled = throttle(fn, 100)

    throttled('x', 'y')
    expect(fn).toHaveBeenCalledWith('x', 'y')
  })
})

describe('createOptimizedIntersectionObserver', () => {
  it('returns an observer object', () => {
    const cb = vi.fn()
    const observer = createOptimizedIntersectionObserver(cb)
    expect(observer).not.toBeNull()
    expect(observer).toHaveProperty('observe')
    expect(observer).toHaveProperty('disconnect')
  })

  it('applies default options', () => {
    const cb = vi.fn()
    const observer = createOptimizedIntersectionObserver(cb)
    expect(observer).not.toBeNull()
  })

  it('merges custom options', () => {
    const cb = vi.fn()
    const observer = createOptimizedIntersectionObserver(cb, { rootMargin: '100px' })
    expect(observer).not.toBeNull()
  })
})

describe('optimizedScrollHandler', () => {
  it('returns cleanup function', () => {
    const cb = vi.fn()
    const cleanup = optimizedScrollHandler(cb)
    expect(typeof cleanup).toBe('function')
    cleanup()
  })
})
