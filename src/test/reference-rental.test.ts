import { describe, expect, it } from 'vitest'
import { stayNights, stayTotal, canStay } from '../../public/reference-runtime/rental-rules.js'

describe('Reference calendar rental rules', () => {
  it('charges 20,000 hryvnias for each night, not departure day', () => {
    expect(stayNights('2027-01-04', '2027-01-06')).toBe(2)
    expect(stayTotal('2027-01-04', '2027-01-06', 20000)).toBe(40000)
  })
  it('blocks a stay through booked nights', () => {
    expect(canStay('2027-01-04', '2027-01-06', '2026-12-13', new Map([['2027-01-05', 9]]))).toBe(false)
  })
  it('allows departure on the first booked night', () => {
    expect(canStay('2027-01-04', '2027-01-06', '2026-12-13', new Map([['2027-01-06', 9]]))).toBe(true)
  })
})
