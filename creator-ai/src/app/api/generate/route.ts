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

const generateRequestSchema = z.object({
  profile_id: z.string().uuid(),
  topic: z.string().min(1),
  platforms: z.array(z.string()).min(1),
  language: z.enum(['ko', 'en', 'both']).default('ko')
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
    const validatedData = generateRequestSchema.parse(body)

    // 3. Verify profile ownership
    const profile = await prisma.profile.findUnique({
      where: {
        id: validatedData.profile_id
      }
    })

    if (!profile || profile.userId !== user.id) {
      return NextResponse.json(
        { success: false, error: '프로필을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 4. Search similar references using pgvector
    const brainReferences = await searchSimilarBrainReferences(
      validatedData.profile_id,
      validatedData.topic,
      3
    )

    const handReferences = await searchSimilarHandReferences(
      validatedData.profile_id,
      validatedData.topic,
      3
    )

    // 5. Generate content for each platform
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })

    const generatedPosts = []

    for (const platform of validatedData.platforms) {
      // Generate prompt using LangChain template
      const prompt = generatePromptTemplate({
        platform,
        topic: validatedData.topic,
        language: validatedData.language,
        brainReferences,
        handReferences
      })

      // Call OpenAI GPT-4
      const completion = await openai.chat.completions.create({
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

      const generatedContent = completion.choices[0].message.content || ''

      // Extract metadata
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

      // 6. Save to generated_posts table
      const savedPost = await prisma.generatedPost.create({
        data: {
          userId: user.id,
          profileId: validatedData.profile_id,
          topic: validatedData.topic,
          platform,
          content: generatedContent,
          metadata,
          posted: false
        }
      })

      generatedPosts.push({
        id: savedPost.id,
        platform: savedPost.platform,
        language: validatedData.language,
        content: savedPost.content,
        metadata: savedPost.metadata,
        created_at: savedPost.createdAt
      })
    }

    // 7. Return generated posts
    return NextResponse.json({
      success: true,
      data: {
        generated_posts: generatedPosts
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }

    console.error('AI generation error:', error)
    return NextResponse.json(
      { success: false, error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
