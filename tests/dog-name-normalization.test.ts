import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { normalizeDogName } from '../backend/src/utils/dog-name.ts'

describe('Normalización de nombres de perros (normalizeDogName)', () => {
  it('normaliza nombres simples, compuestos y con alias manteniendo barras', () => {
    assert.equal(normalizeDogName('MUSK'), 'Musk')
    assert.equal(normalizeDogName('LUNA'), 'Luna')
    assert.equal(normalizeDogName('KILIAN'), 'Kilian')
    assert.equal(normalizeDogName('PLUTO'), 'Pluto')
    assert.equal(normalizeDogName('R/BUBA'), 'R/Buba')
    assert.equal(normalizeDogName('TORA/PEPA'), 'Tora/Pepa')
    assert.equal(normalizeDogName('ANDRO/DUQUE'), 'Andro/Duque')
    assert.equal(normalizeDogName('XIP/WALTER'), 'Xip/Walter')
    assert.equal(normalizeDogName('BALI/DRACO'), 'Bali/Draco')
    assert.equal(normalizeDogName('SANCHO PANZA'), 'Sancho Panza')
  })

  it('conserva acentos, diéresis, guiones, apóstrofos y limpia espacios innecesarios', () => {
    assert.equal(normalizeDogName('TOTÓ'), 'Totó')
    assert.equal(normalizeDogName('ÀLEX  PINGÜÍ'), 'Àlex Pingüí')
    assert.equal(normalizeDogName('  jean-luc   picard  '), 'Jean-Luc Picard')
    assert.equal(normalizeDogName("d'artagnan"), "D'Artagnan")
    assert.equal(normalizeDogName('l’estrella  del  sud'), 'L’Estrella Del Sud')
    assert.equal(normalizeDogName('ñandu  çat'), 'Ñandu Çat')
  })

  it('es idempotente al aplicarse repetidamente', () => {
    const samples = [
      'MUSK',
      'R/BUBA',
      'TORA/PEPA',
      'TOTÓ',
      '  sancho   panza ',
      'jean-luc',
      "d'artagnan",
      'ÀLEX PINGÜÍ',
    ]

    for (const raw of samples) {
      const once = normalizeDogName(raw)
      const twice = normalizeDogName(once)
      assert.equal(twice, once)
    }
  })
})
