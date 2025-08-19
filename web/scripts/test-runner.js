#!/usr/bin/env node

const { spawn } = require('child_process')
const path = require('path')

const args = process.argv.slice(2)
const command = args[0] || 'help'

const commands = {
  unit: () => runCommand('npm', ['run', 'test']),
  'unit:watch': () => runCommand('npm', ['run', 'test:watch']),
  'unit:coverage': () => runCommand('npm', ['run', 'test:coverage']),
  e2e: () => runCommand('npm', ['run', 'test:e2e']),
  'e2e:ui': () => runCommand('npm', ['run', 'test:e2e:ui']),
  all: () => runCommand('npm', ['run', 'test:all']),
  install: () => installDependencies(),
  help: () => showHelp()
}

function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    console.log(`\n🚀 Running: ${command} ${args.join(' ')}\n`)
    
    const child = spawn(command, args, {
      stdio: 'inherit',
      shell: true,
      ...options
    })

    child.on('close', (code) => {
      if (code === 0) {
        console.log(`\n✅ Command completed successfully\n`)
        resolve()
      } else {
        console.log(`\n❌ Command failed with exit code ${code}\n`)
        reject(new Error(`Command failed with exit code ${code}`))
      }
    })

    child.on('error', (error) => {
      console.error(`\n❌ Error running command: ${error.message}\n`)
      reject(error)
    })
  })
}

async function installDependencies() {
  console.log('📦 Installing test dependencies...\n')
  
  try {
    await runCommand('npm', ['install'])
    console.log('✅ Dependencies installed successfully')
    
    console.log('\n🎭 Installing Playwright browsers...\n')
    await runCommand('npx', ['playwright', 'install'])
    console.log('✅ Playwright browsers installed successfully')
    
  } catch (error) {
    console.error('❌ Failed to install dependencies:', error.message)
    process.exit(1)
  }
}

function showHelp() {
  console.log(`
🧪 Fantasy Football Assistant Test Runner

Usage: node scripts/test-runner.js <command>

Commands:
  unit              Run unit tests with Jest
  unit:watch        Run unit tests in watch mode
  unit:coverage     Run unit tests with coverage report
  e2e               Run end-to-end tests with Playwright
  e2e:ui            Run e2e tests with Playwright UI
  all               Run all tests (unit + e2e)
  install           Install test dependencies and Playwright browsers
  help              Show this help message

Examples:
  node scripts/test-runner.js unit
  node scripts/test-runner.js e2e
  node scripts/test-runner.js all
  node scripts/test-runner.js install

Test Files:
  Unit Tests:       src/**/*.test.{ts,tsx}
  Integration:      src/**/__tests__/**/*.{ts,tsx}
  E2E Tests:        e2e/**/*.spec.ts

Coverage Reports: coverage/
E2E Reports:      playwright-report/
`)
}

async function main() {
  const commandFn = commands[command]
  
  if (!commandFn) {
    console.error(`❌ Unknown command: ${command}`)
    showHelp()
    process.exit(1)
  }

  try {
    await commandFn()
  } catch (error) {
    console.error(`❌ Test runner failed: ${error.message}`)
    process.exit(1)
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Test runner interrupted')
  process.exit(0)
})

process.on('SIGTERM', () => {
  console.log('\n🛑 Test runner terminated')
  process.exit(0)
})

main().catch((error) => {
  console.error('❌ Unexpected error:', error)
  process.exit(1)
})
