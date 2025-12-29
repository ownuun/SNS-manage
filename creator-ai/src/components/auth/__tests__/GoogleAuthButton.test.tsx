import { describe, it, expect } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GoogleAuthButton } from '../GoogleAuthButton'

describe('GoogleAuthButton', () => {
  it('should render with Google icon and text', () => {
    render(<GoogleAuthButton />)

    expect(screen.getByRole('button', { name: /Google로 로그인/i })).toBeInTheDocument()
  })

  it('should call onClick when clicked', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    render(<GoogleAuthButton onClick={onClick} />)

    const button = screen.getByRole('button', { name: /Google로 로그인/i })
    await user.click(button)

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('should apply secondary button styling', () => {
    render(<GoogleAuthButton />)

    const button = screen.getByRole('button', { name: /Google로 로그인/i })
    expect(button).toHaveClass('variant-outline')
  })

  it('should be keyboard accessible', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    render(<GoogleAuthButton onClick={onClick} />)

    await user.tab()
    const button = screen.getByRole('button', { name: /Google로 로그인/i })
    expect(button).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalled()
  })

  it('should support custom text', () => {
    render(<GoogleAuthButton>Google로 회원가입</GoogleAuthButton>)

    expect(screen.getByRole('button', { name: /Google로 회원가입/i })).toBeInTheDocument()
  })
})
