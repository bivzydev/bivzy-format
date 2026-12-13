import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { format as formatSql } from 'sql-formatter';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <header>
        <div class="brand">
          <span class="logo">Bivzy Format</span>
          <span class="badge">100% Client-Side • Privacy First</span>
        </div>
        <nav>
          <a href="https://bivzy.com">Bivzy Home</a>
          <a href="https://invoice.bivzy.com">Invoice</a>
          <a href="https://hooks.bivzy.com">Hooks</a>
        </nav>
      </header>

      <div class="toolbar">
        <div class="mode-switch">
          <button [class.active]="mode === 'json'" (click)="setMode('json')">JSON</button>
          <button [class.active]="mode === 'sql'" (click)="setMode('sql')">SQL</button>
          <button [class.active]="mode === 'csharp'" (click)="setMode('csharp')">JSON &rarr; C#</button>
        </div>

        <div class="actions">
          <ng-container *ngIf="mode !== 'csharp'">
            <button class="btn-primary" (click)="beautify()">Format / Beautify</button>
            <button class="btn-secondary" (click)="minify()">Minify</button>
          </ng-container>

          <ng-container *ngIf="mode === 'csharp'">
            <label class="checkbox-label">
              <input type="checkbox" [(ngModel)]="useJsonPropertyName" (change)="convertToCSharp()">
              Add [JsonPropertyName]
            </label>
            <button class="btn-primary" (click)="convertToCSharp()">Generate C# Classes</button>
          </ng-container>

          <!-- <button class="btn-secondary" (click)="loadSample()">Sample</button>
          <button class="btn-secondary" (click)="copyOutput()">{{ copyText }}</button>
          <button class="btn-danger" (click)="clearAll()">Clear</button> -->
        </div>
      </div>

      <div *ngIf="errorMessage" class="error-banner">{{ errorMessage }}</div>

      <div class="editor-grid">
        <div class="pane">
          <label>{{ mode === 'csharp' ? 'Input (JSON)' : 'Input (' + mode.toUpperCase() + ')' }}</label>
          <textarea
            [(ngModel)]="inputText"
            [placeholder]="mode === 'csharp' ? 'Paste your JSON payload to generate C# POCOs...' : 'Paste your raw JSON or SQL here...'"
            spellcheck="false"></textarea>
        </div>

        <div class="pane">
          <label>{{ mode === 'csharp' ? 'Generated C# Classes (.NET)' : 'Formatted Output' }}</label>
          <textarea
            [value]="outputText"
            readonly
            placeholder="Result will appear here..."
            spellcheck="false"></textarea>
        </div>
      </div>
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
    .toolbar { display: flex; justify-content: space-between; align-items: center; margin: 20px 0; flex-wrap: wrap; gap: 12px; }
    .mode-switch button { background: #141414; color: #aaa; border: 1px solid #333; padding: 8px 18px; cursor: pointer; font-weight: 600; }
    .mode-switch button:first-child { border-radius: 6px 0 0 6px; }
    .mode-switch button:last-child { border-radius: 0 6px 6px 0; }
    .mode-switch button.active { background: #ff9800; color: #000; border-color: #ff9800; }
    .actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .checkbox-label { display: flex; align-items: center; gap: 6px; font-size: 0.85rem; color: #ccc; margin-right: 6px; cursor: pointer; }
    .actions button { padding: 8px 14px; border-radius: 6px; border: none; font-weight: 600; cursor: pointer; }
    .btn-primary { background: #ff9800; color: #000; }
    .btn-primary:hover { background: #e68900; }
    .btn-secondary { background: #1e1e1e; color: #eee; border: 1px solid #333 !important; }
    .btn-secondary:hover { border-color: #ff9800 !important; }
    .btn-danger { background: #2a1212; color: #ff6b6b; border: 1px solid #5c2222 !important; }
    .error-banner { background: #2b1111; border: 1px solid #ff4d4d; color: #ff9999; padding: 12px 16px; border-radius: 6px; margin-bottom: 16px; font-family: monospace; }
    .editor-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    @media (max-width: 768px) { .editor-grid { grid-template-columns: 1fr; } }
    .pane { display: flex; flex-direction: column; }
    .pane > label { font-size: 0.85rem; color: #999; margin-bottom: 8px; font-weight: 600; }
    textarea { height: 520px; background: #121212; color: #e5e5e5; border: 1px solid #2a2a2a; border-radius: 8px; padding: 14px; font-family: "Fira Code", Consolas, monospace; font-size: 0.92rem; line-height: 1.5; resize: vertical; }
    textarea:focus { outline: none; border-color: #ff9800; }
  `]
})
export class App {
  mode: 'json' | 'sql' | 'csharp' = 'json';
  inputText = '';
  outputText = '';
  errorMessage = '';
  copyText = 'Copy Output';
  useJsonPropertyName = true;

  setMode(selected: 'json' | 'sql' | 'csharp') {
    this.mode = selected;
    this.errorMessage = '';
    if (this.inputText.trim()) {
      if (selected === 'csharp') this.convertToCSharp();
      else this.beautify();
    }
  }

  beautify() {
    this.errorMessage = '';
    if (!this.inputText.trim()) return;
    try {
      if (this.mode === 'json') {
        this.outputText = JSON.stringify(JSON.parse(this.inputText), null, 2);
      } else if (this.mode === 'sql') {
        this.outputText = formatSql(this.inputText, { language: 'tsql' });
      }
    } catch (err: any) {
      this.errorMessage = `Syntax Error: ${err.message}`;
    }
  }

  minify() {
    this.errorMessage = '';
    if (!this.inputText.trim()) return;
    try {
      if (this.mode === 'json') {
        this.outputText = JSON.stringify(JSON.parse(this.inputText));
      } else if (this.mode === 'sql') {
        this.outputText = this.inputText.replace(/\s+/g, ' ').trim();
      }
    } catch (err: any) {
      this.errorMessage = `Syntax Error: ${err.message}`;
    }
  }

  convertToCSharp() {
    this.errorMessage = '';
    if (!this.inputText.trim()) return;
    try {
      const parsed = JSON.parse(this.inputText);
      const classes: string[] = [];
      const rootObj = Array.isArray(parsed) ? (parsed[0] || {}) : parsed;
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

  private generateClass(className: string, obj: Record<string, any>, classes: string[]) {
    const lines: string[] = [`public class ${className}`, `{`];
    for (const [key, value] of Object.entries(obj)) {
      const propName = this.toPascalCase(key);
      const csharpType = this.resolveCSharpType(propName, value, classes);
      if (this.useJsonPropertyName) {
        lines.push(`    [JsonPropertyName("${key}")]`);
      }
      lines.push(`    public ${csharpType} ${propName} { get; set; }`, '');
    }
    if (lines[lines.length - 1] === '') lines.pop();
    lines.push(`}`);
    classes.push(lines.join('\n'));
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
      const firstItem = value[0];
      if (typeof firstItem === 'object' && firstItem !== null && !Array.isArray(firstItem)) {
        const singularName = propName.endsWith('s') && propName.length > 1 ? propName.slice(0, -1) : `${propName}Item`;
        this.generateClass(singularName, firstItem, classes);
        return `List<${singularName}>`;
      }
      return `List<${this.resolveCSharpType(propName, firstItem, classes)}>`;
    }
    if (typeof value === 'object') {
      this.generateClass(propName, value, classes);
      return propName;
    }
    return 'object';
  }

  private toPascalCase(str: string): string {
    const cleaned = str.replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '');
    if (!cleaned) return 'Property';
    const result = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    return /^\d/.test(result) ? `Prop${result}` : result;
  }
}
