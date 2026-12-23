import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-landing-explorer-template',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex flex-col gap-8">
      <div class="w-full">
        <ng-content select="[slot=scene]" />
      </div>

      <div class="grid gap-4 grid-cols-5 pb-4">
        <div class="col-span-5 md:col-span-2">
          <ng-content select="[slot=summary]" />
        </div>
        <div class="col-span-5 md:col-span-3">
          <ng-content select="[slot=breakthroughs]" />
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <ng-content select="[slot=controls]" />
        <ng-content select="[slot=table]" />
      </div>
    </section>
  `,
})
export class LandingExplorerTemplateComponent {}
