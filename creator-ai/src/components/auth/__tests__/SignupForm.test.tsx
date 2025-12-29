import { describe, it, expect } from '@jest/globals'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SignupForm } from '../SignupForm'

describe('SignupForm', () => {
  it('should render all required fields', () => {
    render(<SignupForm />)

    expect(screen.getByLabelText(/이메일/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^비밀번호$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/비밀번호 확인/i)).toBeInTheDocument()
  })

  it('should render signup button', () => {
    render(<SignupForm />)

    expect(screen.getByRole('button', { name: /회원가입/i })).toBeInTheDocument()
  })

  it('should validate email format', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()
    render(<SignupForm onSubmit={onSubmit} />)

    const emailInput = screen.getByLabelText(/이메일/i)
    const submitButton = screen.getByRole('button', { name: /회원가입/i })

    await user.clear(emailInput)
    await user.type(emailInput, 'invalid-email')
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/올바른 이메일을 입력하세요/i)).toBeInTheDocument()
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  it('should validate password minimum length (8 characters)', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()
    render(<SignupForm onSubmit={onSubmit} />)

    const emailInput = screen.getByLabelText(/이메일/i)
    const passwordInput = screen.getByLabelText(/^비밀번호$/i)
    const submitButton = screen.getByRole('button', { name: /회원가입/i })

    await user.clear(emailInput)
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'short')
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/비밀번호는 최소 8자 이상이어야 합니다/i)).toBeInTheDocument()
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  it('should validate password contains letters', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()
    render(<SignupForm onSubmit={onSubmit} />)

    const emailInput = screen.getByLabelText(/이메일/i)
    const passwordInput = screen.getByLabelText(/^비밀번호$/i)
    const submitButton = screen.getByRole('button', { name: /회원가입/i })

    await user.clear(emailInput)
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, '12345678')
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/영문을 포함해야 합니다/i)).toBeInTheDocument()
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  it('should validate password contains numbers', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()
    render(<SignupForm onSubmit={onSubmit} />)

    const emailInput = screen.getByLabelText(/이메일/i)
    const passwordInput = screen.getByLabelText(/^비밀번호$/i)
    const submitButton = screen.getByRole('button', { name: /회원가입/i })

    await user.clear(emailInput)
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'abcdefgh')
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/숫자를 포함해야 합니다/i)).toBeInTheDocument()
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  it('should validate password confirmation matches', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()
    render(<SignupForm onSubmit={onSubmit} />)

    const emailInput = screen.getByLabelText(/이메일/i)
    const passwordInput = screen.getByLabelText(/^비밀번호$/i)
    const confirmPasswordInput = screen.getByLabelText(/비밀번호 확인/i)
    const submitButton = screen.getByRole('button', { name: /회원가입/i })

    await user.clear(emailInput)
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.type(confirmPasswordInput, 'password456')
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/비밀번호가 일치하지 않습니다/i)).toBeInTheDocument()
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  it('should call onSubmit with valid data', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()
    render(<SignupForm onSubmit={onSubmit} />)

    const emailInput = screen.getByLabelText(/이메일/i)
    const passwordInput = screen.getByLabelText(/^비밀번호$/i)
    const confirmPasswordInput = screen.getByLabelText(/비밀번호 확인/i)
    const submitButton = screen.getByRole('button', { name: /회원가입/i })

    await user.clear(emailInput)
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'password123')
    await user.type(confirmPasswordInput, 'password123')
    await user.click(submitButton)

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      })
    })
  })
})
