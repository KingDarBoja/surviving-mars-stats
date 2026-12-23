import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  viewChild,
} from '@angular/core';
import { beforeRender, extend, is, NgtArgs, NgtVector3 } from 'angular-three';
import { gltfResource } from 'angular-three-soba/loaders';
import { Group, Mesh } from 'three';
import { GLTF } from 'three-stdlib';

import phobosMoonGLB from '../../assets/glb/NASA_Phobos.glb' with { loader: 'file' };

extend({
  Group,
  Mesh,
});

@Component({
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [NgtArgs],
  selector: 'sms-phobos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngt-group #phobosOrbitGroup>
      <ngt-mesh #phobosMesh [position]="phobosPosition">
        <ngt-primitive *args="[gltfPhobos.scene()]" />
      </ngt-mesh>
    </ngt-group>
  `,
})
export class PhobosComponent {
  private readonly _phobosOrbitGroupRef =
    viewChild.required<ElementRef<Group>>('phobosOrbitGroup');
  private readonly _phobosMeshRef =
    viewChild.required<ElementRef<Mesh>>('phobosMesh');

  protected readonly gltfPhobos = gltfResource<GLTF>(() => phobosMoonGLB, {
    onLoad: (node) => {
      const model = node.scene;
      model.scale.setScalar(0.016);
      model.traverse((child) => {
        if (is.object3D(child)) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    },
  });

  protected readonly phobosPosition: NgtVector3 = [-10, 1, 0];

  constructor() {
    beforeRender(({ delta }) => {
      this.animate(delta);
    });
  }

  private animate(delta: number): void {
    const scale = 60 * delta;
    this._phobosOrbitGroupRef().nativeElement.rotateY(0.004 * scale);
    const phobosMeshEl = this._phobosMeshRef().nativeElement;
    phobosMeshEl.rotateY(0.004 * scale);
    phobosMeshEl.rotateX(0.002 * scale);
  }
}
