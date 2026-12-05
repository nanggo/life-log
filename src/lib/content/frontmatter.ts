import { Category } from '#lib/types/blog.js'
import { isValidDate } from '#lib/utils/date.js'

/** frontmatter에 실제로 적히는 값 (mdsvex가 넘겨주는 metadata 그대로) */
export type RawFrontmatter = Record<string, unknown>

export type ValidFrontmatter = {
  title: string
  description: string
  date: string
  category: Category
  tags: string[]
  draft: boolean
}

export type FrontmatterResult =
  { ok: true; value: ValidFrontmatter } | { ok: false; errors: string[] }

const CATEGORY_VALUES = Object.values(Category) as string[]

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

/**
 * tags는 배열(권장) 또는 '#태그1 #태그2' 형태의 문자열을 허용합니다.
 */
export const normalizeTags = (tags: unknown): string[] | undefined => {
  if (tags === undefined || tags === null) return []
  if (Array.isArray(tags)) {
    if (!tags.every((tag) => typeof tag === 'string')) return undefined
    return tags.map((tag) => tag.trim()).filter((tag) => tag.length > 0)
  }
  if (typeof tags === 'string') {
    return tags
      .split('#')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0)
  }
  return undefined
}

/**
 * 글 frontmatter를 검사하고 정규화합니다.
 * 빠진 값을 조용히 기본값(빌드 날짜, '개발' 카테고리)으로 채우지 않고 오류로 돌려줍니다.
 */
export const validateFrontmatter = (metadata: RawFrontmatter | undefined): FrontmatterResult => {
  const fm = metadata ?? {}
  const errors: string[] = []
  const draft = fm.draft === true

  if (fm.draft !== undefined && typeof fm.draft !== 'boolean') {
    errors.push(`draft는 true/false여야 합니다 (현재: ${JSON.stringify(fm.draft)})`)
  }

  if (!isNonEmptyString(fm.title)) {
    errors.push('title이 없습니다')
  }

  if (fm.description !== undefined && typeof fm.description !== 'string') {
    errors.push('description은 문자열이어야 합니다')
  } else if (!draft && !isNonEmptyString(fm.description)) {
    errors.push('description이 없습니다 (draft가 아닌 글은 필수)')
  }

  const rawDate = fm.date
  if (rawDate === undefined || rawDate === null || rawDate === '') {
    errors.push('date가 없습니다')
  } else if (
    !(typeof rawDate === 'string' || rawDate instanceof Date) ||
    !isValidDate(rawDate as string | Date)
  ) {
    errors.push(`date를 날짜로 읽을 수 없습니다 (현재: ${JSON.stringify(rawDate)})`)
  }

  const rawCategory = typeof fm.category === 'string' ? fm.category.trim() : fm.category
  if (!isNonEmptyString(rawCategory)) {
    errors.push(`category가 없습니다 (${CATEGORY_VALUES.join('/')} 중 하나)`)
  } else if (!CATEGORY_VALUES.includes(rawCategory)) {
    errors.push(
      `category '${rawCategory}'는 허용되지 않습니다 (${CATEGORY_VALUES.join('/')} 중 하나)`
    )
  }

  const tags = fm.tags === undefined || fm.tags === null ? undefined : normalizeTags(fm.tags)
  if (fm.tags === undefined || fm.tags === null) {
    errors.push('tags가 없습니다 (태그가 없으면 tags: [] 로 명시)')
  } else if (!tags) {
    errors.push('tags는 문자열 배열 또는 "#태그" 문자열이어야 합니다')
  }

  if (errors.length > 0) return { ok: false, errors }

  return {
    ok: true,
    value: {
      title: fm.title as string,
      description: typeof fm.description === 'string' ? fm.description : '',
      date: rawDate instanceof Date ? rawDate.toISOString() : String(rawDate),
      category: rawCategory as Category,
      tags: tags as string[],
      draft
    }
  }
}

/**
 * 여러 글의 검사 결과를 모아, 하나라도 실패하면 파일 경로와 함께 한 번에 던집니다.
 */
export const assertValidFrontmatter = (
  results: Array<{ filepath: string; result: FrontmatterResult }>
): void => {
  const failures = results.flatMap(({ filepath, result }) =>
    result.ok ? [] : [`- ${filepath}\n${result.errors.map((e) => `    · ${e}`).join('\n')}`]
  )
  if (failures.length > 0) {
    throw new Error(`글 frontmatter 오류 ${failures.length}건:\n${failures.join('\n')}`)
  }
}
