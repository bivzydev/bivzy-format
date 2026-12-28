import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { SEO_PAGES } from './seo-pages';

@Component({
  selector: 'app-seo-route',
  standalone: true,
  template: '',
  styles: [':host { display: none; }']
})
export class SeoRouteMarker {}

export const routes: Routes = [
  { path: '', component: SeoRouteMarker, data: SEO_PAGES.home },
  { path: 'json-formatter', component: SeoRouteMarker, data: SEO_PAGES.json },
  { path: 'sql-formatter', component: SeoRouteMarker, data: SEO_PAGES.sql },
  { path: 'json-to-csharp', component: SeoRouteMarker, data: SEO_PAGES.csharp },
  { path: 'json-validator', component: SeoRouteMarker, data: SEO_PAGES.validator },
  { path: 'developer-tools', component: SeoRouteMarker, data: SEO_PAGES.tools },
  { path: 'what-is-jwt', component: SeoRouteMarker, data: SEO_PAGES.whatIsJwt },
  { path: 'jwt-decoder', component: SeoRouteMarker, data: SEO_PAGES.jwtDecoder },
  { path: 'uuid-vs-guid', component: SeoRouteMarker, data: SEO_PAGES.uuidVsGuid },
  { path: 'guid-generator', component: SeoRouteMarker, data: SEO_PAGES.guidGenerator },
  { path: 'base64-encoder', component: SeoRouteMarker, data: SEO_PAGES.base64Encoder },
  { path: 'password-generator', component: SeoRouteMarker, data: SEO_PAGES.passwordGenerator },
  { path: 'qr-code-generator', component: SeoRouteMarker, data: SEO_PAGES.qrCodeGenerator },
  { path: 'unix-timestamp-converter', component: SeoRouteMarker, data: SEO_PAGES.unixTimestampConverter },
  { path: 'regex-tester', component: SeoRouteMarker, data: SEO_PAGES.regexTester }
];
