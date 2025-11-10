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
      console.log('🔍 场景子对象数量:', this.scene.children.length);
      console.log('🔍 粒子系统:', this.particleSystem);
      console.log('🔍 相机位置:', this.camera.position);
      console.log('🔍 场景背景:', this.scene.background);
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
      count: 1000,              // 轮廓粒子数量（增加密度）
      scale: 1.5,               // 缩放比例
      randomOffset: 0,          // 不要随机偏移，只要轮廓
      color: new THREE.Color(0xff1744),  // 爱心红色
      size: 0.02,               // 小粒子
      withColors: false,        // 统一颜色
      colorStart: new THREE.Color(0xff1744), // 红色
      colorEnd: new THREE.Color(0xff69b4),   // 粉色
      animated: true
    });

    this.scene.add(this.particleSystem);

    console.log('📍 粒子系统位置:', this.particleSystem.position);
    console.log('📊 粒子数量:', this.particleSystem.geometry.attributes.position.count);
    console.log('👁️ 粒子可见性:', this.particleSystem.visible);

    // 应用 WebGL Shader 发光效果
    const shaderMaterial = applyShaderToParticleSystem(this.particleSystem, {
      glowIntensity: 0.5,    // 适度发光
      particleSize: 0.015,   // 很小的粒子点
      useGradient: false,    // 关闭渐变，使用统一颜色
      enablePulse: false,    // 关闭脉冲
      pulseSpeed: 1.5,
      rainbowMode: false
    });

    console.log('🔧 Shader Material:', shaderMaterial);
    console.log('🔧 Shader Uniforms:', shaderMaterial.uniforms);

    // 创建 Shader 动画更新器
    this.shaderUpdater = createShaderAnimationUpdater(shaderMaterial);

    // 创建 GSAP 连续旋转动画 - 加快速度
    createContinuousRotation(this.particleSystem, {
      duration: 10,  // 从 20秒 减少到 10秒，旋转速度快一倍
      rotationY: Math.PI * 2
    });

    console.log('💖 心形轮廓粒子系统已添加（1000 个小粒子点）+ WebGL Shader + 旋转动画');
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
        explosionForce: 5.0,  // 轻微爆炸力度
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

    // 暴露到全局（方便开发测试和调试）
    (window as any).themeManager = this.themeManager;
    (window as any).PRESET_THEMES = PRESET_THEMES;
    (window as any).scene = this.scene;
    (window as any).camera = this.camera;
    (window as any).particleSystem = this.particleSystem;
    (window as any).renderer = this.renderer;

    // 调试函数
    (window as any).debugInfo = () => {
      console.log('=== 调试信息 ===');
      console.log('场景对象数量:', this.scene.children.length);
      console.log('粒子系统在场景中?', this.scene.children.includes(this.particleSystem));
      console.log('粒子系统可见?', this.particleSystem.visible);
      console.log('粒子数量:', this.particleSystem.geometry.attributes.position.count);
      console.log('粒子位置:', this.particleSystem.position);
      console.log('相机位置:', this.camera.position);
      const mat = this.particleSystem.material as THREE.ShaderMaterial;
      console.log('材质类型:', mat.type);
      console.log('Shader uniforms:', mat.uniforms);
      console.log('================');
    };

    // 应急函数：切换到普通材质
    (window as any).useBasicMaterial = () => {
      const basicMat = new THREE.PointsMaterial({
        color: 0xff1744,
        size: 0.1,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.particleSystem.material = basicMat;
      console.log('✅ 已切换到基础材质');
    };

    console.log('🎨 主题系统已初始化（当前主题: classic）');
    console.log('💡 提示: 使用右上角控制面板切换主题');
    console.log('🔧 调试: 在控制台输入 debugInfo() 查看完整调试信息');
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

    // 调试：检查粒子系统是否在场景中
    if (this.particleSystem && !this.scene.children.includes(this.particleSystem)) {
      console.warn('⚠️ 粒子系统不在场景中！重新添加...');
      this.scene.add(this.particleSystem);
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
