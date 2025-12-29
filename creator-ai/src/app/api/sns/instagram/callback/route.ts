/**
 * GET /api/sns/instagram/callback
 * Handle Instagram OAuth callback and exchange code for access token
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'
import { InstagramClient, encryptToken } from '@/lib/sns/instagram-client'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Validation schema
const callbackSchema = z.object({
  code: z.string().min(1, 'Authorization code is required'),
})

export async function GET(request: NextRequest) {
  try {
    // Get code from query parameters
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get('code')

    // Validate code parameter
    const validatedData = callbackSchema.parse({ code })

    // Verify user is authenticated
    const supabase = await createRouteHandlerClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      // Redirect to home with error
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      return NextResponse.redirect(`${baseUrl}/?error=auth_required`)
    }

    // Exchange code for access token
    const instagramClient = new InstagramClient()
    const tokenData = await instagramClient.exchangeCodeForToken(validatedData.code)

    // Encrypt access token before storing
    const encryptedToken = encryptToken(tokenData.access_token)

    // Calculate expiration date
    const expiresAt = tokenData.expires_in
      ? new Date(Date.now() + tokenData.expires_in * 1000)
      : null

    // Store or update SNS account in database
    await prisma.snsAccount.upsert({
      where: {
        userId_platform: {
          userId: user.id,
          platform: 'instagram',
        },
      },
      update: {
        accountId: tokenData.user_id,
        accessToken: encryptedToken,
        expiresAt,
        updatedAt: new Date(),
      },
      create: {
        userId: user.id,
        platform: 'instagram',
        accountId: tokenData.user_id,
        accessToken: encryptedToken,
        expiresAt,
      },
    })

    // Redirect to settings page on success
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    return NextResponse.redirect(`${baseUrl}/settings/sns`)
  } catch (error) {
    // If validation error, redirect with error
    if (error && typeof error === 'object' && 'issues' in error) {
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      return NextResponse.redirect(`${baseUrl}/?error=invalid_code`)
    }

    // Otherwise redirect with generic error
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    return NextResponse.redirect(`${baseUrl}/?error=callback_failed`)
  }
}
