import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToolIconComponent } from './tool-icon.component';
import {
  Base64Action,
  DeveloperTool,
  ToolCategory,
  ToolId,
  TimestampDirection,
  TimestampUnit
} from './models/developer-tool';
import {
  DEVELOPER_TOOL_CATEGORIES,
  DEVELOPER_TOOLS,
  FEATURED_DEVELOPER_TOOLS
} from './data/developer-tools';
import { DeveloperToolsService } from './services/developer-tools.service';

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
  private readonly developerTools = inject(DeveloperToolsService);
  readonly featuredTools = FEATURED_DEVELOPER_TOOLS;
  readonly tools: DeveloperTool[] = DEVELOPER_TOOLS;
  readonly categories: { id: ToolCategory; label: string }[] =
    DEVELOPER_TOOL_CATEGORIES;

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
    try {
      const decoded = this.developerTools.decodeJwt(this.jwtInput);
      this.jwtHeader = decoded.header;
      this.jwtPayload = decoded.payload;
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
      this.guidOutput = this.developerTools.generateGuids(this.guidCount);
    } catch (error) {
      this.toolError = `Could not generate GUIDs: ${this.errorMessage(error)}`;
    }
  }

  convertBase64(): void {
    this.resetMessages();
    this.base64Output = '';
    try {
      this.base64Output = this.developerTools.convertBase64(
        this.base64Input,
        this.base64Action);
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

    try {
      this.passwordOutput = this.developerTools.generatePassword(
        this.passwordLength,
        this.includeLowercase,
        this.includeUppercase,
        this.includeNumbers,
        this.includeSymbols);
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
    try {
      this.timestampOutput = this.developerTools.convertTimestamp(
        this.timestampDirection,
        this.timestampUnit,
        this.timestampInput,
        this.timestampDateInput);
    } catch (error) {
      this.toolError = this.errorMessage(error);
    }
  }

  testRegex(): void {
    this.resetMessages();
    this.regexOutput = '';
    try {
      this.regexOutput = this.developerTools.testRegex(
        this.regexPattern,
        this.regexFlags,
        this.regexInput);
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

  private resetMessages(): void {
    this.toolError = '';
    this.toolStatus = '';
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Unknown error.';
  }
}
