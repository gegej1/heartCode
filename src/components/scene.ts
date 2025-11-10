import * as THREE from 'three';

/**
 * 场景设置返回类型
 */
export interface SceneSetup {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
}

/**
 * 创建 Three.js 基础场景
 * @returns 包含场景、相机、渲染器的对象
 */
export function createScene(): SceneSetup {
  // 1. 创建场景
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a0a);

  // 2. 创建透视相机
  const camera = new THREE.PerspectiveCamera(
    75, // 视野角度
    window.innerWidth / window.innerHeight, // 宽高比
    0.1, // 近裁剪面
    1000 // 远裁剪面
  );
  // 调整相机位置：稍微向上和向前，更好的观看角度
  camera.position.set(0, 0.5, 5);
  camera.lookAt(0, 0, 0);

  // 3. 创建 WebGL 渲染器
  const canvas = document.querySelector('#webgl') as HTMLCanvasElement;
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas || undefined,
    antialias: true, // 启用抗锯齿
    alpha: true
  });

  // 设置渲染器尺寸
  renderer.setSize(window.innerWidth, window.innerHeight);

  // 设置像素比（提高清晰度）
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // 4. 添加环境光
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);

  // 5. 添加点光源
  const pointLight = new THREE.PointLight(0xff1744, 1);
  pointLight.position.set(5, 5, 5);
  scene.add(pointLight);

  return {
    scene,
    camera,
    renderer
  };
}

/**
 * 处理窗口大小调整
 */
export function handleResize(
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer
): void {
  // 更新相机宽高比
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  // 更新渲染器尺寸
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}
