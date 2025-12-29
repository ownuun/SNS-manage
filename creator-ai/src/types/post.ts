/**
 * Shared Post Types
 */

export interface PostMetadata {
  hashtags?: string[]
  char_count?: number
  tone?: string
}

export interface PostData {
  id: string
  platform: string
  content: string
  metadata?: PostMetadata
}

export interface PostSubmission {
  id: string
  platform: string
}
