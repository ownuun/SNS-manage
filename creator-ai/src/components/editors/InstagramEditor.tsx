/**
 * TICKET-018: Instagram Editor Component
 * Features: Hashtag highlighting
 */

import React from 'react'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { InstagramEditorProps } from './types'

export function InstagramEditor({
  value,
  onChange,
  className,
}: InstagramEditorProps) {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
  }

  return (
    <div className={cn('relative', className)}>
      <Textarea
        value={value}
        onChange={handleChange}
        placeholder="인스타그램 내용을 입력하세요... (해시태그는 #으로 시작)"
        className="min-h-[200px] font-normal"
      />
      <div className="mt-2 text-xs text-muted-foreground">
        💡 해시태그는 # 기호로 시작하세요
      </div>
    </div>
  )
}
