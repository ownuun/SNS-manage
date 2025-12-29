/**
 * TICKET-016: Generate Page UI Tests
 * TDD RED Phase - Tests written before implementation
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import GeneratePage from '@/app/(dashboard)/generate/page'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

// Mock fetch
global.fetch = jest.fn()

describe('GeneratePage', () => {
  const mockRouter = {
    push: jest.fn(),
    back: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.Mock).mockReturnValue(mockRouter)
    ;(global.fetch as jest.Mock).mockClear()
  })

  it('should render page with all required form fields', async () => {
    const mockProfiles = [
      { id: 'profile-1', name: '테스트 프로필', brain_count: 2, hand_count: 1 },
    ]

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: { profiles: mockProfiles } }),
    })

    render(<GeneratePage />)

    await waitFor(() => {
      expect(screen.getByText('프로필 선택')).toBeInTheDocument()
      expect(screen.getByText('글감 입력')).toBeInTheDocument()
      expect(screen.getByText('언어 선택')).toBeInTheDocument()
      expect(screen.getByText('플랫폼 선택')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /생성하기/i })).toBeInTheDocument()
    })
  })

  it('should display profile dropdown with loaded profiles', async () => {
    const mockProfiles = [
      { id: 'profile-1', name: '테스트 프로필 1', brain_count: 2, hand_count: 1 },
      { id: 'profile-2', name: '테스트 프로필 2', brain_count: 3, hand_count: 2 },
    ]

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: { profiles: mockProfiles } }),
    })

    render(<GeneratePage />)

    await waitFor(() => {
      expect(screen.getByText('테스트 프로필 1')).toBeInTheDocument()
    })
  })

  it('should allow topic input in textarea', async () => {
    const mockProfiles = [
      { id: 'profile-1', name: '테스트 프로필', brain_count: 2, hand_count: 1 },
    ]

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: { profiles: mockProfiles } }),
    })

    render(<GeneratePage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/글감/i)).toBeInTheDocument()
    })

    const topicInput = screen.getByPlaceholderText(/글감/i)
    fireEvent.change(topicInput, { target: { value: '오늘의 날씨' } })

    expect(topicInput).toHaveValue('오늘의 날씨')
  })

  it('should allow language selection via radio buttons', async () => {
    const mockProfiles = [
      { id: 'profile-1', name: '테스트 프로필', brain_count: 2, hand_count: 1 },
    ]

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: { profiles: mockProfiles } }),
    })

    render(<GeneratePage />)

    await waitFor(() => {
      expect(screen.getByLabelText(/한글/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/영어/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/둘 다/i)).toBeInTheDocument()
    })

    const koreanRadio = screen.getByLabelText(/한글/i)
    fireEvent.click(koreanRadio)

    expect(koreanRadio).toBeChecked()
  })

  it('should allow multiple platform selection via checkboxes', async () => {
    const mockProfiles = [
      { id: 'profile-1', name: '테스트 프로필', brain_count: 2, hand_count: 1 },
    ]

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: { profiles: mockProfiles } }),
    })

    render(<GeneratePage />)

    await waitFor(() => {
      expect(screen.getByLabelText(/인스타그램/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/트위터/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/블로그/i)).toBeInTheDocument()
    })

    const instagramCheckbox = screen.getByLabelText(/인스타그램/i)
    const twitterCheckbox = screen.getByLabelText(/트위터/i)

    fireEvent.click(instagramCheckbox)
    fireEvent.click(twitterCheckbox)

    expect(instagramCheckbox).toBeChecked()
    expect(twitterCheckbox).toBeChecked()
  })

  it('should call generate API when "생성하기" button is clicked with valid data', async () => {
    const mockProfiles = [
      { id: 'profile-1', name: '테스트 프로필', brain_count: 2, hand_count: 1 },
    ]

    const mockGeneratedPosts = [
      {
        id: 'post-1',
        platform: 'instagram',
        content: '생성된 인스타그램 포스트',
        metadata: { hashtags: ['#test'], char_count: 100 },
      },
    ]

    ;(global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: { profiles: mockProfiles } }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: { generated_posts: mockGeneratedPosts } }),
      })

    render(<GeneratePage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/글감/i)).toBeInTheDocument()
    })

    // Select profile
    const profileSelect = screen.getByRole('combobox')
    fireEvent.change(profileSelect, { target: { value: 'profile-1' } })

    // Input topic
    const topicInput = screen.getByPlaceholderText(/글감/i)
    fireEvent.change(topicInput, { target: { value: '오늘의 날씨' } })

    // Select language
    const koreanRadio = screen.getByLabelText(/한글/i)
    fireEvent.click(koreanRadio)

    // Select platform
    const instagramCheckbox = screen.getByLabelText(/인스타그램/i)
    fireEvent.click(instagramCheckbox)

    // Click generate button
    const generateButton = screen.getByRole('button', { name: /생성하기/i })
    fireEvent.click(generateButton)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/generate',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({
            profile_id: 'profile-1',
            topic: '오늘의 날씨',
            platforms: ['instagram'],
            language: 'ko',
          }),
        })
      )
    })
  })

  it('should show error when profile is not selected', async () => {
    const mockProfiles = [
      { id: 'profile-1', name: '테스트 프로필', brain_count: 2, hand_count: 1 },
    ]

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: { profiles: mockProfiles } }),
    })

    render(<GeneratePage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/글감/i)).toBeInTheDocument()
    })

    // Input topic without selecting profile
    const topicInput = screen.getByPlaceholderText(/글감/i)
    fireEvent.change(topicInput, { target: { value: '오늘의 날씨' } })

    // Select platform
    const instagramCheckbox = screen.getByLabelText(/인스타그램/i)
    fireEvent.click(instagramCheckbox)

    // Click generate button
    const generateButton = screen.getByRole('button', { name: /생성하기/i })
    fireEvent.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('프로필을 선택해주세요.')).toBeInTheDocument()
    })
  })

  it('should show error when topic is empty', async () => {
    const mockProfiles = [
      { id: 'profile-1', name: '테스트 프로필', brain_count: 2, hand_count: 1 },
    ]

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: { profiles: mockProfiles } }),
    })

    render(<GeneratePage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/글감/i)).toBeInTheDocument()
    })

    // Select profile
    const profileSelect = screen.getByRole('combobox')
    fireEvent.change(profileSelect, { target: { value: 'profile-1' } })

    // Select platform without entering topic
    const instagramCheckbox = screen.getByLabelText(/인스타그램/i)
    fireEvent.click(instagramCheckbox)

    // Click generate button
    const generateButton = screen.getByRole('button', { name: /생성하기/i })
    fireEvent.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('글감을 입력해주세요.')).toBeInTheDocument()
    })
  })
})
