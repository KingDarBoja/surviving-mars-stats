import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  ContentPageTemplateComponent,
  ExternalLinkComponent,
  PanelHeaderComponent,
  StatRowComponent,
  StatusBadgeComponent,
} from '@sms/shared-ui';

import { environment } from '../../../environments/environment';

@Component({
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    ContentPageTemplateComponent,
    PanelHeaderComponent,
    StatusBadgeComponent,
    StatRowComponent,
    ExternalLinkComponent,
  ],
  selector: 'sms-relaunched-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-content-page-template>
      <div class="sms-hud-panel overflow-hidden">
        <sms-panel-header
          title="Surviving Mars: Relaunched"
          badge="TELEMETRY STANDBY"
        />

        <div class="p-6 flex flex-col gap-6">
          <div class="flex flex-col sm:flex-row items-center gap-6">
            <img
              class="relaunched-logo object-contain"
              src="icons/official/relaunched_logo_base.png"
              alt="Surviving Mars: Relaunched logo"
            />
            <div class="flex flex-col gap-2 text-center sm:text-left">
              <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 class="m-0 text-2xl sm:text-3xl font-bold uppercase tracking-wider">
                  Relaunched Explorer
                </h1>
                <sms-status-badge label="STANDBY" tone="cyan" />
              </div>
              <p class="m-0 relaunched-copy">
                This standalone frontend application is pre-configured with the
                desaturated obsidian &amp; copper <b>Surviving Mars: Relaunched</b>
                HUD theme and shared Atomic Design system. Once Relaunched map
                coordinate CSV datasets are extracted, the interactive 3D globe
                and telemetry grid will activate here.
              </p>
            </div>
          </div>

          <div class="sms-hud-panel p-4 flex flex-col gap-1">
            <h2 class="m-0 mb-2 text-sm font-bold uppercase tracking-widest relaunched-section-title">
              System Readiness
            </h2>
            <sms-stat-row
              label="UI Design System (Relaunched Palette)"
              value="ONLINE"
              [highlight]="true"
            />
            <sms-stat-row
              label="Atomic Explorer Shell & Routing"
              value="READY"
            />
            <sms-stat-row
              label="Standalone GitHub Pages Pipeline"
              value="CONFIGURED"
            />
            <sms-stat-row
              label="Relaunched Map CSV Dataset"
              value="PENDING EXTRACTION"
            />
          </div>

          <div class="flex flex-wrap items-center justify-between gap-4 pt-1">
            <p class="m-0 text-sm relaunched-copy">
              Track dataset integration or contribute on
              <sms-external-link [href]="issuesUrl">GitHub Issues</sms-external-link>.
            </p>
            <a mat-flat-button [href]="vanillaUrl" class="launch-vanilla-btn">
              <mat-icon>planet</mat-icon>
              <span>Launch Vanilla Explorer</span>
            </a>
          </div>
        </div>
      </div>
    </sms-content-page-template>
  `,
  styles: [
    `
      .relaunched-logo {
        height: 68px;
        max-width: 220px;
      }

      .relaunched-copy {
        color: var(--sms-text-secondary);
        line-height: 1.6;
      }

      .relaunched-section-title {
        color: var(--sms-accent-cyan);
      }

      .launch-vanilla-btn {
        font-family: var(--sms-font-display);
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
    `,
  ],
})
export class RelaunchedHomeComponent {
  protected readonly vanillaUrl = environment.vanilla;
  protected readonly issuesUrl =
    'https://github.com/KingDarBoja/surviving-mars-stats/issues';
}
