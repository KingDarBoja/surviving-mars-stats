import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import {
  beforeRender,
  extend,
  NgtArgs,
  NgtQuaternion,
  NgtVector3,
} from 'angular-three';
import {
  NgtsHTML,
  type NgtsHTMLContentOptions,
  type NgtsHTMLOptions,
} from 'angular-three-soba/misc';
import {
  CircleGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshBasicMaterialParameters,
  RingGeometry,
  SphereGeometry,
} from 'three';

extend({
  Group,
  Mesh,
  CircleGeometry,
  RingGeometry,
  SphereGeometry,
  MeshBasicMaterial,
});

@Component({
  selector: 'sms-mars-hex-marker',
  standalone: true,
  imports: [NgtArgs, NgtsHTML],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngt-group [position]="position()" [quaternion]="quaternion()">
      <ngt-mesh [position]="[0, 0, 0.01]" [rotation]="hexRotation">
        <ngt-circle-geometry *args="hexFillGeoArgs" />
        <ngt-mesh-basic-material [parameters]="hexFillMatParams" />
      </ngt-mesh>

      <ngt-mesh [position]="[0, 0, 0.02]" [rotation]="hexRotation">
        <ngt-ring-geometry *args="hexRingGeoArgs" />
        <ngt-mesh-basic-material [parameters]="hexRingMatParams" />
      </ngt-mesh>

      <ngt-mesh #pulseMesh [position]="[0, 0, 0.03]" [rotation]="hexRotation">
        <ngt-ring-geometry *args="hexPulseGeoArgs" />
        <ngt-mesh-basic-material
          #pulseMaterial
          [parameters]="hexPulseMatParams"
        />
      </ngt-mesh>

      <ngt-mesh [position]="[0, 0, 0.04]">
        <ngt-sphere-geometry *args="centerDotGeoArgs" />
        <ngt-mesh-basic-material [parameters]="centerDotMatParams" />
      </ngt-mesh>

      @if (coordinatesLabel() || mapNameLabel()) {
        <ngts-html [options]="htmlOptions">
          <div [htmlContent]="htmlContentOptions">
            <div class="mars-marker-badge">
              @if (coordinatesLabel(); as coords) {
                <span class="mars-marker-coords">{{ coords }}</span>
              }
              @if (mapNameLabel(); as mapName) {
                <span class="mars-marker-map">{{ mapName }}</span>
              }
            </div>
          </div>
        </ngts-html>
      }
    </ngt-group>
  `,
  styles: [
    `
      .mars-marker-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border: 1px solid #4a72a3;
        border-left: 3px solid #f0b443;
        background: rgba(13, 23, 40, 0.9);
        color: #eaf2fb;
        font-family: 'Exo 2', Roboto, sans-serif;
        font-size: 11px;
        line-height: 1.2;
        white-space: nowrap;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55);
        clip-path: polygon(
          0 0,
          calc(100% - 6px) 0,
          100% 6px,
          100% 100%,
          0 100%
        );
        transform: translate(14px, -50%);
      }

      .mars-marker-coords {
        font-family: 'Rajdhani', 'Exo 2', sans-serif;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: #f0b443;
      }

      .mars-marker-map {
        color: #eaf2fb;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
    `,
  ],
})
export class MarsHexMarkerComponent {
  readonly position = input.required<[number, number, number]>();
  readonly quaternion = input.required<NgtQuaternion>();
  readonly coordinatesLabel = input<string>('');
  readonly mapNameLabel = input<string>('');

  /** Rotates 6-segment geometries by 30° for a pointy-top hexagon. */
  protected readonly hexRotation: NgtVector3 = [0, 0, Math.PI / 6];

  protected readonly hexFillGeoArgs: ConstructorParameters<
    typeof CircleGeometry
  > = [0.36, 6];
  protected readonly hexFillMatParams: MeshBasicMaterialParameters = {
    color: 0xf0b443,
    transparent: true,
    opacity: 0.24,
    side: DoubleSide,
    depthWrite: false,
  };

  protected readonly hexRingGeoArgs: ConstructorParameters<
    typeof RingGeometry
  > = [0.34, 0.45, 6];
  protected readonly hexRingMatParams: MeshBasicMaterialParameters = {
    color: 0xf0b443,
    side: DoubleSide,
  };

  protected readonly hexPulseGeoArgs: ConstructorParameters<
    typeof RingGeometry
  > = [0.49, 0.56, 6];
  protected readonly hexPulseMatParams: MeshBasicMaterialParameters = {
    color: 0x4cc9f0,
    transparent: true,
    opacity: 0.75,
    side: DoubleSide,
    depthWrite: false,
  };

  protected readonly centerDotGeoArgs: ConstructorParameters<
    typeof SphereGeometry
  > = [0.1, 16, 16];
  protected readonly centerDotMatParams: MeshBasicMaterialParameters = {
    color: 0xfff6e0,
  };

  protected readonly htmlOptions: Partial<NgtsHTMLOptions> = {
    position: [0, 0, 0.35],
    occlude: false,
  };

  protected readonly htmlContentOptions: Partial<NgtsHTMLContentOptions> = {
    center: false,
    pointerEvents: 'none',
    zIndexRange: [10, 1],
  };

  private readonly pulseMeshRef = viewChild<ElementRef<Mesh>>('pulseMesh');
  private readonly pulseMaterialRef =
    viewChild<ElementRef<MeshBasicMaterial>>('pulseMaterial');
  private pulsePhase = 0;

  constructor() {
    beforeRender(({ delta }) => {
      this.pulsePhase = (this.pulsePhase + delta * 1.4) % 1;
      const scale = 1 + this.pulsePhase * 0.45;
      const pulseMesh = this.pulseMeshRef()?.nativeElement;
      if (pulseMesh) {
        pulseMesh.scale.set(scale, scale, 1);
      }
      const pulseMaterial = this.pulseMaterialRef()?.nativeElement;
      if (pulseMaterial) {
        pulseMaterial.opacity = (1 - this.pulsePhase) * 0.75;
      }
    });
  }
}
