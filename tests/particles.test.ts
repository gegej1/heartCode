import { describe, test, expect, beforeEach } from 'vitest';
import * as THREE from 'three';
import {
  createHeartPath,
  createParticleGeometry,
  createParticleMaterial,
  createParticleSystem
} from '../src/components/particles';

/**
 * TDD 红阶段：心形粒子系统测试
 * 这些测试预期会失败，因为实现代码还未编写
 */

describe('心形路径生成', () => {
  test('应该生成心形路径点数组', () => {
    const points = createHeartPath({ count: 100 });

    expect(points).toBeDefined();
    expect(Array.isArray(points)).toBe(true);
    expect(points.length).toBe(100);
  });

  test('每个点应该是 Vector3 对象', () => {
    const points = createHeartPath({ count: 10 });

    points.forEach(point => {
      expect(point).toBeInstanceOf(THREE.Vector3);
    });
  });

  test('生成的点应该形成心形分布', () => {
    const points = createHeartPath({ count: 1000 });

    // 验证点的分布特征
    // 心形应该在 Y 轴有对称性
    const centerY = points.reduce((sum, p) => sum + p.y, 0) / points.length;

    // 中心点应该接近0（心形对称中心）
    expect(Math.abs(centerY)).toBeLessThan(0.5);
  });

  test('应该支持自定义缩放比例', () => {
    const normalPoints = createHeartPath({ count: 10, scale: 1 });
    const largePoints = createHeartPath({ count: 10, scale: 2 });

    // 放大后的点距离应该更大
    const normalDistance = normalPoints[0].length();
    const largeDistance = largePoints[0].length();

    expect(largeDistance).toBeGreaterThan(normalDistance);
  });

  test('应该支持随机偏移', () => {
    const points1 = createHeartPath({ count: 10, randomOffset: 0.5 });
    const points2 = createHeartPath({ count: 10, randomOffset: 0.5 });

    // 由于随机偏移，两次生成的点应该不同
    const isDifferent = points1.some((p, i) =>
      !p.equals(points2[i])
    );

    expect(isDifferent).toBe(true);
  });
});

describe('粒子几何体创建', () => {
  let heartPoints: THREE.Vector3[];

  beforeEach(() => {
    // 为每个测试准备心形路径点
    heartPoints = createHeartPath({ count: 100 });
  });

  test('应该从路径点创建 BufferGeometry', () => {
    const geometry = createParticleGeometry(heartPoints);

    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
  });

  test('几何体应该包含正确数量的顶点', () => {
    const geometry = createParticleGeometry(heartPoints);
    const positions = geometry.attributes.position;

    expect(positions).toBeDefined();
    expect(positions.count).toBe(heartPoints.length);
  });

  test('顶点位置应该与输入点匹配', () => {
    const geometry = createParticleGeometry(heartPoints);
    const positions = geometry.attributes.position;

    // 验证第一个点
    expect(positions.getX(0)).toBeCloseTo(heartPoints[0].x, 5);
    expect(positions.getY(0)).toBeCloseTo(heartPoints[0].y, 5);
    expect(positions.getZ(0)).toBeCloseTo(heartPoints[0].z, 5);
  });

  test('应该计算 BoundingSphere', () => {
    const geometry = createParticleGeometry(heartPoints);

    geometry.computeBoundingSphere();
    expect(geometry.boundingSphere).toBeDefined();
    expect(geometry.boundingSphere!.radius).toBeGreaterThan(0);
  });

  test('应该支持颜色属性', () => {
    const geometry = createParticleGeometry(heartPoints, {
      withColors: true
    });

    expect(geometry.attributes.color).toBeDefined();
  });

  test('颜色应该可以自定义渐变', () => {
    const geometry = createParticleGeometry(heartPoints, {
      withColors: true,
      colorStart: new THREE.Color(0xff0000),
      colorEnd: new THREE.Color(0x0000ff)
    });

    const colors = geometry.attributes.color;
    expect(colors).toBeDefined();
    expect(colors.count).toBe(heartPoints.length);
  });
});

describe('粒子材质配置', () => {
  test('应该创建 PointsMaterial', () => {
    const material = createParticleMaterial();

    expect(material).toBeInstanceOf(THREE.PointsMaterial);
  });

  test('材质应该支持透明和混合模式', () => {
    const material = createParticleMaterial();

    expect(material.transparent).toBe(true);
    expect(material.blending).toBe(THREE.AdditiveBlending);
  });

  test('应该支持自定义颜色', () => {
    const customColor = new THREE.Color(0xff1744);
    const material = createParticleMaterial({ color: customColor });

    expect(material.color.equals(customColor)).toBe(true);
  });

  test('应该支持自定义粒子大小', () => {
    const material = createParticleMaterial({ size: 0.1 });

    expect(material.size).toBe(0.1);
  });

  test('应该支持大小衰减', () => {
    const material = createParticleMaterial({ sizeAttenuation: true });

    expect(material.sizeAttenuation).toBe(true);
  });

  test('应该支持纹理', () => {
    const texture = new THREE.Texture();
    const material = createParticleMaterial({ map: texture });

    expect(material.map).toBe(texture);
  });

  test('应该支持顶点颜色', () => {
    const material = createParticleMaterial({ vertexColors: true });

    expect(material.vertexColors).toBe(true);
  });
});

describe('完整粒子系统', () => {
  test('应该创建完整的粒子系统', () => {
    const particleSystem = createParticleSystem({
      count: 1000,
      scale: 1.5,
      color: new THREE.Color(0xff1744)
    });

    expect(particleSystem).toBeInstanceOf(THREE.Points);
  });

  test('粒子系统应该包含几何体和材质', () => {
    const particleSystem = createParticleSystem({ count: 100 });

    expect(particleSystem.geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(particleSystem.material).toBeInstanceOf(THREE.PointsMaterial);
  });

  test('应该可以添加到场景中', () => {
    const scene = new THREE.Scene();
    const particleSystem = createParticleSystem({ count: 100 });

    scene.add(particleSystem);

    expect(scene.children).toContain(particleSystem);
  });

  test('粒子系统应该有正确的粒子数量', () => {
    const count = 500;
    const particleSystem = createParticleSystem({ count });

    const positions = particleSystem.geometry.attributes.position;
    expect(positions.count).toBe(count);
  });

  test('应该支持动画属性', () => {
    const particleSystem = createParticleSystem({
      count: 100,
      animated: true
    });

    // 验证粒子系统可以被旋转和缩放（动画基础）
    particleSystem.rotation.y = Math.PI / 4;
    expect(particleSystem.rotation.y).toBeCloseTo(Math.PI / 4, 5);
  });
});

describe('性能和边界条件', () => {
  test('应该处理少量粒子', () => {
    const particleSystem = createParticleSystem({ count: 10 });
    expect(particleSystem.geometry.attributes.position.count).toBe(10);
  });

  test('应该处理大量粒子', () => {
    const particleSystem = createParticleSystem({ count: 10000 });
    expect(particleSystem.geometry.attributes.position.count).toBe(10000);
  });

  test('应该处理零缩放', () => {
    const points = createHeartPath({ count: 10, scale: 0 });

    // 零缩放应该生成原点附近的点
    const maxDistance = Math.max(...points.map(p => p.length()));
    expect(maxDistance).toBeLessThan(0.1);
  });

  test('粒子数量应该是正整数', () => {
    expect(() => createHeartPath({ count: -1 })).toThrow();
    expect(() => createHeartPath({ count: 0 })).toThrow();
  });
});
