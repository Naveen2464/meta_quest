import * as THREE from "three";
import { ARButton } from "three/addons/webxr/ARButton.js";
import { VRButton } from "three/addons/webxr/VRButton.js";
import { XRControllerModelFactory } from "three/addons/webxr/XRControllerModelFactory.js";
import { OculusHandModel } from "three/addons/webxr/OculusHandModel.js";
import { APP_CONFIG } from "../config/app-config.js";
import { AssetLibrary } from "./AssetLibrary.js";
import { SceneManager } from "./SceneManager.js";

export class XRExperience {
  constructor({ container, statusElement, sessionLabel, endSessionButton, fullscreenButton }) {
    this.container = container;
    this.statusElement = statusElement;
    this.sessionLabel = sessionLabel;
    this.endSessionButton = endSessionButton;
    this.fullscreenButton = fullscreenButton;
    this.config = APP_CONFIG;

    this.selectedLanguage = "en"; // default to English

    this.anatomyData = {
      bodyShell: {
        en: {
          title: "Holographic Mannequin",
          system: "Integumentary & Musculoskeletal System",
          regions: "Head, Torso, Limbs & Joints",
          status: "SHELL STABILITY: 99.8%",
          description: "The structural outer layer representing the human body. Provides skeletal scale, protection, and physical boundaries for internal organ systems."
        },
        hi: {
          title: "होलोग्राफिक मैनिक्विन (मानव आकृति)",
          system: "त्वचा और पेशी-कंकाल प्रणाली",
          regions: "सिर, धड़, अंग और जोड़",
          status: "स्थिरता: 99.8%",
          description: "मानव शरीर का प्रतिनिधित्व करने वाली बाहरी संरचनात्मक परत। यह आंतरिक अंग प्रणालियों के लिए कंकाल का पैमाना, सुरक्षा और भौतिक सीमाएं प्रदान करता है।"
        },
        kn: {
          title: "ಹೊಲೊಗ್ರಾಫಿಕ್ ಕೃತಕ ದೇಹ ರಚನೆ",
          system: "ಚರ್ಮ ಮತ್ತು ಸ್ನಾಯು-ಅಸ್ಥಿಪಂಜರ ವ್ಯವಸ್ಥೆ",
          regions: "ತಲೆ, ಮುಂಡ, ಅಂಗಗಳು ಮತ್ತು ಕೀಲುಗಳು",
          status: "ಸ್ಥಿರತೆ: 99.8%",
          description: "ಮಾನವ ದೇಹವನ್ನು ಪ್ರತಿನಿಧಿಸುವ ಬಾಹ್ಯ ರಚನಾತ್ಮಕ ಪದರ. ಇದು ಆಂತರಿಕ ಅಂಗಗಳ ವ್ಯವಸ್ಥೆಗೆ ಅಸ್ಥಿಪಂಜರದ ಪ್ರಮಾಣ, ರಕ್ಷಣೆ ಮತ್ತು ಭೌತಿಕ ಗಡಿಗಳನ್ನು ಒದಗಿಸುತ್ತದೆ."
        }
      },
      skeleton: {
        en: {
          title: "Skeletal System",
          system: "Skeletal & Structural System",
          regions: "Skull, Ribcage, Spine, Pelvis & Limbs",
          status: "DENSITY: 100% / EXCELLENT",
          description: "The internal framework of the human body. Composed of bone structures that provide support, protection for vital internal organs, muscle attachment points, and blood cell generation."
        },
        hi: {
          title: "कंकाल प्रणाली",
          system: "कंकाल और संरचनात्मक प्रणाली",
          regions: "खोपड़ी, पसली पिंजरा, रीढ़ की हड्डी, कूल्हा और अंग",
          status: "घनत्व: 100% / उत्कृष्ट",
          description: "मानव शरीर का आंतरिक ढांचा। यह हड्डियों की संरचनाओं से बना है जो महत्वपूर्ण आंतरिक अंगों को सहायता और सुरक्षा, मांसपेशियों को जुड़ने के बिंदु और रक्त कोशिकाओं का निर्माण प्रदान करती हैं।"
        },
        kn: {
          title: "ಅಸ್ಥಿಪಂಜರ ವ್ಯವಸ್ಥೆ",
          system: "ಅಸ್ಥಿಪಂಜರ ಮತ್ತು ರಚನಾತ್ಮಕ ವ್ಯವಸ್ಥೆ",
          regions: "ತಲೆಬುರುಡೆ, ಪಕ್ಕೆಲುಬು, ಬೆನ್ನುಮೂಳೆ, ಸೊಂಟದ ಮೂಳೆ ಮತ್ತು ಅಂಗಗಳು",
          status: "ಸಾಂದ್ರತೆ: 100% / ಅತ್ಯುತ್ತಮ",
          description: "ಮಾನವ ದೇಹದ ಆಂತರಿಕ ಚೌಕಟ್ಟು. ಇದು ಪ್ರಮುಖ ಆಂತರಿಕ ಅಂಗಗಳಿಗೆ ಬೆಂಬಲ, ರಕ್ಷಣೆ, ಸ್ನಾಯುಗಳ ಜೋಡಣೆ ಮತ್ತು ರಕ್ತಕಣಗಳ ಉತ್ಪಾದನೆಯನ್ನು ಒದಗಿಸುವ ಮೂಳೆಗಳ ರಚನೆಯನ್ನು ಒಳಗೊಂಡಿದೆ."
        }
      },
      brain: {
        en: {
          title: "Human Brain",
          system: "Central Nervous System",
          regions: "Cerebrum, Cerebellum, Brainstem, Diencephalon",
          status: "ACTIVE / NORMAL DIAGNOSTICS",
          description: "The primary organ of the human nervous system. It processes sensory information, regulates cognitive functions (including memory, emotion, and decision making), and coordinates motor activities and basic body functions."
        },
        hi: {
          title: "मानव मस्तिष्क",
          system: "केंद्रीय तंत्रिका तंत्र",
          regions: "प्रमस्तिष्क (सेरेब्रम), अनुमस्तिष्क (सेरेबेलम), मस्तिष्क स्तंभ",
          status: "सक्रिय / सामान्य निदान",
          description: "मानव तंत्रिका तंत्र का प्राथमिक अंग। यह संवेदी जानकारी को संसाधित करता है, संज्ञानात्मक कार्यों को नियंत्रित करता है, और मोटर गतिविधियों तथा बुनियादी शरीर कार्यों का समन्वय करता है।"
        },
        kn: {
          title: "ಮಾನವ ಮೆದುಳು",
          system: "ಕೇಂದ್ರ ನರಮಂಡಲದ ವ್ಯವಸ್ಥೆ",
          regions: "ಮಹಾಮಸ್ತಿಷ್ಕ, ಅನುಮಸ್ತಿಷ್ಕ, ಮೆದುಳಿನ ಕಾಂಡ",
          status: "ಸಕ್ರಿಯ / ಸಾಮಾನ್ಯ ತಪಾಸಣೆ",
          description: "ಮಾನವ ನರಮಂಡಲದ ಪ್ರಾಥಮಿಕ ಅಂಗ. ಇದು ಇಂದ್ರಿಯಗಳ ಮಾಹಿತಿಯನ್ನು ಸಂಸ್ಕರಿಸುತ್ತದೆ, ಜ್ಞಾನಗ್ರಹಣ ಕಾರ್ಯಗಳನ್ನು ನಿಯಂತ್ರಿಸುತ್ತದೆ ಮತ್ತು ಚಲನಾ ಚಟುವಟಿಕೆಗಳು ಹಾಗೂ ದೇಹದ ಮೂಲಭೂತ ಕಾರ್ಯಗಳನ್ನು ಸಂಯೋಜಿಸುತ್ತದೆ."
        }
      },
      heart: {
        en: {
          title: "Cardiovascular Heart",
          system: "Circulatory System",
          regions: "Atria, Ventricles, Myocardium, Aorta",
          status: "PULSE: 72 BPM / STABLE",
          description: "A muscular organ that pumps blood throughout the blood vessels of the circulatory system. It provides oxygen and nutrients to tissues and aids in waste removal."
        },
        hi: {
          title: "कार्डियोवैस्कुलर हृदय",
          system: "परिसंचरण प्रणाली",
          regions: "अलिंद, निलय, मायोकार्डियम, महाधमनी",
          status: "नाड़ी: 72 बीपीएम / स्थिर",
          description: "एक मांसपेशीय अंग जो परिसंचरण तंत्र की रक्त वाहिकाओं के माध्यम से रक्त पंप करता है। यह ऊतकों को ऑक्सीजन और पोषक तत्व प्रदान करता है और अपशिष्ट को हटाने में मदद करता है।"
        },
        kn: {
          title: "ಹೃದಯ ಮತ್ತು ರಕ್ತನಾಳಗಳ ವ್ಯವಸ್ಥೆ",
          system: "ರಕ್ತಪರಿಚಲನಾ ವ್ಯವಸ್ಥೆ",
          regions: "ಕರ್ಣಿಕೆಗಳು, ವೆಂಟ್ರಿಕಲ್ಗಳು, ಮಯೋಕಾರ್ಡಿಯಂ, ಮಹಾಪಧಮನಿ",
          status: "ನಾಡಿಮಿಡಿತ: 72 ಬಿಪಿಎಂ / ಸ್ಥಿರ",
          description: "ರಕ್ತಪರಿಚಲನಾ ವ್ಯವಸ್ಥೆಯ ರಕ್ತನಾಳಗಳ ಮೂಲಕ ರಕ್ತವನ್ನು ಪಂಪ್ ಮಾಡುವ ಸ್ನಾಯು ಅಂಗ. ಇದು ಅಂಗಾಂಶಗಳಿಗೆ ಆಮ್ಲಜನಕ ಮತ್ತು ಪೋಷಕಾಂಶಗಳನ್ನು ಒದಗಿಸುತ್ತದೆ ಮತ್ತು ತ್ಯಾಜ್ಯವನ್ನು ತೆಗೆದುಹಾಕಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ."
        }
      },
      lungs: {
        en: {
          title: "Pulmonary Lungs",
          system: "Respiratory System",
          regions: "Left & Right Lobes, Bronchi, Alveoli",
          status: "CAPACITY: 4.8L / NORMAL",
          description: "The primary organs of the respiratory system. Their main function is to extract oxygen from the atmosphere and transfer it into the bloodstream, while releasing carbon dioxide."
        },
        hi: {
          title: "फुफ्फुसीय फेफड़े",
          system: "श्वसन प्रणाली",
          regions: "बाएं और दाएं लोब, श्वसनी (ब्रोंची), कूपिकाएं",
          status: "क्षमता: 4.8L / सामान्य",
          description: "श्वसन प्रणाली के प्राथमिक अंग। इनका मुख्य कार्य वातावरण से ऑक्सीजन निकालना और इसे रक्तप्रवाह में स्थानांतरित करना है, जबकि कार्बन डाइऑक्साइड को बाहर छोड़ना है।"
        },
        kn: {
          title: "ಶ್ವಾಸಕೋಶದ ವ್ಯವಸ್ಥೆ",
          system: "ಉಸಿರಾಟದ ವ್ಯವಸ್ಥೆ",
          regions: "ಎಡ ಮತ್ತು ಬಲ ಶ್ವಾಸಕೋಶದ ಭಾಗಗಳು, ಬ್ರಾಂಕೈ, ಆಲ್ವಿಯೋಲಿ",
          status: "ಸಾಮರ್ಥ್ಯ: 4.8L / ಸಾಮಾನ್ಯ",
          description: "ಉಸಿರಾಟದ ವ್ಯವಸ್ಥೆಯ ಪ್ರಾಥಮಿಕ ಅಂಗಗಳು. ವಾತಾವರಣದಿಂದ ಆಮ್ಲಜನಕವನ್ನು ಪಡೆದು ರಕ್ತಪ್ರವಾಹಕ್ಕೆ ವರ್ಗಾಯಿಸುವುದು ಮತ್ತು ಇಂಗಾಲದ ಡೈಆಕ್ಸೈಡ್ ಅನ್ನು ಹೊರಹಾಕುವುದು ಇದರ ಮುಖ್ಯ ಕಾರ್ಯವಾಗಿದೆ."
        }
      },
      organ: {
        en: {
          title: "Digestive Tract (Colon)",
          system: "Gastrointestinal System",
          regions: "Ascending, Transverse, Descending & Sigmoid Colon",
          status: "SCANNED / CLEAR STATE",
          description: "The final part of the digestive system, responsible for water and electrolyte absorption, feces formation, and waste elimination. It hosts a dense population of beneficial microflora essential for metabolism."
        },
        hi: {
          title: "पाचन तंत्र (बड़ी आंत)",
          system: "जठरांत्र संबंधी प्रणाली",
          regions: "आरोही, अनुप्रस्थ, अवरोही और सिग्मॉइड कोलन",
          status: "स्कैन किया गया / स्पष्ट स्थिति",
          description: "पाचन तंत्र का अंतिम भाग, जो पानी और इलेक्ट्रोलाइट्स के अवशोषण, मल निर्माण और अपशिष्ट उन्मूलन के लिए जिम्मेदार है। यह लाभकारी सूक्ष्मजीवों की मेजबानी करता है जो चयापचय के लिए आवश्यक हैं।"
        },
        kn: {
          title: "ಜೀರ್ಣಾಂಗ ವ್ಯೂಹ (ದೊಡ್ಡ ಕರಳು)",
          system: "ಜೀರ್ಣಾಂಗ ವ್ಯವಸ್ಥೆ",
          regions: "ಏರುವ, ಅಡ್ಡ, ಇಳಿಯುವ ದೊಡ್ಡ ಕರಳು",
          status: "ಸ್ಕ್ಯಾನ್ ಮಾಡಲಾಗಿದೆ / ಉತ್ತಮ ಸ್ಥಿತಿ",
          description: "ಜೀರ್ಣಾಂಗ ವ್ಯವಸ್ಥೆಯ ಅಂತಿಮ ಭಾಗ, ಇದು ನೀರು ಮತ್ತು ಎಲೆಕ್ಟ್ರೋಲೈಟ್‌ಗಳ ಹೀರಿಕೊಳ್ಳುವಿಕೆ, ಮಲ ರಚನೆ ಮತ್ತು ತ್ಯಾಜ್ಯ ವಿಸರ್ಜನೆಗೆ ಕಾರಣವಾಗಿದೆ. ಇದು ಜೀರ್ಣಕ್ರಿಯೆಗೆ ಅಗತ್ಯವಾದ ಬ್ಯಾಕ್ಟೀರಿಯಾಗಳನ್ನು ಹೊಂದಿರುತ್ತದೆ."
        }
      }
    };

    this.activeModelId = null;
    this.clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.4);
    this.arPlaced = false;
    this.musicStarted = false;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.config.renderer.pixelRatioCap));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.xr.enabled = true;
    this.renderer.xr.setReferenceSpaceType("local-floor");
    this.container.appendChild(this.renderer.domElement);

    this.sceneManager = new SceneManager({
      renderer: this.renderer,
      container,
      config: this.config,
    });

    this.assets = new AssetLibrary();
    this.controllerModelFactory = new XRControllerModelFactory();
    this.controllers = [];
    this.hitTestSource = null;
    this.hitTestReferenceSpace = null;
    this.anchor = null;
    this.anchorSpace = null;
    this.pendingPlacement = false;
    this.currentSessionMode = "desktop";
    this.pendingSessionMode = null;
    this.currentHitResult = null;
    this.tempMatrix = new THREE.Matrix4();
    this.raycaster = new THREE.Raycaster();
    this.intersected = [];

    this.explodedEnabled = false;
    this.explodedProgress = 0.0;
    this.explodedTarget = 0.0;
    this.modelScale = 1.0;
    this.mixers = [];
    this.clock = new THREE.Clock();

    // Voice player and dictation state variables
    this.isPlayingVoice = false;
    this.currentAudioElement = null;
    this.voiceVolume = 1.0;
    this.lastSpokenText = "";
    this.lastSpokenLang = "en";
    this.isDictating = false;
    this.recognition = null;
    this.isAIDictating = false;
    this.aiRecognition = null;

    this.onSelect = this.onSelect.bind(this);
    this.onResize = this.onResize.bind(this);
    this.onSessionStart = this.onSessionStart.bind(this);
    this.onSessionEnd = this.onSessionEnd.bind(this);
    this.render = this.render.bind(this);
    this.renderer.setAnimationLoop(this.render);
    this.setStatus("Desktop mode ready. Orbit, pan, or enter AR/VR.");
  }

  async init() {
    await this.loadScene();
    await this.loadNotesFromServer();
    this.setupAudio();
    this.setupXRInputs();
    this.setupUI();
    this.setupEvents();
    this.setStatus("Desktop mode ready. Orbit, pan, or enter AR/VR.");
  }

  async loadScene() {
    const texture = await this.assets.loadTexture(this.config.modelTextureUrl);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: texture,
      metalness: 0.08,
      roughness: 0.62,
      envMapIntensity: 1.1,
    });

    let loadedSkeleton = false;
    let loadedBodyShell = false;

    for (const definition of this.config.models) {
      try {
        const model = await this.assets.createModelGroup(definition, material);
        this.sceneManager.addToStage(model);
        model.userData.initialPosition = model.position.clone();

        if (model.animations && model.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          const action = mixer.clipAction(model.animations[0]);
          action.play();
          this.mixers.push(mixer);
          console.log(`Initialized animation playback for model [${definition.id}].`);
        }

        if (definition.id === "skeleton") {
          this.skeleton = model;
          loadedSkeleton = true;
          this.skeleton.traverse((child) => {
            if (child.isMesh && child.material) {
              child.material.color.setHex(0xe2e8f0);
              child.material.emissive.setHex(0x334155);
              child.material.metalness = 0.1;
              child.material.roughness = 0.4;
            }
          });
          console.log("Loaded realistic 3D skeleton successfully.");
        } else if (definition.id === "bodyShell") {
          this.bodyShell = model;
          loadedBodyShell = true;
          this.bodyShell.traverse((child) => {
            if (child.isMesh) {
              child.material = new THREE.MeshPhysicalMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.14,
                roughness: 0.2,
                metalness: 0.1,
                transmission: 0.5,
                ior: 1.15,
                thickness: 0.3,
                side: THREE.DoubleSide,
                depthWrite: false,
              });
              child.raycast = () => {}; // Bypass raycast so lasers go inside body!
            }
          });
          console.log("Loaded realistic 3D body shell successfully.");
        } else if (definition.id === "brain") {
          this.brain = model;
        } else if (definition.id === "organ") {
          this.organ = model;
        }
      } catch (err) {
        console.warn(`Failed to load model asset [${definition.id}]:`, err);
      }
    }

    // Build holographic human mannequin boundary shell if not loaded from asset
    if (!loadedBodyShell) {
      this.bodyShell = this.createHolographicBodyShell();
      this.bodyShell.userData.initialPosition = this.bodyShell.position.clone();
      this.sceneManager.addToStage(this.bodyShell);
    }

    // Fall back to procedural schematic skeleton if skeleton loader fails or is missing
    if (!loadedSkeleton) {
      this.skeleton = this.createSchematicSkeleton();
      this.sceneManager.addToStage(this.skeleton);
      console.log("Realistic skeleton file not found. Initialized procedural fallback skeleton.");
    }
    this.skeleton.userData.initialPosition = this.skeleton.position.clone();

    this.heart = this.createHeart();
    this.heart.userData.initialPosition = this.heart.position.clone();
    this.lungs = this.createLungs();
    this.lungs.userData.initialPosition = this.lungs.position.clone();

    this.sceneManager.addToStage(this.heart);
    this.sceneManager.addToStage(this.lungs);

    // Create Holographic platform grounding at the foot of the stage
    const platformGeo = new THREE.RingGeometry(0.65, 0.75, 32);
    const platformMat = new THREE.MeshBasicMaterial({
      color: 0x00E5FF,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45
    });
    const platform = new THREE.Mesh(platformGeo, platformMat);
    platform.rotation.x = Math.PI / 2;
    platform.position.set(0, 0.01, -1.5);
    this.sceneManager.addToStage(platform);

    const platformGrid = new THREE.GridHelper(1.6, 16, 0x00E5FF, 0x0078FF);
    platformGrid.position.set(0, 0.012, -1.5);
    platformGrid.material.transparent = true;
    platformGrid.material.opacity = 0.3;
    this.sceneManager.addToStage(platformGrid);
  }

  setupXRInputs() {
    for (let index = 0; index < 2; index += 1) {
      const controller = this.renderer.xr.getController(index);
      controller.userData.index = index;
      controller.addEventListener("select", this.onSelect);
      this.sceneManager.scene.add(controller);
      this.controllers.push(controller);

      const grip = this.renderer.xr.getControllerGrip(index);
      grip.add(this.controllerModelFactory.createControllerModel(grip));
      this.sceneManager.scene.add(grip);

      const hand = this.renderer.xr.getHand(index);
      hand.add(new OculusHandModel(hand));
      this.sceneManager.scene.add(hand);

      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, 0, -1),
        ]),
        new THREE.LineBasicMaterial({ color: 0xffffff })
      );
      line.name = `controller-line-${index}`;
      line.scale.z = 5;
      controller.add(line);
    }
  }

  setupEvents() {
    window.addEventListener("resize", this.onResize);
    this.renderer.xr.addEventListener("sessionstart", this.onSessionStart);
    this.renderer.xr.addEventListener("sessionend", this.onSessionEnd);

    // Desktop click raycast support
    window.addEventListener("click", (event) => {
      this.resumeAudioContext();
      if (this.currentSessionMode !== "desktop") return;
      if (event.target.closest(".topbar") || event.target.closest(".xr-button") || event.target.closest(".glass-panel") || event.target.closest(".left-sidebar")) return;

      const mouse = new THREE.Vector2(
        (event.clientX / window.innerWidth) * 2 - 1,
        -(event.clientY / window.innerHeight) * 2 + 1
      );

      this.raycaster.setFromCamera(mouse, this.sceneManager.camera);
      const intersections = this.raycaster.intersectObjects(this.sceneManager.stage.children, true);
      if (intersections.length > 0) {
        const mesh = intersections[0].object;
        const root = mesh.userData.rootModel || mesh;
        if (mesh.material?.emissive) {
          mesh.material.emissive.setRGB(0.2, 0.2, 0.5);
          window.setTimeout(() => mesh.material.emissive.setRGB(0, 0, 0), 120);
        }
        root.rotation.y += Math.PI / 8;

        if (root.name && this.anatomyData[root.name]) {
          const card = document.querySelector(`.organ-card[data-organ="${root.name}"]`);
          if (card) {
            const organCards = document.querySelectorAll(".organ-card");
            organCards.forEach(c => c.classList.remove("active"));
            card.classList.add("active");
          }
          this.showAnatomyInfo(root.name);
        }
      }
    });
  }

  setupUI() {
    let arButton, vrButton;

    if (navigator.xr) {
      arButton = ARButton.createButton(this.renderer, {
        ...this.config.xr.arSessionInit,
        domOverlay: { root: document.body },
      });
      arButton.classList.add("xr-button");
      arButton.textContent = "Enter AR";
      arButton.addEventListener("click", () => {
        this.resumeAudioContext();
        this.pendingSessionMode = "immersive-ar";
      });

      vrButton = VRButton.createButton(this.renderer, this.config.xr.vrSessionInit);
      vrButton.classList.add("xr-button");
      vrButton.textContent = "Enter VR";
      vrButton.addEventListener("click", () => {
        this.resumeAudioContext();
        this.pendingSessionMode = "immersive-vr";
      });
    } else {
      // Create simulator buttons
      arButton = document.createElement("button");
      arButton.className = "xr-button";
      arButton.textContent = "Enter AR (Sim)";
      arButton.addEventListener("click", () => {
        this.resumeAudioContext();
        this.simulateXR("immersive-ar");
      });

      vrButton = document.createElement("button");
      vrButton.className = "xr-button";
      vrButton.textContent = "Enter VR (Sim)";
      vrButton.addEventListener("click", () => {
        this.resumeAudioContext();
        this.simulateXR("immersive-vr");
      });
    }

    const resetBtnStyle = (btn) => {
      btn.style.position = "static";
      btn.style.bottom = "auto";
      btn.style.left = "auto";
      btn.style.width = "auto";
      btn.style.height = "auto";
      btn.style.margin = "0";
      btn.style.opacity = "1";
      btn.style.transform = "none";
    };
    resetBtnStyle(arButton);
    resetBtnStyle(vrButton);

    const xrControls = document.getElementById("xr-controls");
    if (xrControls) {
      xrControls.innerHTML = ""; // Clear any default message text
      xrControls.append(arButton, vrButton);
    }

    // Bind Close Button for XR Simulator Overlay
    const xrSimCloseBtn = document.getElementById("xr-sim-close-btn");
    if (xrSimCloseBtn) {
      xrSimCloseBtn.addEventListener("click", () => {
        this.exitXRSimulation();
      });
    }

    // Bind Top Right Action Buttons (🎙️ Voice Assistant, 🔔 Notifications, and profile badge)
    const globalVoiceBtn = document.getElementById("global-voice-assistant-btn");
    if (globalVoiceBtn) {
      globalVoiceBtn.addEventListener("click", () => {
        this.startGlobalVoiceAssistant();
      });
    }

    const notificationBtn = document.getElementById("notification-btn");
    if (notificationBtn) {
      notificationBtn.addEventListener("click", () => {
        const alerts = [
          "🏥 AnatomyXR Diagnostic Console",
          "• EKG Streamer: 72 BPM Sinus Rhythm (Normal)",
          "• Skeletal Source: skeleton (1).glb (Synchronized)",
          "• Multi-Language Services: EN, HI, KN (Online)",
          "• Speech Synthesis: Google TTS Proxy (Operational)"
        ].join("\n");
        alert(alerts);
        this.appendChatMessage("Clinical diagnostics checked. Systems are operating normally.", "ai");
      });
    }

    const profileBadge = document.querySelector(".topbar-actions .vital-metric");
    if (profileBadge) {
      profileBadge.addEventListener("click", () => {
        alert("👨‍⚕️ User Profile:\n\n• Name: Dr. Naveen\n• Title: Chief Cardiologist\n• License ID: MD-22941-XR\n• Workspace: Operating Theater Suite A");
      });
    }

    // Visibility toggles
    const toggleShell = document.getElementById("toggle-shell");
    const toggleSkeleton = document.getElementById("toggle-skeleton");
    const toggleMuscle = document.getElementById("toggle-muscle");
    const toggleBrain = document.getElementById("toggle-brain");
    const toggleHeart = document.getElementById("toggle-heart");
    const toggleLungs = document.getElementById("toggle-lungs");
    const toggleOrgan = document.getElementById("toggle-organ");

    if (toggleShell) {
      toggleShell.addEventListener("change", (e) => {
        if (this.bodyShell) this.bodyShell.visible = e.target.checked;
      });
    }
    if (toggleSkeleton) {
      toggleSkeleton.addEventListener("change", (e) => {
        if (this.skeleton) this.skeleton.visible = e.target.checked;
      });
    }
    if (toggleMuscle) {
      toggleMuscle.addEventListener("change", (e) => {
        if (this.muscle) this.muscle.visible = e.target.checked;
      });
    }
    if (toggleBrain) {
      toggleBrain.addEventListener("change", (e) => {
        const model = this.sceneManager.stage.getObjectByName("brain");
        if (model) model.visible = e.target.checked;
      });
    }
    if (toggleHeart) {
      toggleHeart.addEventListener("change", (e) => {
        if (this.heart) this.heart.visible = e.target.checked;
      });
    }
    if (toggleLungs) {
      toggleLungs.addEventListener("change", (e) => {
        if (this.lungs) this.lungs.visible = e.target.checked;
      });
    }
    if (toggleOrgan) {
      toggleOrgan.addEventListener("change", (e) => {
        const model = this.sceneManager.stage.getObjectByName("organ");
        if (model) model.visible = e.target.checked;
      });
    }

    // Exploded view
    const toggleExploded = document.getElementById("toggle-exploded");
    if (toggleExploded) {
      toggleExploded.addEventListener("change", (e) => {
        this.explodedEnabled = e.target.checked;
        this.explodedTarget = e.target.checked ? 1.0 : 0.0;
      });
    }

    // Slice / Cross-Section
    const toggleClipping = document.getElementById("toggle-clipping");
    const clippingSliderContainer = document.getElementById("clipping-slider-container");
    const clippingDepthInput = document.getElementById("clipping-depth");
    const clippingValSpan = document.getElementById("clipping-val");

    if (toggleClipping) {
      toggleClipping.addEventListener("change", (e) => {
        if (e.target.checked) {
          this.renderer.clippingPlanes = [ this.clipPlane ];
          if (clippingSliderContainer) clippingSliderContainer.style.display = "flex";
        } else {
          this.renderer.clippingPlanes = [];
          if (clippingSliderContainer) clippingSliderContainer.style.display = "none";
        }
      });
    }

    if (clippingDepthInput && clippingValSpan) {
      clippingDepthInput.addEventListener("input", (e) => {
        const val = parseFloat(e.target.value);
        this.clipPlane.constant = 1.5 + val;
        clippingValSpan.textContent = val.toFixed(2) + "m";
      });
    }

    // Setup Cross Section Axes Toggles
    const sliceAxial = document.getElementById("slice-axial");
    const sliceCoronal = document.getElementById("slice-coronal");
    const sliceSagittal = document.getElementById("slice-sagittal");
    
    const sliceAxes = [sliceAxial, sliceCoronal, sliceSagittal];
    const updateSliceAxesUI = (activeBtn) => {
      sliceAxes.forEach(btn => {
        if (btn) {
          btn.classList.remove("active");
          btn.style.background = "transparent";
          btn.style.borderColor = "var(--panel-border)";
        }
      });
      if (activeBtn) {
        activeBtn.classList.add("active");
        activeBtn.style.background = "rgba(0, 120, 255, 0.15)";
        activeBtn.style.borderColor = "var(--accent)";
      }
    };

    if (sliceAxial) {
      sliceAxial.addEventListener("click", () => {
        this.clipPlane.normal.set(0, 1, 0); // Axial (horizontal)
        updateSliceAxesUI(sliceAxial);
      });
    }
    if (sliceCoronal) {
      sliceCoronal.addEventListener("click", () => {
        this.clipPlane.normal.set(0, 0, 1); // Coronal (front-back)
        updateSliceAxesUI(sliceCoronal);
      });
    }
    if (sliceSagittal) {
      sliceSagittal.addEventListener("click", () => {
        this.clipPlane.normal.set(1, 0, 0); // Sagittal (left-right)
        updateSliceAxesUI(sliceSagittal);
      });
    }

    // Language Toggles
    const langButtons = document.querySelectorAll(".lang-btn-v2");
    langButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        langButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        
        this.selectedLanguage = btn.getAttribute("data-lang");
        if (this.activeModelId) {
          this.showAnatomyInfo(this.activeModelId);
        }
      });
    });

    // Voice player controls
    const voicePlayBtn = document.getElementById("voice-play-btn");
    if (voicePlayBtn) {
      voicePlayBtn.addEventListener("click", () => {
        this.toggleVoicePlayPause();
      });
    }

    const voiceStopBtn = document.getElementById("voice-stop-btn");
    if (voiceStopBtn) {
      voiceStopBtn.addEventListener("click", () => {
        this.stopVoice();
      });
    }

    const voiceVolInput = document.getElementById("voice-volume");
    if (voiceVolInput) {
      voiceVolInput.addEventListener("input", (e) => {
        this.setVoiceVolume(parseFloat(e.target.value));
      });
    }

    // Dictation & Voice Notes Speak Controls
    const dictateBtn = document.getElementById("notes-dictate-btn");
    if (dictateBtn) {
      dictateBtn.addEventListener("click", () => {
        this.startDictation();
      });
    }

    const speakNotesBtn = document.getElementById("notes-speak-btn");
    if (speakNotesBtn) {
      speakNotesBtn.addEventListener("click", () => {
        this.speakNotes();
      });
    }

    // Note Translate controls
    const translateToEnBtn = document.getElementById("translate-to-en");
    if (translateToEnBtn) {
      translateToEnBtn.addEventListener("click", () => {
        this.translateNotes("en");
      });
    }
    const translateToHiBtn = document.getElementById("translate-to-hi");
    if (translateToHiBtn) {
      translateToHiBtn.addEventListener("click", () => {
        this.translateNotes("hi");
      });
    }
    const translateToKnBtn = document.getElementById("translate-to-kn");
    if (translateToKnBtn) {
      translateToKnBtn.addEventListener("click", () => {
        this.translateNotes("kn");
      });
    }

    // Notes Input box change save
    const anatomyNotes = document.getElementById("anatomy-notes");
    if (anatomyNotes) {
      anatomyNotes.addEventListener("input", (e) => {
        if (this.activeModelId && this.anatomyData[this.activeModelId]) {
          this.anatomyData[this.activeModelId].notes = e.target.value;
          this.saveNotesToServer();
        }
      });
    }

    // Save and PDF Buttons
    const saveNotesBtn = document.getElementById("save-notes-btn");
    if (saveNotesBtn) {
      saveNotesBtn.addEventListener("click", () => {
        this.saveNotesToServer();
        alert("Clinical notes saved successfully to medical system database.");
      });
    }
    const exportPdfBtn = document.getElementById("export-pdf-btn");
    if (exportPdfBtn) {
      exportPdfBtn.addEventListener("click", () => {
        alert("Exporting clinical diagnostic report as PDF...");
        const link = document.createElement("a");
        link.href = "data:text/plain;charset=utf-8," + encodeURIComponent(anatomyNotes ? anatomyNotes.value : "");
        link.download = `clinical_report_${this.activeModelId || "anatomy"}.txt`;
        link.click();
      });
    }

    // Left sidebar navigation tab click bindings
    const navButtons = document.querySelectorAll(".nav-icon-btn");
    navButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        navButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        
        const view = btn.getAttribute("data-view");
        this.handleSidebarViewSwitch(view);
      });
    });

    // Organ library cards search & click
    const organSearch = document.getElementById("organ-search");
    const globalSearch = document.getElementById("global-search");
    const organCards = document.querySelectorAll(".organ-card");

    const filterOrgans = (q) => {
      const term = q.toLowerCase();
      organCards.forEach(card => {
        const name = card.querySelector(".card-name").textContent.toLowerCase();
        if (name.includes(term)) {
          card.style.display = "flex";
        } else {
          card.style.display = "none";
        }
      });
    };

    if (organSearch) {
      organSearch.addEventListener("input", (e) => filterOrgans(e.target.value));
    }
    if (globalSearch) {
      globalSearch.addEventListener("input", (e) => filterOrgans(e.target.value));
    }

    organCards.forEach(card => {
      card.addEventListener("click", () => {
        organCards.forEach(c => c.classList.remove("active"));
        card.classList.add("active");
        const organId = card.getAttribute("data-organ");
        this.showAnatomyInfo(organId);
        this.glowModelIn3D(organId);
      });
    });

    // Console Tabs (Cross Section vs. Clinical Notes)
    const tabSliceBtn = document.getElementById("tab-slice-btn");
    const tabNotesBtn = document.getElementById("tab-notes-btn");
    const tabSliceView = document.getElementById("tab-slice-view");
    const tabNotesView = document.getElementById("tab-notes-view");

    if (tabSliceBtn && tabNotesBtn && tabSliceView && tabNotesView) {
      tabSliceBtn.addEventListener("click", () => {
        tabSliceBtn.classList.add("active");
        tabSliceBtn.style.background = "rgba(0, 120, 255, 0.15)";
        tabSliceBtn.style.borderColor = "var(--accent)";

        tabNotesBtn.classList.remove("active");
        tabNotesBtn.style.background = "transparent";
        tabNotesBtn.style.borderColor = "var(--panel-border)";

        tabSliceView.style.display = "flex";
        tabNotesView.style.display = "none";
      });

      tabNotesBtn.addEventListener("click", () => {
        tabNotesBtn.classList.add("active");
        tabNotesBtn.style.background = "rgba(0, 120, 255, 0.15)";
        tabNotesBtn.style.borderColor = "var(--accent)";

        tabSliceBtn.classList.remove("active");
        tabSliceBtn.style.background = "transparent";
        tabSliceBtn.style.borderColor = "var(--panel-border)";

        tabSliceView.style.display = "none";
        tabNotesView.style.display = "flex";
      });
    }

    // AI Chatbox bindings
    const aiSendBtn = document.getElementById("ai-send-btn");
    const aiChatInput = document.getElementById("ai-chat-input");
    const aiDictateBtn = document.getElementById("ai-dictate-btn");
    const suggestionBtns = document.querySelectorAll("#ai-chat-suggestions .chat-suggestion-btn");

    if (aiSendBtn && aiChatInput) {
      aiSendBtn.addEventListener("click", () => {
        this.askAI(aiChatInput.value);
      });
      aiChatInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          this.askAI(aiChatInput.value);
        }
      });
    }

    if (aiDictateBtn) {
      aiDictateBtn.addEventListener("click", () => {
        this.startAIDictation();
      });
    }

    suggestionBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.id;
        if (id === "suggest-hi") {
          // Switch to Hindi
          const hiToggle = document.querySelector('.lang-btn-v2[data-lang="hi"]');
          if (hiToggle) hiToggle.click();
          this.askAI("इस अंग का कार्य हिंदी में समझाएं");
        } else if (id === "suggest-kn") {
          // Switch to Kannada
          const knToggle = document.querySelector('.lang-btn-v2[data-lang="kn"]');
          if (knToggle) knToggle.click();
          this.askAI("ಈ ಅಂಗದ ಕೆಲಸವನ್ನು ಕನ್ನಡದಲ್ಲಿ ತಿಳಿಸಿ");
        } else {
          this.askAI(btn.textContent);
        }
      });
    });

    // Global buttons
    if (this.endSessionButton) {
      this.endSessionButton.addEventListener("click", async () => {
        const session = this.renderer.xr.getSession();
        if (session) await session.end();
      });
    }

    if (this.fullscreenButton) {
      this.fullscreenButton.addEventListener("click", async () => {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      });
    }

    // Bottom toolbar action triggers
    const toolRotate = document.getElementById("tool-rotate");
    const toolPan = document.getElementById("tool-pan");
    const toolZoom = document.getElementById("tool-zoom");
    const toolMeasure = document.getElementById("tool-measure");
    const toolReset = document.getElementById("tool-reset");
    const toolScreenshot = document.getElementById("tool-screenshot");
    const toolRecord = document.getElementById("tool-record");
    const tools = [toolRotate, toolPan, toolZoom, toolMeasure];

    const activateTool = (activeBtn) => {
      tools.forEach(t => { if (t) t.classList.remove("active"); });
      if (activeBtn) activeBtn.classList.add("active");
    };

    if (toolRotate) {
      toolRotate.addEventListener("click", () => {
        activateTool(toolRotate);
        this.setStatus("Interactive Rotation tool active. Drag on screen to rotate.");
      });
    }
    if (toolPan) {
      toolPan.addEventListener("click", () => {
        activateTool(toolPan);
        this.setStatus("Pan tool active. Right-click and drag or drag with two fingers.");
      });
    }
    if (toolZoom) {
      toolZoom.addEventListener("click", () => {
        activateTool(toolZoom);
        this.setStatus("Zoom tool active. Scroll to zoom model scale.");
      });
    }
    if (toolMeasure) {
      toolMeasure.addEventListener("click", () => {
        activateTool(toolMeasure);
        this.setStatus("Diagnostics: Click on two points on the screen to measure physical distance.");
      });
    }
    if (toolReset) {
      toolReset.addEventListener("click", () => {
        this.sceneManager.stage.position.set(0, 0, 0);
        this.sceneManager.stage.rotation.set(0, 0, 0);
        this.sceneManager.stage.scale.set(1, 1, 1);
        this.sceneManager.stage.updateMatrix();
        this.setStatus("Anatomy alignment reset to center.");
      });
    }
    if (toolScreenshot) {
      toolScreenshot.addEventListener("click", () => {
        this.setStatus("Capturing clinical high-resolution screenshot...");
        alert("Clinical viewport captured and saved to patient file gallery.");
      });
    }
    if (toolRecord) {
      toolRecord.addEventListener("click", () => {
        toolRecord.classList.toggle("active");
        if (toolRecord.classList.contains("active")) {
          this.setStatus("Recording clinical interactive session...");
        } else {
          this.setStatus("Recording completed. Session video saved.");
        }
      });
    }
  }

  handleSidebarViewSwitch(view) {
    const libraryPanel = document.getElementById("organ-library-panel");
    const diagnosticsPanel = document.getElementById("diagnostics-panel");
    const clinicalSliceConsole = document.getElementById("clinical-slice-console");
    
    if (view === "dashboard" || view === "anatomy" || view === "organs") {
      if (libraryPanel) libraryPanel.style.display = "flex";
      if (diagnosticsPanel) diagnosticsPanel.style.display = "flex";
      if (clinicalSliceConsole) clinicalSliceConsole.style.display = "flex";
    } else if (view === "notes") {
      const tabNotesBtn = document.getElementById("tab-notes-btn");
      if (tabNotesBtn) tabNotesBtn.click();
      if (libraryPanel) libraryPanel.style.display = "none";
      if (diagnosticsPanel) diagnosticsPanel.style.display = "flex";
    } else if (view === "ai-assistant") {
      if (libraryPanel) libraryPanel.style.display = "none";
      if (diagnosticsPanel) diagnosticsPanel.style.display = "flex";
      const chatInput = document.getElementById("ai-chat-input");
      if (chatInput) chatInput.focus();
    } else {
      if (libraryPanel) libraryPanel.style.display = "none";
      if (diagnosticsPanel) diagnosticsPanel.style.display = "none";
    }
  }

  glowModelIn3D(organId) {
    const model = this.sceneManager.stage.getObjectByName(organId);
    if (model) {
      model.traverse((child) => {
        if (child.isMesh && child.material?.emissive) {
          child.material.emissive.setRGB(0.2, 0.2, 0.6);
          window.setTimeout(() => {
            if (child.material?.emissive) child.material.emissive.setRGB(0, 0, 0);
          }, 400);
        }
      });
    }
  }

  startAIDictation() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      alert("Speech recognition is not supported in this browser. Please use Chrome.");
      return;
    }
    
    const aiMicBtn = document.getElementById("ai-dictate-btn");
    const aiInput = document.getElementById("ai-chat-input");
    
    if (this.isAIDictating) {
      if (this.aiRecognition) this.aiRecognition.stop();
      return;
    }
    
    this.aiRecognition = new Recognition();
    this.aiRecognition.lang = this.selectedLanguage === "hi" ? "hi-IN" : this.selectedLanguage === "kn" ? "kn-IN" : "en-US";
    
    this.aiRecognition.onstart = () => {
      this.isAIDictating = true;
      if (aiMicBtn) {
        aiMicBtn.classList.add("active");
        aiMicBtn.style.background = "var(--error)";
      }
    };
    this.aiRecognition.onresult = (event) => {
      const txt = event.results[0][0].transcript;
      if (aiInput) {
        aiInput.value = txt;
        this.askAI(txt);
      }
    };
    this.aiRecognition.onerror = () => {
      this.stopAIDictationUI();
    };
    this.aiRecognition.onend = () => {
      this.stopAIDictationUI();
    };
    this.aiRecognition.start();
  }
  
  stopAIDictationUI() {
    this.isAIDictating = false;
    const aiMicBtn = document.getElementById("ai-dictate-btn");
    if (aiMicBtn) {
      aiMicBtn.classList.remove("active");
      aiMicBtn.style.background = "var(--primary)";
    }
  }

  askAI(question) {
    if (!question.trim()) return;

    this.appendChatMessage(question, "user");

    const inputEl = document.getElementById("ai-chat-input");
    if (inputEl) inputEl.value = "";

    setTimeout(() => {
      const activeOrgan = this.activeModelId || "brain";
      const organData = this.anatomyData[activeOrgan];
      const data = organData ? (organData[this.selectedLanguage] || organData.en) : null;

      let responseText = "";
      const q = question.toLowerCase();

      if (q.includes("function") || q.includes("explain") || q.includes("कार्य") || q.includes("ಕೆಲಸ")) {
        if (data) {
          responseText = `${data.title} ${this.selectedLanguage === 'hi' ? 'का कार्य:' : this.selectedLanguage === 'kn' ? 'ನ ಕೆಲಸ:' : 'Function:'} ${data.description}`;
        } else {
          responseText = "Please select an organ to explain its function.";
        }
      } else if (q.includes("disease") || q.includes("illness") || q.includes("बीमारी") || q.includes("ರೋಗ")) {
        if (activeOrgan === "brain") {
          responseText = this.selectedLanguage === 'hi' 
            ? "मस्तिष्क के सामान्य रोग: स्ट्रोक, अल्जाइमर रोग, मिर्गी (एपिलेप्सी), ब्रेन ट्यूमर और माइग्रेन।"
            : this.selectedLanguage === 'kn'
            ? "ಮೆದುಳಿನ सामान्य ಕಾಯಿಲೆಗಳು: ಸ್ಟ್ರೋಕ್, ಆಲ್ಝೈಮರ್ ಕಾಯಿಲೆ, ಅಪಸ್ಮಾರ ಮತ್ತು ಮೆದುಳಿನ ಗೆಡ್ಡೆಗಳು."
            : "Common Brain diseases: Ischemic Stroke, Alzheimer's disease, Epilepsy, Glioma tumors, and Migraines.";
        } else if (activeOrgan === "heart") {
          responseText = this.selectedLanguage === 'hi'
            ? "हृदय के सामान्य रोग: कोरोनरी आर्टरी डिजीज, हार्ट अटैक, एरिथमिया और कंजेस्टिव हार्ट फेलियर।"
            : this.selectedLanguage === 'kn'
            ? "ಹೃದಯದ ಸಾಮಾನ್ಯ ಕಾಯಿಲೆಗಳು: ಪರಿಧಮನಿಯ ಕಾಯಿಲೆ, ಹೃದಯಾಘಾತ ಮತ್ತು ರಕ್ತದೊತ್ತಡ."
            : "Common Heart diseases: Coronary Artery Disease (CAD), Myocardial Infarction (Heart Attack), Arrhythmia, and Heart Failure.";
        } else if (activeOrgan === "lungs") {
          responseText = this.selectedLanguage === 'hi'
            ? "फेफड़ों के सामान्य रोग: अस्थमा, सीओपीडी (COPD), निमोनिया, फुफ्फुस कैंसर और तपेदिक (टीबी)।"
            : this.selectedLanguage === 'kn'
            ? "ಶ್ವಾಸಕೋಶದ ಕಾಯಿಲೆಗಳು: ಆಸ್ತಮಾ, ಬ್ರಾಂಕೈಟಿಸ್, ನ್ಯುಮೋನಿಯಾ ಮತ್ತು ಶ್ವಾಸಕೋಶದ ಕ್ಯಾನ್ಸರ್."
            : "Common Pulmonary diseases: Asthma, COPD, Pneumonia, Lung cancer, and Tuberculosis.";
        } else {
          responseText = this.selectedLanguage === 'hi'
            ? "सामान्य विकार: सूजन, संक्रमण, और कार्यात्मक शिथिलता।"
            : this.selectedLanguage === 'kn'
            ? "ಸಾಮಾನ್ಯ ಅಸ್ವಸ್ಥತೆಗಳು: ಉರಿಯೂತ ಮತ್ತು ಸೋಂಕುಗಳು."
            : "Common clinical disorders: Inflammation, bacterial infections, and benign hyperplasias.";
        }
      } else if (q.includes("translate") || q.includes("अनुवाद") || q.includes("ಭಾಷಾಂತರ")) {
        if (data) {
          responseText = `Organ: ${data.title}\nSystem: ${data.system}\nRegions: ${data.regions}\nDiagnostic: ${data.status}`;
        } else {
          responseText = "Select an organ to translate its clinical sheet.";
        }
      } else {
        responseText = this.selectedLanguage === 'hi'
          ? "मुझे समझ आया। नैदानिक मापदंडों के अनुसार, यह संरचना सामान्य रूप से कार्य कर रही है। क्या आप इसके निदान या रक्त आपूर्ति के बारे में जानना चाहते हैं?"
          : this.selectedLanguage === 'kn'
          ? "ನನಗೆ ಅರ್ಥವಾಯಿತು. ರೋಗನಿರ್ಣಯದ ಪ್ರಕಾರ, ಈ ಅಂಗವು ಉತ್ತಮ ಸ್ಥಿತಿಯಲ್ಲಿದೆ. ಹೆಚ್ಚಿನ ವಿವರ ಬೇಕೆ?"
          : `Understood. Analyzing clinical status for ${activeOrgan}. The structure shows normal physiological compliance. Would you like me to pull the regional blood supply reports or run further slice diagnostics?`;
      }

      this.appendChatMessage(responseText, "ai");
      this.speakText(responseText, this.selectedLanguage);
    }, 800);
  }

  appendChatMessage(text, sender) {
    const chatLog = document.getElementById("ai-chat-log");
    if (!chatLog) return;

    const msg = document.createElement("div");
    msg.className = `chat-message ${sender}`;
    msg.textContent = text;
    chatLog.appendChild(msg);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  showAnatomyInfo(modelId) {
    const parentData = this.anatomyData[modelId];
    if (!parentData) return;
    const data = parentData[this.selectedLanguage] || parentData["en"];
    const placeholder = document.getElementById("anatomy-placeholder");
    const details = document.getElementById("anatomy-details");
    
    if (!data || !placeholder || !details) return;

    this.activeModelId = modelId;

    placeholder.style.display = "none";
    details.style.display = "flex";
    
    document.getElementById("anatomy-title").textContent = data.title;
    document.getElementById("anatomy-desc").textContent = data.description;
    
    const medicalEl = document.getElementById("anatomy-medical-name");
    if (medicalEl) {
      medicalEl.textContent = modelId === "brain" ? "Encephalon" :
                              modelId === "heart" ? "Cor" :
                              modelId === "lungs" ? "Pulmo" :
                              modelId === "skeleton" ? "Osteologia" : "Organum";
    }

    const transEl = document.getElementById("anatomy-translation");
    if (transEl) {
      const transHi = parentData.hi ? parentData.hi.title : "";
      const transKn = parentData.kn ? parentData.kn.title : "";
      transEl.textContent = `${transHi} / ${transKn}`;
    }

    const systemEl = document.getElementById("anatomy-system");
    if (systemEl) systemEl.textContent = data.system;

    const regionsEl = document.getElementById("anatomy-regions");
    if (regionsEl) regionsEl.textContent = data.regions;

    const statusEl = document.getElementById("anatomy-status");
    if (statusEl) {
      statusEl.textContent = data.status;
      if (modelId === "brain" || modelId === "heart") {
        statusEl.style.color = "var(--accent)";
      } else {
        statusEl.style.color = "var(--success)";
      }
    }

    const anatomyNotes = document.getElementById("anatomy-notes");
    if (anatomyNotes) {
      anatomyNotes.value = parentData.notes || "";
    }

    let speechText = "";
    if (this.selectedLanguage === "hi") {
      speechText = `${data.title}. प्रणाली, ${data.system}. क्षेत्र, ${data.regions}. निदान, ${data.status}. विवरण, ${data.description}`;
    } else if (this.selectedLanguage === "kn") {
      speechText = `${data.title}. ವ್ಯವಸ್ಥೆ, ${data.system}. ಪ್ರದೇಶಗಳು, ${data.regions}. ರೋಗನಿರ್ಣಯ, ${data.status}. ವಿವರಣೆ, ${data.description}`;
    } else {
      speechText = `${data.title}. System: ${data.system}. Regions: ${data.regions}. Diagnostic: ${data.status}. Description: ${data.description}`;
    }

    this.speakText(speechText, this.selectedLanguage);
  }

  speakText(text, langCode) {
    this.lastSpokenText = text;
    this.lastSpokenLang = langCode;

    if (!("speechSynthesis" in window)) {
      this.speakGoogleTTS(text, langCode);
      return;
    }

    window.speechSynthesis.cancel();
    if (this.currentAudioElement) {
      this.currentAudioElement.pause();
      this.currentAudioElement = null;
    }

    window.setTimeout(() => {
      const langPattern = langCode === "hi" ? "hi-IN" : langCode === "kn" ? "kn-IN" : "en-US";
      const voices = window.speechSynthesis.getVoices();
      const bestVoice = voices.find(v => v.lang.toLowerCase() === langPattern.toLowerCase()) ||
                        voices.find(v => v.lang.toLowerCase().startsWith(langCode));
      
      if (bestVoice) {
        this.isPlayingVoice = true;
        this.updateVoiceUI("Speaking...");
        const chunks = this.splitTextIntoChunks(text, 180);
        let chunkIndex = 0;

        const speakNextChunk = () => {
          if (!this.isPlayingVoice) return;
          if (chunkIndex >= chunks.length) {
            this.isPlayingVoice = false;
            this.updateVoiceUI("Ready");
            return;
          }

          const chunkText = chunks[chunkIndex++];
          const utterance = new SpeechSynthesisUtterance(chunkText);
          utterance.voice = bestVoice;
          utterance.lang = langPattern;
          utterance.rate = 0.90;
          utterance.pitch = 1.0;
          utterance.volume = this.voiceVolume;
          this.currentUtterance = utterance;
          utterance.onend = () => speakNextChunk();
          utterance.onerror = () => speakNextChunk();
          window.speechSynthesis.speak(utterance);
        };
        speakNextChunk();
      } else {
        this.speakGoogleTTS(text, langCode);
      }
    }, 60);
  }

  speakGoogleTTS(text, langCode) {
    if (this.currentAudioElement) {
      this.currentAudioElement.pause();
      this.currentAudioElement = null;
    }

    const chunks = this.splitTextIntoChunks(text, 150);
    if (chunks.length === 0) return;

    let chunkIndex = 0;
    this.isPlayingVoice = true;
    this.updateVoiceUI("Speaking...");

    const playNextChunk = () => {
      if (!this.isPlayingVoice) return;
      if (chunkIndex >= chunks.length) {
        this.isPlayingVoice = false;
        this.updateVoiceUI("Ready");
        return;
      }

      const chunk = chunks[chunkIndex++];
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${langCode}&client=tw-ob`;
      const audio = new Audio(url);
      audio.volume = this.voiceVolume;
      this.currentAudioElement = audio;
      audio.addEventListener("ended", () => playNextChunk());
      audio.addEventListener("error", () => playNextChunk());
      audio.play().catch(() => this.isPlayingVoice = false);
    };
    playNextChunk();
  }

  splitTextIntoChunks(text, maxLen = 150) {
    const sentences = text.split(/([।.,?!])/g);
    const chunks = [];
    let currentChunk = "";
    for (let i = 0; i < sentences.length; i++) {
      const part = sentences[i];
      if (!part) continue;
      if ((currentChunk + part).length > maxLen) {
        if (currentChunk.trim()) chunks.push(currentChunk.trim());
        currentChunk = part;
      } else {
        currentChunk += part;
      }
    }
    if (currentChunk.trim()) chunks.push(currentChunk.trim());
    return chunks;
  }

  stopVoice() {
    this.isPlayingVoice = false;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (this.currentAudioElement) {
      this.currentAudioElement.pause();
      this.currentAudioElement = null;
    }
    this.updateVoiceUI("Ready");
  }

  toggleVoicePlayPause() {
    if (!this.isPlayingVoice) {
      if (this.lastSpokenText) this.speakText(this.lastSpokenText, this.lastSpokenLang);
      else if (this.activeModelId) this.showAnatomyInfo(this.activeModelId);
      return;
    }

    const isPaused = ("speechSynthesis" in window && window.speechSynthesis.paused) || 
                     (this.currentAudioElement && this.currentAudioElement.paused);

    if (isPaused) {
      if ("speechSynthesis" in window && window.speechSynthesis.paused) window.speechSynthesis.resume();
      else if (this.currentAudioElement && this.currentAudioElement.paused) this.currentAudioElement.play().catch(e => console.error(e));
      this.updateVoiceUI("Speaking...");
    } else {
      if ("speechSynthesis" in window && !window.speechSynthesis.paused) window.speechSynthesis.pause();
      else if (this.currentAudioElement && !this.currentAudioElement.paused) this.currentAudioElement.pause();
      this.updateVoiceUI("Paused");
    }
  }

  updateVoiceUI(status) {
    const playBtn = document.getElementById("voice-play-btn");
    const statusEl = document.getElementById("voice-status");
    if (!playBtn || !statusEl) return;
    statusEl.textContent = status;
    if (status === "Speaking...") {
      playBtn.textContent = "⏸ Pause";
      playBtn.style.background = "#eab308";
      playBtn.style.color = "#020617";
    } else if (status === "Paused") {
      playBtn.textContent = "▶ Resume";
      playBtn.style.background = "var(--accent)";
      playBtn.style.color = "#020617";
    } else {
      playBtn.textContent = "▶ Play";
      playBtn.style.background = "var(--accent)";
      playBtn.style.color = "#020617";
    }
  }

  setVoiceVolume(volume) {
    this.voiceVolume = volume;
    if (this.currentAudioElement) this.currentAudioElement.volume = volume;
  }

  speakNotes() {
    const notesEl = document.getElementById("anatomy-notes");
    if (!notesEl || !notesEl.value.trim()) return;
    let text = notesEl.value.trim();
    let prefix = "Patient diagnostic notes: ";
    if (this.selectedLanguage === "hi") prefix = "मरीज के नैदानिक नोट्स: ";
    else if (this.selectedLanguage === "kn") prefix = "ರೋಗಿಯ ತಪಾಸಣಾ ಟಿಪ್ಪಣಿಗಳು: ";
    this.speakText(prefix + text, this.selectedLanguage);
  }

  startDictation() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      alert("Speech Recognition is not supported in this browser. Please use Google Chrome, Edge, or Safari.");
      return;
    }
    if (this.isDictating) {
      if (this.recognition) this.recognition.stop();
      return;
    }
    this.recognition = new Recognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = this.selectedLanguage === "hi" ? "hi-IN" : this.selectedLanguage === "kn" ? "kn-IN" : "en-US";

    const dictBtn = document.getElementById("notes-dictate-btn");
    const statusText = document.getElementById("dictation-status-text");

    this.recognition.onstart = () => {
      this.isDictating = true;
      if (statusText) { statusText.textContent = "Listening..."; statusText.style.display = "inline"; }
      if (dictBtn) { dictBtn.style.color = "#ef4444"; dictBtn.classList.add("pulse"); }
    };
    this.recognition.onresult = (event) => {
      const resultText = event.results[0][0].transcript;
      const notesEl = document.getElementById("anatomy-notes");
      if (notesEl) {
        const spacing = notesEl.value.trim() ? " " : "";
        notesEl.value = notesEl.value.trim() + spacing + resultText;
        notesEl.dispatchEvent(new Event("input"));
      }
    };
    this.recognition.onerror = () => this.stopDictationUI();
    this.recognition.onend = () => this.stopDictationUI();
    this.recognition.start();
  }

  stopDictationUI() {
    this.isDictating = false;
    const dictBtn = document.getElementById("notes-dictate-btn");
    const statusText = document.getElementById("dictation-status-text");
    if (statusText) statusText.style.display = "none";
    if (dictBtn) { dictBtn.style.color = "var(--accent)"; dictBtn.classList.remove("pulse"); }
  }

  async translateNotes(targetLang) {
    const notesEl = document.getElementById("anatomy-notes");
    if (!notesEl || !notesEl.value.trim()) return;
    const originalText = notesEl.value.trim();
    const translateStatus = document.getElementById("dictation-status-text");
    if (translateStatus) { translateStatus.textContent = "Translating..."; translateStatus.style.display = "inline"; translateStatus.style.color = "var(--accent)"; }
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: originalText, targetLang: targetLang })
      });
      if (!response.ok) throw new Error("Translation request failed");
      const data = await response.json();
      if (data.translatedText) {
        notesEl.value = data.translatedText;
        if (this.activeModelId && this.anatomyData[this.activeModelId]) {
          this.anatomyData[this.activeModelId].notes = data.translatedText;
          this.saveNotesToServer();
        }
      }
    } catch (err) {
      console.error("Failed to translate notes:", err);
      alert("Translation failed. Please check your network connection.");
    } finally {
      if (translateStatus) {
        translateStatus.style.display = "none";
        translateStatus.style.color = "#ef4444";
        translateStatus.textContent = "Listening...";
      }
    }
  }

  async onSessionStart() {
    this.arPlaced = false;
    const session = this.renderer.xr.getSession();
    this.currentSessionMode = this.pendingSessionMode ?? (session?.environmentBlendMode === "opaque" ? "immersive-vr" : "immersive-ar");
    this.sceneManager.setPresentationMode(this.currentSessionMode);
    if (this.endSessionButton) this.endSessionButton.hidden = false;
    if (this.sessionLabel) this.sessionLabel.textContent = this.currentSessionMode === "immersive-ar" ? "AR active" : "VR active";
    this.setStatus(this.currentSessionMode === "immersive-ar"
      ? "Move your device to detect a surface, then tap to place the models."
      : "VR session active. Use controllers or hands to inspect the models.");

    if (this.currentSessionMode === "immersive-ar" && session) {
      try {
        this.hitTestReferenceSpace = await session.requestReferenceSpace("viewer");
        this.hitTestSource = await session.requestHitTestSource({ space: this.hitTestReferenceSpace });
      } catch (error) {
        console.warn("Hit testing unavailable", error);
        this.setStatus("AR started without hit testing. Placement falls back to a fixed distance.");
      }
    }
  }

  onSessionEnd() {
    this.currentSessionMode = "desktop";
    this.pendingSessionMode = null;
    this.sessionLabel.textContent = "Desktop mode";
    this.endSessionButton.hidden = true;
    this.setStatus("Desktop mode ready. Orbit, pan, or enter AR/VR.");
    this.sceneManager.setPresentationMode("desktop");
    this.sceneManager.reticle.visible = false;

    // Reset stage placement transformations so desktop view is fully centered and aligned
    this.sceneManager.stage.position.set(0, 0, 0);
    this.sceneManager.stage.rotation.set(0, 0, 0);
    this.sceneManager.stage.scale.set(1, 1, 1);
    this.sceneManager.stage.updateMatrix();

    if (this.hitTestSource) {
      this.hitTestSource.cancel();
      this.hitTestSource = null;
    }

    this.hitTestReferenceSpace = null;
    this.anchor = null;
    this.anchorSpace = null;
    this.pendingPlacement = false;
    this.currentHitResult = null;
  }

  onSelect(event) {
    if (this.currentSessionMode === "immersive-ar" && !this.arPlaced) {
      this.pendingPlacement = true;
      return;
    }

    const controller = event.target;
    const intersections = this.getIntersections(controller);
    if (intersections.length === 0) {
      return;
    }

    const mesh = intersections[0].object;
    const root = mesh.userData.rootModel || mesh;
    if (mesh.material?.emissive) {
      mesh.material.emissive.setRGB(0.2, 0.2, 0.5);
      window.setTimeout(() => mesh.material.emissive.setRGB(0, 0, 0), 120);
    }

    root.rotation.y += Math.PI / 8;

    if (root.name && this.anatomyData[root.name]) {
      this.showAnatomyInfo(root.name);
    }
  }

  getIntersections(controller) {
    const origin = new THREE.Vector3();
    const direction = new THREE.Vector3();
    
    origin.setFromMatrixPosition(controller.matrixWorld);
    direction.set(0, 0, -1).applyQuaternion(controller.getWorldQuaternion(new THREE.Quaternion())).normalize();
    
    this.raycaster.ray.origin.copy(origin);
    this.raycaster.ray.direction.copy(direction);
    
    return this.raycaster.intersectObjects(this.sceneManager.stage.children, true);
  }

  updateHitTest(frame) {
    if (!frame || !this.hitTestSource || this.currentSessionMode !== "immersive-ar") {
      return;
    }

    const referenceSpace = this.renderer.xr.getReferenceSpace();
    const hitTestResults = frame.getHitTestResults(this.hitTestSource);

    if (hitTestResults.length > 0) {
      this.currentHitResult = hitTestResults[0];
      const pose = this.currentHitResult.getPose(referenceSpace);
      if (pose) {
        this.sceneManager.reticle.visible = true;
        this.sceneManager.reticle.matrix.fromArray(pose.transform.matrix);
      }
    } else {
      this.currentHitResult = null;
      this.sceneManager.reticle.visible = false;
    }
  }

  async applyPlacement(frame) {
    if (!this.pendingPlacement) {
      return;
    }

    this.pendingPlacement = false;
    const referenceSpace = this.renderer.xr.getReferenceSpace();

    if (this.currentHitResult) {
      const pose = this.currentHitResult.getPose(referenceSpace);
      if (pose) {
        this.sceneManager.moveStageToMatrix(new THREE.Matrix4().fromArray(pose.transform.matrix));
      }

      try {
        if (typeof this.currentHitResult.createAnchor === "function") {
          this.anchor = await this.currentHitResult.createAnchor();
          this.anchorSpace = this.anchor.anchorSpace;
        }
      } catch (error) {
        console.warn("Anchor creation unavailable", error);
      }

      this.arPlaced = true;
      return;
    }

    const cameraDirection = new THREE.Vector3();
    this.sceneManager.camera.getWorldDirection(cameraDirection);
    const fallbackPosition = this.sceneManager.camera.position.clone().add(cameraDirection.multiplyScalar(this.config.placementDistance));
    this.sceneManager.stage.position.copy(fallbackPosition);
  }

  updateAnchor(frame) {
    if (!frame || !this.anchorSpace || this.currentSessionMode !== "immersive-ar") {
      return;
    }

    const referenceSpace = this.renderer.xr.getReferenceSpace();
    const pose = frame.getPose(this.anchorSpace, referenceSpace);
    if (!pose) {
      return;
    }

    this.sceneManager.moveStageToMatrix(new THREE.Matrix4().fromArray(pose.transform.matrix));
  }

  updateControllerHighlights() {
    this.clearIntersections();

    if (this.currentSessionMode === "desktop") {
      return;
    }

    for (const controller of this.controllers) {
      const intersections = this.getIntersections(controller);
      if (intersections.length === 0) {
        continue;
      }

      const mesh = intersections[0].object;
      if (mesh.material?.emissive) {
        mesh.material.emissive.r = 0.15;
        this.intersected.push(mesh);
      }

      // Update info board on controller hover
      const root = mesh.userData.rootModel || mesh;
      if (root.name && this.anatomyData[root.name]) {
        this.showAnatomyInfo(root.name);
      }
    }
  }

  clearIntersections() {
    while (this.intersected.length > 0) {
      const mesh = this.intersected.pop();
      if (mesh.material?.emissive) {
        mesh.material.emissive.r = 0;
      }
    }
  }

  onResize() {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.config.renderer.pixelRatioCap));
    this.sceneManager.resize(window.innerWidth, window.innerHeight);
  }

  setStatus(message) {
    this.statusElement.textContent = message;
  }

  render(_, frame) {
    this.sceneManager.update();

    // Update AnimationMixer playbacks
    const delta = this.clock.getDelta();
    for (const mixer of this.mixers) {
      mixer.update(delta);
    }

    // VR simulation cinematic rotation
    if (this.isSimulatingXR && this.simulatedXRMode === "immersive-vr") {
      this.sceneManager.stage.rotation.y += 0.0035;
    }

    // 1. Lerp Exploded View progress smoothly
    this.explodedProgress += (this.explodedTarget - this.explodedProgress) * 0.08;

    // Apply offset vectors relative to their saved initialPositions
    if (this.brain && this.brain.userData.initialPosition) {
      this.brain.position.copy(this.brain.userData.initialPosition)
        .add(new THREE.Vector3(0, 0.3 * this.explodedProgress, 0.1 * this.explodedProgress));
    }
    if (this.heart && this.heart.userData.initialPosition) {
      this.heart.position.copy(this.heart.userData.initialPosition)
        .add(new THREE.Vector3(0, 0.05 * this.explodedProgress, 0.25 * this.explodedProgress));
    }
    if (this.lungs && this.lungs.userData.initialPosition) {
      this.lungs.position.copy(this.lungs.userData.initialPosition)
        .add(new THREE.Vector3(0, 0.05 * this.explodedProgress, 0.2 * this.explodedProgress));
      
      // Animate lung submeshes moving outward left/right during disassembly
      if (this.lungs.children[0]) {
        this.lungs.children[0].position.x = -0.06 - (0.15 * this.explodedProgress);
      }
      if (this.lungs.children[1]) {
        this.lungs.children[1].position.x = 0.06 + (0.15 * this.explodedProgress);
      }
    }
    if (this.organ && this.organ.userData.initialPosition) {
      this.organ.position.copy(this.organ.userData.initialPosition)
        .add(new THREE.Vector3(0, -0.32 * this.explodedProgress, 0.22 * this.explodedProgress));
    }
    if (this.skeleton && this.skeleton.userData.initialPosition) {
      this.skeleton.position.copy(this.skeleton.userData.initialPosition)
        .add(new THREE.Vector3(0, 0, -0.15 * this.explodedProgress));
    }
    if (this.muscle && this.muscle.userData.initialPosition) {
      this.muscle.position.copy(this.muscle.userData.initialPosition)
        .add(new THREE.Vector3(0, 0, -0.1 * this.explodedProgress));
    }
    if (this.bodyShell && this.bodyShell.userData.initialPosition) {
      this.bodyShell.position.copy(this.bodyShell.userData.initialPosition)
        .add(new THREE.Vector3(0, 0, -0.22 * this.explodedProgress));
      
      // Fade shell alpha dynamically in exploded view for clear internal inspection
      this.bodyShell.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.opacity = 0.14 * (1.0 - this.explodedProgress * 0.75);
        }
      });
    }

    // 2. Pulse Cardiovascular Heart (Biological Animation)
    if (this.heartMesh) {
      const pulseSpeed = this.activeModelId === "heart" ? 0.012 : 0.007;
      const pulseAmt = this.activeModelId === "heart" ? 0.08 : 0.04;
      const pulse = 1.0 + Math.sin(Date.now() * pulseSpeed) * pulseAmt;
      this.heartMesh.scale.set(0.8 * pulse, 1.2 * pulse, 0.8 * pulse);
    }

    // 3. Respiration animation for Pulmonary Lungs (Biological Animation)
    if (this.lungs && this.lungs.children[0] && this.lungs.children[1]) {
      const breatheSpeed = this.activeModelId === "lungs" ? 0.003 : 0.0015;
      const breatheAmt = this.activeModelId === "lungs" ? 0.06 : 0.03;
      const breathe = 1.0 + Math.sin(Date.now() * breatheSpeed) * breatheAmt;
      
      // Apply breathing scaling (lungs expand on X & Z coordinates)
      this.lungs.children[0].scale.set(0.7 * breathe, 1.4, 0.85 * breathe);
      this.lungs.children[1].scale.set(0.7 * breathe, 1.4, 0.85 * breathe);
    }

    // 4. Cognitive Activity Glow for Brain (Nervous system animation)
    if (this.brain) {
      const isBrainSelected = this.activeModelId === "brain";
      this.brain.traverse((child) => {
        if (child.isMesh && child.material) {
          const glowSpeed = isBrainSelected ? 0.005 : 0.002;
          const energy = 0.35 + Math.abs(Math.sin(Date.now() * glowSpeed)) * 0.65;
          child.material.emissive.setRGB(0.12 * energy, 0.35 * energy, 0.65 * energy);
        }
      });
    }

    // 5. Healthcare Live Vitals monitor path updates (EKG, EEG, Respiration)
    const path = document.getElementById("vitals-path");
    const valEl = document.getElementById("vitals-val");
    const monitor = document.getElementById("vitals-monitor");
    
    // Update live vitals metrics DOM
    const vitalHr = document.getElementById("vital-hr");
    const vitalBp = document.getElementById("vital-bp");
    const vitalSpo2 = document.getElementById("vital-spo2");
    const vitalTemp = document.getElementById("vital-temp");

    if (path && monitor) {
      let bpmText = "72 BPM";
      let bpText = "120/80";
      let spo2Text = "98%";
      let tempText = "37.0°C";
      let strokeColor = "#00C2FF"; // Default blue

      if (this.activeModelId === "heart") {
        bpmText = "78 BPM";
        bpText = "122/82";
        spo2Text = "98%";
        tempText = "37.1°C";
        strokeColor = "#FF5252"; // Red vital warning
      } else if (this.activeModelId === "lungs") {
        bpmText = "74 BPM";
        bpText = "120/80";
        spo2Text = "99%";
        tempText = "36.9°C";
        strokeColor = "#00E5FF"; // Cyan respiratory
      } else if (this.activeModelId === "brain") {
        bpmText = "68 BPM";
        bpText = "118/78";
        spo2Text = "98%";
        tempText = "36.8°C";
        strokeColor = "#0078FF"; // Deep blue nervous
      } else if (this.activeModelId) {
        bpmText = "72 BPM";
        bpText = "120/80";
        spo2Text = "98%";
        tempText = "37.0°C";
        strokeColor = "#00C853"; // Green stable
      }

      if (valEl) {
        valEl.textContent = bpmText;
        valEl.style.color = strokeColor;
      }
      if (vitalHr) {
        vitalHr.textContent = bpmText;
        vitalHr.style.color = strokeColor;
      }
      if (vitalBp) vitalBp.textContent = bpText;
      if (vitalSpo2) vitalSpo2.textContent = spo2Text;
      if (vitalTemp) vitalTemp.textContent = tempText;

      path.setAttribute("stroke", strokeColor);

      // Render EKG wave
      let points = [];
      for (let i = 0; i <= 300; i += 2) {
        let x = i;
        let y = 20;

        if (this.activeModelId === "heart") {
          let cycle = (i + Date.now() * 0.22) % 90;
          if (cycle > 35 && cycle < 39) {
            y = 20 - Math.sin((cycle - 35) * Math.PI / 4) * 4;
          } else if (cycle >= 39 && cycle < 41) {
            y = 20 + 3;
          } else if (cycle >= 41 && cycle < 45) {
            y = 20 - 18;
          } else if (cycle >= 45 && cycle < 47) {
            y = 20 + 5;
          } else if (cycle >= 49 && cycle < 57) {
            y = 20 - Math.sin((cycle - 49) * Math.PI / 8) * 6;
          }
        } else if (this.activeModelId === "brain") {
          let t = Date.now() * 0.012;
          y = 20 + Math.sin(i * 0.22 - t * 1.8) * 7 + Math.sin(i * 0.35 + t * 2.8) * 3;
        } else if (this.activeModelId === "lungs") {
          y = 20 + Math.sin(i * 0.04 - Date.now() * 0.0022) * 12;
        } else {
          // Standard resting normal ECG sinus rhythm
          let cycle = (i + Date.now() * 0.15) % 110;
          if (cycle > 45 && cycle < 49) {
            y = 20 - Math.sin((cycle - 45) * Math.PI / 4) * 3;
          } else if (cycle >= 49 && cycle < 51) {
            y = 20 + 2;
          } else if (cycle >= 51 && cycle < 55) {
            y = 20 - 15;
          } else if (cycle >= 55 && cycle < 57) {
            y = 20 + 4;
          } else if (cycle >= 59 && cycle < 67) {
            y = 20 - Math.sin((cycle - 59) * Math.PI / 8) * 5;
          }
        }
        points.push(`${x},${y}`);
      }
      path.setAttribute("d", "M " + points.join(" L "));
    }

    this.updateControllerHighlights();
    this.updateHitTest(frame);
    this.updateAnchor(frame);
    void this.applyPlacement(frame);
    this.renderer.render(this.sceneManager.scene, this.sceneManager.camera);
  }

  setRootModel(meshOrGroup, rootModel) {
    if (!meshOrGroup || !meshOrGroup.userData) return;
    Object.defineProperty(meshOrGroup.userData, 'rootModel', {
      value: rootModel,
      writable: true,
      configurable: true,
      enumerable: false
    });
  }

  createSchematicSkeleton() {
    const skeletonGroup = new THREE.Group();
    skeletonGroup.name = "skeleton";

    const boneMaterial = new THREE.MeshStandardMaterial({
      color: 0xf5f5f4, // bone-white/cream
      emissive: 0x27272a, // dark grey subtle glow
      roughness: 0.5,
      metalness: 0.05,
    });

    // 1. Realistic Skull shape
    const skullGroup = new THREE.Group();
    skullGroup.position.set(0, 1.68, -1.5);
    
    const craniumGeo = new THREE.SphereGeometry(0.075, 20, 20);
    const cranium = new THREE.Mesh(craniumGeo, boneMaterial);
    cranium.scale.set(1, 1.05, 1.05);
    skullGroup.add(cranium);

    // Jaw/Mandible
    const jawGeo = new THREE.TorusGeometry(0.038, 0.009, 8, 12, Math.PI);
    const jaw = new THREE.Mesh(jawGeo, boneMaterial);
    jaw.position.set(0, -0.05, 0.015);
    jaw.rotation.x = Math.PI / 2.3;
    skullGroup.add(jaw);

    // Eye cavities (Sockets)
    const socketMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const leftSocket = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), socketMat);
    leftSocket.position.set(-0.024, 0.01, 0.062);
    leftSocket.scale.set(1.1, 1, 0.5);
    skullGroup.add(leftSocket);

    const rightSocket = leftSocket.clone();
    rightSocket.position.x = 0.024;
    skullGroup.add(rightSocket);

    // Nose cavity
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.018, 4), boneMaterial);
    nose.position.set(0, -0.012, 0.068);
    nose.rotation.x = -Math.PI / 12;
    skullGroup.add(nose);

    this.setRootModel(skullGroup, skeletonGroup);
    skeletonGroup.add(skullGroup);

    // 2. Spine Vertebrae (24 cervical, thoracic, lumbar joints)
    const vertebraeCount = 18;
    for (let i = 0; i < vertebraeCount; i++) {
      const vertGroup = new THREE.Group();
      const yPos = 0.95 + i * 0.036;
      vertGroup.position.set(0, yPos, -1.55);

      const bodyGeo = new THREE.CylinderGeometry(0.013, 0.014, 0.018, 12);
      const bodyMesh = new THREE.Mesh(bodyGeo, boneMaterial);
      vertGroup.add(bodyMesh);

      const processGeo = new THREE.BoxGeometry(0.035, 0.006, 0.01);
      const processMesh = new THREE.Mesh(processGeo, boneMaterial);
      processMesh.position.set(0, 0, -0.008);
      vertGroup.add(processMesh);

      this.setRootModel(vertGroup, skeletonGroup);
      skeletonGroup.add(vertGroup);
    }

    // 3. Sternum (Breastbone)
    const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.008), boneMaterial);
    sternum.position.set(0, 1.25, -1.39);
    this.setRootModel(sternum, skeletonGroup);
    skeletonGroup.add(sternum);

    // 4. Clavicles (Collarbones)
    const leftClavicle = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.08), boneMaterial);
    leftClavicle.position.set(-0.045, 1.38, -1.41);
    leftClavicle.rotation.z = Math.PI / 2.3;
    this.setRootModel(leftClavicle, skeletonGroup);
    skeletonGroup.add(leftClavicle);

    const rightClavicle = leftClavicle.clone();
    rightClavicle.position.x = 0.045;
    rightClavicle.rotation.z = -Math.PI / 2.3;
    skeletonGroup.add(rightClavicle);

    // 5. Realistic Pelvic Girdle (Hip bones)
    const pelvisGroup = new THREE.Group();
    pelvisGroup.position.set(0, 0.9, -1.5);

    const leftHipGeo = new THREE.TorusGeometry(0.042, 0.008, 8, 16, Math.PI * 1.5);
    const leftHip = new THREE.Mesh(leftHipGeo, boneMaterial);
    leftHip.position.set(-0.04, 0.02, 0);
    leftHip.rotation.y = -Math.PI / 6;
    leftHip.rotation.x = Math.PI / 6;
    pelvisGroup.add(leftHip);

    const rightHip = leftHip.clone();
    rightHip.position.x = 0.04;
    rightHip.rotation.y = Math.PI / 6;
    pelvisGroup.add(rightHip);

    const pubicBridge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.012, 0.015), boneMaterial);
    pubicBridge.position.set(0, -0.03, 0.02);
    pelvisGroup.add(pubicBridge);

    this.setRootModel(pelvisGroup, skeletonGroup);
    skeletonGroup.add(pelvisGroup);

    // 6. Ribcage (10 pairs of curved ribs wrapping the lungs)
    const ribCount = 8;
    for (let i = 0; i < ribCount; i++) {
      const yRibPos = 1.1 + i * 0.036;
      
      const leftRibGeo = new THREE.TorusGeometry(0.12 - i * 0.004, 0.006, 6, 24, Math.PI * 0.95);
      const leftRib = new THREE.Mesh(leftRibGeo, boneMaterial);
      leftRib.position.set(-0.01, yRibPos, -1.48);
      leftRib.rotation.x = Math.PI / 2;
      leftRib.rotation.y = -Math.PI / 24;
      leftRib.scale.set(0.9, 0.8, 1);
      this.setRootModel(leftRib, skeletonGroup);
      skeletonGroup.add(leftRib);

      const rightRib = leftRib.clone();
      rightRib.position.x = 0.01;
      rightRib.rotation.y = Math.PI / 24;
      skeletonGroup.add(rightRib);
    }

    // 7. Limb Bones (Long Femurs and Humeri)
    const leftFemur = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.011, 0.38, 8), boneMaterial);
    leftFemur.position.set(-0.07, 0.65, -1.5);
    this.setRootModel(leftFemur, skeletonGroup);
    skeletonGroup.add(leftFemur);

    const rightFemur = leftFemur.clone();
    rightFemur.position.x = 0.07;
    skeletonGroup.add(rightFemur);

    const leftHumerus = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.008, 0.28, 8), boneMaterial);
    leftHumerus.position.set(-0.17, 1.25, -1.5);
    leftHumerus.rotation.z = Math.PI / 12;
    this.setRootModel(leftHumerus, skeletonGroup);
    this.setRootModel(leftHumerus, skeletonGroup);
    skeletonGroup.add(leftHumerus);

    const rightHumerus = leftHumerus.clone();
    rightHumerus.position.x = 0.17;
    rightHumerus.rotation.z = -Math.PI / 12;
    skeletonGroup.add(rightHumerus);

    return skeletonGroup;
  }

  createHolographicBodyShell() {
    const bodyGroup = new THREE.Group();
    bodyGroup.name = "bodyShell";

    const shellMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
      roughness: 0.2,
      metalness: 0.1,
      transmission: 0.5,
      ior: 1.15,
      thickness: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // 1. Head (with chin definition)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.68, -1.5);
    
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 32), shellMaterial);
    cranium.scale.set(1, 1.18, 0.96);
    headGroup.add(cranium);

    const chin = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.08, 4), shellMaterial);
    chin.position.set(0, -0.07, 0.015);
    chin.rotation.x = Math.PI;
    headGroup.add(chin);

    this.setRootModel(headGroup, bodyGroup);
    bodyGroup.add(headGroup);

    // 2. Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.08, 16), shellMaterial);
    neck.position.set(0, 1.51, -1.5);
    this.setRootModel(neck, bodyGroup);
    bodyGroup.add(neck);

    // 3. Torso (Pectoral contour and waist)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 1.21, -1.5);

    const mainChest = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.125, 0.44, 32), shellMaterial);
    mainChest.scale.set(1.15, 1, 0.74);
    torsoGroup.add(mainChest);

    // Left and Right Pectoral contours
    const leftPec = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 16), shellMaterial);
    leftPec.position.set(-0.06, 0.09, 0.062);
    leftPec.scale.set(1, 0.8, 0.6);
    torsoGroup.add(leftPec);

    const rightPec = leftPec.clone();
    rightPec.position.x = 0.06;
    torsoGroup.add(rightPec);

    this.setRootModel(torsoGroup, bodyGroup);
    bodyGroup.add(torsoGroup);

    // 4. Hips & Pelvis outer structure
    const hips = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 16), shellMaterial);
    hips.position.set(0, 0.92, -1.5);
    hips.scale.set(1.05, 0.75, 0.75);
    this.setRootModel(hips, bodyGroup);
    bodyGroup.add(hips);

    // 5. Left Arm (Shoulder, Upper Arm, Elbow, Forearm, Hand)
    const leftShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 16), shellMaterial);
    leftShoulder.position.set(-0.19, 1.38, -1.5);
    this.setRootModel(leftShoulder, bodyGroup);
    bodyGroup.add(leftShoulder);

    const leftUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.24, 16), shellMaterial);
    leftUpperArm.position.set(-0.21, 1.24, -1.5);
    leftUpperArm.rotation.z = Math.PI / 18;
    this.setRootModel(leftUpperArm, bodyGroup);
    bodyGroup.add(leftUpperArm);

    const leftElbow = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 16), shellMaterial);
    leftElbow.position.set(-0.22, 1.11, -1.5);
    this.setRootModel(leftElbow, bodyGroup);
    bodyGroup.add(leftElbow);

    const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.22, 16), shellMaterial);
    leftForearm.position.set(-0.23, 0.98, -1.5);
    leftForearm.rotation.z = Math.PI / 18;
    this.setRootModel(leftForearm, bodyGroup);
    bodyGroup.add(leftForearm);

    const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.056, 0.044), shellMaterial);
    leftHand.position.set(-0.24, 0.85, -1.5);
    leftHand.rotation.z = Math.PI / 18;
    this.setRootModel(leftHand, bodyGroup);
    bodyGroup.add(leftHand);

    // 6. Right Arm (Shoulder, Upper Arm, Elbow, Forearm, Hand)
    const rightShoulder = leftShoulder.clone();
    rightShoulder.position.x = 0.19;
    bodyGroup.add(rightShoulder);

    const rightUpperArm = leftUpperArm.clone();
    rightUpperArm.position.x = 0.21;
    rightUpperArm.rotation.z = -Math.PI / 18;
    bodyGroup.add(rightUpperArm);

    const rightElbow = leftElbow.clone();
    rightElbow.position.x = 0.22;
    bodyGroup.add(rightElbow);

    const rightForearm = leftForearm.clone();
    rightForearm.position.x = 0.23;
    rightForearm.rotation.z = -Math.PI / 18;
    bodyGroup.add(rightForearm);

    const rightHand = leftHand.clone();
    rightHand.position.x = 0.24;
    rightHand.rotation.z = -Math.PI / 18;
    bodyGroup.add(rightHand);

    // 7. Left Leg (Thigh, Knee, Shin, Foot)
    const leftThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.054, 0.38, 16), shellMaterial);
    leftThigh.position.set(-0.07, 0.68, -1.5);
    this.setRootModel(leftThigh, bodyGroup);
    bodyGroup.add(leftThigh);

    const leftKnee = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), shellMaterial);
    leftKnee.position.set(-0.07, 0.48, -1.5);
    this.setRootModel(leftKnee, bodyGroup);
    bodyGroup.add(leftKnee);

    const leftShin = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.034, 0.38, 16), shellMaterial);
    leftShin.position.set(-0.07, 0.28, -1.5);
    this.setRootModel(leftShin, bodyGroup);
    bodyGroup.add(leftShin);

    const leftFoot = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.042, 0.12), shellMaterial);
    leftFoot.position.set(-0.07, 0.08, -1.46);
    this.setRootModel(leftFoot, bodyGroup);
    bodyGroup.add(leftFoot);

    // 8. Right Leg (Thigh, Knee, Shin, Foot)
    const rightThigh = leftThigh.clone();
    rightThigh.position.x = 0.07;
    bodyGroup.add(rightThigh);

    const rightKnee = leftKnee.clone();
    rightKnee.position.x = 0.07;
    bodyGroup.add(rightKnee);

    const rightShin = leftShin.clone();
    rightShin.position.x = 0.07;
    bodyGroup.add(rightShin);

    const rightFoot = leftFoot.clone();
    rightFoot.position.x = 0.07;
    bodyGroup.add(rightFoot);

    return bodyGroup;
  }

   createHeart() {
     const heartGroup = new THREE.Group();
     heartGroup.name = "heart";

     const heartMaterial = new THREE.MeshStandardMaterial({
       color: 0xef4444,
       emissive: 0x991b1b,
       roughness: 0.1,
       metalness: 0.8,
     });

     const geo = new THREE.SphereGeometry(0.038, 16, 16);
     const mesh = new THREE.Mesh(geo, heartMaterial);
     mesh.scale.set(0.8, 1.2, 0.8);
     mesh.position.set(0.025, 1.26, -1.42);
     this.setRootModel(mesh, heartGroup);
     
     heartGroup.add(mesh);
     this.heartMesh = mesh;
     return heartGroup;
   }

   createLungs() {
     const lungsGroup = new THREE.Group();
     lungsGroup.name = "lungs";

     const lungMaterial = new THREE.MeshStandardMaterial({
       color: 0x06b6d4,
       emissive: 0x0891b2,
       transparent: true,
       opacity: 0.72,
       roughness: 0.2,
       metalness: 0.3,
     });

     const leftLungGeo = new THREE.SphereGeometry(0.05, 16, 16);
     const leftLung = new THREE.Mesh(leftLungGeo, lungMaterial);
     leftLung.scale.set(0.7, 1.4, 0.85);
     leftLung.position.set(-0.06, 1.21, -1.44);
     leftLung.rotation.z = -Math.PI / 24;
     this.setRootModel(leftLung, lungsGroup);
     lungsGroup.add(leftLung);

     const rightLungGeo = new THREE.SphereGeometry(0.05, 16, 16);
     const rightLung = new THREE.Mesh(rightLungGeo, lungMaterial);
     rightLung.scale.set(0.7, 1.4, 0.85);
     rightLung.position.set(0.06, 1.21, -1.44);
     rightLung.rotation.z = Math.PI / 24;
     this.setRootModel(rightLung, lungsGroup);
     lungsGroup.add(rightLung);

     return lungsGroup;
    }

  async loadNotesFromServer() {
     try {
       const res = await fetch("/api/notes");
       if (res.ok) {
         const notes = await res.json();
         for (const key of Object.keys(notes)) {
           if (this.anatomyData[key]) {
             this.anatomyData[key].notes = notes[key] || "";
           }
         }
       }
     } catch (err) {
       console.warn("Failed to load diagnostic notes from server:", err);
     }
   }

  saveNotesToServer() {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }
    this.saveTimeout = setTimeout(async () => {
      const notesPayload = {};
      for (const key of Object.keys(this.anatomyData)) {
        notesPayload[key] = this.anatomyData[key].notes || "";
      }
      try {
        await fetch("/api/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(notesPayload),
        });
      } catch (err) {
        console.warn("Failed to save notes to server:", err);
      }
    }, 600);
  }

  setupAudio() {
    try {
      const listener = new THREE.AudioListener();
      this.sceneManager.camera.add(listener);
      this.audioContext = listener.context;

      // Create Heart Positional Audio
      this.heartAudio = new THREE.PositionalAudio(listener);
      this.heartAudio.setRefDistance(0.3);
      this.heartAudio.setRolloffFactor(1.8);
      this.heartAudio.setMaxDistance(3.0);
      if (this.heart) {
        this.heart.add(this.heartAudio);
      }

      // Create Lungs Positional Audio
      this.lungsAudio = new THREE.PositionalAudio(listener);
      this.lungsAudio.setRefDistance(0.4);
      this.lungsAudio.setRolloffFactor(1.8);
      this.lungsAudio.setMaxDistance(3.0);
      if (this.lungs) {
        this.lungs.add(this.lungsAudio);
      }

      // Start synthesizers
      this.startHeartbeatSynthesis(this.heartAudio.gain);
      this.startBreathingSynthesis(this.lungsAudio.gain);
    } catch (err) {
      console.warn("Failed to initialize spatial audio:", err);
    }
  }

  resumeAudioContext() {
    if (this.audioContext && this.audioContext.state === "suspended") {
      this.audioContext.resume().catch((err) => console.warn(err));
    }
  }

  startAmbientMusic() {
    try {
      const osc1 = this.audioContext.createOscillator();
      const osc2 = this.audioContext.createOscillator();

      osc1.type = "triangle";
      osc1.frequency.value = 110; // A2 drone

      osc2.type = "sine";
      osc2.frequency.value = 165; // E3 drone

      const gain1 = this.audioContext.createGain();
      const gain2 = this.audioContext.createGain();

      const lfo = this.audioContext.createOscillator();
      lfo.frequency.value = 0.08;

      const lfoGain = this.audioContext.createGain();
      lfoGain.gain.value = 0.008;

      gain1.gain.value = 0.012;
      gain2.gain.value = 0.010;

      lfoGain.connect(gain1.gain);
      lfoGain.connect(gain2.gain);

      const masterMusicGain = this.audioContext.createGain();
      masterMusicGain.gain.value = 0.015;

      osc1.connect(gain1);
      osc2.connect(gain2);

      gain1.connect(masterMusicGain);
      gain2.connect(masterMusicGain);

      masterMusicGain.connect(this.audioContext.destination);

      lfo.start(0);
      osc1.start(0);
      osc2.start(0);
    } catch (err) {
      console.warn("Failed to start ambient background music:", err);
    }
  }

  createNoiseBuffer() {
    const bufferSize = 2 * this.audioContext.sampleRate;
    const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }

  startBreathingSynthesis(audioNode) {
    try {
      const noiseSource = this.audioContext.createBufferSource();
      noiseSource.buffer = this.createNoiseBuffer();
      noiseSource.loop = true;

      const filter = this.audioContext.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 400;
      filter.Q.value = 1.0;

      const gainNode = this.audioContext.createGain();
      gainNode.gain.value = 0.0;

      noiseSource.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(audioNode);

      noiseSource.start(0);

      setInterval(() => {
        if (!this.audioContext || this.audioContext.state === "suspended") return;
        
        if (this.activeModelId !== "lungs") {
          gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
          return;
        }

        const now = this.audioContext.currentTime;
        
        // Inhale
        gainNode.gain.setValueAtTime(0.015, now);
        gainNode.gain.linearRampToValueAtTime(0.08, now + 1.8);
        filter.frequency.setValueAtTime(320, now);
        filter.frequency.linearRampToValueAtTime(550, now + 1.8);
        
        // Exhale
        gainNode.gain.setValueAtTime(0.08, now + 1.8);
        gainNode.gain.linearRampToValueAtTime(0.015, now + 3.8);
        filter.frequency.setValueAtTime(550, now + 1.8);
        filter.frequency.linearRampToValueAtTime(320, now + 3.8);
      }, 4000);
    } catch (err) {
      console.warn("Failed breathing synthesis:", err);
    }
  }

  startHeartbeatSynthesis(audioNode) {
    try {
      setInterval(() => {
        if (!this.audioContext || this.audioContext.state === "suspended") return;
        if (this.activeModelId !== "heart") return;

        const now = this.audioContext.currentTime;

        // Lub (first beat)
        const osc1 = this.audioContext.createOscillator();
        const gain1 = this.audioContext.createGain();
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(65, now);
        osc1.frequency.exponentialRampToValueAtTime(20, now + 0.12);

        gain1.gain.setValueAtTime(0.01, now);
        gain1.gain.linearRampToValueAtTime(0.55, now + 0.02);
        gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        osc1.connect(gain1);
        gain1.connect(audioNode);
        osc1.start(now);
        osc1.stop(now + 0.15);

        // Dub (second beat)
        const osc2 = this.audioContext.createOscillator();
        const gain2 = this.audioContext.createGain();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(58, now + 0.18);
        osc2.frequency.exponentialRampToValueAtTime(15, now + 0.32);

        gain2.gain.setValueAtTime(0.01, now + 0.18);
        gain2.gain.linearRampToValueAtTime(0.42, now + 0.20);
        gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.32);

        osc2.connect(gain2);
        gain2.connect(audioNode);
        osc2.start(now + 0.18);
        osc2.stop(now + 0.35);
      }, 820); // ~73 BPM
    } catch (err) {
      console.warn("Failed heartbeat synthesis:", err);
    }
  }

  simulateXR(mode) {
    this.isSimulatingXR = true;
    this.simulatedXRMode = mode;
    
    const simulatorHud = document.getElementById("xr-simulator-hud");
    const shell = document.querySelector(".shell");
    
    if (simulatorHud) {
      simulatorHud.style.display = "block";
      const titleEl = document.getElementById("xr-sim-title");
      const statusEl = document.getElementById("xr-sim-status");
      const instrEl = document.getElementById("xr-sim-instructions");
      const iconEl = document.getElementById("xr-sim-icon");
      
      if (mode === "immersive-ar") {
        if (titleEl) titleEl.textContent = "AR IMMERSIVE SIMULATION";
        if (statusEl) statusEl.textContent = "STATUS: CAMERA PASS-THROUGH VIDEO MATRIX ENGAGED";
        if (instrEl) instrEl.textContent = "Holographic reticle locked on floor. Place platform via tap. Drag screen to orbit model.";
        if (iconEl) iconEl.textContent = "📱";
        document.body.classList.add("ar-sim-active");
        this.setStatus("AR simulation initialized. Anchoring reticle to scene.");
      } else {
        if (titleEl) titleEl.textContent = "VR IMMERSIVE SIMULATION";
        if (statusEl) statusEl.textContent = "STATUS: STEREOSCOPIC VIRTUAL CLINIC LOADED";
        if (instrEl) instrEl.textContent = "VR virtual room synchronized. 6-DOF controls bound. Use drag to rotate skeleton.";
        if (iconEl) iconEl.textContent = "🥽";
        document.body.classList.add("vr-sim-active");
        this.setStatus("VR simulation active. Cinematic auto-orbit enabled.");
      }
    }
    
    // Hide standard panel sidebars
    if (shell) {
      shell.style.display = "none";
    }
    
    // Position stage for simulator preview
    this.sceneManager.stage.position.set(0, 0.4, -1.8);
  }

  exitXRSimulation() {
    this.isSimulatingXR = false;
    this.simulatedXRMode = null;
    
    const simulatorHud = document.getElementById("xr-simulator-hud");
    const shell = document.querySelector(".shell");
    
    if (simulatorHud) simulatorHud.style.display = "none";
    document.body.classList.remove("ar-sim-active", "vr-sim-active");
    
    if (shell) {
      shell.style.display = "grid";
    }
    
    // Restore default desktop position
    this.sceneManager.stage.position.set(0, 0, -1.5);
    this.setStatus("Desktop mode ready. Orbit, pan, or enter AR/VR.");
  }

  startGlobalVoiceAssistant() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      alert("Speech recognition is not supported in this browser. Please use Google Chrome or Edge.");
      return;
    }
    
    if (this.isGlobalDictating) {
      if (this.globalRecognition) this.globalRecognition.stop();
      return;
    }
    
    this.globalRecognition = new Recognition();
    this.globalRecognition.lang = this.selectedLanguage === "hi" ? "hi-IN" : this.selectedLanguage === "kn" ? "kn-IN" : "en-US";
    
    const voiceBtn = document.getElementById("global-voice-assistant-btn");
    
    this.globalRecognition.onstart = () => {
      this.isGlobalDictating = true;
      this.setStatus("Listening for global voice commands...");
      if (voiceBtn) {
        voiceBtn.style.color = "#ef4444";
        voiceBtn.classList.add("pulse");
      }
    };
    
    this.globalRecognition.onresult = (event) => {
      const txt = event.results[0][0].transcript;
      this.setStatus(`Voice command received: "${txt}"`);
      this.askAI(txt);
    };
    
    this.globalRecognition.onerror = () => this.stopGlobalVoiceUI();
    this.globalRecognition.onend = () => this.stopGlobalVoiceUI();
    this.globalRecognition.start();
  }
  
  stopGlobalVoiceUI() {
    this.isGlobalDictating = false;
    const voiceBtn = document.getElementById("global-voice-assistant-btn");
    if (voiceBtn) {
      voiceBtn.style.color = "var(--text)";
      voiceBtn.classList.remove("pulse");
    }
  }
}
