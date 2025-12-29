import { TwitterApi } from 'twitter-api-v2'
import * as crypto from 'crypto'

// Environment variables for Twitter OAuth 2.0
const TWITTER_CLIENT_ID = process.env.TWITTER_CLIENT_ID || ''
const TWITTER_CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET || ''
const TWITTER_CALLBACK_URL = process.env.TWITTER_CALLBACK_URL || 'http://localhost:3000/api/sns/twitter/callback'

// Simple encryption/decryption for access tokens
// In production, use a proper encryption library like @aws-crypto/client-node
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default-encryption-key-32-chars!'

export function encryptToken(token: string): string {
  const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY.slice(0, 32), ENCRYPTION_KEY.slice(0, 16))
  let encrypted = cipher.update(token, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  return encrypted
}

export function decryptToken(encrypted: string): string {
  const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY.slice(0, 32), ENCRYPTION_KEY.slice(0, 16))
  let decrypted = decipher.update(encrypted, 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  return decrypted
}

export interface TwitterOAuthLink {
  url: string
  codeVerifier: string
  state: string
}

export interface TwitterAuthResult {
  client: TwitterApi
  accessToken: string
  refreshToken?: string
  expiresIn?: number
}

export class TwitterClient {
  private client: TwitterApi

  constructor(bearerToken?: string) {
    if (bearerToken) {
      this.client = new TwitterApi(bearerToken)
    } else {
      this.client = new TwitterApi({
        clientId: TWITTER_CLIENT_ID,
        clientSecret: TWITTER_CLIENT_SECRET
      })
    }
  }

  /**
   * Generate OAuth 2.0 authorization link with PKCE
   */
  async generateAuthLink(): Promise<TwitterOAuthLink> {
    const { url, codeVerifier, state } = this.client.generateOAuth2AuthLink(TWITTER_CALLBACK_URL, {
      scope: ['tweet.read', 'tweet.write', 'users.read', 'offline.access']
    })

    return { url, codeVerifier, state }
  }

  /**
   * Complete OAuth 2.0 flow and get access token
   */
  async loginWithOAuth2(code: string, codeVerifier: string): Promise<TwitterAuthResult> {
    const result = await this.client.loginWithOAuth2({
      code,
      codeVerifier,
      redirectUri: TWITTER_CALLBACK_URL
    })

    return {
      client: result.client,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresIn
    }
  }

  /**
   * Get current user info
   */
  async getCurrentUser(): Promise<{ id: string; username: string }> {
    const result = await this.client.v2.me()
    return result.data
  }

  /**
   * Post a tweet
   */
  async postTweet(text: string): Promise<{ id: string; text: string }> {
    // Trim to 280 characters if needed
    const trimmedText = text.length > 280 ? text.substring(0, 280) : text

    const result = await this.client.v2.tweet({ text: trimmedText })
    return result.data
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken: string): Promise<TwitterAuthResult> {
    const result = await this.client.refreshOAuth2Token(refreshToken)

    return {
      client: result.client,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresIn
    }
  }

  /**
   * Create client from access token
   */
  static fromAccessToken(accessToken: string): TwitterClient {
    const client = new TwitterClient()
    client.client = new TwitterApi(accessToken)
    return client
  }
}

/**
 * Retry helper for rate limit errors
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 2,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: any

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (error: any) {
      lastError = error

      // Check if it's a rate limit error
      if (error.code === 429 || error.rateLimit) {
        const delay = baseDelay * Math.pow(2, i)
        await new Promise((resolve) => setTimeout(resolve, delay))
        continue
      }

      // For non-rate-limit errors, throw immediately
      throw error
    }
  }

  throw lastError
}
