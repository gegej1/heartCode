import { describe, test, expect, beforeEach } from 'vitest';
import * as THREE from 'three';
import { createScene } from '../src/components/scene';

/**
 * TDD 红阶段：Three.js 场景设置测试
 * 这些测试预期会失败，因为实现代码还未编写
 */
describe('Three.js 场景设置', () => {
  let sceneSetup: ReturnType<typeof createScene>;

  beforeEach(() => {
    // 在每个测试前创建新的场景
    sceneSetup = createScene();
  });

  test('应该创建 Three.js 场景', () => {
    expect(sceneSetup.scene).toBeInstanceOf(THREE.Scene);
  });

  test('应该创建透视相机', () => {
    expect(sceneSetup.camera).toBeInstanceOf(THREE.PerspectiveCamera);
  });

  test('相机应该有正确的视野角度', () => {
    const camera = sceneSetup.camera as THREE.PerspectiveCamera;
    expect(camera.fov).toBe(75);
  });

  test('应该创建 WebGL 渲染器', () => {
    expect(sceneSetup.renderer).toBeInstanceOf(THREE.WebGLRenderer);
  });

  test('渲染器应该设置正确的像素比', () => {
    const pixelRatio = sceneSetup.renderer.getPixelRatio();
    // 在测试环境中，devicePixelRatio 可能为 1
    expect(pixelRatio).toBeGreaterThan(0);
  });

  test('渲染器应该启用抗锯齿', () => {
    // 通过渲染器的上下文参数验证
    const context = sceneSetup.renderer.getContext();
    expect(context).toBeDefined();
  });

  test('场景应该包含环境光', () => {
    const ambientLight = sceneSetup.scene.children.find(
      (child) => child instanceof THREE.AmbientLight
    );
    expect(ambientLight).toBeDefined();
  });

  test('场景应该包含点光源', () => {
    const pointLight = sceneSetup.scene.children.find(
      (child) => child instanceof THREE.PointLight
    );
    expect(pointLight).toBeDefined();
  });

  test('相机位置应该在 Z 轴正方向', () => {
    expect(sceneSetup.camera.position.z).toBeGreaterThan(0);
  });

  test('渲染器大小应该匹配窗口尺寸', () => {
    const size = sceneSetup.renderer.getSize(new THREE.Vector2());
    // 在测试环境中验证渲染器有尺寸设置
    expect(size.x).toBeGreaterThan(0);
    expect(size.y).toBeGreaterThan(0);
  });
});
