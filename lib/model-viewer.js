import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/three-addons/loaders/GLTFLoader.js';
import { DRACOLoader } from '../vendor/three-addons/loaders/DRACOLoader.js';
import { OrbitControls } from '../vendor/three-addons/controls/OrbitControls.js';

function disposeMaterial(material) {
  if (!material) return;
  for (const value of Object.values(material)) {
    if (value?.isTexture) {
      value.dispose();
      value.source?.data?.close?.();
    }
  }
  material.dispose?.();
}

function disposeObject(root) {
  root?.traverse(object => {
    object.geometry?.dispose?.();
    if (Array.isArray(object.material)) object.material.forEach(disposeMaterial);
    else disposeMaterial(object.material);
  });
}

function webglAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export async function mountModelViewer(host, model, { onStatus } = {}) {
  if (!webglAvailable()) throw new Error('WebGL is unavailable on this device.');

  let destroyed = false;
  let frame = 0;
  let object = null;
  const draco = new DRACOLoader();
  draco.setDecoderPath(new URL('../vendor/three-addons/libs/draco/', import.meta.url).href);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'hangar-model-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', model.alt || `Interactive 3D model of ${model.title}`);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 10000);
  scene.add(new THREE.HemisphereLight(0xdde9ff, 0x1a2233, 2.4));
  const key = new THREE.DirectionalLight(0xffffff, 3.6);
  key.position.set(4, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x67d9ff, 1.8);
  rim.position.set(-4, 2, -5);
  scene.add(rim);

  host.append(canvas);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.autoRotate = !reducedMotion;
  controls.autoRotateSpeed = 0.8;

  const resize = () => {
    if (destroyed) return;
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  const render = () => {
    if (destroyed) return;
    controls.autoRotate = !reducedMotion && !document.hidden;
    controls.update();
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };
  render();

  const api = {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      draco.dispose();
      if (object) {
        scene.remove(object);
        disposeObject(object);
      }
      renderer.dispose();
      renderer.forceContextLoss?.();
      canvas.remove();
    },
  };

  try {
    const gltf = await new Promise((resolve, reject) => {
      new GLTFLoader().setDRACOLoader(draco).load(model.src, resolve, event => {
        if (!event.total) return onStatus?.('Loading 3D model…');
        onStatus?.(`Loading 3D model · ${Math.round((event.loaded / event.total) * 100)}%`);
      }, reject);
    });
    if (destroyed) {
      disposeObject(gltf.scene);
      return api;
    }
    object = gltf.scene;
    scene.add(object);

    const box = new THREE.Box3().setFromObject(object);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    if (!Number.isFinite(sphere.radius) || sphere.radius <= 0) throw new Error('The model has invalid dimensions.');
    const distance = sphere.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2));
    controls.target.copy(sphere.center);
    camera.near = Math.max(distance / 1000, 0.001);
    camera.far = distance * 20;
    const view = new THREE.Vector3(0.58, 0.2, 1).normalize().multiplyScalar(distance * 0.85);
    camera.position.copy(sphere.center).add(view);
    camera.updateProjectionMatrix();
    controls.minDistance = sphere.radius * 0.8;
    controls.maxDistance = distance * 4;
    controls.update();
    onStatus?.('Drag to orbit · Scroll or pinch to zoom');
    return api;
  } catch (error) {
    api.destroy();
    throw error;
  }
}
