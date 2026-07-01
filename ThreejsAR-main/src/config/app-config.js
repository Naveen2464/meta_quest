export const APP_CONFIG = {
  appName: "ThreejsXR Modern",
  clearColor: 0x0f172a,
  placementDistance: 1.6,
  camera: {
    fov: 60,
    near: 0.01,
    far: 100,
    position: [0, 1.6, 3.4],
  },
  renderer: {
    pixelRatioCap: 1.5,
    shadowMapSize: 1024,
  },
  modelTextureUrl: "/textures/polys.tga",
  models: [
    {
      id: "skeleton",
      url: "/models/skeleton.glb",
      targetSize: 1.8,
      position: [0, 0.85, -1.5],
      rotationY: 0,
    },
    {
      id: "bodyShell",
      url: "/models/skin.glb",
      targetSize: 1.85,
      position: [0, 0.85, -1.5],
      rotationY: 0,
    },
    {
      id: "muscle",
      url: "/models/muscle.glb",
      targetSize: 1.8,
      position: [0, 0.85, -1.5],
      rotationY: 0,
    },
    {
      id: "organ",
      url: "/models/organ.fbx",
      targetSize: 0.22,
      position: [0, 1.02, -1.5],
      rotationY: 0,
    },
    {
      id: "brain",
      url: "/models/brain.fbx",
      targetSize: 0.22,
      position: [0, 1.68, -1.5],
      rotationY: Math.PI / 2,
    },
  ],
  xr: {
    arSessionInit: {
      requiredFeatures: ["hit-test"],
      optionalFeatures: [
        "anchors",
        "hand-tracking",
        "dom-overlay",
        "local-floor",
        "bounded-floor"
      ]
    },
    vrSessionInit: {
      optionalFeatures: ["local-floor", "bounded-floor", "hand-tracking"]
    }
  }
};
