import { ChangeDetectionStrategy, Component } from '@angular/core';

import { ExternalLinkComponent } from '../../ui/atoms';
import { FaqSectionComponent } from '../../ui/molecules';
import { ContentPageTemplateComponent } from '../../ui/templates';

@Component({
  standalone: true,
  imports: [
    ContentPageTemplateComponent,
    FaqSectionComponent,
    ExternalLinkComponent,
  ],
  selector: 'sms-faq',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: 'faq.component.html',
})
export class FaqComponent {
  readonly sourceDataRepo =
    'https://github.com/ChoGGi/SurvivingMars_Mods/tree/a2fdae7bc128150174d1c3e059e064000f87fb05/Map%20Locations';
  readonly githubRepo =
    'https://github.com/KingDarBoja/surviving-mars-stats/issues';
}
