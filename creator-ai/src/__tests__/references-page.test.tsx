/**
 * TICKET-011: References Registration UI Tests
 * TDD RED Phase - Tests written before implementation
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { useRouter, useSearchParams } from 'next/navigation'
import ReferencesPage from '@/app/(dashboard)/references/page'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}))

// Mock fetch
global.fetch = jest.fn()

describe('ReferencesPage', () => {
  const mockRouter = {
    push: jest.fn(),
    back: jest.fn(),
  }

  const mockSearchParams = {
    get: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.Mock).mockReturnValue(mockRouter)
    ;(useSearchParams as jest.Mock).mockReturnValue(mockSearchParams)
    ;(global.fetch as jest.Mock).mockClear()
  })

  it('should render page with brain and hand reference sections', async () => {
    mockSearchParams.get.mockReturnValue('profile-1')

    const mockBrainRefs = [
      { id: 'brain-1', label: '핵심 주제', content: '테스트 콘텐츠' },
    ]
    const mockHandRefs = [
      { id: 'hand-1', label: '글쓰기 스타일', content: '테스트 스타일' },
    ]

    ;(global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: mockBrainRefs }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: mockHandRefs }),
      })

    render(<ReferencesPage />)

    await waitFor(() => {
      expect(screen.getByText('뇌 레퍼런스')).toBeInTheDocument()
      expect(screen.getByText('손 레퍼런스')).toBeInTheDocument()
    })
  })

  it('should display brain references in card format', async () => {
    mockSearchParams.get.mockReturnValue('profile-1')

    const mockBrainRefs = [
      { id: 'brain-1', label: '핵심 주제', content: '테스트 콘텐츠' },
      { id: 'brain-2', label: '주요 키워드', content: '테스트 키워드' },
    ]

    ;(global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: mockBrainRefs }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })

    render(<ReferencesPage />)

    await waitFor(() => {
      expect(screen.getByText('핵심 주제')).toBeInTheDocument()
      expect(screen.getByText('주요 키워드')).toBeInTheDocument()
    })
  })

  it('should display hand references in card format', async () => {
    mockSearchParams.get.mockReturnValue('profile-1')

    const mockHandRefs = [
      { id: 'hand-1', label: '글쓰기 스타일', content: '테스트 스타일' },
      { id: 'hand-2', label: '톤앤매너', content: '테스트 톤' },
    ]

    ;(global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: mockHandRefs }),
      })

    render(<ReferencesPage />)

    await waitFor(() => {
      expect(screen.getByText('글쓰기 스타일')).toBeInTheDocument()
      expect(screen.getByText('톤앤매너')).toBeInTheDocument()
    })
  })

  it('should render new reference form with label and content inputs', async () => {
    mockSearchParams.get.mockReturnValue('profile-1')

    ;(global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })

    render(<ReferencesPage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/레이블/)).toBeInTheDocument()
      expect(screen.getByPlaceholderText(/내용/)).toBeInTheDocument()
      expect(screen.getByText('뇌에 추가')).toBeInTheDocument()
      expect(screen.getByText('손에 추가')).toBeInTheDocument()
    })
  })

  it('should call brain API when "뇌에 추가" button is clicked', async () => {
    mockSearchParams.get.mockReturnValue('profile-1')

    ;(global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { id: 'new-brain', label: '새 레이블', content: '새 콘텐츠' },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })

    render(<ReferencesPage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/레이블/)).toBeInTheDocument()
    })

    const labelInput = screen.getByPlaceholderText(/레이블/)
    const contentInput = screen.getByPlaceholderText(/내용/)
    const brainButton = screen.getByText('뇌에 추가')

    fireEvent.change(labelInput, { target: { value: '새 레이블' } })
    fireEvent.change(contentInput, { target: { value: '새 콘텐츠입니다. 이것은 10자 이상의 내용입니다.' } })
    fireEvent.click(brainButton)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/references/brain',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({
            profile_id: 'profile-1',
            label: '새 레이블',
            content: '새 콘텐츠입니다. 이것은 10자 이상의 내용입니다.',
          }),
        })
      )
    })
  })

  it('should call hand API when "손에 추가" button is clicked', async () => {
    mockSearchParams.get.mockReturnValue('profile-1')

    ;(global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { id: 'new-hand', label: '새 스타일', content: '새 톤' },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      })

    render(<ReferencesPage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/레이블/)).toBeInTheDocument()
    })

    const labelInput = screen.getByPlaceholderText(/레이블/)
    const contentInput = screen.getByPlaceholderText(/내용/)
    const handButton = screen.getByText('손에 추가')

    fireEvent.change(labelInput, { target: { value: '새 스타일' } })
    fireEvent.change(contentInput, { target: { value: '새 톤입니다. 이것은 10자 이상의 내용입니다.' } })
    fireEvent.click(handButton)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/references/hand',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({
            profile_id: 'profile-1',
            label: '새 스타일',
            content: '새 톤입니다. 이것은 10자 이상의 내용입니다.',
          }),
        })
      )
    })
  })
})
