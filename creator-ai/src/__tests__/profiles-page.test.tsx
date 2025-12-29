/**
 * TICKET-007: Profile List UI Tests
 * TDD RED Phase - Tests written before implementation
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import ProfilesPage from '@/app/(dashboard)/profiles/page'
import CreateProfilePage from '@/app/(dashboard)/profiles/create/page'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

// Mock fetch
global.fetch = jest.fn()

describe('ProfilesPage', () => {
  const mockRouter = {
    push: jest.fn(),
    back: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.Mock).mockReturnValue(mockRouter)
    ;(global.fetch as jest.Mock).mockClear()
  })

  it('should render loading state initially', () => {
    ;(global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // Never resolves
    )

    render(<ProfilesPage />)
    expect(screen.getByText('로딩 중...')).toBeInTheDocument()
  })

  it('should display profiles after loading', async () => {
    const mockProfiles = [
      {
        id: 'profile-1',
        name: '일상 계정',
        description: '친근하고 밝은 톤',
        brain_count: 5,
        hand_count: 3,
      },
      {
        id: 'profile-2',
        name: '비즈니스 계정',
        description: null,
        brain_count: 10,
        hand_count: 7,
      },
    ]

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { profiles: mockProfiles },
      }),
    })

    render(<ProfilesPage />)

    await waitFor(() => {
      expect(screen.getByText('일상 계정')).toBeInTheDocument()
      expect(screen.getByText('비즈니스 계정')).toBeInTheDocument()
    })

    expect(screen.getByText(/뇌 레퍼런스 5개/)).toBeInTheDocument()
    expect(screen.getByText(/손 레퍼런스 3개/)).toBeInTheDocument()
  })

  it('should navigate to write page when profile card is clicked', async () => {
    const mockProfiles = [
      {
        id: 'profile-1',
        name: '일상 계정',
        description: '친근하고 밝은 톤',
        brain_count: 5,
        hand_count: 3,
      },
    ]

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { profiles: mockProfiles },
      }),
    })

    render(<ProfilesPage />)

    await waitFor(() => {
      expect(screen.getByText('일상 계정')).toBeInTheDocument()
    })

    const profileCard = screen.getByText('일상 계정').closest('div')
    if (profileCard) {
      fireEvent.click(profileCard)
    }

    expect(mockRouter.push).toHaveBeenCalledWith('/write?profile=profile-1')
  })

  it('should navigate to create page when "새 프로필 만들기" button is clicked', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { profiles: [] },
      }),
    })

    render(<ProfilesPage />)

    await waitFor(() => {
      expect(screen.getByText('+ 새 프로필 만들기')).toBeInTheDocument()
    })

    const createButton = screen.getByText('+ 새 프로필 만들기')
    fireEvent.click(createButton)

    expect(mockRouter.push).toHaveBeenCalledWith('/profiles/create')
  })

  it('should display error message when API fails', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: false,
        error: '프로필을 불러올 수 없습니다.',
      }),
    })

    render(<ProfilesPage />)

    await waitFor(() => {
      expect(screen.getByText('프로필을 불러올 수 없습니다.')).toBeInTheDocument()
    })
  })
})

describe('CreateProfilePage', () => {
  const mockRouter = {
    push: jest.fn(),
    back: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.Mock).mockReturnValue(mockRouter)
    ;(global.fetch as jest.Mock).mockClear()
  })

  it('should render create profile form', () => {
    render(<CreateProfilePage />)

    expect(screen.getByText('새 프로필 만들기')).toBeInTheDocument()
    expect(screen.getByLabelText(/프로필 이름/)).toBeInTheDocument()
    expect(screen.getByLabelText(/설명/)).toBeInTheDocument()
    expect(screen.getByText('취소')).toBeInTheDocument()
    expect(screen.getByText('생성')).toBeInTheDocument()
  })

  it('should submit form and navigate to profiles page on success', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { profile: { id: 'new-profile', name: '테스트 프로필' } },
      }),
    })

    render(<CreateProfilePage />)

    const nameInput = screen.getByLabelText(/프로필 이름/)
    const descriptionInput = screen.getByLabelText(/설명/)
    const submitButton = screen.getByText('생성')

    fireEvent.change(nameInput, { target: { value: '테스트 프로필' } })
    fireEvent.change(descriptionInput, { target: { value: '테스트 설명' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/profiles',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({
            name: '테스트 프로필',
            description: '테스트 설명',
          }),
        })
      )
    })

    await waitFor(() => {
      expect(mockRouter.push).toHaveBeenCalledWith('/profiles')
    })
  })

  it('should display error message when API fails', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: false,
        error: '프로필 이름은 필수입니다.',
      }),
    })

    render(<CreateProfilePage />)

    const nameInput = screen.getByLabelText(/프로필 이름/)
    const submitButton = screen.getByText('생성')

    fireEvent.change(nameInput, { target: { value: '   ' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('프로필 이름은 필수입니다.')).toBeInTheDocument()
    })
  })

  it('should navigate back when cancel button is clicked', () => {
    render(<CreateProfilePage />)

    const cancelButton = screen.getByText('취소')
    fireEvent.click(cancelButton)

    expect(mockRouter.back).toHaveBeenCalled()
  })
})
