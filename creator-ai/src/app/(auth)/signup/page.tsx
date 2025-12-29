'use client'

import Link from 'next/link'
import { SignupForm } from '@/components/auth/SignupForm'
import { GoogleAuthButton } from '@/components/auth/GoogleAuthButton'

export default function SignupPage() {
  const handleSignup = (data: { email: string; password: string; confirmPassword: string }) => {
    console.log('Signup:', data)
    // TODO: Implement actual signup logic
  }

  const handleGoogleSignup = () => {
    console.log('Google Signup')
    // TODO: Implement Google OAuth
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-gray-900">회원가입</h1>
        <p className="mt-2 text-sm text-gray-600">
          새 계정을 만들어 시작하세요
        </p>
      </div>

      <SignupForm onSubmit={handleSignup} />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">또는</span>
        </div>
      </div>

      <GoogleAuthButton onClick={handleGoogleSignup}>
        Google로 회원가입
      </GoogleAuthButton>

      <p className="text-center text-sm text-gray-600">
        이미 계정이 있으신가요?{' '}
        <Link
          href="/login"
          className="font-medium text-primary hover:text-primary/80"
        >
          로그인
        </Link>
      </p>
    </div>
  )
}
