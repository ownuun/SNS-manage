/**
 * API Error Handling Utilities
 * Standardized error responses for API routes
 */

import { NextResponse } from 'next/server'
import { ZodError } from 'zod'

export type ErrorCode =
  | 'INVALID_INPUT'
  | 'AUTH_ERROR'
  | 'UNAUTHORIZED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'INTERNAL_ERROR'

export interface ApiError {
  code: ErrorCode
  message: string
}

/**
 * Create a standardized error response
 */
export function createErrorResponse(
  code: ErrorCode,
  message: string,
  status: number
): NextResponse {
  return NextResponse.json(
    {
      error: {
        code,
        message,
      },
    },
    { status }
  )
}

/**
 * Handle Zod validation errors
 */
export function handleValidationError(error: ZodError): NextResponse {
  // Get first error from Zod validation
  const issues = error.issues || []
  const firstError = issues[0]
  return createErrorResponse(
    'INVALID_INPUT',
    firstError?.message || '입력 데이터가 올바르지 않습니다',
    400
  )
}

/**
 * Handle Supabase auth errors
 */
export function handleSupabaseError(error: any): NextResponse {
  // Check for specific Supabase error types
  if (error.message?.includes('Invalid login credentials')) {
    return createErrorResponse('AUTH_ERROR', '이메일 또는 비밀번호가 올바르지 않습니다', 401)
  }

  if (error.message?.includes('User already registered')) {
    return createErrorResponse('INVALID_INPUT', '이미 등록된 이메일입니다', 400)
  }

  if (error.message?.includes('Email not confirmed')) {
    return createErrorResponse('AUTH_ERROR', '이메일 인증이 필요합니다', 401)
  }

  // Default error - DO NOT expose internal error messages
  return createErrorResponse(
    'INTERNAL_ERROR',
    '서버 오류가 발생했습니다',
    error.status || 500
  )
}

/**
 * Handle generic errors
 */
export function handleGenericError(error: unknown): NextResponse {
  console.error('API Error:', error)

  if (error instanceof ZodError) {
    return handleValidationError(error)
  }

  if (error && typeof error === 'object' && 'message' in error) {
    return handleSupabaseError(error)
  }

  return createErrorResponse('INTERNAL_ERROR', '서버 오류가 발생했습니다', 500)
}
