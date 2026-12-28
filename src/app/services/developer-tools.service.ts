import { Injectable } from '@angular/core';
import {
  Base64Action,
  TimestampDirection,
  TimestampUnit
} from '../models/developer-tool';

@Injectable({ providedIn: 'root' })
export class DeveloperToolsService {
  decodeJwt(input: string): { header: string; payload: string } {
    const parts = input.trim().split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1]) {
      throw new Error(
        'Enter a compact JWT with three dot-separated parts and a non-empty header and payload.');
    }
    return {
      header: JSON.stringify(this.parseBase64UrlJson(parts[0]), null, 2),
      payload: JSON.stringify(this.parseBase64UrlJson(parts[1]), null, 2)
    };
  }

  convertBase64(input: string, action: Base64Action): string {
    if (action === 'encode') {
      const bytes = new TextEncoder().encode(input);
      let binary = '';
      for (const byte of bytes) binary += String.fromCharCode(byte);
      return btoa(binary);
    }

    const normalized = input.trim().replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(normalized);
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }

  generateGuids(count: number): string {
    return Array.from({ length: count }, () => this.createGuid()).join('\n');
  }

  generatePassword(
    length: number,
    includeLowercase: boolean,
    includeUppercase: boolean,
    includeNumbers: boolean,
    includeSymbols: boolean): string {
    const groups = [
      includeLowercase ? 'abcdefghijklmnopqrstuvwxyz' : '',
      includeUppercase ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '',
      includeNumbers ? '0123456789' : '',
      includeSymbols ? '!@#$%^&*()-_=+[]{};:,.<>?' : ''
    ].filter(Boolean);
    if (!groups.length) throw new Error('Select at least one character type.');
    if (length < groups.length) {
      throw new Error('Password length must be at least the number of selected character types.');
    }

    const alphabet = groups.join('');
    const password = groups.map(group => group[this.secureRandomIndex(group.length)]);
    while (password.length < length) {
      password.push(alphabet[this.secureRandomIndex(alphabet.length)]);
    }
    for (let index = password.length - 1; index > 0; index--) {
      const other = this.secureRandomIndex(index + 1);
      [password[index], password[other]] = [password[other], password[index]];
    }
    return password.join('');
  }

  convertTimestamp(
    direction: TimestampDirection,
    unit: TimestampUnit,
    timestampInput: string,
    dateInput: string): string {
    if (direction === 'to-timestamp') {
      if (!dateInput) throw new Error('Choose a date and time to convert.');
      const milliseconds = new Date(dateInput).getTime();
      if (!Number.isFinite(milliseconds)) throw new Error('Enter a valid date and time.');
      return unit === 'seconds' ? String(milliseconds / 1000) : String(milliseconds);
    }

    if (!timestampInput.trim()) throw new Error('Enter a Unix timestamp.');
    const value = Number(timestampInput);
    if (!Number.isFinite(value)) throw new Error('Enter a valid numeric timestamp.');
    const milliseconds = unit === 'seconds' ? value * 1000 : value;
    const date = new Date(milliseconds);
    if (!Number.isFinite(date.getTime())) {
      throw new Error('This timestamp is outside the supported date range.');
    }
    return date.toISOString();
  }

  testRegex(pattern: string, flags: string, input: string): string {
    const expression = new RegExp(pattern, flags);
    const matches: {
      match: string;
      index: number;
      groups: string[];
      namedGroups?: Record<string, string>;
    }[] = [];
    let match: RegExpExecArray | null;

    do {
      match = expression.exec(input);
      if (!match) break;
      matches.push({
        match: match[0],
        index: match.index,
        groups: match.slice(1),
        ...(match.groups ? { namedGroups: match.groups } : {})
      });
      if (!expression.global && !expression.sticky) break;
      if (!match[0].length) {
        if (expression.lastIndex >= input.length) break;
        const codePoint = input.codePointAt(expression.lastIndex);
        expression.lastIndex += codePoint !== undefined && codePoint > 0xffff ? 2 : 1;
      }
    } while (matches.length < 1000);

    return matches.length
      ? JSON.stringify(matches, null, 2)
        + (matches.length === 1000 ? '\n... output capped at 1000 matches.' : '')
      : 'No matches found.';
  }

  private parseBase64UrlJson(value: string): unknown {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  }

  private createGuid(): string {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  private secureRandomIndex(max: number): number {
    const range = 0x100000000;
    const limit = Math.floor(range / max) * max;
    const value = new Uint32Array(1);
    do {
      crypto.getRandomValues(value);
    } while (value[0] >= limit);
    return value[0] % max;
  }
}
