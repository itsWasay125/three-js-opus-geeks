import * as THREE from 'three/webgpu'

if (typeof GPURenderPassEncoder !== 'undefined') {
    // Guard against Three.js WebGPU backend passing undefined/negative draw counts on empty or dynamic geometries
    const _origDrawIndexed = GPURenderPassEncoder.prototype.drawIndexed
    GPURenderPassEncoder.prototype.drawIndexed = function(indexCount, instanceCount, firstIndex, baseVertex, firstInstance) {
        if (!Number.isInteger(indexCount) || indexCount <= 0 || !Number.isInteger(instanceCount) || instanceCount <= 0 || !Number.isInteger(firstIndex) || firstIndex < 0) {
            return
        }
        return _origDrawIndexed.call(this, indexCount, instanceCount, firstIndex, baseVertex, firstInstance)
    }
}

THREE.Object3D.prototype.copy = function( source, recursive = true )
{
    this.name = source.name;

    this.up.copy( source.up );

    this.position.copy( source.position );
    this.rotation.order = source.rotation.order;
    this.quaternion.copy( source.quaternion );
    this.scale.copy( source.scale );

    this.matrix.copy( source.matrix );
    this.matrixWorld.copy( source.matrixWorld );

    this.matrixAutoUpdate = source.matrixAutoUpdate;

    this.matrixWorldAutoUpdate = source.matrixWorldAutoUpdate;
    this.matrixWorldNeedsUpdate = source.matrixWorldNeedsUpdate;

    this.layers.mask = source.layers.mask;
    this.visible = source.visible;

    this.castShadow = source.castShadow;
    this.receiveShadow = source.receiveShadow;

    this.frustumCulled = source.frustumCulled;
    this.renderOrder = source.renderOrder;

    this.animations = source.animations.slice();

    // this.userData = JSON.parse( JSON.stringify( source.userData ) );

    if ( recursive === true ) {

        for ( let i = 0; i < source.children.length; i ++ ) {

            const child = source.children[ i ];
            this.add( child.clone() );

        }

    }

    return this;

}
