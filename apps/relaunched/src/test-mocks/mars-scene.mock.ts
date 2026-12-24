import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-mars-canvas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<div data-testid="mock-mars-canvas"></div>',
})
export class MarsCanvasComponent {}
