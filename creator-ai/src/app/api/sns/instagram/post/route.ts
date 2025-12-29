/**
 * POST /api/sns/instagram/post
 * Post content to Instagram
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'
import { InstagramClient, decryptToken } from '@/lib/sns/instagram-client'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Validation schema
const postSchema = z.object({
  post_id: z.string().uuid('Valid post ID is required'),
  image_url: z.string().url().optional(),
})

// Instagram character limit
const INSTAGRAM_CHAR_LIMIT = 2200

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

    // Get the generated post
    const generatedPost = await prisma.generatedPost.findUnique({
      where: {
        id: validatedData.post_id,
      },
    })

    if (!generatedPost) {
      return createErrorResponse('INVALID_INPUT', '존재하지 않는 포스트입니다', 400)
    }

    // Verify ownership
    if (generatedPost.userId !== user.id) {
      return createErrorResponse('UNAUTHORIZED', '해당 포스트에 접근할 수 없습니다', 401)
    }

    // Get Instagram account
    const snsAccount = await prisma.snsAccount.findUnique({
      where: {
        userId_platform: {
          userId: user.id,
          platform: 'instagram',
        },
      },
    })

    if (!snsAccount) {
      return createErrorResponse(
        'INVALID_INPUT',
        'Instagram 계정이 연동되지 않았습니다',
        400
      )
    }

    // Check if token is expired
    if (snsAccount.expiresAt && snsAccount.expiresAt < new Date()) {
      return createErrorResponse(
        'AUTH_ERROR',
        'Instagram 액세스 토큰이 만료되었습니다. 다시 연동해주세요.',
        401
      )
    }

    // Decrypt access token
    const accessToken = decryptToken(snsAccount.accessToken)

    // Trim content to Instagram's character limit
    let content = generatedPost.content
    if (content.length > INSTAGRAM_CHAR_LIMIT) {
      content = content.slice(0, INSTAGRAM_CHAR_LIMIT)
    }

    // Create Instagram post
    const instagramClient = new InstagramClient()

    let instagramPost
    try {
      instagramPost = await instagramClient.createPost(
        accessToken,
        content,
        validatedData.image_url
      )
    } catch (error) {
      console.error('Instagram API error:', error)

      // Handle specific Instagram API errors
      if (error instanceof Error) {
        if (error.message.includes('requires an image')) {
          return createErrorResponse(
            'INVALID_INPUT',
            'Instagram API는 이미지가 필요합니다',
            400
          )
        }
      }

      return createErrorResponse(
        'INTERNAL_ERROR',
        'Instagram 포스팅 중 오류가 발생했습니다',
        500
      )
    }

    // Update generated post as posted
    await prisma.generatedPost.update({
      where: {
        id: validatedData.post_id,
      },
      data: {
        posted: true,
        metadata: {
          platform_post_id: instagramPost.id,
          permalink: instagramPost.permalink,
        },
      },
    })

    // Return success response
    return NextResponse.json(
      {
        success: true,
        data: {
          platform_post_id: instagramPost.id,
          posted_at: new Date().toISOString(),
        },
      },
      { status: 200 }
    )
  } catch (error) {
    return handleGenericError(error)
  }
}
