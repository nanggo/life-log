<script lang="ts">
  import { Card } from '../ui/Card'

  import type { Heading, Post } from '#lib/types/blog.js'

  export let post: Post

  // slug은 빌드 시점에 rehype-slug가 생성한 id 그대로 (본문 앵커와 항상 일치)
  const headings: Heading[] = (post?.headings ?? []).filter((heading) => heading.slug)

  // 글 페이지는 클라이언트 JS 없이(csr = false) 렌더되므로 목차는 서버에서 모두 그려 두고,
  // 표시(스크롤 200px 이후)와 현재 제목 강조는 #lib/client/site-enhance.js가 맡는다.
</script>

{#if headings.length > 0}
  <div data-toc>
    <!-- placeholder to prevent layout shift -->
    <div class="w-48 h-32 opacity-0" aria-hidden="true" data-toc-placeholder></div>
    <div data-toc-list hidden>
      <Card>
        <slot slot="description">
          <ul class="flex flex-col gap-2">
            {#each headings as heading, index (heading.slug)}
              <li
                class="pl-2 transition-colors border-teal-500 heading text-zinc-500 dark:text-zinc-600 hover:text-zinc-900 dark:hover:text-zinc-100"
                class:active={index === 0}
                data-toc-slug={heading.slug}
                style={`--depth: ${
                  // consider h1 and h2 at the same depth, as h1 will only be used for page title
                  Math.max(0, heading.depth - 1)
                }`}
              >
                <a href="#{heading.slug}">
                  {heading.value}
                </a>
              </li>
            {/each}
          </ul>
        </slot>
      </Card>
    </div>
  </div>
{:else}
  <div class="w-48 h-32 opacity-0" aria-hidden="true"></div>
{/if}

<style lang="postcss">
  @reference '../../../app.css';

  .heading {
    padding-left: calc(var(--depth, 0) * 0.35rem);
  }

  .active {
    @apply font-medium text-slate-900 border-l-2 -ml-[2px];
  }

  /* can't use dark: modifier in @apply */
  :global(.dark) .active {
    @apply text-slate-100;
  }
</style>
