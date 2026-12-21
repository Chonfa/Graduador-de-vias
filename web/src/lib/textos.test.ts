import { afterEach, describe, expect, it, vi } from 'vitest'
import { hace } from './textos'

describe('hace', () => {
  afterEach(() => { vi.useRealTimers() })
  it('cuenta días de calendario, no tramos de 24 horas', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 21, 9, 0) })
    expect(hace(new Date(2026, 11, 21, 0, 5).toISOString())).toBe('hoy')
    expect(hace(new Date(2026, 11, 20, 22, 0).toISOString())).toBe('ayer')
    expect(hace(new Date(2026, 11, 19, 23, 0).toISOString())).toBe('hace 2 días')
    expect(hace(new Date(2026, 11, 14, 9, 0).toISOString())).toBe('hace 1 semana')
  })
})
