/**
 * Authentication Validation Schemas
 * Using Zod for input validation
 */

import { z } from 'zod'

/**
 * Signup validation schema
 */
export const signupSchema = z.object({
  email: z.string().email('유효한 이메일을 입력해주세요'),
  password: z.string().min(8, '비밀번호는 최소 8자 이상이어야 합니다'),
})

/**
 * Login validation schema
 */
export const loginSchema = z.object({
  email: z.string().email('이메일 형식이 올바르지 않습니다'),
  password: z.string().min(1, '비밀번호를 입력해주세요'),
})

/**
 * OAuth callback validation schema
 */
export const oauthCallbackSchema = z.object({
  code: z.string().min(1, '인증 코드가 필요합니다'),
})

export type SignupInput = z.infer<typeof signupSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type OAuthCallbackInput = z.infer<typeof oauthCallbackSchema>
