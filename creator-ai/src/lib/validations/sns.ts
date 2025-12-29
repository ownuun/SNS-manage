/**
 * SNS API Validation Schemas
 * Using Zod for input validation
 */

import { z } from 'zod'

/**
 * Post Complete validation schema
 */
export const postCompleteSchema = z.object({
  post_ids: z.array(z.string().uuid('유효한 UUID 형식이어야 합니다')).min(1, '최소 1개 이상의 post_id가 필요합니다'),
})

/**
 * History Query validation schema
 */
export const historyQuerySchema = z.object({
  platform: z.enum(['instagram', 'twitter', 'blog']).optional(),
  start_date: z.string().datetime({ message: 'ISO 8601 형식의 날짜가 필요합니다' }).optional(),
  end_date: z.string().datetime({ message: 'ISO 8601 형식의 날짜가 필요합니다' }).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export type PostCompleteInput = z.infer<typeof postCompleteSchema>
export type HistoryQueryInput = z.infer<typeof historyQuerySchema>
