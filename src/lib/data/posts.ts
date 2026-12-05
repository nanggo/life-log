import type { Component } from 'svelte'
import { render as renderComponent } from 'svelte/server'

import { deriveFromHtml } from '#lib/content/derive.js'
import {
  assertValidFrontmatter,
  validateFrontmatter,
  type RawFrontmatter
} from '#lib/content/frontmatter.js'
import { Category } from '#lib/types/blog.js'
import type { Post } from '#lib/types/blog.js'
import { formatDate, formatDisplayDate } from '#lib/utils/date.js'
import { toPublicImageUrl } from '#lib/utils/posts.js'
import { browser, dev } from '$app/env'

type PostModule = {
  default: Component
  metadata?: RawFrontmatter
}

// we require some server-side APIs to parse all metadata
if (browser) {
  throw new Error(`posts can only be imported server-side`)
}

const toPublicPostImageUrl = (imageUrl: unknown, slug: string): string | undefined => {
  const image = typeof imageUrl === 'string' ? imageUrl.trim() : undefined
  return image ? toPublicImageUrl(image, slug) : undefined
}

const slugFromPath = (filepath: string): string =>
  filepath
    .replace(/(\/index)?\.md/, '')
    .split('/')
    .pop() || ''

const postModules = Object.entries(
  import.meta.glob('/posts/**/*.md', { eager: true }) as Record<string, PostModule>
)

// frontmatter를 먼저 전부 검사해서, 잘못된 글이 있으면 파일 경로와 함께 빌드를 멈춘다
const validated = postModules.map(([filepath, module]) => ({
  filepath,
  module,
  result: validateFrontmatter(module.metadata)
}))
assertValidFrontmatter(validated)

/**
 * 검사를 통과한 frontmatter와 렌더된 본문으로 Post를 만듭니다.
 */
const toPost = ({ filepath, module, result }: (typeof validated)[number]): Post => {
  if (!result.ok) throw new Error(`unreachable: ${filepath}`)
  const fm = result.value
  const raw = module.metadata ?? {}
  const slug = slugFromPath(filepath)

  const derived = deriveFromHtml(
    renderComponent(module.default).body,
    typeof raw.preview === 'string' && raw.preview ? raw.preview : undefined
  )

  // validateFrontmatter가 날짜 형식을 이미 확인했으므로 formatDate는 항상 값을 돌려준다
  const date = formatDate(fm.date) as string

  return {
    ...(raw as Partial<Post>),
    title: fm.title,
    slug,
    description: fm.description,
    date,
    // 클라이언트에서 date-fns 없이 바로 쓰는 표시용 날짜 (빌드 시점 포맷)
    displayDate: formatDisplayDate(date) ?? date,
    category: fm.category,
    tags: fm.tags,
    preview: derived.preview,
    readingTime: derived.readingTime,
    isIndexFile: filepath.endsWith('/index.md'),
    headings: derived.headings,
    firstImageUrl: derived.firstImageUrl,
    image: toPublicPostImageUrl(raw.image, slug)
  }
}

// 모든 태그 수집 및 빈도 계산을 위한 변수 초기화
const tagCounts: Record<string, number> = {}
const tagSet = new Set<string>()

// 카테고리별 포스트 개수를 저장하는 변수
const categoryCounts: Record<Category, number> = {
  [Category.DAILY]: 0,
  [Category.DEVELOPMENT]: 0,
  [Category.THOUGHTS]: 0,
  [Category.REVIEW]: 0
}

// Get all posts and add metadata
export const posts = validated
  .map(toPost)
  .filter((post) => dev || !post.draft)
  // sort by date
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  // next/previous 참조 추가 및 태그/카테고리 계산을 한 번의 순회로 처리
  .map((post, index, allPosts) => {
    // processPostMetadata에서 post.tags를 항상 배열로 보장하므로 추가 확인 불필요
    post.tags.forEach((tag: string) => {
      if (tag) {
        // 유니크한 태그와 태그별 개수 집계
        tagSet.add(tag)
        tagCounts[tag] = (tagCounts[tag] || 0) + 1
      }
    })

    // 카테고리별 개수 집계
    if (post.category) {
      categoryCounts[post.category]++
    }

    return {
      ...post,
      next: allPosts[index - 1]
        ? {
            slug: allPosts[index - 1].slug,
            title: allPosts[index - 1].title
          }
        : undefined,
      previous: allPosts[index + 1]
        ? {
            slug: allPosts[index + 1].slug,
            title: allPosts[index + 1].title
          }
        : undefined
    }
  })

// 태그를 빈도순으로 정렬하고, 빈도가 같으면 알파벳순으로 정렬
export const allTags = Array.from(tagSet).sort((a: string, b: string) => {
  const countDiff = tagCounts[b] - tagCounts[a]
  return countDiff !== 0 ? countDiff : a.localeCompare(b)
})

/**
 * 특정 카테고리의 포스트들을 반환합니다.
 * @param category - 필터링할 카테고리
 * @returns 해당 카테고리의 포스트 배열 (날짜순 정렬)
 */
export function getPostsByCategory(category: Category): Post[] {
  return posts.filter((post) => post.category === category)
}

/**
 * 카테고리 정렬 순서 정의
 */
const CATEGORY_ORDER = [Category.DAILY, Category.THOUGHTS, Category.DEVELOPMENT, Category.REVIEW]

/**
 * 모든 카테고리별 포스트 개수를 반환합니다.
 * @returns 카테고리별 포스트 개수 객체 (정렬된 순서)
 */
export function getCategoryCounts(): Record<Category, number> {
  return { ...categoryCounts }
}

/**
 * 정렬된 순서로 카테고리 목록을 반환합니다.
 * @returns 정렬된 카테고리 배열 (일상 -> 생각 -> 개발 -> 리뷰)
 */
export function getSortedCategories(): Category[] {
  return [...CATEGORY_ORDER]
}

/**
 * 카테고리별 정보를 정렬된 순서로 반환합니다.
 * @returns 카테고리 정보 배열 (포스트 개수 포함)
 */
export function getCategoryInfos(): Array<{ category: Category; count: number }> {
  return CATEGORY_ORDER.map((category) => ({
    category,
    count: categoryCounts[category]
  }))
}

/**
 * 특정 태그를 포함한 포스트들을 반환합니다.
 * @param tag - 필터링할 태그
 * @returns 해당 태그를 포함한 포스트 배열 (날짜순 정렬)
 */
export function getPostsByTag(tag: string): Post[] {
  return posts.filter((post) => post.tags.includes(tag))
}

/**
 * 태그별 포스트 개수를 반환합니다.
 * @returns 태그별 포스트 개수 객체
 */
export function getTagCounts(): Record<string, number> {
  return { ...tagCounts }
}

/**
 * 모든 태그와 각 태그별 포스트 개수를 정렬된 순서로 반환합니다.
 * @returns 태그 정보 배열 (포스트 개수 순으로 정렬, 동일하면 알파벳순)
 */
export function getAllTagsWithCounts(): Array<{ tag: string; count: number }> {
  return allTags.map((tag) => ({
    tag,
    count: tagCounts[tag]
  }))
}
