# API 컨벤션

## 1. URL

- 접두사 `/api`, 복수형 명사, 소문자-하이픈: `/api/employees`, `/api/leave-requests`
- 상태 변경 액션은 하위 리소스로: `POST /api/leave-requests/{id}/approve`

| 동작 | 메서드 | URL |
|---|---|---|
| 목록 | GET | `/api/employees?page=1&size=20&keyword=` |
| 단건 | GET | `/api/employees/{id}` |
| 등록 | POST | `/api/employees` |
| 수정 | PUT | `/api/employees/{id}` |
| 삭제 | DELETE | `/api/employees/{id}` |

## 2. 응답 envelope

성공
```json
{ "success": true, "data": { ... } }
```

실패
```json
{ "success": false, "error": { "code": "C004", "message": "대상을 찾을 수 없습니다." } }
```

목록 (`data`가 `PageResponse`)
```json
{ "success": true, "data": { "content": [], "page": 1, "size": 20, "totalElements": 0, "totalPages": 0 } }
```

## 3. 상태코드와 에러코드

| HTTP | 에러코드 | 상황 |
|---|---|---|
| 400 | C001 | 입력값 검증 실패 |
| 401 | C002 | 미인증(토큰 없음·만료) |
| 403 | C003 | 인증됐지만 권한 없음 |
| 404 | C004 | 대상 없음 |
| 409 | C005 | 중복 |
| 500 | C999 | 서버 오류(내부 메시지 노출 금지) |

모듈 전용 에러코드는 접두사를 붙여 `ErrorCode`에 추가한다: 인사 `H001`, 근태 `A001`, 급여 `P001`, 재고 `I001` …

## 4. 인증

- 헤더 `Authorization: Bearer <accessToken>`
- 사용자 식별은 토큰에서만 꺼낸다. 요청 바디의 `userId`로 "본인"을 판단하지 않는다.
