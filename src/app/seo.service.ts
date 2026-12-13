import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { SeoRouteData } from './app.routes';

const SITE_URL = 'https://format.bivzy.com';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);

  update(data: SeoRouteData, path: string): void {
    const canonicalUrl = `${SITE_URL}${path ? `/${path}` : '/'}`;
    this.title.setTitle(data.title);
    this.meta.updateTag({ name: 'description', content: data.description });
    this.meta.updateTag({
      name: 'keywords',
      content: 'JSON formatter, JSON beautifier, JSON minifier, SQL formatter, SQL beautifier, JSON to C# converter, online JSON formatter, free SQL formatter, format JSON online'
    });
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({ name: 'author', content: 'Bivzy' });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: 'Bivzy Format' });
    this.meta.updateTag({ property: 'og:title', content: data.title });
    this.meta.updateTag({ property: 'og:description', content: data.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary' });
    this.meta.updateTag({ name: 'twitter:title', content: data.title });
    this.meta.updateTag({ name: 'twitter:description', content: data.description });

    let canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Bivzy Format',
      url: SITE_URL,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      applicationSubCategory: 'Developer Tool'
    };
    let script = this.document.getElementById('app-structured-data');
    if (!script) {
      script = this.document.createElement('script');
      script.id = 'app-structured-data';
      script.setAttribute('type', 'application/ld+json');
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(structuredData);
  }
}
