import { MockInstance, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { convertSurvey } from './arknights-yituliu-operatorsurvey.js'

const row = (charId: string, sampleSize: number, own: number) => ({
  charId,
  own,
  sampleSize,
  elite: { '0': own },
  skill1: { '0': own },
  skill2: { '0': own },
  skill3: { '0': own },
  modX: { '0': own },
  modY: { '0': own },
  modD: { '0': own },
  modA: { '0': own },
  modB: { '0': own },
})

const characterOf = () => ({ rarity: 'TIER_6' })
const now = new Date('2026-12-02T05:00:00Z')

describe('convertSurvey', () => {
  let warn: MockInstance<typeof console.warn>
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => warn.mockRestore())

  it('leaves out an operator whose owners outnumber its sample, with a warning', () => {
    const raw = [
      row('char_103_angel', 1000, 800),
      row('char_4152_morphs', 0, 59),
      row('char_4240_roland', 10, 11),
      row('char_4241_renatu', 0, 0),
    ]
    const survey = convertSurvey(raw, characterOf, now)
    expect(survey.result.map((x) => x.charId)).toEqual(['char_103_angel'])
    expect(survey.result[0]).toMatchObject({ sampleSize: 1000, own: 0.8 })
    expect(survey.userCount).toBe(1000)
    expect(warn).toHaveBeenCalledTimes(3)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('char_4152_morphs'))
  })

  it('still fails when no operator is left', () => {
    expect(() => convertSurvey([row('char_4152_morphs', 0, 59)], characterOf, now)).toThrow('userCount')
  })
})
