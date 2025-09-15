# 투두리스트 (Vanilla JS)

간단한 클라이언트 사이드 투두 앱입니다. 설치 없이 브라우저에서 바로 실행됩니다.

## 실행 방법

1. 폴더를 열고 `index.html`을 브라우저로 열면 됩니다.
   - macOS: Finder에서 `index.html` 더블클릭
   - 터미널: `open /Users/amy/Downloads/todolist/index.html`

## 기능

- 할 일 추가/완료 토글/삭제
- 완료 항목 한 번에 삭제
- 필터: 전체/진행중/완료
- 남은 할 일 카운터
- `localStorage`에 자동 저장/로드

## 파일 구조

- `index.html`: 마크업과 앱 뼈대
- `styles.css`: 기본 스타일
- `app.js`: 기능 로직 (Vanilla JS)

## 접근성 및 사용성

- 폼 필드, 버튼에 적절한 `aria-*` 속성
- 키보드로 조작 가능 (Enter로 추가, 버튼/토글 포커스 가능)
- 상태 변화는 카운터 영역에서 라이브 업데이트

## 라이선스

MIT
