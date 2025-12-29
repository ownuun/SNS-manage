/**
 * TICKET-022: SNS Connection Page UI Tests
 * TDD RED Phase - Tests written before implementation
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import SnsConnectionPage from '@/app/(dashboard)/settings/sns/page'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

// Mock fetch
global.fetch = jest.fn()

describe('SnsConnectionPage', () => {
  const mockRouter = {
    push: jest.fn(),
    back: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.Mock).mockReturnValue(mockRouter)
    ;(global.fetch as jest.Mock).mockClear()
  })

  it('should render SNS connection page with title', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { accounts: [] }
      }),
    })

    render(<SnsConnectionPage />)

    await waitFor(() => {
      expect(screen.getByText('SNS 계정 연동')).toBeInTheDocument()
      expect(screen.getByText(/연동하면 원클릭으로 포스팅할 수 있습니다/i)).toBeInTheDocument()
    })
  })

  it('should display platform list (Instagram, Twitter, Blog)', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { accounts: [] }
      }),
    })

    render(<SnsConnectionPage />)

    await waitFor(() => {
      expect(screen.getByText('인스타그램')).toBeInTheDocument()
      expect(screen.getByText('트위터 / X')).toBeInTheDocument()
      expect(screen.getByText('블로그')).toBeInTheDocument()
    })
  })

  it('should show "연동하기" button for unconnected platforms', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          accounts: []
        }
      }),
    })

    render(<SnsConnectionPage />)

    await waitFor(() => {
      const connectButtons = screen.getAllByRole('button', { name: /연동하기/i })
      expect(connectButtons.length).toBeGreaterThan(0)
    })
  })

  it('should show account info and "연동 해제" button for connected Instagram account', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          accounts: [
            {
              platform: 'instagram',
              account_id: '@test_account',
              access_token: 'token123',
              expires_at: '2025-12-31T23:59:59Z',
            }
          ]
        }
      }),
    })

    render(<SnsConnectionPage />)

    await waitFor(() => {
      expect(screen.getByText('@test_account')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /연동 해제/i })).toBeInTheDocument()
    })
  })

  it('should call Instagram OAuth connect API when "연동하기" button is clicked', async () => {
    const mockAuthUrl = 'https://api.instagram.com/oauth/authorize?client_id=123'

    ;(global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { accounts: [] }
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { authorization_url: mockAuthUrl }
        }),
      })

    // Mock window.location.href
    delete (window as any).location
    window.location = { href: '' } as any

    render(<SnsConnectionPage />)

    await waitFor(() => {
      expect(screen.getByText('인스타그램')).toBeInTheDocument()
    })

    // Find Instagram card and click connect button
    const instagramCard = screen.getByText('인스타그램').closest('.card, [class*="card"]')
    expect(instagramCard).toBeInTheDocument()

    const connectButton = instagramCard?.querySelector('button') || screen.getAllByRole('button', { name: /연동하기/i })[0]
    fireEvent.click(connectButton)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/sns/instagram/connect',
        expect.objectContaining({
          method: 'POST',
        })
      )
    })
  })

  it('should call disconnect API when "연동 해제" button is clicked', async () => {
    ;(global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            accounts: [
              {
                platform: 'twitter',
                account_id: '@twitter_handle',
                access_token: 'token456',
                expires_at: '2025-12-31T23:59:59Z',
              }
            ]
          }
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: '연동이 해제되었습니다.'
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { accounts: [] }
        }),
      })

    render(<SnsConnectionPage />)

    await waitFor(() => {
      expect(screen.getByText('@twitter_handle')).toBeInTheDocument()
    })

    const disconnectButton = screen.getByRole('button', { name: /연동 해제/i })
    fireEvent.click(disconnectButton)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/sns/accounts/twitter',
        expect.objectContaining({
          method: 'DELETE',
        })
      )
    })
  })
})
