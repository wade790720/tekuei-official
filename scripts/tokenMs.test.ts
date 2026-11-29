import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { msOf } from '../src/lib/tokenMs.ts'

describe('msOf', () => {
  it('reads milliseconds as written', () => assert.equal(msOf(' 90ms'), 90))
  it('reads the seconds the minifier writes', () => assert.equal(msOf('.8s'), 800))
  it('reads nothing as zero', () => assert.equal(msOf(''), 0))
})
