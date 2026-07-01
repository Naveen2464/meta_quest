import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export class SceneManager {
  constructor({ renderer, container, config }) {
    this.renderer = renderer;
    this.config = config;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(config.clearColor);
    this.currentMode = "desktop";
    this.skyboxTexture = null;

    const textureLoader = new THREE.TextureLoader();
    textureLoader.load("/textures/skybox.png", (texture) => {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      texture.colorSpace = THREE.SRGBColorSpace;
      this.skyboxTexture = texture;
      if (this.currentMode !== "immersive-ar") {
        this.scene.background = new THREE.Color(this.config.clearColor);
      }
    }, undefined, (err) => {
      console.warn("Failed to load skybox texture:", err);
    });

    this.camera = new THREE.PerspectiveCamera(
      config.camera.fov,
      window.innerWidth / window.innerHeight,
      config.camera.near,
      config.camera.far
    );
    this.camera.position.fromArray(config.camera.position);

    this.controls = new OrbitControls(this.camera, renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.enablePan = true;
    this.controls.minDistance = 0.8;
    this.controls.maxDistance = 8;
    this.controls.target.set(0, 1.2, -1.5);
    this.controls.listenToKeyEvents(window);
    this.controls.update();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    this.stage = new THREE.Group();
    this.stage.position.set(0, 0, 0);
    this.scene.add(this.stage);

    this.ambientLight = new THREE.HemisphereLight(0xffffff, 0x334155, 1.8);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    this.keyLight.position.set(4, 8, 2);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(config.renderer.shadowMapSize, config.renderer.shadowMapSize);
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 30;
    this.keyLight.shadow.camera.left = -8;
    this.keyLight.shadow.camera.right = 8;
    this.keyLight.shadow.camera.top = 8;
    this.keyLight.shadow.camera.bottom = -8;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0x93c5fd, 0.7);
    this.fillLight.position.set(-3, 4, -4);
    this.scene.add(this.fillLight);

    this.floor = new THREE.Mesh(
      new THREE.CircleGeometry(8, 64),
      new THREE.MeshStandardMaterial({
        color: 0x050b14,
        metalness: 0.1,
        roughness: 0.8,
        transparent: true,
        opacity: 0.95,
      })
    );
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.y = 0;
    this.floor.receiveShadow = true;
    this.scene.add(this.floor);

    this.grid = new THREE.GridHelper(10, 20, 0x0078FF, 0x001a4d);
    this.grid.position.y = 0.002;
    this.scene.add(this.grid);

    this.reticle = new THREE.Mesh(
      new THREE.RingGeometry(0.08, 0.12, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    this.reticle.matrixAutoUpdate = false;
    this.reticle.visible = false;
    this.scene.add(this.reticle);

    this.container = container;
  }

  setPresentationMode(mode) {
    this.currentMode = mode;
    const immersiveAR = mode === "immersive-ar";
    this.scene.background = immersiveAR ? null : (this.skyboxTexture || new THREE.Color(this.config.clearColor));
    this.floor.visible = !immersiveAR;
    this.grid.visible = !immersiveAR;
  }

  addToStage(object) {
    this.stage.add(object);
  }

  moveStageToMatrix(matrix) {
    this.stage.matrix.copy(matrix);
    this.stage.matrix.decompose(this.stage.position, this.stage.quaternion, this.stage.scale);
  }

  resize(width, height) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  update() {
    this.controls.update();
  }
}
