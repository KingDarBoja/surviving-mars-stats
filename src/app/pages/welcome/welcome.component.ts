import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: true,
  imports: [],
  selector: 'sms-welcome',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: 'welcome.component.html',
})
export class WelcomeComponent {}
