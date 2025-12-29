/**
 * GET /api/history
 * Retrieve posting history with filtering and pagination
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { historyQuerySchema } from '@/lib/validations/sns'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'
import { Prisma } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    // Parse and validate query parameters
    const searchParams = request.nextUrl.searchParams
    const queryParams = {
      platform: searchParams.get('platform') || undefined,
      start_date: searchParams.get('start_date') || undefined,
      end_date: searchParams.get('end_date') || undefined,
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '20',
    }

    const validatedQuery = historyQuerySchema.parse(queryParams)

    // Create Supabase client and check authentication
    const supabase = await createRouteHandlerClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return createErrorResponse('UNAUTHORIZED', '인증이 필요합니다', 401)
    }

    // Build where clause with filters
    const where: Prisma.GeneratedPostWhereInput = {
      userId: user.id,
    }

    // Add platform filter if provided
    if (validatedQuery.platform) {
      where.platform = validatedQuery.platform
    }

    // Add date range filter if provided
    if (validatedQuery.start_date || validatedQuery.end_date) {
      where.createdAt = {}
      if (validatedQuery.start_date) {
        where.createdAt.gte = new Date(validatedQuery.start_date)
      }
      if (validatedQuery.end_date) {
        where.createdAt.lte = new Date(validatedQuery.end_date)
      }
    }

    // Calculate pagination
    const page = validatedQuery.page
    const limit = validatedQuery.limit
    const skip = (page - 1) * limit

    // Fetch posts with pagination
    const [posts, total] = await Promise.all([
      prisma.generatedPost.findMany({
        where,
        select: {
          id: true,
          topic: true,
          platform: true,
          posted: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.generatedPost.count({ where }),
    ])

    // Calculate total pages
    const totalPages = Math.ceil(total / limit)

    // Return success response
    return NextResponse.json(
      {
        success: true,
        data: {
          history: posts,
          pagination: {
            page,
            limit,
            total,
            total_pages: totalPages,
          },
        },
      },
      { status: 200 }
    )
  } catch (error) {
    return handleGenericError(error)
  }
}
