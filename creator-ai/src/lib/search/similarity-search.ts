import { prisma } from '@/lib/prisma'
import { generateEmbedding } from '@/lib/embeddings/openai-embedding'

export interface SimilaritySearchResult {
  id: string
  profile_id: string
  label: string
  content: string
  similarity: number
  created_at?: Date
}

/**
 * Search for similar brain references using pgvector cosine similarity
 * @param profileId - Profile ID to search within
 * @param query - Search query text
 * @param limit - Number of results to return (default: 3)
 * @returns Array of similar brain references
 */
export async function searchSimilarBrainReferences(
  profileId: string,
  query: string,
  limit: number = 3
): Promise<SimilaritySearchResult[]> {
  try {
    // Generate embedding for the query
    const { embedding } = await generateEmbedding(query)
    const embeddingArray = `[${embedding.join(',')}]`

    // Use pgvector cosine similarity search
    const results: SimilaritySearchResult[] = await prisma.$queryRaw`
      SELECT
        id,
        profile_id,
        label,
        content,
        1 - (embedding <=> ${embeddingArray}::vector) as similarity,
        created_at
      FROM brain_references
      WHERE profile_id = ${profileId}::uuid
        AND embedding IS NOT NULL
      ORDER BY embedding <=> ${embeddingArray}::vector
      LIMIT ${limit}
    `

    return results
  } catch (error) {
    console.error('Brain reference similarity search error:', error)
    return []
  }
}

/**
 * Search for similar hand references using pgvector cosine similarity
 * @param profileId - Profile ID to search within
 * @param query - Search query text
 * @param limit - Number of results to return (default: 3)
 * @returns Array of similar hand references
 */
export async function searchSimilarHandReferences(
  profileId: string,
  query: string,
  limit: number = 3
): Promise<SimilaritySearchResult[]> {
  try {
    // Generate embedding for the query
    const { embedding } = await generateEmbedding(query)
    const embeddingArray = `[${embedding.join(',')}]`

    // Use pgvector cosine similarity search
    const results: SimilaritySearchResult[] = await prisma.$queryRaw`
      SELECT
        id,
        profile_id,
        label,
        content,
        1 - (embedding <=> ${embeddingArray}::vector) as similarity,
        created_at
      FROM hand_references
      WHERE profile_id = ${profileId}::uuid
        AND embedding IS NOT NULL
      ORDER BY embedding <=> ${embeddingArray}::vector
      LIMIT ${limit}
    `

    return results
  } catch (error) {
    console.error('Hand reference similarity search error:', error)
    return []
  }
}
