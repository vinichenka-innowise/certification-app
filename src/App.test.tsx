import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import App from './App.tsx'

// Starter smoke test: proves the test tooling works. Replace with feature tests.
test('starter counter increments', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('button', { name: 'Count is 0' }))
  expect(screen.getByRole('button', { name: 'Count is 1' })).toBeInTheDocument()
})
