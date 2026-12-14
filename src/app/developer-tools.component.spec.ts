import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DeveloperToolsComponent } from './developer-tools.component';

describe('DeveloperToolsComponent', () => {
  let component: DeveloperToolsComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DeveloperToolsComponent],
      providers: [provideZonelessChangeDetection()]
    });
    component = TestBed.createComponent(DeveloperToolsComponent).componentInstance;
  });

  it('decodes JWT header and claims without claiming to verify the signature', () => {
    const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ sub: 'user-1' }));
    component.jwtInput = `${header}.${payload}.`;

    component.decodeJwt();

    expect(JSON.parse(component.jwtHeader)).toEqual({ alg: 'none', typ: 'JWT' });
    expect(JSON.parse(component.jwtPayload)).toEqual({ sub: 'user-1' });
    expect(component.toolStatus).toContain('not been verified');
  });

  it('opens the tool addressed by a fragment link', () => {
    const fixture = TestBed.createComponent(DeveloperToolsComponent);
    window.location.hash = '#guid-generator';

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#guid-generator')).toBeTruthy();
    window.location.hash = '';
    fixture.destroy();
  });

  it('features the primary tools and filters the utility directory', () => {
    expect(component.featuredTools.map(tool => [tool.label, tool.href])).toEqual([
      ['JSON Formatter', '/json-formatter'],
      ['SQL Formatter', '/sql-formatter'],
      ['JSON to C#', '/json-to-csharp']
    ]);

    component.searchTerm = 'security';
    expect(component.filteredTools.map(tool => tool.id)).toEqual(['jwt', 'password']);
    expect(component.toolsByCategory.map(group => group.label)).toEqual(['Security']);

    component.searchTerm = 'regex';
    expect(component.toolsByCategory[0].tools.map(tool => tool.id)).toEqual(['regex']);
  });

  it('loads a sample JWT, decodes it locally, and clears the active tool', () => {
    component.pasteExample();
    expect(component.jwtInput).toContain('example-signature');

    component.decodeJwt();

    expect(JSON.parse(component.jwtPayload)).toEqual({ sub: 'demo-user', role: 'developer' });
    expect(component.toolStatus).toContain('signature has not been verified');

    component.clearActiveTool();
    expect(component.jwtInput).toBe('');
    expect(component.jwtHeader).toBe('');
    expect(component.jwtPayload).toBe('');
    expect(component.toolStatus).toBe('Tool cleared.');
  });

  it('runs the active tool with Ctrl+Enter and clears it with Escape', () => {
    component.activeTool = 'base64';
    component.base64Input = 'developer';

    component.handleKeyboardShortcuts(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true }));

    expect(component.base64Output).toBe('ZGV2ZWxvcGVy');

    component.handleKeyboardShortcuts(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(component.base64Input).toBe('');
    expect(component.base64Output).toBe('');
  });

  it('round-trips Unicode text through Base64', () => {
    component.base64Input = 'Bivzy 🚀';
    component.convertBase64();
    expect(component.base64Output).toBe('Qml2enkg8J+agA==');

    component.base64Action = 'decode';
    component.base64Input = component.base64Output;
    component.convertBase64();
    expect(component.base64Output).toBe('Bivzy 🚀');
    expect(component.toolError).toBe('');
  });

  it('generates version 4 GUIDs and rejects out-of-range counts', () => {
    component.guidCount = 2;
    component.generateGuids();
    expect(component.guidOutput.split('\n').length).toBe(2);
    expect(component.guidOutput.split('\n').every(value =>
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
    )).toBeTrue();

    component.guidCount = 101;
    component.generateGuids();
    expect(component.guidOutput).toBe('');
    expect(component.toolError).toContain('between 1 and 100');
  });

  it('converts seconds and milliseconds to UTC dates', () => {
    component.timestampInput = '1700000000';
    component.convertTimestamp();
    expect(component.timestampOutput).toBe('2023-11-14T22:13:20.000Z');

    component.timestampUnit = 'milliseconds';
    component.timestampInput = '0';
    component.convertTimestamp();
    expect(component.timestampOutput).toBe('1970-01-01T00:00:00.000Z');

    component.timestampDirection = 'to-timestamp';
    const localEpoch = new Date(0);
    component.timestampDateInput = `${localEpoch.getFullYear()}-${String(localEpoch.getMonth() + 1).padStart(2, '0')}-${String(localEpoch.getDate()).padStart(2, '0')}T${String(localEpoch.getHours()).padStart(2, '0')}:${String(localEpoch.getMinutes()).padStart(2, '0')}`;
    component.timestampUnit = 'seconds';
    component.convertTimestamp();
    expect(component.timestampOutput).toBe('0');
  });

  it('returns regex matches with offsets and reports invalid expressions', () => {
    component.regexPattern = '(\\w+)';
    component.regexInput = 'one two';
    component.testRegex();
    expect(JSON.parse(component.regexOutput).map((match: { index: number }) => match.index)).toEqual([0, 4]);

    component.regexPattern = '[';
    component.testRegex();
    expect(component.toolError).toContain('Invalid regular expression');
  });

  it('generates a password containing each selected character type', () => {
    component.passwordLength = 16;
    component.generatePassword();
    expect(component.passwordOutput).toMatch(/[a-z]/);
    expect(component.passwordOutput).toMatch(/[A-Z]/);
    expect(component.passwordOutput).toMatch(/[0-9]/);
    expect(component.passwordOutput).toMatch(/[!@#$%^&*()\-_=+\[\]{};:,.<>?]/);
  });

  it('creates a QR image locally from entered text', async () => {
    component.qrInput = 'https://bivzy.com';

    await component.generateQrCode();

    expect(component.qrDataUrl).toMatch(/^data:image\/png;base64,/);
    expect(component.toolError).toBe('');
  });
});
