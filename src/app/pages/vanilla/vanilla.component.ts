import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LandingLocationComponent } from "../../components/landing-location/landing-location.component";

@Component({
  standalone: true,
  imports: [LandingLocationComponent],
  selector: 'sms-vanilla-landing-location',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <sms-landing-location />
  `
})

export class VanillaLandingLocationComponent {
}