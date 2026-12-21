// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { RequireAuth } from './RequireAuth'
vi.mock('../features/auth/model/useSession', () => ({ useSession: () => ({ status: 'anonymous' }) }))
afterEach(cleanup)
it('sends a signed-out protected visit to login while keeping the public landing separate', async () => {
  render(<MemoryRouter initialEntries={['/inbox']}><Routes><Route path="/" element={<h1>소개</h1>} /><Route path="/login" element={<h1>로그인</h1>} /><Route element={<RequireAuth />}><Route path="/inbox" element={<h1>보관함</h1>} /></Route></Routes></MemoryRouter>)
  expect(await screen.findByRole('heading', { name: '로그인' })).toBeTruthy()
  expect(screen.queryByRole('heading', { name: '소개' })).toBeNull()
})
