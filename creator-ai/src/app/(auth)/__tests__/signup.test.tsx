import { describe, it, expect } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import SignupPage from '../signup/page'

describe('Signup Page', () => {
  it('should render signup form', () => {
    render(<SignupPage />)

    expect(screen.getByLabelText(/이메일/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^비밀번호$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/비밀번호 확인/i)).toBeInTheDocument()
    const signupButtons = screen.getAllByRole('button', { name: /회원가입/i })
    expect(signupButtons.length).toBeGreaterThan(0)
  })

  it('should render Google signup button', () => {
    render(<SignupPage />)

    expect(screen.getByRole('button', { name: /Google로 회원가입/i })).toBeInTheDocument()
  })

  it('should render login link', () => {
    render(<SignupPage />)

    const loginLink = screen.getByRole('link', { name: /로그인/i })
    expect(loginLink).toBeInTheDocument()
    expect(loginLink).toHaveAttribute('href', '/login')
  })

  it('should have correct page title', () => {
    render(<SignupPage />)

    expect(screen.getByRole('heading', { name: /회원가입/i })).toBeInTheDocument()
  })
})
