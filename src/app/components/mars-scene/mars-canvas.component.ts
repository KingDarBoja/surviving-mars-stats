import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgtCameraParameters, NgtVector3 } from 'angular-three';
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
  imports: [NgtCanvas, MarsScene],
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
    </div>
  `,
  styles: [
    `
      #canvas-container {
        width: 100%;
        height: 420px;
      }
    `,
  ],
})
export class MarsCanvasComponent {
  protected readonly webgl2Available = isWebGL2Supported();
  protected readonly canvasCamera: NgtCameraParameters = {
    position: [0, 0, 16],
  };
  protected readonly canvasLookAt: NgtVector3 = [0, 0, 0];
}
