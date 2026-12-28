import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideZonelessChangeDetection(), provideRouter(routes)]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the formatter controls', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Bivzy Format');
    expect(compiled.textContent).toContain('Format / Beautify');
    expect(compiled.querySelector('#input-editor')?.getAttribute('placeholder')).toBe('Paste JSON to format, e.g. {"name": "Ada", "active": true}');
  });

  it('imports a SQL file and uses the selected SQL dialect', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const file = new File(['SELECT * FROM users;'], 'query.sql', { type: 'text/sql' });
    const input = document.createElement('input');
    Object.defineProperty(input, 'files', { value: [file] });

    await app.importFile({ target: input } as unknown as Event);

    expect(app.mode).toBe('sql');
    expect(app.inputText).toBe('SELECT * FROM users;');
    expect(app.statusMessage).toContain('query.sql');

    app.sqlDialect = 'postgresql';
    await app.beautify();
    expect(app.outputText).toContain('SELECT');
  });

  it('should render popular tool cards and the developer tools CTA on the homepage', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.hero h1')?.textContent).toContain('Format JSON, SQL & Generate C# Classes Instantly');
    expect(compiled.querySelectorAll('.feature-badges li').length).toBe(5);
    expect(compiled.querySelectorAll('.tool-card').length).toBe(7);
    expect(compiled.querySelectorAll('.tool-card app-tool-icon').length).toBe(7);
    expect(compiled.querySelector('.tool-card a[href="https://tools.bivzy.com/jwt-decoder"]')).toBeTruthy();
    expect(compiled.textContent).toContain('More Free Developer Tools');
    expect(compiled.querySelector('.tools-cta a')?.getAttribute('href')).toBe('https://tools.bivzy.com/');
  });

  it('should omit a home-only breadcrumb and show formatter stats and shortcut hints', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.breadcrumbs')).toBeNull();
    expect(compiled.querySelectorAll('.tool-stats article').length).toBe(4);
    expect(compiled.querySelector('.tool-stats')?.textContent).toContain('100%');
    expect(compiled.querySelector('.shortcut-hints')?.textContent).toContain('Ctrl');
    const tertiaryButtons = Array.from(compiled.querySelectorAll('.toolbar-actions .btn-tertiary'));
    expect(tertiaryButtons.some(button => button.textContent?.includes('Paste Example'))).toBeTrue();
  });

  it('should expose touch-friendly mobile navigation controls', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const menuToggle = compiled.querySelector('.menu-toggle') as HTMLButtonElement;
    expect(menuToggle).toBeTruthy();
    menuToggle.click();
    fixture.detectChanges();
    expect(menuToggle.getAttribute('aria-expanded')).toBe('true');
    expect(compiled.querySelector('.site-nav')?.classList.contains('is-open')).toBeTrue();
  });

  it('should navigate between tool pages without reloading the page', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    fixture.detectChanges();

    for (const path of ['/json-formatter', '/sql-formatter', '/json-to-csharp', '/developer-tools']) {
      const link = fixture.nativeElement.querySelector(`.site-nav a[routerLink="${path}"]`) as HTMLAnchorElement;
      link.click();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(router.url).toBe(path);
    }
  });

  it('should count editor lines and characters', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.inputText = 'first line\nsecond line';
    app.outputText = 'one';

    expect(app.inputLineCount).toBe(2);
    expect(app.outputLineCount).toBe(1);
    expect(app.inputText.length).toBe(22);
  });

  it('should render editor placeholders for the selected mode', () => {
    const sqlFixture = TestBed.createComponent(App);
    sqlFixture.componentInstance.mode = 'sql';
    sqlFixture.detectChanges();
    const sqlEditor = sqlFixture.nativeElement.querySelector('#input-editor') as HTMLTextAreaElement;
    const sqlOutput = sqlFixture.nativeElement.querySelector('#output-editor') as HTMLTextAreaElement;
    expect(sqlEditor.placeholder).toBe('Paste a query, e.g. SELECT id, name FROM users WHERE active = 1;');
    expect(sqlOutput.placeholder).toBe('Your formatted SQL will appear here after you select Format / Beautify.');

    const csharpFixture = TestBed.createComponent(App);
    csharpFixture.componentInstance.mode = 'csharp';
    csharpFixture.detectChanges();
    const csharpEditor = csharpFixture.nativeElement.querySelector('#input-editor') as HTMLTextAreaElement;
    expect(csharpEditor.placeholder).toBe('Paste a JSON object, e.g. {"id": 42, "name": "Ada"}');
  });

  it('should activate the selected tool and focus the editor from a hero shortcut', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const shortcuts = fixture.nativeElement.querySelectorAll('.hero-actions button') as NodeListOf<HTMLButtonElement>;
    shortcuts[1].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.mode).toBe('sql');
    expect(document.activeElement?.id).toBe('input-editor');
  });

  it('should support arrow-key navigation between formatter tabs', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const jsonTab = fixture.nativeElement.querySelector('#mode-json-tab') as HTMLButtonElement;
    jsonTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await fixture.whenStable();

    expect(fixture.componentInstance.mode).toBe('sql');
    expect(fixture.nativeElement.querySelector('#mode-sql-tab').getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement?.id).toBe('mode-sql-tab');
  });

  it('should run format, minify, and clear from the documented keyboard shortcuts', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    const editor = fixture.nativeElement.querySelector('#input-editor') as HTMLTextAreaElement;

    editor.value = '{"name":"Ada"}';
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }));
    await fixture.whenStable();
    expect(app.outputText).toContain('\n  "name": "Ada"');

    editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', ctrlKey: true, shiftKey: true, bubbles: true }));
    expect(app.outputText).toBe('{"name":"Ada"}');

    editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(app.inputText).toBe('');
    expect(app.outputText).toBe('');
  });

  it('should load an example matching the selected tool and announce the action', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.mode = 'sql';
    app.pasteExample();
    expect(app.inputText).toContain('SELECT u.Id');
    expect(app.statusMessage).toContain('SQL example added');

    app.mode = 'csharp';
    app.pasteExample();
    expect(JSON.parse(app.inputText).address.city).toBe('London');
    expect(app.statusMessage).toContain('JSON for C# example added');
  });

  it('should apply route-specific content and SEO metadata', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    await router.navigateByUrl('/sql-formatter');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toBe('SQL Formatter and Beautifier Online');
    expect(compiled.querySelector('#input-editor')?.getAttribute('placeholder')).toBe('Paste a query, e.g. SELECT id, name FROM users WHERE active = 1;');
    expect(document.title).toBe('Free Online SQL Formatter | Bivzy Format');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://format.bivzy.com/sql-formatter');
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toContain('Format and minify SQL');
  });

  it('should set the requested titles and unique descriptions for JSON and C# routes', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    await router.navigateByUrl('/json-formatter');
    fixture.detectChanges();
    expect(document.title).toBe('Free Online JSON Formatter | Bivzy Format');
    const jsonDescription = document.querySelector('meta[name="description"]')?.getAttribute('content');
    expect(jsonDescription).toContain('Format, beautify, validate, and minify JSON');

    await router.navigateByUrl('/json-to-csharp');
    fixture.detectChanges();
    expect(document.title).toBe('JSON to C# Class Generator | Bivzy Format');
    const csharpDescription = document.querySelector('meta[name="description"]')?.getAttribute('content');
    expect(csharpDescription).toContain('Generate C# classes from JSON samples');
    expect(csharpDescription).not.toBe(jsonDescription);
  });

  it('should expose JSON validation through an indexable internal route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    await router.navigateByUrl('/json-validator');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toBe('Free JSON Validator Online');
    expect(compiled.querySelector('#input-editor')).toBeTruthy();
    expect(compiled.querySelector('.toolbar-actions .btn-primary')?.textContent).toContain('Validate JSON');
    expect(document.title).toBe('Free JSON Validator Online | Bivzy Format');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://format.bivzy.com/json-validator');

    fixture.componentInstance.inputText = '{"valid":true}';
    await fixture.componentInstance.beautify();
    expect(fixture.componentInstance.statusMessage).toBe('JSON validated successfully.');
  });

  it('should render the developer tools page with route-specific metadata', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    await router.navigateByUrl('/developer-tools');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toBe('Free Online Developer Tools');
    expect(compiled.textContent).toContain('JWT Decoder');
    expect(compiled.textContent).toContain('Regex Tester');
    expect(compiled.querySelectorAll('.featured-card app-tool-icon').length).toBe(0);
    expect(Array.from(compiled.querySelectorAll('.featured-card a')).map(link => link.getAttribute('href'))).toEqual([
      '/json-formatter',
      '/sql-formatter',
      '/json-to-csharp'
    ]);
    expect(compiled.textContent).toContain('Format, validate, and beautify JSON in your browser.');
    expect(compiled.textContent).toContain('Format SQL queries for improved readability.');
    expect(compiled.textContent).toContain('Generate C# classes from a JSON sample.');
    expect(compiled.querySelectorAll('.tool-category-group .directory-card app-tool-icon').length).toBe(0);
    expect(compiled.querySelectorAll('.directory-card').length).toBe(10);
    expect(compiled.querySelectorAll('.related-tool-card').length).toBe(20);
    expect(compiled.querySelector('.related-tool-card a[href="/what-is-jwt"]')).toBeTruthy();
    expect(compiled.querySelector('.related-tool-card a[href="/regex-tester"]')).toBeTruthy();
    expect(compiled.querySelector('.related-tool-card a[href="https://tools.bivzy.com/password-generator"]')).toBeTruthy();
    expect(compiled.querySelector('.related-tool-card a[href="https://tools.bivzy.com/qr-code-generator"]')).toBeTruthy();
    expect(compiled.querySelector('.related-tool-card a[href="https://tools.bivzy.com/unix-timestamp-converter"]')).toBeTruthy();
    expect(compiled.textContent).toContain('Privacy-first browser-based utilities for developers');
    expect(compiled.querySelector('.related-tool-card a[href="/json-formatter"]')).toBeTruthy();
    expect(compiled.querySelector('.footer-columns a[href="https://tools.bivzy.com/jwt-decoder"]')).toBeTruthy();
    expect(compiled.querySelector('.formatter')).toBeNull();
    expect(document.title).toBe('Developer Tools Directory | JSON, SQL & C# | Bivzy Format');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://format.bivzy.com/developer-tools');
  });

  it('should render indexable content for every developer tool guide', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    const pages = [
      { path: '/what-is-jwt', heading: 'What Is a JWT (JSON Web Token)?', toolHref: 'https://tools.bivzy.com/jwt-decoder' },
      { path: '/jwt-decoder', heading: 'JWT Decoder Online', toolHref: 'https://tools.bivzy.com/jwt-decoder' },
      { path: '/uuid-vs-guid', heading: "UUID vs GUID: What's the Difference?", toolHref: 'https://tools.bivzy.com/guid-generator' },
      { path: '/guid-generator', heading: 'Online GUID & UUID Generator', toolHref: 'https://tools.bivzy.com/guid-generator' },
      { path: '/base64-encoder', heading: 'Base64 Encoder & Decoder Online', toolHref: 'https://tools.bivzy.com/base64-encoder' },
      { path: '/password-generator', heading: 'Secure Password Generator', toolHref: 'https://tools.bivzy.com/password-generator' },
      { path: '/qr-code-generator', heading: 'QR Code Generator Online', toolHref: 'https://tools.bivzy.com/qr-code-generator' },
      { path: '/unix-timestamp-converter', heading: 'Unix Timestamp Converter', toolHref: 'https://tools.bivzy.com/unix-timestamp-converter' },
      { path: '/regex-tester', heading: 'Online Regular Expression Tester', toolHref: 'https://tools.bivzy.com/regex-tester' }
    ];

    for (const page of pages) {
      await router.navigateByUrl(page.path);
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.querySelector('h1')?.textContent).toBe(page.heading);
      expect(compiled.querySelector('.formatter')).toBeNull();
      expect(compiled.querySelector('.seo-content section h2')).toBeTruthy();
      expect(compiled.querySelector('.article-tool-cta a')?.getAttribute('href')).toBe(page.toolHref);
      expect(document.title).toContain('Bivzy Format');
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://format.bivzy.com${page.path}`);
      expect(document.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('article');
      expect(JSON.parse(document.getElementById('app-structured-data')?.textContent ?? '{}')['@type']).toBe('Article');
    }
  });

  it('should beautify JSON', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.mode = 'json';
    app.inputText = '{"name":"Bivzy","active":true}';
    app.beautify();
    expect(app.outputText).toContain('\n  "name": "Bivzy"');
    expect(app.statusMessage).toBe('JSON formatted successfully.');
    expect(app.errorMessage).toBe('');
  });

  it('should surface invalid JSON as an error toast and clear stale output', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.inputText = '{"broken":';
    app.outputText = 'stale output';

    await app.beautify();

    expect(app.outputText).toBe('');
    expect(app.errorMessage).toContain('Syntax Error:');
    expect(app.isProcessing).toBeFalse();
  });

  it('should switch to SQL and beautify pasted SQL', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    app.setMode('sql');
    app.onInputChange('SELECT Id,Name FROM Users');
    await app.beautify();
    await fixture.whenStable();
    expect(app.outputText).toContain('SELECT');
    expect(app.outputText).toContain('FROM');
    expect(app.errorMessage).toBe('');
    expect(fixture.nativeElement.querySelector('#output-editor').value).toContain('SELECT');
    expect(fixture.nativeElement.querySelector('.toolbar-actions .btn-primary').disabled).toBeFalse();
  });

  it('should clear stale output when input changes', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.outputText = 'old result';
    app.errorMessage = 'old error';
    app.onInputChange('SELECT 1');
    expect(app.outputText).toBe('');
    expect(app.errorMessage).toBe('');
  });

  it('keeps Copy in the output panel, highlights it when ready, and confirms a successful copy', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.outputText = '{"ready":true}';
    fixture.detectChanges();

    const outputPanel = fixture.nativeElement.querySelector('.editor-card[aria-labelledby="output-editor-heading"]') as HTMLElement;
    const copyButton = outputPanel.querySelector('.copy-output') as HTMLButtonElement;
    expect(copyButton).toBeTruthy();
    expect(copyButton.disabled).toBeFalse();
    expect(copyButton.classList).toContain('copy-ready');

    if (navigator.clipboard) {
      spyOn(navigator.clipboard, 'writeText').and.resolveTo();
    } else {
      spyOn(document, 'execCommand').and.returnValue(true);
    }

    await app.copyOutput();
    fixture.detectChanges();

    expect(app.copyText).toBe('Copied!');
    expect(app.statusMessage).toBe('Output copied to clipboard.');
    expect(copyButton.classList).toContain('is-copied');
    fixture.destroy();
  });

  it('should download the output with a mode-specific file name', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.mode = 'csharp';
    app.outputText = 'public class RootObject {}';
    spyOn(URL, 'createObjectURL').and.returnValue('blob:test');
    spyOn(URL, 'revokeObjectURL');
    const clickSpy = spyOn(HTMLAnchorElement.prototype, 'click');
    const appendSpy = spyOn(document.body, 'appendChild').and.callThrough();

    app.downloadOutput();

    expect(clickSpy).toHaveBeenCalled();
    const downloadedLink = appendSpy.calls.mostRecent().args[0];
    expect(downloadedLink instanceof HTMLAnchorElement).toBeTrue();
    if (downloadedLink instanceof HTMLAnchorElement) {
      expect(downloadedLink.download).toBe('generated.cs');
    }
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');
    expect(app.statusMessage).toBe('Output downloaded.');
  });

  it('should merge objects in arrays for C# generation', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.inputText = '[{"id":1},{"id":2,"name":"Second"}]';
    app.convertToCSharp();
    expect(app.outputText).toContain('public int Id');
    expect(app.outputText).toContain('public string Name');
  });

  it('should clear input and output', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.inputText = 'test';
    app.outputText = 'result';
    app.errorMessage = 'error';
    app.clearAll();
    expect(app.inputText).toBe('');
    expect(app.outputText).toBe('');
    expect(app.errorMessage).toBe('');
  });
});
