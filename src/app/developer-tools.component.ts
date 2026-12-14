import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToolIconComponent, ToolIconName } from './tool-icon.component';

type ToolId = 'jwt' | 'guid' | 'base64' | 'password' | 'qr' | 'timestamp' | 'regex';
type ToolCategory = 'Security' | 'Encoding' | 'Utilities' | 'Testing';
interface DeveloperTool {
  id: ToolId;
  label: string;
  icon: ToolIconName;
  description: string;
  category: ToolCategory;
}
interface FeaturedTool {
  label: string;
  icon: ToolIconName;
  description: string;
  category: string;
  href: string;
}
type Base64Action = 'encode' | 'decode';
type TimestampUnit = 'seconds' | 'milliseconds';
type TimestampDirection = 'to-date' | 'to-timestamp';

@Component({
  selector: 'app-developer-tools',
  standalone: true,
  imports: [CommonModule, FormsModule, ToolIconComponent],
  template: `
    <section class="tool-suite" aria-label="Developer utilities">
      <section class="tool-stats" aria-label="Developer tools at a glance">
        <div><strong>{{ tools.length + featuredTools.length }}+</strong><span>Tools</span></div>
        <div><strong>100%</strong><span>Browser based</span></div>
        <div><strong>0</strong><span>Data uploads</span></div>
        <div><strong>Free</strong><span>Forever</span></div>
      </section>

      <section class="tool-trust-grid" aria-label="Privacy and performance">
        <article class="tool-trust-card">
          <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3"/></svg></span>
          <div><h3>Privacy First</h3><p>All tool processing happens locally.</p></div>
        </article>
        <article class="tool-trust-card">
          <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m13 2-9 12h7l-1 8 10-12h-7z"/></svg></span>
          <div><h3>Fast</h3><p>No server round trips for tool actions.</p></div>
        </article>
        <article class="tool-trust-card">
          <span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/></svg></span>
          <div><h3>Browser Based</h3><p>Works in modern browsers without installation.</p></div>
        </article>
      </section>

      <section class="tool-search-section" aria-label="Search tools">
        <label class="tool-search">
          <span class="visually-hidden">Search developer tools</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
          <input id="developer-tool-search" type="search" [(ngModel)]="searchTerm" placeholder="Search developer tools..." aria-keyshortcuts="Control+K">
          <kbd>Ctrl K</kbd>
        </label>
        <p class="tool-search-count" aria-live="polite">{{ filteredTools.length }} {{ filteredTools.length === 1 ? 'tool' : 'tools' }} found</p>
      </section>

      <section class="tool-directory featured-tools" aria-labelledby="featured-tools-heading">
        <div class="directory-heading">
          <div>
            <span class="eyebrow">Start with a favorite</span>
            <h2 id="featured-tools-heading">Featured Tools</h2>
          </div>
          <p>Our core formatters and converters, ready to use.</p>
        </div>
        <div class="tool-directory-grid">
          <article *ngFor="let tool of featuredTools" class="directory-card featured-card">
            <div class="tool-card-topline">
              <app-tool-icon class="tool-icon" [name]="tool.icon"></app-tool-icon>
              <span class="tool-category-badge">{{ tool.category }}</span>
            </div>
            <h3>{{ tool.label }}</h3>
            <p>{{ tool.description }}</p>
            <a class="btn-primary" [href]="tool.href" [attr.aria-label]="'Open ' + tool.label">
              Open Tool <span aria-hidden="true">&rarr;</span>
            </a>
          </article>
        </div>
      </section>

      <section class="tool-directory" aria-labelledby="tool-directory-heading">
        <div class="directory-heading">
          <div>
            <span class="eyebrow">Browse the toolkit</span>
            <h2 id="tool-directory-heading">All Developer Tools</h2>
          </div>
        </div>
        <div *ngFor="let group of toolsByCategory" class="tool-category-group">
          <div class="category-heading"><h3>{{ group.label }}</h3><span>{{ group.tools.length }}</span></div>
          <div class="tool-directory-grid">
            <article *ngFor="let tool of group.tools" class="directory-card" [class.active]="activeTool === tool.id">
              <div class="tool-card-topline">
                <app-tool-icon class="tool-icon" [name]="tool.icon"></app-tool-icon>
                <span class="tool-category-badge">{{ tool.category }}</span>
              </div>
              <h3>{{ tool.label }}</h3>
              <p>{{ tool.description }}</p>
              <button type="button" class="btn-primary" [attr.aria-pressed]="activeTool === tool.id" (click)="selectTool(tool.id)">
                Open Tool <span aria-hidden="true">&rarr;</span>
              </button>
            </article>
          </div>
        </div>
        <p *ngIf="!filteredTools.length" class="no-tools-found" role="status">No tools match “{{ searchTerm }}”. Try another search.</p>
      </section>

      <div *ngIf="activeTool" class="tool-quick-actions" aria-label="Active tool actions">
        <div>
          <strong>{{ activeToolLabel }}</strong>
          <span>Runs entirely in your browser. No input is sent to a server.</span>
        </div>
        <div class="quick-action-buttons">
          <button type="button" class="btn-secondary" (click)="pasteExample()">{{ activeTool === 'jwt' ? 'Sample JWT' : activeTool === 'guid' || activeTool === 'password' ? 'Generate Example' : 'Paste Example' }}</button>
          <button type="button" class="btn-secondary" (click)="clearActiveTool()">Clear Tool <kbd>Esc</kbd></button>
          <span class="shortcut-hint">Run with <kbd>Ctrl</kbd> + <kbd>Enter</kbd></span>
        </div>
      </div>

      <div *ngIf="toolError || toolStatus" class="tool-toast-region" aria-live="polite">
        <p *ngIf="toolError" class="tool-toast tool-toast-error" role="alert">{{ toolError }}</p>
        <p *ngIf="toolStatus" class="tool-toast tool-toast-success" role="status">{{ toolStatus }}</p>
      </div>

      <section *ngIf="activeTool === 'jwt'" id="jwt-decoder" class="tool-panel" tabindex="-1" aria-labelledby="jwt-heading">
        <h2 id="jwt-heading">JWT Decoder</h2>
        <p>Decode a JWT header and payload locally. This does not verify the token signature or trust its claims.</p>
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
          <button type="button" class="btn-secondary result-copy" (click)="copyToolOutput(jwtHeader + '\n\n' + jwtPayload)">Copy Result</button>
        </div>
      </section>

      <section *ngIf="activeTool === 'guid'" id="guid-generator" class="tool-panel" tabindex="-1" aria-labelledby="guid-heading">
        <h2 id="guid-heading">GUID Generator</h2>
        <p>Create RFC 4122 version 4 GUIDs with cryptographically secure randomness.</p>
        <label for="guid-count">Number of GUIDs (1-100)</label>
        <input id="guid-count" type="number" min="1" max="100" step="1" [(ngModel)]="guidCount">
        <button type="button" class="btn-primary" (click)="generateGuids()">Generate GUIDs</button>
        <label for="guid-output">Generated GUIDs</label>
        <textarea id="guid-output" [value]="guidOutput" readonly spellcheck="false" placeholder="Your GUIDs will appear here..."></textarea>
        <button type="button" class="btn-secondary result-copy" [disabled]="!guidOutput" (click)="copyToolOutput(guidOutput)">Copy Result</button>
      </section>

      <section *ngIf="activeTool === 'base64'" id="base64" class="tool-panel" tabindex="-1" aria-labelledby="base64-heading">
        <h2 id="base64-heading">Base64 Encoder / Decoder</h2>
        <p>Encode or decode text locally in your browser. No input is uploaded.</p>
        <div class="action-row">
          <button type="button" class="btn-secondary" [class.active]="base64Action === 'encode'" (click)="base64Action = 'encode'">Encode</button>
          <button type="button" class="btn-secondary" [class.active]="base64Action === 'decode'" (click)="base64Action = 'decode'">Decode</button>
        </div>
        <label for="base64-input">{{ base64Action === 'encode' ? 'Text to encode' : 'Base64 to decode' }}</label>
        <textarea id="base64-input" [(ngModel)]="base64Input" spellcheck="false"></textarea>
        <button type="button" class="btn-primary" (click)="convertBase64()">{{ base64Action === 'encode' ? 'Encode' : 'Decode' }}</button>
        <label for="base64-output">Result</label>
        <textarea id="base64-output" [value]="base64Output" readonly spellcheck="false"></textarea>
        <button type="button" class="btn-secondary result-copy" [disabled]="!base64Output" (click)="copyToolOutput(base64Output)">Copy Result</button>
      </section>

      <section *ngIf="activeTool === 'password'" id="password-generator" class="tool-panel" tabindex="-1" aria-labelledby="password-heading">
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
        <button type="button" class="btn-secondary result-copy" [disabled]="!passwordOutput" (click)="copyToolOutput(passwordOutput)">Copy Result</button>
      </section>

      <section *ngIf="activeTool === 'qr'" id="qr-code" class="tool-panel" tabindex="-1" aria-labelledby="qr-heading">
        <h2 id="qr-heading">QR Code Generator</h2>
        <p>QR codes are created locally and are not sent to a server.</p>
        <label for="qr-input">Text or URL</label>
        <textarea id="qr-input" [(ngModel)]="qrInput" placeholder="Enter text or a URL..." spellcheck="false"></textarea>
        <button type="button" class="btn-primary" (click)="generateQrCode()">Generate QR code</button>
        <div *ngIf="qrDataUrl" class="qr-result">
          <img [src]="qrDataUrl" alt="Generated QR code">
          <button type="button" class="btn-secondary" (click)="downloadQrCode()">Download PNG</button>
        </div>
      </section>

      <section *ngIf="activeTool === 'timestamp'" id="unix-timestamp" class="tool-panel" tabindex="-1" aria-labelledby="timestamp-heading">
        <h2 id="timestamp-heading">Unix Timestamp Converter</h2>
        <p>Convert timestamps locally in your browser.</p>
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
        <button *ngIf="timestampOutput" type="button" class="btn-secondary result-copy" (click)="copyToolOutput(timestampOutput)">Copy Result</button>
      </section>

      <section *ngIf="activeTool === 'regex'" id="regex-tester" class="tool-panel" tabindex="-1" aria-labelledby="regex-heading">
        <h2 id="regex-heading">Regex Tester</h2>
        <p>Test expressions locally. Your text stays in this browser.</p>
        <label for="regex-pattern">Regular expression</label>
        <input id="regex-pattern" type="text" [(ngModel)]="regexPattern" placeholder="e.g. \\b\\w+\\b">
        <label for="regex-flags">Flags</label>
        <input id="regex-flags" type="text" [(ngModel)]="regexFlags" placeholder="gim">
        <label for="regex-input">Test text</label>
        <textarea id="regex-input" [(ngModel)]="regexInput" placeholder="Enter text to test..." spellcheck="false"></textarea>
        <button type="button" class="btn-primary" (click)="testRegex()">Test expression</button>
        <label for="regex-output">Matches</label>
        <textarea id="regex-output" [value]="regexOutput" readonly spellcheck="false" placeholder="Regex results will appear here..."></textarea>
        <button *ngIf="regexOutput" type="button" class="btn-secondary result-copy" (click)="copyToolOutput(regexOutput)">Copy Result</button>
      </section>
    </section>
  `,
  styleUrl: './developer-tools.component.scss'
})
export class DeveloperToolsComponent implements OnInit, OnDestroy {
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  readonly featuredTools: FeaturedTool[] = [
    {
      label: 'JSON Formatter',
      icon: 'json',
      description: 'Format, validate, and beautify JSON instantly in your browser.',
      category: 'JSON',
      href: '/json-formatter'
    },
    {
      label: 'SQL Formatter',
      icon: 'sql',
      description: 'Beautify and format SQL queries for improved readability.',
      category: 'SQL',
      href: '/sql-formatter'
    },
    {
      label: 'JSON to C#',
      icon: 'csharp',
      description: 'Generate C# classes from JSON data automatically.',
      category: 'Converter',
      href: '/json-to-csharp'
    }
  ];
  readonly tools: DeveloperTool[] = [
    { id: 'jwt', label: 'JWT Decoder', icon: 'jwt', description: 'Decode JWT headers and payloads locally without sending data to servers.', category: 'Security' },
    { id: 'guid', label: 'GUID Generator', icon: 'guid', description: 'Generate secure, random GUIDs for .NET, SQL Server and distributed systems.', category: 'Utilities' },
    { id: 'base64', label: 'Base64 Encoder / Decoder', icon: 'base64', description: 'Encode plain text or decode Base64 directly in your browser.', category: 'Encoding' },
    { id: 'password', label: 'Password Generator', icon: 'password', description: 'Generate strong passwords with your choice of length and character sets.', category: 'Security' },
    { id: 'qr', label: 'QR Code Generator', icon: 'qr', description: 'Create a QR code from a URL, text or contact information.', category: 'Testing' },
    { id: 'timestamp', label: 'Unix Timestamp Converter', icon: 'timestamp', description: 'Convert Unix timestamps to readable dates and back again.', category: 'Utilities' },
    { id: 'regex', label: 'Regex Tester', icon: 'regex', description: 'Test regular expressions and inspect matching results.', category: 'Testing' }
  ];
  readonly categories: { id: ToolCategory; label: string }[] = [
    { id: 'Security', label: 'Security' },
    { id: 'Encoding', label: 'Encoding' },
    { id: 'Utilities', label: 'Utilities' },
    { id: 'Testing', label: 'Testing' }
  ];

  activeTool: ToolId = 'jwt';
  searchTerm = '';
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
  private readonly onHashChange = () => this.selectToolFromHash();

  get filteredTools(): DeveloperTool[] {
    const query = this.searchTerm.trim().toLocaleLowerCase();
    if (!query) return this.tools;
    return this.tools.filter(tool =>
      `${tool.label} ${tool.description} ${tool.category} ${tool.id}`.toLocaleLowerCase().includes(query)
    );
  }

  get toolsByCategory(): { id: ToolCategory; label: string; tools: DeveloperTool[] }[] {
    return this.categories
      .map(category => ({
        ...category,
        tools: this.filteredTools.filter(tool => tool.category === category.id)
      }))
      .filter(category => category.tools.length > 0);
  }

  get activeToolLabel(): string {
    return this.tools.find(tool => tool.id === this.activeTool)?.label ?? 'Developer Tool';
  }

  ngOnInit(): void {
    this.selectToolFromHash();
    if (typeof window !== 'undefined') {
      window.addEventListener('hashchange', this.onHashChange);
    }
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('hashchange', this.onHashChange);
    }
  }

  private selectToolFromHash(): void {
    if (typeof window === 'undefined') return;

    const hashTools: Record<string, ToolId> = {
      'jwt-decoder': 'jwt',
      'guid-generator': 'guid',
      base64: 'base64',
      'password-generator': 'password',
      'qr-code': 'qr',
      'unix-timestamp': 'timestamp',
      'regex-tester': 'regex'
    };
    const selectedTool = hashTools[window.location.hash.slice(1)];
    if (!selectedTool) return;

    this.activeTool = selectedTool;
    setTimeout(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView(), 0);
  }

  selectTool(tool: ToolId): void {
    this.activeTool = tool;
    this.resetMessages();
    setTimeout(() => {
      const panel = document.getElementById(this.toolElementId(tool));
      panel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      panel?.focus({ preventScroll: true });
    }, 0);
  }

  pasteExample(): void {
    this.resetMessages();
    switch (this.activeTool) {
      case 'jwt':
        this.jwtInput = 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJkZW1vLXVzZXIiLCJyb2xlIjoiZGV2ZWxvcGVyIn0.example-signature';
        this.jwtHeader = '';
        this.jwtPayload = '';
        break;
      case 'guid':
        this.guidCount = 3;
        this.generateGuids();
        if (!this.toolError) this.toolStatus = 'Three example GUIDs generated.';
        return;
      case 'base64':
        this.base64Input = 'Bivzy developer tools';
        this.base64Output = '';
        break;
      case 'password':
        this.generatePassword();
        if (!this.toolError) this.toolStatus = 'Example password generated locally.';
        return;
      case 'qr':
        this.qrInput = 'https://format.bivzy.com/developer-tools';
        this.qrDataUrl = '';
        break;
      case 'timestamp':
        this.timestampDirection = 'to-date';
        this.timestampUnit = 'seconds';
        this.timestampInput = '1700000000';
        this.timestampOutput = '';
        break;
      case 'regex':
        this.regexPattern = '\\b\\w+\\b';
        this.regexFlags = 'g';
        this.regexInput = 'Bivzy makes developer tools simple.';
        this.regexOutput = '';
        break;
    }
    this.toolStatus = 'Example added. Run the tool to see the result.';
  }

  clearActiveTool(): void {
    this.resetMessages();
    switch (this.activeTool) {
      case 'jwt':
        this.jwtInput = '';
        this.jwtHeader = '';
        this.jwtPayload = '';
        break;
      case 'guid':
        this.guidOutput = '';
        break;
      case 'base64':
        this.base64Input = '';
        this.base64Output = '';
        break;
      case 'password':
        this.passwordOutput = '';
        break;
      case 'qr':
        this.qrInput = '';
        this.qrDataUrl = '';
        break;
      case 'timestamp':
        this.timestampInput = '';
        this.timestampDateInput = '';
        this.timestampOutput = '';
        break;
      case 'regex':
        this.regexPattern = '';
        this.regexInput = '';
        this.regexOutput = '';
        break;
    }
    this.toolStatus = 'Tool cleared.';
  }

  runActiveTool(): void {
    switch (this.activeTool) {
      case 'jwt': this.decodeJwt(); break;
      case 'guid': this.generateGuids(); break;
      case 'base64': this.convertBase64(); break;
      case 'password': this.generatePassword(); break;
      case 'qr': void this.generateQrCode(); break;
      case 'timestamp': this.convertTimestamp(); break;
      case 'regex': this.testRegex(); break;
    }
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardShortcuts(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      document.getElementById('developer-tool-search')?.focus();
    } else if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      this.runActiveTool();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.clearActiveTool();
    }
  }

  private toolElementId(tool: ToolId): string {
    return {
      jwt: 'jwt-decoder',
      guid: 'guid-generator',
      base64: 'base64',
      password: 'password-generator',
      qr: 'qr-code',
      timestamp: 'unix-timestamp',
      regex: 'regex-tester'
    }[tool];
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
    } finally {
      this.changeDetectorRef.markForCheck();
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
    } finally {
      this.changeDetectorRef.markForCheck();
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
