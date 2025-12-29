/**
 * TICKET-017: Results Page UI
 * Display generated posts with regenerate and posting actions
 */

'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface GeneratedPost {
  id: string
  platform: string
  content: string
  metadata?: {
    hashtags?: string[]
    char_count?: number
    tone?: string
  }
}

function ResultsContent() {
  const searchParams = useSearchParams()
  const [posts, setPosts] = useState<GeneratedPost[]>([])
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({})
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [postedStates, setPostedStates] = useState<{ [key: string]: boolean }>({})

  useEffect(() => {
    // Get posts data from URL searchParams
    const data = searchParams.get('data')
    if (data) {
      try {
        const parsedPosts = JSON.parse(data)
        setPosts(parsedPosts)
      } catch {
        // Failed to parse posts data - ignore silently
      }
    }
  }, [searchParams])

  const getPlatformLabel = (platform: string): string => {
    const labels: { [key: string]: string } = {
      instagram: 'Instagram',
      twitter: 'Twitter',
      blog: 'Blog'
    }
    return labels[platform] || platform
  }

  const handleRegenerate = async (postId: string) => {
    setLoadingStates(prev => ({ ...prev, [postId]: true }))
    setErrors(prev => ({ ...prev, [postId]: '' }))

    try {
      const token = 'mock-token-for-testing'
      const response = await fetch('/api/regenerate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ post_id: postId })
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        setErrors(prev => ({ ...prev, [postId]: data.error || '재생성 실패' }))
      } else {
        // Update the post content
        setPosts(prevPosts => prevPosts.map(post =>
          post.id === postId
            ? { ...post, content: data.data.content }
            : post
        ))
      }
    } catch (error) {
      setErrors(prev => ({ ...prev, [postId]: '재생성 실패' }))
    } finally {
      setLoadingStates(prev => ({ ...prev, [postId]: false }))
    }
  }

  const handlePost = async (post: GeneratedPost) => {
    const postId = post.id
    setLoadingStates(prev => ({ ...prev, [postId]: true }))
    setErrors(prev => ({ ...prev, [postId]: '' }))

    try {
      const token = 'mock-token-for-testing'
      const platformEndpoint = `/api/sns/${post.platform}/post`

      const response = await fetch(platformEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ post_id: postId })
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        setErrors(prev => ({ ...prev, [postId]: data.error || '포스팅 실패' }))
      } else {
        setPostedStates(prev => ({ ...prev, [postId]: true }))
      }
    } catch (error) {
      setErrors(prev => ({ ...prev, [postId]: '포스팅 실패' }))
    } finally {
      setLoadingStates(prev => ({ ...prev, [postId]: false }))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">생성 결과</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Card key={post.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{getPlatformLabel(post.platform)}</span>
                  <span className="text-sm px-3 py-1 rounded-full bg-violet-100 text-violet-700 font-medium">
                    {post.platform}
                  </span>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-grow">
                <div className="whitespace-pre-wrap text-sm text-gray-700">
                  {post.content}
                </div>

                {post.metadata && (
                  <div className="mt-4 pt-4 border-t text-xs text-gray-500">
                    {post.metadata.char_count && (
                      <div>글자 수: {post.metadata.char_count}</div>
                    )}
                    {post.metadata.tone && (
                      <div>톤: {post.metadata.tone}</div>
                    )}
                  </div>
                )}

                {errors[post.id] && (
                  <div className="mt-3 rounded-md bg-red-50 p-3">
                    <p className="text-sm text-red-600">{errors[post.id]}</p>
                  </div>
                )}

                {postedStates[post.id] && (
                  <div className="mt-3 rounded-md bg-green-50 p-3">
                    <p className="text-sm text-green-600">포스팅 완료</p>
                  </div>
                )}
              </CardContent>

              <CardFooter className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleRegenerate(post.id)}
                  disabled={loadingStates[post.id]}
                >
                  {loadingStates[post.id] ? '재생성 중...' : '재생성'}
                </Button>
                <Button
                  className="flex-1 bg-violet-500 hover:bg-violet-600"
                  onClick={() => handlePost(post)}
                  disabled={loadingStates[post.id] || postedStates[post.id]}
                >
                  {postedStates[post.id] ? '포스팅 완료' : '포스팅'}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {posts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">생성된 포스트가 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 p-4"><div className="max-w-6xl mx-auto"><p className="text-gray-500">로딩 중...</p></div></div>}>
      <ResultsContent />
    </Suspense>
  )
}
