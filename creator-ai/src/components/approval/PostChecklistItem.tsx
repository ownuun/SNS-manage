/**
 * PostChecklistItem Component
 * Individual checklist item for post approval
 */

import { Checkbox } from '@/components/ui/checkbox'

interface PostData {
  id: string
  platform: string
  content: string
  metadata?: {
    hashtags?: string[]
    char_count?: number
    tone?: string
  }
}

interface PostChecklistItemProps {
  post: PostData
  checked: boolean
  onCheckedChange: (postId: string, checked: boolean) => void
  getPlatformLabel: (platform: string) => string
}

export function PostChecklistItem({
  post,
  checked,
  onCheckedChange,
  getPlatformLabel,
}: PostChecklistItemProps) {
  const truncatedContent =
    post.content.length > 100
      ? `${post.content.substring(0, 100)}...`
      : post.content

  return (
    <div className="flex items-start gap-3 p-4 rounded-lg border bg-white">
      <Checkbox
        id={`post-${post.id}`}
        checked={checked}
        onCheckedChange={(isChecked) =>
          onCheckedChange(post.id, isChecked as boolean)
        }
        className="mt-1"
      />
      <div className="flex-1">
        <label htmlFor={`post-${post.id}`} className="block cursor-pointer">
          <div className="font-semibold text-violet-600 mb-1">
            {getPlatformLabel(post.platform)}
          </div>
          <div className="text-sm text-gray-700 whitespace-pre-wrap">
            {truncatedContent}
          </div>
        </label>
      </div>
    </div>
  )
}
