import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  installBackToPosts,
  installImageModal,
  installTableOfContents,
  installTagScroll,
  installThemeToggle,
  loadVercelAnalytics,
  toSafeImageUrl
} from './site-enhance.js'
import source from './site-enhance.js?raw'

const setReferrer = (value: string) =>
  Object.defineProperty(document, 'referrer', { value, configurable: true })

beforeEach(() => {
  document.body.innerHTML = ''
  document.head.querySelectorAll('script').forEach((s) => s.remove())
  document.documentElement.className = ''
  localStorage.clear()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('인라인용 소스', () => {
  it('export를 빼면 import 없이 그대로 실행할 수 있는 스크립트다', () => {
    expect(source).not.toMatch(/^\s*import\s/m)
    expect(source).not.toContain('</script')
    const inline = source.replace(/^export /gm, '')
    expect(() => new Function(inline)).not.toThrow()
  })
})

describe('installThemeToggle', () => {
  it('버튼 클릭으로 다크 모드를 바꾸고 저장하며 버튼 상태를 맞춘다', () => {
    document.body.innerHTML = '<button data-theme-toggle><svg></svg></button>'
    installThemeToggle()
    const button = document.querySelector('button')!
    expect(button).toHaveAttribute('aria-checked', 'false')

    button.querySelector('svg')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('isDarkMode')).toBe('true')
    expect(button).toHaveAttribute('aria-checked', 'true')
    expect(button).toHaveAttribute('aria-label', 'Switch to light mode')

    button.click()
    expect(document.documentElement).not.toHaveClass('dark')
    expect(localStorage.getItem('isDarkMode')).toBe('false')
  })

  it('두 번 설치해도 한 번만 동작한다', () => {
    document.body.innerHTML = '<button data-theme-toggle></button>'
    installThemeToggle()
    installThemeToggle()
    document.querySelector('button')!.click()
    expect(document.documentElement).toHaveClass('dark')
  })
})

describe('installImageModal', () => {
  it('enhanced-image 클릭으로 모달을 열고 ESC로 닫는다', () => {
    document.body.innerHTML =
      '<img class="enhanced-image" data-modal-src="/a.webp" data-modal-alt="그림" src="/a-400w.webp">'
    installImageModal()
    document.querySelector('img')!.click()

    const modalImage = document.querySelector<HTMLImageElement>('.image-modal img')
    expect(modalImage?.getAttribute('src')).toBe(`${location.origin}/a.webp`)
    expect(modalImage?.alt).toBe('그림')

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(document.querySelector('.image-modal')).toBeNull()
  })
})

describe('toSafeImageUrl', () => {
  it('http(s)와 상대 경로만 허용한다', () => {
    expect(toSafeImageUrl('/a.webp')).toBe(`${location.origin}/a.webp`)
    expect(toSafeImageUrl('https://example.com/a.png')).toBe('https://example.com/a.png')
    expect(toSafeImageUrl('javascript:alert(1)')).toBeNull()
    expect(toSafeImageUrl('data:image/svg+xml,<svg/>')).toBeNull()
  })

  it('허용되지 않는 주소면 모달을 열지 않는다', () => {
    document.body.innerHTML =
      '<img class="enhanced-image" data-modal-src="javascript:alert(1)" src="/a.webp">'
    installImageModal()
    document.querySelector('img')!.click()
    expect(document.querySelector('.image-modal')).toBeNull()
  })
})

describe('installTableOfContents', () => {
  const setup = () => {
    document.body.innerHTML = `
      <div data-toc>
        <div data-toc-placeholder></div>
        <div data-toc-list hidden>
          <li data-toc-slug="a" class="active"></li>
          <li data-toc-slug="b"></li>
        </div>
      </div>
      <h2 id="a"></h2><h2 id="b"></h2>`
    Object.defineProperty(document.getElementById('a')!, 'offsetTop', { value: 100 })
    Object.defineProperty(document.getElementById('b')!, 'offsetTop', { value: 1000 })
  }
  const scrollTo = (y: number) => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true, writable: true })
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }

  afterEach(() => scrollTo(0))

  it('200px 넘게 스크롤하면 보이고 현재 제목을 강조한다', () => {
    setup()
    scrollTo(0)
    installTableOfContents()
    expect(document.querySelector<HTMLElement>('[data-toc-list]')!.hidden).toBe(true)

    scrollTo(1200)
    expect(document.querySelector<HTMLElement>('[data-toc-list]')!.hidden).toBe(false)
    expect(document.querySelector('[data-toc-placeholder]')).toBeNull()
    expect(document.querySelector('[data-toc-slug="b"]')).toHaveClass('active')
    expect(document.querySelector('[data-toc-slug="a"]')).not.toHaveClass('active')

    scrollTo(300)
    expect(document.querySelector('[data-toc-slug="a"]')).toHaveClass('active')
  })
})

describe('installTagScroll', () => {
  it('세로 휠을 가로 스크롤로 바꾼다', () => {
    document.body.innerHTML = '<div data-tag-scroll></div>'
    installTagScroll()
    const container = document.querySelector<HTMLElement>('[data-tag-scroll]')!
    const start = container.scrollLeft
    const event = new WheelEvent('wheel', { deltaY: 100, cancelable: true })
    container.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(container.scrollLeft - start).toBe(50)
  })
})

describe('installBackToPosts', () => {
  const setHistoryLength = (length: number) =>
    Object.defineProperty(window.history, 'length', { value: length, configurable: true })

  beforeEach(() => setHistoryLength(2))

  const click = () => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    document.querySelector('a')!.dispatchEvent(event)
    return event
  }

  it.each(['/posts', '/posts/2', '/posts/category/개발'])(
    '%s에서 들어왔으면 뒤로 가기로 목록 위치를 유지한다',
    (path) => {
      document.body.innerHTML = '<a data-back-to-posts href="/posts"></a>'
      setReferrer(`${location.origin}${path}`)
      const back = vi.spyOn(history, 'back').mockImplementation(() => {})
      installBackToPosts()
      expect(click().defaultPrevented).toBe(true)
      expect(back).toHaveBeenCalledOnce()
    }
  )

  it.each(['', 'https://google.com/posts', '/post/other', '/posts-unrelated'])(
    '%s에서 들어왔으면 그냥 /posts 링크',
    (ref) => {
      document.body.innerHTML = '<a data-back-to-posts href="/posts"></a>'
      setReferrer(ref.startsWith('/') ? `${location.origin}${ref}` : ref)
      const back = vi.spyOn(history, 'back').mockImplementation(() => {})
      installBackToPosts()
      expect(click().defaultPrevented).toBe(false)
      expect(back).not.toHaveBeenCalled()
    }
  )
})

describe('installBackToPosts (앵커 이동 후)', () => {
  it('목차 등으로 #앵커 기록이 생긴 뒤에는 /posts 링크로 이동한다', () => {
    document.body.innerHTML = '<a data-back-to-posts href="/posts"></a>'
    setReferrer(`${location.origin}/posts`)
    Object.defineProperty(window.history, 'length', { value: 2, configurable: true })
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})
    installBackToPosts()
    history.pushState(null, '', '#some-heading')

    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    document.querySelector('a')!.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(back).not.toHaveBeenCalled()
  })
})

describe('installBackToPosts (새 탭)', () => {
  it('목록에서 새 탭으로 열어 뒤로 갈 기록이 없으면 /posts 링크를 유지한다', () => {
    document.body.innerHTML = '<a data-back-to-posts href="/posts"></a>'
    setReferrer(`${location.origin}/posts`)
    Object.defineProperty(window.history, 'length', { value: 1, configurable: true })
    const back = vi.spyOn(history, 'back').mockImplementation(() => {})
    installBackToPosts()
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    document.querySelector('a')!.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(back).not.toHaveBeenCalled()
  })
})

describe('loadVercelAnalytics', () => {
  it('로드 1초 뒤 분석 스크립트를 한 번만 붙인다', () => {
    vi.useFakeTimers()
    loadVercelAnalytics()
    loadVercelAnalytics()
    expect(document.head.querySelectorAll('script').length).toBe(0)
    vi.advanceTimersByTime(1000)

    const scripts = Array.from(document.head.querySelectorAll('script'))
    expect(scripts.map((s) => s.getAttribute('src'))).toEqual(['/_vercel/insights/script.js'])
    expect(typeof window.va).toBe('function')
  })
})
