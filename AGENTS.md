# AGENTS.md

## 0. 목적과 적용 범위

이 파일은 `mini-erp/` 저장소에서 AI 에이전트(Codex 등)가 수행하는 분석, 검토, 구현, 검증 작업의 공통 규칙이다.
Claude Code는 `CLAUDE.md`를 함께 따른다.

- 적용 범위: 저장소 루트와 모든 하위 디렉터리
- 기본 응답 언어: 한국어 존댓말
- 코드 식별자, 파일명, API 명칭, 상태값은 원문 표기 유지

---

## 1. 지시 우선순위

1. 현재 사용자의 명시적 지시
2. 현재 작업의 SPEC(`specs/`) 또는 모듈 설계서(`docs/modules/`)
3. 이 `AGENTS.md` / `CLAUDE.md`
4. `docs/conventions/`
5. 일반적인 관례

---

## 2. 근거 우선순위

### 현재 구현 상태
1. 실제 소스코드·설정·git diff
2. `db/` DDL과 MyBatis Mapper XML
3. 테스트 코드와 실제 실행 결과
4. 문서

### 목표 상태
1. 사용자가 확정한 결정
2. 모듈 설계서·SPEC
3. `docs/plan/roadmap.md`

근거는 `path/File.java:120-146`, `ClassName.method`, `docs/... §3` 형식으로 표기한다.
확인하지 않은 파일, 심볼, 테이블, 컬럼, 줄 번호, 실행 결과를 만들어내지 않는다.

---

## 3. 공통 작업 원칙

1. 대상을 전부 읽고 판단한다. 일부만 읽고 전체를 판정하지 않는다.
2. 호출자·피호출자·DTO·Mapper·트랜잭션·테스트까지 역추적한다.
3. 새 패턴을 제안하기 전에 기존 구현을 먼저 검색한다.
4. SURGICAL: 요청과 무관한 변경을 섞지 않는다.
5. 확인 못 한 것은 `미확인`, 실행 못 한 검증은 `미실행`으로 표시한다.
6. 빌드 성공을 런타임·데이터 정합성 성공으로 확대 해석하지 않는다.
7. 비밀정보(`.env`, 토큰, 비밀번호)와 개인정보(주민번호, 계좌, 급여) 실제 값을 출력하지 않는다.
8. commit, push, merge, DB 적용, 파일 삭제는 명시적 승인 없이 하지 않는다.

---

## 4. 검토 작업

검토만 요청된 경우 코드·SPEC·문서를 수정하지 않는다.

심각도 체계(별도 지시가 없을 때):

| 등급 | 의미 |
|---|---|
| `BLOCKER` | 데이터 손상, 보안·권한 우회, 기능 불가 |
| `P1` | 특정 조건에서 오동작, 정합성 위험 |
| `P2` | 유지보수·성능 문제, 컨벤션 위반 |
| `NOTE` | 개선 제안 |

각 finding에는 근거 위치, 실패 시나리오(입력 → 결과), 수정 방향을 적는다.
하나의 근본 원인은 finding 하나로 묶는다. 도달 경로 없이 BLOCKER를 만들지 않는다.

---

## 5. 프로젝트 핵심 경계

### 5.1 백엔드 공통 영역
`com.minierp.common.*`, `com.minierp.config.*`, `com.minierp.domain.auth.*`는 모든 모듈에 영향을 준다.
변경 시 사용처를 검색하고 영향 범위를 보고한다.

### 5.2 API
- 모든 응답은 `ApiResponse<T>`, 목록은 `PageResponse<T>` 계약을 따른다(`docs/conventions/api.md`).
- 미인증(401)과 권한 부족(403)을 구분한다.
- 권한은 UI 숨김만으로 충족되지 않는다. 백엔드에서 fail-closed로 막는다.
- 클라이언트가 보낸 사원번호·사용자ID를 권한 근거로 신뢰하지 않는다.

### 5.3 DB
- `db/`의 기존 SQL 파일은 수정하지 않고 새 번호 파일로 추가한다.
- DB 변경 시 확인: 기존 데이터, NOT NULL·default·unique·FK·index, 재실행 안전성, 롤백 방법.
- 금액 컬럼은 `NUMBER(p,s)`, 날짜는 `DATE`/`TIMESTAMP`. 문자열 날짜 금지.

### 5.4 프론트엔드
- 폴더 의존 방향: `pages → features → entities → shared` (역방향 import 금지)
- API envelope는 `shared/api`에서만 해체한다.
- TanStack Query key와 invalidate 범위를 확인한다.
- 근거 없는 `any`와 광범위 타입 단언을 쓰지 않는다.

---

## 6. 검증

```bash
cd erp-backend && ./gradlew test
cd erp-frontend && npm run build && npx oxlint <변경 파일>
```

실행한 명령만 결과로 보고한다. 실행하지 않은 검증은 통과로 간주하지 않는다.
