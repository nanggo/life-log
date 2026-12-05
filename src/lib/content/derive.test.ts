import { describe, expect, it } from 'vitest'

import { deriveFromHtml } from './derive'

const body = `
<p>짧음</p>
<p>이 문단이 미리보기로 쓰일 첫 번째 긴 문단입니다.</p>
<h2 id="intro">소개</h2>
<p><img src="/posts/a/cover.webp" alt="표지"></p>
<h3 id="detail">자세히</h3>
<h4 id="skip">넘김</h4>
`

describe('deriveFromHtml', () => {
  it('10자 넘는 첫 문단을 미리보기로 쓴다', () => {
    const { preview } = deriveFromHtml(body)
    expect(preview.text).toBe('이 문단이 미리보기로 쓰일 첫 번째 긴 문단입니다.')
    expect(preview.html).toContain('<p>')
  })

  it('frontmatter preview가 있으면 그것을 쓰고 이미지에 크기 제한을 붙인다', () => {
    const { preview } = deriveFromHtml(body, '<p><img src="/x.webp">요약</p>')
    expect(preview.text).toBe('요약')
    expect(preview.html).toContain('max-height: 200px')
  })

  it('h2/h3만 rehype-slug id로 목차를 만든다', () => {
    expect(deriveFromHtml(body).headings).toEqual([
      { depth: 2, value: '소개', slug: 'intro' },
      { depth: 3, value: '자세히', slug: 'detail' }
    ])
  })

  it('첫 이미지 주소를 돌려준다', () => {
    expect(deriveFromHtml(body).firstImageUrl).toBe('/posts/a/cover.webp')
    expect(deriveFromHtml('<p>이미지가 없는 본문입니다</p>').firstImageUrl).toBeUndefined()
  })

  it('읽기 시간은 최소 1분', () => {
    expect(deriveFromHtml('').readingTime).toBe(1)
    expect(deriveFromHtml(`<p>${'단어 '.repeat(2000)}</p>`).readingTime).toBeGreaterThan(1)
  })

  it('미리보기 텍스트는 150자에서 자른다', () => {
    const { preview } = deriveFromHtml(`<p>${'가'.repeat(200)}</p>`)
    expect(preview.text).toHaveLength(153)
    expect(preview.text.endsWith('...')).toBe(true)
  })

  it('문단이 없으면 빈 미리보기', () => {
    expect(deriveFromHtml('<h2>제목만</h2>').preview).toEqual({ html: '', text: '' })
  })
})
