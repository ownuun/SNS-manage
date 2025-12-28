import { describe, it, expect } from '@jest/globals'

describe('Project Setup', () => {
  it('should have correct TypeScript configuration', () => {
    const tsconfig = require('../../tsconfig.json')
    expect(tsconfig.compilerOptions.strict).toBe(true)
  })

  it('should have Next.js dependencies installed', () => {
    const packageJson = require('../../package.json')
    expect(packageJson.dependencies.next).toBeDefined()
    expect(packageJson.dependencies.react).toBeDefined()
  })

  it('should have TypeScript in devDependencies', () => {
    const packageJson = require('../../package.json')
    expect(packageJson.devDependencies.typescript).toBeDefined()
  })

  it('should have correct package.json scripts', () => {
    const packageJson = require('../../package.json')
    expect(packageJson.scripts.dev).toBe('next dev')
    expect(packageJson.scripts.build).toBe('next build')
    expect(packageJson.scripts.lint).toBe('next lint')
    expect(packageJson.scripts['type-check']).toBe('tsc --noEmit')
  })

  it('should have path alias configured in tsconfig', () => {
    const tsconfig = require('../../tsconfig.json')
    expect(tsconfig.compilerOptions.paths).toBeDefined()
    expect(tsconfig.compilerOptions.paths['@/*']).toEqual(['./src/*'])
  })
})
