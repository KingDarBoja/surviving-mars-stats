import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import type { NavLinkItem } from '../../molecules';
import { NavigationBarComponent } from '../../organisms';

@Component({
  standalone: true,
  selector: 'sms-app-shell-template',
  imports: [NavigationBarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shell-layout">
      <sms-navigation-bar
        [logoUrl]="logoUrl()"
        [logoAlt]="logoAlt()"
        [editionBadge]="editionBadge()"
        [navLinks]="navLinks()"
        [showLocaleSelect]="showLocaleSelect()"
      />

      <main class="shell-main container mx-auto py-5 px-4">
        <div class="shell-frame sms-hud-panel p-4 sm:p-5">
          <ng-content />
        </div>
      </main>

      <footer class="shell-footer">
        <div class="container mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="footer-brand">
            SURVIVING MARS TELEMETRY // FAN-MADE MISSION TOOL
          </span>
          <span class="footer-meta">
            DATA: CHOGGI CSV ARCHIVE
          </span>
        </div>
      </footer>
    </div>
  `,
  styles: [
    `
      .shell-layout {
        min-height: 100dvh;
        display: flex;
        flex-direction: column;
      }

      .shell-main {
        flex: 1 0 auto;
      }

      .shell-footer {
        border-top: 1px solid var(--sms-border);
        background-color: var(--sms-bg-toolbar);
        color: var(--sms-text-secondary);
        font-family: var(--sms-font-display);
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
    `,
  ],
})
export class AppShellTemplateComponent {
  readonly logoUrl = input.required<string>();
  readonly logoAlt = input('Surviving Mars logo');
  readonly editionBadge = input<string | null>(null);
  readonly navLinks = input.required<readonly NavLinkItem[]>();
  readonly showLocaleSelect = input(true);
}
