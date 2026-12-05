<script lang="ts">
  import type { PageData as BasePageData } from './$types'

  import enhanceSource from '#lib/client/site-enhance.js?raw'
  import { Image, ToC } from '#lib/components/content/index.js'
  import { Breadcrumb, SocialLinks } from '#lib/components/layout/index.js'
  import { PostDate, PostHeroVisual, TagList } from '#lib/components/post/index.js'
  import { ArrowLeftIcon } from '#lib/components/ui/Icon/index.js'
  import { website, name, bio, avatar, twitterHandle, defaultOgImage } from '#lib/info.js'
  import type { HeroImage } from '#lib/types/blog.js'
  import { jsonLdScript } from '#lib/utils/json-ld.js'
  import { dev } from '$app/env'

  interface PageData extends BasePageData {
    dynamicDescription: string
    jsonLd: string
    breadcrumbLd: string
    socialMediaImage: string
    isPostImage: boolean
    heroImage: HeroImage | null
    publishedDate: string
    modifiedDate: string
  }

  export let data: PageData

  $: postImageUrl = (data.post.image || data.post.firstImageUrl || '').trim()
  $: postSocialImage = postImageUrl
    ? postImageUrl.startsWith('http')
      ? postImageUrl
      : `${website}${postImageUrl.startsWith('/') ? postImageUrl : `/${postImageUrl}`}`
    : ''
  // 소셜 이미지가 비어 있을 경우에도 기본 OG 이미지를 보장
  $: ogImage =
    postSocialImage || (data.socialMediaImage && data.socialMediaImage.trim()) || defaultOgImage
  $: isUsingPostImage = Boolean(postSocialImage)

  // 퍼블리시/수정 시간이 비어 있지 않도록 보강
  $: published = data.publishedDate || new Date(data.post.date).toISOString()
  $: modified = data.modifiedDate || new Date(data.post.updated || data.post.date).toISOString()

  $: url = `${website}/post/${data.post.slug}`
  $: seoTitle = data.post.seoTitle || data.post.title
  $: fullSeoTitle = `${seoTitle} - ${name}`
  $: fullPostTitle = `${data.post.title} - ${name}`

  const getTagUrl = (tag: string) => {
    return `/tags/${encodeURIComponent(tag)}`
  }

  // Breadcrumb items for post page
  $: breadcrumbItems = [
    { label: '홈', href: '/' },
    { label: '포스트', href: '/posts' },
    {
      label: data.post.category,
      href: `/posts/category/${encodeURIComponent(data.post.category)}`
    },
    { label: data.post.title, current: true }
  ]

  const getPostUrl = (slug: string): string => `/post/${encodeURIComponent(slug)}`

  // 글 페이지는 Svelte 런타임 없이(csr = false) 내려가므로, 필요한 상호작용만
  // site-enhance.js 소스를 그대로 인라인해서 실행한다.
  const enhanceCalls = [
    'installThemeToggle()',
    'installImageModal()',
    'installTableOfContents()',
    'installTagScroll()',
    'installBackToPosts()',
    ...(dev ? [] : ['loadVercelAnalytics()'])
  ]
  const enhanceScript =
    `<script>(() => {\n${enhanceSource.replace(/^export /gm, '')}\n${enhanceCalls.join('\n')}\n})()</` +
    'script>'
</script>

<svelte:head>
  <title>{fullSeoTitle}</title>
  <meta name="description" content={data.dynamicDescription?.trim() || data.post.title} />
  <!-- author는 +layout.svelte에서 관리됨 -->
  <link rel="canonical" href={url} />

  {#if data.heroImage}
    <link
      rel="preload"
      as="image"
      href={data.heroImage.src}
      imagesrcset={data.heroImage.srcset}
      imagesizes={data.heroImage.sizes}
      fetchpriority="high"
    />
  {/if}

  <!-- Facebook Meta Tags -->
  <meta property="og:url" content={url} />
  <meta property="og:type" content="article" />
  <meta property="og:title" content={fullPostTitle} />
  <meta property="og:description" content={data.dynamicDescription?.trim() || data.post.title} />
  <meta property="og:image" content={ogImage} />
  {#if !isUsingPostImage}
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/png" />
  {/if}
  <meta property="og:site_name" content={name} />
  <meta property="og:locale" content="ko_KR" />
  <meta property="article:author" content={name} />
  <meta property="article:published_time" content={published} />
  <meta property="article:modified_time" content={modified} />
  <meta property="og:updated_time" content={modified} />
  <meta property="article:section" content={data.post.category} />
  <meta
    property="og:image:alt"
    content={data.post.imageAlt ||
      (isUsingPostImage ? `${data.post.title}의 관련 이미지` : fullPostTitle)}
  />
  {#if data.post.tags && data.post.tags.length > 0}
    {#each data.post.tags as tag}
      <meta property="article:tag" content={tag} />
    {/each}
  {/if}

  <!-- Twitter Meta Tags -->
  <meta name="twitter:card" content="summary_large_image" />
  {#if twitterHandle}
    <meta name="twitter:site" content={twitterHandle} />
    <meta name="twitter:creator" content={twitterHandle} />
  {/if}
  <meta name="twitter:title" content={fullPostTitle} />
  <meta name="twitter:description" content={data.dynamicDescription?.trim() || data.post.title} />
  <meta name="twitter:image" content={ogImage} />
  <meta
    name="twitter:image:alt"
    content={data.post.imageAlt ||
      (isUsingPostImage ? `${data.post.title}의 관련 이미지` : fullPostTitle)}
  />

  {@html jsonLdScript(data.jsonLd)}
  {@html jsonLdScript(data.breadcrumbLd)}
</svelte:head>

<div class="root max-w-2xl mx-auto lg:max-w-none">
  <div class="hidden lg:block pt-8">
    <div class="sticky top-0 w-full flex justify-end pt-11 pr-8">
      <a
        role="button"
        tabindex="0"
        class="items-center justify-center hidden w-10 h-10 mb-8 transition bg-white rounded-full shadow-md -top-1 -left-16 lg:flex group shadow-zinc-800/5 ring-1 ring-zinc-900/5 dark:border dark:border-zinc-700/50 dark:bg-zinc-800 dark:ring-0 dark:focus-visible:ring-2 dark:ring-white/10 dark:hover:border-zinc-700 dark:hover:ring-white/20"
        href="/posts"
        aria-label="Go back to posts"
        data-back-to-posts
      >
        <ArrowLeftIcon
          class="w-4 h-4 transition stroke-zinc-500 group-hover:stroke-zinc-700 dark:stroke-zinc-500 dark:group-hover:stroke-zinc-400"
        />
      </a>
    </div>
  </div>

  <div class="w-full mx-auto overflow-x-hidden">
    <!-- Breadcrumb Navigation -->
    <div class="mt-4 mb-6">
      <Breadcrumb items={breadcrumbItems} />
    </div>

    <article>
      <header class="flex flex-col">
        <h1
          class="mt-6 text-4xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100 sm:text-5xl mb-3 md:mb-4"
        >
          {data.post.title}
        </h1>
        <PostDate class="text-sm sm:text-base" post={data.post} decorate collapsed />
        <TagList tags={data.post.tags ?? []} clickable={true} {getTagUrl} />
        <PostHeroVisual post={data.post} heroImage={data.heroImage} />
      </header>

      <!-- render the post -->
      <div class="prose dark:prose-invert">
        <svelte:component this={data.component} />
      </div>
    </article>

    {#if data.post.previous || data.post.next}
      <nav class="grid grid-cols-1 gap-4 py-8 sm:grid-cols-2" aria-label="포스트 탐색">
        {#if data.post.previous}
          <a
            href={getPostUrl(data.post.previous.slug)}
            rel="prev"
            aria-label={`이전 글: ${data.post.previous.title}`}
            class="group rounded-lg border border-zinc-200 p-4 transition-colors hover:border-teal-500 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:border-zinc-700 dark:hover:border-teal-400 dark:focus-visible:ring-teal-400 dark:focus-visible:ring-offset-zinc-900"
            data-sveltekit-preload-data="hover"
            data-sveltekit-preload-code="viewport"
          >
            <span class="block text-sm text-zinc-500 dark:text-zinc-400">← 이전 글</span>
            <span
              class="mt-1 block font-medium text-zinc-800 group-hover:text-teal-600 dark:text-zinc-100 dark:group-hover:text-teal-400"
            >
              {data.post.previous.title}
            </span>
          </a>
        {/if}

        {#if data.post.next}
          <a
            href={getPostUrl(data.post.next.slug)}
            rel="next"
            aria-label={`다음 글: ${data.post.next.title}`}
            class="group rounded-lg border border-zinc-200 p-4 text-right transition-colors hover:border-teal-500 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:border-zinc-700 dark:hover:border-teal-400 dark:focus-visible:ring-teal-400 dark:focus-visible:ring-offset-zinc-900 sm:col-start-2"
            data-sveltekit-preload-data="hover"
            data-sveltekit-preload-code="viewport"
          >
            <span class="block text-sm text-zinc-500 dark:text-zinc-400">다음 글 →</span>
            <span
              class="mt-1 block font-medium text-zinc-800 group-hover:text-teal-600 dark:text-zinc-100 dark:group-hover:text-teal-400"
            >
              {data.post.next.title}
            </span>
          </a>
        {/if}
      </nav>
    {/if}

    <!-- bio -->
    <hr />
    <div class="py-8">
      <div class="grid gap-8">
        <div class="flex justify-center order-1 col-span-2 gap-6 md:order-2">
          <SocialLinks />
        </div>
        <div class="flex justify-center order-2 md:order-1 col-span-2">
          <a
            href="/about"
            class="inline-block rounded-full"
            data-sveltekit-preload-data="hover"
            data-sveltekit-preload-code="viewport"
          >
            <Image
              src={avatar}
              alt={name}
              width="96"
              height="96"
              class="w-24 h-24 mx-auto rounded-full md:w-28 md:h-28 ring-2 ring-zinc-200 dark:ring-zinc-700"
            />
          </a>
        </div>
        <p
          class="order-3 text-base text-zinc-600 dark:text-zinc-400 flex justify-center col-span-2"
        >
          {bio}
        </p>
      </div>
    </div>
  </div>

  <!-- table of contents -->
  <div class="hidden xl:block pt-10">
    <aside class="sticky hidden w-48 ml-8 xl:block top-8" aria-label="Table of Contents">
      {#key data.post.slug}
        <ToC post={data.post} />
      {/key}
    </aside>
  </div>
</div>

<!-- eslint-disable-next-line svelte/no-at-html-tags -- 빌드 시점에 저장소 안 파일에서 만든 고정 스크립트 -->
{@html enhanceScript}

<style lang="postcss">
  .root {
    display: grid;
    grid-template-columns: 1fr;
  }

  @media (min-width: 1024px) {
    .root {
      /* 42rem matches max-w-2xl */
      grid-template-columns: 1fr 42rem 1fr;
    }
  }
</style>
