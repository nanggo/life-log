<script lang="ts">
  import '../app.css'
  import '../prism.css'
  import { MoonIcon, SunIcon } from 'heroicons-svelte/20/solid'
  import type { Snippet } from 'svelte'

  import type { LayoutData } from './$types'

  import { installImageModal, installThemeToggle } from '#lib/client/site-enhance.js'
  import {
    name,
    defaultOgImage,
    description,
    author,
    bio,
    website,
    twitterHandle,
    organizationAlternateNames,
    jobTitle,
    slogan,
    foundingDate,
    contactLanguages,
    expertiseAreas,
    areaServed,
    licenseUrl,
    avatar,
    github,
    linkedin,
    email
  } from '#lib/info.js'
  import { jsonLdScript } from '#lib/utils/json-ld.js'
  import { browser, dev } from '$app/env'
  import { afterNavigate, beforeNavigate } from '$app/navigation'
  import { page } from '$app/state'

  const speculationRules =
    `<script type="speculationrules">${JSON.stringify({
      prefetch: [{ where: { href_matches: '/post/*' }, eagerness: 'moderate' }]
    })}</` + 'script>'

  const { data, children }: { data: LayoutData; children?: Snippet } = $props()

  // 버튼 상태 갱신과 클릭 처리는 site-enhance.js가 맡는다 (csr = false인 글 페이지와 공용)
  const isDarkMode: boolean = browser ? document.documentElement.classList.contains('dark') : true

  // 페이지가 자체 seo.description을 내려주면 우선 사용 (예: 포스트 목록 페이지네이션)
  const metaDescription = $derived(page.data.seo?.description ?? description)
  const metaTitle = $derived(page.data.seo?.title ?? data.title)
  const robots = $derived(page.data.seo?.robots ?? 'index, follow, max-image-preview:large')

  const _organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': website,
    name,
    alternateName: organizationAlternateNames,
    url: website,
    logo: {
      '@type': 'ImageObject',
      url: `${website}/favicon.png`,
      width: 192,
      height: 192,
      caption: `${name} 로고`,
      description: `${name} 공식 로고`
    },
    description,
    slogan,
    foundingDate,
    founder: {
      '@type': 'Person',
      name: author,
      url: website,
      image: {
        '@type': 'ImageObject',
        url: avatar,
        width: 460,
        height: 460
      },
      jobTitle,
      description: bio,
      sameAs: [`https://github.com/${github}`, `https://www.linkedin.com/in/${linkedin}`]
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        email,
        availableLanguage: contactLanguages
      }
    ],
    knowsAbout: expertiseAreas,
    areaServed,
    inLanguage: 'ko-KR'
  }

  const _websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    alternateName: organizationAlternateNames,
    url: website,
    description,
    inLanguage: 'ko-KR',
    keywords: ['낭고', '개발자', '블로그', '개발 일기', '프로그래밍', '기술 블로그'],
    author: {
      '@type': 'Person',
      name: author,
      url: website
    },
    publisher: {
      '@type': 'Organization',
      name,
      url: website
    },
    copyrightHolder: {
      '@type': 'Person',
      name: author
    },
    copyrightYear: new Date().getFullYear(),
    license: licenseUrl,
    isAccessibleForFree: true,
    mainEntity: {
      '@type': 'Blog',
      name: `${name} 블로그`,
      description,
      url: website,
      author: {
        '@type': 'Person',
        name: author
      },
      inLanguage: 'ko-KR'
    },
    hasPart: [
      {
        '@type': 'WebPage',
        name: '홈',
        url: website,
        description: '낭고넷 메인 페이지'
      },
      {
        '@type': 'WebPage',
        name: '포스트',
        url: `${website}/posts`,
        description: '블로그 포스트 목록'
      },
      {
        '@type': 'WebPage',
        name: '소개',
        url: `${website}/about`,
        description: '낭고 소개 페이지'
      }
    ],
    audience: {
      '@type': 'Audience',
      audienceType: '개발자, 기술 블로그 독자',
      geographicArea: {
        '@type': 'Country',
        name: '대한민국'
      }
    }
  }

  // Defer analytics loading for better initial performance
  // Speed Insights는 sveltekit 전용 래퍼(@vercel/speed-insights/sveltekit)가 Kit 3에서 제거된
  // $app/stores를 써서 항상 실패했다. 일반 버전을 쓰고 route는 $app/state로 직접 넘긴다.
  let speedInsights: { setRoute: (route: string | null) => void } | null = null

  if (browser) {
    const loadAnalytics = async () => {
      try {
        const [{ inject }, { injectSpeedInsights }] = await Promise.all([
          import('@vercel/analytics'),
          import('@vercel/speed-insights')
        ])

        inject({ mode: dev ? 'development' : 'production' })
        speedInsights = injectSpeedInsights({
          framework: 'sveltekit',
          route: page.route.id ?? undefined
        })
      } catch (error) {
        if (dev) {
          console.error('Failed to load analytics modules', error)
        }
      }
    }

    // Load analytics after initial render is complete
    if (document.readyState === 'complete') {
      setTimeout(loadAnalytics, 1000)
    } else {
      window.addEventListener('load', () => {
        setTimeout(loadAnalytics, 1000)
      })
    }
  }

  // 클라이언트 라우팅으로 페이지가 바뀌면 Speed Insights의 route도 맞춘다
  afterNavigate(() => {
    speedInsights?.setRoute(page.route.id ?? null)
  })

  // 글 페이지는 csr = false라 클라이언트 라우팅으로 열면 인라인 스크립트가 돌지 않는다.
  // 링크에 data-sveltekit-reload를 달아 두었지만, 빠진 곳이 있어도 문서 이동으로 바꾼다.
  beforeNavigate(({ to, type, cancel }) => {
    if ((type === 'link' || type === 'goto') && to?.route.id === '/post/[slug]') {
      cancel()
      location.href = to.url.href
    }
  })

  // 다크 모드 버튼과 이미지 확대 모달 (글 페이지에서도 같은 코드를 인라인으로 실행)
  if (browser) {
    installThemeToggle()
    installImageModal()
  }
</script>

<svelte:head>
  <title>{metaTitle}</title>
  <meta name="robots" content={robots} />
  {#if !page.data.post && !page.route.id?.includes('/about') && !page.route.id?.startsWith('/tags') && !page.route.id?.startsWith('/posts/category')}
    <meta name="description" content={metaDescription} />
  {/if}
  <meta name="author" content={author} />
  {#if !page.data.post}
    <link rel="canonical" href={new URL(page.url.pathname, website).href} />
  {/if}
  <link rel="alternate" type="application/rss+xml" title={`${name} life log`} href="/rss.xml" />
  <!-- 글 링크에 마우스를 올리면 문서를 미리 받아 둔다 (지원 브라우저만, 글 페이지는 문서 이동) -->
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- 코드에 고정된 JSON -->
  {@html speculationRules}

  <!-- Performance optimization hints -->
  <link rel="preconnect" href="https://avatars.githubusercontent.com" />
  <link rel="dns-prefetch" href="https://vitals.vercel-insights.com" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#14b8a6" />
  <meta name="color-scheme" content="light dark" />

  <!-- Open Graph / Facebook -->
  {#if !page.data.post && !page.route.id?.includes('/about') && !page.route.id?.startsWith('/tags') && !page.route.id?.startsWith('/posts/category')}
    <meta property="og:type" content="website" />
    <meta property="og:url" content={new URL(page.url.pathname, website).href} />
    <meta property="og:title" content={metaTitle} />
    <meta property="og:description" content={metaDescription} />
    <meta property="og:image" content={defaultOgImage} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:site_name" content={name} />
    <meta property="og:locale" content="ko_KR" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content={twitterHandle} />
    <meta name="twitter:creator" content={twitterHandle} />
    <meta name="twitter:title" content={metaTitle} />
    <meta name="twitter:description" content={metaDescription} />
    <meta name="twitter:image" content={defaultOgImage} />
    <meta name="twitter:image:alt" content={`${name} 로고`} />
  {/if}

  <!-- Organization Schema -->
  {@html jsonLdScript(_organizationSchema)}

  <!-- WebSite Schema -->
  {@html jsonLdScript(_websiteSchema)}
</svelte:head>

<div class="flex flex-col min-h-screen">
  <!-- Skip Link for Accessibility -->
  <a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-teal-600 focus:text-white focus:rounded-sm focus:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
  >
    Skip to main content
  </a>

  <div class="flex flex-col grow w-full px-4 py-2">
    <header class="flex items-center justify-between w-full max-w-2xl py-4 mx-auto lg:pb-8">
      <a
        class="text-lg font-bold sm:text-2xl text-transparent! bg-clip-text bg-linear-to-r from-teal-500 to-teal-600 dark:to-teal-400"
        href="/"
      >
        {name}
      </a>

      <button
        type="button"
        role="switch"
        aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-checked={isDarkMode}
        class="w-11 h-11 sm:h-12 sm:w-12 flex items-center justify-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-200 touch-manipulation focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
        data-theme-toggle
      >
        <MoonIcon class="hidden text-zinc-500 dark:block w-5 h-5 sm:w-6 sm:h-6" />
        <SunIcon class="block text-zinc-400 dark:hidden w-5 h-5 sm:w-6 sm:h-6" />
      </button>
    </header>
    <main
      id="main-content"
      class="flex flex-col grow w-full mx-auto"
      class:max-w-2xl={!page.data.layout?.fullWidth}
    >
      {@render children?.()}
    </main>
    <footer
      class="w-full max-w-2xl mx-auto py-8 text-center text-sm text-zinc-500 dark:text-zinc-400"
    >
      <p>&copy; {new Date().getFullYear()} {name}. All rights reserved.</p>
    </footer>
  </div>
</div>
