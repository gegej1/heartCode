# 🎯 3D 爱心交互项目完整开发计划

## 📋 项目概述

**项目名称**: HeartCode - 3D 交互爱心可视化系统
**技术方案**: 方案B - Three.js 3D 爱心 + Spline 交互
**目标仓库**: https://github.com/gegej1/heartCode
**部署平台**: GitHub Pages
**预计开发周期**: 1-2 周
**视觉等级**: ⭐⭐⭐⭐⭐ (9.5/10)

---

## 🏗️ 技术栈选型

### 核心框架
| 技术 | 版本 | 用途 | 优先级 |
|------|------|------|--------|
| **Three.js** | r160+ | 3D 渲染引擎 | 🔴 必需 |
| **GSAP** | 3.12+ | 高性能动画库 | 🔴 必需 |
| **Vite** | 5.0+ | 现代构建工具 | 🔴 必需 |
| **TypeScript** | 5.0+ | 类型安全 | 🟡 推荐 |

### 增强库
| 技术 | 版本 | 用途 | 优先级 |
|------|------|------|--------|
| **Spline Runtime** | latest | Spline 模型加载 | 🟢 可选 |
| **@react-three/fiber** | 8.15+ | React 集成（可选） | ⚪ 备选 |
| **@react-three/drei** | 9.92+ | Three.js 辅助工具 | ⚪ 备选 |
| **lil-gui** | 0.19+ | 调试面板 | 🟡 开发用 |

---

## 🎨 核心技术方案

### 1️⃣ Three.js 粒子系统实现

#### 技术路线 A: SVG 路径粒子（推荐入门）
```javascript
// 核心实现流程
1. 提取 SVG 心形路径点
2. 创建 Points 几何体
3. 使用 PointsMaterial 渲染
4. GSAP 驱动粒子动画

// 技术要点
- 使用 THREE.ShapePath 解析 SVG
- BufferGeometry 存储粒子位置
- 随机偏移实现 3D 效果
- GSAP Timeline 控制动画时序
```

**参考**: [Coding Stella 教程](https://codingstella.com/how-to-create-heart-animation-using-html-css-and-js/)

#### 技术路线 B: GPGPU 粒子系统（高级方案）
```javascript
// 核心实现流程
1. 使用 GPUComputationRenderer
2. 创建位置/速度纹理
3. 自定义 GLSL Shader
4. 实现鼠标交互粒子追踪

// 技术要点
- Fragment Shader 计算粒子物理
- Vertex Shader 渲染粒子
- Raycasting 实现鼠标交互
- Bloom 后处理增强视觉效果
```

**参考**: [Codrops GPGPU 教程](https://tympanus.net/codrops/2024/12/19/crafting-a-dreamy-particle-effect-with-three-js-and-gpgpu/)

---

### 2️⃣ Spline 3D 交互集成

#### 方案 A: Spline 独立场景（推荐）
```javascript
// 使用 Spline Runtime 加载模型
import { Application } from '@splinetool/runtime';

const canvas = document.getElementById('canvas3d');
const spline = new Application(canvas);
await spline.load('scene.splinecode');

// 获取 Spline 对象进行交互
const heart = spline.findObjectByName('Heart');
heart.rotation.y += 0.01;
```

#### 方案 B: Spline 导出 + Three.js 集成
```javascript
// Spline 导出为 glTF/GLB 格式
// 使用 GLTFLoader 加载到 Three.js

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

const loader = new GLTFLoader();
loader.load('heart-from-spline.glb', (gltf) => {
  scene.add(gltf.scene);
  // 自定义动画逻辑
});
```

---

### 3️⃣ 动画系统设计

#### GSAP 动画时间轴
```javascript
const timeline = gsap.timeline({ repeat: -1 });

timeline
  .to(particles.position, {
    x: '+=random(-5, 5)',
    y: '+=random(-5, 5)',
    z: '+=random(-5, 5)',
    duration: 2,
    ease: 'power2.inOut',
    stagger: {
      amount: 1.5,
      from: 'center'
    }
  })
  .to(scene.rotation, {
    y: Math.PI * 2,
    duration: 10,
    ease: 'none'
  }, 0);
```

#### 交互动画
- **鼠标悬停**: 粒子扩散/聚拢
- **点击触发**: 心跳脉冲效果
- **滚动控制**: 场景旋转/缩放
- **移动端**: 陀螺仪控制视角

---

## 📂 项目架构

### 目录结构
```
heart/
├── public/
│   ├── models/          # Spline 导出的 3D 模型
│   ├── textures/        # 粒子纹理素材
│   └── favicon.ico
├── src/
│   ├── shaders/         # GLSL Shader 代码
│   │   ├── particles.vert
│   │   └── particles.frag
│   ├── components/      # 3D 组件模块
│   │   ├── ParticleHeart.ts
│   │   ├── SplineIntegration.ts
│   │   └── PostProcessing.ts
│   ├── utils/           # 工具函数
│   │   ├── heartPath.ts
│   │   └── gpuCompute.ts
│   ├── main.ts          # 入口文件
│   ├── scene.ts         # 场景配置
│   └── style.css
├── tests/               # 测试文件
│   ├── particle.test.ts
│   └── animation.test.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 📦 依赖包清单

### package.json 完整配置
```json
{
  "name": "heartcode",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "deploy": "npm run build && gh-pages -d dist",
    "test": "vitest"
  },
  "dependencies": {
    "three": "^0.160.0",
    "gsap": "^3.12.5",
    "@splinetool/runtime": "^1.0.0"
  },
  "devDependencies": {
    "vite": "^5.0.11",
    "typescript": "^5.3.3",
    "@types/three": "^0.160.0",
    "gh-pages": "^6.1.1",
    "vitest": "^1.2.0",
    "lil-gui": "^0.19.1"
  }
}
```

---

## 🗓️ 开发计划（TDD 流程）

### 阶段 1: 基础设施搭建（第1天）
- [x] ✅ 完成技术调研
- [x] ✅ 编写项目计划
- [ ] 🟡 初始化项目结构
  ```bash
  npm create vite@latest heartcode -- --template vanilla-ts
  cd heartcode
  npm install three gsap @splinetool/runtime
  npm install -D @types/three gh-pages vitest
  ```
- [ ] 🟡 配置 TypeScript + Vite
- [ ] 🟡 设置 Git 仓库关联
  ```bash
  git init
  git remote add origin https://github.com/gegej1/heartCode.git
  ```

### 阶段 2: Three.js 基础场景（第2-3天）

#### 🔴 TDD - 红阶段（先写测试）
```typescript
// tests/scene.test.ts
describe('Three.js Scene Setup', () => {
  test('应该创建场景、相机、渲染器', () => {
    const { scene, camera, renderer } = createScene();
    expect(scene).toBeInstanceOf(THREE.Scene);
    expect(camera).toBeInstanceOf(THREE.PerspectiveCamera);
    expect(renderer).toBeInstanceOf(THREE.WebGLRenderer);
  });

  test('渲染器应该正确设置像素比', () => {
    const { renderer } = createScene();
    expect(renderer.getPixelRatio()).toBe(window.devicePixelRatio);
  });
});
```

#### 🟢 绿阶段（实现代码）
- [ ] 创建 Three.js 场景
- [ ] 配置透视相机
- [ ] 初始化 WebGL 渲染器
- [ ] 添加环境光/点光源
- [ ] 实现响应式窗口调整

#### 🔵 重构阶段
- [ ] 抽离场景配置为独立模块
- [ ] 优化渲染循环性能

### 阶段 3: 粒子系统实现（第4-6天）

#### 🔴 TDD - 红阶段
```typescript
// tests/particles.test.ts
describe('Particle Heart System', () => {
  test('应该从SVG路径生成正确数量的粒子', () => {
    const particles = createHeartParticles({ count: 1000 });
    expect(particles.geometry.attributes.position.count).toBe(1000);
  });

  test('粒子应该均匀分布在心形路径上', () => {
    const particles = createHeartParticles();
    const positions = particles.geometry.attributes.position.array;
    // 验证粒子分布统计特征
    expect(calculateDistributionVariance(positions)).toBeLessThan(0.1);
  });

  test('粒子材质应该支持透明和颜色混合', () => {
    const material = createParticleMaterial();
    expect(material.transparent).toBe(true);
    expect(material.blending).toBe(THREE.AdditiveBlending);
  });
});
```

#### 🟢 绿阶段
- [ ] 方案选择：SVG 路径法 或 GPGPU 法
- [ ] 实现心形路径生成算法
- [ ] 创建粒子几何体
- [ ] 配置粒子材质（纹理/颜色/大小）
- [ ] 添加粒子到场景

#### 🔵 重构阶段
- [ ] 优化粒子数量（性能测试）
- [ ] 实现 LOD（距离细节层次）

### 阶段 4: GSAP 动画系统（第7-8天）

#### 🔴 TDD - 红阶段
```typescript
// tests/animation.test.ts
describe('GSAP Animation System', () => {
  test('粒子应该按时间轴从中心扩散', async () => {
    const timeline = createParticleTimeline();
    timeline.play();

    await waitForAnimation(1000); // 等待1秒
    const positions = getParticlePositions();
    expect(calculateSpreadRadius(positions)).toBeGreaterThan(0);
  });

  test('动画应该支持无限循环', () => {
    const timeline = createParticleTimeline({ repeat: -1 });
    expect(timeline.repeat()).toBe(-1);
  });
});
```

#### 🟢 绿阶段
- [ ] 创建 GSAP Timeline
- [ ] 实现粒子扩散动画
- [ ] 添加随机延迟/持续时间
- [ ] 场景旋转动画
- [ ] 缓动函数优化

#### 🔵 重构阶段
- [ ] 提取动画配置为常量
- [ ] 实现动画预设系统

### 阶段 5: Spline 集成（第9-10天）

#### 🔴 TDD - 红阶段
```typescript
// tests/spline.test.ts
describe('Spline Integration', () => {
  test('应该成功加载Spline场景', async () => {
    const spline = await loadSplineScene('scene.splinecode');
    expect(spline).toBeDefined();
  });

  test('应该能获取并控制Spline对象', async () => {
    const spline = await loadSplineScene('scene.splinecode');
    const heart = spline.findObjectByName('Heart');
    expect(heart).toBeDefined();
    expect(heart.rotation).toBeDefined();
  });
});
```

#### 🟢 绿阶段
- [ ] **选项 A**: 使用 Spline 设计 3D 心形模型
  - 在 https://app.spline.design 创建模型
  - 导出 `.splinecode` 文件
  - 使用 Spline Runtime 加载
- [ ] **选项 B**: Spline 导出为 GLB 格式
  - 使用 GLTFLoader 加载
  - 整合到 Three.js 场景

#### 🔵 重构阶段
- [ ] 优化模型加载性能
- [ ] 添加加载进度条

### 阶段 6: 交互功能（第11-12天）

#### 🔴 TDD - 红阶段
```typescript
// tests/interaction.test.ts
describe('User Interaction', () => {
  test('鼠标移动应该更新交互坐标', () => {
    const handler = new InteractionHandler();
    simulateMouseMove(100, 200);
    expect(handler.mousePosition).toEqual({ x: 100, y: 200 });
  });

  test('点击应该触发心跳动画', () => {
    const handler = new InteractionHandler();
    const animationSpy = vi.fn();
    handler.on('click', animationSpy);
    simulateClick();
    expect(animationSpy).toHaveBeenCalled();
  });
});
```

#### 🟢 绿阶段
- [ ] 实现鼠标跟踪系统
- [ ] Raycasting 鼠标拾取
- [ ] 点击触发心跳效果
- [ ] 滚动控制场景缩放
- [ ] 移动端触摸支持

#### 🔵 重构阶段
- [ ] 统一交互事件管理器
- [ ] 添加防抖节流优化

### 阶段 7: 视觉增强（第13-14天）

#### 🔴 TDD - 红阶段
```typescript
// tests/postprocessing.test.ts
describe('Post Processing Effects', () => {
  test('应该应用Bloom发光效果', () => {
    const composer = createPostProcessing();
    const bloomPass = composer.passes.find(p => p instanceof UnrealBloomPass);
    expect(bloomPass).toBeDefined();
  });
});
```

#### 🟢 绿阶段
- [ ] 添加 Bloom 后处理（发光效果）
- [ ] 实现粒子拖尾效果
- [ ] 颜色渐变动画
- [ ] 背景渐变/星空效果

#### 🔵 重构阶段
- [ ] 后处理效果可配置化
- [ ] 性能监控面板

---

## 🚀 部署方案

### GitHub Pages 部署流程

#### 方案 A: 自动部署（推荐）
```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  build-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

#### 方案 B: 手动部署
```bash
# 构建项目
npm run build

# 使用 gh-pages 部署
npm run deploy
```

### Vite 配置（GitHub Pages 路径修正）
```typescript
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/heartCode/', // 仓库名称
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true
  },
  server: {
    open: true,
    port: 3000
  }
});
```

### 部署检查清单
- [ ] ✅ 构建产物在 `dist/` 目录
- [ ] ✅ GitHub Pages 设置为 `gh-pages` 分支
- [ ] ✅ 自定义域名配置（可选）
- [ ] ✅ HTTPS 启用
- [ ] ✅ 访问测试: `https://gegej1.github.io/heartCode/`

---

## 🧪 测试策略

### 单元测试
```bash
# 运行所有测试
npm test

# 监听模式
npm test -- --watch

# 覆盖率报告
npm test -- --coverage
```

### 性能测试
- [ ] FPS 监控（目标: 60fps）
- [ ] 内存使用监控（目标: <200MB）
- [ ] 加载时间测试（目标: <3s）

### 兼容性测试
- [ ] Chrome/Edge (最新版本)
- [ ] Firefox (最新版本)
- [ ] Safari (最新版本)
- [ ] 移动端浏览器

---

## ⚡ 性能优化方案

### 渲染优化
```javascript
// 1. 使用 Object Pooling 减少 GC
const particlePool = new ObjectPool(ParticleSystem, 10);

// 2. 限制粒子数量
const MAX_PARTICLES = isMobile() ? 5000 : 20000;

// 3. 使用 InstancedMesh（大量相同物体）
const instancedParticles = new THREE.InstancedMesh(
  geometry,
  material,
  10000
);

// 4. 动态降级
if (fps < 30) {
  reduceParticleCount();
  disablePostProcessing();
}
```

### 加载优化
```javascript
// 1. 延迟加载重型资源
const loadHeavyAssets = () => {
  return Promise.all([
    loadSplineModel(),
    loadTextures(),
    loadShaders()
  ]);
};

// 2. 压缩纹理
const texture = textureLoader.load('particle.png');
texture.minFilter = THREE.LinearFilter; // 避免生成 mipmap

// 3. 使用 WebP 格式
<link rel="preload" href="particle.webp" as="image">
```

---

## 📚 参考资源

### 官方文档
- [Three.js 官方文档](https://threejs.org/docs/)
- [GSAP 文档](https://greensock.com/docs/)
- [Spline 学习中心](https://spline.design/tutorials)
- [Vite 配置指南](https://vitejs.dev/config/)

### 核心教程
- [Three.js Journey - 粒子系统](https://threejs-journey.com/lessons/particles)
- [Codrops - GPGPU 粒子效果](https://tympanus.net/codrops/2024/12/19/crafting-a-dreamy-particle-effect-with-three-js-and-gpgpu/)
- [Coding Stella - 心形动画教程](https://codingstella.com/how-to-create-heart-animation-using-html-css-and-js/)

### GitHub 示例项目
- [John-Weak/threejs-particles-heart](https://github.com/John-Weak/threejs-particles-heart)
- [MattSchroyer/heart](https://github.com/MattSchroyer/heart)

### 调试工具
- [Spector.js](https://spector.babylonjs.com/) - WebGL 调试
- [Stats.js](https://github.com/mrdoob/stats.js/) - FPS 监控
- [lil-gui](https://lil-gui.georgealways.com/) - 参数调试面板

---

## 🎯 成功标准

### 功能完成度
- [x] ✅ 基础 Three.js 场景渲染
- [ ] 🟡 心形粒子系统
- [ ] 🟡 GSAP 动画效果
- [ ] 🟡 Spline 模型集成
- [ ] 🟡 用户交互功能
- [ ] 🟡 视觉增强效果
- [ ] 🟡 响应式适配
- [ ] 🟡 GitHub Pages 部署

### 性能指标
| 指标 | 目标值 | 当前值 | 状态 |
|------|--------|--------|------|
| FPS | ≥60 | - | ⏳ |
| 加载时间 | ≤3s | - | ⏳ |
| 内存占用 | ≤200MB | - | ⏳ |
| 粒子数量 | 10000+ | - | ⏳ |

### 用户体验
- [ ] 流畅的动画过渡
- [ ] 直观的交互反馈
- [ ] 优雅的加载动画
- [ ] 移动端友好

---

## 🔄 迭代计划

### MVP 版本 (v1.0) - 第 1 周
- ✅ 基础粒子系统
- ✅ 简单心跳动画
- ✅ GitHub Pages 部署

### 增强版本 (v1.1) - 第 2 周
- ⏳ Spline 3D 模型集成
- ⏳ 高级交互功能
- ⏳ 后处理特效

### 优化版本 (v1.2) - 后续
- 🔮 GPGPU 粒子系统
- 🔮 VR/AR 支持
- 🔮 音频可视化联动

---

## 📞 问题排查

### 常见问题

#### Q1: 部署后页面空白
```javascript
// 检查 Vite base 配置
// vite.config.ts
base: '/heartCode/' // 必须匹配仓库名称
```

#### Q2: 粒子不显示
```javascript
// 检查相机位置和粒子坐标系
camera.position.z = 5;
particles.position.set(0, 0, 0);
```

#### Q3: 性能卡顿
```javascript
// 减少粒子数量或禁用后处理
const particleCount = isMobile() ? 3000 : 10000;
composer.enabled = !isMobile();
```

---

## 🎨 设计资源

### 配色方案
```css
/* 主题色 */
--primary: #FF1744;      /* 爱心红 */
--secondary: #FF4081;    /* 粉红 */
--accent: #00BCD4;       /* 青色光晕 */
--bg-dark: #0A0A0A;      /* 深色背景 */
--glow: #FF69B4;         /* 霓虹光 */
```

### 粒子纹理推荐
- [Particle Pack](https://www.kenney.nl/assets/particle-pack) (免费)
- [Textures.com](https://www.textures.com/) (部分免费)

---

## ✅ 下一步行动

1. **立即执行**:
   ```bash
   npm create vite@latest heartcode -- --template vanilla-ts
   cd heartcode
   npm install three gsap @splinetool/runtime
   git init
   git remote add origin https://github.com/gegej1/heartCode.git
   ```

2. **开始开发**:
   - 按照 TDD 流程（红-绿-重构）
   - 每完成一个阶段提交代码
   - 持续集成测试

3. **定期检查**:
   - 每日 FPS 性能测试
   - 每周浏览器兼容性测试
   - 每个阶段完成后部署预览

---

**文档版本**: v1.0
**最后更新**: 2025-11-10
**作者**: Claude Code
**状态**: ✅ 调研完成，准备开发

---

🚀 **准备好开始了吗？告诉我你想从哪个阶段开始！**
