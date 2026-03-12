jest.mock('./services/apiClient')
jest.mock('date-fns')
jest.mock('date-fns/locale')
jest.mock('react-datepicker')

import { render, cleanup } from '@testing-library/react'
import App from './App'

afterEach(() => {
  cleanup()
  jest.clearAllMocks()
})

test('la app renderiza sin errores', () => {
  render(<App />)
  expect(true).toBe(true)
})

