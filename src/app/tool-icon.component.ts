import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ToolIconName = 'jwt' | 'guid' | 'base64' | 'password' | 'qr' | 'timestamp' | 'regex';

@Component({
  selector: 'app-tool-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" [ngSwitch]="name">
      <g *ngSwitchCase="'jwt'">
        <rect x="4" y="3" width="16" height="18" rx="3"/>
        <path d="M8 8h8M8 12h3"/>
        <circle cx="16" cy="15" r="2"/>
        <path d="m17.5 16.5 2 2"/>
      </g>
      <g *ngSwitchCase="'guid'">
        <circle cx="12" cy="12" r="8.5"/>
        <path d="M12 7v10M7 12h10M4.5 4.5l2 2m11 11 2 2"/>
      </g>
      <g *ngSwitchCase="'base64'">
        <path d="m8 6-5 6 5 6M16 6l5 6-5 6M14 4l-4 16"/>
      </g>
      <g *ngSwitchCase="'password'">
        <circle cx="8.5" cy="15.5" r="4.5"/>
        <path d="m12 12 8-8m-3 3 2 2m-5 1 2 2"/>
      </g>
      <g *ngSwitchCase="'qr'">
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <path d="M14 14h3v3h-3zm5 0h2m-7 5v2m4-4h3v4h-3"/>
      </g>
      <g *ngSwitchCase="'timestamp'">
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 7v5l3.5 2M8 2h8"/>
      </g>
      <g *ngSwitchCase="'regex'">
        <path d="m4 7 6 5-6 5m10-1h6"/>
        <circle cx="17" cy="7" r="1"/>
      </g>
    </svg>
  `,
  styles: [`
    :host { display: grid; place-items: center; }
    svg { width: 23px; height: 23px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.7; }
  `]
})
export class ToolIconComponent {
  @Input() name: ToolIconName = 'jwt';
}
