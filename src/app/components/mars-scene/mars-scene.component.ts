import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  viewChild,
  ChangeDetectionStrategy
} from '@angular/core';
import { KeyValuePipe } from '@angular/common';
import { beforeRender, extend, NgtArgs, NgtVector3 } from 'angular-three';

import {
  AxesHelper,
  CameraHelper,
  Color,
  DirectionalLight,
  DirectionalLightHelper,
  Group,
} from 'three';

import { MarsMeshComponent } from './mars-mesh.component';
import { MarsAtmosphereMeshComponent } from './mars-atmosphere-mesh.component';
import { PhobosComponent } from './phobos-mesh.component';
import { DeimosComponent } from './deimos-mesh.component';

extend({
  Color,
  Group,
  DirectionalLight,
  DirectionalLightHelper,
  CameraHelper,
  AxesHelper,
});

/**
 * - `CUSTOM_ELEMENTS_SCHEMA` is required to use Angular Three elements in the
 *   template.
 */
@Component({
  selector: 'sms-mars-scene',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [
    KeyValuePipe,
    NgtArgs,
    MarsMeshComponent,
    MarsAtmosphereMeshComponent,
    PhobosComponent,
    DeimosComponent,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngt-color attach="background" *args="sceneColorArgs" />

    <ngt-directional-light
      *args="sunLightArgs"
      [position]="sunLightPosition"
      castShadow
      #sunLight
    >
      @for (prop of sunLightShadowCamera | keyvalue; track prop.key) {
        <ngt-value
          [attach]="['shadow', 'camera', prop.key]"
          [rawValue]="prop.value"
        />
      }
    </ngt-directional-light>

    <!-- <ngt-axes-helper *args="[20]" /> -->

    <ngt-group #marsPlanetGroup>
      <sms-mars-mesh />
      <sms-atmosphere-mesh />
    </ngt-group>

    <ngt-group #marsOrbitGroup>
      <sms-phobos />
      <sms-deimos />
    </ngt-group>
  `,
})
export class MarsScene {
  /* -------------------- SCENE COLOR CONFIG -------------------- */

  /** Convert from Hex to RGB to avoid typing errors. */
  protected sceneColor = new Color().setHex(0x303030);
  /** NgtArgs accepts an array of Constructor Arguments that the entity accepts.
   * In this case, it requires a triplet. */
  protected sceneColorArgs: ConstructorParameters<typeof Color> = [
    this.sceneColor.r,
    this.sceneColor.g,
    this.sceneColor.b,
  ];

  /* -------------------- LIGHTING CONFIG -------------------- */

  /** Pass a warm color to light elements. */
  protected sunLightArgs: ConstructorParameters<typeof DirectionalLight> = [
    0xffddaa, 18,
  ];
  protected sunLightPosition: NgtVector3 = [-16, 0, 10];
  protected sunLightShadowCamera = {
    left: -20,
    right: 20,
    top: 20,
    bottom: -20,
    near: 1,
    far: 60,
  };

  sunLight = viewChild<ElementRef<DirectionalLight>>('sunLight');

  /** Uncomment to display the directional light helper. */
  // sunLightHelper = helper(this.sunLight, () => DirectionalLightHelper, {
  //   args: () => [5, '#FFFFFF'] as [number, ColorRepresentation],
  // });

  /** Uncomment to display the directional light shadow frustum. */
  // sunLightCameraShadowHelper = helper(
  //   () => this.sunLight()?.nativeElement.shadow.camera,
  //   () => CameraHelper,
  //   {},
  // );

  /* -------------------- ANIMATION CONFIG -------------------- */

  /** Select the group element to perform some animation changes. */
  private _marsPlanetGroupRef =
    viewChild.required<ElementRef<Group>>('marsPlanetGroup');

  /** Mars axis tilt angle in radians. */
  private readonly _marsTiltAngle = -(25.2 * Math.PI) / 180;

  constructor() {
    beforeRender(() => {
      this.animate();
    });
  }

  /**
   * We want to avoid putting the tilt angle at the mars child mesh as the
   * rotation speed can mess up the alignment of the geometry.
   */
  private animate() {
    const marsPlanetGroupEl = this._marsPlanetGroupRef().nativeElement;

    /** The tilt angle. */
    marsPlanetGroupEl.rotation.z = this._marsTiltAngle;
  }
}
