import { parse, type HTMLElement } from 'node-html-parser'
import readingTime from 'reading-time'

import type { Heading } from '#lib/types/blog.js'

/**
 * 렌더된 본문 HTML에서 목록·SEO에 쓰는 값을 뽑아냅니다.
 * (rehype-slug id와 코드 하이라이트가 반영된 최종 HTML이 기준)
 */

const PREVIEW_IMAGE_STYLE =
  'max-height: 200px; width: auto; min-width: 200px; max-width: 100%; object-fit: cover;'

/** preview HTML의 이미지에 목록용 크기 제한 스타일을 붙입니다. */
export const optimizePreviewImages = (previewElement: HTMLElement | null) => {
  if (!previewElement) return previewElement

  previewElement.querySelectorAll('img').forEach((img: HTMLElement) => {
    if (img.getAttribute('src')) {
      const existingStyle = img.getAttribute('style') || ''
      img.setAttribute('style', `${existingStyle}; ${PREVIEW_IMAGE_STYLE}`)
    }
  })

  return previewElement
}

/** 요소의 평문 텍스트를 maxLength까지 잘라 돌려줍니다. */
export const extractPlainText = (element: HTMLElement | null, maxLength: number = 150): string => {
  if (!element) return ''

  const text = element.structuredText
    ? element.structuredText.trim()
    : element.text.replace(/\s+/g, ' ').trim()

  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
}

/** 본문 읽기 시간(분). 텍스트가 없으면 1분. */
export const calculateReadingTime = (html: HTMLElement): number => {
  const textContent = html.structuredText || html.text || ''
  if (!textContent.trim()) return 1

  const { minutes } = readingTime(textContent)
  const safeMinutes = Number.isFinite(minutes) ? minutes : 0
  return Math.max(1, Math.ceil(safeMinutes))
}

/** 10자 넘는 첫 문단, 없으면 첫 문단. */
export const findPreviewParagraph = (html: HTMLElement): HTMLElement | null => {
  const paragraphs = html.querySelectorAll('p')
  return paragraphs.find((p) => p.text.trim().length > 10) ?? paragraphs[0] ?? null
}

/** ToC용 h2/h3. slug는 rehype-slug가 만든 id를 그대로 써서 본문 앵커와 맞춥니다. */
export const extractHeadings = (html: HTMLElement): Heading[] =>
  html.querySelectorAll('h2, h3').map((heading) => ({
    depth: parseInt(heading.tagName.substring(1)),
    value: heading.text.trim(),
    slug: heading.getAttribute('id') ?? ''
  }))

export type DerivedContent = {
  preview: { html: string; text: string }
  readingTime: number
  headings: Heading[]
  firstImageUrl: string | undefined
}

/**
 * 렌더된 본문 HTML 문자열에서 파생 값을 한 번에 계산합니다.
 * @param previewOverride frontmatter의 preview(HTML). 있으면 본문 첫 문단 대신 씁니다.
 */
export const deriveFromHtml = (bodyHtml: string, previewOverride?: string): DerivedContent => {
  const html = parse(bodyHtml)

  const firstImageUrl = html.querySelector('img')?.getAttribute('src')?.trim() || undefined
  const preview = optimizePreviewImages(
    previewOverride ? parse(previewOverride) : findPreviewParagraph(html)
  )

  return {
    preview: {
      html: preview?.toString() || '',
      text: extractPlainText(preview)
    },
    readingTime: calculateReadingTime(html),
    headings: extractHeadings(html),
    firstImageUrl
  }
}
