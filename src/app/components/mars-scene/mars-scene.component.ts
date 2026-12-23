import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import { KeyValuePipe } from '@angular/common';
import { extend, NgtArgs, NgtVector3 } from 'angular-three';
import { Color, DirectionalLight, Group } from 'three';

import { MarsMeshComponent } from './mars-mesh.component';
import { MarsAtmosphereMeshComponent } from './mars-atmosphere-mesh.component';
import { PhobosComponent } from './phobos-mesh.component';
import { DeimosComponent } from './deimos-mesh.component';

extend({
  Color,
  Group,
  DirectionalLight,
});

@Component({
  selector: 'sms-mars-scene',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    KeyValuePipe,
    NgtArgs,
    MarsMeshComponent,
    MarsAtmosphereMeshComponent,
    PhobosComponent,
    DeimosComponent,
  ],
  template: `
    <ngt-color attach="background" *args="sceneColorArgs" />

    <ngt-directional-light
      *args="sunLightArgs"
      [position]="sunLightPosition"
      castShadow
    >
      @for (prop of sunLightShadowCamera | keyvalue; track prop.key) {
        <ngt-value
          [attach]="['shadow', 'camera', prop.key]"
          [rawValue]="prop.value"
        />
      }
    </ngt-directional-light>

    <ngt-group [rotation]="marsTiltRotation">
      <sms-mars-mesh />
      <sms-atmosphere-mesh />
    </ngt-group>

    <ngt-group>
      <sms-phobos />
      <sms-deimos />
    </ngt-group>
  `,
})
export class MarsScene {
  protected readonly sceneColor = new Color().setHex(0x303030);
  protected readonly sceneColorArgs: ConstructorParameters<typeof Color> = [
    this.sceneColor.r,
    this.sceneColor.g,
    this.sceneColor.b,
  ];

  protected readonly sunLightArgs: ConstructorParameters<
    typeof DirectionalLight
  > = [0xffddaa, 18];
  protected readonly sunLightPosition: NgtVector3 = [-16, 0, 10];
  protected readonly sunLightShadowCamera = {
    left: -20,
    right: 20,
    top: 20,
    bottom: -20,
    near: 1,
    far: 60,
  };

  /** Mars axial tilt angle (-25.2 degrees) applied declaratively once. */
  protected readonly marsTiltRotation: NgtVector3 = [
    0,
    0,
    -(25.2 * Math.PI) / 180,
  ];
}
