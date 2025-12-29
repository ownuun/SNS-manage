/**
 * TICKET-018: Platform Editor Types
 * Shared type definitions for platform editors
 */

export type Platform = 'instagram' | 'twitter' | 'blog'

export interface BlogContent {
  title: string
  content: string
}

export interface BaseEditorProps {
  className?: string
}

export interface InstagramEditorProps extends BaseEditorProps {
  value: string
  onChange: (value: string) => void
}

export interface TwitterEditorProps extends BaseEditorProps {
  value: string
  onChange: (value: string) => void
}

export interface BlogEditorProps extends BaseEditorProps {
  title: string
  content: string
  onChange: (value: BlogContent) => void
}
