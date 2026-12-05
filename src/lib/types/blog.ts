/**
 * 블로그 도메인 타입 정의
 *
 * Post와 그 메타데이터, 카테고리 등 블로그 핵심 타입을 정의합니다.
 */

/**
 * 블로그 포스트 카테고리
 */
export enum Category {
  DAILY = '일상',
  DEVELOPMENT = '개발',
  THOUGHTS = '생각',
  REVIEW = '리뷰'
}

/**
 * 포스트 미리보기 정보
 */
export interface PostPreview {
  /** HTML 형태의 미리보기 */
  html: string
  /** 텍스트 형태의 미리보기 */
  text: string
}

/**
 * 상세 페이지의 반응형 히어로 이미지 정보
 */
export interface HeroImage {
  src: string
  srcset?: string
  sizes?: string
  width?: number
  height?: number
}

/**
 * 포스트 메타데이터 (frontmatter)
 */
export interface PostMetadata {
  /** URL 슬러그 */
  slug: string
  /** 포스트 제목 */
  title: string
  /** 검색 결과/공유용 제목 (선택사항) */
  seoTitle?: string
  /** 포스트 설명 */
  description: string
  /** 발행일 */
  date: string
  /** 빌드 시점에 포맷된 표시용 발행일 (예: June 12, 2026) */
  displayDate: string
  /** 업데이트일 (선택사항) */
  updated?: string
  /** 카테고리 */
  category: Category
  /** 태그 목록 */
  tags: string[]
  /** 초안 여부 */
  draft?: boolean
  /** 미리보기 정보 */
  preview: PostPreview
  /** 커버 이미지 (선택사항) */
  image?: string
  /** 커버 이미지 대체 텍스트 */
  imageAlt?: string
  /** 작성자 정보 (선택사항) */
  author?: string
  /** 읽기 시간 (분) */
  readingTime: number
}

/**
 * 연결된 포스트 정보 (이전/다음 포스트용)
 */
export interface LinkedPost {
  /** URL 슬러그 */
  slug: string
  /** 포스트 제목 */
  title: string
}

/**
 * 헤딩 정보
 */
export interface Heading {
  /** 헤딩 레벨 (1-6) */
  depth: number
  /** 헤딩 텍스트 */
  value: string
  /** rehype-slug가 생성한 헤딩 id (앵커 링크용) */
  slug: string
}

/**
 * 완전한 포스트 정보
 */
export interface Post extends PostMetadata {
  /** 인덱스 파일 여부 */
  isIndexFile: boolean
  /** 헤딩 목록 */
  headings: Heading[]
  /** 본문에서 추출한 첫 번째 이미지 URL (OG 이미지 등용, 선택사항) */
  firstImageUrl?: string
  /** 이전 포스트 */
  previous?: LinkedPost
  /** 다음 포스트 */
  next?: LinkedPost
  /** 숙련도 레벨 (기술 글용) */
  proficiencyLevel?: string
  /** 의존성 (기술 글용) */
  dependencies?: string
}
