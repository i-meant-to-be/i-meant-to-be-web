# Project Structure

`src/` 폴더 구조와 파일 배치 규칙.

## 1. 해석 원칙

- 현재 실제 구조만 설명함. 만들어지지 않은 목표 구조를 앞서 정의하지 않음.
- 폴더가 비어 있거나 최소 구현이어도 문서 불일치가 아님.
- 파일을 추가하거나 옮기면 이 문서를 함께 갱신함.

## 2. 디렉터리 구조

각 파일의 책임은 주제 문서가 소유함 — 라우팅·SEO 계열은
[`routing-and-seo.md`](routing-and-seo.md) §1, 게시물 원고는 [`posts.md`](posts.md),
앱 정보 문서는 [`apps.md`](apps.md).

```text
src/
├── components/                  # 여러 페이지가 공유하는 컴포넌트
│   ├── Layout.tsx                 # Header + children + Footer 조립
│   ├── Header.tsx
│   ├── HeaderButton.tsx
│   ├── IconButton.tsx             # 외부 링크용 아이콘 버튼
│   ├── Footer.tsx
│   ├── BorderButton.tsx
│   ├── TextButton.tsx             # 배경 없는 인라인 외부 링크
│   ├── FilledTextButton.tsx       # 문단 안의 배경 강조 링크
│   ├── Callout.tsx                # 색상 배경으로 자식 콘텐츠 강조
│   ├── TagList.tsx                # 상위 분류 배지 + 태그 pill
│   ├── Tag.tsx                    # 네 가지 색상을 지원하는 태그
│   ├── MarkdownContent.tsx        # GFM·슬러그·코드 하이라이팅 본문 렌더러
│   ├── highlight.css              # rehype-highlight 토큰 스타일
│   ├── TableOfContents.tsx        # 본문 목차 앵커
│   ├── extractHeadings.ts         # 목차용 제목 추출
│   ├── Seo.tsx
│   ├── seoTags.ts
│   └── jsonLd.ts
├── pages/                        # 라우트 1개 = 페이지 폴더 1개
│   ├── HomePage/
│   │   └── HomePage.tsx
│   ├── ProfilePage/
│   │   ├── ProfilePage.tsx
│   │   └── components/
│   │       ├── ProfileIntro.tsx
│   │       ├── ProfileExperiences.tsx
│   │       ├── PortfolioEntry.tsx   # 직장·프로젝트 공통 경험 항목
│   │       ├── PortfolioEntryTitle.tsx   # 로고·제목·플랫폼·프로젝트 링크
│   │       ├── PortfolioEntryInfo.tsx    # 설명·기간·팀 구성·주요 스택
│   │       ├── PortfolioEntryProject.tsx # 요약·Markdown 기여·근거·성과
│   │       ├── ProfileSkills.tsx
│   │       └── ProfileEducation.tsx
│   ├── PostPage/
│   │   ├── PostPage.tsx
│   │   └── components/
│   │       ├── PostListItem.tsx
│   │       └── CategoryTab.tsx
│   ├── PostDetailPage/
│   │   ├── PostDetailPage.tsx
│   │   └── components/
│   │       ├── PostListSection.tsx
│   │       ├── ShareButton.tsx
│   │       └── BackToListButton.tsx
│   ├── AppPage/
│   │   ├── AppPage.tsx
│   │   └── components/
│   │       └── LocaleToggle.tsx
│   ├── MusicPage/
│   │   └── MusicPage.tsx
│   └── NotFoundPage/
│       └── NotFoundPage.tsx
├── apps/                         # 앱 정보 로더 + content/ 문서
│   ├── content/                   # 앱별 meta.json, ko.md, en.md
│   ├── loader.ts                  # 앱 라우트의 비동기 본문 로더
│   └── index.ts                   # 앱 메타 조회 + 비동기 한/영 문서 로드
├── posts/                        # 게시물 로더 + content/ 원고
│   ├── content/                   # 원고 `.md`만 모아둠
│   ├── parsePost.ts               # frontmatter 파서
│   ├── formatDate.ts
│   ├── feed.ts
│   ├── loader.ts                  # 상세 라우트의 비동기 본문 로더
│   └── index.ts                   # 메타데이터 조회 + 비동기 본문 로드
├── routes/
│   ├── ScrollToTop.tsx            # 경로 변경 시 스크롤 위치 초기화
│   ├── route.ts
│   ├── routes.tsx
│   ├── RouteError.tsx            # 라우트 로드 실패와 새로고침 안내
│   ├── router.tsx
│   └── seo.ts
├── site.ts                       # 사이트 URL/이름/저자 상수
├── index.css                     # Tailwind 진입점 + @theme 토큰
├── entry-server.tsx
└── main.tsx                      # React root, RouterProvider, Analytics 조립
```

## 3. 컴포넌트 · 훅 · 타입 배치 규칙

페이지 파일에는 그 페이지의 조립만 남김. 부분 컴포넌트, 훅, 타입은 아래 위치로 분리함.

| 대상          | 특정 페이지에서만 사용         | 2개 이상 페이지가 공유 |
| ------------- | ------------------------------ | ---------------------- |
| 부분 컴포넌트 | `src/pages/{Page}/components/` | `src/components/`      |
| 훅            | `src/pages/{Page}/hooks/`      | `src/hooks/`           |
| 타입          | `src/pages/{Page}/types/`      | `src/types/`           |

- 페이지 자체는 `src/pages/{Page}/{Page}.tsx`, 테스트는 같은 폴더의 `{Page}.test.tsx`.
- 한 컴포넌트에서만 쓰는 props 인터페이스는 그 컴포넌트 파일 안에 둠. `types/`는 페이지 안의
  **여러 파일이 공유하는** 타입 자리임.
- 페이지 전용이던 것이 두 번째 페이지에서 쓰이는 순간 공용 위치로 올림. 미리 공용으로 만들어
  두지 않음.
- 표의 폴더는 필요할 때 만듦. 없는 폴더가 §2 트리에 보이지 않는 것은 문서 불일치가 아님(§1).
- `src/apps/`, `src/posts/`, `src/routes/`처럼 이미 자기 폴더를 가진 도메인 코드는 이 표의 대상이 아님.

## 4. 프로필 프로젝트 로고

- 이미지 파일은 `public/profile/logos/`에 배치함.
- `ProfileExperiences.tsx`의 `PortfolioEntry`에 `logoSrc="/profile/logos/hilit.png"`처럼 지정함.
- `logoSrc`는 선택 사항이며 생략하면 로고 영역을 렌더하지 않음. 대체 텍스트는 기본적으로
  프로젝트명 뒤에 `로고`를 붙이며, `logoAlt`로 변경할 수 있음.
