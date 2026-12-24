# 백엔드 컨벤션

## 1. 패키지 구조

```
com.minierp
├─ common/          모든 모듈이 쓰는 것 (api, exception, util)
├─ config/          Security, MyBatis, Web 설정
└─ domain/
   └─ <모듈>/       hr, attendance, payroll, inventory ...
      ├─ <Name>Controller.java
      ├─ <Name>Service.java
      ├─ <Name>Mapper.java          (interface)
      └─ dto/                       (요청·응답 record)
resources/mapper/<모듈>/<Name>Mapper.xml
```

참고 구현: `domain/code` (Controller → Service → Mapper → XML 한 세트)

## 2. 계층 책임

| 계층 | 책임 | 하지 않는 것 |
|---|---|---|
| Controller | 요청 바인딩, `@Valid`, `ApiResponse.ok()` 감싸기 | 비즈니스 판단, try-catch |
| Service | 트랜잭션, 비즈니스 규칙, 예외 던지기 | HTTP 개념(상태코드, 헤더) |
| Mapper | SQL 실행 | 비즈니스 판단 |

- Service 클래스에 `@Transactional(readOnly = true)`, 쓰기 메서드에만 `@Transactional`
- 예외는 `BusinessException(ErrorCode.XXX, "구체 메시지")`로 던진다. 처리는 `GlobalExceptionHandler`가 한다.
- 생성자 주입만 쓴다(필드 `@Autowired` 금지).

## 3. 네이밍

| 대상 | 규칙 | 예 |
|---|---|---|
| 조회 1건 | `find<Name>` | `findEmployee` |
| 목록 | `find<Name>List` / `count<Name>` | `findEmployeeList` |
| 등록·수정·삭제 | `insert` / `update` / `delete` | `insertEmployee` |
| 요청 DTO | `<Name>CreateRequest`, `<Name>UpdateRequest`, `<Name>SearchCondition` | |
| 응답 DTO | `<Name>Response`, `<Name>ListItem` | |

## 4. MyBatis

- SQL은 XML에 둔다. 한 줄짜리 확인 쿼리만 어노테이션(`@Select`) 허용.
- 파라미터는 `#{}`만 쓴다. `${}`는 정렬 컬럼처럼 화이트리스트 검증 후에만.
- `SELECT *` 금지. 컬럼을 명시한다.
- 페이징: `OFFSET #{offset} ROWS FETCH NEXT #{size} ROWS ONLY` + 같은 조건의 `COUNT(*)` 쿼리
- 동적 조건은 `<where>` + `<if>`. 문자열 비교는 `!= null and != ''`

## 5. 테스트

- Service: Mockito 단위 테스트(정상 1개 + 예외 1개 이상)
- 테스트 메서드 이름은 한글 허용: `그룹이_없으면_NOT_FOUND()`
