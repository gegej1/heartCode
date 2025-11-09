import gsap from 'gsap';
import * as THREE from 'three';

/**
 * 动画基础配置
 */
export interface AnimationConfig {
  duration: number;           // 持续时间（秒）
  ease?: string;              // 缓动函数
  delay?: number;             // 延迟时间（秒）
  repeat?: number;            // 重复次数（-1 为无限循环）
  yoyo?: boolean;             // 是否往复循环
  onComplete?: () => void;    // 完成回调
  onStart?: () => void;       // 开始回调
  onUpdate?: () => void;      // 更新回调
}

/**
 * Timeline 配置
 */
export interface TimelineConfig {
  repeat?: number;            // 重复次数
  yoyo?: boolean;             // 往复循环
  timeScale?: number;         // 时间缩放（速度）
  paused?: boolean;           // 是否暂停
}

/**
 * 粒子扩散配置
 */
export interface ExpansionConfig extends AnimationConfig {
  scale: number;              // 目标缩放比例
  stagger?: number;           // 交错延迟
}

/**
 * 粒子聚拢配置
 */
export interface GatheringConfig extends AnimationConfig {
  targetScale?: number;       // 目标缩放比例（默认 1）
}

/**
 * 旋转动画配置
 */
export interface RotationConfig extends AnimationConfig {
  rotationX?: number;         // X轴旋转角度
  rotationY?: number;         // Y轴旋转角度
  rotationZ?: number;         // Z轴旋转角度
}

/**
 * 创建 GSAP Timeline
 * @param config Timeline 配置
 * @returns GSAP Timeline 实例
 */
export function createAnimationTimeline(
  config: TimelineConfig = {}
): gsap.core.Timeline {
  const {
    repeat = 0,
    yoyo = false,
    timeScale = 1,
    paused = false
  } = config;

  const timeline = gsap.timeline({
    repeat,
    yoyo,
    paused
  });

  timeline.timeScale(timeScale);

  return timeline;
}

/**
 * 粒子扩散动画
 * @param particleSystem Three.js Points 对象
 * @param config 扩散配置
 * @returns GSAP Tween 实例
 */
export function animateParticleExpansion(
  particleSystem: THREE.Points,
  config: ExpansionConfig
): gsap.core.Tween {
  const {
    duration,
    scale,
    ease = 'power2.out',
    delay = 0,
    repeat = 0,
    yoyo = false,
    stagger = 0,
    onComplete,
    onStart,
    onUpdate
  } = config;

  // 使用 GSAP 动画缩放
  const tween = gsap.to(particleSystem.scale, {
    x: scale,
    y: scale,
    z: scale,
    duration,
    ease,
    delay,
    repeat,
    yoyo,
    stagger,
    onComplete,
    onStart,
    onUpdate
  });

  return tween;
}

/**
 * 粒子聚拢动画
 * @param particleSystem Three.js Points 对象
 * @param config 聚拢配置
 * @returns GSAP Tween 实例
 */
export function animateParticleGathering(
  particleSystem: THREE.Points,
  config: GatheringConfig
): gsap.core.Tween {
  const {
    duration,
    targetScale = 1,
    ease = 'power2.inOut',
    delay = 0,
    repeat = 0,
    yoyo = false,
    onComplete,
    onStart,
    onUpdate
  } = config;

  const tween = gsap.to(particleSystem.scale, {
    x: targetScale,
    y: targetScale,
    z: targetScale,
    duration,
    ease,
    delay,
    repeat,
    yoyo,
    onComplete,
    onStart,
    onUpdate
  });

  return tween;
}

/**
 * 场景旋转动画
 * @param object Three.js Object3D
 * @param config 旋转配置
 * @returns GSAP Tween 实例
 */
export function animateSceneRotation(
  object: THREE.Object3D,
  config: RotationConfig
): gsap.core.Tween {
  const {
    duration,
    rotationX,
    rotationY,
    rotationZ,
    ease = 'none',
    delay = 0,
    repeat = 0,
    yoyo = false,
    onComplete,
    onStart,
    onUpdate
  } = config;

  const rotationTarget: any = {};

  if (rotationX !== undefined) {
    rotationTarget.x = rotationX;
  }

  if (rotationY !== undefined) {
    rotationTarget.y = rotationY;
  }

  if (rotationZ !== undefined) {
    rotationTarget.z = rotationZ;
  }

  const tween = gsap.to(object.rotation, {
    ...rotationTarget,
    duration,
    ease,
    delay,
    repeat,
    yoyo,
    onComplete,
    onStart,
    onUpdate
  });

  return tween;
}

/**
 * 创建心跳动画
 * @param particleSystem Three.js Points 对象
 * @param config 动画配置
 * @returns GSAP Timeline 实例
 */
export function createHeartbeatAnimation(
  particleSystem: THREE.Points,
  config: Partial<AnimationConfig> = {}
): gsap.core.Timeline {
  const {
    duration = 1.5,
    ease = 'power1.inOut',
    repeat = -1
  } = config;

  const timeline = gsap.timeline({ repeat });

  // 心跳节奏：快速放大 -> 快速缩小 -> 暂停
  timeline
    .to(particleSystem.scale, {
      x: 1.2,
      y: 1.2,
      z: 1.2,
      duration: duration * 0.15,
      ease
    })
    .to(particleSystem.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: duration * 0.15,
      ease
    })
    .to(particleSystem.scale, {
      x: 1.15,
      y: 1.15,
      z: 1.15,
      duration: duration * 0.1,
      ease
    })
    .to(particleSystem.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: duration * 0.1,
      ease
    })
    .to(particleSystem.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: duration * 0.5
    });

  return timeline;
}

/**
 * 创建呼吸动画
 * @param particleSystem Three.js Points 对象
 * @param config 动画配置
 * @returns GSAP Timeline 实例
 */
export function createBreathingAnimation(
  particleSystem: THREE.Points,
  config: Partial<AnimationConfig> = {}
): gsap.core.Timeline {
  const {
    duration = 4,
    ease = 'sine.inOut',
    repeat = -1
  } = config;

  const timeline = gsap.timeline({ repeat, yoyo: true });

  timeline.to(particleSystem.scale, {
    x: 1.3,
    y: 1.3,
    z: 1.3,
    duration,
    ease
  });

  return timeline;
}

/**
 * 创建连续旋转动画
 * @param object Three.js Object3D
 * @param config 旋转配置
 * @returns GSAP Tween 实例
 */
export function createContinuousRotation(
  object: THREE.Object3D,
  config: Partial<RotationConfig> = {}
): gsap.core.Tween {
  const {
    duration = 20,
    rotationY = Math.PI * 2,
    ease = 'none',
    repeat = -1
  } = config;

  return gsap.to(object.rotation, {
    y: rotationY,
    duration,
    ease,
    repeat,
    modifiers: {
      // 使用 modifiers 确保旋转值不会累积过大
      y: gsap.utils.unitize(gsap.utils.wrap(0, Math.PI * 2))
    }
  });
}
