import * as THREE from 'three';

/**
 * 心形路径生成选项
 */
export interface HeartPathOptions {
  count: number;          // 粒子数量
  scale?: number;         // 缩放比例
  randomOffset?: number;  // 随机偏移量
}

/**
 * 粒子几何体选项
 */
export interface ParticleGeometryOptions {
  withColors?: boolean;                   // 是否包含颜色属性
  colorStart?: THREE.Color;               // 渐变起始颜色
  colorEnd?: THREE.Color;                 // 渐变结束颜色
}

/**
 * 粒子材质选项
 */
export interface ParticleMaterialOptions {
  color?: THREE.Color;          // 颜色
  size?: number;                // 大小
  sizeAttenuation?: boolean;    // 大小衰减
  transparent?: boolean;        // 透明
  opacity?: number;             // 不透明度
  blending?: THREE.Blending;    // 混合模式
  map?: THREE.Texture | null;   // 纹理
  vertexColors?: boolean;       // 顶点颜色
}

/**
 * 完整粒子系统选项
 */
export interface ParticleSystemOptions {
  count: number;                 // 粒子数量
  scale?: number;                // 缩放比例
  randomOffset?: number;         // 随机偏移
  color?: THREE.Color;           // 颜色
  size?: number;                 // 粒子大小
  withColors?: boolean;          // 是否使用顶点颜色
  colorStart?: THREE.Color;      // 渐变起始颜色
  colorEnd?: THREE.Color;        // 渐变结束颜色
  animated?: boolean;            // 是否支持动画
}

/**
 * 生成心形路径点
 * 使用参数方程生成心形曲线
 * @param options 配置选项
 * @returns Vector3 点数组
 */
export function createHeartPath(options: HeartPathOptions): THREE.Vector3[] {
  const { count, scale = 1, randomOffset = 0 } = options;

  // 验证粒子数量
  if (count <= 0 || !Number.isInteger(count)) {
    throw new Error('粒子数量必须是正整数');
  }

  const points: THREE.Vector3[] = [];

  for (let i = 0; i < count; i++) {
    // 参数 t 从 0 到 2π
    const t = (i / count) * Math.PI * 2;

    // 使用经典心形参数方程
    // x(t) = 16 * sin³(t)
    // y(t) = 13 * cos(t) - 5 * cos(2t) - 2 * cos(3t) - cos(4t)
    const sin = Math.sin(t);
    const cos = Math.cos(t);

    let x = 16 * Math.pow(sin, 3);
    let y = 13 * cos - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);

    // 应用缩放
    x *= scale * 0.05; // 缩小到合适的尺寸
    y *= scale * 0.05;

    // 随机Z偏移（3D效果）
    let z = 0;
    if (randomOffset > 0) {
      x += (Math.random() - 0.5) * randomOffset;
      y += (Math.random() - 0.5) * randomOffset;
      z = (Math.random() - 0.5) * randomOffset;
    }

    points.push(new THREE.Vector3(x, y, z));
  }

  return points;
}

/**
 * 从路径点创建粒子几何体
 * @param points Vector3 点数组
 * @param options 配置选项
 * @returns BufferGeometry
 */
export function createParticleGeometry(
  points: THREE.Vector3[],
  options: ParticleGeometryOptions = {}
): THREE.BufferGeometry {
  const { withColors = false, colorStart, colorEnd } = options;

  const geometry = new THREE.BufferGeometry();

  // 创建位置数组
  const positions = new Float32Array(points.length * 3);
  points.forEach((point, i) => {
    positions[i * 3] = point.x;
    positions[i * 3 + 1] = point.y;
    positions[i * 3 + 2] = point.z;
  });

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  // 如果需要颜色属性
  if (withColors) {
    const colors = new Float32Array(points.length * 3);
    const start = colorStart || new THREE.Color(0xff1744); // 默认红色
    const end = colorEnd || new THREE.Color(0xff69b4);     // 默认粉色

    points.forEach((_point, i) => {
      // 根据位置创建渐变色（点的位置不影响颜色计算，仅使用索引）
      const ratio = i / (points.length - 1);
      const color = new THREE.Color().lerpColors(start, end, ratio);

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    });

    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }

  // 计算边界球
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * 创建粒子材质
 * @param options 配置选项
 * @returns PointsMaterial
 */
export function createParticleMaterial(
  options: ParticleMaterialOptions = {}
): THREE.PointsMaterial {
  const {
    color = new THREE.Color(0xff1744),
    size = 0.05,
    sizeAttenuation = true,
    transparent = true,
    opacity = 0.8,
    blending = THREE.AdditiveBlending,
    map = null,
    vertexColors = false
  } = options;

  const material = new THREE.PointsMaterial({
    color,
    size,
    sizeAttenuation,
    transparent,
    opacity,
    blending,
    map,
    vertexColors,
    depthWrite: false
  });

  return material;
}

/**
 * 创建完整的粒子系统
 * @param options 配置选项
 * @returns Points 粒子系统
 */
export function createParticleSystem(
  options: ParticleSystemOptions
): THREE.Points {
  const {
    count,
    scale = 1,
    randomOffset = 0.1,
    color,
    size = 0.05,
    withColors = false,
    colorStart,
    colorEnd
  } = options;

  // 1. 生成心形路径
  const points = createHeartPath({ count, scale, randomOffset });

  // 2. 创建几何体
  const geometry = createParticleGeometry(points, {
    withColors,
    colorStart,
    colorEnd
  });

  // 3. 创建材质
  const material = createParticleMaterial({
    color,
    size,
    vertexColors: withColors
  });

  // 4. 创建粒子系统
  const particleSystem = new THREE.Points(geometry, material);

  return particleSystem;
}
