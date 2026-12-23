import {
  ChangeDetectionStrategy,
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { beforeRender, extend, NgtArgs, NgtVector3 } from 'angular-three';
import { textureResource } from 'angular-three-soba/loaders';
import {
  FrontSide,
  GLSL3,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshBasicMaterialParameters,
  MeshStandardMaterial,
  MeshStandardMaterialParameters,
  MultiplyBlending,
  ShaderMaterial,
  ShaderMaterialParameters,
  SphereGeometry,
} from 'three';

import marsFragmentShader from '../../assets/shaders/mars/marsFragment.glsl';
import marsVertexShader from '../../assets/shaders/mars/marsVertex.glsl';
import { LandingLocationSelectionService } from '../../core/services';
import {
  getTargetPlanetYRotation,
  latLonToCartesian,
} from './mars-coordinates.util';

extend({
  Group,
  Mesh,
  SphereGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  ShaderMaterial,
});

function normalizeAngleDelta(delta: number): number {
  let wrapped = (delta + Math.PI) % (2 * Math.PI);
  if (wrapped < 0) {
    wrapped += 2 * Math.PI;
  }
  return wrapped - Math.PI;
}

@Component({
  selector: 'sms-mars-mesh',
  imports: [NgtArgs],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngt-mesh [position]="[0, 0, 0]" receiveShadow>
      <ngt-sphere-geometry *args="overlayGeoArgs" />
      <ngt-mesh-standard-material [parameters]="overlayMatParams" />
    </ngt-mesh>

    <ngt-group #marsGroup [position]="position()">
      <ngt-mesh castShadow>
        <ngt-sphere-geometry *args="geometryArgs" />

        @let _textures = marsTextures.value();
        @if (_textures) {
          <ngt-shader-material [parameters]="marsShaderParameters">
            <ngt-value
              attach="uniforms"
              [rawValue]="{
                diffuseTexture: { value: _textures.map },
                normalTexture: { value: _textures.normalMap },
                bumpTexture: { value: _textures.bumpMap },
              }"
            />
          </ngt-shader-material>
        }
      </ngt-mesh>

      @if (markerPosition(); as pos) {
        <ngt-mesh [position]="pos">
          <ngt-sphere-geometry *args="markerGeoArgs" />
          <ngt-mesh-basic-material [parameters]="markerMatParams" />
        </ngt-mesh>
      }
    </ngt-group>
  `,
})
export class MarsMeshComponent {
  private readonly selectionService = inject(LandingLocationSelectionService);

  readonly position = input<NgtVector3>([0, 0, 0]);

  private readonly sphereSegments = 64;
  private readonly sphereRadius = 6.8;
  private readonly markerRadius = 6.92;

  protected readonly geometryArgs: ConstructorParameters<
    typeof SphereGeometry
  > = [this.sphereRadius, this.sphereSegments, this.sphereSegments];

  protected readonly overlayGeoArgs: ConstructorParameters<
    typeof SphereGeometry
  > = [this.sphereRadius + 0.05, this.sphereSegments, this.sphereSegments];

  protected readonly markerGeoArgs: ConstructorParameters<
    typeof SphereGeometry
  > = [0.18, 16, 16];

  protected readonly markerMatParams: MeshBasicMaterialParameters = {
    color: 0xff9d6f,
  };

  protected readonly overlayMatParams: MeshStandardMaterialParameters = {
    color: 0xbd5417,
    wireframe: false,
    flatShading: false,
    transparent: true,
    opacity: 0.5,
    premultipliedAlpha: true,
    blending: MultiplyBlending,
  };

  protected readonly markerPosition = computed<NgtVector3 | null>(() => {
    const loc = this.selectionService.selectedLocation();
    if (!loc) {
      return null;
    }
    return latLonToCartesian(
      loc.latitude_deg,
      loc.latitude,
      loc.longitude_deg,
      loc.longitude,
      this.markerRadius,
    );
  });

  private readonly marsGroupRef =
    viewChild.required<ElementRef<Group>>('marsGroup');

  protected readonly marsTextures = textureResource(() => ({
    map: './textures/mars_4k_color.jpg',
    bumpMap: './textures/mars_4k_topo.jpg',
    normalMap: './textures/mars_4k_normal.jpg',
  }));

  protected readonly marsShaderParameters: ShaderMaterialParameters = {
    glslVersion: GLSL3,
    vertexShader: marsVertexShader,
    fragmentShader: marsFragmentShader,
    side: FrontSide,
    uniforms: {
      diffuseTexture: { value: null },
      normalTexture: { value: null },
      bumpTexture: { value: null },
    },
  };

  constructor() {
    beforeRender(({ delta }) => {
      this.animate(delta);
    });
  }

  private animate(delta: number): void {
    const marsGroupEl = this.marsGroupRef().nativeElement;
    const loc = this.selectionService.selectedLocation();

    if (loc) {
      const targetY = getTargetPlanetYRotation(loc.longitude_deg, loc.longitude);
      const diff = normalizeAngleDelta(targetY - marsGroupEl.rotation.y);
      marsGroupEl.rotation.y += diff * Math.min(1, 3 * delta);
    } else {
      marsGroupEl.rotateY(0.0042 * delta);
    }
  }
}
