import { minutes } from '@nestjs/throttler';

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes in seconds

// 5 attempts per minute, once exceeded block for 15 minutes
export const LOGIN_THROTTLE = {
  limit: 5,
  ttl: minutes(1),
  blockDuration: minutes(15),
};

// Slow down account enumeration through the 409 of register
export const REGISTER_THROTTLE = {
  limit: 5,
  ttl: minutes(60)
};