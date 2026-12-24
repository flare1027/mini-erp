# 0주차: 공통 기반 (2주)

완료 조건: 로그인 → 권한별 메뉴가 보이는 레이아웃 → 공통코드 관리 화면을 공통 그리드로 조회·등록할 수 있다.

## 이미 준비된 것

- [x] Spring Boot + MyBatis + Oracle 연결 설정 (`application.yml`)
- [x] 패키지 구조, `ApiResponse` / `PageResponse` / `PageQuery`
- [x] `ErrorCode`, `BusinessException`, `GlobalExceptionHandler`
- [x] `SecurityConfig` 뼈대 (stateless, 401/403 JSON 응답)
- [x] 헬스체크 `GET /api/health` (DB 연결 확인 포함)
- [x] 참고 구현: 공통코드 조회 `GET /api/codes/{groupCode}` (Controller → Service → Mapper → XML)
- [x] DDL: 공통코드, 사용자·역할·메뉴 / 기본 데이터
- [x] React 프로젝트, 라우터, axios 공통 클라이언트(토큰 첨부, envelope 해체), TanStack Query
- [x] 레이아웃(정적 메뉴), 홈(헬스체크), 공통코드 조회 화면
- [x] Docker Compose (Oracle XE)

## 1주차: 백엔드

- [ ] 1일차: `.env` 작성 → `docker compose up -d oracle` → `bootRun` → `/api/health`에서 `db: UP` 확인
- [ ] 2일차: 테스트 실행(`./gradlew test`), 코드 읽으면서 구조 익히기, 공통코드 Mapper XML 따라 써보기
- [ ] 3일차: 회원가입 `POST /api/auth/signup` (BCrypt 해시 저장, 중복 시 `C005`)
- [ ] 4일차: 로그인 `POST /api/auth/login` → JWT 발급, `JwtAuthenticationFilter` 추가, `SecurityConfig`의 `/api/codes/**` permitAll 제거
- [ ] 5일차: 내 메뉴 `GET /api/menus/me` (토큰 사용자 → 역할 → 메뉴 트리)
- [ ] 6일차: 공통코드 관리 API (그룹·상세 등록/수정, 목록은 `PageResponse`)
- [ ] 7일차: 버퍼, 전체 API를 Postman 컬렉션으로 점검

## 2주차: 프론트·배포

- [ ] 8일차: 로그인 화면, 토큰 저장, 로그인 안 됐으면 `/login`으로 리다이렉트
- [ ] 9일차: 401 응답 시 로그아웃 처리, 헤더에 사용자명·로그아웃 버튼
- [ ] 10일차: 사이드바를 `/api/menus/me` 응답으로 교체(2단 트리)
- [ ] 11일차: **`shared/ui/DataGrid`** (컬럼 정의, 페이징, 정렬, 빈 상태)
- [ ] 12일차: `shared/ui/SearchForm`, `entities/code/ui/CodeSelect`
- [ ] 13일차: 공통코드 관리 화면을 DataGrid + SearchForm으로 재작성 + 등록 모달
- [ ] 14일차: README 화면 캡처, 회고, `main` 머지

## 체크

- 13일차에 걸린 시간을 기록한다 → 모듈 하나를 일주일에 끝낼 수 있는지 판단 근거
