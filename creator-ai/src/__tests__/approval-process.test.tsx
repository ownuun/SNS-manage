/**
 * TICKET-019: Approval Process UI Tests
 * TDD RED Phase - Tests written before implementation
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { useRouter, useSearchParams } from 'next/navigation'
import ApprovalPage from '@/app/(dashboard)/approval/page'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}))

// Mock fetch
global.fetch = jest.fn()

describe('ApprovalPage', () => {
  const mockRouter = {
    push: jest.fn(),
    back: jest.fn(),
  }

  const mockPostsData = [
    {
      id: 'post-1',
      platform: 'instagram',
      content: '인스타그램 테스트 포스트입니다. #테스트 #인스타',
      metadata: {
        hashtags: ['#테스트', '#인스타'],
        char_count: 25,
      }
    },
    {
      id: 'post-2',
      platform: 'twitter',
      content: '트위터 테스트 포스트입니다. #트위터',
      metadata: {
        hashtags: ['#트위터'],
        char_count: 20,
      }
    },
    {
      id: 'post-3',
      platform: 'blog',
      content: '블로그 테스트 포스트입니다.',
      metadata: {
        char_count: 15,
      }
    }
  ]

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.Mock).mockReturnValue(mockRouter)
    ;(global.fetch as jest.Mock).mockClear()
  })

  it('should render approval page with selected posts list', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'posts') {
          return JSON.stringify(mockPostsData)
        }
        return null
      })
    })

    render(<ApprovalPage />)

    await waitFor(() => {
      expect(screen.getByText('최종 승인')).toBeInTheDocument()
      expect(screen.getByText('인스타그램 테스트 포스트입니다. #테스트 #인스타')).toBeInTheDocument()
      expect(screen.getByText('트위터 테스트 포스트입니다. #트위터')).toBeInTheDocument()
      expect(screen.getByText('블로그 테스트 포스트입니다.')).toBeInTheDocument()
    })
  })

  it('should show platform-specific checklist', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'posts') {
          return JSON.stringify(mockPostsData)
        }
        return null
      })
    })

    render(<ApprovalPage />)

    await waitFor(() => {
      // Check for checkboxes for each platform
      const checkboxes = screen.getAllByRole('checkbox')
      expect(checkboxes).toHaveLength(3)
    })

    // Verify platform labels are shown
    expect(screen.getByText('Instagram')).toBeInTheDocument()
    expect(screen.getByText('Twitter')).toBeInTheDocument()
    expect(screen.getByText('Blog')).toBeInTheDocument()
  })

  it('should enable "확인 및 포스팅" button only when all checkboxes are checked', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'posts') {
          return JSON.stringify(mockPostsData)
        }
        return null
      })
    })

    render(<ApprovalPage />)

    await waitFor(() => {
      expect(screen.getByText('최종 승인')).toBeInTheDocument()
    })

    const confirmButton = screen.getByRole('button', { name: /확인 및 포스팅/i })
    expect(confirmButton).toBeDisabled()

    // Check all checkboxes
    const checkboxes = screen.getAllByRole('checkbox')
    checkboxes.forEach(checkbox => {
      fireEvent.click(checkbox)
    })

    await waitFor(() => {
      expect(confirmButton).toBeEnabled()
    })
  })

  it('should disable "확인 및 포스팅" button when only some checkboxes are checked', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'posts') {
          return JSON.stringify(mockPostsData)
        }
        return null
      })
    })

    render(<ApprovalPage />)

    await waitFor(() => {
      expect(screen.getByText('최종 승인')).toBeInTheDocument()
    })

    const confirmButton = screen.getByRole('button', { name: /확인 및 포스팅/i })

    // Check only first checkbox
    const checkboxes = screen.getAllByRole('checkbox')
    fireEvent.click(checkboxes[0])

    await waitFor(() => {
      expect(confirmButton).toBeDisabled()
    })
  })

  it('should display warning message about posting being irreversible', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'posts') {
          return JSON.stringify(mockPostsData)
        }
        return null
      })
    })

    render(<ApprovalPage />)

    await waitFor(() => {
      expect(screen.getByText(/포스팅 후에는 취소할 수 없습니다/i)).toBeInTheDocument()
    })
  })

  it('should call post API when "확인 및 포스팅" button is clicked', async () => {
    ;(useSearchParams as jest.Mock).mockReturnValue({
      get: jest.fn((key) => {
        if (key === 'posts') {
          return JSON.stringify(mockPostsData)
        }
        return null
      })
    })

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          posted_count: 3,
          posted_at: new Date().toISOString()
        }
      })
    })

    render(<ApprovalPage />)

    await waitFor(() => {
      expect(screen.getByText('최종 승인')).toBeInTheDocument()
    })

    // Check all checkboxes
    const checkboxes = screen.getAllByRole('checkbox')
    checkboxes.forEach(checkbox => {
      fireEvent.click(checkbox)
    })

    // Click confirm button
    const confirmButton = screen.getByRole('button', { name: /확인 및 포스팅/i })
    await waitFor(() => {
      expect(confirmButton).toBeEnabled()
    })

    fireEvent.click(confirmButton)

    // Wait for alert dialog to appear and click the confirmation button
    await waitFor(() => {
      expect(screen.getByText('포스팅을 진행하시겠습니까?')).toBeInTheDocument()
    })

    const dialogConfirmButton = screen.getByRole('button', { name: '확인' })
    fireEvent.click(dialogConfirmButton)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/sns/post',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({
            posts: mockPostsData.map(p => ({ id: p.id, platform: p.platform }))
          })
        })
      )
    })
  })
})
