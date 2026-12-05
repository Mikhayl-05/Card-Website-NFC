import type { CharacterStyle } from './types';

export interface CharacterPreset {
  id: CharacterStyle;
  name: string;
  title: string;
  subtitle: string;
  accentHex: string;
}

export interface CharacterBalanceConfig {
  preset: CharacterPreset;
  maxHp: number;
  startingHp: number;
  maxArmor: number;
  startingArmor: number;
  maxSkillCharge: number;
  maxStamina: number;
  maxFury: number;
  overdriveDurationSec: number;
  spawnX: number;
  movement: {
    groundRunSpeed: number;
    airMoveSpeed: number;
    crouchSpeed: number;
    shieldWalkSpeed: number;
    shieldCrouchSpeed: number;
    dashSpeed: number;
    dashCooldownSec: number;
    dashStaminaCost: number;
    jumpVelocity: number;
    doubleJumpVelocity: number;
  };
  attackDamage: Record<string, number>;
  multipliers: {
    headOrFinisherCrit: number;
    plungeOnHead: number;
    wallAmbushPlunge: number;
    overdrive: number;
    staggeredBossBonus: number;
  };
  parry: {
    frontWindowSec: number;
    overheadWindowSec: number;
    staminaReward: number;
  };
}

/**
 * KONFIGURASI KHUSUS KARAKTER: KESATRIA BAJA (KNIGHT)
 */
export const KNIGHT_CONFIG: CharacterBalanceConfig = {
  preset: {
    id: 'knight',
    name: 'Kesatria Baja',
    title: 'Pelindung Rimba',
    subtitle: 'Zirah Baja · Jubah Merah',
    accentHex: '#94a3b8',
  },
  maxHp: 200,
  startingHp: 200,
  maxArmor: 180,
  startingArmor: 180,
  maxSkillCharge: 100,
  maxStamina: 100,
  maxFury: 100,
  overdriveDurationSec: 3.2,
  spawnX: 118,

  movement: {
    groundRunSpeed: 148,
    airMoveSpeed: 126,
    crouchSpeed: 48,
    shieldWalkSpeed: 86,
    shieldCrouchSpeed: 34,
    dashSpeed: 335,
    dashCooldownSec: 0.42,
    dashStaminaCost: 18,
    jumpVelocity: -266,
    doubleJumpVelocity: -245,
  },

  attackDamage: {
    slash1: 18,
    slash2: 22,
    slash3: 28,
    slash4: 34,
    slash5: 38,
    slash6: 58,
    air_slash: 26,
    plunge_slash: 36,
    crouch_slash: 17,
    relic_skill: 42,
  },

  multipliers: {
    headOrFinisherCrit: 1.35,
    plungeOnHead: 1.75,
    wallAmbushPlunge: 2.25,
    overdrive: 1.2,
    staggeredBossBonus: 1.4,
  },

  parry: {
    frontWindowSec: 0.28,
    overheadWindowSec: 0.34,
    staminaReward: 30,
  },
};
