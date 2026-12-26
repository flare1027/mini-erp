import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'

export interface Room {
  roomId: string
  roomName: string
  location: string | null
  capacity: number
}

export interface Reservation {
  reservationId: number
  roomId: string
  roomName: string
  userId: string
  userName: string
  deptName: string | null
  title: string
  startAt: string
  endAt: string
}

export interface ReservationInput {
  roomId: string
  title: string
  startAt: string
  endAt: string
}

export const roomKeys = {
  all: ['room'] as const,
  rooms: () => [...roomKeys.all, 'list'] as const,
  date: (date: string) => [...roomKeys.all, 'date', date] as const,
  mine: () => [...roomKeys.all, 'mine'] as const,
}

export function useRooms() {
  return useQuery({ queryKey: roomKeys.rooms(), queryFn: () => api.get<Room[]>('/rooms'), staleTime: 10 * 60 * 1000 })
}

export function useReservations(date: string) {
  return useQuery({ queryKey: roomKeys.date(date), queryFn: () => api.get<Reservation[]>('/rooms/reservations', { date }) })
}

export function useMyReservations() {
  return useQuery({ queryKey: roomKeys.mine(), queryFn: () => api.get<Reservation[]>('/rooms/reservations/me') })
}

function useRoomMutation<V>(fn: (v: V) => Promise<void>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: roomKeys.all })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export const useReserve = () => useRoomMutation((body: ReservationInput) => api.post<void>('/rooms/reservations', body))
export const useCancelReservation = () => useRoomMutation((id: number) => api.delete<void>(`/rooms/reservations/${id}`))
