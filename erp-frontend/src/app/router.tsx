import { createBrowserRouter } from 'react-router'
import { AppLayout } from './layout/AppLayout'
import { RequireAuth } from './layout/RequireAuth'
import { HomePage } from '../pages/home/HomePage'
import { LoginPage } from '../pages/auth/LoginPage'
import { SignupPage } from '../pages/auth/SignupPage'
import { CodeListPage } from '../pages/system/codes/CodeListPage'
import { LeaveRequestPage } from '../pages/approval/LeaveRequestPage'
import { ApprovalInboxPage } from '../pages/approval/ApprovalInboxPage'
import { SchedulePage } from '../pages/schedule/SchedulePage'
import { MailListPage } from '../pages/mail/MailListPage'
import { MailDetailPage } from '../pages/mail/MailDetailPage'
import { MailWritePage } from '../pages/mail/MailWritePage'
import { PostListPage } from '../pages/board/PostListPage'
import { PostDetailPage } from '../pages/board/PostDetailPage'
import { PostFormPage } from '../pages/board/PostFormPage'
import { ProjectListPage } from '../pages/project/ProjectListPage'
import { ProjectDetailPage } from '../pages/project/ProjectDetailPage'
import { OrgChartPage } from '../pages/org/OrgChartPage'
import { EmployeeListPage } from '../pages/org/EmployeeListPage'
import { StatsPage } from '../pages/stats/StatsPage'
import { NotFoundPage } from '../pages/not-found/NotFoundPage'
import { AttendancePage } from '../pages/attendance/AttendancePage'
import { ExpenseRequestPage } from '../pages/expense/ExpenseRequestPage'
import { RoomPage } from '../pages/room/RoomPage'
import { TodoPage } from '../pages/todo/TodoPage'
import { NotePage } from '../pages/note/NotePage'
import { MyPage } from '../pages/mypage/MyPage'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/approval/leaves', element: <LeaveRequestPage /> },
          { path: '/approval/inbox', element: <ApprovalInboxPage /> },
          { path: '/approval/expenses', element: <ExpenseRequestPage /> },
          { path: '/attendance', element: <AttendancePage /> },
          { path: '/rooms', element: <RoomPage /> },
          { path: '/todos', element: <TodoPage /> },
          { path: '/notes', element: <NotePage /> },
          { path: '/mypage', element: <MyPage /> },
          { path: '/schedules', element: <SchedulePage /> },
          { path: '/mail/inbox', element: <MailListPage key="inbox" box="inbox" /> },
          { path: '/mail/inbox/:mailId', element: <MailListPage key="inbox" box="inbox" /> },
          { path: '/mail/sent', element: <MailListPage key="sent" box="sent" /> },
          { path: '/mail/sent/:mailId', element: <MailListPage key="sent" box="sent" /> },
          { path: '/mail/write', element: <MailWritePage /> },
          { path: '/mail/:mailId', element: <MailDetailPage /> },
          { path: '/board/:boardCode', element: <PostListPage /> },
          { path: '/board/:boardCode/new', element: <PostFormPage /> },
          { path: '/board/:boardCode/:postId', element: <PostDetailPage /> },
          { path: '/board/:boardCode/:postId/edit', element: <PostFormPage /> },
          { path: '/projects', element: <ProjectListPage /> },
          { path: '/projects/:projectId', element: <ProjectDetailPage /> },
          { path: '/org/chart', element: <OrgChartPage /> },
          { path: '/org/employees', element: <EmployeeListPage /> },
          { path: '/stats', element: <StatsPage /> },
          { path: '/system/codes', element: <CodeListPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
