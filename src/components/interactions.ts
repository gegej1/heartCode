import * as THREE from 'three';
import gsap from 'gsap';

/**
 * 粒子扩展数据
 */
export interface ParticleDataItem {
  originalPosition: THREE.Vector3;  // 原始位置
  currentPosition: THREE.Vector3;   // 当前位置
  velocity: THREE.Vector3;          // 速度
  force: THREE.Vector3;             // 受力
  mass: number;                     // 质量
}

/**
 * 交互配置
 */
export interface InteractionConfig {
  enabled: boolean;           // 是否启用
  hoverRadius: number;        // 悬停影响半径
  scatterForce: number;       // 飞散力度
  explosionForce: number;     // 爆炸力度
  dragForce: number;          // 拖拽力度
  returnSpeed: number;        // 回归速度
  damping: number;            // 阻尼系数
}

/**
 * 爆炸回调选项
 */
export interface ExplosionCallbacks {
  onExplode?: () => void;
  onRegather?: () => void;
}

/**
 * 粒子数据管理
 */
export class ParticleData {
  /**
   * 从粒子系统提取数据
   */
  static fromParticleSystem(particleSystem: THREE.Points): ParticleDataItem[] {
    const geometry = particleSystem.geometry as THREE.BufferGeometry;
    const positions = geometry.attributes.position.array as Float32Array;
    const particleCount = positions.length / 3;

    const data: ParticleDataItem[] = [];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      data.push({
        originalPosition: new THREE.Vector3(
          positions[i3],
          positions[i3 + 1],
          positions[i3 + 2]
        ),
        currentPosition: new THREE.Vector3(
          positions[i3],
          positions[i3 + 1],
          positions[i3 + 2]
        ),
        velocity: new THREE.Vector3(0, 0, 0),
        force: new THREE.Vector3(0, 0, 0),
        mass: 1.0
      });
    }

    return data;
  }
}

/**
 * 鼠标交互类
 */
export class MouseInteraction {
  private particleSystem: THREE.Points;
  private camera: THREE.Camera;
  private raycaster: THREE.Raycaster;
  private config: InteractionConfig;
  private particleData: ParticleDataItem[];
  private exploding: boolean = false;
  private plane: THREE.Plane;
  private planeNormal: THREE.Vector3;

  constructor(particleSystem: THREE.Points, camera: THREE.Camera, config?: Partial<InteractionConfig>) {
    this.particleSystem = particleSystem;
    this.camera = camera;
    this.raycaster = new THREE.Raycaster();
    this.raycaster.params.Points = { threshold: 0.1 };

    // 默认配置
    this.config = {
      enabled: true,
      hoverRadius: 1.5,
      scatterForce: 3.0,
      explosionForce: 10.0,
      dragForce: 2.0,
      returnSpeed: 2.0,
      damping: 0.95,
      ...config
    };

    // 提取粒子数据
    this.particleData = ParticleData.fromParticleSystem(particleSystem);

    // 创建交互平面（用于 raycasting）
    this.planeNormal = new THREE.Vector3(0, 0, 1);
    this.plane = new THREE.Plane(this.planeNormal, 0);
  }

  /**
   * 获取配置
   */
  getConfig(): InteractionConfig {
    return { ...this.config };
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig: Partial<InteractionConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * 是否启用
   */
  isEnabled(): boolean {
    return this.config.enabled;
  }

  /**
   * 设置启用状态
   */
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
  }

  /**
   * 标准化鼠标位置
   */
  normalizeMousePosition(
    mouseX: number,
    mouseY: number,
    containerWidth: number,
    containerHeight: number
  ): THREE.Vector2 {
    return new THREE.Vector2(
      (mouseX / containerWidth) * 2 - 1,
      -(mouseY / containerHeight) * 2 + 1
    );
  }

  /**
   * 获取鼠标与场景的交点
   */
  getIntersectionPoint(mousePos: THREE.Vector2): THREE.Vector3 | null {
    this.raycaster.setFromCamera(mousePos, this.camera);

    const target = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(this.plane, target);

    return target;
  }

  /**
   * 获取影响半径内的粒子
   */
  getAffectedParticles(center: THREE.Vector3, radius: number): number[] {
    const affected: number[] = [];

    for (let i = 0; i < this.particleData.length; i++) {
      const distance = this.particleData[i].currentPosition.distanceTo(center);
      if (distance < radius) {
        affected.push(i);
      }
    }

    return affected;
  }

  /**
   * 鼠标移动处理
   */
  onMouseMove(mousePos: THREE.Vector2): void {
    if (!this.config.enabled || this.exploding) return;

    const intersect = this.getIntersectionPoint(mousePos);
    if (!intersect) return;

    const affected = this.getAffectedParticles(intersect, this.config.hoverRadius);

    if (affected.length === 0) {
      // 没有受影响的粒子，逐渐恢复
      this.applyReturnForce();
      this.updateParticlePositions();
      return;
    }

    // 对受影响的粒子施加排斥力
    for (const index of affected) {
      const particle = this.particleData[index];
      const direction = particle.currentPosition.clone().sub(intersect);
      const distance = direction.length();

      if (distance > 0.001) {
        // 计算排斥力（距离越近力越大）
        const forceMagnitude = this.config.scatterForce * (1 - distance / this.config.hoverRadius);
        direction.normalize().multiplyScalar(forceMagnitude);

        particle.force.add(direction);
      }
    }

    // 对未受影响的粒子施加回归力
    for (let i = 0; i < this.particleData.length; i++) {
      if (!affected.includes(i)) {
        const particle = this.particleData[i];
        const returnDirection = particle.originalPosition.clone().sub(particle.currentPosition);
        returnDirection.multiplyScalar(this.config.returnSpeed * 0.1);
        particle.force.add(returnDirection);
      }
    }

    this.updateParticlePositions();
  }

  /**
   * 点击爆炸处理
   */
  onClick(mousePos: THREE.Vector2, callbacks?: ExplosionCallbacks): void {
    if (!this.config.enabled) return;

    const intersect = this.getIntersectionPoint(mousePos);
    if (!intersect) return;

    this.exploding = true;

    if (callbacks?.onExplode) {
      callbacks.onExplode();
    }

    // 计算所有粒子从爆炸点向外的方向
    for (let i = 0; i < this.particleData.length; i++) {
      const particle = this.particleData[i];
      const direction = particle.currentPosition.clone().sub(intersect);
      const distance = direction.length();

      if (distance < 0.001) {
        // 粒子在爆炸点，随机方向
        direction.set(
          Math.random() - 0.5,
          Math.random() - 0.5,
          Math.random() - 0.5
        );
      }

      // 爆炸力随距离衰减
      const forceMagnitude = this.config.explosionForce * (1 + Math.random() * 0.5);
      direction.normalize().multiplyScalar(forceMagnitude);

      particle.velocity.add(direction);
    }

    // 持续更新爆炸效果（使用 setTimeout 确保测试环境兼容）
    const explosionDuration = 1.0; // 1秒爆炸
    let elapsed = 0;

    const updateExplosion = () => {
      elapsed += 0.016; // 假设 60fps

      if (elapsed < explosionDuration) {
        this.applyReturnForce();
        this.updateParticlePositions();

        // 使用 setTimeout 代替 requestAnimationFrame 确保测试环境兼容
        if (typeof requestAnimationFrame !== 'undefined') {
          requestAnimationFrame(updateExplosion);
        } else {
          setTimeout(updateExplosion, 16);
        }
      } else {
        // 爆炸结束，重组
        this.regather(callbacks?.onRegather);
      }
    };

    updateExplosion();
  }

  /**
   * 重新聚拢
   */
  private regather(callback?: () => void): void {
    const geometry = this.particleSystem.geometry as THREE.BufferGeometry;
    const positions = geometry.attributes.position.array as Float32Array;

    // 使用 GSAP 平滑过渡回原位
    const targetPositions: number[] = [];

    for (let i = 0; i < this.particleData.length; i++) {
      const particle = this.particleData[i];
      targetPositions.push(
        particle.originalPosition.x,
        particle.originalPosition.y,
        particle.originalPosition.z
      );
    }

    gsap.to(positions, {
      duration: 1.5,
      ease: 'power2.inOut',
      endArray: targetPositions,
      onUpdate: () => {
        geometry.attributes.position.needsUpdate = true;

        // 同步更新 particleData
        for (let i = 0; i < this.particleData.length; i++) {
          const i3 = i * 3;
          this.particleData[i].currentPosition.set(
            positions[i3],
            positions[i3 + 1],
            positions[i3 + 2]
          );
        }
      },
      onComplete: () => {
        this.exploding = false;
        this.resetVelocities();

        if (callback) {
          callback();
        }
      }
    });
  }

  /**
   * 是否正在爆炸
   */
  isExploding(): boolean {
    return this.exploding;
  }

  /**
   * 施加回归力
   */
  private applyReturnForce(): void {
    for (const particle of this.particleData) {
      const returnDirection = particle.originalPosition.clone().sub(particle.currentPosition);
      const distance = returnDirection.length();

      if (distance > 0.001) {
        returnDirection.multiplyScalar(this.config.returnSpeed * 0.05);
        particle.force.add(returnDirection);
      }
    }
  }

  /**
   * 更新粒子位置
   */
  private updateParticlePositions(): void {
    const geometry = this.particleSystem.geometry as THREE.BufferGeometry;
    const positions = geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < this.particleData.length; i++) {
      const particle = this.particleData[i];
      const i3 = i * 3;

      // 应用力到速度
      particle.velocity.add(particle.force.clone().divideScalar(particle.mass));

      // 应用阻尼
      particle.velocity.multiplyScalar(this.config.damping);

      // 更新位置
      particle.currentPosition.add(particle.velocity.clone().multiplyScalar(0.016)); // 假设 60fps

      // 更新 BufferGeometry
      positions[i3] = particle.currentPosition.x;
      positions[i3 + 1] = particle.currentPosition.y;
      positions[i3 + 2] = particle.currentPosition.z;

      // 清空力
      particle.force.set(0, 0, 0);
    }

    geometry.attributes.position.needsUpdate = true;
  }

  /**
   * 重置速度
   */
  private resetVelocities(): void {
    for (const particle of this.particleData) {
      particle.velocity.set(0, 0, 0);
      particle.force.set(0, 0, 0);
    }
  }

  /**
   * 重置所有粒子到原始位置
   */
  reset(): void {
    const geometry = this.particleSystem.geometry as THREE.BufferGeometry;
    const positions = geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < this.particleData.length; i++) {
      const particle = this.particleData[i];
      const i3 = i * 3;

      particle.currentPosition.copy(particle.originalPosition);
      particle.velocity.set(0, 0, 0);
      particle.force.set(0, 0, 0);

      positions[i3] = particle.originalPosition.x;
      positions[i3 + 1] = particle.originalPosition.y;
      positions[i3 + 2] = particle.originalPosition.z;
    }

    geometry.attributes.position.needsUpdate = true;
    this.exploding = false;
  }
}

/**
 * 交互管理器
 */
export class InteractionManager {
  private interaction: MouseInteraction;
  private canvas: HTMLCanvasElement;
  private enabled: boolean = false;

  private boundMouseMove: (event: MouseEvent) => void;
  private boundClick: (event: MouseEvent) => void;

  constructor(
    particleSystem: THREE.Points,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
    config?: Partial<InteractionConfig>
  ) {
    this.interaction = new MouseInteraction(particleSystem, camera, config);
    this.canvas = canvas;

    // 绑定事件处理函数
    this.boundMouseMove = this.handleMouseMove.bind(this);
    this.boundClick = this.handleClick.bind(this);
  }

  /**
   * 启用交互
   */
  enable(): void {
    if (this.enabled) return;

    this.canvas.addEventListener('mousemove', this.boundMouseMove);
    this.canvas.addEventListener('click', this.boundClick);

    this.enabled = true;
  }

  /**
   * 禁用交互
   */
  disable(): void {
    if (!this.enabled) return;

    this.canvas.removeEventListener('mousemove', this.boundMouseMove);
    this.canvas.removeEventListener('click', this.boundClick);

    this.enabled = false;
  }

  /**
   * 是否启用
   */
  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * 处理鼠标移动
   */
  private handleMouseMove(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const mousePos = this.interaction.normalizeMousePosition(
      x,
      y,
      this.canvas.width,
      this.canvas.height
    );

    this.interaction.onMouseMove(mousePos);
  }

  /**
   * 处理点击
   */
  private handleClick(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const mousePos = this.interaction.normalizeMousePosition(
      x,
      y,
      this.canvas.width,
      this.canvas.height
    );

    this.interaction.onClick(mousePos);
  }

  /**
   * 每帧更新
   */
  update(_deltaTime: number): void {
    // 预留用于物理更新（当前交互系统使用事件驱动，不需要每帧更新）
  }

  /**
   * 获取交互实例
   */
  getInteraction(): MouseInteraction {
    return this.interaction;
  }

  /**
   * 清理资源
   */
  dispose(): void {
    this.disable();
  }
}
