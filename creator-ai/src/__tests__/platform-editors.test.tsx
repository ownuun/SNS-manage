/**
 * TICKET-018: Platform-specific Editor Tests
 * TDD RED Phase - Tests written before implementation
 */

import { render, screen, fireEvent } from '@testing-library/react'
import { InstagramEditor } from '@/components/editors/InstagramEditor'
import { TwitterEditor } from '@/components/editors/TwitterEditor'
import { BlogEditor } from '@/components/editors/BlogEditor'
import { PlatformEditor } from '@/components/editors/PlatformEditor'

describe('InstagramEditor', () => {
  it('should render textarea for Instagram content', () => {
    const mockOnChange = jest.fn()
    render(<InstagramEditor value="" onChange={mockOnChange} />)

    const textarea = screen.getByRole('textbox')
    expect(textarea).toBeInTheDocument()
  })

  it('should highlight hashtags in the content', () => {
    const mockOnChange = jest.fn()
    const contentWithHashtags = '오늘의 카페 #카페 #일상 #힐링타임'

    render(<InstagramEditor value={contentWithHashtags} onChange={mockOnChange} />)

    // Check if hashtags are present in the content
    expect(screen.getByDisplayValue(contentWithHashtags)).toBeInTheDocument()
  })

  it('should call onChange when content is updated', () => {
    const mockOnChange = jest.fn()
    render(<InstagramEditor value="" onChange={mockOnChange} />)

    const textarea = screen.getByRole('textbox')
    fireEvent.change(textarea, { target: { value: '새로운 내용 #테스트' } })

    expect(mockOnChange).toHaveBeenCalledWith('새로운 내용 #테스트')
  })
})

describe('TwitterEditor', () => {
  it('should render textarea with character counter', () => {
    const mockOnChange = jest.fn()
    render(<TwitterEditor value="" onChange={mockOnChange} />)

    const textarea = screen.getByRole('textbox')
    expect(textarea).toBeInTheDocument()

    // Check for character counter
    expect(screen.getByText(/0 \/ 280/)).toBeInTheDocument()
  })

  it('should update character count when typing', () => {
    const mockOnChange = jest.fn()
    const content = '트윗 내용 테스트'

    render(<TwitterEditor value={content} onChange={mockOnChange} />)

    // Character count should show length of content
    expect(screen.getByText(`${content.length} / 280`)).toBeInTheDocument()
  })

  it('should show warning when exceeding 280 characters', () => {
    const mockOnChange = jest.fn()
    const longContent = 'a'.repeat(300)

    render(<TwitterEditor value={longContent} onChange={mockOnChange} />)

    // Check if counter shows over limit
    expect(screen.getByText('300 / 280')).toBeInTheDocument()
    // Counter should have warning style (we'll check for text presence)
    const counter = screen.getByText('300 / 280')
    expect(counter).toHaveClass('text-red-500')
  })

  it('should call onChange when content is updated', () => {
    const mockOnChange = jest.fn()
    render(<TwitterEditor value="" onChange={mockOnChange} />)

    const textarea = screen.getByRole('textbox')
    fireEvent.change(textarea, { target: { value: '새로운 트윗' } })

    expect(mockOnChange).toHaveBeenCalledWith('새로운 트윗')
  })
})

describe('BlogEditor', () => {
  it('should render separate title and content fields', () => {
    const mockOnChange = jest.fn()
    render(<BlogEditor title="" content="" onChange={mockOnChange} />)

    // Check for title input
    const titleInput = screen.getByPlaceholderText(/제목/i)
    expect(titleInput).toBeInTheDocument()

    // Check for content textarea
    const contentTextarea = screen.getByPlaceholderText(/내용/i)
    expect(contentTextarea).toBeInTheDocument()
  })

  it('should call onChange with both title and content', () => {
    const mockOnChange = jest.fn()
    const { rerender } = render(<BlogEditor title="" content="" onChange={mockOnChange} />)

    const titleInput = screen.getByPlaceholderText(/제목/i)
    const contentTextarea = screen.getByPlaceholderText(/내용/i)

    // Change title first
    fireEvent.change(titleInput, { target: { value: '블로그 제목' } })
    expect(mockOnChange).toHaveBeenCalledWith({
      title: '블로그 제목',
      content: '',
    })

    // Rerender with updated title to simulate state update
    rerender(<BlogEditor title="블로그 제목" content="" onChange={mockOnChange} />)

    // Now change content
    fireEvent.change(contentTextarea, { target: { value: '블로그 내용' } })
    expect(mockOnChange).toHaveBeenCalledWith({
      title: '블로그 제목',
      content: '블로그 내용',
    })
  })

  it('should display provided title and content values', () => {
    const mockOnChange = jest.fn()
    render(
      <BlogEditor
        title="기존 제목"
        content="기존 내용"
        onChange={mockOnChange}
      />
    )

    const titleInput = screen.getByPlaceholderText(/제목/i) as HTMLInputElement
    const contentTextarea = screen.getByPlaceholderText(/내용/i) as HTMLTextAreaElement

    expect(titleInput.value).toBe('기존 제목')
    expect(contentTextarea.value).toBe('기존 내용')
  })
})

describe('PlatformEditor', () => {
  it('should render InstagramEditor for instagram platform', () => {
    const mockOnChange = jest.fn()
    render(
      <PlatformEditor
        platform="instagram"
        value=""
        onChange={mockOnChange}
      />
    )

    const textarea = screen.getByRole('textbox')
    expect(textarea).toBeInTheDocument()
  })

  it('should render TwitterEditor for twitter platform', () => {
    const mockOnChange = jest.fn()
    render(
      <PlatformEditor
        platform="twitter"
        value=""
        onChange={mockOnChange}
      />
    )

    const textarea = screen.getByRole('textbox')
    expect(textarea).toBeInTheDocument()
    expect(screen.getByText(/0 \/ 280/)).toBeInTheDocument()
  })

  it('should render BlogEditor for blog platform', () => {
    const mockOnChange = jest.fn()
    render(
      <PlatformEditor
        platform="blog"
        value={{ title: '', content: '' }}
        onChange={mockOnChange}
      />
    )

    expect(screen.getByPlaceholderText(/제목/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/내용/i)).toBeInTheDocument()
  })
})
