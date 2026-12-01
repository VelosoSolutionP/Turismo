import type { Gender, MaritalStatus } from '../../generated/prisma/enums.js';

/** Dados mínimos de perfil para as regras do Cupido. */
export interface RomanceProfile {
  id: string;
  maritalStatus: MaritalStatus;
  cupidOptIn: boolean;
  gender: Gender;
  interestedIn: Gender | null;
  birthDate: Date;
}

const ADULT_AGE = 18;

export function ageOn(birthDate: Date, today = new Date()): number {
  let age = today.getUTCFullYear() - birthDate.getUTCFullYear();
  const beforeBirthday =
    today.getUTCMonth() < birthDate.getUTCMonth() ||
    (today.getUTCMonth() === birthDate.getUTCMonth() && today.getUTCDate() < birthDate.getUTCDate());
  if (beforeBirthday) age--;
  return age;
}

/** Cupido é só pra romance: solteiro(a), maior de idade e que optou por participar. */
export function canUseRomance(user: RomanceProfile, today = new Date()): boolean {
  return user.maritalStatus === 'SINGLE' && user.cupidOptIn && ageOn(user.birthDate, today) >= ADULT_AGE;
}

function wants(who: RomanceProfile, other: RomanceProfile): boolean {
  return who.interestedIn === null || who.interestedIn === other.gender;
}

/** Dois perfis podem se ver no Cupido se ambos são elegíveis e o interesse é recíproco. */
export function areCompatible(a: RomanceProfile, b: RomanceProfile, today = new Date()): boolean {
  return a.id !== b.id && canUseRomance(a, today) && canUseRomance(b, today) && wants(a, b) && wants(b, a);
}

/** Ordem canônica do par (a < b) — casa com o CHECK do banco e evita par duplicado. */
export function canonicalPair(x: string, y: string): [string, string] {
  return x < y ? [x, y] : [y, x];
}
