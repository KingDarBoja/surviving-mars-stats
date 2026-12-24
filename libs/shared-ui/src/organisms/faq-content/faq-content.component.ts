import { ChangeDetectionStrategy, Component } from '@angular/core';

import { ExternalLinkComponent, PanelHeaderComponent } from '../../atoms';
import { FaqSectionComponent } from '../../molecules';

@Component({
  standalone: true,
  selector: 'sms-faq-content',
  imports: [PanelHeaderComponent, FaqSectionComponent, ExternalLinkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="sms-hud-panel flex flex-col">
      <sms-panel-header title="Mission Briefing & FAQ" badge="DOCS" />
      <div class="p-4 flex flex-col gap-3">
        <sms-faq-section title="About this website">
          This site is dedicated to Surviving Mars players who want to locate a
          landing area matching their preferred topography, resources, disasters,
          and breakthroughs. Both the <b>Vanilla</b> and <b>Relaunched</b> views
          are deployed as standalone frontend applications sharing a unified
          Atomic Design system.
        </sms-faq-section>

        <sms-faq-section title="Source data">
          Special thanks to ChoGGi for providing all CSV files for each version
          of the game (including DLCs). You can find those in this
          <sms-external-link [href]="sourceDataRepo"
            >GitHub repository</sms-external-link
          >.
        </sms-faq-section>

        <sms-faq-section title="How do I report a bug?" [showDivider]="false">
          You can report bugs or submit feature requests on the
          <sms-external-link [href]="githubRepo"
            >GitHub repository</sms-external-link
          >.
        </sms-faq-section>
      </div>
    </section>
  `,
})
export class FaqContentComponent {
  readonly sourceDataRepo =
    'https://github.com/ChoGGi/SurvivingMars_Mods/tree/a2fdae7bc128150174d1c3e059e064000f87fb05/Map%20Locations';
  readonly githubRepo =
    'https://github.com/KingDarBoja/surviving-mars-stats/issues';
}
