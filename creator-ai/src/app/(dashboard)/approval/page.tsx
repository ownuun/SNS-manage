/**
 * TICKET-019: Approval Process UI
 * Final confirmation screen before posting to social media platforms
 */

'use client'

import { useState, useEffect, Suspense, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { PostChecklistItem } from '@/components/approval/PostChecklistItem'
import { PostData, PostSubmission } from '@/types/post'

const PLATFORM_LABELS: Record<string, string> = {
  instagram: 'Instagram',
  twitter: 'Twitter',
  blog: 'Blog'
}

function ApprovalContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [posts, setPosts] = useState<PostData[]>([])
  const [checkedPosts, setCheckedPosts] = useState<Set<string>>(new Set())
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [isPosting, setIsPosting] = useState(false)

  useEffect(() => {
    // Get posts data from URL searchParams
    const postsParam = searchParams.get('posts')
    if (postsParam) {
      try {
        const parsedPosts = JSON.parse(postsParam)
        setPosts(parsedPosts)
      } catch {
        // Failed to parse posts data
        setPosts([])
      }
    }
  }, [searchParams])

  const getPlatformLabel = useCallback(
    (platform: string): string => PLATFORM_LABELS[platform] || platform,
    []
  )

  const handleCheckboxChange = useCallback((postId: string, checked: boolean) => {
    setCheckedPosts(prev => {
      const newSet = new Set(prev)
      if (checked) {
        newSet.add(postId)
      } else {
        newSet.delete(postId)
      }
      return newSet
    })
  }, [])

  const allPostsChecked = posts.length > 0 && checkedPosts.size === posts.length

  const handleConfirmAndPost = useCallback(async () => {
    setShowConfirmDialog(false)
    setIsPosting(true)

    try {
      const token = 'mock-token-for-testing'
      const postSubmissions: PostSubmission[] = posts.map(p => ({
        id: p.id,
        platform: p.platform
      }))

      const response = await fetch('/api/sns/post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ posts: postSubmissions })
      })

      const data = await response.json()

      if (response.ok && data.success) {
        router.push('/results?status=posted')
      } else {
        console.error('Posting failed:', data.error)
      }
    } catch (error) {
      console.error('Posting error:', error)
    } finally {
      setIsPosting(false)
    }
  }, [posts, router])

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="text-violet-600 hover:text-violet-700 mb-4"
          >
            ← 뒤로
          </button>
          <h1 className="text-3xl font-bold">최종 승인</h1>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>포스팅 확인</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              다음 플랫폼에 글이 업로드됩니다:
            </p>

            <div className="space-y-3">
              {posts.map((post) => (
                <PostChecklistItem
                  key={post.id}
                  post={post}
                  checked={checkedPosts.has(post.id)}
                  onCheckedChange={handleCheckboxChange}
                  getPlatformLabel={getPlatformLabel}
                />
              ))}
            </div>

            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-gray-700">
                포스팅 후에는 취소할 수 없습니다. 내용을 다시 한 번 확인해주세요.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => router.back()}
            disabled={isPosting}
          >
            취소
          </Button>
          <Button
            onClick={() => setShowConfirmDialog(true)}
            disabled={!allPostsChecked || isPosting}
            className="bg-violet-600 hover:bg-violet-700"
          >
            {isPosting ? '포스팅 중...' : '확인 및 포스팅'}
          </Button>
        </div>

        <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>포스팅을 진행하시겠습니까?</AlertDialogTitle>
              <AlertDialogDescription>
                선택하신 {posts.length}개의 포스트가 각 플랫폼에 업로드됩니다.
                이 작업은 취소할 수 없습니다.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmAndPost}
                className="bg-violet-600 hover:bg-violet-700"
              >
                확인
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

export default function ApprovalPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <p className="text-gray-500">로딩 중...</p>
        </div>
      </div>
    }>
      <ApprovalContent />
    </Suspense>
  )
}
