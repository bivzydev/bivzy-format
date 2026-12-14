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
      content: data.keywords ?? 'JSON formatter, JSON beautifier, JSON minifier, SQL formatter, SQL beautifier, JSON to C# converter, online JSON formatter, free SQL formatter, format JSON online'
    });
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({ name: 'author', content: 'Bivzy' });
    this.meta.updateTag({ property: 'og:type', content: data.page === 'content' ? 'article' : 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: 'Bivzy Format' });
    this.meta.updateTag({ property: 'og:locale', content: 'en_US' });
    this.meta.updateTag({ property: 'og:title', content: data.title });
    this.meta.updateTag({ property: 'og:description', content: data.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:image', content: `${SITE_URL}/Bivzy%20icon.jpg` });
    this.meta.updateTag({ property: 'og:image:alt', content: 'Bivzy Format developer tools' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary' });
    this.meta.updateTag({ name: 'twitter:title', content: data.title });
    this.meta.updateTag({ name: 'twitter:description', content: data.description });
    this.meta.updateTag({ name: 'twitter:url', content: canonicalUrl });
    this.meta.updateTag({ name: 'twitter:image', content: `${SITE_URL}/Bivzy%20icon.jpg` });

    let canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const structuredData = data.page === 'content'
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: data.h1,
          description: data.description,
          mainEntityOfPage: canonicalUrl,
          publisher: {
            '@type': 'Organization',
            name: 'Bivzy'
          }
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Bivzy Format',
          url: SITE_URL,
          description: data.description,
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Any',
          applicationSubCategory: 'Developer Tool'
        };

    this.setJsonLd('app-structured-data', structuredData);
    this.setJsonLd('breadcrumb-structured-data', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${SITE_URL}/`
        },
        ...(path
          ? [{
              '@type': 'ListItem',
              position: 2,
              name: data.breadcrumbLabel,
              item: canonicalUrl
            }]
          : [])
      ]
    });

    if (data.faqs?.length) {
      this.setJsonLd('faq-structured-data', {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: data.faqs.map(faq => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      });
    } else {
      this.document.getElementById('faq-structured-data')?.remove();
    }
  }

  private setJsonLd(id: string, value: Record<string, unknown>): void {
    let script = this.document.getElementById(id) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(value);
  }
}
