/**
 * 안전한 URL slug를 생성합니다.
 *
 * @param {string} slug - 원본 slug 문자열
 * @returns {string} URL에 안전한 slug 문자열
 */
export function createSafeSlug(slug: string): string {
  if (!slug) return ''

  return encodeURIComponent(slug.trim().toLowerCase().replace(/\s+/g, '-'))
}

/**
 * frontmatter나 본문의 이미지 경로를 사이트에서 서빙되는 공개 경로로 바꿉니다.
 * 외부 URL과 절대 경로는 그대로 두고, `./`로 시작하는 상대 경로는 글 폴더 기준으로 바꿉니다.
 *
 * @param {string} imageUrl - 원본 이미지 경로
 * @param {string} slug - 글 slug
 * @returns {string} 공개 이미지 경로
 */
export function toPublicImageUrl(imageUrl: string, slug: string): string {
  if (imageUrl.startsWith('http') || imageUrl.startsWith('/')) {
    return imageUrl
  }

  if (imageUrl.startsWith('./')) {
    return `/${slug}/${imageUrl.slice(2)}`
  }

  return `/${imageUrl}`
}
