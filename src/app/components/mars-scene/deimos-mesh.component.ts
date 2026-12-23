import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { beforeRender, extend, is, NgtArgs, NgtVector3 } from 'angular-three';
import { Group, Mesh, MeshStandardMaterial, MeshStandardMaterialParameters, SphereGeometry } from 'three';
import { GLTF } from 'three-stdlib';

import deimosMoonGLB from '../../assets/glb/NASA_Deimos.glb' with { loader: 'file' };
import { gltfResource } from 'angular-three-soba/loaders';

extend({
  SphereGeometry,
  Mesh,
  MeshStandardMaterial,
})

@Component({
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [NgtArgs],
  selector: 'sms-deimos',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngt-group #deimosOrbitGroup>
      <ngt-mesh #deimosMesh [position]="deimosPosition">
        <!-- <ngt-axes-helper *args="[5]" /> -->
        <ngt-primitive *args="[gltfDeimos.scene()]" />
      </ngt-mesh>

      <!-- <ngt-mesh #deimosMesh [position]="deimosPosition" receiveShadow>
        <ngt-sphere-geometry *args="deimosGeoArgs" />
        <ngt-mesh-standard-material [parameters]="deimosMatParams" />
      </ngt-mesh> -->
    </ngt-group>
  `
})

export class DeimosComponent {
  private _deimosOrbitGroupRef =
    viewChild.required<ElementRef<Group>>('deimosOrbitGroup');
  private _deimosMeshRef = viewChild.required<ElementRef<Mesh>>('deimosMesh');

  /**
   * AFAIK, both gltf share the same scale. As mars size in reality is roughly
   * 6800 meters and its satellites are roughly 22 km (Phobos) and 12 km
   * (Deimos), those would look too tiny in the rendered scene. So used the
   * scale of 0.016 for a decent visualization of Mars Moon's. 
   */
  protected gltfDeimos = gltfResource<GLTF>(() => deimosMoonGLB, {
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

  /** 
   * The position is shared with the example geometry and the gltf files. The
   * real distance from Mars surface to Deimos orbit is roughly 23400 km.
   */
  protected deimosPosition: NgtVector3 = [10, -2, 0];
  protected deimosGeoArgs: ConstructorParameters<typeof SphereGeometry> = [
    0.5, 14, 14,
  ];
  protected deimosMatParams: MeshStandardMaterialParameters = {
    color: 0x107e57, // Green-like
    wireframe: false,
  };

  constructor() {
    beforeRender(() => {
      this.animate();
    });
  }

  private animate() {
    const deimosOrbitGroupEl = this._deimosOrbitGroupRef().nativeElement;
    const deimosMeshEl = this._deimosMeshRef().nativeElement;

    /**
     * Add the rotation around the planet orbit. We use a random rotation rate,
     * where the real rotation in radians is commented (If calculations aren't
     * wrong ofc lol).
     */
    deimosOrbitGroupEl.rotateY(0.001);
    /** Real orbital rotation in radians. */
    // deimosOrbitGroupEl.rotateY(0.0000575);

    /** And do the same for Deimos moon. */
    deimosMeshEl.rotateY(0.002);
    deimosMeshEl.rotateX(0.005);
  }
}