import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideZonelessChangeDetection()]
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
    expect(compiled.querySelector('#input-editor')?.getAttribute('placeholder')).toBe('Paste your JSON here...');
  });

  it('should render editor placeholders for the selected mode', () => {
    const sqlFixture = TestBed.createComponent(App);
    sqlFixture.componentInstance.mode = 'sql';
    sqlFixture.detectChanges();
    const sqlEditor = sqlFixture.nativeElement.querySelector('#input-editor') as HTMLTextAreaElement;
    const sqlOutput = sqlFixture.nativeElement.querySelector('#output-editor') as HTMLTextAreaElement;
    expect(sqlEditor.placeholder).toBe('Paste your SQL query here...');
    expect(sqlOutput.placeholder).toBe('Formatted SQL will appear here...');

    const csharpFixture = TestBed.createComponent(App);
    csharpFixture.componentInstance.mode = 'csharp';
    csharpFixture.detectChanges();
    const csharpEditor = csharpFixture.nativeElement.querySelector('#input-editor') as HTMLTextAreaElement;
    expect(csharpEditor.placeholder).toBe('Paste JSON to generate C# classes...');
  });

  it('should beautify JSON', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.mode = 'json';
    app.inputText = '{"name":"Bivzy","active":true}';
    app.beautify();
    expect(app.outputText).toContain('\n  "name": "Bivzy"');
    expect(app.errorMessage).toBe('');
  });

  it('should switch to SQL and beautify pasted SQL', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.setMode('sql');
    app.onInputChange('SELECT Id,Name FROM Users');
    app.beautify();
    expect(app.outputText).toContain('SELECT');
    expect(app.outputText).toContain('FROM');
    expect(app.errorMessage).toBe('');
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
