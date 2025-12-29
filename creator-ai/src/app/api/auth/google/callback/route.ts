/**
 * GET /api/auth/google/callback
 * Handle Google OAuth callback and exchange code for session
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { oauthCallbackSchema } from '@/lib/validations/auth'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'

export async function GET(request: NextRequest) {
  try {
    // Get code from query parameters
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get('code')

    // Validate code parameter
    const validatedData = oauthCallbackSchema.parse({ code })

    // Create Supabase client
    const supabase = await createRouteHandlerClient()

    // Exchange code for session
    const { data, error } = await supabase.auth.exchangeCodeForSession(validatedData.code)

    if (error) {
      // Redirect to home with error
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      return NextResponse.redirect(`${baseUrl}/?error=auth_failed`)
    }

    if (!data.user || !data.session) {
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      return NextResponse.redirect(`${baseUrl}/?error=auth_failed`)
    }

    // Redirect to home on success
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    return NextResponse.redirect(`${baseUrl}/`)
  } catch (error) {
    // If validation error, return JSON error
    if (error && typeof error === 'object' && 'issues' in error) {
      return handleGenericError(error)
    }

    // Otherwise redirect with error
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    return NextResponse.redirect(`${baseUrl}/?error=auth_failed`)
  }
}
