"""그룹웨어 확장 기능 데모 데이터 (seed_demo.py 실행 후 사용).

근태 이력은 과거 날짜라 API로 넣을 수 없어 scripts/demo_attendance.sql로 따로 넣는다.

사용법 (백엔드 실행 중):
    python scripts/seed_groupware_plus.py
"""
import os
import sys
from datetime import date, datetime, timedelta

sys.path.insert(0, os.path.dirname(__file__))
from seed_demo import PASSWORD, call, login, next_weekday  # noqa: E402

# 연도별 입사율·퇴사율이 보이도록 과거 입사·퇴사 인원을 둔다. (아이디, 이름, 부서, 직급, 입사일, 퇴사일)
EXTRA_USERS = [
    ("yoon", "윤서아", "D220", "STAFF", "2019-03-04", "2023-06-30"),
    ("hanjh", "한지호", "D120", "STAFF", "2021-08-02", "2024-11-29"),
    ("seomj", "서민재", "D310", "STAFF", "2023-01-02", "2025-07-31"),
    ("limhe", "임하은", "D210", "STAFF", "2025-03-03", None),
    ("ohty", "오태양", "D310", "STAFF", "2025-09-01", None),
    ("songdi", "송다인", "D220", "STAFF", "2026-02-02", "2026-10-30"),
    ("baejw", "배준우", "D120", "STAFF", "2026-07-01", None),
]


def main():
    admin = login("admin")
    tokens = {uid: login(uid) for uid in ["leesj", "park", "choi", "jung", "kang"]}

    # 입사·퇴사 이력
    for uid, name, dept, pos, hire, retire in EXTRA_USERS:
        call("POST", "/auth/signup", {"userId": uid, "password": PASSWORD, "userName": name,
                                      "email": f"{uid}@minierp.local"}, expect_ok=False)
        call("PUT", f"/admin/employees/{uid}", {"deptId": dept, "positionCode": pos, "phone": "010-0000-0000",
                                                "hireDate": hire, "status": "RETIRED" if retire else "ACTIVE",
                                                "retireDate": retire, "admin": False}, admin)

    today = date.today()

    # 지출결의서: 승인 1, 반려 1, 대기 2
    def expense(token, title, days_ago, pay, purpose, items):
        return call("POST", "/expenses", {"title": title, "expenseDate": str(today - timedelta(days=days_ago)),
                                          "payMethod": pay, "purpose": purpose,
                                          "items": [{"category": c, "description": d, "amount": a} for c, d, a in items]},
                    token)
    e1 = expense(tokens["leesj"], "12월 팀 회식비", 5, "CORP_CARD", "분기 마감 팀 회식",
                 [("MEAL", "저녁 식사(8명)", 248000), ("TRAVEL", "귀가 택시", 32000)])
    e2 = expense(tokens["park"], "고객사 방문 교통비", 3, "PERSONAL", "A사 미팅 출장",
                 [("TRAVEL", "KTX 왕복", 119600), ("MEAL", "점심", 12000)])
    expense(tokens["choi"], "개발 도서 구입", 2, "PERSONAL", "업무 역량 강화",
            [("EDUCATION", "Spring 실무 도서", 36000), ("EDUCATION", "SQL 튜닝 도서", 32000)])
    expense(tokens["jung"], "사무용품 구매", 1, "CORP_CARD", "팀 공용 비품",
            [("SUPPLIES", "모니터 받침대 2개", 58000), ("SUPPLIES", "복사용지 2박스", 46000)])
    call("POST", f"/expenses/{e1}/approve", token=admin)
    call("POST", f"/expenses/{e2}/reject", {"reason": "영수증 사본을 첨부해 다시 올려 주세요."}, admin)

    # 회의실 예약: 다음 평일부터
    def book(token, room, day, start, hours, title):
        s = datetime.combine(day, datetime.min.time()) + timedelta(hours=start)
        call("POST", "/rooms/reservations", {"roomId": room, "title": title, "startAt": s.isoformat(),
                                             "endAt": (s + timedelta(hours=hours)).isoformat()}, token)
    d1 = next_weekday(today + timedelta(days=1))
    d2 = next_weekday(d1 + timedelta(days=1))
    book(admin, "R01", d1, 10, 1, "주간 경영 회의")
    book(tokens["leesj"], "R02", d1, 14, 1.5, "그룹웨어 고도화 스프린트 리뷰")
    book(tokens["choi"], "R03", d1, 11, 1, "1:1 면담")
    book(tokens["kang"], "R01", d1, 15, 2, "고객사 제안 발표 리허설")
    book(admin, "R02", d2, 9.5, 1, "신규 입사자 오리엔테이션")
    call("POST", "/rooms/reservations", {"roomId": "R01", "title": "겹침 확인", "startAt": f"{d1}T10:30:00",
                                         "endAt": f"{d1}T11:00:00"}, tokens["park"], expect_ok=False)  # 시간 겹침 → 거절

    # 할 일(관리자)
    for title, due, pri in [
        ("12월 근태 마감", today - timedelta(days=1), "HIGH"),
        ("지출결의서 결재 처리", today, "HIGH"),
        ("신규 입사자 계정 발급", today + timedelta(days=2), "NORMAL"),
        ("연말정산 안내 공지 작성", today + timedelta(days=5), "NORMAL"),
        ("1분기 교육 계획 수립", today + timedelta(days=20), "LOW"),
        ("사무실 비품 재고 확인", None, "LOW"),
    ]:
        call("POST", "/todos", {"title": title, "dueDate": str(due) if due else None, "priority": pri}, admin)
    done = call("POST", "/todos", {"title": "보안 교육 이수", "dueDate": str(today - timedelta(days=3)), "priority": "NORMAL"}, admin)
    todo_id = done if isinstance(done, int) else next(
        t["todoId"] for t in call("GET", "/todos?filter=OPEN", token=admin) if t["title"] == "보안 교육 이수")
    call("PATCH", f"/todos/{todo_id}/toggle", token=admin)

    # 쪽지
    call("POST", "/notes", {"receiverIds": ["admin"], "content": "부장님, 오후 3시 회의 10분 늦게 시작해도 될까요?"}, tokens["leesj"])
    call("POST", "/notes", {"receiverIds": ["admin", "leesj"], "content": "회의실 R01 프로젝터 수리 완료됐습니다."}, tokens["jung"])
    call("POST", "/notes", {"receiverIds": ["admin"], "content": "지출결의서 올렸습니다. 확인 부탁드려요!"}, tokens["choi"])
    call("POST", "/notes", {"receiverIds": ["park"], "content": "내일 고객사 자료 같이 검토해요."}, admin)

    # 조회 스모크
    call("GET", "/attendance/today", token=admin)
    call("GET", "/attendance/me?month=" + today.strftime("%Y-%m"), token=tokens["park"])
    call("GET", "/admin/attendance/today", token=admin)
    call("GET", "/admin/attendance/today", token=tokens["park"], expect_ok=False)  # 403
    call("GET", "/expenses/pending", token=admin)
    call("GET", f"/rooms/reservations?date={d1}", token=admin)
    call("GET", "/notifications", token=tokens["leesj"])
    call("GET", "/mypage/activity", token=admin)
    call("GET", f"/stats/summary?from={today.year - 4}-01-01&to={today}", token=admin, expect_ok=False)  # 24개월 초과 → C001
    call("GET", "/stats/summary", token=admin)
    print("seed groupware-plus done")


if __name__ == "__main__":
    main()
