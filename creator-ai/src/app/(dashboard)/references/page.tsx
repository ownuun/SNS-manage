/**
 * TICKET-011: References Registration UI
 * Display and manage brain and hand references
 */

'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'

interface Reference {
  id: string
  profile_id: string
  label: string
  content: string
  created_at: string
}

function ReferenceList({ title, references }: { title: string; references: Reference[] }) {
  return (
    <section className="mb-8">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      <div className="space-y-3">
        {references.map((ref) => (
          <Card key={ref.id} className="p-4">
            <div className="font-semibold text-base mb-2">{ref.label}</div>
            <div className="text-sm text-gray-600">{ref.content}</div>
          </Card>
        ))}
        {references.length === 0 && (
          <p className="text-gray-500 text-sm">{title}가 없습니다.</p>
        )}
      </div>
    </section>
  )
}

function ReferencesPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const profileId = searchParams.get('profile')

  const [brainRefs, setBrainRefs] = useState<Reference[]>([])
  const [handRefs, setHandRefs] = useState<Reference[]>([])
  const [loading, setLoading] = useState(true)
  const [label, setLabel] = useState('')
  const [content, setContent] = useState('')

  useEffect(() => {
    if (profileId) {
      loadReferences()
    }
  }, [profileId])

  const loadReferences = async () => {
    try {
      const token = 'mock-token-for-testing'

      const [brainResponse, handResponse] = await Promise.all([
        fetch(`/api/references/brain?profile_id=${profileId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`/api/references/hand?profile_id=${profileId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      const brainData = await brainResponse.json()
      const handData = await handResponse.json()

      if (brainData.success) {
        setBrainRefs(Array.isArray(brainData.data) ? brainData.data : [])
      }

      if (handData.success) {
        setHandRefs(Array.isArray(handData.data) ? handData.data : [])
      }
    } catch (error) {
      console.error('Failed to load references:', error)
    } finally {
      setLoading(false)
    }
  }

  const addReference = async (type: 'brain' | 'hand') => {
    if (!label || !content || !profileId) return

    try {
      const token = 'mock-token-for-testing'

      const response = await fetch(`/api/references/${type}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          profile_id: profileId,
          label,
          content,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setLabel('')
        setContent('')
        loadReferences()
      }
    } catch (error) {
      console.error(`Failed to add ${type} reference:`, error)
    }
  }

  const addToBrain = () => addReference('brain')
  const addToHand = () => addReference('hand')

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">로딩 중...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">레퍼런스 관리</h1>
      </header>

      <ReferenceList title="뇌 레퍼런스" references={brainRefs} />
      <ReferenceList title="손 레퍼런스" references={handRefs} />

      {/* Add New Reference Form */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">새 레퍼런스 추가</h2>
        <div className="space-y-4">
          <Input
            placeholder="레이블 (예: 핵심 주제, 글쓰기 스타일)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <Textarea
            placeholder="내용을 입력하세요 (최소 10자)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
          />
          <div className="flex gap-3">
            <Button
              onClick={addToBrain}
              disabled={!label || !content || content.length < 10}
              className="flex-1 bg-violet-500 hover:bg-violet-600"
            >
              뇌에 추가
            </Button>
            <Button
              onClick={addToHand}
              disabled={!label || !content || content.length < 10}
              className="flex-1 bg-blue-500 hover:bg-blue-600"
            >
              손에 추가
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default function ReferencesPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">로딩 중...</div>}>
      <ReferencesPageContent />
    </Suspense>
  )
}
