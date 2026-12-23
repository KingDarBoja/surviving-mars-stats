import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { beforeRender, extend, NgtArgs, NgtVector3 } from 'angular-three';
import { textureResource } from 'angular-three-soba/loaders';
import {
  FrontSide,
  GLSL3,
  Mesh,
  MeshStandardMaterial,
  MeshStandardMaterialParameters,
  MultiplyBlending,
  ShaderMaterial,
  ShaderMaterialParameters,
  SphereGeometry,
} from 'three';

import marsFragmentShader from '../../assets/shaders/mars/marsFragment.glsl';
import marsVertexShader from '../../assets/shaders/mars/marsVertex.glsl';

extend({ Mesh, SphereGeometry, MeshStandardMaterial, ShaderMaterial });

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

    <ngt-mesh #mesh [position]="position()" castShadow>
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
  `,
})
export class MarsMeshComponent {
  readonly position = input<NgtVector3>([0, 0, 0]);

  private readonly sphereSegments = 64;
  private readonly sphereRadius = 6.8;

  protected readonly geometryArgs: ConstructorParameters<
    typeof SphereGeometry
  > = [this.sphereRadius, this.sphereSegments, this.sphereSegments];

  protected readonly overlayGeoArgs: ConstructorParameters<
    typeof SphereGeometry
  > = [this.sphereRadius + 0.05, this.sphereSegments, this.sphereSegments];

  protected readonly overlayMatParams: MeshStandardMaterialParameters = {
    color: 0xbd5417,
    wireframe: false,
    flatShading: false,
    transparent: true,
    opacity: 0.5,
    premultipliedAlpha: true,
    blending: MultiplyBlending,
  };

  private readonly meshRef = viewChild.required<ElementRef<Mesh>>('mesh');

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
    const sphereMeshEl = this.meshRef().nativeElement;
    sphereMeshEl.rotateY(0.0042 * delta);
  }
}
