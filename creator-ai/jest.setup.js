import '@testing-library/jest-dom'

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

global.Headers = MockHeaders
global.Response = MockResponse
global.Request = class MockRequest {
  constructor(url, init) {
    this.url = url
    this.method = init?.method || 'GET'
    this.headers = new MockHeaders(init?.headers)
    this.body = init?.body
  }
}
