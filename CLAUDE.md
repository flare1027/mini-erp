# Mini ERP 프로젝트

> 1인 개인 프로젝트. Claude Code가 작업할 때 따르는 운영·라우팅·금지사항을 정의한다.

---

## WHY

주 1모듈씩 ERP를 만들어 가는 개인 포트폴리오 프로젝트. 공통 기반(인증·권한·공통코드·공통 UI) 위에
인사 → 근태 → 급여 → 재고 → 구매 → 영업 → 회계 → 생산 → 일정 → 대시보드 → 튜닝 순으로 모듈을 붙인다.

- 로드맵 SSOT: [docs/plan/roadmap.md](docs/plan/roadmap.md)
- 학습 목표: SQL 직접 작성(MyBatis), **PL/SQL 프로시저·함수**, Oracle 튜닝(실행계획 before/after 기록)
- 시간 예산: 하루 2~3시간. 모듈 하나 = 테이블 3~4개, 화면 2개, 핵심 흐름 1개

---

## WHAT — 저장소 구조

```
erp-backend/     Java 21 + Spring Boot 3.5 + MyBatis + Spring Security(JWT) · Gradle
erp-frontend/    React 19 + TypeScript + Vite · React Router · TanStack Query · axios · oxlint
db/              Oracle DDL·시드·PL/SQL (번호 붙은 SQL을 순서대로 수동 적용)
docs/            conventions/ · plan/ · modules/(모듈별 설계) · tuning/(튜닝 기록)
specs/           주차별 작업 체크리스트(SPEC)
scripts/         로컬 검증 스크립트
```

---

## HOW — 작업 시작 라우팅

- **새 모듈 시작** → `docs/modules/_template.md`를 복사해 `docs/modules/<NN>-<모듈>.md` 작성(요구사항·ERD·범위) → 사용자 확인 후 구현
- **백엔드 코드** → `erp-backend/src/main/java/com/minierp/` · 규칙 [docs/conventions/backend.md](docs/conventions/backend.md)
- **프론트 코드** → `erp-frontend/src/` · 규칙 [docs/conventions/frontend.md](docs/conventions/frontend.md)
- **API 계약** → [docs/conventions/api.md](docs/conventions/api.md) (`ApiResponse<T>`, `PageResponse<T>`, 에러코드)
- **DB 변경** → [docs/conventions/db.md](docs/conventions/db.md) · 새 SQL 파일은 `db/` 다음 번호로 추가(기존 파일 수정 금지)
- **튜닝 작업** → `docs/tuning/`에 쿼리·실행계획·수치 before/after 기록

---

## HOW — 핵심 명령어

- BE(`erp-backend/`): `./gradlew bootRun` · `./gradlew test` · `./gradlew build`
- FE(`erp-frontend/`): `npm run dev` · `npm run build`(tsc 포함) · `npm run lint`(oxlint)
- DB: `docker compose up -d oracle` (Oracle XE, 최초 기동 시 `db/` 스크립트 자동 적용)
- 전체 검증: `./scripts/check-all.sh`

---

## 구현 방향

### 구현 전 검토
코드 작성 전에 방향부터 정리한다(오타·한 줄 수정은 생략).
- 구현안 2개 내외 비교 + 장단점 → 권장안과 근거
- **이번 주에 할 범위 vs 백로그** 구분 (주 1모듈 일정을 지키는 게 우선)

### 결정 기준 (우선순위 순)
1. 데이터 정합성·보안·권한
2. 기존 기능 파손 방지
3. 학습 목표 달성(SQL·PL/SQL을 직접 쓰는 쪽 우선)
4. 유지보수성
5. 구현 속도

### 코드 수정 원칙
- SURGICAL: 요청 범위 밖 리팩터링·포맷 변경·파일 이동을 섞지 않는다.
- 확인한 사실과 추정을 구분한다(파일:줄 근거).
- 주석은 Why·제약·예외만. 코드 동작이나 변경 이력은 주석으로 쓰지 않는다.
- 같은 패턴이 3번 반복되기 전에는 공통화하지 않는다.

### 코드 위생 게이트
프론트 변경 시 완료 전 **변경한 파일만** oxlint 에러 0을 확인한다.
```
cd erp-frontend && npx oxlint <변경한 파일 …>
```
백엔드 변경 시 `./gradlew test` 통과를 확인한다. 실행하지 않은 검증은 "미실행"으로 보고한다.

---

## git 흐름 (1인)

- `main`: 동작하는 상태만. 모듈 단위로 `feature/<NN>-<모듈>` 브랜치에서 작업 후 머지
- 커밋 형식: `[타입] 한 줄 요약(한국어)` — 타입 `feat`/`fix`/`refactor`/`docs`/`test`/`chore`
- commit·push·merge는 사용자가 요청할 때만 한다.

---

## 보안 점검 (모든 작업에 적용)

1. 권한 확인은 서버에서(URL은 `SecurityConfig`, 데이터 단위는 서비스·SQL). 화면에서 버튼만 숨기지 않는다.
2. IDOR: id로 접근하는 API는 소유자·관리자 확인 필수. 가능하면 `WHERE ... AND USER_ID = #{userId}`처럼 SQL에 넣는다.
   새 API는 테스트 계정 2개(예: `park` ↔ `admin`)로 남의 데이터 접근이 막히는지 확인한다.
3. 비밀 키는 `.env`에만. `VITE_*` 등 프론트 번들 값과 Git 기록에 넣지 않는다.
4. (Supabase 미사용) 외부 BaaS를 도입하면 RLS부터 확인한다.
5. 비밀번호는 BCrypt 유지, 로그인 시도 제한을 고려한다.

보안 점검 요청 시: 코드 수정 없이 위험도·파일/줄·악용 방법·수정안 표로 보고, 미확인은 "확인 필요", 비밀 값 출력 금지.

---

## MUST NOT

- `.env`, 실제 비밀번호, JWT 키를 커밋하거나 출력하지 않는다(`.env.example`에는 placeholder만).
- `db/`의 이미 적용된 SQL 파일을 수정하지 않는다. 변경은 새 번호 파일로 추가한다.
- 새 외부 라이브러리(npm/gradle) 추가 전 사용자에게 확인한다.
- 사용자가 직접 연습하기로 한 부분(PL/SQL 프로시저 등)을 요청 없이 완성본으로 대신 작성하지 않는다. 힌트·리뷰 위주로 돕는다.

---

## Summary Instructions

대화를 요약할 때 다음을 보존한다.
- 변경한 파일 경로 목록
- build/lint/test 실행 여부와 결과
- 내린 결정과 근거
