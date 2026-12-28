import { ChangeDetectorRef, Component, DestroyRef, HostListener, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterOutlet, RouterLink, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SEO_PAGES, SeoRouteData } from './seo-pages';
import { SeoService } from './seo.service';
import { DeveloperToolsComponent } from './developer-tools.component';
import { ToolIconComponent, ToolIconName } from './tool-icon.component';
import type { SqlLanguage } from 'sql-formatter';
import { FormatterService } from './services/formatter.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, DeveloperToolsComponent, ToolIconComponent],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly router = inject(Router);
  private readonly seoService = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly formatter = inject(FormatterService);
  private copyResetTimer: ReturnType<typeof setTimeout> | null = null;

  seoData: SeoRouteData = SEO_PAGES.home;
  mode: 'json' | 'sql' | 'csharp' = 'json';
  sqlDialect: SqlLanguage = 'tsql';
  readonly sqlDialects: { value: SqlLanguage; label: string }[] = [
    { value: 'tsql', label: 'T-SQL' },
    { value: 'postgresql', label: 'PostgreSQL' },
    { value: 'mysql', label: 'MySQL' },
    { value: 'sqlite', label: 'SQLite' },
    { value: 'bigquery', label: 'BigQuery' },
    { value: 'spark', label: 'Spark SQL' },
    { value: 'redshift', label: 'Redshift' },
    { value: 'snowflake', label: 'Snowflake' },
    { value: 'db2', label: 'DB2' },
    { value: 'plsql', label: 'PL/SQL' },
    { value: 'n1ql', label: 'N1QL' },
    { value: 'hive', label: 'Hive' },
    { value: 'duckdb', label: 'DuckDB' },
    { value: 'mariadb', label: 'MariaDB' },
    { value: 'trino', label: 'Trino' },
    { value: 'clickhouse', label: 'ClickHouse' },
    { value: 'singlestoredb', label: 'SingleStore' },
    { value: 'tidb', label: 'TiDB' },
    { value: 'db2i', label: 'DB2 i' }
  ];
  inputText = '';
  outputText = '';
  errorMessage = '';
  statusMessage = '';
  copyText = 'Copy Output';
  isProcessing = false;
  isMenuOpen = false;
  useJsonPropertyName = true;
  readonly popularTools: { title: string; icon: ToolIconName; description: string; href: string }[] = [
    { title: 'JSON Formatter', icon: 'json', description: 'Beautify and minify JSON while validating its syntax in your browser.', href: '/json-formatter' },
    { title: 'SQL Formatter', icon: 'sql', description: 'Format SQL queries for clearer reading and easier maintenance.', href: '/sql-formatter' },
    { title: 'JSON Validator', icon: 'json', description: 'Check JSON syntax and get a readable result with the JSON formatter.', href: '/json-validator' },
    { title: 'JWT Decoder', icon: 'jwt', description: 'Decode JWT headers and payloads locally while inspecting API authentication tokens.', href: 'https://tools.bivzy.com/jwt-decoder' },
    { title: 'GUID Generator', icon: 'guid', description: 'Generate random GUIDs and UUIDs for .NET, SQL Server and distributed applications.', href: 'https://tools.bivzy.com/guid-generator' },
    { title: 'Base64 Encoder / Decoder', icon: 'base64', description: 'Encode or decode Base64 strings directly in your browser.', href: 'https://tools.bivzy.com/base64-encoder' },
    { title: 'Regex Tester', icon: 'regex', description: 'Test regular expressions with clear, live matching results.', href: 'https://tools.bivzy.com/regex-tester' }
  ];
  readonly relatedToolCards = [
    { title: 'JSON Formatter', description: 'Beautify and minify JSON while checking its syntax.', href: '/json-formatter' },
    { title: 'SQL Formatter', description: 'Format SQL queries for clearer reading and maintenance.', href: '/sql-formatter' },
    { title: 'JSON to C# Converter', description: 'Generate C# classes from a JSON sample.', href: '/json-to-csharp' },
    { title: 'JSON Validator', description: 'Validate JSON syntax and review clear error feedback.', href: '/json-validator' },
    { title: 'JWT Decoder', description: 'Inspect JWT headers and payloads locally.', href: 'https://tools.bivzy.com/jwt-decoder' },
    { title: 'GUID Generator', description: 'Create cryptographically random version 4 GUIDs.', href: 'https://tools.bivzy.com/guid-generator' },
    { title: 'Base64 Encoder / Decoder', description: 'Encode or decode text directly in your browser.', href: 'https://tools.bivzy.com/base64-encoder' },
    { title: 'Password Generator', description: 'Generate strong passwords with customizable character sets.', href: 'https://tools.bivzy.com/password-generator' },
    { title: 'QR Code Generator', description: 'Create QR codes from URLs, text and contact details.', href: 'https://tools.bivzy.com/qr-code-generator' },
    { title: 'Unix Timestamp Converter', description: 'Convert Unix timestamps to readable dates and back.', href: 'https://tools.bivzy.com/unix-timestamp-converter' },
    { title: 'Regex Tester', description: 'Test regular expressions and inspect matching results.', href: 'https://tools.bivzy.com/regex-tester' }
  ];
  readonly seoGuides = [
    { title: 'What Is a JWT?', description: 'Understand JWT structure, claims and the difference between decoding and verification.', href: '/what-is-jwt' },
    { title: 'JWT Decoder Online', description: 'Learn how to inspect a JWT header and payload without treating decoded claims as verified.', href: '/jwt-decoder' },
    { title: 'UUID vs GUID', description: 'Compare the terminology, common formats and version choices for UUIDs and GUIDs.', href: '/uuid-vs-guid' },
    { title: 'Online GUID Generator', description: 'Generate random version 4 identifiers in your browser.', href: '/guid-generator' },
    { title: 'Base64 Encoder & Decoder', description: 'Encode or decode text and learn why Base64 is not encryption.', href: '/base64-encoder' },
    { title: 'Secure Password Generator', description: 'Choose a password length and character set with practical safety tips.', href: '/password-generator' },
    { title: 'QR Code Generator', description: 'Create a downloadable QR code from a URL or text.', href: '/qr-code-generator' },
    { title: 'Unix Timestamp Converter', description: 'Convert epoch timestamps and dates while accounting for seconds and milliseconds.', href: '/unix-timestamp-converter' },
    { title: 'Regex Tester', description: 'Try regular expressions against sample text and review important edge cases.', href: '/regex-tester' }
  ];

  get inputLineCount(): number {
    return this.lineCount(this.inputText);
  }

  get outputLineCount(): number {
    return this.lineCount(this.outputText);
  }

  private lineCount(value: string): number {
    return value ? value.split(/\r\n|\r|\n/).length : 0;
  }

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => {
      if (this.copyResetTimer) clearTimeout(this.copyResetTimer);
    });
    this.updateRouteState();
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.updateRouteState());
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  @HostListener('document:keydown', ['$event'])
  handleFormatterShortcuts(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest?.('#formatter') || this.isProcessing) return;

    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      if (this.mode === 'csharp') this.convertToCSharp();
      else void this.beautify();
    } else if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'm') {
      event.preventDefault();
      if (this.mode !== 'csharp') this.minify();
    } else if (event.key === 'Escape' && (this.inputText || this.outputText)) {
      event.preventDefault();
      this.clearAll();
    }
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
    this.resetCopyFeedback();
    this.outputText = '';
  }

  onModeTabKeydown(event: KeyboardEvent, current: 'json' | 'sql' | 'csharp'): void {
    const modes = ['json', 'sql', 'csharp'] as const;
    const currentIndex = modes.indexOf(current);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % modes.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex + modes.length - 1) % modes.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = modes.length - 1;
    else return;

    event.preventDefault();
    const nextMode = modes[nextIndex];
    this.setMode(nextMode);
    if (typeof document !== 'undefined') document.getElementById(`mode-${nextMode}-tab`)?.focus();
  }

  activateTool(selected: 'json' | 'sql' | 'csharp'): void {
    this.setMode(selected);
    if (typeof document === 'undefined') return;
    document.getElementById('formatter')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    document.getElementById('input-editor')?.focus();
  }

  pasteExample(): void {
    const examples = {
      json: '{"name":"Ada Lovelace","role":"developer","active":true,"skills":["JSON","TypeScript"]}',
      sql: 'SELECT u.Id, u.Name, u.Email FROM Users AS u WHERE u.IsActive = 1 ORDER BY u.Name;',
      csharp: '{"id":42,"name":"Ada Lovelace","isActive":true,"address":{"city":"London","country":"UK"},"skills":["C#","JSON"]}'
    };
    this.onInputChange(examples[this.mode]);
    this.statusMessage = `${this.mode === 'csharp' ? 'JSON for C#' : this.mode.toUpperCase()} example added.`;
  }

  async importFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      this.errorMessage = 'Choose a file smaller than 10 MB.';
      input.value = '';
      return;
    }

    try {
      const extension = file.name.split('.').pop()?.toLocaleLowerCase();
      if (extension === 'sql') this.setMode('sql');
      else if (extension === 'json') this.setMode('json');
      const text = await file.text();
      this.onInputChange(text);
      this.statusMessage = `Loaded ${file.name}.`;
    } catch (error) {
      this.errorMessage = `Could not read the file: ${this.getErrorMessage(error)}`;
    } finally {
      input.value = '';
      this.changeDetectorRef.markForCheck();
    }
  }

  onInputChange(value: string) {
    this.inputText = value;
    this.outputText = '';
    this.errorMessage = '';
    this.statusMessage = '';
    this.resetCopyFeedback();
  }

  async beautify() {
    this.errorMessage = '';
    this.statusMessage = '';
    if (!this.inputText.trim()) return;
    this.isProcessing = true;
    try {
      if (this.mode === 'json') {
        this.outputText = this.formatter.formatJson(this.inputText);
      } else if (this.mode === 'sql') {
        this.outputText = await this.formatter.formatSql(this.inputText, this.sqlDialect);
      }
      this.statusMessage = this.seoData.page === 'validator'
        ? 'JSON validated successfully.'
        : `${this.mode === 'sql' ? 'SQL' : 'JSON'} formatted successfully.`;
    } catch (error) {
      this.outputText = '';
      this.errorMessage = `Syntax Error: ${this.getErrorMessage(error)}`;
    } finally {
      this.isProcessing = false;
      this.changeDetectorRef.markForCheck();
    }
  }

  minify() {
    this.errorMessage = '';
    this.statusMessage = '';
    if (!this.inputText.trim()) return;
    try {
      if (this.mode === 'json') {
        this.outputText = this.formatter.minifyJson(this.inputText);
      } else if (this.mode === 'sql') {
        this.outputText = this.formatter.minifySql(this.inputText);
      }
      this.statusMessage = `${this.mode === 'sql' ? 'SQL' : 'JSON'} minified successfully.`;
    } catch (error) {
      this.outputText = '';
      this.errorMessage = `Syntax Error: ${this.getErrorMessage(error)}`;
    }
  }

  convertToCSharp() {
    this.errorMessage = '';
    this.statusMessage = '';
    if (!this.inputText.trim()) return;
    try {
      this.outputText = this.formatter.convertJsonToCSharp(
        this.inputText,
        this.useJsonPropertyName);
      this.statusMessage = 'C# classes generated successfully.';
    } catch (error) {
      this.errorMessage = `Invalid JSON: ${this.getErrorMessage(error)}`;
    }
  }

  async copyOutput() {
    if (!this.outputText) return;
    this.errorMessage = '';
    this.statusMessage = '';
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
        let copied = false;
        try {
          copied = document.execCommand('copy');
        } finally {
          temporary.remove();
        }
        if (!copied) throw new Error('Clipboard access was denied.');
      } else {
        throw new Error('Clipboard access is unavailable.');
      }
      this.copyText = 'Copied!';
      this.statusMessage = 'Output copied to clipboard.';
      if (this.copyResetTimer) clearTimeout(this.copyResetTimer);
      this.copyResetTimer = setTimeout(() => {
        this.copyText = 'Copy Output';
        this.copyResetTimer = null;
        this.changeDetectorRef.markForCheck();
      }, 1800);
    } catch (error) {
      this.errorMessage = `Could not copy the output: ${this.getErrorMessage(error)}`;
    } finally {
      this.changeDetectorRef.markForCheck();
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
    this.resetCopyFeedback();
  }

  private resetCopyFeedback(): void {
    if (this.copyResetTimer) clearTimeout(this.copyResetTimer);
    this.copyResetTimer = null;
    this.copyText = 'Copy Output';
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Unknown error.';
  }

}
