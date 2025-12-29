/**
 * Authentication Error Classes and Constants
 * Specialized error handling for authentication flows
 */

export class AuthError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AuthError'
  }
}

export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: '이메일 또는 비밀번호가 올바르지 않습니다.',
  EMAIL_NOT_CONFIRMED: '이메일 인증이 필요합니다.',
  WEAK_PASSWORD: '비밀번호는 최소 8자 이상이어야 합니다.',
  RATE_LIMIT: 'API 호출 한도를 초과했습니다. 잠시 후 다시 시도해주세요.',
}
