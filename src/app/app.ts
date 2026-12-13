import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SEO_PAGES, SeoRouteData } from './app.routes';
import { SeoService } from './seo.service';
import { DeveloperToolsComponent } from './developer-tools.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, DeveloperToolsComponent],
  template: `
    <div class="container">
      <header>
        <div class="brand">
          <span class="logo">Bivzy Format</span>
          <span class="badge">100% Client-Side • Privacy First</span>
        </div>
        <nav aria-label="Primary navigation">
          <a href="/json-formatter">JSON Formatter</a>
          <a href="/sql-formatter">SQL Formatter</a>
          <a href="/json-to-csharp">JSON to C#</a>
          <a href="/developer-tools">Developer Tools</a>
          <a href="https://bivzy.com">Bivzy Home</a>
          <a href="https://invoice.bivzy.com">Invoice</a>
          <a href="https://hooks.bivzy.com">Hooks</a>
        </nav>
      </header>

      <main>
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="/">Home</a></li>
            <li *ngIf="seoData.page !== 'home'" aria-current="page">{{ seoData.breadcrumbLabel }}</li>
          </ol>
        </nav>

        <h1 class="page-title">{{ seoData.h1 }}</h1>

        <app-developer-tools *ngIf="seoData.page === 'tools'"></app-developer-tools>

        <section *ngIf="seoData.page !== 'tools'" class="formatter" aria-label="Online code formatter">
          <div class="toolbar">
            <div class="mode-switch">
              <button type="button" [attr.aria-pressed]="mode === 'json'" [class.active]="mode === 'json'" (click)="setMode('json')">JSON</button>
              <button type="button" [attr.aria-pressed]="mode === 'sql'" [class.active]="mode === 'sql'" (click)="setMode('sql')">SQL</button>
              <button type="button" [attr.aria-pressed]="mode === 'csharp'" [class.active]="mode === 'csharp'" (click)="setMode('csharp')">JSON &rarr; C#</button>
            </div>

            <div class="actions">
              <ng-container *ngIf="mode !== 'csharp'">
                <button type="button" class="btn-primary" (click)="beautify()">Format / Beautify</button>
                <button type="button" class="btn-secondary" (click)="minify()">Minify</button>
              </ng-container>

              <ng-container *ngIf="mode === 'csharp'">
                <label class="checkbox-label">
                  <input type="checkbox" [(ngModel)]="useJsonPropertyName" (change)="convertToCSharp()">
                  Add [JsonPropertyName]
                </label>
                <button type="button" class="btn-primary" (click)="convertToCSharp()">Generate C# Classes</button>
              </ng-container>

              <button type="button" class="btn-secondary" (click)="copyOutput()" [disabled]="!outputText">{{ copyText }}</button>
              <button type="button" class="btn-secondary" (click)="downloadOutput()" [disabled]="!outputText">Download</button>
              <button type="button" class="btn-danger" (click)="clearAll()" [disabled]="!inputText && !outputText">Clear</button>
            </div>
          </div>

          <div *ngIf="errorMessage" class="error-banner" role="alert">{{ errorMessage }}</div>
          <div *ngIf="statusMessage" class="status-banner" role="status">{{ statusMessage }}</div>

          <div class="editor-grid">
            <div class="pane">
              <label for="input-editor">{{ mode === 'csharp' ? 'Input (JSON)' : 'Input (' + mode.toUpperCase() + ')' }}</label>
              <textarea
                id="input-editor"
                [(ngModel)]="inputText"
                (ngModelChange)="onInputChange($event)"
                [placeholder]="mode === 'csharp'
                  ? 'Paste JSON to generate C# classes...'
                  : mode === 'sql'
                    ? 'Paste your SQL query here...'
                    : 'Paste your JSON here...'"
                spellcheck="false"></textarea>
            </div>

            <div class="pane">
              <label for="output-editor">{{ mode === 'csharp' ? 'Generated C# Classes (.NET)' : 'Formatted Output' }}</label>
              <textarea
                id="output-editor"
                [value]="outputText"
                readonly
                [placeholder]="mode === 'csharp' ? 'Generated C# classes will appear here...' : mode === 'sql' ? 'Formatted SQL will appear here...' : 'Formatted JSON will appear here...'"
                spellcheck="false"></textarea>
            </div>
          </div>
        </section>

        <article class="seo-content">
          <p>{{ seoData.introduction }}</p>

          <ng-container *ngIf="seoData.features as features">
            <section aria-labelledby="features-heading">
              <h2 id="features-heading">Features</h2>
              <ul>
                <li *ngFor="let feature of features">{{ feature }}</li>
              </ul>
            </section>
            <section aria-labelledby="why-bivzy-heading">
              <h2 id="why-bivzy-heading">Why Use Bivzy Format?</h2>
              <p>{{ seoData.whyText }}</p>
            </section>
          </ng-container>

          <ng-container *ngIf="seoData.benefits as benefits">
            <section aria-labelledby="benefits-heading">
              <h2 id="benefits-heading">{{ seoData.benefitsHeading }}</h2>
              <ul>
                <li *ngFor="let benefit of benefits">{{ benefit }}</li>
              </ul>
            </section>
          </ng-container>

          <section *ngIf="seoData.supportedItems as supportedItems" aria-labelledby="supported-heading">
            <h2 id="supported-heading">Supported SQL Statements</h2>
            <ul>
              <li *ngFor="let item of supportedItems">{{ item }}</li>
            </ul>
          </section>

          <section *ngIf="seoData.steps as steps" aria-labelledby="steps-heading">
            <h2 id="steps-heading">{{ seoData.stepsHeading }}</h2>
            <ol>
              <li *ngFor="let step of steps">{{ step }}</li>
            </ol>
          </section>

          <section *ngIf="seoData.faqs as faqs" class="faq-section" aria-labelledby="faq-heading">
            <h2 id="faq-heading">Frequently Asked Questions</h2>
            <div *ngFor="let faq of faqs" class="faq-item">
              <h3>{{ faq.question }}</h3>
              <p>{{ faq.answer }}</p>
            </div>
          </section>
        </article>

        <section class="related-tools" aria-labelledby="related-tools-heading">
          <h2 id="related-tools-heading">Related Tools</h2>
          <ul>
            <li><a href="/json-formatter">Free JSON Formatter and Beautifier</a></li>
            <li><a href="/sql-formatter">Free SQL Formatter and Beautifier</a></li>
            <li><a href="/json-to-csharp">JSON to C# Class Converter</a></li>
            <li><a href="/developer-tools">Free Online Developer Tools</a></li>
          </ul>
        </section>
      </main>

      <footer>
        <p>Bivzy Format - free, private, browser-based developer tools.</p>
        <nav aria-label="Formatter pages">
          <a href="/">Home</a>
          <a href="/json-formatter">JSON Formatter</a>
          <a href="/sql-formatter">SQL Formatter</a>
          <a href="/json-to-csharp">JSON to C# Converter</a>
          <a href="/developer-tools">Developer Tools</a>
        </nav>
      </footer>
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; background: #0a0a0a; color: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .container { max-width: 1200px; margin: 0 auto; padding: 0 20px 40px; }
    header { display: flex; justify-content: space-between; align-items: center; padding: 20px 0; border-bottom: 1px solid #222; flex-wrap: wrap; gap: 12px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .logo { font-size: 1.4rem; font-weight: 700; color: #ff9800; }
    .badge { font-size: 0.75rem; background: #1a1a1a; border: 1px solid #333; color: #aaa; padding: 4px 10px; border-radius: 20px; }
    nav a { color: #ccc; text-decoration: none; margin-left: 18px; font-size: 0.9rem; }
    nav a:hover { color: #ff9800; }
    main { display: block; }
    .breadcrumbs ol { display: flex; gap: 8px; list-style: none; padding: 0; margin: 18px 0 0; color: #aaa; font-size: 0.85rem; }
    .breadcrumbs li + li::before { content: "/"; margin-right: 8px; color: #666; }
    .breadcrumbs a, footer a, .related-tools a { color: #ffb74d; }
    .page-title { color: #f5f5f5; font-size: 1.8rem; line-height: 1.3; margin: 16px 0 24px; }
    .toolbar { display: flex; justify-content: space-between; align-items: center; margin: 20px 0; flex-wrap: wrap; gap: 12px; }
    .mode-switch button { background: #141414; color: #aaa; border: 1px solid #333; padding: 8px 18px; cursor: pointer; font-weight: 600; }
    .mode-switch button:first-child { border-radius: 6px 0 0 6px; }
    .mode-switch button:last-child { border-radius: 0 6px 6px 0; }
    .mode-switch button.active { background: #ff9800; color: #000; border-color: #ff9800; }
    .actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .checkbox-label { display: flex; align-items: center; gap: 6px; font-size: 0.85rem; color: #ccc; margin-right: 6px; cursor: pointer; }
    .actions button { padding: 8px 14px; border-radius: 6px; border: none; font-weight: 600; cursor: pointer; }
    button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 3px solid rgba(255, 152, 0, 0.45); outline-offset: 2px; }
    button:disabled { opacity: 0.45; cursor: not-allowed; }
    .btn-primary { background: #ff9800; color: #000; }
    .btn-primary:hover { background: #e68900; }
    .btn-secondary { background: #1e1e1e; color: #eee; border: 1px solid #333 !important; }
    .btn-secondary:hover { border-color: #ff9800 !important; }
    .btn-danger { background: #2a1212; color: #ff6b6b; border: 1px solid #5c2222 !important; }
    .error-banner { background: #2b1111; border: 1px solid #ff4d4d; color: #ff9999; padding: 12px 16px; border-radius: 6px; margin-bottom: 16px; font-family: monospace; }
    .status-banner { background: #102414; border: 1px solid #3a7a43; color: #9edaa5; padding: 10px 16px; border-radius: 6px; margin-bottom: 16px; }
    .editor-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .seo-content, .related-tools { margin-top: 40px; padding-top: 24px; border-top: 1px solid #222; color: #ccc; line-height: 1.7; }
    .seo-content h2, .related-tools h2 { color: #f5f5f5; font-size: 1.5rem; }
    .seo-content ul, .seo-content ol, .related-tools ul { padding-left: 24px; }
    .faq-item { margin: 16px 0; }
    .faq-item h3 { color: #f5f5f5; font-size: 1.05rem; margin-bottom: 4px; }
    footer { border-top: 1px solid #222; margin-top: 40px; padding: 20px 0; color: #aaa; font-size: 0.9rem; }
    footer nav { display: flex; flex-wrap: wrap; gap: 8px 20px; }
    footer nav a { margin-left: 0; }
    @media (max-width: 768px) {
      .container { padding: 0 12px 24px; }
      header { align-items: flex-start; }
      nav { width: 100%; display: flex; flex-wrap: wrap; }
      nav a { margin: 0 18px 0 0; }
      .toolbar { align-items: stretch; }
      .mode-switch, .actions { width: 100%; }
      .mode-switch { display: grid; grid-template-columns: repeat(3, 1fr); }
      .mode-switch button { padding: 8px 6px; }
      .actions { align-items: center; }
      .actions button { flex: 1 1 auto; }
      .editor-grid { grid-template-columns: 1fr; }
      textarea { height: 360px; }
    }
    .pane { display: flex; flex-direction: column; }
    .pane > label { font-size: 0.85rem; color: #999; margin-bottom: 8px; font-weight: 600; }
    textarea { height: 520px; background: #121212; color: #e5e5e5; border: 1px solid #2a2a2a; border-radius: 8px; padding: 14px; font-family: "Fira Code", Consolas, monospace; font-size: 0.92rem; line-height: 1.5; resize: vertical; }
    textarea:focus { outline: none; border-color: #ff9800; }
  `]
})
export class App implements OnInit {
  private readonly router = inject(Router);
  private readonly seoService = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  seoData = SEO_PAGES.home;
  mode: 'json' | 'sql' | 'csharp' = 'json';
  inputText = '';
  outputText = '';
  errorMessage = '';
  statusMessage = '';
  copyText = 'Copy Output';
  useJsonPropertyName = true;
  private csharpClassNames = new Set<string>();

  ngOnInit(): void {
    this.updateRouteState();
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.updateRouteState());
  }

  private updateRouteState(): void {
    const data = this.router.routerState.snapshot.root.firstChild?.data as SeoRouteData | undefined;
    if (!data) return;

    this.seoData = data;
    this.mode = data.mode;
    const path = this.router.url.split('?')[0].replace(/^\/|\/$/g, '');
    this.seoService.update(data, path);
  }

  setMode(selected: 'json' | 'sql' | 'csharp') {
    this.mode = selected;
    this.errorMessage = '';
    this.statusMessage = '';
    this.copyText = 'Copy Output';
    this.outputText = '';
  }

  onInputChange(value: string) {
    this.inputText = value;
    this.outputText = '';
    this.errorMessage = '';
    this.statusMessage = '';
    this.copyText = 'Copy Output';
  }

  async beautify() {
    this.errorMessage = '';
    this.statusMessage = '';
    if (!this.inputText.trim()) return;
    try {
      if (this.mode === 'json') {
        this.outputText = JSON.stringify(JSON.parse(this.inputText), null, 2);
      } else if (this.mode === 'sql') {
        const { format: formatSql } = await import('sql-formatter');
        const formatted = formatSql(this.inputText, { language: 'tsql' });
        this.outputText = formatted.trim() ? formatted : this.inputText.trim();
      }
    } catch (err: any) {
      this.errorMessage = `Syntax Error: ${err.message}`;
    }
  }

  minify() {
    this.errorMessage = '';
    this.statusMessage = '';
    if (!this.inputText.trim()) return;
    try {
      if (this.mode === 'json') {
        this.outputText = JSON.stringify(JSON.parse(this.inputText));
      } else if (this.mode === 'sql') {
        this.outputText = this.minifySql(this.inputText);
      }
    } catch (err: any) {
      this.errorMessage = `Syntax Error: ${err.message}`;
    }
  }

  convertToCSharp() {
    this.errorMessage = '';
    this.statusMessage = '';
    this.csharpClassNames.clear();
    if (!this.inputText.trim()) return;
    try {
      const parsed = JSON.parse(this.inputText);
      const classes: string[] = [];
      const rootObj = Array.isArray(parsed)
        ? this.mergeObjects(parsed)
        : parsed;
      if (typeof rootObj !== 'object' || rootObj === null) {
        this.errorMessage = 'JSON root must be an object or array of objects.';
        return;
      }
      this.generateClass('RootObject', rootObj, classes);
      const header = this.useJsonPropertyName
        ? 'using System;\nusing System.Collections.Generic;\nusing System.Text.Json.Serialization;\n\n'
        : 'using System;\nusing System.Collections.Generic;\n\n';
      this.outputText = header + classes.reverse().join('\n\n');
    } catch (err: any) {
      this.errorMessage = `Invalid JSON: ${err.message}`;
    }
  }

  private generateClass(className: string, obj: Record<string, any>, classes: string[]): string {
    const uniqueName = this.getUniqueClassName(className);
    const lines: string[] = [`public class ${uniqueName}`, `{`];
    const propertyNames = new Set<string>();
    for (const [key, value] of Object.entries(obj)) {
      let propName = this.toPascalCase(key);
      while (propertyNames.has(propName)) propName += 'Property';
      propertyNames.add(propName);
      const csharpType = this.resolveCSharpType(propName, value, classes);
      if (this.useJsonPropertyName) {
        const escapedKey = key.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
        lines.push(`    [JsonPropertyName("${escapedKey}")]`);
      }
      lines.push(`    public ${csharpType} ${propName} { get; set; }`, '');
    }
    if (lines[lines.length - 1] === '') lines.pop();
    lines.push(`}`);
    classes.push(lines.join('\n'));
    return uniqueName;
  }

  private resolveCSharpType(propName: string, value: any, classes: string[]): string {
    if (value === null) return 'object?';
    if (typeof value === 'boolean') return 'bool';
    if (typeof value === 'number') {
      return Number.isInteger(value) ? (value > 2147483647 ? 'long' : 'int') : 'decimal';
    }
    if (typeof value === 'string') {
      return /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/.test(value) ? 'DateTime' : 'string';
    }
    if (Array.isArray(value)) {
      if (value.length === 0) return 'List<object>';
      const nonNullItems = value.filter(item => item !== null);
      if (nonNullItems.length === 0) return 'List<object>';
      const firstItem = nonNullItems[0];
      if (typeof firstItem === 'object' && firstItem !== null && !Array.isArray(firstItem)) {
        const merged = this.mergeObjects(nonNullItems);
        const singularName = propName.endsWith('s') && propName.length > 1 ? propName.slice(0, -1) : `${propName}Item`;
        const generatedName = this.generateClass(singularName, merged, classes);
        return `List<${generatedName}>`;
      }
      const itemTypes = new Set(nonNullItems.map(item =>
        this.resolveCSharpType(propName, item, classes)));
      if (itemTypes.size === 1) {
        return `List<${Array.from(itemTypes)[0]}>`;
      }
      return 'List<object>';
    }
    if (typeof value === 'object') {
      return this.generateClass(propName, value, classes);
    }
    return 'object';
  }

  private mergeObjects(items: any[]): Record<string, any> {
    const merged: Record<string, any[]> = {};
    for (const item of items) {
      if (typeof item !== 'object' || item === null || Array.isArray(item)) continue;
      for (const [key, value] of Object.entries(item)) {
        if (!merged[key]) merged[key] = [];
        merged[key].push(value);
      }
    }

    const result: Record<string, any> = {};
    for (const [key, values] of Object.entries(merged)) {
      result[key] = values.every(value => value === null)
        ? null
        : this.mergeSampleValues(values.filter(value => value !== null));
    }
    return result;
  }

  private mergeSampleValues(values: any[]): any {
    if (values.length === 0) return null;
    const first = values[0];
    if (Array.isArray(first)) {
      return values.reduce((combined: any[], value) =>
        combined.concat(Array.isArray(value) ? value : [value]), []);
    }
    if (typeof first === 'object' && first !== null) {
      return this.mergeObjects(values);
    }
    return first;
  }

  private getUniqueClassName(className: string): string {
    if (!this.csharpClassNames.has(className)) {
      this.csharpClassNames.add(className);
      return className;
    }
    let suffix = 2;
    let candidate = `${className}${suffix}`;
    while (this.csharpClassNames.has(candidate)) {
      suffix++;
      candidate = `${className}${suffix}`;
    }
    this.csharpClassNames.add(candidate);
    return candidate;
  }

  private minifySql(sql: string): string {
    let output = '';
    for (let i = 0; i < sql.length;) {
      if (sql.startsWith('--', i)) {
        i += 2;
        while (i < sql.length && sql[i] !== '\n' && sql[i] !== '\r') i++;
        continue;
      }
      if (sql.startsWith('/*', i)) {
        i += 2;
        let depth = 1;
        while (i < sql.length && depth > 0) {
          if (sql.startsWith('/*', i)) {
            depth++;
            i += 2;
          } else if (sql.startsWith('*/', i)) {
            depth--;
            i += 2;
          } else {
            i++;
          }
        }
        continue;
      }
      const char = sql[i];
      if (char === "'" || char === '"' || char === '`') {
        const quote = char;
        output += quote;
        i++;
        while (i < sql.length) {
          output += sql[i];
          if (sql[i] === quote) {
            if (sql[i + 1] === quote) {
              output += sql[++i];
              i++;
              continue;
            }
            i++;
            break;
          }
          i++;
        }
        continue;
      }
      if (char === '[') {
        output += '[';
        i++;
        while (i < sql.length) {
          output += sql[i];
          if (sql[i] === ']') {
            i++;
            break;
          }
          i++;
        }
        continue;
      }
      if (/\s/.test(char)) {
        if (output && !/\s$/.test(output) && !/[([,.;]\s*$/.test(output)) {
          output += ' ';
        }
        i++;
        continue;
      }
      output += char;
      i++;
    }
    return output
      .replace(/\s+/g, ' ')
      .replace(/\s+([),;])/g, '$1')
      .replace(/([(,])\s+/g, '$1')
      .replace(/\s+([.=])/g, '$1')
      .replace(/([.=])\s+/g, '$1')
      .trim();
  }

  async copyOutput() {
    if (!this.outputText) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(this.outputText);
      } else if (typeof document !== 'undefined') {
        const temporary = document.createElement('textarea');
        temporary.value = this.outputText;
        temporary.style.position = 'fixed';
        temporary.style.opacity = '0';
        document.body.appendChild(temporary);
        temporary.select();
        document.execCommand('copy');
        temporary.remove();
      }
      this.copyText = 'Copied!';
      this.statusMessage = 'Output copied to clipboard.';
    } catch {
      this.errorMessage = 'Could not copy the output. Select the output text and copy it manually.';
    }
  }

  downloadOutput(): void {
    if (!this.outputText) return;

    const objectUrl = URL.createObjectURL(new Blob([this.outputText], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = this.mode === 'csharp'
      ? 'generated.cs'
      : this.mode === 'sql'
        ? 'formatted.sql'
        : 'formatted.json';
    document.body.appendChild(link);
    try {
      link.click();
      this.statusMessage = 'Output downloaded.';
      this.errorMessage = '';
    } catch {
      this.errorMessage = 'Could not download the output. Copy the output text instead.';
    } finally {
      link.remove();
      URL.revokeObjectURL(objectUrl);
    }
  }

  clearAll() {
    this.inputText = '';
    this.outputText = '';
    this.errorMessage = '';
    this.statusMessage = '';
    this.copyText = 'Copy Output';
  }

  private toPascalCase(str: string): string {
    const cleaned = str.replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '');
    if (!cleaned) return 'Property';
    const result = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    return /^\d/.test(result) ? `Prop${result}` : result;
  }
}
