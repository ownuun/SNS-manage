'use client'

import Link from 'next/link'
import { LoginForm } from '@/components/auth/LoginForm'
import { GoogleAuthButton } from '@/components/auth/GoogleAuthButton'

export default function LoginPage() {
  const handleLogin = (data: { email: string; password: string }) => {
    console.log('Login:', data)
    // TODO: Implement actual login logic
  }

  const handleGoogleLogin = () => {
    console.log('Google Login')
    // TODO: Implement Google OAuth
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-gray-900">로그인</h1>
        <p className="mt-2 text-sm text-gray-600">
          계정에 로그인하여 시작하세요
        </p>
      </div>

      <LoginForm onSubmit={handleLogin} />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">또는</span>
        </div>
      </div>

      <GoogleAuthButton onClick={handleGoogleLogin} />

      <p className="text-center text-sm text-gray-600">
        계정이 없으신가요?{' '}
        <Link
          href="/signup"
          className="font-medium text-primary hover:text-primary/80"
        >
          회원가입
        </Link>
      </p>
    </div>
  )
}
