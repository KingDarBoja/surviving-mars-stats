import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  input,
} from '@angular/core';
import { extend, NgtArgs, NgtVector3 } from 'angular-three';
import {
  AdditiveBlending,
  BackSide,
  GLSL3,
  Mesh,
  ShaderMaterial,
  ShaderMaterialParameters,
  SphereGeometry,
} from 'three';

import atmosphereFragmentShader from '../../assets/shaders/atmosphere/atmosphereFragment.glsl';
import atmosphereVertexShader from '../../assets/shaders/atmosphere/atmosphereVertex.glsl';

extend({ Mesh, SphereGeometry, ShaderMaterial });

@Component({
  selector: 'sms-atmosphere-mesh',
  imports: [NgtArgs],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngt-mesh [position]="position()" [scale]="atmosphereScale">
      <ngt-sphere-geometry *args="geometryArgs" />
      <ngt-shader-material [parameters]="atmosphereShaderParameters" />
    </ngt-mesh>
  `,
})
export class MarsAtmosphereMeshComponent {
  readonly position = input<NgtVector3>([0, 0, 0]);

  protected readonly atmosphereScale: NgtVector3 = [1.25, 1.25, 1.25];
  protected readonly geometryArgs: ConstructorParameters<
    typeof SphereGeometry
  > = [6.8, 64, 64];

  protected readonly atmosphereShaderParameters: ShaderMaterialParameters = {
    glslVersion: GLSL3,
    vertexShader: atmosphereVertexShader,
    fragmentShader: atmosphereFragmentShader,
    side: BackSide,
    blending: AdditiveBlending,
    transparent: true,
  };
}
