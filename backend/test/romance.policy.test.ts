import { describe, expect, it } from 'vitest';
import { ageOn, areCompatible, canUseRomance, canonicalPair, type RomanceProfile } from '../src/modules/romance/romance.policy.js';

const today = new Date('2026-12-01T00:00:00Z');
const base: RomanceProfile = {
  id: 'a',
  maritalStatus: 'SINGLE',
  cupidOptIn: true,
  gender: 'FEMALE',
  interestedIn: 'MALE',
  birthDate: new Date('1995-05-10'),
};
const him: RomanceProfile = { ...base, id: 'b', gender: 'MALE', interestedIn: 'FEMALE' };

describe('romance.policy', () => {
  it('casado(a) nunca usa o Cupido', () => {
    expect(canUseRomance({ ...base, maritalStatus: 'MARRIED' }, today)).toBe(false);
  });

  it('exige opt-in', () => {
    expect(canUseRomance({ ...base, cupidOptIn: false }, today)).toBe(false);
  });

  it('exige maioridade', () => {
    expect(canUseRomance({ ...base, birthDate: new Date('2009-12-02') }, today)).toBe(false);
    expect(canUseRomance({ ...base, birthDate: new Date('2008-12-01') }, today)).toBe(true);
  });

  it('calcula idade considerando o aniversário', () => {
    expect(ageOn(new Date('2000-12-02'), today)).toBe(25);
    expect(ageOn(new Date('2000-12-01'), today)).toBe(26);
  });

  it('compatibilidade exige interesse recíproco', () => {
    expect(areCompatible(base, him, today)).toBe(true);
    expect(areCompatible(base, { ...him, interestedIn: 'MALE' }, today)).toBe(false);
    expect(areCompatible(base, { ...him, interestedIn: null }, today)).toBe(true);
  });

  it('não é compatível consigo mesmo nem com casado', () => {
    expect(areCompatible(base, base, today)).toBe(false);
    expect(areCompatible(base, { ...him, maritalStatus: 'MARRIED' }, today)).toBe(false);
  });

  it('par canônico é sempre ordenado', () => {
    expect(canonicalPair('z', 'a')).toEqual(['a', 'z']);
    expect(canonicalPair('a', 'z')).toEqual(['a', 'z']);
  });
});
