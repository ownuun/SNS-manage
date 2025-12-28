import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Creator AI',
  description: 'AI-powered multi-platform content creation tool',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
