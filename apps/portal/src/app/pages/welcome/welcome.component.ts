import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  ContentPageTemplateComponent,
  EditionCardComponent,
  StatusBadgeComponent,
} from '@sms/shared-ui';

import { environment } from '../../../environments/environment';

@Component({
  standalone: true,
  imports: [
    ContentPageTemplateComponent,
    EditionCardComponent,
    StatusBadgeComponent,
  ],
  selector: 'sms-portal-welcome',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-content-page-template>
      <header class="portal-hero sms-hud-panel p-6 sm:p-8 flex flex-col gap-4">
        <div class="flex flex-wrap items-center gap-2">
          <sms-status-badge label="MISSION CONTROL HUB" tone="gold" />
          <sms-status-badge label="STANDALONE APPS" tone="cyan" />
        </div>
        <h1 class="hero-title m-0 text-3xl sm:text-4xl font-bold uppercase tracking-wider">
          Surviving Mars — Landing Location Telemetry
        </h1>
        <p class="hero-copy m-0 max-w-3xl text-sm sm:text-base">
          Select a standalone frontend edition below to launch its dedicated
          landing-location telemetry interface. Both apps share a unified
          Atomic Design system styled after the in-game mission control HUD.
        </p>
        <div class="flex flex-wrap items-center gap-2 pt-1">
          <sms-status-badge label="50,901 Coordinates" tone="muted" />
          <sms-status-badge label="8 DLC Datasets" tone="muted" />
          <sms-status-badge label="9 Languages" tone="muted" />
          <sms-status-badge label="3D Orbital Globe" tone="muted" />
        </div>
      </header>

      <section
        class="grid grid-cols-1 md:grid-cols-2 gap-5"
        aria-label="Available editions"
      >
        <sms-edition-card
          title="Surviving Mars (Vanilla)"
          subtitle="Original 2018 Release + DLCs"
          description="Full interactive 3D Mars globe with Phobos and Deimos, searchable AG Grid telemetry table across 50,901 landing coordinates, 4-segment resource and threat meters, and breakthrough inspection across 8 game/DLC configurations."
          logoUrl="icons/official/vanilla_logo_base.png"
          badgeLabel="LIVE // FULL TELEMETRY"
          badgeTone="gold"
          ctaLabel="Launch Vanilla"
          [href]="vanillaUrl"
          [highlights]="vanillaHighlights"
          accent="vanilla"
        />

        <sms-edition-card
          title="Surviving Mars: Relaunched"
          subtitle="Remastered Edition Explorer & Database"
          description="Full standalone Relaunched explorer with 50,901 map coordinates, 3D Mars globe, interactive in-game hexagonal Tech Tree, and 9 browsable game database views powered by extracted game assets."
          logoUrl="icons/official/relaunched_logo_base.png"
          badgeLabel="LIVE // FULL DATABASE"
          badgeTone="cyan"
          ctaLabel="Launch Relaunched"
          [href]="relaunchedUrl"
          [highlights]="relaunchedHighlights"
          accent="relaunched"
        />
      </section>
    </sms-content-page-template>
  `,
  styles: [
    `
      .portal-hero {
        border-left: 4px solid var(--sms-accent-gold);
      }

      .hero-title {
        color: var(--sms-text-primary);
      }

      .hero-copy {
        color: var(--sms-text-secondary);
        line-height: 1.6;
      }
    `,
  ],
})
export class PortalWelcomeComponent {
  protected readonly vanillaUrl = environment.vanilla;
  protected readonly relaunchedUrl = environment.relaunched;

  protected readonly vanillaHighlights: readonly string[] = [
    '50,901 coordinates across Base, Green Planet, and Below & Beyond',
    'Interactive WebGL2 3D Mars scene with hex landing marker',
    'Off-main-thread Web Worker CSV parsing and caching',
    'Full 9-language localization (EN, BR, FR, GE, PO, RU, SC, SP, TR)',
  ];

  protected readonly relaunchedHighlights: readonly string[] = [
    '50,901 compacted map coordinates joined with 144 map templates',
    'Interactive cosmic SVG hexagonal Tech Tree with wishlist & search',
    'Achievements, Buildings, Factions, Laws, Sponsors & Milestones',
    'Resources, Commanders, Maps, and Colonist Specializations',
  ];
}
