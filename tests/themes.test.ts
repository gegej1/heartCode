import { describe, test, expect, beforeEach, vi } from 'vitest';
import * as THREE from 'three';
import {
  Theme,
  ThemeConfig,
  ThemeManager,
  PRESET_THEMES
} from '../src/components/themes';
import { createParticleSystem } from '../src/components/particles';
import { applyShaderToParticleSystem } from '../src/components/shaders';

/**
 * TDD 红阶段：主题系统测试
 * 这些测试预期会失败，因为实现代码还未编写
 */

describe('主题配置接口', () => {
  test('应该导出 Theme 类型', () => {
    // 验证 Theme 类型存在
    const theme: Theme = {
      name: 'test',
      displayName: '测试主题',
      colors: {
        primary: new THREE.Color(0xff0000),
        secondary: new THREE.Color(0x00ff00),
        background: new THREE.Color(0x000000)
      },
      particles: {
        size: 0.08,
        glowIntensity: 2.0
      },
      effects: {
        enablePulse: true,
        pulseSpeed: 1.5,
        enableGradient: true,
        rainbowMode: false
      }
    };

    expect(theme).toBeDefined();
    expect(theme.name).toBe('test');
  });

  test('应该导出 ThemeConfig 类型', () => {
    const config: ThemeConfig = {
      transitionDuration: 1.0,
      easing: 'power2.inOut',
      syncBackground: true
    };

    expect(config).toBeDefined();
    expect(config.transitionDuration).toBe(1.0);
  });
});

describe('预设主题', () => {
  test('应该导出 PRESET_THEMES 对象', () => {
    expect(PRESET_THEMES).toBeDefined();
    expect(typeof PRESET_THEMES).toBe('object');
  });

  test('应该包含 6 个预设主题', () => {
    const themeNames = Object.keys(PRESET_THEMES);
    expect(themeNames.length).toBe(6);
  });

  test('应该包含 classic 主题', () => {
    expect(PRESET_THEMES.classic).toBeDefined();
    expect(PRESET_THEMES.classic.name).toBe('classic');
    expect(PRESET_THEMES.classic.displayName).toBe('经典红色');
  });

  test('应该包含 ocean 主题', () => {
    expect(PRESET_THEMES.ocean).toBeDefined();
    expect(PRESET_THEMES.ocean.name).toBe('ocean');
    expect(PRESET_THEMES.ocean.displayName).toBe('海洋蓝');
  });

  test('应该包含 sunset 主题', () => {
    expect(PRESET_THEMES.sunset).toBeDefined();
    expect(PRESET_THEMES.sunset.name).toBe('sunset');
    expect(PRESET_THEMES.sunset.displayName).toBe('日落橙');
  });

  test('应该包含 purple 主题', () => {
    expect(PRESET_THEMES.purple).toBeDefined();
    expect(PRESET_THEMES.purple.name).toBe('purple');
    expect(PRESET_THEMES.purple.displayName).toBe('紫梦幻');
  });

  test('应该包含 rainbow 主题', () => {
    expect(PRESET_THEMES.rainbow).toBeDefined();
    expect(PRESET_THEMES.rainbow.name).toBe('rainbow');
    expect(PRESET_THEMES.rainbow.displayName).toBe('彩虹色');
    expect(PRESET_THEMES.rainbow.effects.rainbowMode).toBe(true);
  });

  test('应该包含 cyber 主题', () => {
    expect(PRESET_THEMES.cyber).toBeDefined();
    expect(PRESET_THEMES.cyber.name).toBe('cyber');
    expect(PRESET_THEMES.cyber.displayName).toBe('赛博朋克');
  });

  test('所有主题应该有正确的颜色配置', () => {
    Object.values(PRESET_THEMES).forEach((theme) => {
      expect(theme.colors.primary).toBeInstanceOf(THREE.Color);
      expect(theme.colors.secondary).toBeInstanceOf(THREE.Color);
      expect(theme.colors.background).toBeInstanceOf(THREE.Color);
    });
  });

  test('所有主题应该有粒子配置', () => {
    Object.values(PRESET_THEMES).forEach((theme) => {
      expect(theme.particles.size).toBeGreaterThan(0);
      expect(theme.particles.glowIntensity).toBeGreaterThan(0);
    });
  });

  test('所有主题应该有效果配置', () => {
    Object.values(PRESET_THEMES).forEach((theme) => {
      expect(typeof theme.effects.enablePulse).toBe('boolean');
      expect(typeof theme.effects.pulseSpeed).toBe('number');
      expect(typeof theme.effects.enableGradient).toBe('boolean');
      expect(typeof theme.effects.rainbowMode).toBe('boolean');
    });
  });
});

describe('ThemeManager 初始化', () => {
  let particleSystem: THREE.Points;
  let scene: THREE.Scene;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100, withColors: true });
    applyShaderToParticleSystem(particleSystem);
    scene = new THREE.Scene();
  });

  test('应该创建 ThemeManager 实例', () => {
    const manager = new ThemeManager(particleSystem, scene);

    expect(manager).toBeDefined();
    expect(manager).toBeInstanceOf(ThemeManager);
  });

  test('应该接受配置参数', () => {
    const config: ThemeConfig = {
      transitionDuration: 2.0,
      easing: 'power3.out',
      syncBackground: false
    };

    const manager = new ThemeManager(particleSystem, scene, config);

    expect(manager).toBeDefined();
  });

  test('应该初始化为默认主题 (classic)', () => {
    const manager = new ThemeManager(particleSystem, scene);

    expect(manager.getCurrentTheme()).toBe('classic');
  });

  test('应该可以指定初始主题', () => {
    const manager = new ThemeManager(particleSystem, scene, {
      initialTheme: 'ocean'
    });

    expect(manager.getCurrentTheme()).toBe('ocean');
  });
});

describe('主题切换功能', () => {
  let particleSystem: THREE.Points;
  let scene: THREE.Scene;
  let manager: ThemeManager;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100, withColors: true });
    applyShaderToParticleSystem(particleSystem);
    scene = new THREE.Scene();
    manager = new ThemeManager(particleSystem, scene);
  });

  test('应该切换到指定主题', () => {
    manager.switchTheme('ocean');

    expect(manager.getCurrentTheme()).toBe('ocean');
  });

  test('应该返回 Promise', async () => {
    const result = manager.switchTheme('sunset');

    expect(result).toBeInstanceOf(Promise);
    await result;
  });

  test('切换主题应该更新当前主题名', async () => {
    await manager.switchTheme('purple');

    expect(manager.getCurrentTheme()).toBe('purple');
  });

  test('应该支持所有预设主题切换', async () => {
    const themes = ['classic', 'ocean', 'sunset', 'purple', 'rainbow', 'cyber'] as const;

    for (const themeName of themes) {
      await manager.switchTheme(themeName);
      expect(manager.getCurrentTheme()).toBe(themeName);
    }
  }, 10000); // 增加超时时间：6个主题 × 1秒过渡 + 缓冲

  test('切换到相同主题应该不触发动画', async () => {
    await manager.switchTheme('classic'); // 当前已是 classic

    // 不应该有动画
    expect(manager.getCurrentTheme()).toBe('classic');
  });

  test('切换到无效主题应该抛出错误', () => {
    expect(() => {
      manager.switchTheme('invalid' as any);
    }).toThrow();
  });
});

describe('主题应用到 Shader', () => {
  let particleSystem: THREE.Points;
  let scene: THREE.Scene;
  let manager: ThemeManager;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100, withColors: true });
    applyShaderToParticleSystem(particleSystem);
    scene = new THREE.Scene();
    manager = new ThemeManager(particleSystem, scene);
  });

  test('切换主题应该更新 Shader colorStart uniform', async () => {
    await manager.switchTheme('ocean');

    const material = particleSystem.material as THREE.ShaderMaterial;
    const oceanPrimary = PRESET_THEMES.ocean.colors.primary;

    expect(material.uniforms.colorStart.value.getHex()).toBe(oceanPrimary.getHex());
  });

  test('切换主题应该更新 Shader colorEnd uniform', async () => {
    await manager.switchTheme('sunset');

    const material = particleSystem.material as THREE.ShaderMaterial;
    const sunsetSecondary = PRESET_THEMES.sunset.colors.secondary;

    expect(material.uniforms.colorEnd.value.getHex()).toBe(sunsetSecondary.getHex());
  });

  test('切换主题应该更新 glowIntensity', async () => {
    await manager.switchTheme('purple');

    const material = particleSystem.material as THREE.ShaderMaterial;
    const purpleGlow = PRESET_THEMES.purple.particles.glowIntensity;

    expect(material.uniforms.glowIntensity.value).toBe(purpleGlow);
  });

  test('切换主题应该更新 particleSize', async () => {
    await manager.switchTheme('cyber');

    const material = particleSystem.material as THREE.ShaderMaterial;
    const cyberSize = PRESET_THEMES.cyber.particles.size;

    expect(material.uniforms.particleSize.value).toBe(cyberSize);
  });

  test('切换主题应该更新 rainbowMode', async () => {
    await manager.switchTheme('rainbow');

    const material = particleSystem.material as THREE.ShaderMaterial;

    expect(material.uniforms.rainbowMode.value).toBe(true);
  });

  test('切换主题应该更新 enablePulse', async () => {
    await manager.switchTheme('ocean');

    const material = particleSystem.material as THREE.ShaderMaterial;
    const oceanPulse = PRESET_THEMES.ocean.effects.enablePulse;

    expect(material.uniforms.enablePulse.value).toBe(oceanPulse);
  });

  test('切换主题应该更新 pulseSpeed', async () => {
    await manager.switchTheme('cyber');

    const material = particleSystem.material as THREE.ShaderMaterial;
    const cyberSpeed = PRESET_THEMES.cyber.effects.pulseSpeed;

    expect(material.uniforms.pulseSpeed.value).toBe(cyberSpeed);
  });
});

describe('场景背景同步', () => {
  let particleSystem: THREE.Points;
  let scene: THREE.Scene;
  let manager: ThemeManager;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
    applyShaderToParticleSystem(particleSystem);
    scene = new THREE.Scene();
  });

  test('默认应该同步背景色', async () => {
    manager = new ThemeManager(particleSystem, scene);
    await manager.switchTheme('ocean');

    const oceanBg = PRESET_THEMES.ocean.colors.background;
    expect((scene.background as THREE.Color).getHex()).toBe(oceanBg.getHex());
  });

  test('可以禁用背景同步', async () => {
    manager = new ThemeManager(particleSystem, scene, {
      syncBackground: false
    });

    const originalBg = scene.background;
    await manager.switchTheme('sunset');

    expect(scene.background).toBe(originalBg);
  });

  test('切换主题应该更新背景颜色', async () => {
    manager = new ThemeManager(particleSystem, scene);

    await manager.switchTheme('purple');
    const purpleBg = PRESET_THEMES.purple.colors.background;
    expect((scene.background as THREE.Color).getHex()).toBe(purpleBg.getHex());

    await manager.switchTheme('cyber');
    const cyberBg = PRESET_THEMES.cyber.colors.background;
    expect((scene.background as THREE.Color).getHex()).toBe(cyberBg.getHex());
  });
});

describe('主题过渡动画', () => {
  let particleSystem: THREE.Points;
  let scene: THREE.Scene;
  let manager: ThemeManager;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
    applyShaderToParticleSystem(particleSystem);
    scene = new THREE.Scene();
    manager = new ThemeManager(particleSystem, scene, {
      transitionDuration: 0.1 // 快速过渡用于测试
    });
  });

  test('过渡应该是平滑的 (使用 GSAP)', async () => {
    const promise = manager.switchTheme('ocean');

    // 过渡期间主题应该已标记为切换中
    expect(manager.isTransitioning()).toBe(true);

    await promise;

    // 过渡完成后
    expect(manager.isTransitioning()).toBe(false);
  });

  test('过渡期间应该阻止新的切换', async () => {
    const firstSwitch = manager.switchTheme('ocean');

    // 立即尝试第二次切换
    expect(() => {
      manager.switchTheme('sunset');
    }).toThrow(/transitioning|progress/i);

    await firstSwitch;
  });

  test('过渡应该在指定时间内完成', async () => {
    const startTime = performance.now();

    await manager.switchTheme('purple');

    const elapsed = performance.now() - startTime;

    // 应该接近 100ms (transitionDuration: 0.1)
    // 允许 50ms 误差
    expect(elapsed).toBeGreaterThanOrEqual(50);
    expect(elapsed).toBeLessThan(200);
  }, 1000);

  test('应该支持自定义过渡时长', async () => {
    const fastManager = new ThemeManager(particleSystem, scene, {
      transitionDuration: 0.05
    });

    const startTime = performance.now();
    await fastManager.switchTheme('cyber');
    const elapsed = performance.now() - startTime;

    expect(elapsed).toBeLessThan(150);
  }, 1000);

  test('应该支持自定义缓动函数', async () => {
    const customManager = new ThemeManager(particleSystem, scene, {
      transitionDuration: 0.1,
      easing: 'elastic.out'
    });

    await customManager.switchTheme('rainbow');

    expect(customManager.getCurrentTheme()).toBe('rainbow');
  });
});

describe('主题查询功能', () => {
  let particleSystem: THREE.Points;
  let scene: THREE.Scene;
  let manager: ThemeManager;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
    applyShaderToParticleSystem(particleSystem);
    scene = new THREE.Scene();
    manager = new ThemeManager(particleSystem, scene);
  });

  test('应该获取当前主题名称', () => {
    expect(manager.getCurrentTheme()).toBe('classic');
  });

  test('应该获取当前主题对象', () => {
    const currentTheme = manager.getCurrentThemeObject();

    expect(currentTheme).toBeDefined();
    expect(currentTheme.name).toBe('classic');
    expect(currentTheme).toEqual(PRESET_THEMES.classic);
  });

  test('应该获取所有可用主题列表', () => {
    const availableThemes = manager.getAvailableThemes();

    expect(availableThemes).toBeInstanceOf(Array);
    expect(availableThemes.length).toBe(6);
    expect(availableThemes).toContain('classic');
    expect(availableThemes).toContain('ocean');
    expect(availableThemes).toContain('sunset');
    expect(availableThemes).toContain('purple');
    expect(availableThemes).toContain('rainbow');
    expect(availableThemes).toContain('cyber');
  });

  test('应该检查主题是否存在', () => {
    expect(manager.hasTheme('ocean')).toBe(true);
    expect(manager.hasTheme('invalid')).toBe(false);
  });

  test('应该获取主题显示名称', () => {
    expect(manager.getThemeDisplayName('ocean')).toBe('海洋蓝');
    expect(manager.getThemeDisplayName('sunset')).toBe('日落橙');
    expect(manager.getThemeDisplayName('rainbow')).toBe('彩虹色');
  });
});

describe('事件回调', () => {
  let particleSystem: THREE.Points;
  let scene: THREE.Scene;
  let manager: ThemeManager;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
    applyShaderToParticleSystem(particleSystem);
    scene = new THREE.Scene();
    manager = new ThemeManager(particleSystem, scene, {
      transitionDuration: 0.1
    });
  });

  test('应该触发 onThemeChange 回调', async () => {
    const callback = vi.fn();
    manager.onThemeChange(callback);

    await manager.switchTheme('ocean');

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith('ocean', 'classic');
  });

  test('应该触发 onTransitionStart 回调', async () => {
    const callback = vi.fn();
    manager.onTransitionStart(callback);

    const promise = manager.switchTheme('sunset');

    expect(callback).toHaveBeenCalledWith('sunset');
    await promise;
  });

  test('应该触发 onTransitionEnd 回调', async () => {
    const callback = vi.fn();
    manager.onTransitionEnd(callback);

    await manager.switchTheme('purple');

    expect(callback).toHaveBeenCalledWith('purple');
  });

  test('应该支持移除回调', async () => {
    const callback = vi.fn();
    const unsubscribe = manager.onThemeChange(callback);

    unsubscribe();

    await manager.switchTheme('cyber');

    expect(callback).not.toHaveBeenCalled();
  });
});

describe('错误处理', () => {
  let particleSystem: THREE.Points;
  let scene: THREE.Scene;
  let manager: ThemeManager;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 100 });
    applyShaderToParticleSystem(particleSystem);
    scene = new THREE.Scene();
    manager = new ThemeManager(particleSystem, scene);
  });

  test('切换到不存在的主题应该抛出错误', () => {
    expect(() => {
      manager.switchTheme('nonexistent' as any);
    }).toThrow(/not found|invalid|unknown/i);
  });

  test('在过渡期间切换应该抛出错误', async () => {
    const firstSwitch = manager.switchTheme('ocean');

    expect(() => {
      manager.switchTheme('sunset');
    }).toThrow();

    await firstSwitch;
  });

  test('粒子系统没有 ShaderMaterial 应该抛出错误', () => {
    const invalidParticles = createParticleSystem({ count: 100 });
    // 不应用 shader，保持 PointsMaterial

    expect(() => {
      new ThemeManager(invalidParticles, scene);
    }).toThrow(/shader|material/i);
  });
});

describe('性能测试', () => {
  let particleSystem: THREE.Points;
  let scene: THREE.Scene;
  let manager: ThemeManager;

  beforeEach(() => {
    particleSystem = createParticleSystem({ count: 3000 }); // 大量粒子
    applyShaderToParticleSystem(particleSystem);
    scene = new THREE.Scene();
    manager = new ThemeManager(particleSystem, scene, {
      transitionDuration: 0.1
    });
  });

  test('主题切换应该高效（<5ms 初始化时间）', () => {
    const startTime = performance.now();

    // 注意：这里只测试切换调用本身，不包括动画时间
    manager.switchTheme('ocean');

    const elapsed = performance.now() - startTime;

    expect(elapsed).toBeLessThan(5);
  });

  test('连续切换多个主题应该正常工作', async () => {
    const themes = ['ocean', 'sunset', 'purple', 'cyber'] as const;

    for (const theme of themes) {
      await manager.switchTheme(theme);
      expect(manager.getCurrentTheme()).toBe(theme);
    }
  }, 2000);

  test('大量粒子下主题切换应该保持性能', async () => {
    const largeParticles = createParticleSystem({ count: 10000 });
    applyShaderToParticleSystem(largeParticles);
    const largeManager = new ThemeManager(largeParticles, scene, {
      transitionDuration: 0.05
    });

    const startTime = performance.now();
    await largeManager.switchTheme('rainbow');
    const elapsed = performance.now() - startTime;

    // 即使 10000 个粒子，切换也应该很快（主要是 GPU 处理）
    expect(elapsed).toBeLessThan(200);
  }, 1000);
});
