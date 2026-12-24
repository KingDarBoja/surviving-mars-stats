import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-catalog-page-template',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex flex-col gap-4">
      <ng-content select="[slot=header]" />
      <ng-content select="[slot=tabs]" />
      <ng-content select="[slot=toolbar]" />
      <ng-content select="[slot=content]" />
      <ng-content select="[slot=detail]" />
    </section>
  `,
})
export class CatalogPageTemplateComponent {}
