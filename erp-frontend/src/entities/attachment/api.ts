import { useMutation, useQuery } from '@tanstack/react-query'
import { api, downloadFile } from '../../shared/api/client'

export type AttachmentRef = 'LEAVE' | 'EXPENSE' | 'MAIL'

export interface AttachmentItem {
  attachmentId: number
  originalName: string
  contentType: string | null
  fileSize: number
  createdAt: string | null
}

export const MAX_ATTACHMENTS = 5
export const MAX_FILE_BYTES = 10 * 1024 * 1024
export const ACCEPT = '.pdf,.jpg,.jpeg,.png,.gif,.webp,.hwp,.hwpx,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip'

export function useUploadAttachment() {
  return useMutation({ mutationFn: (file: File) => api.upload<AttachmentItem>('/attachments', file) })
}

export function useAttachments(refType: AttachmentRef, refId: number) {
  return useQuery({
    queryKey: ['attachment', refType, refId],
    queryFn: () => api.get<AttachmentItem[]>('/attachments', { refType, refId }),
  })
}

export function downloadAttachment(item: AttachmentItem) {
  return downloadFile(`/attachments/${item.attachmentId}/download`, item.originalName)
}

export function fileSizeText(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
