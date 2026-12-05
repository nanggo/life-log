import { describe, it, expect } from 'vitest'

import { createSafeSlug, toPublicImageUrl } from './posts'

describe('포스트 유틸리티 함수', () => {
  describe('createSafeSlug', () => {
    it('빈 값이나 null/undefined에 대해 빈 문자열을 반환해야 함', () => {
      expect(createSafeSlug('')).toBe('')
      expect(createSafeSlug(null as any)).toBe('')
      expect(createSafeSlug(undefined as any)).toBe('')
    })

    it('공백을 제거하고 소문자로 변환해야 함', () => {
      expect(createSafeSlug('  Hello World  ')).toBe('hello-world')
      expect(createSafeSlug('HELLO')).toBe('hello')
    })

    it('공백을 하이픈으로 변환하고 인코딩해야 함', () => {
      expect(createSafeSlug('hello world')).toBe('hello-world')
      expect(createSafeSlug('multiple   spaces')).toBe('multiple-spaces') // \s+ 정규식이 여러 공백을 하나의 하이픈으로 변환
    })

    it('특수문자를 URL 인코딩해야 함', () => {
      expect(createSafeSlug('hello@world')).toBe('hello%40world')
      expect(createSafeSlug('path/to/file')).toBe('path%2Fto%2Ffile')
      expect(createSafeSlug('query?param=value')).toBe('query%3Fparam%3Dvalue')
    })

    it('유니코드 문자를 처리해야 함', () => {
      expect(createSafeSlug('café')).toBe('caf%C3%A9')
      expect(createSafeSlug('한글')).toBe('%ED%95%9C%EA%B8%80')
    })
  })

  describe('toPublicImageUrl', () => {
    it('외부 URL과 절대 경로는 그대로 둔다', () => {
      expect(toPublicImageUrl('https://example.com/a.png', 'post')).toBe(
        'https://example.com/a.png'
      )
      expect(toPublicImageUrl('/post/cover.webp', 'post')).toBe('/post/cover.webp')
    })

    it('./ 상대 경로는 글 폴더 기준 경로로 바꾼다', () => {
      expect(toPublicImageUrl('./cover.webp', 'my-post')).toBe('/my-post/cover.webp')
    })

    it('그 밖의 경로는 루트 기준으로 바꾼다', () => {
      expect(toPublicImageUrl('images/a.png', 'my-post')).toBe('/images/a.png')
    })
  })
})
