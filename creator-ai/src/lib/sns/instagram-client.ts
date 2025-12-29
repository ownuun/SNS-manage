/**
 * Instagram Graph API Client
 * Handles OAuth flow and posting to Instagram
 */

import * as crypto from 'crypto'

const INSTAGRAM_API_BASE = 'https://api.instagram.com'
const GRAPH_API_BASE = 'https://graph.instagram.com'

// Encryption settings for storing access tokens
const ENCRYPTION_ALGORITHM = 'aes-256-cbc'
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex').slice(0, 32)
const IV_LENGTH = 16

/**
 * Encrypt access token using AES-256-CBC
 */
export function encryptToken(token: string): string {
  const iv = crypto.randomBytes(IV_LENGTH)
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv)
  let encrypted = cipher.update(token, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  return iv.toString('hex') + ':' + encrypted
}

/**
 * Decrypt access token
 */
export function decryptToken(encryptedToken: string): string {
  const parts = encryptedToken.split(':')
  const iv = Buffer.from(parts[0], 'hex')
  const encryptedText = parts[1]
  const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv)
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  return decrypted
}

export interface InstagramTokenResponse {
  access_token: string
  user_id: string
  expires_in?: number
}

export interface InstagramPostResponse {
  id: string
  permalink?: string
}

export class InstagramClient {
  private clientId: string
  private clientSecret: string
  private redirectUri: string

  constructor() {
    this.clientId = process.env.INSTAGRAM_CLIENT_ID || 'test-client-id'
    this.clientSecret = process.env.INSTAGRAM_CLIENT_SECRET || 'test-client-secret'
    this.redirectUri = process.env.INSTAGRAM_REDIRECT_URI || 'http://localhost:3000/api/sns/instagram/callback'
  }

  /**
   * Generate OAuth authorization URL
   */
  getAuthorizationUrl(): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: 'user_profile,user_media',
      response_type: 'code',
    })

    return `${INSTAGRAM_API_BASE}/oauth/authorize?${params.toString()}`
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code: string): Promise<InstagramTokenResponse> {
    // In production, this would make a real API call
    // For testing/development, we return mock data
    if (process.env.NODE_ENV === 'test' || !process.env.INSTAGRAM_CLIENT_ID) {
      return {
        access_token: 'mock_instagram_access_token',
        user_id: 'mock_instagram_user_id',
        expires_in: 5184000, // 60 days
      }
    }

    const params = new URLSearchParams({
      client_id: this.clientId,
      client_secret: this.clientSecret,
      grant_type: 'authorization_code',
      redirect_uri: this.redirectUri,
      code,
    })

    const response = await fetch(`${INSTAGRAM_API_BASE}/oauth/access_token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Instagram OAuth error: ${error.error_message || 'Unknown error'}`)
    }

    const data = await response.json()

    // Exchange short-lived token for long-lived token
    const longLivedResponse = await fetch(
      `${GRAPH_API_BASE}/access_token?grant_type=ig_exchange_token&client_secret=${this.clientSecret}&access_token=${data.access_token}`
    )

    if (!longLivedResponse.ok) {
      // If long-lived token exchange fails, return short-lived token
      return {
        access_token: data.access_token,
        user_id: data.user_id,
        expires_in: 3600, // 1 hour for short-lived
      }
    }

    const longLivedData = await longLivedResponse.json()

    return {
      access_token: longLivedData.access_token,
      user_id: data.user_id,
      expires_in: longLivedData.expires_in,
    }
  }

  /**
   * Create Instagram post
   * @param accessToken - Decrypted access token
   * @param caption - Post caption (max 2200 characters)
   * @param imageUrl - Optional image URL
   */
  async createPost(
    accessToken: string,
    caption: string,
    imageUrl?: string
  ): Promise<InstagramPostResponse> {
    // In production, this would make a real API call
    // For testing/development, we return mock data
    if (process.env.NODE_ENV === 'test' || !process.env.INSTAGRAM_CLIENT_ID) {
      return {
        id: 'mock_instagram_post_id',
        permalink: 'https://www.instagram.com/p/mock_instagram_post_id/',
      }
    }

    // Trim caption to Instagram's limit
    const trimmedCaption = caption.length > 2200 ? caption.slice(0, 2200) : caption

    // Instagram requires at least an image or video for posts
    // Text-only posts are not supported via API
    if (!imageUrl) {
      throw new Error('Instagram API requires an image or video URL for posts')
    }

    // Step 1: Create media container
    const containerParams = new URLSearchParams({
      image_url: imageUrl,
      caption: trimmedCaption,
      access_token: accessToken,
    })

    const containerResponse = await fetch(
      `${GRAPH_API_BASE}/me/media?${containerParams.toString()}`,
      {
        method: 'POST',
      }
    )

    if (!containerResponse.ok) {
      const error = await containerResponse.json()
      throw new Error(`Instagram media container error: ${error.error?.message || 'Unknown error'}`)
    }

    const containerData = await containerResponse.json()
    const creationId = containerData.id

    // Step 2: Publish media container
    const publishParams = new URLSearchParams({
      creation_id: creationId,
      access_token: accessToken,
    })

    const publishResponse = await fetch(
      `${GRAPH_API_BASE}/me/media_publish?${publishParams.toString()}`,
      {
        method: 'POST',
      }
    )

    if (!publishResponse.ok) {
      const error = await publishResponse.json()
      throw new Error(`Instagram publish error: ${error.error?.message || 'Unknown error'}`)
    }

    const publishData = await publishResponse.json()

    // Get permalink
    const mediaResponse = await fetch(
      `${GRAPH_API_BASE}/${publishData.id}?fields=id,permalink&access_token=${accessToken}`
    )

    if (mediaResponse.ok) {
      const mediaData = await mediaResponse.json()
      return {
        id: publishData.id,
        permalink: mediaData.permalink,
      }
    }

    return {
      id: publishData.id,
    }
  }
}
