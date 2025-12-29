import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import OpenAI from 'openai'
import {
  searchSimilarBrainReferences,
  searchSimilarHandReferences
} from '@/lib/search/similarity-search'
import {
  generatePromptTemplate,
  extractHashtags,
  calculateCharCount,
  detectTone
} from '@/lib/langchain/prompt-templates'

const regenerateRequestSchema = z.object({
  post_id: z.string().uuid()
})

export async function POST(request: NextRequest) {
  try {
    // 1. JWT Authentication
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { success: false, error: '인증이 필요합니다.' },
        { status: 401 }
      )
    }

    const token = authHeader.replace('Bearer ', '')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: '인증이 필요합니다.' },
        { status: 401 }
      )
    }

    // 2. Parse and validate request
    const body = await request.json()
    const validatedData = regenerateRequestSchema.parse(body)

    // 3. Find existing post
    const existingPost = await prisma.generatedPost.findUnique({
      where: {
        id: validatedData.post_id
      }
    })

    if (!existingPost) {
      return NextResponse.json(
        { success: false, error: '게시물을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 4. Verify ownership
    if (existingPost.userId !== user.id) {
      return NextResponse.json(
        { success: false, error: '해당 게시물에 대한 권한이 없습니다.' },
        { status: 403 }
      )
    }

    // 5. Extract information from existing post
    const { profileId, topic, platform } = existingPost

    // 6. Search similar references using pgvector
    const brainReferences = await searchSimilarBrainReferences(
      profileId!,
      topic,
      3
    )

    const handReferences = await searchSimilarHandReferences(
      profileId!,
      topic,
      3
    )

    // 7. Generate new content using OpenAI with retry logic
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })

    // Generate prompt using LangChain template
    const prompt = generatePromptTemplate({
      platform,
      topic,
      language: 'ko',
      brainReferences,
      handReferences
    })

    let completion
    let retryCount = 0
    const maxRetries = 1

    while (retryCount <= maxRetries) {
      try {
        completion = await openai.chat.completions.create({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: '당신은 전문적인 SNS 콘텐츠 작성자입니다.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 1000
        })
        break // Success, exit retry loop
      } catch (error) {
        retryCount++
        if (retryCount > maxRetries) {
          throw error // Re-throw if max retries exceeded
        }
        // Wait a bit before retry
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
    }

    if (!completion) {
      throw new Error('Failed to generate content')
    }

    const generatedContent = completion.choices[0].message.content || ''

    // 8. Extract metadata
    const hashtags = extractHashtags(generatedContent)
    const charCount = calculateCharCount(generatedContent)
    const tone = detectTone(handReferences)

    const metadata: Record<string, any> = {
      hashtags,
      char_count: charCount,
      tone,
      model: completion.model,
      usage: completion.usage ? {
        prompt_tokens: completion.usage.prompt_tokens,
        completion_tokens: completion.usage.completion_tokens,
        total_tokens: completion.usage.total_tokens
      } : null
    }

    // 9. Update existing post
    const updatedPost = await prisma.generatedPost.update({
      where: {
        id: validatedData.post_id
      },
      data: {
        content: generatedContent,
        metadata
      }
    })

    // 10. Return regenerated post
    return NextResponse.json({
      success: true,
      data: {
        id: updatedPost.id,
        platform: updatedPost.platform,
        content: updatedPost.content,
        created_at: updatedPost.createdAt
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }

    console.error('AI regeneration error:', error)
    return NextResponse.json(
      { success: false, error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
