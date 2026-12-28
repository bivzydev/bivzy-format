import { TestBed } from '@angular/core/testing';
import { DeveloperToolsComponent } from './developer-tools.component';

describe('DeveloperToolsComponent', () => {
  it('keeps formatting tools here and links moved utilities to their standalone pages', () => {
    TestBed.configureTestingModule({ imports: [DeveloperToolsComponent] });
    const fixture = TestBed.createComponent(DeveloperToolsComponent);
    fixture.detectChanges();

    const links = Array.from(fixture.nativeElement.querySelectorAll('a')) as HTMLAnchorElement[];
    expect(links.some(link => link.textContent?.includes('JSON Formatter') && link.getAttribute('href') === '/json-formatter')).toBeTrue();
    expect(links.some(link => link.textContent?.includes('JWT Decoder') && link.getAttribute('href') === 'https://tools.bivzy.com/jwt-decoder')).toBeTrue();
    expect(links.some(link => link.textContent?.includes('Password Generator') && link.getAttribute('href') === 'https://tools.bivzy.com/password-generator')).toBeTrue();
    expect(fixture.nativeElement.querySelectorAll('.directory-card').length).toBe(10);
    expect(fixture.nativeElement.querySelector('#guid-generator')).toBeTruthy();
    fixture.destroy();
  });
});
