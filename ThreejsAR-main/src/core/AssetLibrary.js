import * as THREE from "three";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { TGALoader } from "three/addons/loaders/TGALoader.js";

export class AssetLibrary {
  constructor() {
    this.fbxLoader = new FBXLoader();
    this.gltfLoader = new GLTFLoader();
    this.tgaLoader = new TGALoader();
  }

  loadTexture(url) {
    return new Promise((resolve, reject) => {
      this.tgaLoader.load(url, resolve, undefined, reject);
    });
  }

  async createModelGroup(definition, material) {
    const isGLTF = definition.url.endsWith(".glb") || definition.url.endsWith(".gltf");
    let animations = [];
    const object = await new Promise((resolve, reject) => {
      if (isGLTF) {
        this.gltfLoader.load(definition.url, (gltf) => {
          animations = gltf.animations || [];
          resolve(gltf.scene);
        }, undefined, reject);
      } else {
        this.fbxLoader.load(definition.url, (fbx) => {
          animations = fbx.animations || [];
          resolve(fbx);
        }, undefined, reject);
      }
    });

    object.animations = animations;

    object.name = definition.id;
    object.traverse((child) => {
      if (!child.isMesh) {
        return;
      }

      child.material = material.clone();
      child.castShadow = true;
      child.receiveShadow = true;
      Object.defineProperty(child.userData, 'rootModel', {
        value: object,
        writable: true,
        configurable: true,
        enumerable: false
      });
    });

    object.rotation.y = definition.rotationY;
    object.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    const scale = definition.targetSize / maxAxis;

    object.scale.multiplyScalar(scale);
    object.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3().setFromObject(object);
    const center = scaledBox.getCenter(new THREE.Vector3());
    const desired = new THREE.Vector3(...definition.position);
    object.position.copy(desired).sub(center);

    return object;
  }
}
