/**
 * TICKET-017: Results Page UI Tests
 * TDD RED Phase - Tests written before implementation
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { useRouter, useSearchParams } from 'next/navigation'
import ResultsPage from '@/app/(dashboard)/results/page'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}))

// Mock fetch
global.fetch = jest.fn()

describe('ResultsPage', () => {
  const mockRouter = {
    push: jest.fn(),
    back: jest.fn(),
  }

  const mockGeneratedPosts = [
    {
      id: 'post-1',
      platform: 'instagram',
      content: '오늘은 정말 좋은 날씨입니다! #날씨 #좋은날',
      metadata: {
        hashtags: ['#날씨', '#좋은날'],
        char_count: 30,
        tone: 'friendly'
      }
    },
    {
      id: 'post-2',
      platform: 'twitter',
      content: '트위터용 짧은 글입니다. #트위터',
      metadata: {
        hashtags: ['#트위터'],
        char_count: 20,
        tone: 'casual'
      }
    }
  ]

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.Mock).mockReturnValue(mockRouter)
    ;(global.fetch as jest.Mock).mockClear()
  })

  it('should render generated post cards', async () => {
    // Mock searchParams to return generated posts data
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'data') {
          return JSON.stringify(mockGeneratedPosts)
        }
        return null
      })
    })

    render(<ResultsPage />)

    await waitFor(() => {
      expect(screen.getByText('오늘은 정말 좋은 날씨입니다! #날씨 #좋은날')).toBeInTheDocument()
      expect(screen.getByText('트위터용 짧은 글입니다. #트위터')).toBeInTheDocument()
    })

    // Check platform labels
    expect(screen.getByText('Instagram')).toBeInTheDocument()
    expect(screen.getByText('Twitter')).toBeInTheDocument()
  })

  it('should call regenerate API when regenerate button is clicked', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'data') {
          return JSON.stringify([mockGeneratedPosts[0]])
        }
        return null
      })
    })

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          id: 'post-1',
          platform: 'instagram',
          content: '재생성된 새로운 글입니다! #새글',
          created_at: new Date().toISOString()
        }
      })
    })

    render(<ResultsPage />)

    await waitFor(() => {
      expect(screen.getByText('오늘은 정말 좋은 날씨입니다! #날씨 #좋은날')).toBeInTheDocument()
    })

    // Click regenerate button
    const regenerateButton = screen.getByRole('button', { name: /재생성/i })
    fireEvent.click(regenerateButton)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/regenerate',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({ post_id: 'post-1' })
        })
      )
    })

    // Verify content is updated
    await waitFor(() => {
      expect(screen.getByText('재생성된 새로운 글입니다! #새글')).toBeInTheDocument()
    })
  })

  it('should call post API when posting button is clicked', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'data') {
          return JSON.stringify([mockGeneratedPosts[0]])
        }
        return null
      })
    })

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          platform_post_id: 'ig_12345',
          posted_at: new Date().toISOString()
        }
      })
    })

    render(<ResultsPage />)

    await waitFor(() => {
      expect(screen.getByText('오늘은 정말 좋은 날씨입니다! #날씨 #좋은날')).toBeInTheDocument()
    })

    // Click posting button
    const postButton = screen.getByRole('button', { name: /포스팅/i })
    fireEvent.click(postButton)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/sns/instagram/post',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({ post_id: 'post-1' })
        })
      )
    })

    // Verify success message or posted status
    await waitFor(() => {
      // Check for the green success message specifically
      const successMessage = screen.getByText(/포스팅 완료/i, {
        selector: 'p.text-sm.text-green-600'
      })
      expect(successMessage).toBeInTheDocument()
    })
  })

  it('should show error message when regenerate fails', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'data') {
          return JSON.stringify([mockGeneratedPosts[0]])
        }
        return null
      })
    })

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        success: false,
        error: '재생성 실패'
      })
    })

    render(<ResultsPage />)

    await waitFor(() => {
      expect(screen.getByText('오늘은 정말 좋은 날씨입니다! #날씨 #좋은날')).toBeInTheDocument()
    })

    // Click regenerate button
    const regenerateButton = screen.getByRole('button', { name: /재생성/i })
    fireEvent.click(regenerateButton)

    // Verify error message is shown
    await waitFor(() => {
      expect(screen.getByText('재생성 실패')).toBeInTheDocument()
    })
  })

  it('should show loading state during regeneration', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'data') {
          return JSON.stringify([mockGeneratedPosts[0]])
        }
        return null
      })
    })

    // Mock a delayed response
    ;(global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(resolve => setTimeout(() => resolve({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            id: 'post-1',
            platform: 'instagram',
            content: '재생성된 글',
            created_at: new Date().toISOString()
          }
        })
      }), 100))
    )

    render(<ResultsPage />)

    await waitFor(() => {
      expect(screen.getByText('오늘은 정말 좋은 날씨입니다! #날씨 #좋은날')).toBeInTheDocument()
    })

    // Click regenerate button
    const regenerateButton = screen.getByRole('button', { name: /재생성/i })
    fireEvent.click(regenerateButton)

    // Verify loading state
    await waitFor(() => {
      expect(screen.getByText(/재생성 중/i)).toBeInTheDocument()
    })

    // Wait for completion
    await waitFor(() => {
      expect(screen.getByText('재생성된 글')).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('should show empty state when no posts are generated', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn(() => null)
    })

    render(<ResultsPage />)

    await waitFor(() => {
      expect(screen.getByText('생성된 포스트가 없습니다.')).toBeInTheDocument()
    })
  })

  it('should show error message when posting fails', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'data') {
          return JSON.stringify([mockGeneratedPosts[0]])
        }
        return null
      })
    })

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        success: false,
        error: '포스팅 실패'
      })
    })

    render(<ResultsPage />)

    await waitFor(() => {
      expect(screen.getByText('오늘은 정말 좋은 날씨입니다! #날씨 #좋은날')).toBeInTheDocument()
    })

    // Click posting button
    const postButton = screen.getByRole('button', { name: /포스팅/i })
    fireEvent.click(postButton)

    // Verify error message is shown
    await waitFor(() => {
      expect(screen.getByText('포스팅 실패')).toBeInTheDocument()
    })
  })
})
