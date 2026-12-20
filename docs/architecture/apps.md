# Apps

앱 정보 페이지(`/apps/{app-id}`)의 저작 계약 — 폴더 구조, 메타데이터, 한/영 본문, 추가·삭제 절차.

## 1. 파일 위치와 네이밍

```text
src/apps/content/<app-id>/
├── meta.json
├── ko.md
└── en.md
```

- `<app-id>`는 소문자 kebab-case 영숫자만 허용함(`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`). 폴더명이 그대로
  URL 경로 `/apps/<app-id>`가 됨.
- `src/apps/index.ts`가 `meta.json`을 eager glob으로 수집하고 `ko.md`·`en.md`를 `?raw` 동적
  import로 로드함.
- 세 파일 중 하나라도 빠지거나 지원하지 않는 파일명(`.md`)이 있으면 모듈 초기화 시 예외를 던져
  빌드와 테스트가 실패함.

## 2. `meta.json` 계약

| 필드          | 필수 | 형식   | 설명                                  |
| ------------- | ---- | ------ | ------------------------------------- |
| `name`        | O    | 문자열 | 페이지 `<h1>`과 SEO 제목              |
| `description` | O    | 문자열 | SEO `<meta name="description">` 설명  |

## 3. 본문 작성 규칙

- `ko.md`와 `en.md`는 frontmatter 없는 순수 Markdown임.
- 본문 제목은 `##`(depth 2)부터 시작하고 `#####`(depth 5)를 넘지 않음 — `AppPage`가 `name`으로
  `<h1>`을 이미 렌더하며, 목차(`extractHeadings`)는 depth 3까지 추출함.
- 한 화면에 두 언어 `<article>`을 모두 렌더하고 비활성 언어만 `hidden`으로 숨김. DOM `id`
  충돌을 막기 위해 `ko-` / `en-` 슬러그 접두사를 자동 부여함.
- 하단 문의 메일(`CONTACT_EMAIL`, `src/site.ts`)은 `AppPage`가 공통으로 렌더하므로 개별
  `.md`에 중복 기재하지 않음.

## 4. 라우트 · 레이아웃 · 색인

- 블로그 `Header`·`Footer` 없는 독립 레이아웃을 사용하며, `/apps` 목록 라우트는 두지 않음.
- 모든 등록 앱은 빌드 시 `dist/apps/<app-id>/index.html`로 프리렌더되며 `noindex, follow`를
  적용함. `sitemap.xml`과 `rss.xml`에서는 제외함 (라우팅·SEO 계약:
  [`routing-and-seo.md`](routing-and-seo.md) §4-1).

## 5. 앱 추가 및 삭제

- **추가**: `src/apps/content/<app-id>/` 아래 `meta.json`, `ko.md`, `en.md`를 추가함. 라우트와
  프리렌더 대상에 자동 반영됨.
- **삭제**: `src/apps/content/<app-id>/` 폴더를 제거함. 해당 앱을 fixture로 쓰는 테스트가
  있으면 함께 정리함.
