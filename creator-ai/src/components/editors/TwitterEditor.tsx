/**
 * TICKET-018: Twitter Editor Component
 * Features: Character counter (280 limit), warning on overflow
 */

import React from 'react'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { TwitterEditorProps } from './types'

const MAX_TWEET_LENGTH = 280

export function TwitterEditor({
  value,
  onChange,
  className,
}: TwitterEditorProps) {
  const charCount = value.length
  const isOverLimit = charCount > MAX_TWEET_LENGTH

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
  }

  return (
    <div className={cn('relative', className)}>
      <Textarea
        value={value}
        onChange={handleChange}
        placeholder="트윗 내용을 입력하세요... (280자 제한)"
        className="min-h-[150px] font-normal"
      />
      <div className="mt-2 flex items-center justify-between">
        <div className="text-xs text-muted-foreground">
          {isOverLimit && '⚠️ 280자를 초과했습니다'}
        </div>
        <div
          className={cn(
            'text-xs font-medium',
            isOverLimit ? 'text-red-500' : 'text-muted-foreground'
          )}
        >
          {charCount} / {MAX_TWEET_LENGTH}
        </div>
      </div>
    </div>
  )
}
