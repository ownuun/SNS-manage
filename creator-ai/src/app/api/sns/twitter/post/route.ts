import { NextRequest, NextResponse } from 'next/server'
import { TwitterClient, decryptToken, retryWithBackoff } from '@/lib/sns/twitter-client'
import { createClient } from '@supabase/supabase-js'
import { prisma } from '@/lib/prisma'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { success: false, error: '인증이 필요합니다.' },
        { status: 401 }
      )
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey)
    const { data: { user }, error: authError } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''))

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: '인증이 유효하지 않습니다.' },
        { status: 401 }
      )
    }

    // Parse request body
    const body = await request.json()
    const { post_id } = body

    if (!post_id) {
      return NextResponse.json(
        { success: false, error: 'post_id가 필요합니다.' },
        { status: 400 }
      )
    }

    // Get generated post
    const post = await prisma.generatedPost.findUnique({
      where: { id: post_id }
    })

    if (!post) {
      return NextResponse.json(
        { success: false, error: '게시물을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // Verify ownership
    if (post.userId !== user.id) {
      return NextResponse.json(
        { success: false, error: '권한이 없습니다.' },
        { status: 403 }
      )
    }

    // Get Twitter connection
    const connection = await prisma.snsConnection.findFirst({
      where: {
        userId: user.id,
        platform: 'twitter'
      }
    })

    if (!connection) {
      return NextResponse.json(
        { success: false, error: 'Twitter 연동이 필요합니다.' },
        { status: 400 }
      )
    }

    // Check if token is expired
    if (connection.expiresAt && connection.expiresAt < new Date()) {
      return NextResponse.json(
        { success: false, error: 'Access Token이 만료되었습니다.' },
        { status: 401 }
      )
    }

    // Decrypt access token
    const accessToken = decryptToken(connection.accessToken)

    // Create Twitter client
    const twitterClient = TwitterClient.fromAccessToken(accessToken)

    // Post tweet with retry on rate limit
    const tweetResult = await retryWithBackoff(async () => {
      return await twitterClient.postTweet(post.content)
    })

    // Construct tweet URL
    const tweetUrl = `https://twitter.com/${connection.platformUserId}/status/${tweetResult.id}`

    // Update post record
    const updatedPost = await prisma.generatedPost.update({
      where: { id: post_id },
      data: {
        posted: true,
        platformPostId: tweetResult.id,
        postedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        platform_post_id: tweetResult.id,
        tweet_url: tweetUrl,
        posted_at: updatedPost.postedAt?.toISOString()
      }
    })
  } catch (error: any) {
    console.error('Twitter post error:', error)

    // Check for specific error types
    if (error.code === 401 || error.code === 403) {
      return NextResponse.json(
        { success: false, error: '트위터 인증이 만료되었습니다.' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { success: false, error: error.message || '트윗 포스팅 실패' },
      { status: 500 }
    )
  }
}
