/**
 * TICKET-022: SNS Connection Page UI
 * Manage SNS account connections (Instagram, Twitter, Blog)
 */

'use client'

import { useState, useEffect } from 'react'

interface SnsAccount {
  platform: string
  account_id: string
  access_token: string
  expires_at: string
}

interface Platform {
  id: string
  name: string
  description: string
  connectApi?: string
  supportsConnection: boolean
}

const PLATFORMS: Platform[] = [
  {
    id: 'instagram',
    name: '인스타그램',
    description: '연결 안 됨',
    connectApi: '/api/sns/instagram/connect',
    supportsConnection: true,
  },
  {
    id: 'twitter',
    name: '트위터 / X',
    description: '연결 안 됨',
    connectApi: '/api/sns/twitter/connect',
    supportsConnection: true,
  },
  {
    id: 'blog',
    name: '블로그',
    description: '연동 불가 (수동 복사)',
    supportsConnection: false,
  },
]

interface PlatformCardProps {
  platform: Platform
  account: SnsAccount | undefined
  onConnect: (platform: Platform) => void
  onDisconnect: (platformId: string) => void
}

function PlatformCard({ platform, account, onConnect, onDisconnect }: PlatformCardProps) {
  const isConnected = !!account

  return (
    <div className="card bg-white p-4 rounded-lg shadow">
      <div className="flex justify-between items-center">
        <div>
          <div className="font-semibold text-gray-900">
            {platform.name}
          </div>
          <div className="text-sm text-gray-600">
            {isConnected ? account.account_id : platform.description}
          </div>
        </div>

        {platform.supportsConnection ? (
          isConnected ? (
            <button
              onClick={() => onDisconnect(platform.id)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
            >
              연동 해제
            </button>
          ) : (
            <button
              onClick={() => onConnect(platform)}
              className="px-4 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
            >
              연동하기
            </button>
          )
        ) : (
          <button
            disabled
            className="px-4 py-2 bg-gray-200 text-gray-500 rounded text-sm opacity-50 cursor-not-allowed"
          >
            해당 없음
          </button>
        )}
      </div>
    </div>
  )
}

export default function SnsConnectionPage() {
  const [accounts, setAccounts] = useState<SnsAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAccounts()
  }, [])

  const fetchAccounts = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/sns/accounts')
      const data = await response.json()

      if (data.success) {
        setAccounts(data.data.accounts || [])
      } else {
        setError(data.error || 'Failed to fetch accounts')
      }
    } catch (err) {
      setError('Failed to fetch accounts')
    } finally {
      setLoading(false)
    }
  }

  const handleConnect = async (platform: Platform) => {
    if (!platform.connectApi || !platform.supportsConnection) return

    try {
      const response = await fetch(platform.connectApi, {
        method: 'POST',
      })

      const data = await response.json()

      if (data.success && data.data.authorization_url) {
        // Redirect to OAuth authorization URL
        window.location.href = data.data.authorization_url
      } else {
        setError(data.error || 'Failed to start OAuth flow')
      }
    } catch (err) {
      setError('Failed to connect to ' + platform.name)
    }
  }

  const handleDisconnect = async (platformId: string) => {
    try {
      const response = await fetch(`/api/sns/accounts/${platformId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        // Refresh account list
        await fetchAccounts()
      } else {
        setError(data.error || 'Failed to disconnect')
      }
    } catch (err) {
      setError('Failed to disconnect')
    }
  }

  const getAccountForPlatform = (platformId: string): SnsAccount | undefined => {
    return accounts.find((account) => account.platform === platformId)
  }

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">SNS 계정 연동</h1>
          <p className="text-gray-600">연동하면 원클릭으로 포스팅할 수 있습니다</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="space-y-3">
          {PLATFORMS.map((platform) => (
            <PlatformCard
              key={platform.id}
              platform={platform}
              account={getAccountForPlatform(platform.id)}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
