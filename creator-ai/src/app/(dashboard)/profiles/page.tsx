/**
 * TICKET-007: Profile List UI
 * Display user profiles and allow creating new ones
 */

'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface Profile {
  id: string
  name: string
  description: string | null
  brain_count: number
  hand_count: number
}

export default function ProfilesPage() {
  const router = useRouter()
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadProfiles()
  }, [])

  const loadProfiles = async () => {
    try {
      // TODO: Replace with actual token retrieval (from session/cookie)
      const token = 'mock-token-for-testing'

      const response = await fetch('/api/profiles', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (data.success) {
        setProfiles(data.data.profiles)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError('프로필을 불러오는 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">로딩 중...</div>
  }

  if (error) {
    return <div className="flex min-h-screen items-center justify-center text-red-600">{error}</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b p-4">
        <h1 className="text-lg font-semibold text-center">프로필</h1>
      </header>

      {/* Content */}
      <div className="p-4">
        <p className="text-gray-600 mb-4">
          프로필을 선택하거나 새로 만드세요
        </p>

        {/* Profile Cards */}
        <div className="space-y-3">
          {profiles.map((profile) => (
            <Card
              key={profile.id}
              className="p-4 cursor-pointer hover:border-violet-500 transition"
              onClick={() => router.push(`/write?profile=${profile.id}`)}
            >
              <div className="font-semibold text-base mb-1">
                {profile.name}
              </div>
              <div className="text-sm text-gray-500">
                뇌 레퍼런스 {profile.brain_count}개 | 손 레퍼런스 {profile.hand_count}개
              </div>
            </Card>
          ))}
        </div>

        {/* Create Button */}
        <Button
          className="w-full mt-4 bg-violet-500 hover:bg-violet-600"
          onClick={() => router.push('/profiles/create')}
        >
          + 새 프로필 만들기
        </Button>
      </div>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-sm font-semibold text-gray-900">
          <span className="text-2xl mb-1">◉</span>
          프로필
        </button>
        <button
          className="flex flex-col items-center text-sm text-gray-400"
          onClick={() => router.push('/write')}
        >
          <span className="text-2xl mb-1">✎</span>
          글쓰기
        </button>
        <button
          className="flex flex-col items-center text-sm text-gray-400"
          onClick={() => router.push('/history')}
        >
          <span className="text-2xl mb-1">☰</span>
          히스토리
        </button>
        <button
          className="flex flex-col items-center text-sm text-gray-400"
          onClick={() => router.push('/settings')}
        >
          <span className="text-2xl mb-1">⚙</span>
          설정
        </button>
      </nav>
    </div>
  )
}
