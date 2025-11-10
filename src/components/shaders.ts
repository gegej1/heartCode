import * as THREE from 'three';

/**
 * Shader 配置接口
 */
export interface ShaderConfig {
  glowIntensity: number;      // 发光强度
  particleSize: number;       // 粒子大小
  colorStart: THREE.Color;    // 起始颜色
  colorEnd: THREE.Color;      // 结束颜色
  useGradient: boolean;       // 使用渐变
  enablePulse: boolean;       // 启用脉冲
  pulseSpeed: number;         // 脉冲速度
  rainbowMode: boolean;       // 彩虹模式
}

/**
 * Shader Uniforms 接口
 */
export interface GlowShaderUniforms {
  time?: number;
  glowIntensity?: number;
  particleSize?: number;
  colorStart?: THREE.Color;
  colorEnd?: THREE.Color;
  useGradient?: boolean;
  enablePulse?: boolean;
  pulseSpeed?: number;
  rainbowMode?: boolean;
}

/**
 * Vertex Shader
 * 处理粒子的位置、大小和顶点色
 */
export const vertexShader = `
// 自定义属性
attribute float size;

// Uniforms
uniform float time;
uniform float particleSize;
uniform float glowIntensity;
uniform bool enablePulse;
uniform float pulseSpeed;

// 传递给 Fragment Shader
varying vec3 vColor;
varying float vAlpha;
varying float vGlow;

void main() {
  // 使用顶点颜色（如果有的话）
  #ifdef USE_COLOR
    vColor = color;
  #else
    vColor = vec3(1.0, 0.1, 0.3);  // 默认红色
  #endif

  // 粒子大小脉动效果
  float pulse = 1.0;
  if (enablePulse) {
    pulse = 0.8 + 0.4 * sin(time * pulseSpeed);
  }

  // 计算最终粒子大小
  float finalSize = particleSize * 100.0 * pulse * glowIntensity;

  // 世界坐标转换
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

  // 粒子大小衰减（距离越远越小）
  // 确保除数为正数，避免粒子大小为负
  float distance = max(abs(mvPosition.z), 0.1);
  gl_PointSize = finalSize * (300.0 / distance);

  // 最终位置
  gl_Position = projectionMatrix * mvPosition;

  // Alpha 随距离衰减
  vAlpha = 1.0 - (length(mvPosition.xyz) / 20.0);
  vAlpha = clamp(vAlpha, 0.0, 1.0);

  // 发光强度
  vGlow = glowIntensity;
}
`;

/**
 * Fragment Shader
 * 处理粒子的颜色和发光效果
 */
export const fragmentShader = `
// 从 Vertex Shader 接收
varying vec3 vColor;
varying float vAlpha;
varying float vGlow;

// Uniforms
uniform float time;
uniform float glowIntensity;
uniform bool useGradient;
uniform bool rainbowMode;
uniform vec3 colorStart;
uniform vec3 colorEnd;

// HSV 转 RGB
vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

void main() {
  // 计算粒子中心距离
  vec2 center = gl_PointCoord - vec2(0.5);
  float dist = length(center);

  // 圆形粒子（超出半径丢弃）
  if (dist > 0.5) {
    discard;
  }

  // 发光效果：非常紧凑的圆形粒子，清晰边界
  float glow = 1.0 - smoothstep(0.0, 0.5, dist);
  glow = pow(glow, 3.0);  // 更陡峭的衰减，边界更清晰

  // 不要外发光，避免模糊
  float outerGlow = 0.0;

  // 颜色计算
  vec3 finalColor = vColor;

  // 彩虹模式
  if (rainbowMode) {
    float hue = fract(time * 0.1 + dist);
    finalColor = hsv2rgb(vec3(hue, 1.0, 1.0));
  }
  // 渐变模式
  else if (useGradient) {
    float ratio = dist * 2.0; // 从中心到边缘
    finalColor = mix(colorStart, colorEnd, ratio);
  }

  // 应用发光效果
  finalColor *= glow * vGlow;

  // 最终 Alpha - 完全不透明的粒子
  float finalAlpha = glow;

  gl_FragColor = vec4(finalColor, finalAlpha);
}
`;

/**
 * 创建发光 ShaderMaterial
 */
export function createGlowShaderMaterial(
  config?: Partial<ShaderConfig>
): THREE.ShaderMaterial {
  // 默认配置
  const defaultConfig: ShaderConfig = {
    glowIntensity: 1.5,
    particleSize: 0.08,
    colorStart: new THREE.Color(0xff1744),
    colorEnd: new THREE.Color(0xff69b4),
    useGradient: true,
    enablePulse: false,
    pulseSpeed: 2.0,
    rainbowMode: false
  };

  const finalConfig = { ...defaultConfig, ...config };

  // 创建 Uniforms
  const uniforms = {
    time: { value: 0.0 },
    glowIntensity: { value: finalConfig.glowIntensity },
    particleSize: { value: finalConfig.particleSize },
    colorStart: { value: finalConfig.colorStart },
    colorEnd: { value: finalConfig.colorEnd },
    useGradient: { value: finalConfig.useGradient },
    enablePulse: { value: finalConfig.enablePulse },
    pulseSpeed: { value: finalConfig.pulseSpeed },
    rainbowMode: { value: finalConfig.rainbowMode }
  };

  // 创建 ShaderMaterial
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,  // 改用普通混合，避免粒子过度叠加糊成一团
    vertexColors: true, // 支持顶点颜色
    defines: {
      USE_COLOR: '' // 启用顶点颜色支持
    }
  });

  return material;
}

/**
 * 更新 Shader Uniforms
 */
export function updateShaderUniforms(
  material: THREE.ShaderMaterial,
  updates: Partial<GlowShaderUniforms>
): void {
  if (!material.uniforms) return;

  // 更新每个 uniform
  Object.keys(updates).forEach((key) => {
    const value = updates[key as keyof GlowShaderUniforms];

    if (material.uniforms[key] && value !== undefined) {
      material.uniforms[key].value = value;
    }
  });
}

/**
 * 创建带自定义颜色的 ShaderMaterial
 * 用于支持粒子系统的顶点颜色
 */
export function createGlowShaderMaterialWithColors(
  config?: Partial<ShaderConfig>
): THREE.ShaderMaterial {
  // 现在 vertexShader 已经通过 #ifdef USE_COLOR 支持顶点颜色了
  // Three.js 在 vertexColors: true 时会自动定义 USE_COLOR 并提供 color 属性
  // 所以直接返回标准材质即可
  return createGlowShaderMaterial(config);
}

/**
 * 应用 Shader 到粒子系统
 */
export function applyShaderToParticleSystem(
  particleSystem: THREE.Points,
  config?: Partial<ShaderConfig>
): THREE.ShaderMaterial {
  // 检查是否有顶点颜色
  const geometry = particleSystem.geometry as THREE.BufferGeometry;
  const hasColors = geometry.attributes.color !== undefined;

  // 创建 ShaderMaterial
  const material = hasColors
    ? createGlowShaderMaterialWithColors(config)
    : createGlowShaderMaterial(config);

  // 替换材质
  particleSystem.material = material;

  return material;
}

/**
 * 创建动画循环更新函数
 */
export function createShaderAnimationUpdater(
  material: THREE.ShaderMaterial
): (deltaTime: number) => void {
  let elapsedTime = 0;

  return (deltaTime: number) => {
    elapsedTime += deltaTime;
    updateShaderUniforms(material, { time: elapsedTime });
  };
}
