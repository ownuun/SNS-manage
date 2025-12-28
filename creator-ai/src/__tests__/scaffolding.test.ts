/**
 * TICKET-001: Next.js Project Scaffolding Test
 *
 * This test verifies that all required scaffolding elements are in place:
 * - Project structure (folders)
 * - Configuration files
 * - Dependencies
 * - Utility functions
 */

import { describe, test, expect } from '@jest/globals'
import fs from 'fs'
import path from 'path'

const PROJECT_ROOT = path.resolve(__dirname, '../..')

describe('TICKET-001: Next.js Project Scaffolding', () => {
  describe('Project Structure', () => {
    test('should have all required directories', () => {
      const requiredDirs = [
        'src/app',
        'src/app/api',
        'src/app/(auth)',
        'src/app/(dashboard)',
        'src/components',
        'src/components/ui',
        'src/components/common',
        'src/lib',
        'src/types',
        'src/hooks',
        'src/utils',
      ]

      requiredDirs.forEach(dir => {
        const fullPath = path.join(PROJECT_ROOT, dir)
        expect(fs.existsSync(fullPath)).toBe(true)
      })
    })
  })

  describe('Configuration Files', () => {
    test('should have package.json with correct dependencies', () => {
      const packageJsonPath = path.join(PROJECT_ROOT, 'package.json')
      expect(fs.existsSync(packageJsonPath)).toBe(true)

      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'))

      // Check Next.js version
      expect(packageJson.dependencies.next).toBeDefined()
      expect(packageJson.dependencies.react).toBeDefined()
      expect(packageJson.dependencies['react-dom']).toBeDefined()

      // Check required scripts
      expect(packageJson.scripts.dev).toBe('next dev')
      expect(packageJson.scripts.build).toBe('next build')
      expect(packageJson.scripts.lint).toBeDefined()
      expect(packageJson.scripts.test).toBeDefined()
    })

    test('should have tsconfig.json with path aliases', () => {
      const tsconfigPath = path.join(PROJECT_ROOT, 'tsconfig.json')
      expect(fs.existsSync(tsconfigPath)).toBe(true)

      const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf-8'))

      // Check strict mode
      expect(tsconfig.compilerOptions.strict).toBe(true)

      // Check path alias
      expect(tsconfig.compilerOptions.paths).toBeDefined()
      expect(tsconfig.compilerOptions.paths['@/*']).toEqual(['./src/*'])
    })

    test('should have tailwind.config.ts', () => {
      const tailwindConfigPath = path.join(PROJECT_ROOT, 'tailwind.config.ts')
      expect(fs.existsSync(tailwindConfigPath)).toBe(true)
    })

    test('should have next.config file', () => {
      const nextConfigPath = path.join(PROJECT_ROOT, 'next.config.ts')
      const nextConfigJsPath = path.join(PROJECT_ROOT, 'next.config.js')

      const hasConfig = fs.existsSync(nextConfigPath) || fs.existsSync(nextConfigJsPath)
      expect(hasConfig).toBe(true)
    })

    test('should have .prettierrc', () => {
      const prettierrcPath = path.join(PROJECT_ROOT, '.prettierrc')
      expect(fs.existsSync(prettierrcPath)).toBe(true)
    })

    test('should have eslint configuration', () => {
      const eslintConfigPath = path.join(PROJECT_ROOT, 'eslint.config.mjs')
      const eslintJsonPath = path.join(PROJECT_ROOT, '.eslintrc.json')

      const hasEslint = fs.existsSync(eslintConfigPath) || fs.existsSync(eslintJsonPath)
      expect(hasEslint).toBe(true)
    })
  })

  describe('shadcn/ui Setup', () => {
    test('should have components.json configuration', () => {
      const componentsJsonPath = path.join(PROJECT_ROOT, 'components.json')
      expect(fs.existsSync(componentsJsonPath)).toBe(true)

      const componentsJson = JSON.parse(fs.readFileSync(componentsJsonPath, 'utf-8'))
      expect(componentsJson.aliases).toBeDefined()
      expect(componentsJson.aliases.components).toBeDefined()
      expect(componentsJson.aliases.utils).toBeDefined()
    })

    test('should have lib/utils.ts with cn utility', () => {
      const utilsPath = path.join(PROJECT_ROOT, 'src/lib/utils.ts')
      expect(fs.existsSync(utilsPath)).toBe(true)

      const utilsContent = fs.readFileSync(utilsPath, 'utf-8')
      expect(utilsContent).toContain('cn')
      expect(utilsContent).toContain('clsx')
      expect(utilsContent).toContain('twMerge')
    })

    test('should have shadcn/ui dependencies installed', () => {
      const packageJsonPath = path.join(PROJECT_ROOT, 'package.json')
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'))

      const requiredDeps = [
        'class-variance-authority',
        'clsx',
        'tailwind-merge',
      ]

      requiredDeps.forEach(dep => {
        const hasDep = packageJson.dependencies?.[dep] || packageJson.devDependencies?.[dep]
        expect(hasDep).toBeDefined()
      })
    })

    test('should have Radix UI dependencies for shadcn', () => {
      const packageJsonPath = path.join(PROJECT_ROOT, 'package.json')
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'))

      // Check for at least one Radix UI package (indicates shadcn components installed)
      const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies }
      const hasRadixUI = Object.keys(allDeps).some(key => key.startsWith('@radix-ui/'))

      expect(hasRadixUI).toBe(true)
    })
  })

  describe('App Structure', () => {
    test('should have app/layout.tsx', () => {
      const layoutPath = path.join(PROJECT_ROOT, 'src/app/layout.tsx')
      expect(fs.existsSync(layoutPath)).toBe(true)

      const layoutContent = fs.readFileSync(layoutPath, 'utf-8')
      expect(layoutContent).toContain('RootLayout')
      expect(layoutContent).toContain('./globals.css')
    })

    test('should have app/page.tsx', () => {
      const pagePath = path.join(PROJECT_ROOT, 'src/app/page.tsx')
      expect(fs.existsSync(pagePath)).toBe(true)
    })

    test('should have app/globals.css with Tailwind directives', () => {
      const globalsPath = path.join(PROJECT_ROOT, 'src/app/globals.css')
      expect(fs.existsSync(globalsPath)).toBe(true)

      const globalsContent = fs.readFileSync(globalsPath, 'utf-8')
      expect(globalsContent).toContain('@tailwind base')
      expect(globalsContent).toContain('@tailwind components')
      expect(globalsContent).toContain('@tailwind utilities')
    })
  })

  describe('Error Cases', () => {
    test('should not have conflicting Next.js configurations', () => {
      const hasTs = fs.existsSync(path.join(PROJECT_ROOT, 'next.config.ts'))
      const hasJs = fs.existsSync(path.join(PROJECT_ROOT, 'next.config.js'))
      const hasMjs = fs.existsSync(path.join(PROJECT_ROOT, 'next.config.mjs'))

      // Should have exactly one config file
      const configCount = [hasTs, hasJs, hasMjs].filter(Boolean).length
      expect(configCount).toBe(1)
    })

    test('should not have pages directory (using App Router)', () => {
      const pagesPath = path.join(PROJECT_ROOT, 'src/pages')
      const pagesDirExists = fs.existsSync(pagesPath) && fs.statSync(pagesPath).isDirectory()

      if (pagesDirExists) {
        // If pages exists, it should be empty or only contain _app/_document for migration
        const pagesFiles = fs.readdirSync(pagesPath)
        expect(pagesFiles.length).toBe(0)
      }
    })
  })

  describe('Edge Cases', () => {
    test('should have common component directory for shared components', () => {
      const commonPath = path.join(PROJECT_ROOT, 'src/components/common')
      expect(fs.existsSync(commonPath)).toBe(true)
    })

    test('should have proper TypeScript configuration for JSX', () => {
      const tsconfigPath = path.join(PROJECT_ROOT, 'tsconfig.json')
      const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf-8'))

      expect(tsconfig.compilerOptions.jsx).toBeDefined()
      expect(['react', 'react-jsx', 'preserve']).toContain(tsconfig.compilerOptions.jsx)
    })
  })
})
