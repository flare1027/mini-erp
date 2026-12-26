# Mini Groupware (Mini ERP)

[![CI](https://github.com/flare1027/mini-erp/actions/workflows/ci.yml/badge.svg)](https://github.com/flare1027/mini-erp/actions/workflows/ci.yml)

사내 그룹웨어의 핵심 업무 흐름(**전자결재 · 근태 · 일정 · 회의실 · 사내메일 · 쪽지 · 게시판 · 프로젝트 · 조직도 · 통계**)을
Spring Boot + MyBatis + Oracle + React로 구현한 개인 프로젝트.
SQL을 직접 작성(MyBatis)하고 권한·상태 전이·데이터 정합성을 서버에서 지키는 데 초점을 뒀다.

![시연: 로그인 → 대시보드 → 휴가 신청서(첨부) → 지출결의서 결재 → 메일(첨부) → 일정(프로젝트·참여자) → 회의실 → 근태 → 통계](docs/screenshots/demo.gif)

> 데모 계정 `admin` / `demo1234!` (로컬 실행 + 데모 데이터 기준, [실행 방법](#실행-방법) 참고)

---

## 주요 기능

| 메뉴 | 기능 | 구현 포인트 |
|---|---|---|
| 로그인/회원가입 | JWT 로그인, BCrypt 비밀번호 저장 | Stateless 인증, **비밀번호 5회 실패 시 10분 잠금**, 잠긴/퇴사 계정 로그인 차단, 첫 가입자 관리자 지정은 로컬 설정(`FIRST_USER_ADMIN`)에서만 |
| 권한별 메뉴 | 로그인 사용자의 역할에 맞는 메뉴 트리 | `TB_ROLE_MENU` 기반, 사이드바를 API 응답으로 그림 |
| 대시보드 | 출퇴근 버튼, 잔여 연차, 결재 대기, 안 읽은 메일·쪽지, 할 일, 오늘 일정, 회의실 예약, 최근 공지 | 여러 도메인 서비스를 조합한 요약 API |
| 전자결재 · 휴가 | 종이 양식 그대로의 휴가 신청서(연차·반차·경조·공가·병가·기타), 증빙 파일 첨부 → 관리자 승인/반려 | 주말 제외 일수 계산, 기간 중복 차단, 연차·반차만 잔여 연차 차감, **조건부 UPDATE로 중복 결재 방지**, 본인 결재 금지 |
| 전자결재 · 지출결의서 | 품목별 지출 내역, 합계 한글 금액 표기, 영수증 첨부, 승인/반려 | 합계는 서버에서 다시 계산, 항목 코드 검증, 미래 지출일 차단, 결과를 신청자에게 알림 |
| 첨부파일 | 휴가 신청서·지출결의서·메일에 끌어다 놓기 업로드, 내려받기 | 확장자 허용 목록, UUID 파일명으로 저장(경로 조작 방지), 본인이 올린 미연결 파일만 문서에 연결, 작성자·관리자만 열람 |
| 근태 | 출근·퇴근 기록, 월별 근무일·지각·근무시간, 관리자 팀 현황 | (사용자, 날짜) PK로 하루 한 번만 출근, 09:00 이후 출근은 지각, `Clock` 주입으로 시간 로직 테스트 |
| 회의실 예약 | 회의실별 타임라인, 빈 칸 클릭 예약, 내 예약 취소 | 회의실 행을 `SELECT ... FOR UPDATE`로 잠근 뒤 시간 겹침 검사(동시 예약 방지), 30분 단위·최대 4시간 |
| 일정 | 월간 달력(연·월 선택), 개인/회사 일정, **프로젝트 연결·참여자 지정(이름 검색)**, 참여자에게 알림 | 기간 겹침 조회(`START < 월말 AND END >= 월초`), 회사 일정은 관리자만, 참여자는 보기만 가능, 등록자 행을 `FOR UPDATE`로 잠가 같은 일정 중복 등록 방지 |
| 사내 메일 | 목록·읽기 창 2단 메일함(미리보기), 이름 한 글자 자동완성, 다중 수신, 답장, **첨부파일** | 수신자 테이블 분리, 각자 편지함에서만 삭제(soft delete), CLOB 앞부분만 잘라 미리보기, 메일 첨부는 보낸 사람·받는 사람만 열람(관리자도 예외 없음) |
| 쪽지 · 알림 | 짧은 쪽지, 결재 결과·새 메일·쪽지 알림 벨 | 30초 폴링(추가 라이브러리 없음), 읽음 처리, 보낸/받은 쪽 각자 삭제 |
| 할 일 · 마이페이지 | 기한별 할 일 묶음(지남/오늘/이번 주/나중에), 프로필·비밀번호 변경, 나의 활동 요약 | 모든 수정을 본인 USER_ID 조건으로 제한, 현재 비밀번호 BCrypt 검증 |
| 게시판 | 공지사항/자유게시판, 상단 고정, 조회수, 검색, **보안 등급(일반/대외비/극비)** | 공지는 관리자만 작성, 작성자·관리자만 수정/삭제, CLOB 본문, 직급별 열람 제한을 SQL 조건으로 거르고 권한 없는 글은 404 |
| 프로젝트 | 프로젝트 목록(진척도), 업무 칸반(할 일/진행/완료) | 집계 서브쿼리로 진척도 계산, 담당자·매니저만 상태 변경 |
| 조직도 | 부서 트리 + 구성원 카드 | Oracle `CONNECT BY` 계층 쿼리, 상위 부서 선택 시 하위 부서 인원 포함 |
| 사원 관리 | 부서·직급·연락처·입사일·재직상태·퇴사일·관리자 권한 수정 | 관리자 전용, 본인 권한 해제/잠금 방지, 퇴사일은 입사일 이후만 |
| 통계 | 기간 선택(달력), 월별 휴가, 부서·직급별 인원, **연도별 입사율·퇴사율**, 근태 요약, 결재/프로젝트/업무 상태 | 월·연도 목록을 `CONNECT BY LEVEL`로 생성해 빈 구간도 0으로 표시, 비율 = 인원 ÷ 평균 재직 인원, 차트 라이브러리 없이 CSS로 표현 |

### 화면

| 대시보드 | 로그인 |
|---|---|
| ![대시보드](docs/screenshots/01-dashboard.png) | ![로그인](docs/screenshots/00-login.png) |

| 결재함 | 일정(월간 달력) |
|---|---|
| ![결재함](docs/screenshots/02-approval-inbox.png) | ![일정](docs/screenshots/03-schedule.png) |

| 프로젝트 칸반 | 조직도 |
|---|---|
| ![프로젝트](docs/screenshots/05-project-kanban.png) | ![조직도](docs/screenshots/06-org-chart.png) |

| 사내 메일 | 통계 |
|---|---|
| ![메일](docs/screenshots/04-mail.png) | ![통계](docs/screenshots/07-stats.png) |

| 출퇴근 | 연도별 입사율 · 퇴사율 |
|---|---|
| ![출퇴근](docs/screenshots/08-attendance.png) | ![입사·퇴사율](docs/screenshots/15-stats-hr.png) |
| ![게시판 보안 등급](docs/screenshots/16-board-security.png) | ![보안 등급 선택](docs/screenshots/17-board-security-form.png) |

| 지출결의서 | 휴가 신청서 첨부파일 |
|---|---|
| ![지출결의서](docs/screenshots/09-expense.png) | ![첨부](docs/screenshots/14-leave-attachment.png) |

| 회의실 예약 | 할 일 |
|---|---|
| ![회의실](docs/screenshots/10-rooms.png) | ![할 일](docs/screenshots/11-todos.png) |

| 쪽지함 | 마이페이지 |
|---|---|
| ![쪽지](docs/screenshots/12-notes.png) | ![마이페이지](docs/screenshots/13-mypage.png) |

---

## 설계에서 신경 쓴 부분

- **결재 상태 전이의 동시성**: 승인/반려는 `UPDATE ... WHERE REQUEST_ID = ? AND STATUS = 'REQUESTED'`로 처리하고,
  영향받은 행이 0이면 `C006 INVALID_STATE`를 돌려준다. 두 관리자가 동시에 눌러도 한 번만 처리된다.
- **회의실 동시 예약**: 겹침 검사 후 INSERT 사이에 다른 요청이 끼어들 수 있으므로, 회의실 행을 `FOR UPDATE`로 먼저 잠가
  같은 회의실 예약을 줄 세운다.
- **휴가 동시 신청**: 아직 없는 휴가 행은 잠글 수 없어서 신청자의 `TB_USER` 행을 `FOR UPDATE`로 먼저 잠근 뒤 기간 겹침과 잔여 연차를 검사한다.
  같은 사람의 신청 5건을 동시에 보내 1건만 저장되는 것을 확인했다.
- **첨부파일은 2단계**: 업로드 직후에는 문서에 연결되지 않은 임시 상태로 두고, 결재 문서를 저장하는 트랜잭션에서
  `UPDATE ... WHERE UPLOADER_ID = 나 AND REF_ID IS NULL`로 연결한다. 남의 파일이나 이미 쓰인 파일 id를 보내면 갱신 건수가 달라 거절된다.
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
| 그룹웨어 확장 | `TB_ATTENDANCE`, `TB_EXPENSE_REQUEST`, `TB_EXPENSE_ITEM`, `TB_ROOM`, `TB_ROOM_RESERVATION`, `TB_TODO`, `TB_NOTE`, `TB_NOTIFICATION`, `TB_ATTACHMENT` |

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

최초 기동 시 `db/` 폴더의 SQL이 자동 실행된다(`docker/initdb/10_apply_erp_sql.sh`).
순서는 `001` → `002` → `900_seed_base`(역할·기본 메뉴) → `003` 이후 번호 순이다. `003`부터 `900`의 역할 데이터를 참조하기 때문이다.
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

DB가 비어 있는 상태에서 `.env`에 `FIRST_USER_ADMIN=true`를 두고 백엔드를 띄운 뒤 실행한다(첫 가입자 `admin`이 관리자가 된다). API를 그대로 호출하므로 스모크 테스트도 겸한다.

```bash
python scripts/seed_demo.py                       # 기본 데모 비밀번호: demo1234!
DEMO_PASSWORD=원하는비밀번호 python scripts/seed_demo.py
python scripts/seed_groupware_plus.py             # 지출결의서·회의실·할 일·쪽지, 과거 입사·퇴사 인원
```

근태 이력(최근 60일)은 과거 날짜라 API로 넣을 수 없어 SQL로 넣는다. 여러 번 실행해도 중복되지 않는다.

```bash
docker cp scripts/demo_attendance.sql mini-erp-oracle:/tmp/
docker exec -it mini-erp-oracle sqlplus <DB_USERNAME>/<DB_PASSWORD>@localhost:1521/XEPDB1 @/tmp/demo_attendance.sql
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
cd erp-backend && ./gradlew test         # 단위 테스트 (인증, 휴가·지출 결재 규칙, 근태, 회의실 예약, 첨부파일, 통계 비율, 예외 처리)
cd erp-frontend && npm run lint && npm run build
```

GitHub Actions([`.github/workflows/ci.yml`](.github/workflows/ci.yml))가 push·PR마다 위 두 가지를 실행한다.
현재 테스트는 Mapper를 목으로 바꾼 단위 테스트라 Oracle 없이 돈다. DB까지 도는 통합 테스트는 아래 백로그에 있다.

---

## 다음 단계 (백로그)

- 다단계 결재선(팀장 → 본부장), 실시간 알림(WebSocket)
- 공휴일 반영한 휴가 일수 계산, 근태 정정 요청
- 게시판 댓글, 연결되지 않은 임시 첨부 정리 배치
- 통계 쿼리 실행계획 분석과 인덱스 튜닝 기록(`docs/tuning/`)
- **알려진 한계 (다음에 고칠 것)**
  - 리프레시 토큰이 없다. 액세스 토큰(기본 60분)이 만료되면 다시 로그인한다.
  - 역할이 토큰에 들어 있어, 관리자 권한을 회수해도 토큰이 만료될 때까지(최대 60분) 권한이 남는다.
    리프레시 토큰을 도입할 때 짧은 액세스 토큰 + 재발급 시 역할 재조회로 바꿀 예정이다.
  - 통합 테스트가 없다. Testcontainers(Oracle)로 결재 승인 흐름 `@SpringBootTest`를 추가할 예정이다.

---

## 보안

- `.env`는 커밋하지 않는다(`.gitignore` 포함). 새 비밀 값은 `.env.example`에 placeholder만 추가한다.
- 비밀번호는 BCrypt 해시로만 저장하고, 로그인 응답에 해시를 포함하지 않는다.
- 비밀번호를 5회 연속 틀리면 10분 동안 잠근다(무작위 대입 방지). 실패 횟수 기록은 로그인 실패 예외가 나도 롤백되지 않는다.
- 공개 배포에서는 `FIRST_USER_ADMIN=false`(기본값)로 두어 "먼저 가입한 사람이 관리자"가 되지 않게 하고,
  가입 후 `scripts/grant_admin.sql <아이디>`로 관리자를 지정한다.
- 게시판 보안 등급: 대외비는 과장 이상, 극비는 부장 이상만 열람한다. 목록·검색·상세·대시보드·수정·삭제 모두 같은 SQL 조건으로 거르고,
  권한이 없으면 403이 아니라 404로 응답해 글의 존재도 숨긴다. 내 직급보다 높은 등급으로는 글을 쓸 수 없다.
- id로 접근하는 API는 소유자·관리자만 허용한다. 테스트 계정 2개로 서로의 메일·할 일·쪽지·예약·결재 문서·첨부 접근이 막히는지 확인했다.

---

## 개발 방식

Claude Code 같은 AI 코딩 도구로 반복 작업(화면 골격, 테스트 작성, 문서 정리)의 속도를 높였다.
저장소의 `AGENTS.md`·`CLAUDE.md`는 AI 도구에 준 작업 규칙(보안 점검, 커밋 규칙, 금지 사항)이다.
테이블 설계, 결재 상태 전이, 동시성 처리(조건부 UPDATE, `FOR UPDATE`), 첨부 2단계 연결 같은 설계 결정은 직접 했다.
