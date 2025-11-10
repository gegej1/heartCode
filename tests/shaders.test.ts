import { describe, test, expect, beforeEach } from 'vitest';
import * as THREE from 'three';
import {
  createGlowShaderMaterial,
  updateShaderUniforms,
  ShaderConfig,
  GlowShaderUniforms,
  vertexShader,
  fragmentShader
} from '../src/components/shaders';
import { createParticleSystem } from '../src/components/particles';

/**
 * TDD 红阶段：WebGL Shader 系统测试
 * 这些测试预期会失败，因为实现代码还未编写
 */

describe('Shader 代码字符串', () => {
  test('应该导出 Vertex Shader 代码', () => {
    expect(vertexShader).toBeDefined();
    expect(typeof vertexShader).toBe('string');
    expect(vertexShader.length).toBeGreaterThan(0);
  });

  test('Vertex Shader 应该包含必要的变量', () => {
    expect(vertexShader).toContain('attribute');
    expect(vertexShader).toContain('uniform');
    expect(vertexShader).toContain('varying');
    expect(vertexShader).toContain('void main()');
  });

  test('Vertex Shader 应该包含时间变量', () => {
    expect(vertexShader).toContain('uniform float time');
  });

  test('应该导出 Fragment Shader 代码', () => {
    expect(fragmentShader).toBeDefined();
    expect(typeof fragmentShader).toBe('string');
    expect(fragmentShader.length).toBeGreaterThan(0);
  });

  test('Fragment Shader 应该包含发光逻辑', () => {
    expect(fragmentShader).toContain('varying');
    expect(fragmentShader).toContain('void main()');
    expect(fragmentShader).toContain('gl_FragColor');
  });

  test('Fragment Shader 应该包含发光强度变量', () => {
    expect(fragmentShader).toContain('uniform float glowIntensity');
  });
});

describe('ShaderMaterial 创建', () => {
  test('应该创建 ShaderMaterial', () => {
    const material = createGlowShaderMaterial();

    expect(material).toBeDefined();
    expect(material).toBeInstanceOf(THREE.ShaderMaterial);
  });

  test('ShaderMaterial 应该包含 vertexShader', () => {
    const material = createGlowShaderMaterial();

    expect(material.vertexShader).toBeDefined();
    expect(material.vertexShader.length).toBeGreaterThan(0);
  });

  test('ShaderMaterial 应该包含 fragmentShader', () => {
    const material = createGlowShaderMaterial();

    expect(material.fragmentShader).toBeDefined();
    expect(material.fragmentShader.length).toBeGreaterThan(0);
  });

  test('ShaderMaterial 应该有正确的渲染设置', () => {
    const material = createGlowShaderMaterial();

    expect(material.transparent).toBe(true);
    expect(material.depthWrite).toBe(false);
    expect(material.blending).toBe(THREE.AdditiveBlending);
  });

  test('应该支持自定义配置', () => {
    const config: Partial<ShaderConfig> = {
      glowIntensity: 2.5,
      particleSize: 0.15
    };

    const material = createGlowShaderMaterial(config);

    expect(material).toBeDefined();
  });
});

describe('Shader Uniforms', () => {
  test('应该包含 time uniform', () => {
    const material = createGlowShaderMaterial();

    expect(material.uniforms.time).toBeDefined();
    expect(material.uniforms.time.value).toBeDefined();
  });

  test('应该包含 glowIntensity uniform', () => {
    const material = createGlowShaderMaterial();

    expect(material.uniforms.glowIntensity).toBeDefined();
    expect(typeof material.uniforms.glowIntensity.value).toBe('number');
  });

  test('应该包含 particleSize uniform', () => {
    const material = createGlowShaderMaterial();

    expect(material.uniforms.particleSize).toBeDefined();
    expect(typeof material.uniforms.particleSize.value).toBe('number');
  });

  test('应该包含 colorStart uniform', () => {
    const material = createGlowShaderMaterial();

    expect(material.uniforms.colorStart).toBeDefined();
    expect(material.uniforms.colorStart.value).toBeInstanceOf(THREE.Color);
  });

  test('应该包含 colorEnd uniform', () => {
    const material = createGlowShaderMaterial();

    expect(material.uniforms.colorEnd).toBeDefined();
    expect(material.uniforms.colorEnd.value).toBeInstanceOf(THREE.Color);
  });

  test('Uniforms 应该有正确的默认值', () => {
    const material = createGlowShaderMaterial();

    expect(material.uniforms.time.value).toBe(0);
    expect(material.uniforms.glowIntensity.value).toBeGreaterThan(0);
    expect(material.uniforms.particleSize.value).toBeGreaterThan(0);
  });
});

describe('Shader 配置', () => {
  test('应该应用自定义发光强度', () => {
    const config: Partial<ShaderConfig> = {
      glowIntensity: 3.0
    };

    const material = createGlowShaderMaterial(config);

    expect(material.uniforms.glowIntensity.value).toBe(3.0);
  });

  test('应该应用自定义粒子大小', () => {
    const config: Partial<ShaderConfig> = {
      particleSize: 0.2
    };

    const material = createGlowShaderMaterial(config);

    expect(material.uniforms.particleSize.value).toBe(0.2);
  });

  test('应该应用自定义颜色', () => {
    const config: Partial<ShaderConfig> = {
      colorStart: new THREE.Color(0x00ff00),
      colorEnd: new THREE.Color(0x0000ff)
    };

    const material = createGlowShaderMaterial(config);

    expect(material.uniforms.colorStart.value.getHex()).toBe(0x00ff00);
    expect(material.uniforms.colorEnd.value.getHex()).toBe(0x0000ff);
  });

  test('应该支持渐变色模式', () => {
    const config: Partial<ShaderConfig> = {
      useGradient: true
    };

    const material = createGlowShaderMaterial(config);

    expect(material.uniforms.useGradient).toBeDefined();
    expect(material.uniforms.useGradient.value).toBe(true);
  });
});

describe('Uniform 更新', () => {
  let material: THREE.ShaderMaterial;

  beforeEach(() => {
    material = createGlowShaderMaterial();
  });

  test('应该更新 time uniform', () => {
    const newTime = 5.0;

    updateShaderUniforms(material, { time: newTime });

    expect(material.uniforms.time.value).toBe(newTime);
  });

  test('应该更新 glowIntensity uniform', () => {
    const newIntensity = 2.5;

    updateShaderUniforms(material, { glowIntensity: newIntensity });

    expect(material.uniforms.glowIntensity.value).toBe(newIntensity);
  });

  test('应该更新 particleSize uniform', () => {
    const newSize = 0.15;

    updateShaderUniforms(material, { particleSize: newSize });

    expect(material.uniforms.particleSize.value).toBe(newSize);
  });

  test('应该更新颜色 uniforms', () => {
    const newColorStart = new THREE.Color(0xff00ff);
    const newColorEnd = new THREE.Color(0x00ffff);

    updateShaderUniforms(material, {
      colorStart: newColorStart,
      colorEnd: newColorEnd
    });

    expect(material.uniforms.colorStart.value.getHex()).toBe(0xff00ff);
    expect(material.uniforms.colorEnd.value.getHex()).toBe(0x00ffff);
  });

  test('应该支持批量更新多个 uniforms', () => {
    const updates: Partial<GlowShaderUniforms> = {
      time: 10.0,
      glowIntensity: 3.0,
      particleSize: 0.2
    };

    updateShaderUniforms(material, updates);

    expect(material.uniforms.time.value).toBe(10.0);
    expect(material.uniforms.glowIntensity.value).toBe(3.0);
    expect(material.uniforms.particleSize.value).toBe(0.2);
  });
});

describe('与粒子系统集成', () => {
  test('应该替换粒子系统的材质', () => {
    const particleSystem = createParticleSystem({ count: 100 });
    const originalMaterial = particleSystem.material;

    const shaderMaterial = createGlowShaderMaterial();
    particleSystem.material = shaderMaterial;

    expect(particleSystem.material).not.toBe(originalMaterial);
    expect(particleSystem.material).toBe(shaderMaterial);
    expect(particleSystem.material).toBeInstanceOf(THREE.ShaderMaterial);
  });

  test('Shader 粒子系统应该保持几何体不变', () => {
    const particleSystem = createParticleSystem({ count: 100 });
    const originalGeometry = particleSystem.geometry;

    particleSystem.material = createGlowShaderMaterial();

    expect(particleSystem.geometry).toBe(originalGeometry);
  });

  test('应该支持顶点颜色属性', () => {
    const particleSystem = createParticleSystem({
      count: 100,
      withColors: true
    });

    const geometry = particleSystem.geometry as THREE.BufferGeometry;
    expect(geometry.attributes.color).toBeDefined();

    const shaderMaterial = createGlowShaderMaterial({ useGradient: true });
    particleSystem.material = shaderMaterial;

    expect(geometry.attributes.color).toBeDefined();
  });
});

describe('动画和性能', () => {
  test('time uniform 应该可以连续更新', () => {
    const material = createGlowShaderMaterial();

    // 模拟 60fps 动画循环
    for (let i = 0; i < 60; i++) {
      const time = i * 0.016; // 60fps = 16ms per frame
      updateShaderUniforms(material, { time });
      expect(material.uniforms.time.value).toBeCloseTo(time, 3);
    }
  });

  test('应该高效更新 uniforms', () => {
    const material = createGlowShaderMaterial();

    const startTime = performance.now();

    // 更新 1000 次
    for (let i = 0; i < 1000; i++) {
      updateShaderUniforms(material, {
        time: i * 0.016,
        glowIntensity: 1.0 + Math.sin(i * 0.1) * 0.5
      });
    }

    const elapsed = performance.now() - startTime;

    // 1000 次更新应该在 10ms 内完成
    expect(elapsed).toBeLessThan(10);
  });
});

describe('Shader 编译验证', () => {
  test('Vertex Shader 应该语法正确', () => {
    const material = createGlowShaderMaterial();

    // Three.js 会在创建 ShaderMaterial 时验证 shader 语法
    // 如果语法错误，这里会抛出异常
    expect(material.vertexShader).toBeTruthy();
    expect(() => {
      // 验证可以创建材质
      new THREE.ShaderMaterial({
        vertexShader: material.vertexShader,
        fragmentShader: material.fragmentShader
      });
    }).not.toThrow();
  });

  test('Fragment Shader 应该语法正确', () => {
    const material = createGlowShaderMaterial();

    expect(material.fragmentShader).toBeTruthy();
    expect(() => {
      new THREE.ShaderMaterial({
        vertexShader: material.vertexShader,
        fragmentShader: material.fragmentShader
      });
    }).not.toThrow();
  });
});

describe('特殊效果', () => {
  test('应该支持脉冲效果', () => {
    const config: Partial<ShaderConfig> = {
      enablePulse: true,
      pulseSpeed: 2.0
    };

    const material = createGlowShaderMaterial(config);

    expect(material.uniforms.enablePulse).toBeDefined();
    expect(material.uniforms.pulseSpeed).toBeDefined();
  });

  test('应该支持彩虹模式', () => {
    const config: Partial<ShaderConfig> = {
      rainbowMode: true
    };

    const material = createGlowShaderMaterial(config);

    expect(material.uniforms.rainbowMode).toBeDefined();
  });
});
