"""로컬 데모 데이터 생성 스크립트 (API를 그대로 호출하므로 스모크 테스트 겸용).

사용법 (백엔드 실행 중, DB가 비어 있을 때):
    python scripts/seed_demo.py
    DEMO_PASSWORD=원하는비번 python scripts/seed_demo.py

첫 가입자 admin이 관리자 권한을 받는다. 데모 비밀번호는 로컬 전용이다.
"""
import json
import os
import sys
import urllib.error
import urllib.request
from datetime import date, timedelta

BASE = os.environ.get("API_BASE", "http://localhost:8080/api")
PASSWORD = os.environ.get("DEMO_PASSWORD", "demo1234!")

# (아이디, 이름, 부서, 직급, 입사일)
USERS = [
    ("admin", "김관리", "D110", "HEAD", "2015-03-02"),
    ("leesj", "이서준", "D210", "MANAGER", "2018-07-01"),
    ("park", "박지민", "D210", "ASSIST", "2021-01-04"),
    ("choi", "최유나", "D220", "SENIOR", "2022-05-02"),
    ("jung", "정하늘", "D120", "ASSIST", "2020-09-01"),
    ("kang", "강도윤", "D310", "STAFF", "2024-02-01"),
]


def call(method, path, body=None, token=None, expect_ok=True):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", "Bearer " + token)
    try:
        with urllib.request.urlopen(req) as res:
            payload = json.loads(res.read() or b"{}")
    except urllib.error.HTTPError as e:
        payload = json.loads(e.read() or b"{}")
    if expect_ok and not payload.get("success"):
        print(f"FAIL {method} {path} -> {payload}", file=sys.stderr)
        sys.exit(1)
    print(f"ok   {method} {path}" if payload.get("success") else f"err  {method} {path} {payload.get('error')}")
    return payload.get("data")


def login(user_id):
    return call("POST", "/auth/login", {"userId": user_id, "password": PASSWORD})["accessToken"]


def next_weekday(d, n=0):
    while d.weekday() >= 5:
        d += timedelta(days=1)
    return d + timedelta(days=n)


def main():
    for uid, name, *_ in USERS:
        call("POST", "/auth/signup", {"userId": uid, "password": PASSWORD, "userName": name,
                                      "email": f"{uid}@minierp.local"}, expect_ok=False)
    tokens = {uid: login(uid) for uid, *_ in USERS}
    admin = tokens["admin"]

    for uid, name, dept, pos, hire in USERS:
        call("PUT", f"/admin/employees/{uid}", {"deptId": dept, "positionCode": pos, "phone": "010-0000-0000",
                                                "hireDate": hire, "status": "ACTIVE", "admin": uid == "admin"},
             admin)

    # 게시판
    call("POST", "/boards/NOTICE/posts", {"title": "2027년 시무식 안내", "content": "1월 2일 오전 10시 대회의실에서 시무식이 있습니다.", "pinned": True}, admin)
    call("POST", "/boards/NOTICE/posts", {"title": "연말 정산 서류 제출 안내", "content": "1월 15일까지 인사총무팀으로 제출해 주세요.", "pinned": False}, admin)
    call("POST", "/boards/NOTICE/posts", {"title": "사내 그룹웨어 오픈", "content": "전자결재·일정·메일·게시판을 사용할 수 있습니다.", "pinned": False}, admin)
    call("POST", "/boards/FREE/posts", {"title": "점심 맛집 추천받아요", "content": "회사 근처 국밥집 아시는 분?", "pinned": False}, tokens["park"])
    call("POST", "/boards/FREE/posts", {"title": "풋살 동호회 모집", "content": "매주 목요일 저녁, 관심 있으신 분 댓글 주세요.", "pinned": False}, tokens["kang"])
    call("POST", "/boards/NOTICE/posts", {"title": "권한 체크", "content": "일반 사용자는 공지를 못 쓴다", "pinned": False}, tokens["park"], expect_ok=False)

    # 전자결재(휴가)
    today = date.today()
    d1 = next_weekday(today + timedelta(days=7))
    d2 = next_weekday(today + timedelta(days=14))
    d3 = next_weekday(today + timedelta(days=21))
    call("POST", "/leave-requests", {"leaveType": "ANNUAL", "startDate": str(d1), "endDate": str(d1 + timedelta(days=1 if d1.weekday() < 4 else 0)), "reason": "개인 사유"}, tokens["park"])
    call("POST", "/leave-requests", {"leaveType": "HALF_PM", "startDate": str(d2), "endDate": str(d2), "reason": "병원 진료"}, tokens["choi"])
    call("POST", "/leave-requests", {"leaveType": "ANNUAL", "startDate": str(d3), "endDate": str(d3), "reason": "가족 행사"}, tokens["leesj"])
    call("POST", "/leave-requests", {"leaveType": "SICK", "startDate": str(d2), "endDate": str(d2), "reason": "감기"}, tokens["kang"])
    pending = call("GET", "/leave-requests/pending", token=admin)["content"]
    by_user = {p["userId"]: p["requestId"] for p in pending}
    call("POST", f"/leave-requests/{by_user['leesj']}/approve", token=admin)
    call("POST", f"/leave-requests/{by_user['kang']}/reject", {"reason": "증빙 서류를 첨부해 다시 올려주세요."}, admin)
    call("POST", f"/leave-requests/{by_user['leesj']}/approve", token=admin, expect_ok=False)  # 이미 처리 → C006

    # 통계 화면용: 지난 몇 달 동안 승인된 휴가
    for i, uid in enumerate(["park", "choi", "jung", "kang", "leesj", "park", "jung", "choi"]):
        day = next_weekday(today - timedelta(days=25 + i * 33))
        call("POST", "/leave-requests", {"leaveType": "ANNUAL", "startDate": str(day), "endDate": str(day), "reason": "개인 사유"}, tokens[uid])
    for item in call("GET", "/leave-requests/pending?size=50", token=admin)["content"]:
        if item["startDate"] < str(today):
            call("POST", f"/leave-requests/{item['requestId']}/approve", token=admin)

    # 일정
    def at(d, h):
        return f"{d}T{h:02d}:00:00"
    call("POST", "/schedules", {"scope": "COMPANY", "title": "전사 월례회의", "memo": "대회의실", "startAt": at(today, 10), "endAt": at(today, 11)}, admin)
    call("POST", "/schedules", {"scope": "COMPANY", "title": "시무식", "memo": None, "startAt": at(today + timedelta(days=7), 10), "endAt": at(today + timedelta(days=7), 11)}, admin)
    call("POST", "/schedules", {"scope": "PERSONAL", "title": "고객사 미팅", "memo": "A사", "startAt": at(today, 14), "endAt": at(today, 15)}, tokens["park"])
    call("POST", "/schedules", {"scope": "PERSONAL", "title": "코드 리뷰", "memo": None, "startAt": at(today + timedelta(days=2), 16), "endAt": at(today + timedelta(days=2), 17)}, admin)

    # 메일
    call("POST", "/mails", {"receiverIds": ["park", "choi"], "subject": "1월 배포 일정 공유", "content": "1월 둘째 주 배포 예정입니다. 일정 확인 부탁드립니다."}, tokens["leesj"])
    call("POST", "/mails", {"receiverIds": ["admin"], "subject": "휴가 결재 요청드립니다", "content": "결재함 확인 부탁드립니다."}, tokens["park"])
    call("POST", "/mails", {"receiverIds": ["admin", "leesj"], "subject": "영업 실적 보고", "content": "12월 실적 보고서 첨부 예정입니다."}, tokens["kang"])

    # 프로젝트
    call("POST", "/projects", {"projectName": "그룹웨어 고도화", "description": "전자결재 결재선·알림 기능 추가", "startDate": str(today - timedelta(days=30)), "endDate": str(today + timedelta(days=60)), "status": "IN_PROGRESS", "managerId": "leesj"}, admin)
    call("POST", "/projects", {"projectName": "모바일 앱 1차", "description": "출퇴근·결재 모바일 지원", "startDate": str(today + timedelta(days=30)), "endDate": str(today + timedelta(days=120)), "status": "PLANNED", "managerId": "choi"}, admin)
    call("POST", "/projects", {"projectName": "ERP 데이터 이관", "description": "구 시스템 데이터 이관", "startDate": str(today - timedelta(days=120)), "endDate": str(today - timedelta(days=10)), "status": "DONE", "managerId": "leesj"}, admin)
    projects = call("GET", "/projects", token=admin)["content"]
    gw = next(p["projectId"] for p in projects if p["projectName"] == "그룹웨어 고도화")
    for title, who, days in [("결재선 테이블 설계", "leesj", 5), ("결재 알림 API", "park", 12), ("결재 화면 개선", "choi", 20), ("통합 테스트", "park", 40)]:
        call("POST", f"/projects/{gw}/tasks", {"title": title, "assigneeId": who, "dueDate": str(today + timedelta(days=days))}, tokens["leesj"])
    tasks = call("GET", f"/projects/{gw}/tasks", token=admin)
    call("PATCH", f"/tasks/{tasks[0]['taskId']}/status", {"status": "DONE"}, tokens["leesj"])
    call("PATCH", f"/tasks/{tasks[1]['taskId']}/status", {"status": "DOING"}, tokens["park"])

    # 조회 스모크
    call("GET", "/auth/me", token=admin)
    call("GET", "/menus/me", token=tokens["park"])
    call("GET", "/org/depts", token=admin)
    call("GET", "/employees?deptId=D200", token=admin)
    call("GET", "/mails/inbox", token=admin)
    call("GET", "/mails/sent", token=tokens["leesj"])
    call("GET", "/schedules?month=" + today.strftime("%Y-%m"), token=tokens["park"])
    call("GET", "/stats/summary", token=admin)
    call("GET", "/stats/summary", token=tokens["park"], expect_ok=False)  # 403
    call("GET", "/dashboard", token=admin)
    print("seed done")


if __name__ == "__main__":
    main()
