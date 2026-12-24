# Mini ERP

주 1모듈씩 만들어 가는 개인 ERP 프로젝트.
공통 기반(로그인·권한·공통코드·공통 UI) 위에 인사·근태·급여·재고·구매·영업·회계·생산 모듈을 차례로 붙인다.

- 진행 계획: [docs/plan/roadmap.md](docs/plan/roadmap.md)
- 모듈별 설계: [docs/modules/](docs/modules/)
- 튜닝 기록: [docs/tuning/](docs/tuning/)

---

## 기술 스택

| 영역 | 스택 |
|---|---|
| Backend | Java 21, Spring Boot 3.5, Spring Security + JWT, MyBatis |
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, axios |
| DB | Oracle Database XE 21c (Docker) |
| 기타 | Gradle, Docker Compose, GitLab |

---

## 저장소 구조

```
erp-backend/     Spring Boot API 서버
erp-frontend/    React SPA
db/              Oracle DDL·시드·PL/SQL (번호 순서대로 적용)
docs/            컨벤션, 계획, 모듈 설계, 튜닝 기록
specs/           주차별 작업 체크리스트
scripts/         로컬 검증 스크립트
```

---

## 사전 준비

| 도구 | 버전 |
|---|---|
| JDK | 21 |
| Node.js | 20 LTS 이상 |
| Docker Desktop | 최신 |

---

## 초기 설정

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
이미 만들어진 컨테이너에 새 SQL을 적용할 때는 SQL Developer나 DBeaver로 직접 실행한다.

접속 정보: `localhost:1521/XEPDB1`, 사용자 `ERP` / 비밀번호는 `.env`의 `DB_PASSWORD`

### 3. 백엔드

```bash
cd erp-backend
./gradlew bootRun          # Windows: .\gradlew.bat bootRun
```

`http://localhost:8080/api/health` 에서 `{"success":true,...}` 응답을 확인한다.
`.env`의 값은 IntelliJ Run Configuration의 EnvFile이나 셸 환경변수로 넣는다.

### 4. 프론트엔드

```bash
cd erp-frontend
npm ci
npm run dev                # http://localhost:5173
```

개발 서버는 `/api` 요청을 `localhost:8080`으로 프록시한다.

---

## 검증

```bash
./scripts/check-all.sh       # backend test + frontend lint/build
```

---

## 브랜치 / 커밋

- `main`: 동작하는 상태만 유지
- `feature/<NN>-<모듈>`: 모듈 단위 작업 (예: `feature/01-hr`)

```
[타입] 한 줄 요약 (한국어)

(본문: 변경 이유, 영향 범위)
```

타입: `feat` / `fix` / `refactor` / `docs` / `test` / `chore`

---

## 보안

- `.env`는 커밋하지 않는다(`.gitignore` 포함). 새 비밀 값은 `.env.example`에 placeholder만 추가한다.
- 비밀번호가 실수로 커밋되면 즉시 값을 바꾸고 히스토리에서 제거한다.
