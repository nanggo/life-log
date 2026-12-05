---
title: 제어 컴포넌트와 비제어 컴포넌트
seoTitle: 'React 제어 컴포넌트와 비제어 컴포넌트 차이'
description: '면접 질문을 계기로 React의 제어 컴포넌트와 비제어 컴포넌트 차이를 정리했다. state와 ref로 입력값을 다루는 방식, 각각의 장단점, 언제 어느 쪽을 쓰는지 적었다.'
date: 2023-08-28T20:08:56.000Z
updated: '2026-12-05T23:50:00+09:00'
tags:
  - frontend
draft: false
slug: controlled-and-uncontrolled-component
category: 개발
image: ./cover.webp
imageAlt: '두 가지 입력 상태 관리 방식을 비교하는 추상 폼 일러스트'
---

얼마 전 면접에서 질문을 받은 기억이 나서 리마인드 할 겸 정리한다. React에서 입력 컴포넌트는 값을 누가 들고 있느냐에 따라 "Controlled"와 "Uncontrolled"로 나눌 수 있다.

### Controlled Components

Controlled Component는 값을 React state가 들고 있는 컴포넌트다. input의 value를 state에 연결하고, 값이 바뀔 때마다 onChange에서 state를 업데이트한다.

```jsx
import React, { useState } from 'react'

function ControlledComponent() {
  const [inputValue, setInputValue] = useState('')

  const handleChange = (event) => {
    setInputValue(event.target.value)
  }

  return <input type="text" value={inputValue} onChange={handleChange} />
}
```

장점:

- 값이 state에 있으니 다른 UI와 맞추기 쉽다.
- 입력할 때마다 검증하거나 다른 UI를 바로 바꿀 수 있다.

단점:

- Overhead: 입력할 때마다 state가 바뀌고 리렌더링된다. 폼이 크고 복잡하면 성능 문제가 생기거나 입력이 버벅일 수 있다.
- 복잡성: 간단한 입력 필드 하나에도 state와 핸들러를 만들어야 한다.

### Uncontrolled Components

Uncontrolled Component는 값을 DOM이 들고 있는 컴포넌트다. 필요할 때 ref로 DOM에서 값을 꺼내 쓴다.

```jsx
import React, { useRef } from 'react'

function UncontrolledComponent() {
  const inputRef = useRef(null)

  const handleSubmit = () => {
    console.log(inputRef.current.value)
  }

  return (
    <>
      <input type="text" ref={inputRef} />
      <button onClick={handleSubmit}>Submit</button>
    </>
  )
}
```

장점:

- 코드가 간결하고, DOM의 원래 동작 방식에 가깝다.
- 입력할 때마다 리렌더링되지 않는다.

단점:

- DOM 직접 접근: ref로 DOM에 직접 접근하니 React의 선언적인(Declarative) 방식에서 벗어난다.
- 일관성 부족: 값이 DOM과 state에 나뉘어 있으면 폼 전체 상태를 맞추기 어렵다.
- 상호 작용 제한: 입력값에 따라 다른 컴포넌트를 바로 바꿔야 하는 경우에는 쓰기 불편하다.

### 언제 무엇을 사용해야 할까?

- 입력값을 다른 컴포넌트와 자주 주고받아야 하면 Controlled Component가 낫다.
- 간단한 폼이나 한 번만 쓰는 컴포넌트라면 Uncontrolled Component로 코드를 짧게 유지할 수 있다.

### 결론

결국 차이는 입력값을 React state가 들고 있느냐, DOM이 들고 있느냐다. 값이 바뀔 때마다 다른 UI에 반영해야 하면 Controlled를, 제출할 때 한 번만 값을 읽으면 되는 단순한 폼이면 Uncontrolled를 쓰는 편이 코드가 짧다.
