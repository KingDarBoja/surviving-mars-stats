import {
  ChangeDetectionStrategy,
  Component,
  inject,
  linkedSignal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LandingLocationSelectionService } from '@sms/shared-data';
import { LocationSummaryCardComponent } from '@sms/shared-ui';
import type { NgtCameraParameters, NgtVector3 } from 'angular-three';
import { NgtCanvas } from 'angular-three/dom';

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
    <div id="canvas-container" class="sms-hud-panel">
      @if (webgl2Available) {
        <ngt-canvas
          [camera]="canvasCamera"
          [lookAt]="canvasLookAt"
          (created)="$event.gl.setClearColor('#050911')"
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
          <p class="m-0 font-bold uppercase tracking-wider sms-display">
            3D Mars preview unavailable
          </p>
          <p class="m-0 mt-2 text-sm opacity-80">
            WebGL2 is required for the interactive Mars globe. You can still
            browse and filter all landing locations below.
          </p>
        </div>
      }

      <div class="orbital-readout" aria-hidden="true">
        <span class="orbital-label">ORBITAL SCAN // MARS</span>
        @if (selectedLocation(); as activeLoc) {
          <span class="orbital-coords">{{ activeLoc.coordinates_view }}</span>
        }
      </div>

      @if (selectedLocation(); as loc) {
        @if (panelExpanded()) {
          <aside
            class="scene-info-panel sms-hud-panel sms-hud-panel-chamfered"
            aria-label="Selected map details"
          >
            <div class="scene-info-header sms-hud-header">
              <h3 class="m-0 text-xs font-bold tracking-widest">Map Name</h3>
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
            class="scene-info-toggle sms-hud-panel"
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
        background-color: #050911;
      }

      .orbital-readout {
        position: absolute;
        top: 10px;
        left: 12px;
        z-index: 15;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 4px 10px;
        background: rgba(9, 16, 28, 0.78);
        border: 1px solid rgba(74, 114, 163, 0.55);
        border-left: 3px solid #4cc9f0;
        pointer-events: none;
        font-family: 'Rajdhani', 'Exo 2', sans-serif;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.12em;
      }

      .orbital-label {
        color: #8ea9c8;
      }

      .orbital-coords {
        color: #f0b443;
      }

      .scene-info-panel {
        position: absolute;
        top: 10px;
        right: 10px;
        bottom: 10px;
        z-index: 20;
        display: flex;
        flex-direction: column;
        width: min(336px, calc(100% - 20px));
        overflow: hidden;
        background-color: var(--sms-bg-surface-glass);
        backdrop-filter: blur(10px);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.48);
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
        overflow-x: hidden;
        overflow-y: auto;
      }

      .scene-info-toggle {
        position: absolute;
        top: 10px;
        right: 10px;
        z-index: 20;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        cursor: pointer;
        font-family: var(--sms-font-display);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--sms-text-primary);
        background-color: var(--sms-bg-surface-glass);
        border-left: 3px solid var(--sms-accent-gold);
        backdrop-filter: blur(8px);
      }

      .scene-info-toggle-coords {
        color: var(--sms-accent-gold);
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
