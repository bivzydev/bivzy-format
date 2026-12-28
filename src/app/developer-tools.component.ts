import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface ToolLink {
  label: string;
  description: string;
  href: string;
  legacyId?: string;
}

@Component({
  selector: 'app-developer-tools',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="tool-suite" aria-label="Bivzy tools directory">
      <section class="tool-stats" aria-label="Bivzy tools at a glance">
        <div><strong>{{ movedTools.length + formatTools.length }}</strong><span>Tools</span></div>
        <div><strong>100%</strong><span>Browser based</span></div>
        <div><strong>0</strong><span>Data uploads</span></div>
        <div><strong>Free</strong><span>To use</span></div>
      </section>

      <section class="tool-directory featured-tools" aria-labelledby="format-tools-heading">
        <div class="directory-heading">
          <div><span class="eyebrow">Developer essentials</span><h2 id="format-tools-heading">Bivzy Format</h2></div>
          <p>Format and convert structured developer data.</p>
        </div>
        <div class="tool-directory-grid">
          <article *ngFor="let tool of formatTools" class="directory-card featured-card">
            <h3>{{ tool.label }}</h3>
            <p>{{ tool.description }}</p>
            <a class="btn-primary" [href]="tool.href">Open {{ tool.label }} <span aria-hidden="true">&rarr;</span></a>
          </article>
        </div>
      </section>

      <section class="tool-directory" aria-labelledby="moved-tools-heading">
        <div class="directory-heading">
          <div><span class="eyebrow">More browser utilities</span><h2 id="moved-tools-heading">Bivzy Tools</h2></div>
          <p>These standalone utilities now have their own pages.</p>
        </div>
        <div class="tool-directory-grid">
          <article *ngFor="let tool of movedTools" class="directory-card" [id]="tool.legacyId">
            <h3>{{ tool.label }}</h3>
            <p>{{ tool.description }}</p>
            <a class="btn-primary" [href]="tool.href" target="_blank" rel="noopener noreferrer">Open {{ tool.label }} <span aria-hidden="true">&rarr;</span></a>
          </article>
        </div>
      </section>
    </section>
  `,
  styleUrl: './developer-tools.component.scss'
})
export class DeveloperToolsComponent {
  readonly formatTools: ToolLink[] = [
    { label: 'JSON Formatter', description: 'Format, validate, and beautify JSON in your browser.', href: '/json-formatter' },
    { label: 'SQL Formatter', description: 'Format SQL queries for improved readability.', href: '/sql-formatter' },
    { label: 'JSON to C#', description: 'Generate C# classes from a JSON sample.', href: '/json-to-csharp' }
  ];

  readonly movedTools: ToolLink[] = [
    { label: 'JWT Decoder', description: 'Decode JWT headers and payloads locally; signature verification is not performed.', href: 'https://tools.bivzy.com/jwt-decoder', legacyId: 'jwt-decoder' },
    { label: 'GUID Generator', description: 'Generate cryptographically random version 4 GUIDs.', href: 'https://tools.bivzy.com/guid-generator', legacyId: 'guid-generator' },
    { label: 'Base64 Encoder / Decoder', description: 'Encode or decode Unicode text locally.', href: 'https://tools.bivzy.com/base64-encoder', legacyId: 'base64' },
    { label: 'Password Generator', description: 'Generate strong passwords with customizable character sets.', href: 'https://tools.bivzy.com/password-generator', legacyId: 'password-generator' },
    { label: 'QR Code Generator', description: 'Create a downloadable QR code from text or a URL.', href: 'https://tools.bivzy.com/qr-code-generator', legacyId: 'qr-code' },
    { label: 'Unix Timestamp Converter', description: 'Convert dates and Unix timestamps using seconds or milliseconds.', href: 'https://tools.bivzy.com/unix-timestamp-converter', legacyId: 'unix-timestamp' },
    { label: 'Regex Tester', description: 'Test regular expressions against sample text.', href: 'https://tools.bivzy.com/regex-tester', legacyId: 'regex-tester' }
  ];
}
