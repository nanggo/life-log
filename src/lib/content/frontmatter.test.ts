import { describe, expect, it } from 'vitest'

import { assertValidFrontmatter, normalizeTags, validateFrontmatter } from './frontmatter'

import { Category } from '#lib/types/blog.js'

const valid = {
  title: '제목',
  description: '설명',
  date: '2025-07-10T00:00:00.000Z',
  category: '개발',
  tags: ['svelte', 'blog']
}

describe('validateFrontmatter', () => {
  it('정상 frontmatter를 정규화해서 돌려준다', () => {
    const result = validateFrontmatter(valid)
    expect(result).toEqual({
      ok: true,
      value: {
        title: '제목',
        description: '설명',
        date: '2025-07-10T00:00:00.000Z',
        category: Category.DEVELOPMENT,
        tags: ['svelte', 'blog'],
        draft: false
      }
    })
  })

  it.each([
    ['title', { ...valid, title: '' }, 'title'],
    ['date 누락', { ...valid, date: undefined }, 'date가 없습니다'],
    ['date 형식', { ...valid, date: '언젠가' }, '날짜로 읽을 수 없습니다'],
    ['category 누락', { ...valid, category: undefined }, 'category가 없습니다'],
    ['category 오타', { ...valid, category: '개밟' }, "category '개밟'"],
    ['description 누락', { ...valid, description: undefined }, 'description이 없습니다'],
    ['tags 타입', { ...valid, tags: 3 }, 'tags는'],
    ['tags 누락', { ...valid, tags: undefined }, 'tags가 없습니다'],
    ['tags null', { ...valid, tags: null }, 'tags가 없습니다'],
    ['draft 타입', { ...valid, draft: 'yes' }, 'draft는']
  ])('%s 오류를 잡는다', (_name, fm, message) => {
    const result = validateFrontmatter(fm)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.join('\n')).toContain(message)
  })

  it('빌드 날짜나 기본 카테고리로 조용히 채우지 않는다', () => {
    const result = validateFrontmatter({ title: '제목', description: '설명', tags: [] })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors).toHaveLength(2)
  })

  it('명시적인 빈 tags 배열은 허용한다', () => {
    const result = validateFrontmatter({ ...valid, tags: [] })
    expect(result.ok && result.value.tags).toEqual([])
  })

  it('draft 글은 description이 없어도 된다', () => {
    const result = validateFrontmatter({ ...valid, description: undefined, draft: true })
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.description).toBe('')
  })

  it("category 앞뒤 공백과 '개발' 같은 따옴표 값도 받는다", () => {
    const result = validateFrontmatter({ ...valid, category: ' 리뷰 ' })
    expect(result.ok && result.value.category).toBe(Category.REVIEW)
  })

  it('Date 객체 날짜도 받는다', () => {
    const result = validateFrontmatter({ ...valid, date: new Date('2024-01-02T00:00:00Z') })
    expect(result.ok && result.value.date).toBe('2024-01-02T00:00:00.000Z')
  })

  it('metadata가 없으면 오류', () => {
    expect(validateFrontmatter(undefined).ok).toBe(false)
  })
})

describe('normalizeTags', () => {
  it('배열, # 문자열, 빈 값을 처리한다', () => {
    expect(normalizeTags(['a', ' b ', ''])).toEqual(['a', 'b'])
    expect(normalizeTags('#일상 #회고')).toEqual(['일상', '회고'])
    expect(normalizeTags(undefined)).toEqual([])
    expect(normalizeTags([1])).toBeUndefined()
  })
})

describe('assertValidFrontmatter', () => {
  it('실패한 글을 파일 경로와 함께 한 번에 알린다', () => {
    expect(() =>
      assertValidFrontmatter([
        { filepath: '/posts/ok.md', result: validateFrontmatter(valid) },
        { filepath: '/posts/a.md', result: validateFrontmatter({ ...valid, date: 'x' }) },
        { filepath: '/posts/b.md', result: validateFrontmatter({ ...valid, category: 'x' }) }
      ])
    ).toThrowError(/오류 2건[\s\S]*\/posts\/a\.md[\s\S]*\/posts\/b\.md/)
  })

  it('모두 통과하면 던지지 않는다', () => {
    expect(() =>
      assertValidFrontmatter([{ filepath: '/posts/ok.md', result: validateFrontmatter(valid) }])
    ).not.toThrow()
  })
})
