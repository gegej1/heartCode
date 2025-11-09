import './style.css';
import * as THREE from 'three';
import { createScene, handleResize } from './components/scene';

/**
 * 主应用程序入口
 */
class App {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private animationId: number | null = null;

  constructor() {
    this.init();
  }

  /**
   * 初始化应用程序
   */
  private async init(): Promise<void> {
    console.log('🎨 HeartCode 正在初始化...');
    console.log('cwd=', process.cwd ? process.cwd() : 'N/A');

    try {
      // 创建 Three.js 场景
      const sceneSetup = createScene();
      this.scene = sceneSetup.scene;
      this.camera = sceneSetup.camera;
      this.renderer = sceneSetup.renderer;

      // 添加测试立方体（临时，后续会替换为爱心粒子）
      this.addTestCube();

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
   * 添加测试立方体（用于验证渲染）
   */
  private addTestCube(): void {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({
      color: 0xff1744,
      metalness: 0.5,
      roughness: 0.5
    });
    const cube = new THREE.Mesh(geometry, material);
    this.scene.add(cube);

    console.log('📦 测试立方体已添加');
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
   */
  private animate = (): void => {
    this.animationId = requestAnimationFrame(this.animate);

    // 旋转测试立方体
    const cube = this.scene.children.find(
      child => child instanceof THREE.Mesh
    ) as THREE.Mesh;
    if (cube) {
      cube.rotation.x += 0.01;
      cube.rotation.y += 0.01;
    }

    // 渲染场景
    this.renderer.render(this.scene, this.camera);
  };

  /**
   * 暂停动画
   */
  private pauseAnimation(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
      console.log('⏸️ 动画已暂停');
    }
  }

  /**
   * 恢复动画
   */
  private resumeAnimation(): void {
    if (this.animationId === null) {
      this.animate();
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
