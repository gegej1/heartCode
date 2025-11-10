import './style.css';
import * as THREE from 'three';
import { createScene, handleResize } from './components/scene';
import { createParticleSystem } from './components/particles';
import { createContinuousRotation } from './components/animations';
import { InteractionManager } from './components/interactions';
import { applyShaderToParticleSystem, createShaderAnimationUpdater } from './components/shaders';
import { ThemeManager, PRESET_THEMES } from './components/themes';
import { UIController } from './components/ui';

/**
 * 主应用程序入口
 */
class App {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private animationId: number | null = null;
  private particleSystem!: THREE.Points;
  private interactionManager!: InteractionManager;
  private shaderUpdater!: (deltaTime: number) => void;
  private themeManager!: ThemeManager;
  private _uiController!: UIController; // 保留引用，防止被 GC 回收

  constructor() {
    this.init();
  }

  /**
   * 初始化应用程序
   */
  private async init(): Promise<void> {
    console.log('🎨 HeartCode 正在初始化...');

    try {
      // 创建 Three.js 场景
      const sceneSetup = createScene();
      this.scene = sceneSetup.scene;
      this.camera = sceneSetup.camera;
      this.renderer = sceneSetup.renderer;

      // 添加心形粒子系统
      this.addHeartParticles();

      // 设置交互系统
      this.setupInteraction();

      // 设置主题系统
      this.setupThemes();

      // 设置事件监听
      this.setupEventListeners();

      // 隐藏加载动画
      this.hideLoading();

      // 启动动画循环
      this.animate();

      console.log('✅ HeartCode 初始化完成！');
    } catch (error) {
      console.error('❌ 初始化失败:', error);
      this.showError('初始化失败，请刷新页面重试');
    }
  }

  /**
   * 添加心形粒子系统
   */
  private addHeartParticles(): void {
    this.particleSystem = createParticleSystem({
      count: 3000,              // 粒子数量
      scale: 1.5,               // 缩放比例
      randomOffset: 0.2,        // 随机偏移
      color: new THREE.Color(0xff1744),  // 爱心红色
      size: 0.08,               // 粒子大小
      withColors: true,         // 启用渐变色
      colorStart: new THREE.Color(0xff1744), // 红色
      colorEnd: new THREE.Color(0xff69b4),   // 粉色
      animated: true
    });

    this.scene.add(this.particleSystem);

    // 应用 WebGL Shader 发光效果
    const shaderMaterial = applyShaderToParticleSystem(this.particleSystem, {
      glowIntensity: 2.0,
      particleSize: 0.08,
      useGradient: true,
      enablePulse: true,
      pulseSpeed: 1.5,
      rainbowMode: false
    });

    // 创建 Shader 动画更新器
    this.shaderUpdater = createShaderAnimationUpdater(shaderMaterial);

    // 创建 GSAP 连续旋转动画
    createContinuousRotation(this.particleSystem, {
      duration: 20,
      rotationY: Math.PI * 2
    });

    console.log('💖 心形粒子系统已添加（3000 个粒子）+ WebGL Shader 发光 + 旋转动画');
  }

  /**
   * 设置交互系统
   */
  private setupInteraction(): void {
    const canvas = this.renderer.domElement;

    // 创建交互管理器
    this.interactionManager = new InteractionManager(
      this.particleSystem,
      this.camera,
      canvas,
      {
        enabled: true,
        hoverRadius: 1.5,
        scatterForce: 3.0,
        explosionForce: 10.0,
        returnSpeed: 2.0
      }
    );

    // 启用交互
    this.interactionManager.enable();

    console.log('🎮 交互系统已启用（鼠标悬停 + 点击爆炸）');
  }

  /**
   * 设置主题系统
   */
  private setupThemes(): void {
    // 创建主题管理器
    this.themeManager = new ThemeManager(
      this.particleSystem,
      this.scene,
      {
        transitionDuration: 1.5,  // 1.5秒过渡
        easing: 'power2.inOut',
        syncBackground: true,
        initialTheme: 'classic'
      }
    );

    // 监听主题变化
    this.themeManager.onThemeChange((newTheme, oldTheme) => {
      console.log(`🎨 主题已切换: ${oldTheme} → ${newTheme}`);
    });

    // 创建 UI 控制器
    this._uiController = new UIController(this.themeManager);
    void this._uiController; // 保留引用以防止被垃圾回收

    // 暴露到全局（方便开发测试）
    (window as any).themeManager = this.themeManager;
    (window as any).PRESET_THEMES = PRESET_THEMES;

    console.log('🎨 主题系统已初始化（当前主题: classic）');
    console.log('💡 提示: 使用右上角控制面板切换主题');
  }

  /**
   * 设置事件监听器
   */
  private setupEventListeners(): void {
    // 窗口大小调整
    window.addEventListener('resize', () => {
      handleResize(this.camera, this.renderer);
    });

    // 页面可见性变化（性能优化）
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseAnimation();
      } else {
        this.resumeAnimation();
      }
    });
  }

  /**
   * 动画循环
   * GSAP 自动处理所有动画，这里只需渲染场景
   */
  private animate = (): void => {
    this.animationId = requestAnimationFrame(this.animate);

    const deltaTime = 0.016; // 假设 60fps (16ms per frame)

    // 更新 Shader 动画（粒子发光脉冲）
    if (this.shaderUpdater) {
      this.shaderUpdater(deltaTime);
    }

    // 更新交互系统（每帧更新）
    if (this.interactionManager) {
      this.interactionManager.update(deltaTime);
    }

    // 渲染场景（GSAP 自动更新粒子系统的变换）
    this.renderer.render(this.scene, this.camera);
  };

  /**
   * 暂停动画
   */
  private pauseAnimation(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;

      // 禁用交互
      if (this.interactionManager) {
        this.interactionManager.disable();
      }

      console.log('⏸️ 动画已暂停');
    }
  }

  /**
   * 恢复动画
   */
  private resumeAnimation(): void {
    if (this.animationId === null) {
      this.animate();

      // 启用交互
      if (this.interactionManager) {
        this.interactionManager.enable();
      }

      console.log('▶️ 动画已恢复');
    }
  }

  /**
   * 隐藏加载动画
   */
  private hideLoading(): void {
    const loading = document.getElementById('loading');
    if (loading) {
      setTimeout(() => {
        loading.classList.add('hidden');
        setTimeout(() => loading.remove(), 500);
      }, 500);
    }
  }

  /**
   * 显示错误信息
   */
  private showError(message: string): void {
    const loading = document.getElementById('loading');
    if (loading) {
      const p = loading.querySelector('p');
      if (p) {
        p.textContent = message;
        p.style.color = '#ff1744';
      }
    }
  }
}

// 启动应用
new App();
