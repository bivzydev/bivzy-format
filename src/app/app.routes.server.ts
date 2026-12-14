import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'json-formatter',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'sql-formatter',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'json-to-csharp',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'json-validator',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'developer-tools',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'what-is-jwt',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'jwt-decoder',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'uuid-vs-guid',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'guid-generator',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'base64-encoder',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'password-generator',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'qr-code-generator',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'unix-timestamp-converter',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'regex-tester',
    renderMode: RenderMode.Prerender
  },
  {
    path: '**',
    renderMode: RenderMode.Server
  }
];
