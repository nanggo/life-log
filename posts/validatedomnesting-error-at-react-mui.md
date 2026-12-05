---
title: react mui에서 validateDOMNesting 에러
seoTitle: 'React MUI validateDOMNesting 에러 해결'
description: 'React Material UI TableCell 사용 중 validateDOMNesting 오류가 발생한 원인과 해결 방법을 정리했다. 올바른 table, thead, tbody, tr 구조 안에 th와 td를 배치해야 하는 이유를 설명한다.'
date: 2023-03-25T14:03:27.000Z
updated: '2026-12-05T23:50:00+09:00'
tags:
  - frontend
draft: false
slug: validatedomnesting-error-at-react-mui
category: 개발
image: ./cover.webp
imageAlt: '잘못 놓인 테이블 구조를 바로잡는 HTML 중첩 일러스트'
---

MUI로 테이블을 구현하다 만난 에러를 기록해 둔다.

## 현상

MUI의 TableCell에 `component="th"`나 `component="td"`를 주고 썼더니 `validateDOMNesting` 오류가 났다.

## 원인

TableCell을 Table, TableHead, TableBody, TableRow로 이루어진 테이블 구조 밖에서 쓰고 있었다.

## 해결

TableCell을 제대로 된 테이블 구조 안에 넣으면 된다.

```jsx
import React from 'react'
import { Table, TableHead, TableBody, TableRow, TableCell } from '@mui/material'

function MyTableComponent() {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell component="th">{/* 헤더 내용 */}</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell component="td">{/* 셀 내용 */}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}

export default MyTableComponent
```

Table > TableHead/TableBody > TableRow > TableCell 순서를 지키면 오류가 사라진다.

## 참고

HTML 명세상 `<td>`는 `<table>` 안의 `<tr>` 아래에만 올 수 있고, `<div>`의 자식이 될 수 없다. 그래서 `<td>`를 `<table>`, `<tbody>`, `<tr>` 구조로 감싸거나, 테이블이 아니라면 `<div>`나 `<span>` 같은 요소를 쓰면 된다.
