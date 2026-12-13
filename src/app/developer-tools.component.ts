import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

type ToolId = 'jwt' | 'guid' | 'base64' | 'password' | 'qr' | 'timestamp' | 'regex';
type Base64Action = 'encode' | 'decode';
type TimestampUnit = 'seconds' | 'milliseconds';
type TimestampDirection = 'to-date' | 'to-timestamp';

@Component({
  selector: 'app-developer-tools',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="tool-suite" aria-label="Developer utilities">
      <nav class="tool-nav" aria-label="Developer tools">
        <button
          *ngFor="let tool of tools"
          type="button"
          [class.active]="activeTool === tool.id"
          [attr.aria-pressed]="activeTool === tool.id"
          (click)="selectTool(tool.id)">
          {{ tool.label }}
        </button>
      </nav>

      <p class="privacy-note">All tools run locally in your browser. Nothing is uploaded.</p>
      <p *ngIf="toolError" class="error-banner" role="alert">{{ toolError }}</p>
      <p *ngIf="toolStatus" class="status-banner" role="status">{{ toolStatus }}</p>

      <section *ngIf="activeTool === 'jwt'" class="tool-panel" aria-labelledby="jwt-heading">
        <h2 id="jwt-heading">JWT Decoder</h2>
        <p>Decode a JWT header and payload. This does not verify the token signature or trust its claims.</p>
        <label for="jwt-input">JWT</label>
        <textarea id="jwt-input" [(ngModel)]="jwtInput" placeholder="Paste a JWT (header.payload.signature)" spellcheck="false"></textarea>
        <button type="button" class="btn-primary" (click)="decodeJwt()">Decode token</button>
        <div *ngIf="jwtHeader || jwtPayload" class="result-grid">
          <div>
            <label for="jwt-header">Header</label>
            <textarea id="jwt-header" [value]="jwtHeader" readonly spellcheck="false"></textarea>
          </div>
          <div>
            <label for="jwt-payload">Payload</label>
            <textarea id="jwt-payload" [value]="jwtPayload" readonly spellcheck="false"></textarea>
          </div>
        </div>
      </section>

      <section *ngIf="activeTool === 'guid'" class="tool-panel" aria-labelledby="guid-heading">
        <h2 id="guid-heading">GUID Generator</h2>
        <p>Create RFC 4122 version 4 GUIDs with cryptographically secure randomness.</p>
        <label for="guid-count">Number of GUIDs (1-100)</label>
        <input id="guid-count" type="number" min="1" max="100" step="1" [(ngModel)]="guidCount">
        <button type="button" class="btn-primary" (click)="generateGuids()">Generate GUIDs</button>
        <label for="guid-output">Generated GUIDs</label>
        <textarea id="guid-output" [value]="guidOutput" readonly spellcheck="false" placeholder="Your GUIDs will appear here..."></textarea>
        <button type="button" class="btn-secondary" [disabled]="!guidOutput" (click)="copyToolOutput(guidOutput)">Copy</button>
      </section>

      <section *ngIf="activeTool === 'base64'" class="tool-panel" aria-labelledby="base64-heading">
        <h2 id="base64-heading">Base64 Encoder / Decoder</h2>
        <div class="action-row">
          <button type="button" class="btn-secondary" [class.active]="base64Action === 'encode'" (click)="base64Action = 'encode'">Encode</button>
          <button type="button" class="btn-secondary" [class.active]="base64Action === 'decode'" (click)="base64Action = 'decode'">Decode</button>
        </div>
        <label for="base64-input">{{ base64Action === 'encode' ? 'Text to encode' : 'Base64 to decode' }}</label>
        <textarea id="base64-input" [(ngModel)]="base64Input" spellcheck="false"></textarea>
        <button type="button" class="btn-primary" (click)="convertBase64()">{{ base64Action === 'encode' ? 'Encode' : 'Decode' }}</button>
        <label for="base64-output">Result</label>
        <textarea id="base64-output" [value]="base64Output" readonly spellcheck="false"></textarea>
        <button type="button" class="btn-secondary" [disabled]="!base64Output" (click)="copyToolOutput(base64Output)">Copy</button>
      </section>

      <section *ngIf="activeTool === 'password'" class="tool-panel" aria-labelledby="password-heading">
        <h2 id="password-heading">Password Generator</h2>
        <p>Passwords are generated using your browser's cryptographically secure random number generator.</p>
        <label for="password-length">Length (8-128)</label>
        <input id="password-length" type="number" min="8" max="128" step="1" [(ngModel)]="passwordLength">
        <fieldset>
          <legend>Include character types</legend>
          <label><input type="checkbox" [(ngModel)]="includeLowercase"> Lowercase letters</label>
          <label><input type="checkbox" [(ngModel)]="includeUppercase"> Uppercase letters</label>
          <label><input type="checkbox" [(ngModel)]="includeNumbers"> Numbers</label>
          <label><input type="checkbox" [(ngModel)]="includeSymbols"> Symbols</label>
        </fieldset>
        <button type="button" class="btn-primary" (click)="generatePassword()">Generate password</button>
        <label for="password-output">Generated password</label>
        <input id="password-output" class="text-output" [value]="passwordOutput" readonly spellcheck="false">
        <button type="button" class="btn-secondary" [disabled]="!passwordOutput" (click)="copyToolOutput(passwordOutput)">Copy</button>
      </section>

      <section *ngIf="activeTool === 'qr'" class="tool-panel" aria-labelledby="qr-heading">
        <h2 id="qr-heading">QR Code Generator</h2>
        <label for="qr-input">Text or URL</label>
        <textarea id="qr-input" [(ngModel)]="qrInput" placeholder="Enter text or a URL..." spellcheck="false"></textarea>
        <button type="button" class="btn-primary" (click)="generateQrCode()">Generate QR code</button>
        <div *ngIf="qrDataUrl" class="qr-result">
          <img [src]="qrDataUrl" alt="Generated QR code">
          <button type="button" class="btn-secondary" (click)="downloadQrCode()">Download PNG</button>
        </div>
      </section>

      <section *ngIf="activeTool === 'timestamp'" class="tool-panel" aria-labelledby="timestamp-heading">
        <h2 id="timestamp-heading">Unix Timestamp Converter</h2>
        <label for="timestamp-direction">Conversion</label>
        <select id="timestamp-direction" [(ngModel)]="timestampDirection">
          <option value="to-date">Timestamp to date</option>
          <option value="to-timestamp">Date to timestamp</option>
        </select>
        <label *ngIf="timestampDirection === 'to-date'" for="timestamp-input">Timestamp</label>
        <input *ngIf="timestampDirection === 'to-date'" id="timestamp-input" type="text" inputmode="decimal" [(ngModel)]="timestampInput" placeholder="e.g. 1700000000">
        <label *ngIf="timestampDirection === 'to-timestamp'" for="timestamp-date">Date and time</label>
        <input *ngIf="timestampDirection === 'to-timestamp'" id="timestamp-date" type="datetime-local" [(ngModel)]="timestampDateInput">
        <label for="timestamp-unit">Timestamp unit</label>
        <select id="timestamp-unit" [(ngModel)]="timestampUnit">
          <option value="seconds">Seconds</option>
          <option value="milliseconds">Milliseconds</option>
        </select>
        <button type="button" class="btn-primary" (click)="convertTimestamp()">Convert</button>
        <div *ngIf="timestampOutput" class="result-box"><strong>{{ timestampDirection === 'to-date' ? 'UTC' : 'Unix timestamp' }}:</strong> {{ timestampOutput }}</div>
      </section>

      <section *ngIf="activeTool === 'regex'" class="tool-panel" aria-labelledby="regex-heading">
        <h2 id="regex-heading">Regex Tester</h2>
        <label for="regex-pattern">Regular expression</label>
        <input id="regex-pattern" type="text" [(ngModel)]="regexPattern" placeholder="e.g. \\b\\w+\\b">
        <label for="regex-flags">Flags</label>
        <input id="regex-flags" type="text" [(ngModel)]="regexFlags" placeholder="gim">
        <label for="regex-input">Test text</label>
        <textarea id="regex-input" [(ngModel)]="regexInput" placeholder="Enter text to test..." spellcheck="false"></textarea>
        <button type="button" class="btn-primary" (click)="testRegex()">Test expression</button>
        <label for="regex-output">Matches</label>
        <textarea id="regex-output" [value]="regexOutput" readonly spellcheck="false" placeholder="Regex results will appear here..."></textarea>
      </section>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .tool-suite { margin: 20px 0; }
    .tool-nav, .action-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
    .tool-nav button, .btn-secondary, .btn-primary { border-radius: 6px; padding: 9px 14px; cursor: pointer; font-weight: 600; }
    .tool-nav button, .btn-secondary { background: #1e1e1e; color: #eee; border: 1px solid #333; }
    .tool-nav button.active, .btn-secondary.active { border-color: #ff9800; color: #ffb74d; }
    .btn-primary { background: #ff9800; color: #000; border: 0; margin: 12px 0; }
    button:disabled { opacity: .45; cursor: not-allowed; }
    .privacy-note { color: #9edaa5; margin: 12px 0; }
    .tool-panel { background: #111; border: 1px solid #292929; border-radius: 10px; padding: 20px; }
    .tool-panel h2 { margin: 0 0 8px; color: #f5f5f5; }
    .tool-panel p { color: #aaa; line-height: 1.5; margin: 0 0 16px; }
    .tool-panel > label, .result-grid label { display: block; margin: 14px 0 7px; color: #ccc; font-size: .9rem; font-weight: 600; }
    textarea, input[type="text"], input[type="number"], select, .text-output { box-sizing: border-box; width: 100%; padding: 12px; background: #0a0a0a; color: #eee; border: 1px solid #333; border-radius: 6px; font:  .95rem/1.5 "Fira Code", Consolas, monospace; }
    textarea { min-height: 130px; resize: vertical; }
    input[type="number"], select, .text-output { max-width: 420px; }
    .result-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .result-grid textarea { min-height: 180px; }
    fieldset { display: flex; flex-wrap: wrap; gap: 14px; border: 1px solid #333; border-radius: 6px; color: #ccc; margin: 16px 0 0; padding: 12px; }
    fieldset label { display: flex; align-items: center; gap: 6px; }
    .qr-result { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; margin-top: 16px; }
    .qr-result img { width: 256px; max-width: 100%; background: #fff; padding: 10px; border-radius: 6px; }
    .result-box { margin-top: 16px; padding: 14px; background: #0a0a0a; border: 1px solid #333; border-radius: 6px; color: #eee; font-family: monospace; }
    .error-banner { background: #2b1111; border: 1px solid #ff4d4d; color: #ff9999; padding: 12px 16px; border-radius: 6px; }
    .status-banner { background: #102414; border: 1px solid #3a7a43; color: #9edaa5; padding: 10px 16px; border-radius: 6px; }
    @media (max-width: 700px) { .tool-panel { padding: 14px; } .result-grid { grid-template-columns: 1fr; } }
  `]
})
export class DeveloperToolsComponent {
  readonly tools: { id: ToolId; label: string }[] = [
    { id: 'jwt', label: 'JWT Decoder' },
    { id: 'guid', label: 'GUID Generator' },
    { id: 'base64', label: 'Base64' },
    { id: 'password', label: 'Password Generator' },
    { id: 'qr', label: 'QR Code' },
    { id: 'timestamp', label: 'Unix Timestamp' },
    { id: 'regex', label: 'Regex Tester' }
  ];

  activeTool: ToolId = 'jwt';
  toolError = '';
  toolStatus = '';
  jwtInput = '';
  jwtHeader = '';
  jwtPayload = '';
  guidCount = 1;
  guidOutput = '';
  base64Action: Base64Action = 'encode';
  base64Input = '';
  base64Output = '';
  passwordLength = 20;
  includeLowercase = true;
  includeUppercase = true;
  includeNumbers = true;
  includeSymbols = true;
  passwordOutput = '';
  qrInput = '';
  qrDataUrl = '';
  timestampInput = '';
  timestampUnit: TimestampUnit = 'seconds';
  timestampDirection: TimestampDirection = 'to-date';
  timestampDateInput = '';
  timestampOutput = '';
  regexPattern = '';
  regexFlags = 'g';
  regexInput = '';
  regexOutput = '';

  selectTool(tool: ToolId): void {
    this.activeTool = tool;
    this.toolError = '';
    this.toolStatus = '';
  }

  decodeJwt(): void {
    this.resetMessages();
    this.jwtHeader = '';
    this.jwtPayload = '';
    const parts = this.jwtInput.trim().split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1]) {
      this.toolError = 'Enter a compact JWT with three dot-separated parts and a non-empty header and payload.';
      return;
    }

    try {
      this.jwtHeader = JSON.stringify(this.parseBase64UrlJson(parts[0]), null, 2);
      this.jwtPayload = JSON.stringify(this.parseBase64UrlJson(parts[1]), null, 2);
      this.toolStatus = 'Decoded locally. The signature has not been verified.';
    } catch (error) {
      this.toolError = `Could not decode the JWT header or payload: ${this.errorMessage(error)}`;
    }
  }

  generateGuids(): void {
    this.resetMessages();
    this.guidOutput = '';
    if (!Number.isInteger(this.guidCount) || this.guidCount < 1 || this.guidCount > 100) {
      this.toolError = 'Choose a whole number between 1 and 100.';
      return;
    }
    if (!globalThis.crypto?.getRandomValues) {
      this.toolError = 'Secure random number generation is not available in this browser.';
      return;
    }

    try {
      this.guidOutput = Array.from({ length: this.guidCount }, () => this.createGuid()).join('\n');
    } catch (error) {
      this.toolError = `Could not generate GUIDs: ${this.errorMessage(error)}`;
    }
  }

  convertBase64(): void {
    this.resetMessages();
    this.base64Output = '';
    try {
      if (this.base64Action === 'encode') {
        const bytes = new TextEncoder().encode(this.base64Input);
        let binary = '';
        for (const byte of bytes) binary += String.fromCharCode(byte);
        this.base64Output = btoa(binary);
      } else {
        const normalized = this.base64Input.trim().replace(/-/g, '+').replace(/_/g, '/');
        const binary = atob(normalized);
        const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
        this.base64Output = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      }
    } catch (error) {
      this.toolError = `Could not ${this.base64Action} this value: ${this.errorMessage(error)}`;
    }
  }

  generatePassword(): void {
    this.resetMessages();
    this.passwordOutput = '';
    if (!Number.isInteger(this.passwordLength) || this.passwordLength < 8 || this.passwordLength > 128) {
      this.toolError = 'Choose a whole password length between 8 and 128.';
      return;
    }
    if (!globalThis.crypto?.getRandomValues) {
      this.toolError = 'Secure random number generation is not available in this browser.';
      return;
    }

    const groups = [
      this.includeLowercase ? 'abcdefghijklmnopqrstuvwxyz' : '',
      this.includeUppercase ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '',
      this.includeNumbers ? '0123456789' : '',
      this.includeSymbols ? '!@#$%^&*()-_=+[]{};:,.<>?' : ''
    ].filter(Boolean);
    if (!groups.length) {
      this.toolError = 'Select at least one character type.';
      return;
    }
    if (this.passwordLength < groups.length) {
      this.toolError = 'Password length must be at least the number of selected character types.';
      return;
    }

    try {
      const alphabet = groups.join('');
      const password = groups.map(group => group[this.secureRandomIndex(group.length)]);
      while (password.length < this.passwordLength) {
        password.push(alphabet[this.secureRandomIndex(alphabet.length)]);
      }
      for (let index = password.length - 1; index > 0; index--) {
        const other = this.secureRandomIndex(index + 1);
        [password[index], password[other]] = [password[other], password[index]];
      }
      this.passwordOutput = password.join('');
    } catch (error) {
      this.toolError = `Could not generate a secure password: ${this.errorMessage(error)}`;
    }
  }

  async generateQrCode(): Promise<void> {
    this.resetMessages();
    this.qrDataUrl = '';
    if (!this.qrInput.trim()) {
      this.toolError = 'Enter text or a URL to create a QR code.';
      return;
    }
    try {
      const { default: qrcode } = await import('qrcode');
      this.qrDataUrl = await qrcode.toDataURL(this.qrInput, { width: 256, margin: 2 });
      this.toolStatus = 'QR code generated locally.';
    } catch (error) {
      this.toolError = `Could not generate the QR code: ${this.errorMessage(error)}`;
    }
  }

  downloadQrCode(): void {
    if (!this.qrDataUrl) return;
    const link = document.createElement('a');
    link.href = this.qrDataUrl;
    link.download = 'qr-code.png';
    link.click();
  }

  convertTimestamp(): void {
    this.resetMessages();
    this.timestampOutput = '';
    if (this.timestampDirection === 'to-timestamp') {
      if (!this.timestampDateInput) {
        this.toolError = 'Choose a date and time to convert.';
        return;
      }
      const milliseconds = new Date(this.timestampDateInput).getTime();
      if (!Number.isFinite(milliseconds)) {
        this.toolError = 'Enter a valid date and time.';
        return;
      }
      this.timestampOutput = this.timestampUnit === 'seconds'
        ? String(milliseconds / 1000)
        : String(milliseconds);
      return;
    }
    if (!this.timestampInput.trim()) {
      this.toolError = 'Enter a Unix timestamp.';
      return;
    }
    const value = Number(this.timestampInput);
    if (!Number.isFinite(value)) {
      this.toolError = 'Enter a valid numeric timestamp.';
      return;
    }
    const milliseconds = this.timestampUnit === 'seconds' ? value * 1000 : value;
    const date = new Date(milliseconds);
    if (!Number.isFinite(date.getTime())) {
      this.toolError = 'This timestamp is outside the supported date range.';
      return;
    }
    this.timestampOutput = date.toISOString();
  }

  testRegex(): void {
    this.resetMessages();
    this.regexOutput = '';
    try {
      const expression = new RegExp(this.regexPattern, this.regexFlags);
      const matches: { match: string; index: number; groups: string[]; namedGroups?: Record<string, string> }[] = [];
      let match: RegExpExecArray | null;
      do {
        match = expression.exec(this.regexInput);
        if (!match) break;
        matches.push({
          match: match[0],
          index: match.index,
          groups: match.slice(1),
          ...(match.groups ? { namedGroups: match.groups } : {})
        });
        if (!expression.global && !expression.sticky) break;
        if (!match[0].length) {
          if (expression.lastIndex >= this.regexInput.length) break;
          const codePoint = this.regexInput.codePointAt(expression.lastIndex);
          expression.lastIndex += codePoint !== undefined && codePoint > 0xffff ? 2 : 1;
        }
      } while (matches.length < 1000);

      this.regexOutput = matches.length
        ? JSON.stringify(matches, null, 2) + (matches.length === 1000 ? '\n... output capped at 1000 matches.' : '')
        : 'No matches found.';
    } catch (error) {
      this.toolError = `Invalid regular expression: ${this.errorMessage(error)}`;
    }
  }

  async copyToolOutput(value: string): Promise<void> {
    this.resetMessages();
    if (!value) return;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(value);
      } else {
        const temporary = document.createElement('textarea');
        temporary.value = value;
        temporary.style.position = 'fixed';
        temporary.style.opacity = '0';
        document.body.appendChild(temporary);
        temporary.select();
        const copied = document.execCommand('copy');
        temporary.remove();
        if (!copied) throw new Error('Clipboard access was denied.');
      }
      this.toolStatus = 'Copied to clipboard.';
    } catch (error) {
      this.toolError = `Could not copy the result: ${this.errorMessage(error)}`;
    }
  }

  private parseBase64UrlJson(value: string): unknown {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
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

  private resetMessages(): void {
    this.toolError = '';
    this.toolStatus = '';
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Unknown error.';
  }
}
