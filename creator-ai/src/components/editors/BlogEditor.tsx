/**
 * TICKET-018: Blog Editor Component
 * Features: Separate title and content fields
 */

import React from 'react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { BlogEditorProps } from './types'

export function BlogEditor({
  title,
  content,
  onChange,
  className,
}: BlogEditorProps) {
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({
      title: e.target.value,
      content,
    })
  }

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange({
      title,
      content: e.target.value,
    })
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="space-y-2">
        <Label htmlFor="blog-title">제목</Label>
        <Input
          id="blog-title"
          value={title}
          onChange={handleTitleChange}
          placeholder="블로그 제목을 입력하세요"
          className="font-normal"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="blog-content">내용</Label>
        <Textarea
          id="blog-content"
          value={content}
          onChange={handleContentChange}
          placeholder="블로그 내용을 입력하세요"
          className="min-h-[300px] font-normal"
        />
      </div>
    </div>
  )
}
