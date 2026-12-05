/**
 * Dynamically loads the svelte component for the post (only possible in +page.js)
 * and pass on the data from +page.server.js
 *
 * @type {import('@sveltejs/kit').PageLoad}
 */
import allPosts from 'virtual:post-loaders'

export const prerender = true

export async function load({ data }) {
  // Find the correct post file
  const postKey = data.post.isIndexFile
    ? `/posts/${data.post.slug}/index.md`
    : `/posts/${data.post.slug}.md`

  const postLoader = allPosts[postKey]
  if (!postLoader) {
    throw new Error(`Post not found: ${postKey}`)
  }

  const component = await postLoader()

  return {
    post: data.post,
    component: component.default,
    dynamicDescription: data.dynamicDescription,
    jsonLd: data.jsonLd,
    breadcrumbLd: data.breadcrumbLd,
    socialMediaImage: data.socialMediaImage,
    isPostImage: data.isPostImage,
    heroImage: data.heroImage,
    publishedDate: data.publishedDate,
    modifiedDate: data.modifiedDate,
    layout: {
      fullWidth: true
    }
  }
}

// 글 페이지는 정적 HTML + 작은 인라인 스크립트로 충분하므로 Svelte 클라이언트 번들을 싣지 않는다
// (다크 모드·이미지 모달·목차 등은 #lib/client/site-enhance.js)
export const csr = false
