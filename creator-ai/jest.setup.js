import '@testing-library/jest-dom'
import { TextEncoder, TextDecoder } from 'util'

// Polyfill for LangChain
if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = TextEncoder
}
if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = TextDecoder
}

// Polyfill Web APIs for Next.js API routes testing
class MockHeaders {
  constructor(init) {
    this.headers = new Map()
    if (init) {
      Object.entries(init).forEach(([key, value]) => {
        this.headers.set(key.toLowerCase(), value)
      })
    }
  }
  get(name) {
    return this.headers.get(name.toLowerCase()) || null
  }
  set(name, value) {
    this.headers.set(name.toLowerCase(), value)
  }
  has(name) {
    return this.headers.has(name.toLowerCase())
  }
  delete(name) {
    this.headers.delete(name.toLowerCase())
  }
}

class MockResponse {
  constructor(body, init) {
    this.body = body
    this.status = init?.status || 200
    this.statusText = init?.statusText || ''
    this.headers = new MockHeaders(init?.headers)
    this._json = null
  }

  static json(data, init) {
    const response = new MockResponse(JSON.stringify(data), init)
    response._json = data
    return response
  }

  static redirect(url, status = 307) {
    const response = new MockResponse(null, {
      status,
      headers: { Location: url }
    })
    return response
  }

  async json() {
    if (this._json) return this._json
    return JSON.parse(this.body)
  }

  async text() {
    return this.body
  }
}

// Only set if not already defined or if writable
if (!global.Headers) {
  global.Headers = MockHeaders
}

// For Response, check if it exists and is configurable
try {
  if (!global.Response || Object.getOwnPropertyDescriptor(global, 'Response')?.configurable) {
    Object.defineProperty(global, 'Response', {
      value: MockResponse,
      writable: true,
      configurable: true
    })
  }
} catch (e) {
  // Response already exists and is not configurable, skip
  console.log('Using existing Response implementation')
}

// For Request, also check configurability
try {
  if (!global.Request || Object.getOwnPropertyDescriptor(global, 'Request')?.configurable) {
    Object.defineProperty(global, 'Request', {
      value: class MockRequest {
        constructor(url, init) {
          this.url = url
          this.method = init?.method || 'GET'
          this.headers = new MockHeaders(init?.headers)
          this._body = init?.body
        }

        async json() {
          if (typeof this._body === 'string') {
            return JSON.parse(this._body)
          }
          return this._body
        }

        async text() {
          if (typeof this._body === 'string') {
            return this._body
          }
          return JSON.stringify(this._body)
        }

        async arrayBuffer() {
          const text = await this.text()
          const buf = Buffer.from(text, 'utf8')
          return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)
        }

        async blob() {
          return new Blob([await this.text()])
        }
      },
      writable: true,
      configurable: true
    })
  }
} catch (e) {
  // Request already exists and is not configurable, skip
  console.log('Using existing Request implementation')
}
