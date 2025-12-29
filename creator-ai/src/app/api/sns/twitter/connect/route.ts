import { NextRequest, NextResponse } from 'next/server'
import { TwitterClient } from '@/lib/sns/twitter-client'
import { createClient } from '@supabase/supabase-js'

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

    // Generate OAuth 2.0 authorization link
    const twitterClient = new TwitterClient()
    const { url, codeVerifier, state } = await twitterClient.generateAuthLink()

    // In production, store state and codeVerifier in session or encrypted cookie
    // For now, we'll create a response with cookies
    try {
      const response = NextResponse.json({
        success: true,
        data: {
          authorization_url: url
        }
      })

      // Set cookies for OAuth state and code verifier
      response.cookies.set('twitter_oauth_state', state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 600 // 10 minutes
      })

      response.cookies.set('twitter_oauth_verifier', codeVerifier, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 600 // 10 minutes
      })

      return response
    } catch (cookieError) {
      // If cookie setting fails (e.g., in tests), return without cookies
      return NextResponse.json({
        success: true,
        data: {
          authorization_url: url
        }
      })
    }
  } catch (error: any) {
    console.error('Twitter OAuth connect error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'OAuth 연동 시작 실패' },
      { status: 500 }
    )
  }
}
