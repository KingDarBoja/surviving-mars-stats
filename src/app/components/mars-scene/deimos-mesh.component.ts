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

import deimosMoonGLB from '../../assets/glb/NASA_Deimos.glb' with { loader: 'file' };

extend({
  Group,
  Mesh,
});

@Component({
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [NgtArgs],
  selector: 'sms-deimos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngt-group #deimosOrbitGroup>
      <ngt-mesh #deimosMesh [position]="deimosPosition">
        <ngt-primitive *args="[gltfDeimos.scene()]" />
      </ngt-mesh>
    </ngt-group>
  `,
})
export class DeimosComponent {
  private readonly _deimosOrbitGroupRef =
    viewChild.required<ElementRef<Group>>('deimosOrbitGroup');
  private readonly _deimosMeshRef =
    viewChild.required<ElementRef<Mesh>>('deimosMesh');

  protected readonly gltfDeimos = gltfResource<GLTF>(() => deimosMoonGLB, {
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

  protected readonly deimosPosition: NgtVector3 = [10, -2, 0];

  constructor() {
    beforeRender(({ delta }) => {
      this.animate(delta);
    });
  }

  private animate(delta: number): void {
    const scale = 60 * delta;
    this._deimosOrbitGroupRef().nativeElement.rotateY(0.001 * scale);
    const deimosMeshEl = this._deimosMeshRef().nativeElement;
    deimosMeshEl.rotateY(0.002 * scale);
    deimosMeshEl.rotateX(0.005 * scale);
  }
}
