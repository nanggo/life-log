---
title: react-query에서 Type "unknown" is not assignable to type 에러
seoTitle: 'React Query unknown 타입 에러 해결 방법'
description: 'React Query에서 Type unknown is not assignable to type 오류가 발생하는 이유와 해결 방법을 정리했다. 타입 단언과 useQuery 제네릭 지정으로 반환 데이터 타입을 명확히 다루는 흐름을 설명한다.'
date: 2023-03-25T14:03:40.000Z
updated: '2026-12-05T23:50:00+09:00'
tags:
  - frontend
draft: false
slug: type-unknown-error-at-react-query
category: 개발
image: ./cover.webp
imageAlt: '불확실한 데이터가 명확한 타입 상자로 정리되는 일러스트'
---

react-query를 쓰다 보면 한 번쯤 마주치는 에러라, 해결 방법을 기록해 둔다.

`Type 'unknown' is not assignable to type` 오류는 `unknown` 타입 값을 더 구체적인 타입의 변수나 속성에 넣으려고 할 때 난다. react-query에서는 쿼리가 돌려주는 데이터의 타입을 TypeScript가 추론하지 못할 때 주로 만난다.

해결 방법은 두 가지다. 타입 단언을 쓰거나, useQuery에 제네릭 타입을 지정하면 된다.

1. 타입 단언

데이터를 받은 뒤 `as`로 타입을 직접 알려준다. 데이터 타입이 `MyDataType`이라면 이렇게 쓴다.

```typescript
import { useQuery } from 'react-query'

const { data } = useQuery('myQueryKey', fetchMyData)
const typedData = data as MyDataType // 타입 단언
```

2. useQuery에 제네릭 타입 지정

`useQuery`를 호출할 때 제네릭으로 타입을 넘기면 TypeScript가 반환 데이터의 타입을 알게 된다.

```typescript
import { useQuery } from 'react-query'

const { data } = useQuery<MyDataType>('myQueryKey', fetchMyData)
```

어느 쪽이든 실제로 내려오는 데이터와 타입이 맞아야 한다. 타입만 맞춰 두고 실제 데이터 모양이 다르면, 타입 검사는 통과해도 런타임에 에러가 난다.
