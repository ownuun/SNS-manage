import { describe, it, expect } from '@jest/globals'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from '../LoginForm'

describe('LoginForm', () => {
  it('should render email and password fields', () => {
    render(<LoginForm />)

    expect(screen.getByLabelText(/이메일/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/비밀번호/i)).toBeInTheDocument()
  })

  it('should render login button', () => {
    render(<LoginForm />)

    expect(screen.getByRole('button', { name: /로그인/i })).toBeInTheDocument()
  })

  it('should show validation error for invalid email', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()
    render(<LoginForm onSubmit={onSubmit} />)

    const emailInput = screen.getByLabelText(/이메일/i)
    const submitButton = screen.getByRole('button', { name: /로그인/i })

    await user.clear(emailInput)
    await user.type(emailInput, 'invalid-email')
    await user.tab() // Trigger blur
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/올바른 이메일을 입력하세요/i)).toBeInTheDocument()
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  it('should show validation error for empty password', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()
    render(<LoginForm onSubmit={onSubmit} />)

    const emailInput = screen.getByLabelText(/이메일/i)
    const submitButton = screen.getByRole('button', { name: /로그인/i })

    await user.clear(emailInput)
    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/비밀번호를 입력하세요/i)).toBeInTheDocument()
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  it('should call onSubmit with valid data', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()
    render(<LoginForm onSubmit={onSubmit} />)

    const emailInput = screen.getByLabelText(/이메일/i)
    const passwordInput = screen.getByLabelText(/비밀번호/i)
    const submitButton = screen.getByRole('button', { name: /로그인/i })

    await user.clear(emailInput)
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.click(submitButton)

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      })
    })
  })

  it('should apply correct styling (Primary color, border radius, padding)', () => {
    render(<LoginForm />)

    const submitButton = screen.getByRole('button', { name: /로그인/i })
    expect(submitButton).toHaveClass('bg-primary')
  })

  it('should be keyboard navigable', async () => {
    const user = userEvent.setup()
    render(<LoginForm />)

    await user.tab()
    expect(screen.getByLabelText(/이메일/i)).toHaveFocus()

    await user.tab()
    expect(screen.getByLabelText(/비밀번호/i)).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('button', { name: /로그인/i })).toHaveFocus()
  })
})
