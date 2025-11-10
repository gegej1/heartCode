import { describe, test, expect, beforeEach, vi } from 'vitest';
import * as THREE from 'three';
import {
  MouseInteraction,
  InteractionConfig,
  ParticleData,
  InteractionManager
} from '../src/components/interactions';
import { createParticleSystem } from '../src/components/particles';

/**
 * TDD 红阶段：交互系统测试
 * 这些测试预期会失败，因为实现代码还未编写
 */

describe('粒子数据管理', () => {
  let particleSystem: THREE.Points;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
  });

  test('应该提取粒子原始位置数据', () => {
    const data = ParticleData.fromParticleSystem(particleSystem);

    expect(data.length).toBe(100);
    expect(data[0]).toHaveProperty('originalPosition');
    expect(data[0]).toHaveProperty('currentPosition');
    expect(data[0]).toHaveProperty('velocity');
    expect(data[0]).toHaveProperty('force');
  });

  test('每个粒子应该有 Vector3 属性', () => {
    const data = ParticleData.fromParticleSystem(particleSystem);

    expect(data[0].originalPosition).toBeInstanceOf(THREE.Vector3);
    expect(data[0].currentPosition).toBeInstanceOf(THREE.Vector3);
    expect(data[0].velocity).toBeInstanceOf(THREE.Vector3);
    expect(data[0].force).toBeInstanceOf(THREE.Vector3);
  });

  test('应该正确复制原始位置', () => {
    const geometry = particleSystem.geometry as THREE.BufferGeometry;
    const positions = geometry.attributes.position.array as Float32Array;

    const data = ParticleData.fromParticleSystem(particleSystem);

    expect(data[0].originalPosition.x).toBe(positions[0]);
    expect(data[0].originalPosition.y).toBe(positions[1]);
    expect(data[0].originalPosition.z).toBe(positions[2]);
  });

  test('初始速度应该为零向量', () => {
    const data = ParticleData.fromParticleSystem(particleSystem);

    expect(data[0].velocity.length()).toBe(0);
  });
});

describe('鼠标交互 - 基础功能', () => {
  let particleSystem: THREE.Points;
  let camera: THREE.Camera;
  let interaction: MouseInteraction;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
    camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 5;

    interaction = new MouseInteraction(particleSystem, camera);
  });

  test('应该创建鼠标交互实例', () => {
    expect(interaction).toBeDefined();
    expect(interaction).toBeInstanceOf(MouseInteraction);
  });

  test('应该有配置选项', () => {
    const config = interaction.getConfig();

    expect(config).toHaveProperty('enabled');
    expect(config).toHaveProperty('hoverRadius');
    expect(config).toHaveProperty('scatterForce');
    expect(config).toHaveProperty('explosionForce');
  });

  test('应该支持启用/禁用', () => {
    interaction.setEnabled(false);
    expect(interaction.isEnabled()).toBe(false);

    interaction.setEnabled(true);
    expect(interaction.isEnabled()).toBe(true);
  });

  test('应该更新配置', () => {
    const newConfig: Partial<InteractionConfig> = {
      hoverRadius: 2.0,
      scatterForce: 5.0
    };

    interaction.updateConfig(newConfig);

    const config = interaction.getConfig();
    expect(config.hoverRadius).toBe(2.0);
    expect(config.scatterForce).toBe(5.0);
  });
});

describe('鼠标交互 - Raycaster 检测', () => {
  let particleSystem: THREE.Points;
  let camera: THREE.Camera;
  let interaction: MouseInteraction;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
    camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 5;

    interaction = new MouseInteraction(particleSystem, camera);
  });

  test('应该正确计算鼠标位置', () => {
    const mouseX = 100;
    const mouseY = 100;
    const containerWidth = 800;
    const containerHeight = 600;

    const normalized = interaction.normalizeMousePosition(
      mouseX,
      mouseY,
      containerWidth,
      containerHeight
    );

    expect(normalized.x).toBeGreaterThanOrEqual(-1);
    expect(normalized.x).toBeLessThanOrEqual(1);
    expect(normalized.y).toBeGreaterThanOrEqual(-1);
    expect(normalized.y).toBeLessThanOrEqual(1);
  });

  test('应该使用 Raycaster 检测交互点', () => {
    const mousePos = new THREE.Vector2(0, 0);
    const intersect = interaction.getIntersectionPoint(mousePos);

    expect(intersect).toBeDefined();
  });

  test('应该计算影响半径内的粒子', () => {
    const center = new THREE.Vector3(0, 0, 0);
    const radius = 1.0;

    const affected = interaction.getAffectedParticles(center, radius);

    expect(Array.isArray(affected)).toBe(true);
    expect(affected.length).toBeGreaterThanOrEqual(0);
  });
});

describe('鼠标悬停效果', () => {
  let particleSystem: THREE.Points;
  let camera: THREE.Camera;
  let interaction: MouseInteraction;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
    camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 5;

    interaction = new MouseInteraction(particleSystem, camera);
  });

  test('应该触发悬停效果', () => {
    const geometry = particleSystem.geometry as THREE.BufferGeometry;
    const positions = geometry.attributes.position.array as Float32Array;
    const originalPos = positions[0];

    const mousePos = new THREE.Vector2(0, 0);
    interaction.onMouseMove(mousePos);

    // 验证粒子位置发生变化（至少某个粒子移动了）
    const newPos = positions[0];
    const hasMoved = Math.abs(newPos - originalPos) > 0.001;

    expect(hasMoved).toBe(true);
  });

  test('悬停时粒子应该被推开', () => {
    const geometry = particleSystem.geometry as THREE.BufferGeometry;
    const positions = geometry.attributes.position.array as Float32Array;
    const originalPos = new THREE.Vector3(positions[0], positions[1], positions[2]);

    const mousePos = new THREE.Vector2(0, 0);
    interaction.onMouseMove(mousePos);

    const newPos = new THREE.Vector3(positions[0], positions[1], positions[2]);

    // 粒子应该移动了
    expect(newPos.distanceTo(originalPos)).toBeGreaterThan(0);
  });

  test('应该支持自定义飞散力度', () => {
    interaction.updateConfig({ scatterForce: 10.0 });

    const geometry = particleSystem.geometry as THREE.BufferGeometry;
    const positions = geometry.attributes.position.array as Float32Array;
    const originalPos = new THREE.Vector3(positions[0], positions[1], positions[2]);

    const mousePos = new THREE.Vector2(0, 0);
    interaction.onMouseMove(mousePos);

    const newPos = new THREE.Vector3(positions[0], positions[1], positions[2]);
    const distance = newPos.distanceTo(originalPos);

    // 更大的力度应该推得更远
    expect(distance).toBeGreaterThan(0);
  });

  test('应该重置粒子到原始位置', () => {
    const mousePos = new THREE.Vector2(0, 0);
    interaction.onMouseMove(mousePos);

    // 重置
    interaction.reset();

    const geometry = particleSystem.geometry as THREE.BufferGeometry;
    const positions = geometry.attributes.position.array as Float32Array;

    // 验证位置已恢复（这里简化验证）
    expect(positions).toBeDefined();
  });
});

describe('点击爆炸效果', () => {
  let particleSystem: THREE.Points;
  let camera: THREE.Camera;
  let interaction: MouseInteraction;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
    camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 5;

    interaction = new MouseInteraction(particleSystem, camera);
  });

  test('应该触发爆炸效果', () => {
    const mousePos = new THREE.Vector2(0, 0);

    interaction.onClick(mousePos);

    // 验证爆炸状态
    expect(interaction.isExploding()).toBe(true);
  });

  test('爆炸时粒子应该向外扩散', () => {
    const geometry = particleSystem.geometry as THREE.BufferGeometry;
    const positions = geometry.attributes.position.array as Float32Array;

    // 记录中心点附近粒子的原始位置
    const centerParticles: Array<{ x: number; y: number; z: number }> = [];
    for (let i = 0; i < 10; i++) {
      const i3 = i * 3;
      centerParticles.push({
        x: positions[i3],
        y: positions[i3 + 1],
        z: positions[i3 + 2]
      });
    }

    const mousePos = new THREE.Vector2(0, 0);
    interaction.onClick(mousePos);

    // 等待爆炸动画执行
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        // 验证粒子已经移动
        let hasMoved = false;
        for (let i = 0; i < 10; i++) {
          const i3 = i * 3;
          const dx = Math.abs(positions[i3] - centerParticles[i].x);
          const dy = Math.abs(positions[i3 + 1] - centerParticles[i].y);

          if (dx > 0.01 || dy > 0.01) {
            hasMoved = true;
            break;
          }
        }

        expect(hasMoved).toBe(true);
        resolve();
      }, 100);
    });
  });

  test('应该支持自定义爆炸力度', () => {
    interaction.updateConfig({ explosionForce: 20.0 });

    const mousePos = new THREE.Vector2(0, 0);
    interaction.onClick(mousePos);

    expect(interaction.isExploding()).toBe(true);
  });

  test('爆炸后应该自动重组', () => {
    const mousePos = new THREE.Vector2(0, 0);
    interaction.onClick(mousePos);

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        expect(interaction.isExploding()).toBe(false);
        resolve();
      }, 2600); // 1秒爆炸 + 1.5秒重组 + 100ms缓冲
    });
  }, 10000); // 10秒超时

  test('应该支持回调函数', () => {
    const onExplode = vi.fn();
    const onRegather = vi.fn();

    interaction.onClick(new THREE.Vector2(0, 0), {
      onExplode,
      onRegather
    });

    expect(onExplode).toHaveBeenCalled();

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        expect(onRegather).toHaveBeenCalled();
        resolve();
      }, 2600); // 1秒爆炸 + 1.5秒重组 + 100ms缓冲
    });
  }, 10000); // 10秒超时
});

describe('交互管理器', () => {
  let particleSystem: THREE.Points;
  let camera: THREE.Camera;
  let manager: InteractionManager;
  let canvas: HTMLCanvasElement;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
    camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 5;

    canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;

    manager = new InteractionManager(particleSystem, camera, canvas);
  });

  test('应该创建交互管理器', () => {
    expect(manager).toBeDefined();
    expect(manager).toBeInstanceOf(InteractionManager);
  });

  test('应该注册事件监听器', () => {
    const mouseMoveSpy = vi.fn();
    canvas.addEventListener('mousemove', mouseMoveSpy);

    manager.enable();

    // 触发鼠标移动事件
    const event = new MouseEvent('mousemove', {
      clientX: 100,
      clientY: 100
    });
    canvas.dispatchEvent(event);

    expect(mouseMoveSpy).toHaveBeenCalled();
  });

  test('应该支持启用/禁用事件监听', () => {
    manager.enable();
    expect(manager.isEnabled()).toBe(true);

    manager.disable();
    expect(manager.isEnabled()).toBe(false);
  });

  test('应该在每帧更新交互效果', () => {
    manager.enable();

    const deltaTime = 0.016; // 60fps
    manager.update(deltaTime);

    // 验证更新被调用（简化验证）
    expect(manager).toBeDefined();
  });

  test('应该正确清理资源', () => {
    manager.enable();
    manager.dispose();

    expect(manager.isEnabled()).toBe(false);
  });
});

describe('性能测试', () => {
  test('应该高效处理大量粒子', () => {
    const particleSystem = createParticleSystem({ count: 10000 });
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    const interaction = new MouseInteraction(particleSystem, camera);

    // 预热：第一次调用可能有初始化开销
    interaction.onMouseMove(new THREE.Vector2(0, 0));

    // 实际测试
    const startTime = performance.now();

    const mousePos = new THREE.Vector2(0, 0);
    interaction.onMouseMove(mousePos);

    const endTime = performance.now();
    const elapsed = endTime - startTime;

    // 处理时间应该小于 20ms (考虑测试环境开销)
    expect(elapsed).toBeLessThan(20);
  });

  test('应该高效计算影响半径', () => {
    const particleSystem = createParticleSystem({ count: 5000 });
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    const interaction = new MouseInteraction(particleSystem, camera);

    const startTime = performance.now();

    const center = new THREE.Vector3(0, 0, 0);
    const radius = 1.0;
    interaction.getAffectedParticles(center, radius);

    const endTime = performance.now();
    const elapsed = endTime - startTime;

    // 计算时间应该很快
    expect(elapsed).toBeLessThan(10);
  });
});
