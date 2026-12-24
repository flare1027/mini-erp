import { createBrowserRouter } from 'react-router'
import { AppLayout } from './layout/AppLayout'
import { HomePage } from '../pages/home/HomePage'
import { CodeListPage } from '../pages/system/codes/CodeListPage'
import { NotFoundPage } from '../pages/not-found/NotFoundPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/system/codes', element: <CodeListPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
