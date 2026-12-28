import { ChangeDetectorRef, Component, DestroyRef, HostListener, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterOutlet, RouterLink, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SEO_PAGES, SeoRouteData } from './app.routes';
import { SeoService } from './seo.service';
import { DeveloperToolsComponent } from './developer-tools.component';
import { ToolIconComponent, ToolIconName } from './tool-icon.component';
import type { SqlLanguage } from 'sql-formatter';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, DeveloperToolsComponent, ToolIconComponent],
  template: `
    <div class="container">
      <header class="site-header">
        <div class="brand">
          <a class="logo" href="/" aria-label="Bivzy Format home">Bivzy <span>Format</span></a>
        </div>
        <nav id="primary-navigation" class="site-nav" [class.is-open]="isMenuOpen" aria-label="Primary navigation">
          <a routerLink="/json-formatter" (click)="closeMenu()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>
            <span>JSON Formatter</span>
          </a>
          <a routerLink="/sql-formatter" (click)="closeMenu()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>
            <span>SQL Formatter</span>
          </a>
          <a routerLink="/json-to-csharp" (click)="closeMenu()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>
            <span>JSON to C#</span>
          </a>
          <a routerLink="/developer-tools" (click)="closeMenu()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m8 10-2 2 2 2m4 0 2-4"/></svg>
            <span>Developer Tools</span>
          </a>
          <a class="header-resource" href="https://bivzy.com/blog.html" (click)="closeMenu()">Blog</a>
          <a class="header-resource" href="https://bivzy.com/contact.html" (click)="closeMenu()">Feedback</a>
        </nav>
        <div class="header-actions">
          <button class="menu-toggle" type="button" aria-controls="primary-navigation" [attr.aria-expanded]="isMenuOpen" (click)="isMenuOpen = !isMenuOpen" aria-label="Toggle navigation menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </header>

      <main>
        <nav *ngIf="seoData.page !== 'home'" class="breadcrumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="/">Home</a></li>
            <li aria-current="page">{{ seoData.breadcrumbLabel }}</li>
          </ol>
        </nav>

        <section *ngIf="seoData.page === 'home'" class="hero" aria-labelledby="home-heading">
          <span class="eyebrow">Developer tools, without the overhead</span>
          <h1 id="home-heading">{{ seoData.h1 }}</h1>
          <p>Fast, privacy-first developer tools that run entirely in your browser. No uploads. No tracking.</p>
          <div class="hero-actions" aria-label="Choose a tool">
            <button type="button" class="btn-primary" (click)="activateTool('json')">JSON Formatter</button>
            <button type="button" class="btn-secondary" (click)="activateTool('sql')">SQL Formatter</button>
            <button type="button" class="btn-secondary" (click)="activateTool('csharp')">JSON to C#</button>
          </div>
        </section>

        <h1 *ngIf="seoData.page !== 'home'" class="page-title">{{ seoData.h1 }}</h1>

        <section *ngIf="seoData.page === 'tools'" class="tools-seo-copy" aria-label="Developer tools overview">
          <p>Privacy-first browser-based utilities for developers, API engineers and software teams.</p>
          <ul class="tools-trust-badges" aria-label="Developer tools benefits">
            <li><span aria-hidden="true">✓</span> Runs locally</li>
            <li><span aria-hidden="true">✓</span> No uploads</li>
            <li><span aria-hidden="true">✓</span> Fast</li>
            <li><span aria-hidden="true">✓</span> Free forever</li>
          </ul>
        </section>

        <app-developer-tools *ngIf="seoData.page === 'tools'"></app-developer-tools>

        <section *ngIf="seoData.page !== 'tools' && seoData.page !== 'content'" id="formatter" class="formatter" aria-label="Online code formatter" [attr.aria-busy]="isProcessing">
          <div class="formatter-toolbar">
            <div class="mode-switch" role="tablist" aria-label="Choose a formatter">
              <button id="mode-json-tab" type="button" role="tab" aria-controls="formatter-editors" [attr.aria-selected]="mode === 'json'" [attr.tabindex]="mode === 'json' ? 0 : -1" [class.active]="mode === 'json'" [disabled]="isProcessing" (click)="setMode('json')" (keydown)="onModeTabKeydown($event, 'json')">
                <span class="mode-symbol" aria-hidden="true">&#123;&#125;</span><span>JSON</span>
              </button>
              <button id="mode-sql-tab" type="button" role="tab" aria-controls="formatter-editors" [attr.aria-selected]="mode === 'sql'" [attr.tabindex]="mode === 'sql' ? 0 : -1" [class.active]="mode === 'sql'" [disabled]="isProcessing" (click)="setMode('sql')" (keydown)="onModeTabKeydown($event, 'sql')">
                <span class="mode-symbol sql-symbol" aria-hidden="true">SQL</span><span>SQL</span>
              </button>
              <button id="mode-csharp-tab" type="button" role="tab" aria-controls="formatter-editors" [attr.aria-selected]="mode === 'csharp'" [attr.tabindex]="mode === 'csharp' ? 0 : -1" [class.active]="mode === 'csharp'" [disabled]="isProcessing" (click)="setMode('csharp')" (keydown)="onModeTabKeydown($event, 'csharp')">
                <span class="mode-symbol csharp-symbol" aria-hidden="true">C#</span><span>JSON to C#</span>
              </button>
            </div>

            <div class="actions toolbar-actions">
              <label *ngIf="mode === 'sql'" class="sql-dialect">
                <span>SQL dialect</span>
                <select [(ngModel)]="sqlDialect" aria-label="SQL dialect">
                  <option *ngFor="let dialect of sqlDialects" [value]="dialect.value">{{ dialect.label }}</option>
                </select>
              </label>

              <ng-container *ngIf="mode !== 'csharp'">
                <button type="button" class="btn-primary" aria-keyshortcuts="Control+Enter" [class.is-loading]="isProcessing" (click)="beautify()" [disabled]="isProcessing || !inputText.trim()">
                  <span *ngIf="isProcessing" class="spinner" aria-hidden="true"></span>
                  {{ isProcessing ? 'Formatting...' : seoData.page === 'validator' ? 'Validate JSON' : 'Format / Beautify' }}
                </button>
                <button type="button" class="btn-secondary" aria-keyshortcuts="Control+Shift+M" (click)="minify()" [disabled]="isProcessing || !inputText.trim()">Minify</button>
              </ng-container>

              <ng-container *ngIf="mode === 'csharp'">
                <label class="checkbox-label">
                  <input type="checkbox" [(ngModel)]="useJsonPropertyName" (change)="convertToCSharp()">
                  Add [JsonPropertyName]
                </label>
                <button type="button" class="btn-primary" (click)="convertToCSharp()" [disabled]="isProcessing || !inputText.trim()">Generate C# Classes</button>
              </ng-container>

              <input #fileInput class="visually-hidden" type="file" accept=".json,.sql,.txt" (change)="importFile($event)">
              <button type="button" class="btn-tertiary" (click)="fileInput.click()" [disabled]="isProcessing">Import File</button>
              <button type="button" class="btn-tertiary" (click)="pasteExample()" [disabled]="isProcessing">Paste Example</button>
              <button type="button" class="btn-danger" aria-keyshortcuts="Escape" (click)="clearAll()" [disabled]="isProcessing || (!inputText && !outputText)">Clear</button>
            </div>
          </div>

          <div class="shortcut-hints" aria-label="Keyboard shortcuts">
            <span><kbd>Ctrl</kbd> + <kbd>Enter</kbd> Format</span>
            <span><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>M</kbd> Minify</span>
            <span><kbd>Esc</kbd> Clear</span>
          </div>

          <div *ngIf="errorMessage || statusMessage" class="toast-region">
            <div *ngIf="errorMessage" class="toast toast-error" role="alert">{{ errorMessage }}</div>
            <div *ngIf="statusMessage" class="toast toast-success" role="status">{{ statusMessage }}</div>
          </div>

          <div id="formatter-editors" class="editor-grid" role="tabpanel" tabindex="0" [attr.aria-labelledby]="'mode-' + mode + '-tab'">
            <section class="pane editor-card" aria-labelledby="input-editor-heading">
              <div class="editor-card-header">
                <label id="input-editor-heading" for="input-editor">{{ mode === 'csharp' ? 'Input JSON' : 'Input ' + mode.toUpperCase() }}</label>
                <span class="editor-stats">{{ inputLineCount }} lines <span aria-hidden="true">·</span> {{ inputText.length }} chars</span>
              </div>
              <textarea
                id="input-editor"
                [(ngModel)]="inputText"
                (ngModelChange)="onInputChange($event)"
                [placeholder]="mode === 'csharp'
                  ? 'Paste a JSON object, e.g. &#123;&quot;id&quot;: 42, &quot;name&quot;: &quot;Ada&quot;&#125;'
                  : mode === 'sql'
                    ? 'Paste a query, e.g. SELECT id, name FROM users WHERE active = 1;'
                    : 'Paste JSON to format, e.g. &#123;&quot;name&quot;: &quot;Ada&quot;, &quot;active&quot;: true&#125;'"
                spellcheck="false"></textarea>
            </section>

            <section class="pane editor-card" aria-labelledby="output-editor-heading">
              <div class="editor-card-header">
                <label id="output-editor-heading" for="output-editor">{{ mode === 'csharp' ? 'Generated C#' : 'Output ' + mode.toUpperCase() }}</label>
                <div class="output-tools">
                  <span class="editor-stats">{{ outputLineCount }} lines <span aria-hidden="true">·</span> {{ outputText.length }} chars</span>
                  <button type="button" class="btn-icon copy-output" [class.copy-ready]="!!outputText" [class.is-copied]="copyText === 'Copied!'" (click)="copyOutput()" [disabled]="!outputText" [attr.aria-label]="copyText === 'Copied!' ? 'Copied output' : 'Copy output'" [attr.title]="copyText === 'Copied!' ? 'Copied output' : 'Copy output'">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>
                    <span aria-live="polite">{{ copyText === 'Copied!' ? 'Copied!' : 'Copy' }}</span>
                  </button>
                  <button type="button" class="btn-icon" (click)="downloadOutput()" [disabled]="!outputText" aria-label="Download output" title="Download output">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
                    <span>Download</span>
                  </button>
                </div>
              </div>
              <textarea
                id="output-editor"
                [value]="outputText"
                readonly
                [placeholder]="mode === 'csharp' ? 'Generated C# classes will appear here after you select Generate C# Classes.' : mode === 'sql' ? 'Your formatted SQL will appear here after you select Format / Beautify.' : 'Your formatted JSON will appear here after you select Format / Beautify.'"
                spellcheck="false"></textarea>
            </section>
          </div>
        </section>

        <section *ngIf="seoData.page !== 'tools' && seoData.page !== 'content'" class="tool-stats" aria-label="Bivzy Format at a glance">
          <article><strong>10+</strong><span>Tools</span></article>
          <article><strong>100%</strong><span>Browser based</span></article>
          <article><strong>No</strong><span>Data uploads</span></article>
          <article><strong>Free</strong><span>Forever</span></article>
        </section>

        <ul *ngIf="seoData.page === 'home'" class="feature-badges" aria-label="Product benefits">
          <li><span class="trust-check" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m3.5 8 3 3 6-6"/></svg></span> Runs in your browser</li>
          <li><span class="trust-check" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m3.5 8 3 3 6-6"/></svg></span> No data uploaded</li>
          <li><span class="trust-check" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m3.5 8 3 3 6-6"/></svg></span> Privacy First</li>
          <li><span class="trust-check" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m3.5 8 3 3 6-6"/></svg></span> Fast Performance</li>
          <li><span class="trust-check" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m3.5 8 3 3 6-6"/></svg></span> Free Forever</li>
        </ul>

        <section *ngIf="seoData.page === 'home'" class="popular-tools" aria-labelledby="popular-tools-heading">
          <div class="section-heading">
            <div>
              <span class="eyebrow">Built for your workflow</span>
              <h2 id="popular-tools-heading">Popular Developer Tools</h2>
            </div>
            <p class="section-intro">Free browser-based developer utilities. All tools run locally and no data is uploaded.</p>
          </div>
          <div class="tool-card-grid">
            <article *ngFor="let tool of popularTools" class="tool-card">
              <app-tool-icon class="tool-icon" [name]="tool.icon"></app-tool-icon>
              <h3>{{ tool.title }}</h3>
              <p>{{ tool.description }}</p>
              <a class="card-action" [href]="tool.href">Open {{ tool.title }} <span aria-hidden="true">&rarr;</span></a>
            </article>
          </div>
          <section class="tools-cta" aria-labelledby="tools-cta-heading">
            <h2 id="tools-cta-heading">More Free Developer Tools</h2>
            <p>Explore a growing collection of free utilities designed for developers, API testers, database administrators, and .NET engineers. Every tool runs entirely in your browser to protect your privacy.</p>
            <a class="btn-primary" href="https://format.bivzy.com/developer-tools">Browse All Developer Tools</a>
          </section>
        </section>

        <section *ngIf="seoData.page === 'home'" class="trust-section" aria-labelledby="trust-heading">
          <div class="section-heading">
            <div>
              <span class="eyebrow">Your tools, your data</span>
              <h2 id="trust-heading">Why Developers Choose Bivzy Format</h2>
            </div>
          </div>
          <div class="trust-grid">
            <article class="trust-card"><span aria-hidden="true">01</span><h3>Privacy First</h3><p>All processing runs locally in your browser.</p></article>
            <article class="trust-card"><span aria-hidden="true">02</span><h3>Fast Performance</h3><p>Get instant results without waiting on a server.</p></article>
            <article class="trust-card"><span aria-hidden="true">03</span><h3>Modern Developer Experience</h3><p>Built for .NET, Angular and API developers.</p></article>
            <article class="trust-card"><span aria-hidden="true">04</span><h3>Free Forever</h3><p>Useful tools with no paid plans required.</p></article>
          </div>
        </section>

        <article *ngIf="seoData.page !== 'tools'" class="seo-content">
          <p>{{ seoData.introduction }}</p>

          <ng-container *ngIf="seoData.sections as sections">
            <section *ngFor="let section of sections">
              <h2>{{ section.heading }}</h2>
              <p *ngFor="let paragraph of section.paragraphs">{{ paragraph }}</p>
              <ul *ngIf="section.items?.length">
                <li *ngFor="let item of section.items">{{ item }}</li>
              </ul>
            </section>
          </ng-container>

          <section *ngIf="seoData.relatedToolHref" class="article-tool-cta">
            <h2>Try the tool</h2>
            <p>Use this browser-based developer utility with your own input.</p>
            <a class="btn-primary" [href]="seoData.relatedToolHref">Open {{ seoData.breadcrumbLabel }} <span aria-hidden="true">&rarr;</span></a>
          </section>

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

        <section *ngIf="seoData.page === 'tools'" class="related-tools related-tools-directory" aria-labelledby="guides-heading">
          <div class="section-heading">
            <div>
              <span class="eyebrow">Learn and build</span>
              <h2 id="guides-heading">Developer Tool Guides</h2>
            </div>
            <p class="section-intro">Practical explanations and how-to guides for the tools in this collection.</p>
          </div>
          <div class="related-tool-grid">
            <article *ngFor="let guide of seoGuides" class="related-tool-card">
              <h3>{{ guide.title }}</h3>
              <p>{{ guide.description }}</p>
              <a class="card-action" [href]="guide.href">Read Guide <span aria-hidden="true">&rarr;</span></a>
            </article>
          </div>
        </section>

        <section *ngIf="seoData.page === 'tools'" class="related-tools related-tools-directory" aria-labelledby="related-tools-heading">
          <div class="section-heading">
            <div>
              <span class="eyebrow">Keep exploring</span>
              <h2 id="related-tools-heading">Related Developer Tools</h2>
            </div>
            <p class="section-intro">More browser-based utilities for common development workflows.</p>
          </div>
          <div class="related-tool-grid">
            <article *ngFor="let tool of relatedToolCards" class="related-tool-card">
              <h3>{{ tool.title }}</h3>
              <p>{{ tool.description }}</p>
              <a class="card-action" [href]="tool.href">Open Tool <span aria-hidden="true">&rarr;</span></a>
            </article>
          </div>
        </section>

        <section *ngIf="seoData.page === 'content' && seoData.relatedLinks?.length" class="related-tools related-tools-directory" aria-labelledby="related-content-heading">
          <div class="section-heading">
            <div>
              <span class="eyebrow">Continue learning</span>
              <h2 id="related-content-heading">Related Guides</h2>
            </div>
          </div>
          <div class="related-tool-grid">
            <article *ngFor="let link of seoData.relatedLinks" class="related-tool-card">
              <h3>{{ link.title }}</h3>
              <a class="card-action" [href]="link.href">Read More <span aria-hidden="true">&rarr;</span></a>
            </article>
          </div>
        </section>

        <section *ngIf="seoData.page !== 'tools' && seoData.page !== 'content'" class="related-tools" aria-labelledby="related-tools-heading">
          <h2 id="related-tools-heading">Related Tools</h2>
          <nav aria-label="Related tools">
            <a href="/json-formatter">JSON Formatter</a>
            <a href="/sql-formatter">SQL Formatter</a>
            <a href="/json-to-csharp">JSON to C#</a>
            <a href="/developer-tools#jwt-decoder">JWT Decoder</a>
            <a href="/developer-tools#guid-generator">GUID Generator</a>
          </nav>
        </section>
      </main>

      <footer class="site-footer">
        <div class="footer-columns">
          <section aria-labelledby="footer-tools-heading">
            <h2 id="footer-tools-heading">Developer Tools</h2>
            <a href="/json-formatter">JSON Formatter</a>
            <a href="/sql-formatter">SQL Formatter</a>
            <a href="/json-to-csharp">JSON to C#</a>
            <a href="/developer-tools#jwt-decoder">JWT Decoder</a>
          </section>
          <section aria-labelledby="footer-products-heading">
            <h2 id="footer-products-heading">Products</h2>
            <a href="/">Bivzy Format</a>
            <a href="https://invoice.bivzy.com">Bivzy Invoice</a>
            <a href="https://hooks.bivzy.com">Bivzy Hooks</a>
          </section>
          <section aria-labelledby="footer-resources-heading">
            <h2 id="footer-resources-heading">Resources</h2>
            <a href="/developer-tools">Developer Tools</a>
            <a href="https://bivzy.com/blog.html">Blog</a>
            <a href="https://bivzy.com/contact.html">Contact</a>
          </section>
        </div>
        <div class="footer-bottom">
          <a class="logo" href="/">Bivzy <span>Format</span></a>
          <p>Built with .NET, Angular and PostgreSQL.</p>
        </div>
      </footer>
      <router-outlet></router-outlet>
    </div>
  `,
})
export class App implements OnInit {
  private readonly router = inject(Router);
  private readonly seoService = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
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
  private csharpClassNames = new Set<string>();
  readonly popularTools: { title: string; icon: ToolIconName; description: string; href: string }[] = [
    { title: 'JSON Formatter', icon: 'json', description: 'Beautify and minify JSON while validating its syntax in your browser.', href: '/json-formatter' },
    { title: 'SQL Formatter', icon: 'sql', description: 'Format SQL queries for clearer reading and easier maintenance.', href: '/sql-formatter' },
    { title: 'JSON Validator', icon: 'json', description: 'Check JSON syntax and get a readable result with the JSON formatter.', href: '/json-validator' },
    { title: 'JWT Decoder', icon: 'jwt', description: 'Decode JWT headers and payloads locally while inspecting API authentication tokens.', href: 'https://format.bivzy.com/developer-tools#jwt-decoder' },
    { title: 'GUID Generator', icon: 'guid', description: 'Generate random GUIDs and UUIDs for .NET, SQL Server and distributed applications.', href: 'https://format.bivzy.com/developer-tools#guid-generator' },
    { title: 'Base64 Encoder / Decoder', icon: 'base64', description: 'Encode or decode Base64 strings directly in your browser.', href: 'https://format.bivzy.com/developer-tools#base64' },
    { title: 'Regex Tester', icon: 'regex', description: 'Test regular expressions with clear, live matching results.', href: 'https://format.bivzy.com/developer-tools#regex-tester' }
  ];
  readonly relatedToolCards = [
    { title: 'JSON Formatter', description: 'Beautify and minify JSON while checking its syntax.', href: '/json-formatter' },
    { title: 'SQL Formatter', description: 'Format SQL queries for clearer reading and maintenance.', href: '/sql-formatter' },
    { title: 'JSON to C# Converter', description: 'Generate C# classes from a JSON sample.', href: '/json-to-csharp' },
    { title: 'JSON Validator', description: 'Validate JSON syntax and review clear error feedback.', href: '/json-validator' },
    { title: 'JWT Decoder', description: 'Inspect JWT headers and payloads locally.', href: '/developer-tools#jwt-decoder' },
    { title: 'GUID Generator', description: 'Create cryptographically random version 4 GUIDs.', href: '/developer-tools#guid-generator' },
    { title: 'Base64 Encoder / Decoder', description: 'Encode or decode text directly in your browser.', href: '/developer-tools#base64' },
    { title: 'Password Generator', description: 'Generate strong passwords with customizable character sets.', href: '/developer-tools#password-generator' },
    { title: 'QR Code Generator', description: 'Create QR codes from URLs, text and contact details.', href: '/developer-tools#qr-code' },
    { title: 'Unix Timestamp Converter', description: 'Convert Unix timestamps to readable dates and back.', href: '/developer-tools#unix-timestamp' },
    { title: 'Regex Tester', description: 'Test regular expressions and inspect matching results.', href: '/developer-tools#regex-tester' }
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
        this.outputText = JSON.stringify(JSON.parse(this.inputText), null, 2);
      } else if (this.mode === 'sql') {
        const { format: formatSql } = await import('sql-formatter');
        const formatted = formatSql(this.inputText, { language: this.sqlDialect });
        this.outputText = formatted.trim() ? formatted : this.inputText.trim();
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
        this.outputText = JSON.stringify(JSON.parse(this.inputText));
      } else if (this.mode === 'sql') {
        this.outputText = this.minifySql(this.inputText);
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
      this.statusMessage = 'C# classes generated successfully.';
    } catch (error) {
      this.errorMessage = `Invalid JSON: ${this.getErrorMessage(error)}`;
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

  private toPascalCase(str: string): string {
    const cleaned = str.replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '');
    if (!cleaned) return 'Property';
    const result = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    return /^\d/.test(result) ? `Prop${result}` : result;
  }
}
