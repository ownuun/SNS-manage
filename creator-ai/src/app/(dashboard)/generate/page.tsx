/**
 * TICKET-016: Generate Page UI
 * Content generation interface
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

interface Profile {
  id: string
  name: string
  description: string | null
  brain_count: number
  hand_count: number
}

type Language = 'ko' | 'en' | 'both'

const PLATFORM_OPTIONS = [
  { id: 'instagram', label: '인스타그램' },
  { id: 'twitter', label: '트위터' },
  { id: 'blog', label: '블로그' },
] as const

const LANGUAGE_OPTIONS = [
  { id: 'ko' as const, label: '한글' },
  { id: 'en' as const, label: '영어' },
  { id: 'both' as const, label: '둘 다' },
] as const

export default function GeneratePage() {
  const router = useRouter()
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  // Form state
  const [selectedProfile, setSelectedProfile] = useState('')
  const [topic, setTopic] = useState('')
  const [language, setLanguage] = useState<Language>('ko')
  const [platforms, setPlatforms] = useState<string[]>([])
  const [error, setError] = useState('')
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    loadProfiles()
  }, [])

  const loadProfiles = async () => {
    try {
      const token = 'mock-token-for-testing'

      const response = await fetch('/api/profiles', {
        headers: { Authorization: `Bearer ${token}` },
      })

      const data = await response.json()

      if (data.success && data.data.profiles) {
        setProfiles(data.data.profiles)
      }
    } catch (error) {
      // Failed to load profiles
    } finally {
      setLoading(false)
    }
  }

  const handlePlatformChange = (platform: string, checked: boolean) => {
    if (checked) {
      setPlatforms([...platforms, platform])
    } else {
      setPlatforms(platforms.filter(p => p !== platform))
    }
  }

  const validateForm = (): string | null => {
    if (!selectedProfile) return '프로필을 선택해주세요.'
    if (!topic.trim()) return '글감을 입력해주세요.'
    if (platforms.length === 0) return '플랫폼을 선택해주세요.'
    return null
  }

  const handleGenerate = async () => {
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    setGenerating(true)

    try {
      const token = 'mock-token-for-testing'

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          profile_id: selectedProfile,
          topic,
          platforms,
          language,
        }),
      })

      const data = await response.json()

      if (data.success) {
        router.push('/result')
      } else {
        setError(data.error || '생성에 실패했습니다.')
      }
    } catch (error) {
      // Generate failed
      setError('서버 오류가 발생했습니다.')
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">로딩 중...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">AI 글 생성</h1>
          <p className="text-gray-600 mt-2">프로필과 글감을 선택하여 AI가 글을 생성합니다.</p>
        </header>

        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Profile Selection */}
          <div>
            <Label htmlFor="profile-select">프로필 선택</Label>
            <select
              id="profile-select"
              className="mt-2 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedProfile}
              onChange={(e) => setSelectedProfile(e.target.value)}
            >
              <option value="">프로필을 선택하세요</option>
              {profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.name}
                </option>
              ))}
            </select>
          </div>

          {/* Topic Input */}
          <div>
            <Label htmlFor="topic">글감 입력</Label>
            <Textarea
              id="topic"
              placeholder="글감을 입력하세요 (예: 오늘 날씨가 좋다)"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              rows={4}
              className="mt-2"
            />
          </div>

          {/* Language Selection */}
          <div>
            <Label>언어 선택</Label>
            <div className="mt-2 space-y-2">
              {LANGUAGE_OPTIONS.map((option) => (
                <div key={option.id} className="flex items-center">
                  <input
                    type="radio"
                    id={`lang-${option.id}`}
                    name="language"
                    value={option.id}
                    checked={language === option.id}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                    className="h-4 w-4 text-blue-600"
                  />
                  <label htmlFor={`lang-${option.id}`} className="ml-2 text-sm">
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Platform Selection */}
          <div>
            <Label>플랫폼 선택</Label>
            <div className="mt-2 space-y-2">
              {PLATFORM_OPTIONS.map((option) => (
                <div key={option.id} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`platform-${option.id}`}
                    checked={platforms.includes(option.id)}
                    onChange={(e) => handlePlatformChange(option.id, e.target.checked)}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                  <label htmlFor={`platform-${option.id}`} className="ml-2 text-sm">
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-red-600 text-sm bg-red-50 p-3 rounded">
              {error}
            </div>
          )}

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={generating}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {generating ? '생성 중...' : '생성하기'}
          </Button>
        </div>
      </div>
    </div>
  )
}
