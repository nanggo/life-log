<script lang="ts">
  import { preloadDataOnViewport as preloadDataOnViewportAction } from '#lib/actions/preload-data-on-viewport.js'

  export let as: string = 'div'
  export let href: string | undefined = undefined
  export let preloadDataOnViewport: boolean = false
  // 대상이 클라이언트 렌더를 안 하는 페이지(글 페이지)면 SvelteKit 라우터를 거치지 않고 문서 이동
  export let reload: boolean = false

  let _class: string | undefined = undefined
  export { _class as class }
</script>

<svelte:element
  this={as}
  class={['relative flex flex-col items-start group', _class].join(' ')}
  {...$$restProps}
>
  <slot name="eyebrow" />

  {#if $$slots.title}
    <div class="text-base font-semibold tracking-tight text-zinc-800 dark:text-zinc-100">
      {#if href}
        <div
          class="absolute z-0 transition scale-95 opacity-0 -inset-y-6 -inset-x-4 bg-zinc-50 group-hover:scale-100 group-hover:opacity-100 dark:bg-zinc-800/50 sm:-inset-x-6 sm:rounded-2xl"
        ></div>

        <a
          {href}
          data-sveltekit-reload={reload ? '' : undefined}
          data-sveltekit-preload-data={reload ? undefined : 'hover'}
          data-sveltekit-preload-code={reload ? undefined : 'viewport'}
          use:preloadDataOnViewportAction={{ href, enabled: preloadDataOnViewport && !reload }}
        >
          <span class="absolute z-20 -inset-y-6 -inset-x-4 sm:-inset-x-6 sm:rounded-2xl"></span>
          <span class="relative z-10">
            <slot name="title" />
          </span>
        </a>
      {:else}
        <slot name="title" />
      {/if}
    </div>
  {/if}

  {#if $$slots.description}
    <div
      class="relative flex-1 text-sm text-zinc-600 dark:text-zinc-400"
      class:mt-2={!!$$slots.title}
    >
      <slot name="description" />
    </div>
  {/if}

  {#if $$slots.actions}
    <div aria-hidden="true" class="relative z-10 flex items-center mt-4">
      <slot name="actions" />
    </div>
  {/if}
</svelte:element>
