import { randomInt } from 'node:crypto'
import { ADMIN_CODE_LENGTH } from '../src/data/admin.ts'

const CODES = 10 ** ADMIN_CODE_LENGTH

const digits = (n: number) => String(n % CODES).padStart(ADMIN_CODE_LENGTH, '0')

/** A random admin code for one test run, and `wrong(i)`: codes that are never that code. */
export function testCodes() {
  const n = randomInt(CODES)
  return { right: digits(n), wrong: (i = 1) => digits(n + i) }
}
