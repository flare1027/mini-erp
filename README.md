# Mini Groupware (Mini ERP)

사내 그룹웨어의 핵심 업무 흐름(**전자결재 · 일정 · 사내메일 · 게시판 · 프로젝트 · 조직도 · 통계**)을
Spring Boot + MyBatis + Oracle + React로 구현한 개인 프로젝트.
SQL을 직접 작성(MyBatis)하고 권한·상태 전이·데이터 정합성을 서버에서 지키는 데 초점을 뒀다.

![대시보드](docs/screenshots/01-dashboard.png)

---

## 주요 기능

| 메뉴 | 기능 | 구현 포인트 |
|---|---|---|
| 로그인/회원가입 | JWT 로그인, BCrypt 비밀번호 저장 | Stateless 인증, 첫 가입자에게 관리자 권한 부여, 잠긴/퇴사 계정 로그인 차단 |
| 권한별 메뉴 | 로그인 사용자의 역할에 맞는 메뉴 트리 | `TB_ROLE_MENU` 기반, 사이드바를 API 응답으로 그림 |
| 대시보드 | 잔여 연차, 결재 대기, 안 읽은 메일, 오늘 일정, 최근 공지 | 여러 도메인 서비스를 조합한 요약 API |
| 전자결재 | 휴가 신청(연차·반차·병가) → 관리자 승인/반려, 신청 취소 | 주말 제외 일수 계산, 기간 중복 차단, 잔여 연차 검증, **조건부 UPDATE로 중복 결재 방지**, 본인 결재 금지 |
| 일정 | 월간 달력, 개인/회사 일정 등록·수정·삭제 | 기간 겹침 조회(`START < 월말 AND END >= 월초`), 회사 일정은 관리자만 |
| 사내 메일 | 다중 수신, 받은/보낸 메일함, 읽음 표시, 답장 | 수신자 테이블 분리, 각자 편지함에서만 삭제(soft delete), 안 읽은 메일 수 |
| 게시판 | 공지사항/자유게시판, 상단 고정, 조회수, 검색 | 공지는 관리자만 작성, 작성자·관리자만 수정/삭제, CLOB 본문 |
| 프로젝트 | 프로젝트 목록(진척도), 업무 칸반(할 일/진행/완료) | 집계 서브쿼리로 진척도 계산, 담당자·매니저만 상태 변경 |
| 조직도 | 부서 트리 + 구성원 카드 | Oracle `CONNECT BY` 계층 쿼리, 상위 부서 선택 시 하위 부서 인원 포함 |
| 사원 관리 | 부서·직급·연락처·입사일·재직상태·관리자 권한 수정 | 관리자 전용, 본인 권한 해제/잠금 방지 |
| 통계 | 월별 휴가 사용일수, 부서·직급별 인원, 결재/프로젝트/업무 상태 | 월 목록을 `CONNECT BY LEVEL`로 생성해 빈 달도 0으로 표시, 차트 라이브러리 없이 CSS로 표현 |

### 화면

| 결재함 | 일정(월간 달력) |
|---|---|
| ![결재함](docs/screenshots/02-approval-inbox.png) | ![일정](docs/screenshots/03-schedule.png) |

| 프로젝트 칸반 | 조직도 |
|---|---|
| ![프로젝트](docs/screenshots/05-project-kanban.png) | ![조직도](docs/screenshots/06-org-chart.png) |

| 사내 메일 | 통계 |
|---|---|
| ![메일](docs/screenshots/04-mail.png) | ![통계](docs/screenshots/07-stats.png) |

---

## 설계에서 신경 쓴 부분

- **결재 상태 전이의 동시성**: 승인/반려는 `UPDATE ... WHERE REQUEST_ID = ? AND STATUS = 'REQUESTED'`로 처리하고,
  영향받은 행이 0이면 `C006 INVALID_STATE`를 돌려준다. 두 관리자가 동시에 눌러도 한 번만 처리된다.
- **권한은 서버에서**: URL 단위(`/api/admin/**`, `/api/stats/**`, 결재 API)는 Spring Security에서,
  "작성자만 수정" 같은 데이터 단위 권한은 서비스에서 검사한다. 화면에서 버튼을 숨기는 건 편의일 뿐이다.
- **공통 응답 규약**: 모든 API는 `{ success, data, error: { code, message } }` 형식. 프론트는 `client.ts` 한 곳에서만 envelope를 해체하고,
  토큰 만료(401)면 로그인 화면으로 보낸다.
- **SQL 직접 작성**: 페이징(`OFFSET ... FETCH NEXT`), 계층 쿼리(`CONNECT BY`, `ORDER SIBLINGS BY`), `LISTAGG`, 집계 조인을 MyBatis XML에 직접 썼다.
- **트러블슈팅 기록**: `application.yml`의 `jdbc-type-for-null: NULL`이 YAML에서 null로 해석돼 Oracle에 null 바인딩 시
  `ORA-17004`가 나던 문제를 `'NULL'`로 따옴표 처리해 해결.

---

## 기술 스택

| 영역 | 스택 |
|---|---|
| Backend | Java 21, Spring Boot 3.5, Spring Security + JWT(jjwt), MyBatis |
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, axios, oxlint |
| DB | Oracle Database XE 21c (Docker) |
| 테스트 | JUnit 5, Mockito, AssertJ |

---

## 저장소 구조

```
erp-backend/     Spring Boot API 서버 (domain/<도메인>/ Controller → Service → Mapper → XML)
erp-frontend/    React SPA (app / pages / entities / shared)
db/              Oracle DDL·시드 (번호 순서대로 적용)
docs/            컨벤션, 계획, 화면 캡처
scripts/         검증·데모 데이터 스크립트
```

### DB 테이블

| 영역 | 테이블 |
|---|---|
| 공통 | `TB_CODE_GROUP`, `TB_CODE`, `TB_USER`, `TB_ROLE`, `TB_USER_ROLE`, `TB_MENU`, `TB_ROLE_MENU` |
| 그룹웨어 | `TB_DEPT`, `TB_LEAVE_REQUEST`, `TB_SCHEDULE`, `TB_MAIL`, `TB_MAIL_RECIPIENT`, `TB_POST`, `TB_PROJECT`, `TB_TASK` |

---

## 실행 방법

| 도구 | 버전 |
|---|---|
| JDK | 21 |
| Node.js | 20 LTS 이상 |
| Docker Desktop | 최신 |
| Python | 3.9 이상 (데모 데이터 스크립트용, 선택) |

### 1. 환경변수

```bash
cp .env.example .env
# .env 안의 CHANGE_ME 값을 바꾼다 (JWT_SECRET은 32자 이상)
```

### 2. DB 기동

```bash
docker compose up -d oracle
docker compose logs -f oracle   # "DATABASE IS READY TO USE!" 가 보이면 완료
```

최초 기동 시 `db/` 폴더의 SQL이 파일명 순서대로 자동 실행된다.
이미 만들어진 컨테이너에 새 SQL(예: `db/003_groupware.sql`)을 적용할 때는 아래처럼 직접 실행한다.

```bash
docker exec -i mini-erp-oracle bash -c 'sqlplus -s "$APP_USER/$APP_USER_PASSWORD@//localhost/XEPDB1" <<SQL
WHENEVER SQLERROR EXIT SQL.SQLCODE
SET DEFINE OFF
@/opt/erp-db/003_groupware.sql
EXIT
SQL'
```

접속 정보: `localhost:1521/XEPDB1`, 사용자 `ERP` / 비밀번호는 `.env`의 `DB_PASSWORD`

### 3. 백엔드

```bash
cd erp-backend
set -a && . ../.env && set +a   # .env 값을 환경변수로 (IntelliJ는 EnvFile 플러그인)
./gradlew bootRun               # Windows: .\gradlew.bat bootRun
```

`http://localhost:8080/api/health` 에서 `{"success":true,...}` 응답을 확인한다.

### 4. 프론트엔드

```bash
cd erp-frontend
npm ci
npm run dev                # http://localhost:5173
```

개발 서버는 `/api` 요청을 `localhost:8080`으로 프록시한다.

### 5. 데모 데이터 (선택)

DB가 비어 있는 상태에서 백엔드를 띄운 뒤 실행한다. API를 그대로 호출하므로 스모크 테스트도 겸한다.

```bash
python scripts/seed_demo.py                       # 기본 데모 비밀번호: demo1234!
DEMO_PASSWORD=원하는비밀번호 python scripts/seed_demo.py
```

| 아이디 | 이름 | 역할 |
|---|---|---|
| `admin` | 김관리 (인사총무팀 부장) | 관리자 — 결재함·사원 관리·통계 메뉴 |
| `leesj` | 이서준 (개발1팀 과장) | 사용자, "그룹웨어 고도화" 프로젝트 매니저 |
| `park`, `choi`, `jung`, `kang` | 일반 사원 | 사용자 |

> 데모 계정·비밀번호는 로컬 실행용이다. 실제 배포 환경에서는 사용하지 않는다.

---

## 검증

```bash
cd erp-backend && ./gradlew test         # 단위 테스트 (인증, 휴가 결재 규칙, 예외 처리)
cd erp-frontend && npm run lint && npm run build
```

---

## 다음 단계 (백로그)

- 다단계 결재선(팀장 → 본부장), 결재 알림
- 근태(출퇴근), 회의실 예약, 공휴일 반영한 휴가 일수 계산
- 게시판 댓글·첨부파일, 메일 첨부파일
- 통계 쿼리 실행계획 분석과 인덱스 튜닝 기록(`docs/tuning/`)

---

## 보안

- `.env`는 커밋하지 않는다(`.gitignore` 포함). 새 비밀 값은 `.env.example`에 placeholder만 추가한다.
- 비밀번호는 BCrypt 해시로만 저장하고, 로그인 응답에 해시를 포함하지 않는다.
