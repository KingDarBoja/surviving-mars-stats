import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { beforeRender, extend, is, NgtArgs, NgtVector3 } from 'angular-three';
import { gltfResource } from 'angular-three-soba/loaders';
import { Group, IcosahedronGeometry, Mesh, MeshStandardMaterial, MeshStandardMaterialParameters } from 'three';
import { GLTF } from 'three-stdlib';

import phobosMoonGLB from '../../assets/glb/NASA_Phobos.glb' with { loader: 'file' };

extend({
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
});

@Component({
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [NgtArgs],
  selector: 'sms-phobos',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
  <ngt-group #phobosOrbitGroup>
    <ngt-mesh #phobosMesh [position]="phobosPosition">
      <!-- <ngt-axes-helper *args="[5]" /> -->
      <ngt-primitive *args="[gltfPhobos.scene()]" />
    </ngt-mesh>

    <!-- <ngt-mesh #phobosMesh [position]="phobosPosition" receiveShadow>
      <ngt-icosahedron-geometry *args="phobosGeoArgs" />
      <ngt-mesh-standard-material [parameters]="phobosMatParams" />
    </ngt-mesh> -->
  </ngt-group>
  `,
})
export class PhobosComponent {
  private _phobosOrbitGroupRef =
    viewChild.required<ElementRef<Group>>('phobosOrbitGroup');
  private _phobosMeshRef = viewChild.required<ElementRef<Mesh>>('phobosMesh');

  /**
   * AFAIK, both gltf share the same scale. As mars size in reality is roughly
   * 6800 meters and its satellites are roughly 22 km (Phobos) and 12 km
   * (Deimos), those would look too tiny in the rendered scene. So used the
   * scale of 0.016 for a decent visualization of Mars Moon's. 
   */
  protected gltfPhobos = gltfResource<GLTF>(() => phobosMoonGLB, {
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
   * real distance from Mars surface to Phobos orbit is roughly 6000 km.
   */
  protected phobosPosition: NgtVector3 = [-10, 1, 0];
  protected phobosGeoArgs: ConstructorParameters<typeof IcosahedronGeometry> = [
    0.1, 2,
  ];
  protected phobosMatParams: MeshStandardMaterialParameters = {
    color: 0xff9d6f, // Atomic tangerine
    wireframe: false,
  };

  constructor() {
    beforeRender(() => {
      this.animate();
    });
  }

  private animate() {
    const phobosOrbitGroupEl = this._phobosOrbitGroupRef().nativeElement;
    const phobosMeshEl = this._phobosMeshRef().nativeElement;

    /**
     * Add the rotation around the planet orbit (translation). We use a random
     * rotation rate, where the real rotation in radians is commented (If
     * calculations aren't wrong ofc lol).
     */
    phobosOrbitGroupEl.rotateY(0.004);
    /** Real orbital rotation in radians. */
    // phobosOrbitGroupEl.rotateY(0.000228);

    /** We add rotation for Phobos moon. */
    phobosMeshEl.rotateY(0.004);
    phobosMeshEl.rotateX(0.002);
  }
}
