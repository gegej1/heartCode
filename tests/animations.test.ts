import { describe, test, expect, beforeEach, vi } from 'vitest';
import * as THREE from 'three';
import gsap from 'gsap';
import {
  createAnimationTimeline,
  animateParticleExpansion,
  animateParticleGathering,
  animateSceneRotation,
  AnimationConfig
} from '../src/components/animations';
import { createParticleSystem } from '../src/components/particles';

/**
 * TDD 红阶段：GSAP 动画系统测试
 * 这些测试预期会失败，因为实现代码还未编写
 */

describe('GSAP Timeline 创建和控制', () => {
  test('应该创建 GSAP Timeline', () => {
    const timeline = createAnimationTimeline();

    expect(timeline).toBeDefined();
    expect(timeline).toBeInstanceOf(gsap.core.Timeline);
  });

  test('Timeline 应该支持无限循环', () => {
    const timeline = createAnimationTimeline({ repeat: -1 });

    expect(timeline.repeat()).toBe(-1);
  });

  test('Timeline 应该支持往复循环', () => {
    const timeline = createAnimationTimeline({ yoyo: true, repeat: 1 });

    expect(timeline.yoyo()).toBe(true);
  });

  test('Timeline 应该可以暂停和播放', () => {
    const timeline = createAnimationTimeline();

    timeline.pause();
    expect(timeline.paused()).toBe(true);

    timeline.play();
    expect(timeline.paused()).toBe(false);
  });

  test('Timeline 应该支持速度控制', () => {
    const timeline = createAnimationTimeline({ timeScale: 2 });

    expect(timeline.timeScale()).toBe(2);
  });
});

describe('粒子扩散动画', () => {
  let particleSystem: THREE.Points;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
  });

  test('应该创建粒子扩散动画', () => {
    const animation = animateParticleExpansion(particleSystem, {
      duration: 2,
      scale: 2
    });

    expect(animation).toBeDefined();
    expect(animation).toBeInstanceOf(gsap.core.Tween);
  });

  test('粒子应该从中心扩散', () => {
    const initialScale = particleSystem.scale.clone();

    animateParticleExpansion(particleSystem, {
      duration: 0.1,
      scale: 2
    });

    // 给动画一些时间执行
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        // 扩散后的缩放应该大于初始缩放
        expect(particleSystem.scale.x).toBeGreaterThan(initialScale.x);
        resolve();
      }, 150);
    });
  });

  test('应该支持自定义扩散比例', () => {
    const animation = animateParticleExpansion(particleSystem, {
      duration: 1,
      scale: 3
    });

    expect(animation).toBeDefined();
  });

  test('应该支持自定义缓动函数', () => {
    const animation = animateParticleExpansion(particleSystem, {
      duration: 1,
      scale: 2,
      ease: 'power2.inOut'
    });

    expect(animation).toBeDefined();
  });

  test('应该支持回调函数', () => {
    const onComplete = vi.fn();

    animateParticleExpansion(particleSystem, {
      duration: 0.1,
      scale: 2,
      onComplete
    });

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        expect(onComplete).toHaveBeenCalled();
        resolve();
      }, 150);
    });
  });
});

describe('粒子聚拢动画', () => {
  let particleSystem: THREE.Points;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
    particleSystem.scale.set(2, 2, 2); // 设置初始扩散状态
  });

  test('应该创建粒子聚拢动画', () => {
    const animation = animateParticleGathering(particleSystem, {
      duration: 2
    });

    expect(animation).toBeDefined();
    expect(animation).toBeInstanceOf(gsap.core.Tween);
  });

  test('粒子应该聚拢到中心', () => {
    const initialScale = particleSystem.scale.clone();

    animateParticleGathering(particleSystem, {
      duration: 0.1
    });

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        // 聚拢后的缩放应该小于初始缩放
        expect(particleSystem.scale.x).toBeLessThan(initialScale.x);
        resolve();
      }, 150);
    });
  });

  test('应该支持目标缩放比例', () => {
    const animation = animateParticleGathering(particleSystem, {
      duration: 1,
      targetScale: 0.5
    });

    expect(animation).toBeDefined();
  });
});

describe('场景旋转动画', () => {
  let object: THREE.Object3D;

  beforeEach(() => {
    object = new THREE.Object3D();
  });

  test('应该创建场景旋转动画', () => {
    const animation = animateSceneRotation(object, {
      duration: 5,
      rotationY: Math.PI * 2
    });

    expect(animation).toBeDefined();
    expect(animation).toBeInstanceOf(gsap.core.Tween);
  });

  test('物体应该沿 Y 轴旋转', () => {
    const initialRotation = object.rotation.y;

    animateSceneRotation(object, {
      duration: 0.1,
      rotationY: Math.PI
    });

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        expect(object.rotation.y).toBeGreaterThan(initialRotation);
        resolve();
      }, 150);
    });
  });

  test('应该支持 X 轴旋转', () => {
    const animation = animateSceneRotation(object, {
      duration: 1,
      rotationX: Math.PI / 2
    });

    expect(animation).toBeDefined();
  });

  test('应该支持 Z 轴旋转', () => {
    const animation = animateSceneRotation(object, {
      duration: 1,
      rotationZ: Math.PI / 4
    });

    expect(animation).toBeDefined();
  });

  test('应该支持多轴同时旋转', () => {
    const animation = animateSceneRotation(object, {
      duration: 1,
      rotationX: Math.PI / 2,
      rotationY: Math.PI,
      rotationZ: Math.PI / 4
    });

    expect(animation).toBeDefined();
  });

  test('应该支持无限循环旋转', () => {
    const animation = animateSceneRotation(object, {
      duration: 5,
      rotationY: Math.PI * 2,
      repeat: -1
    });

    expect(animation).toBeDefined();
  });
});

describe('动画配置和组合', () => {
  let particleSystem: THREE.Points;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
  });

  test('应该支持默认动画配置', () => {
    const config: AnimationConfig = {
      duration: 2,
      ease: 'power2.inOut'
    };

    expect(config.duration).toBe(2);
    expect(config.ease).toBe('power2.inOut');
  });

  test('应该支持组合多个动画', () => {
    const timeline = createAnimationTimeline();

    const expansion = animateParticleExpansion(particleSystem, {
      duration: 1,
      scale: 2
    });

    const rotation = animateSceneRotation(particleSystem, {
      duration: 2,
      rotationY: Math.PI * 2
    });

    timeline.add(expansion, 0);
    timeline.add(rotation, 0);

    expect(timeline.getChildren().length).toBeGreaterThan(0);
  });

  test('应该支持顺序播放动画', () => {
    const timeline = createAnimationTimeline();

    const expansion = animateParticleExpansion(particleSystem, {
      duration: 0.5,
      scale: 2
    });

    const gathering = animateParticleGathering(particleSystem, {
      duration: 0.5
    });

    timeline.add(expansion);
    timeline.add(gathering);

    expect(timeline.duration()).toBeGreaterThan(0.5);
  });

  test('应该支持延迟播放', () => {
    const animation = animateParticleExpansion(particleSystem, {
      duration: 1,
      scale: 2,
      delay: 0.5
    });

    expect(animation.delay()).toBe(0.5);
  });

  test('应该支持交错动画', () => {
    const animation = animateParticleExpansion(particleSystem, {
      duration: 1,
      scale: 2,
      stagger: 0.1
    });

    expect(animation).toBeDefined();
  });
});

describe('缓动函数测试', () => {
  let object: THREE.Object3D;

  beforeEach(() => {
    object = new THREE.Object3D();
  });

  test('应该支持 linear 缓动', () => {
    const animation = animateSceneRotation(object, {
      duration: 1,
      rotationY: Math.PI,
      ease: 'none'
    });

    expect(animation).toBeDefined();
  });

  test('应该支持 power2 缓动', () => {
    const animation = animateSceneRotation(object, {
      duration: 1,
      rotationY: Math.PI,
      ease: 'power2.inOut'
    });

    expect(animation).toBeDefined();
  });

  test('应该支持 elastic 缓动', () => {
    const animation = animateSceneRotation(object, {
      duration: 1,
      rotationY: Math.PI,
      ease: 'elastic.out'
    });

    expect(animation).toBeDefined();
  });

  test('应该支持 bounce 缓动', () => {
    const animation = animateSceneRotation(object, {
      duration: 1,
      rotationY: Math.PI,
      ease: 'bounce.out'
    });

    expect(animation).toBeDefined();
  });
});
