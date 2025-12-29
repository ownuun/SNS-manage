/**
 * POST /api/sns/post
 * Post content to multiple SNS platforms
 * Unified endpoint for multi-platform posting
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'
import { InstagramClient, decryptToken as decryptInstagramToken } from '@/lib/sns/instagram-client'
import { TwitterClient, decryptToken as decryptTwitterToken, retryWithBackoff } from '@/lib/sns/twitter-client'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Validation schema
const postSchema = z.object({
  post_ids: z.array(z.string().uuid()).min(1, 'At least one post ID is required'),
  platforms: z.array(z.enum(['instagram', 'twitter', 'blog', 'linkedin'])).min(1, 'At least one platform is required'),
})

// Platform character limits
const CHAR_LIMITS = {
  instagram: 2200,
  twitter: 280,
  blog: 50000,
  linkedin: 3000,
}

interface PostResult {
  post_id: string
  platform: string
  status: 'posted' | 'failed'
  platform_post_id?: string
  error?: string
  posted_at?: string
}

export async function POST(request: NextRequest) {
  try {
    // Verify user is authenticated
    const supabase = await createRouteHandlerClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return createErrorResponse('UNAUTHORIZED', '로그인이 필요합니다', 401)
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = postSchema.parse(body)

    const { post_ids, platforms } = validatedData
    const results: PostResult[] = []

    // Process each post
    for (const postId of post_ids) {
      // Get the generated post
      const generatedPost = await prisma.generatedPost.findUnique({
        where: { id: postId },
      })

      if (!generatedPost) {
        results.push({
          post_id: postId,
          platform: 'unknown',
          status: 'failed',
          error: '존재하지 않는 포스트입니다',
        })
        continue
      }

      // Verify ownership
      if (generatedPost.userId !== user.id) {
        results.push({
          post_id: postId,
          platform: generatedPost.platform || 'unknown',
          status: 'failed',
          error: '해당 포스트에 접근할 수 없습니다',
        })
        continue
      }

      const platform = generatedPost.platform

      // Only post to requested platforms
      if (!platforms.includes(platform as any)) {
        continue
      }

      // Post to the platform
      try {
        let platformPostId: string | undefined
        let postedAt = new Date().toISOString()

        if (platform === 'instagram') {
          platformPostId = await postToInstagram(user.id, generatedPost)
        } else if (platform === 'twitter') {
          platformPostId = await postToTwitter(user.id, generatedPost)
        } else if (platform === 'blog' || platform === 'linkedin') {
          // For blog/linkedin, just mark as posted (manual copy)
          platformPostId = 'manual-copy'
        }

        // Update generated post as posted
        await prisma.generatedPost.update({
          where: { id: postId },
          data: {
            posted: true,
            metadata: {
              ...(generatedPost.metadata as object || {}),
              platform_post_id: platformPostId,
              posted_at: postedAt,
            },
          },
        })

        results.push({
          post_id: postId,
          platform,
          status: 'posted',
          platform_post_id: platformPostId,
          posted_at: postedAt,
        })
      } catch (error) {
        console.error(`Error posting to ${platform}:`, error)

        results.push({
          post_id: postId,
          platform,
          status: 'failed',
          error: error instanceof Error ? error.message : '포스팅 중 오류가 발생했습니다',
        })
      }
    }

    // Calculate summary
    const summary = {
      total: results.length,
      success: results.filter(r => r.status === 'posted').length,
      failed: results.filter(r => r.status === 'failed').length,
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          results,
          summary,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    return handleGenericError(error)
  }
}

/**
 * Post to Instagram
 */
async function postToInstagram(userId: string, post: any): Promise<string> {
  // Get Instagram account
  const snsAccount = await prisma.snsAccount.findUnique({
    where: {
      userId_platform: {
        userId,
        platform: 'instagram',
      },
    },
  })

  if (!snsAccount) {
    throw new Error('Instagram 계정이 연동되지 않았습니다')
  }

  // Check if token is expired
  if (snsAccount.expiresAt && snsAccount.expiresAt < new Date()) {
    throw new Error('Instagram 액세스 토큰이 만료되었습니다. 다시 연동해주세요.')
  }

  // Decrypt access token
  const accessToken = decryptInstagramToken(snsAccount.accessToken)

  // Trim content to Instagram's character limit
  let content = post.content
  if (content.length > CHAR_LIMITS.instagram) {
    content = content.slice(0, CHAR_LIMITS.instagram)
  }

  // Create Instagram post
  const instagramClient = new InstagramClient()

  try {
    const instagramPost = await instagramClient.createPost(
      accessToken,
      content,
      (post.metadata as any)?.image_url
    )

    return instagramPost.id
  } catch (error) {
    if (error instanceof Error && error.message.includes('requires an image')) {
      throw new Error('Instagram API는 이미지가 필요합니다')
    }
    throw error
  }
}

/**
 * Post to Twitter
 */
async function postToTwitter(userId: string, post: any): Promise<string> {
  // Get Twitter connection
  const connection = await prisma.snsConnection.findFirst({
    where: {
      userId,
      platform: 'twitter',
    },
  })

  if (!connection) {
    throw new Error('Twitter 연동이 필요합니다')
  }

  // Check if token is expired
  if (connection.expiresAt && connection.expiresAt < new Date()) {
    throw new Error('Twitter 액세스 토큰이 만료되었습니다')
  }

  // Decrypt access token
  const accessToken = decryptTwitterToken(connection.accessToken)

  // Trim content to Twitter's character limit
  let content = post.content
  if (content.length > CHAR_LIMITS.twitter) {
    content = content.slice(0, CHAR_LIMITS.twitter)
  }

  // Create Twitter client
  const twitterClient = TwitterClient.fromAccessToken(accessToken)

  // Post tweet with retry on rate limit
  const tweetResult = await retryWithBackoff(async () => {
    return await twitterClient.postTweet(content)
  })

  return tweetResult.id
}
