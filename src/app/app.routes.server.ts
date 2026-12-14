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
    path: '**',
    renderMode: RenderMode.Server
  }
];
