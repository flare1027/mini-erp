# 프론트엔드 컨벤션

## 1. 폴더 구조와 의존 방향

```
src/
├─ app/        진입점, 라우터, Provider, 레이아웃
├─ pages/      라우트 단위 화면 (pages/<모듈>/<화면>/)
├─ features/   사용자 동작 단위 (등록 폼, 승인 버튼 …)
├─ entities/   도메인 모델 + API 훅 (entities/<도메인>/api.ts)
└─ shared/     도메인을 모르는 공통 (api 클라이언트, UI 컴포넌트, 유틸)
```

의존 방향: `app → pages → features → entities → shared`
아래 계층이 위 계층을 import하지 않는다.

## 2. API 호출

- `shared/api/client.ts`의 `api.get/post/put/delete`만 사용한다. 컴포넌트에서 axios를 직접 부르지 않는다.
- `ApiResponse` envelope는 `client.ts`에서만 해체한다. 호출부는 `data`만 받는다.
- 서버 데이터는 TanStack Query로 관리한다. 전역 상태 라이브러리에 서버 데이터를 복사하지 않는다.
- Query key는 도메인별 factory로 만든다(`entities/code/api.ts`의 `codeKeys` 참고).
- 등록·수정·삭제 성공 시 해당 도메인 key를 `invalidateQueries`한다.

## 3. 컴포넌트

- 함수 컴포넌트 + named export: `export function EmployeeListPage()`
- 파일명 = 컴포넌트명(PascalCase). 훅은 `useXxx.ts`
- 근거 없는 `any`, `as` 단언 금지. 서버 응답 타입은 `entities/<도메인>`에 정의한다.

## 4. 공통 UI (0주차 11~12일차에 만든다)

| 컴포넌트 | 위치 | 역할 |
|---|---|---|
| `DataGrid` | `shared/ui/DataGrid` | 컬럼 정의 기반 표, 페이징, 정렬, 빈 상태 |
| `SearchForm` | `shared/ui/SearchForm` | 검색 조건 영역 + 조회/초기화 버튼 |
| `CodeSelect` | `entities/code/ui/CodeSelect` | 공통코드 그룹으로 select 옵션 생성 |

같은 UI가 화면 3개 이상에서 반복되기 전에는 공통 컴포넌트로 승격하지 않는다.

## 5. 검증

```bash
npx oxlint <변경한 파일>
npm run build
```
