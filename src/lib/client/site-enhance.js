// 사이트 전역의 작은 상호작용(다크 모드 버튼, 이미지 확대 모달)과
// 글 페이지 전용 상호작용(목차, 태그 가로 스크롤, 목록으로 돌아가기).
//
// 이 파일은 프레임워크 없이 동작하는 순수 JS다.
// - 일반 페이지: +layout.svelte가 import해서 실행한다.
// - 글 페이지(csr = false): 같은 소스를 ?raw로 읽어 <script>로 인라인한다.
//   그래서 export 외의 모듈 문법(import 등)은 쓰지 않는다.

const NO_TRANSITION_CLASS = '**:transition-none!'

/** 다크 모드 전환 버튼([data-theme-toggle])을 연결합니다. */
export function installThemeToggle() {
  if (window.__lifeLogThemeToggle) return
  window.__lifeLogThemeToggle = true

  const root = document.documentElement

  const syncToggles = () => {
    const isDark = root.classList.contains('dark')
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      button.setAttribute('aria-checked', String(isDark))
      button.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode')
    })
  }

  document.addEventListener('click', (event) => {
    const target = event.target
    const button = target instanceof Element ? target.closest('[data-theme-toggle]') : null
    if (!button) return

    const isDark = !root.classList.contains('dark')
    localStorage.setItem('isDarkMode', String(isDark))

    root.classList.add(NO_TRANSITION_CLASS)
    window.setTimeout(() => root.classList.remove(NO_TRANSITION_CLASS), 0)

    if (isDark) root.classList.add('dark')
    else root.classList.remove('dark')
    syncToggles()
  })

  // 시스템 설정·다른 탭 변경으로 테마가 바뀌어도 버튼 상태를 맞춘다
  if (root instanceof Node) {
    new MutationObserver(syncToggles).observe(root, {
      attributes: true,
      attributeFilter: ['class']
    })
  }
  syncToggles()
}

/** http(s) 주소만 통과시킵니다 (javascript:, data: 등은 거부). */
export function toSafeImageUrl(value) {
  try {
    const url = new URL(value, window.location.href)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}

/** 본문 이미지(img.enhanced-image) 클릭 시 확대 모달을 엽니다. */
export function installImageModal() {
  if (window.__lifeLogImageModal) return
  window.__lifeLogImageModal = true

  const openImageModal = (src, alt) => {
    const safeSrc = toSafeImageUrl(src)
    if (!safeSrc) return

    const modal = document.createElement('div')
    modal.className =
      'image-modal fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4'
    modal.style.backdropFilter = 'blur(4px)'

    const modalContent = document.createElement('div')
    modalContent.className = 'relative max-w-full max-h-full'

    const image = document.createElement('img')
    image.src = safeSrc
    image.alt = alt
    image.className = 'max-w-full max-h-full object-contain rounded-lg'

    const closeButton = document.createElement('button')
    closeButton.className =
      'absolute top-4 right-4 text-white bg-black/50 rounded-full w-10 h-10 flex items-center justify-center hover:bg-black/75 text-xl font-bold'
    closeButton.textContent = '×'

    modalContent.appendChild(image)
    modalContent.appendChild(closeButton)
    modal.appendChild(modalContent)

    const escHandler = (e) => {
      if (e.key === 'Escape') closeModal()
    }

    const closeModal = () => {
      modal.remove()
      document.removeEventListener('keydown', escHandler)
    }

    closeButton.onclick = closeModal
    modal.onclick = (e) => {
      if (e.target === modal) closeModal()
    }

    document.addEventListener('keydown', escHandler)
    document.body.appendChild(modal)
  }

  // 이벤트 위임 (본문 HTML에 인라인 핸들러를 두지 않음)
  document.addEventListener('click', (e) => {
    const target = e.target
    if (
      target instanceof HTMLElement &&
      target.tagName === 'IMG' &&
      target.classList.contains('enhanced-image')
    ) {
      const src = target.getAttribute('data-modal-src')
      const alt = target.getAttribute('data-modal-alt') || ''
      if (src) openImageModal(src, alt)
    }
  })

  window.openImageModal = openImageModal
}

/** 목차([data-toc]): 200px 넘게 스크롤하면 보이고, 현재 읽는 제목을 강조합니다. */
export function installTableOfContents() {
  const toc = document.querySelector('[data-toc]')
  if (!toc) return

  const placeholder = toc.querySelector('[data-toc-placeholder]')
  const list = toc.querySelector('[data-toc-list]')
  const items = Array.from(toc.querySelectorAll('[data-toc-slug]'))
  if (!list || items.length === 0) return

  const elements = items.map((item) => document.getElementById(item.dataset.tocSlug || ''))
  let shown = false

  const update = () => {
    const scrollY = window.scrollY
    if (!shown) {
      if (scrollY <= 200) return
      shown = true
      placeholder?.remove()
      list.hidden = false
    }

    // 현재 스크롤 위치보다 위에 있는 마지막 제목
    const activeIndex = elements.reduce(
      (last, element, index) => (element && element.offsetTop <= scrollY ? index : last),
      0
    )
    items.forEach((item, index) => item.classList.toggle('active', index === activeIndex))
  }

  let lastRun = 0
  window.addEventListener(
    'scroll',
    () => {
      const now = Date.now()
      if (now - lastRun >= 50) {
        lastRun = now
        update()
      }
    },
    { passive: true }
  )
  window.addEventListener('hashchange', update)
  update()
}

/** 태그 줄([data-tag-scroll])에서 세로 휠을 가로 스크롤로 바꿉니다. */
export function installTagScroll() {
  document.querySelectorAll('[data-tag-scroll]').forEach((container) => {
    container.scrollLeft = -8
    container.addEventListener(
      'wheel',
      (event) => {
        if (Math.abs(event.deltaY) > 0) {
          event.preventDefault()
          container.scrollLeft += event.deltaY * 0.5
        }
      },
      { passive: false }
    )
  })
}

/** 글 목록에서 들어왔으면 '목록으로' 버튼이 뒤로 가기로 동작해 페이지 위치를 유지합니다. */
export function installBackToPosts() {
  let referrer
  try {
    referrer = new URL(document.referrer)
  } catch {
    return
  }
  const fromPosts =
    referrer.origin === location.origin &&
    (referrer.pathname === '/posts' || referrer.pathname.startsWith('/posts/'))
  // 새 탭으로 연 경우처럼 뒤로 갈 기록이 없으면 그냥 /posts 링크로 둔다
  if (!fromPosts || window.history.length <= 1) return

  // 처음 들어온 기록 항목에 표시를 남긴다. 목차 링크 등으로 #앵커 이동을 하면 새 항목이
  // 생기므로, 표시가 있는 항목에 있을 때만 뒤로 가기가 곧 목록으로 돌아가기다.
  const MARK = 'lifeLogFromPosts'
  window.history.replaceState({ ...window.history.state, [MARK]: true }, '')

  document.querySelectorAll('[data-back-to-posts]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!window.history.state?.[MARK]) return
      event.preventDefault()
      window.history.back()
    })
  })
}

/**
 * Vercel Web Analytics 스크립트를 페이지 로드 1초 뒤에 붙입니다.
 * (일반 페이지의 +layout.svelte가 @vercel/analytics의 inject()로 붙이는 것과 같은 태그)
 */
export function loadVercelAnalytics() {
  const inject = () => {
    const src = '/_vercel/insights/script.js'
    if (document.head.querySelector(`script[src="${src}"]`)) return
    window.va =
      window.va ||
      function (...params) {
        ;(window.vaq = window.vaq || []).push(params)
      }
    const script = document.createElement('script')
    script.src = src
    script.defer = true
    script.dataset.sdkn = '@vercel/analytics'
    document.head.appendChild(script)
  }

  const later = () => window.setTimeout(inject, 1000)
  if (document.readyState === 'complete') later()
  else window.addEventListener('load', later)
}
