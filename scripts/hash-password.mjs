#!/usr/bin/env node
/**
 * Generates a salted PBKDF2-SHA256 password hash compatible with Cloudflare Workers Web Crypto API.
 * Format: pbkdf2_sha256$<iterations>$<base64_salt>$<base64_derived_key>
 *
 * Usage:
 *   npm run hash-password -- "YourStrongPassword123!"
 */
import crypto from 'node:crypto';

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error('Error: Provide a password of at least 12 characters.');
  console.error('Usage: npm run hash-password -- "YourStrongPassword123!"');
  process.exit(1);
}

const iterations = 100000; // Cloudflare Workers Web Crypto PBKDF2 ceiling is 100,000 iterations
const salt = crypto.randomBytes(16);
const derived = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256');

const formatted = `pbkdf2_sha256$${iterations}$${salt.toString('base64')}$${derived.toString('base64')}`;
console.log('\nStore this value in Cloudflare Worker Secret ADMIN_PASSWORD_HASH:\n');
console.log(formatted);
console.log('');
