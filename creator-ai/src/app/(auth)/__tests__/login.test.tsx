import { describe, it, expect } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import LoginPage from '../login/page'

describe('Login Page', () => {
  it('should render login form', () => {
    render(<LoginPage />)

    expect(screen.getByLabelText(/이메일/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/비밀번호/i)).toBeInTheDocument()
    const loginButtons = screen.getAllByRole('button', { name: /로그인/i })
    expect(loginButtons.length).toBeGreaterThan(0)
  })

  it('should render Google login button', () => {
    render(<LoginPage />)

    expect(screen.getByRole('button', { name: /Google로 로그인/i })).toBeInTheDocument()
  })

  it('should render signup link', () => {
    render(<LoginPage />)

    const signupLink = screen.getByRole('link', { name: /회원가입/i })
    expect(signupLink).toBeInTheDocument()
    expect(signupLink).toHaveAttribute('href', '/signup')
  })

  it('should have correct page title', () => {
    render(<LoginPage />)

    expect(screen.getByRole('heading', { name: /로그인/i })).toBeInTheDocument()
  })
})
