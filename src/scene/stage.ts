import {
  Color,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  type ShaderMaterial,
} from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { Vector2 } from 'three';
import { gradeShader } from './shaders';
import type { Quality } from './quality';

export interface Stage {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  composer: EffectComposer;
  bloom: UnrealBloomPass;
  bokeh: BokehPass;
  grade: ShaderPass;
  resize: (quality: Quality) => void;
  setPost: (options: { bloom: boolean; depth: boolean; grain: number }) => void;
  dispose: () => void;
}

export function createStage(host: HTMLElement, quality: Quality): Stage {
  const renderer = new WebGLRenderer({
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(new Color('#02030a'), 1);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = 0;
  host.append(renderer.domElement);

  const scene = new Scene();
  scene.background = new Color('#02030a');
  const camera = new PerspectiveCamera(48, 1, 0.1, 240);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bokeh = new BokehPass(scene, camera, {
    focus: 28,
    aperture: 0.00018,
    maxblur: 0.008,
  });
  bokeh.enabled = quality.depthOfField;
  composer.addPass(bokeh);
  const bloom = new UnrealBloomPass(new Vector2(1, 1), quality.bloomStrength, quality.bloomRadius, quality.bloomThreshold);
  composer.addPass(bloom);
  const grade = new ShaderPass(gradeShader as unknown as ShaderMaterial);
  composer.addPass(grade);

  const resize = (next: Quality) => {
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;
    renderer.setPixelRatio(next.pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    composer.setPixelRatio(next.pixelRatio);
    composer.setSize(width, height);
    const bloomWidth = Math.max(1, Math.floor(width * next.bloomScale));
    const bloomHeight = Math.max(1, Math.floor(height * next.bloomScale));
    bloom.resolution.set(bloomWidth, bloomHeight);
    bloom.setSize(bloomWidth, bloomHeight);
    bloom.strength = next.bloomStrength;
    bloom.radius = next.bloomRadius;
    bloom.threshold = next.bloomThreshold;
  };

  resize(quality);
  return {
    renderer,
    scene,
    camera,
    composer,
    bloom,
    bokeh,
    grade,
    resize,
    setPost({ bloom: bloomOn, depth, grain }) {
      bloom.enabled = bloomOn;
      bokeh.enabled = depth;
      const uniforms = grade.uniforms as { uGrain: { value: number } };
      uniforms.uGrain.value = grain;
    },
    dispose() {
      composer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
