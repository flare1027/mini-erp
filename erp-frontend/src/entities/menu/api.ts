import { useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api/client'

export interface MenuNode {
  menuId: string
  menuName: string
  path: string | null
  children: MenuNode[]
}

export function useMyMenus() {
  return useQuery({
    queryKey: ['menus', 'me'],
    queryFn: () => api.get<MenuNode[]>('/menus/me'),
    staleTime: 10 * 60 * 1000,
  })
}
