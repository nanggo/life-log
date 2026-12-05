/**
 * Performance optimization utilities for client-side operations
 */

/**
 * Creates a throttled version of a function
 * @param func - Function to throttle
 * @param delay - Delay in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastCall = 0

  return (...args: Parameters<T>) => {
    const now = Date.now()
    if (now - lastCall >= delay) {
      lastCall = now
      func(...args)
    }
  }
}

/**
 * Optimized scroll event handler with automatic throttling
 * @param callback - Scroll callback function
 * @param delay - Throttle delay (default: 16ms for 60fps)
 * @returns Cleanup function
 */
export function optimizedScrollHandler(
  callback: (event: Event) => void,
  delay: number = 16
): () => void {
  const throttledCallback = throttle(callback as (...args: unknown[]) => unknown, delay) as (
    event: Event
  ) => void

  const handleScroll = (event: Event) => {
    // Use passive listeners for better performance
    throttledCallback(event)
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }

  return () => {} // No-op cleanup for SSR
}

/**
 * Memory usage monitoring (development only)
 */

/**
 * Intersection Observer utility for lazy loading optimization
 * @param callback - Function to call when elements intersect
 * @param options - Intersection observer options
 * @returns Observer instance
 */
export function createOptimizedIntersectionObserver(
  callback: (entries: IntersectionObserverEntry[]) => void,
  options: {
    root?: Element | null
    rootMargin?: string
    threshold?: number | number[]
  } = {}
): IntersectionObserver | null {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return null
  }

  const defaultOptions = {
    rootMargin: '50px',
    threshold: 0.1,
    ...options
  }

  return new IntersectionObserver(callback, defaultOptions)
}
