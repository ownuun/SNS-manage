/**
 * TICKET-018: Platform Editor Component
 * Unified component that renders appropriate editor based on platform
 */

import React from 'react'
import { InstagramEditor } from './InstagramEditor'
import { TwitterEditor } from './TwitterEditor'
import { BlogEditor } from './BlogEditor'
import type { Platform, BlogContent } from './types'

interface BasePlatformEditorProps {
  platform: Platform
  className?: string
}

interface PlatformInstagramEditorProps extends BasePlatformEditorProps {
  platform: 'instagram'
  value: string
  onChange: (value: string) => void
}

interface PlatformTwitterEditorProps extends BasePlatformEditorProps {
  platform: 'twitter'
  value: string
  onChange: (value: string) => void
}

interface PlatformBlogEditorProps extends BasePlatformEditorProps {
  platform: 'blog'
  value: BlogContent
  onChange: (value: BlogContent) => void
}

export type PlatformEditorProps =
  | PlatformInstagramEditorProps
  | PlatformTwitterEditorProps
  | PlatformBlogEditorProps

export function PlatformEditor(props: PlatformEditorProps) {
  const { platform, className } = props

  if (platform === 'instagram') {
    return (
      <InstagramEditor
        value={props.value}
        onChange={props.onChange}
        className={className}
      />
    )
  }

  if (platform === 'twitter') {
    return (
      <TwitterEditor
        value={props.value}
        onChange={props.onChange}
        className={className}
      />
    )
  }

  if (platform === 'blog') {
    return (
      <BlogEditor
        title={props.value.title}
        content={props.value.content}
        onChange={props.onChange}
        className={className}
      />
    )
  }

  return null
}
