import { Injectable, signal } from '@angular/core';

import type { LandingLocationSchemaColumn } from '../../shared/services';

@Injectable({ providedIn: 'root' })
export class LandingLocationSelectionService {
  readonly selectedLocation = signal<LandingLocationSchemaColumn | undefined>(
    undefined,
  );

  selectLocation(location: LandingLocationSchemaColumn | undefined): void {
    this.selectedLocation.set(location);
  }
}
