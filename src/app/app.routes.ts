import { Component } from '@angular/core';
import { Routes } from '@angular/router';

@Component({
  selector: 'app-seo-route',
  standalone: true,
  template: '',
  styles: [':host { display: none; }']
})
export class SeoRouteMarker {}

export interface SeoRouteData {
  title: string;
  description: string;
  h1: string;
  mode: 'json' | 'sql' | 'csharp';
}

export const routes: Routes = [
  {
    path: '',
    component: SeoRouteMarker,
    data: {
      title: 'JSON Formatter, SQL Formatter & JSON to C# Converter | Bivzy Format',
      description: 'Format, beautify and minify JSON and SQL code online. Convert JSON to C# classes instantly. Free, secure and browser-based. 100% client-side processing.',
      h1: 'Free Online JSON Formatter, SQL Formatter and JSON to C# Converter',
      mode: 'json'
    } satisfies SeoRouteData
  },
  {
    path: 'json-formatter',
    component: SeoRouteMarker,
    data: {
      title: 'Free Online JSON Formatter & Beautifier | Bivzy Format',
      description: 'Format, beautify and minify JSON online for free. Quickly make JSON readable or compact with secure, client-side processing.',
      h1: 'Free Online JSON Formatter, Beautifier and Minifier',
      mode: 'json'
    } satisfies SeoRouteData
  },
  {
    path: 'sql-formatter',
    component: SeoRouteMarker,
    data: {
      title: 'Free Online SQL Formatter & Beautifier | Bivzy Format',
      description: 'Format and beautify SQL queries online for free. Clean up SQL scripts instantly with secure, browser-based processing.',
      h1: 'Free Online SQL Formatter and SQL Beautifier',
      mode: 'sql'
    } satisfies SeoRouteData
  },
  {
    path: 'json-to-csharp',
    component: SeoRouteMarker,
    data: {
      title: 'JSON to C# Converter Online | Bivzy Format',
      description: 'Convert JSON to C# classes online instantly. Generate C# models with optional JsonPropertyName attributes, privately in your browser.',
      h1: 'Online JSON to C# Class Converter',
      mode: 'csharp'
    } satisfies SeoRouteData
  }
];
