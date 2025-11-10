import * as THREE from 'three';
import gsap from 'gsap';

/**
 * 主题配置接口
 */
export interface Theme {
  name: string;
  displayName: string;
  colors: {
    primary: THREE.Color;
    secondary: THREE.Color;
    background: THREE.Color;
  };
  particles: {
    size: number;
    glowIntensity: number;
  };
  effects: {
    enablePulse: boolean;
    pulseSpeed: number;
    enableGradient: boolean;
    rainbowMode: boolean;
  };
}

/**
 * 主题管理器配置
 */
export interface ThemeConfig {
  transitionDuration?: number;  // 过渡动画时长（秒）
  easing?: string;               // GSAP 缓动函数
  syncBackground?: boolean;      // 是否同步背景色
  initialTheme?: keyof typeof PRESET_THEMES;  // 初始主题
}

/**
 * 预设主题
 */
export const PRESET_THEMES = {
  classic: {
    name: 'classic',
    displayName: '经典红色',
    colors: {
      primary: new THREE.Color(0xff1744),     // 鲜红
      secondary: new THREE.Color(0xff69b4),   // 粉红
      background: new THREE.Color(0x0a0a0f)   // 深蓝黑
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
  },
  ocean: {
    name: 'ocean',
    displayName: '海洋蓝',
    colors: {
      primary: new THREE.Color(0x00bcd4),     // 青蓝
      secondary: new THREE.Color(0x80deea),   // 浅蓝
      background: new THREE.Color(0x001f3f)   // 深海蓝
    },
    particles: {
      size: 0.09,
      glowIntensity: 2.2
    },
    effects: {
      enablePulse: true,
      pulseSpeed: 1.2,
      enableGradient: true,
      rainbowMode: false
    }
  },
  sunset: {
    name: 'sunset',
    displayName: '日落橙',
    colors: {
      primary: new THREE.Color(0xff6b35),     // 橙红
      secondary: new THREE.Color(0xffd93d),   // 金黄
      background: new THREE.Color(0x2d1b1b)   // 暗红棕
    },
    particles: {
      size: 0.1,
      glowIntensity: 2.5
    },
    effects: {
      enablePulse: true,
      pulseSpeed: 1.0,
      enableGradient: true,
      rainbowMode: false
    }
  },
  purple: {
    name: 'purple',
    displayName: '紫梦幻',
    colors: {
      primary: new THREE.Color(0x9c27b0),     // 紫色
      secondary: new THREE.Color(0xe91e63),   // 玫红
      background: new THREE.Color(0x1a0a1f)   // 深紫黑
    },
    particles: {
      size: 0.085,
      glowIntensity: 2.3
    },
    effects: {
      enablePulse: true,
      pulseSpeed: 1.8,
      enableGradient: true,
      rainbowMode: false
    }
  },
  rainbow: {
    name: 'rainbow',
    displayName: '彩虹色',
    colors: {
      primary: new THREE.Color(0xff0000),     // 红（彩虹模式下会被覆盖）
      secondary: new THREE.Color(0x00ff00),   // 绿（彩虹模式下会被覆盖）
      background: new THREE.Color(0x000000)   // 纯黑
    },
    particles: {
      size: 0.09,
      glowIntensity: 2.8
    },
    effects: {
      enablePulse: true,
      pulseSpeed: 2.0,
      enableGradient: false,
      rainbowMode: true  // 启用彩虹模式
    }
  },
  cyber: {
    name: 'cyber',
    displayName: '赛博朋克',
    colors: {
      primary: new THREE.Color(0x00ffff),     // 青色
      secondary: new THREE.Color(0xff00ff),   // 洋红
      background: new THREE.Color(0x0d0221)   // 深紫黑
    },
    particles: {
      size: 0.07,
      glowIntensity: 3.0
    },
    effects: {
      enablePulse: true,
      pulseSpeed: 2.5,
      enableGradient: true,
      rainbowMode: false
    }
  }
} as const;

/**
 * 主题管理器
 * 负责主题切换、颜色过渡动画、Shader 同步
 */
export class ThemeManager {
  private particleSystem: THREE.Points;
  private scene: THREE.Scene;
  private config: Required<ThemeConfig>;
  private currentThemeName: keyof typeof PRESET_THEMES;
  private transitioning: boolean = false;

  // 事件回调
  private themeChangeCallbacks: Array<(newTheme: string, oldTheme: string) => void> = [];
  private transitionStartCallbacks: Array<(theme: string) => void> = [];
  private transitionEndCallbacks: Array<(theme: string) => void> = [];

  constructor(
    particleSystem: THREE.Points,
    scene: THREE.Scene,
    config?: ThemeConfig
  ) {
    // 验证粒子系统是否使用 ShaderMaterial
    if (!(particleSystem.material instanceof THREE.ShaderMaterial)) {
      throw new Error('粒子系统必须使用 ShaderMaterial。请先调用 applyShaderToParticleSystem()');
    }

    this.particleSystem = particleSystem;
    this.scene = scene;

    // 合并默认配置
    this.config = {
      transitionDuration: config?.transitionDuration ?? 1.0,
      easing: config?.easing ?? 'power2.inOut',
      syncBackground: config?.syncBackground ?? true,
      initialTheme: config?.initialTheme ?? 'classic'
    };

    this.currentThemeName = this.config.initialTheme;

    // 应用初始主题（无动画）
    this.applyThemeImmediate(this.currentThemeName);
  }

  /**
   * 切换到指定主题
   * @param themeName 主题名称
   * @returns Promise（动画完成后 resolve）
   */
  switchTheme(themeName: keyof typeof PRESET_THEMES): Promise<void> {
    // 验证主题是否存在
    if (!this.hasTheme(themeName)) {
      throw new Error(`Theme "${themeName}" not found`);
    }

    // 如果是当前主题，直接返回
    if (themeName === this.currentThemeName) {
      return Promise.resolve();
    }

    // 如果正在过渡，抛出错误
    if (this.transitioning) {
      throw new Error('Theme transition already in progress. Please wait for the current transition to complete.');
    }

    const oldThemeName = this.currentThemeName;
    const newTheme = PRESET_THEMES[themeName];

    // 标记过渡开始
    this.transitioning = true;
    this.currentThemeName = themeName;

    // 触发 onTransitionStart 回调
    this.transitionStartCallbacks.forEach(cb => cb(themeName));

    // 创建过渡动画
    return this.animateThemeTransition(newTheme).then(() => {
      // 过渡完成
      this.transitioning = false;

      // 触发回调
      this.themeChangeCallbacks.forEach(cb => cb(themeName, oldThemeName));
      this.transitionEndCallbacks.forEach(cb => cb(themeName));
    });
  }

  /**
   * 立即应用主题（无动画）
   */
  private applyThemeImmediate(themeName: keyof typeof PRESET_THEMES): void {
    const theme = PRESET_THEMES[themeName];
    const material = this.particleSystem.material as THREE.ShaderMaterial;

    // 更新 Shader Uniforms
    if (material.uniforms) {
      material.uniforms.colorStart.value.copy(theme.colors.primary);
      material.uniforms.colorEnd.value.copy(theme.colors.secondary);
      material.uniforms.glowIntensity.value = theme.particles.glowIntensity;
      material.uniforms.particleSize.value = theme.particles.size;
      material.uniforms.enablePulse.value = theme.effects.enablePulse;
      material.uniforms.pulseSpeed.value = theme.effects.pulseSpeed;
      material.uniforms.useGradient.value = theme.effects.enableGradient;
      material.uniforms.rainbowMode.value = theme.effects.rainbowMode;
    }

    // 更新场景背景
    if (this.config.syncBackground) {
      this.scene.background = theme.colors.background.clone();
    }
  }

  /**
   * 使用 GSAP 创建平滑过渡动画
   */
  private animateThemeTransition(newTheme: Theme): Promise<void> {
    const material = this.particleSystem.material as THREE.ShaderMaterial;
    const duration = this.config.transitionDuration;
    const easing = this.config.easing;

    // 创建临时对象用于颜色过渡
    const colorStartProxy = {
      r: material.uniforms.colorStart.value.r,
      g: material.uniforms.colorStart.value.g,
      b: material.uniforms.colorStart.value.b
    };

    const colorEndProxy = {
      r: material.uniforms.colorEnd.value.r,
      g: material.uniforms.colorEnd.value.g,
      b: material.uniforms.colorEnd.value.b
    };

    const bgProxy = this.config.syncBackground && this.scene.background instanceof THREE.Color
      ? {
          r: this.scene.background.r,
          g: this.scene.background.g,
          b: this.scene.background.b
        }
      : null;

    // GSAP Timeline
    const timeline = gsap.timeline();

    // 颜色过渡
    timeline.to(colorStartProxy, {
      r: newTheme.colors.primary.r,
      g: newTheme.colors.primary.g,
      b: newTheme.colors.primary.b,
      duration,
      ease: easing,
      onUpdate: () => {
        material.uniforms.colorStart.value.setRGB(
          colorStartProxy.r,
          colorStartProxy.g,
          colorStartProxy.b
        );
      }
    }, 0);

    timeline.to(colorEndProxy, {
      r: newTheme.colors.secondary.r,
      g: newTheme.colors.secondary.g,
      b: newTheme.colors.secondary.b,
      duration,
      ease: easing,
      onUpdate: () => {
        material.uniforms.colorEnd.value.setRGB(
          colorEndProxy.r,
          colorEndProxy.g,
          colorEndProxy.b
        );
      }
    }, 0);

    // 背景色过渡
    if (bgProxy && this.scene.background instanceof THREE.Color) {
      timeline.to(bgProxy, {
        r: newTheme.colors.background.r,
        g: newTheme.colors.background.g,
        b: newTheme.colors.background.b,
        duration,
        ease: easing,
        onUpdate: () => {
          (this.scene.background as THREE.Color).setRGB(
            bgProxy.r,
            bgProxy.g,
            bgProxy.b
          );
        }
      }, 0);
    }

    // 粒子参数过渡
    timeline.to(material.uniforms.glowIntensity, {
      value: newTheme.particles.glowIntensity,
      duration,
      ease: easing
    }, 0);

    timeline.to(material.uniforms.particleSize, {
      value: newTheme.particles.size,
      duration,
      ease: easing
    }, 0);

    timeline.to(material.uniforms.pulseSpeed, {
      value: newTheme.effects.pulseSpeed,
      duration,
      ease: easing
    }, 0);

    // 布尔值立即切换（不过渡）
    material.uniforms.enablePulse.value = newTheme.effects.enablePulse;
    material.uniforms.useGradient.value = newTheme.effects.enableGradient;
    material.uniforms.rainbowMode.value = newTheme.effects.rainbowMode;

    // 返回 Promise（GSAP timeline.then() 返回 Promise<Timeline>，需要转换为 Promise<void>）
    return new Promise<void>((resolve) => {
      timeline.then(() => resolve());
    });
  }

  /**
   * 获取当前主题名称
   */
  getCurrentTheme(): keyof typeof PRESET_THEMES {
    return this.currentThemeName;
  }

  /**
   * 获取当前主题对象
   */
  getCurrentThemeObject(): Theme {
    return PRESET_THEMES[this.currentThemeName];
  }

  /**
   * 获取所有可用主题列表
   */
  getAvailableThemes(): string[] {
    return Object.keys(PRESET_THEMES);
  }

  /**
   * 检查主题是否存在
   */
  hasTheme(themeName: string): themeName is keyof typeof PRESET_THEMES {
    return themeName in PRESET_THEMES;
  }

  /**
   * 获取主题显示名称
   */
  getThemeDisplayName(themeName: keyof typeof PRESET_THEMES): string {
    return PRESET_THEMES[themeName].displayName;
  }

  /**
   * 是否正在过渡
   */
  isTransitioning(): boolean {
    return this.transitioning;
  }

  /**
   * 注册主题变化回调
   */
  onThemeChange(callback: (newTheme: string, oldTheme: string) => void): () => void {
    this.themeChangeCallbacks.push(callback);

    // 返回取消订阅函数
    return () => {
      const index = this.themeChangeCallbacks.indexOf(callback);
      if (index > -1) {
        this.themeChangeCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * 注册过渡开始回调
   */
  onTransitionStart(callback: (theme: string) => void): () => void {
    this.transitionStartCallbacks.push(callback);

    return () => {
      const index = this.transitionStartCallbacks.indexOf(callback);
      if (index > -1) {
        this.transitionStartCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * 注册过渡结束回调
   */
  onTransitionEnd(callback: (theme: string) => void): () => void {
    this.transitionEndCallbacks.push(callback);

    return () => {
      const index = this.transitionEndCallbacks.indexOf(callback);
      if (index > -1) {
        this.transitionEndCallbacks.splice(index, 1);
      }
    };
  }
}
