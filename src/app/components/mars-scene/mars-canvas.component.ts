import {
  ChangeDetectionStrategy,
  Component,
  inject,
  linkedSignal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import type { NgtCameraParameters, NgtVector3 } from 'angular-three';
import { NgtCanvas } from 'angular-three/dom';

import { LandingLocationSelectionService } from '../../core/services';
import { LocationSummaryCardComponent } from '../../ui/organisms';
import { MarsScene } from './mars-scene.component';

function isWebGL2Supported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

@Component({
  standalone: true,
  selector: 'sms-mars-canvas',
  imports: [
    MatButtonModule,
    MatIconModule,
    NgtCanvas,
    MarsScene,
    LocationSummaryCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="canvas-container" class="sms-border">
      @if (webgl2Available) {
        <ngt-canvas
          [camera]="canvasCamera"
          [lookAt]="canvasLookAt"
          (created)="$event.gl.setClearColor('black')"
          shadows
        >
          <sms-mars-scene *canvasContent />
        </ngt-canvas>
      } @else {
        <div
          class="flex h-full w-full flex-col items-center justify-center p-6 text-center"
          role="img"
          aria-label="3D Mars preview unavailable because WebGL2 is not supported"
        >
          <p class="m-0 font-bold">3D Mars preview unavailable</p>
          <p class="m-0 mt-2 text-sm opacity-80">
            WebGL2 is required for the interactive Mars globe. You can still
            browse and filter all landing locations below.
          </p>
        </div>
      }

      @if (selectedLocation(); as loc) {
        @if (panelExpanded()) {
          <aside class="scene-info-panel sms-border" aria-label="Selected map details">
            <div class="scene-info-header sms-header">
              <h3 class="m-0 text-sm font-bold">Map Name</h3>
              <button
                mat-icon-button
                type="button"
                class="scene-info-close"
                aria-label="Hide map info panel"
                (click)="panelExpanded.set(false)"
              >
                <mat-icon>close</mat-icon>
              </button>
            </div>
            <div class="scene-info-body">
              <sms-location-summary-card
                [location]="loc"
                [compact]="true"
                [showHeader]="false"
              />
            </div>
          </aside>
        } @else {
          <button
            type="button"
            class="scene-info-toggle sms-border"
            aria-label="Show map info panel"
            (click)="panelExpanded.set(true)"
          >
            <span class="scene-info-toggle-coords">{{ loc.coordinates_view }}</span>
            <span>{{ loc.map_name_view }}</span>
          </button>
        }
      }
    </div>
  `,
  styles: [
    `
      #canvas-container {
        position: relative;
        width: 100%;
        height: 420px;
        overflow: hidden;
        isolation: isolate;
      }

      .scene-info-panel {
        position: absolute;
        top: 10px;
        right: 10px;
        bottom: 10px;
        z-index: 20;
        display: flex;
        flex-direction: column;
        width: min(330px, calc(100% - 20px));
        background-color: color-mix(
          in srgb,
          var(--mat-sys-surface) 90%,
          transparent
        );
        backdrop-filter: blur(8px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
      }

      .scene-info-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 4px 4px 4px 12px;
        flex-shrink: 0;
      }

      .scene-info-close {
        width: 32px;
        height: 32px;
        padding: 4px;
      }

      .scene-info-body {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
      }

      .scene-info-toggle {
        position: absolute;
        top: 10px;
        right: 10px;
        z-index: 20;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 10px;
        cursor: pointer;
        font-size: 12px;
        color: var(--mat-sys-on-surface);
        background-color: color-mix(
          in srgb,
          var(--mat-sys-surface) 90%,
          transparent
        );
        backdrop-filter: blur(8px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      }

      .scene-info-toggle-coords {
        font-weight: 700;
        color: var(--mat-sys-primary);
      }
    `,
  ],
})
export class MarsCanvasComponent {
  private readonly selectionService = inject(LandingLocationSelectionService);

  protected readonly selectedLocation = this.selectionService.selectedLocation;
  protected readonly panelExpanded = linkedSignal(() =>
    Boolean(this.selectedLocation()),
  );

  protected readonly webgl2Available = isWebGL2Supported();
  protected readonly canvasCamera: NgtCameraParameters = {
    position: [0, 0, 16],
  };
  protected readonly canvasLookAt: NgtVector3 = [0, 0, 0];
}
