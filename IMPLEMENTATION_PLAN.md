# 🎯 Priority 1 & 2 实现计划

**开始时间**: 2025-11-10 01:30
**目标**: 实现交互增强 + WebGL Shader 发光特效 + 主题切换

---

## 📋 总体架构设计

```
src/
├── components/
│   ├── scene.ts           ✅ 已完成
│   ├── particles.ts       ✅ 已完成
│   ├── animations.ts      ✅ 已完成
│   ├── interactions.ts    🆕 交互系统
│   ├── shaders.ts         🆕 Shader 系统
│   ├── themes.ts          🆕 主题系统
│   └── controls.ts        🆕 UI 控制面板
└── main.ts                🔄 集成所有功能
```

---

## 🎮 Priority 1: 交互系统设计

### 1.1 功能需求

#### 鼠标悬停效果
```typescript
interface HoverEffect {
  // 鼠标位置检测
  detectMouse(x: number, y: number): void;

  // 粒子飞散效果
  scatterParticles(center: Vector3, radius: number): void;

  // 恢复效果
  resetParticles(): void;
}
```

**实现方案**:
- 使用 Raycaster 检测鼠标与粒子系统的交互
- 计算鼠标周围一定半径内的粒子
- 对这些粒子应用排斥力（反向位移）
- 使用 GSAP 动画平滑过渡

#### 点击爆炸效果
```typescript
interface ClickEffect {
  // 触发爆炸
  triggerExplosion(position: Vector3): void;

  // 粒子向外扩散
  explodeParticles(particles: Particle[]): void;

  // 重新聚拢成心形
  regatherParticles(): void;
}
```

**实现方案**:
- 点击时记录所有粒子的原始位置
- 计算每个粒子从中心向外的方向向量
- 应用爆炸力（速度衰减）
- 2秒后自动重新聚拢到原位置

#### 拖拽跟随效果
```typescript
interface DragEffect {
  // 开始拖拽
  startDrag(position: Vector3): void;

  // 拖拽中
  onDrag(position: Vector3): void;

  // 结束拖拽
  endDrag(): void;
}
```

**实现方案**:
- 拖拽时在鼠标位置创建"吸引点"
- 周围粒子受到吸引力影响
- 松开后粒子回到原位

### 1.2 核心数据结构

```typescript
// 粒子扩展信息
interface ParticleData {
  originalPosition: Vector3;  // 原始位置
  currentPosition: Vector3;   // 当前位置
  velocity: Vector3;          // 速度
  force: Vector3;             // 受力
  mass: number;               // 质量
}

// 交互配置
interface InteractionConfig {
  enabled: boolean;
  hoverRadius: number;        // 悬停影响半径
  scatterForce: number;       // 飞散力度
  explosionForce: number;     // 爆炸力度
  dragForce: number;          // 拖拽力度
  returnSpeed: number;        // 回归速度
}
```

---

## ✨ Priority 2: Shader 系统设计

### 2.1 自定义 Shader Material

替换当前的 `PointsMaterial`，使用 `ShaderMaterial` 实现高级效果。

#### Vertex Shader
```glsl
// 顶点着色器
attribute float size;
attribute vec3 customColor;

varying vec3 vColor;
varying float vAlpha;

uniform float time;

void main() {
  vColor = customColor;

  // 粒子大小随时间脉动
  float pulse = sin(time * 2.0) * 0.2 + 1.0;

  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = size * pulse * (300.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;

  // Alpha 随距离衰减
  vAlpha = 1.0 - (length(mvPosition.xyz) / 10.0);
}
```

#### Fragment Shader - 发光效果
```glsl
// 片段着色器 - 发光粒子
varying vec3 vColor;
varying float vAlpha;

void main() {
  // 圆形粒子
  vec2 center = gl_PointCoord - vec2(0.5);
  float dist = length(center);

  if (dist > 0.5) discard;

  // 发光效果：中心亮，边缘柔和
  float glow = 1.0 - smoothstep(0.0, 0.5, dist);
  glow = pow(glow, 2.0);  // 增强中心亮度

  // 外发光
  float outerGlow = 1.0 - smoothstep(0.3, 0.5, dist);
  outerGlow *= 0.5;

  vec3 finalColor = vColor * (glow + outerGlow);
  float finalAlpha = vAlpha * (glow + outerGlow * 0.3);

  gl_FragColor = vec4(finalColor, finalAlpha);
}
```

### 2.2 高级效果

#### 粒子尾迹
```glsl
// 在 Vertex Shader 中添加速度信息
attribute vec3 velocity;
varying vec3 vVelocity;

void main() {
  vVelocity = velocity;
  // ... 其他代码
}

// 在 Fragment Shader 中根据速度拉伸粒子
void main() {
  float speed = length(vVelocity);

  // 根据速度方向拉伸粒子形状
  vec2 stretch = vec2(1.0, 1.0 + speed * 0.5);
  vec2 coord = (gl_PointCoord - 0.5) / stretch + 0.5;

  // ... 发光计算
}
```

#### 霓虹材质
```glsl
// Fragment Shader - 霓虹效果
uniform float time;

void main() {
  // ... 基础发光计算

  // 霓虹脉冲
  float neonPulse = sin(time * 3.0) * 0.3 + 0.7;

  // HSL 色彩循环
  float hue = fract(time * 0.1 + dist);
  vec3 neonColor = hsv2rgb(vec3(hue, 1.0, 1.0));

  vec3 finalColor = mix(vColor, neonColor, 0.3) * neonPulse;

  gl_FragColor = vec4(finalColor, finalAlpha);
}
```

### 2.3 性能优化

```typescript
// 使用 InstancedBufferGeometry 提升性能
class OptimizedParticleSystem {
  // 批量更新粒子属性
  updateParticles(deltaTime: number) {
    const positions = this.geometry.attributes.position.array;
    const velocities = this.geometry.attributes.velocity.array;

    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;

      // 更新位置
      positions[i3] += velocities[i3] * deltaTime;
      positions[i3 + 1] += velocities[i3 + 1] * deltaTime;
      positions[i3 + 2] += velocities[i3 + 2] * deltaTime;
    }

    this.geometry.attributes.position.needsUpdate = true;
  }
}
```

---

## 🎨 主题系统设计

### 3.1 主题配置

```typescript
interface Theme {
  name: string;
  displayName: string;
  colors: {
    primary: Color;
    secondary: Color;
    background: Color;
    glow: Color;
  };
  particleSize: number;
  glowIntensity: number;
  animationSpeed: number;
}

// 预设主题
const THEMES: Record<string, Theme> = {
  classic: {
    name: 'classic',
    displayName: '经典红心',
    colors: {
      primary: new Color(0xff1744),
      secondary: new Color(0xff69b4),
      background: new Color(0x0a0a0a),
      glow: new Color(0xff1744)
    },
    particleSize: 0.08,
    glowIntensity: 1.0,
    animationSpeed: 1.0
  },

  ocean: {
    name: 'ocean',
    displayName: '海洋之心',
    colors: {
      primary: new Color(0x00bfff),
      secondary: new Color(0x1e90ff),
      background: new Color(0x001a33),
      glow: new Color(0x00ffff)
    },
    particleSize: 0.08,
    glowIntensity: 1.5,
    animationSpeed: 0.8
  },

  sunset: {
    name: 'sunset',
    displayName: '日落余晖',
    colors: {
      primary: new Color(0xff6b35),
      secondary: new Color(0xf7931e),
      background: new Color(0x1a0a0a),
      glow: new Color(0xff4500)
    },
    particleSize: 0.09,
    glowIntensity: 1.2,
    animationSpeed: 1.0
  },

  purple: {
    name: 'purple',
    displayName: '紫梦幻境',
    colors: {
      primary: new Color(0x9c27b0),
      secondary: new Color(0xe91e63),
      background: new Color(0x0d0014),
      glow: new Color(0xda00ff)
    },
    particleSize: 0.08,
    glowIntensity: 1.8,
    animationSpeed: 1.2
  },

  rainbow: {
    name: 'rainbow',
    displayName: '彩虹之心',
    colors: {
      primary: new Color(0xff0000),
      secondary: new Color(0x00ff00),
      background: new Color(0x0a0a0a),
      glow: new Color(0xffffff)
    },
    particleSize: 0.1,
    glowIntensity: 2.0,
    animationSpeed: 1.5
  },

  cyber: {
    name: 'cyber',
    displayName: '赛博朋克',
    colors: {
      primary: new Color(0x00ff9f),
      secondary: new Color(0xff00ff),
      background: new Color(0x0a0014),
      glow: new Color(0x00ffff)
    },
    particleSize: 0.07,
    glowIntensity: 2.5,
    animationSpeed: 1.3
  }
};
```

### 3.2 主题管理器

```typescript
class ThemeManager {
  private currentTheme: Theme;
  private particleSystem: Points;
  private scene: Scene;

  constructor(particleSystem: Points, scene: Scene) {
    this.particleSystem = particleSystem;
    this.scene = scene;
    this.currentTheme = THEMES.classic;
  }

  // 切换主题（带过渡动画）
  switchTheme(themeName: string, duration: number = 1.5) {
    const newTheme = THEMES[themeName];
    if (!newTheme) return;

    // 使用 GSAP 平滑过渡颜色
    const material = this.particleSystem.material as ShaderMaterial;

    gsap.to(material.uniforms.colorStart.value, {
      r: newTheme.colors.primary.r,
      g: newTheme.colors.primary.g,
      b: newTheme.colors.primary.b,
      duration
    });

    gsap.to(material.uniforms.colorEnd.value, {
      r: newTheme.colors.secondary.r,
      g: newTheme.colors.secondary.g,
      b: newTheme.colors.secondary.b,
      duration
    });

    // 切换背景色
    gsap.to(this.scene.background as Color, {
      r: newTheme.colors.background.r,
      g: newTheme.colors.background.g,
      b: newTheme.colors.background.b,
      duration
    });

    this.currentTheme = newTheme;
  }

  // 获取所有主题列表
  getThemes(): Theme[] {
    return Object.values(THEMES);
  }
}
```

---

## 🎛️ UI 控制面板设计

### 4.1 控制面板布局

```html
<div id="controls-panel">
  <div class="controls-header">
    <h3>💖 心形控制台</h3>
    <button id="toggle-panel">▼</button>
  </div>

  <div class="controls-body">
    <!-- 主题选择 -->
    <section class="control-section">
      <h4>🎨 主题</h4>
      <div class="theme-buttons">
        <button class="theme-btn active" data-theme="classic">经典红心</button>
        <button class="theme-btn" data-theme="ocean">海洋之心</button>
        <button class="theme-btn" data-theme="sunset">日落余晖</button>
        <button class="theme-btn" data-theme="purple">紫梦幻境</button>
        <button class="theme-btn" data-theme="rainbow">彩虹之心</button>
        <button class="theme-btn" data-theme="cyber">赛博朋克</button>
      </div>
    </section>

    <!-- 动画控制 -->
    <section class="control-section">
      <h4>🎬 动画</h4>
      <div class="animation-buttons">
        <button id="play-heartbeat">心跳</button>
        <button id="play-breathing">呼吸</button>
        <button id="play-explosion">爆炸</button>
        <button id="pause-all">暂停</button>
      </div>
    </section>

    <!-- 交互设置 -->
    <section class="control-section">
      <h4>🎮 交互</h4>
      <label>
        <input type="checkbox" id="enable-hover" checked>
        鼠标悬停效果
      </label>
      <label>
        <input type="checkbox" id="enable-click" checked>
        点击爆炸效果
      </label>
      <label>
        力度: <input type="range" id="force-slider" min="0.1" max="2" step="0.1" value="1">
        <span id="force-value">1.0</span>
      </label>
    </section>

    <!-- 粒子设置 -->
    <section class="control-section">
      <h4>✨ 粒子</h4>
      <label>
        数量: <input type="range" id="particle-count" min="1000" max="10000" step="500" value="3000">
        <span id="count-value">3000</span>
      </label>
      <label>
        大小: <input type="range" id="particle-size" min="0.05" max="0.15" step="0.01" value="0.08">
        <span id="size-value">0.08</span>
      </label>
      <label>
        发光: <input type="range" id="glow-intensity" min="0.5" max="3" step="0.1" value="1">
        <span id="glow-value">1.0</span>
      </label>
    </section>
  </div>
</div>
```

### 4.2 样式设计

```css
#controls-panel {
  position: fixed;
  top: 20px;
  right: 20px;
  width: 320px;
  background: rgba(10, 10, 10, 0.9);
  border: 1px solid rgba(255, 23, 68, 0.3);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(255, 23, 68, 0.2);
  font-family: 'Segoe UI', sans-serif;
  color: #ffffff;
  transition: transform 0.3s ease;
  z-index: 1000;
}

.controls-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 23, 68, 0.2);
}

.theme-buttons {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.theme-btn {
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  color: #ffffff;
  cursor: pointer;
  transition: all 0.3s ease;
}

.theme-btn:hover {
  background: rgba(255, 23, 68, 0.3);
  border-color: rgba(255, 23, 68, 0.6);
  transform: translateY(-2px);
}

.theme-btn.active {
  background: rgba(255, 23, 68, 0.5);
  border-color: rgba(255, 23, 68, 0.8);
  box-shadow: 0 0 20px rgba(255, 23, 68, 0.4);
}
```

---

## 📝 TDD 开发流程

### Phase 1: 交互系统 (Day 1)

#### 红阶段
1. 编写 `tests/interactions.test.ts`
   - MouseInteraction 类测试
   - Raycaster 检测测试
   - 粒子飞散效果测试
   - 爆炸重组测试

#### 绿阶段
2. 实现 `src/components/interactions.ts`
   - MouseInteraction 类
   - 粒子数据管理
   - 力场计算
   - GSAP 动画集成

#### 集成
3. 更新 `src/main.ts`
   - 集成交互系统
   - 添加事件监听

---

### Phase 2: Shader 系统 (Day 1-2)

#### 红阶段
1. 编写 `tests/shaders.test.ts`
   - ShaderMaterial 创建测试
   - Uniform 更新测试
   - 性能测试

#### 绿阶段
2. 实现 `src/components/shaders.ts`
   - Vertex Shader
   - Fragment Shader (发光效果)
   - ShaderMaterial 工厂函数

#### 集成
3. 更新粒子系统使用自定义 Shader

---

### Phase 3: 主题系统 (Day 2)

#### 红阶段
1. 编写 `tests/themes.test.ts`
   - Theme 配置测试
   - ThemeManager 测试
   - 颜色过渡测试

#### 绿阶段
2. 实现 `src/components/themes.ts`
   - Theme 接口和配置
   - ThemeManager 类
   - 颜色过渡动画

---

### Phase 4: UI 控制面板 (Day 2)

#### 实现
1. 创建 `src/components/controls.ts`
   - ControlPanel 类
   - 事件绑定
   - 状态管理

2. 创建 `src/styles/controls.css`
   - 控制面板样式
   - 响应式设计
   - 动画效果

---

## 🎯 验收标准

### 交互功能
- ✅ 鼠标悬停时粒子飞散，移开后恢复
- ✅ 点击时粒子爆炸，2秒后重组
- ✅ 拖拽时粒子跟随鼠标
- ✅ 触摸设备支持

### Shader 效果
- ✅ 粒子有明显的发光效果
- ✅ 粒子边缘柔和过渡
- ✅ 60fps 流畅运行
- ✅ 支持 10000+ 粒子不卡顿

### 主题系统
- ✅ 6种预设主题
- ✅ 主题切换有平滑过渡（1.5秒）
- ✅ 背景色同步切换
- ✅ 主题配置可扩展

### UI 控制面板
- ✅ 控制面板可展开/收起
- ✅ 主题按钮有高亮状态
- ✅ 滑块实时更新数值
- ✅ 移动端适配良好

---

## 📊 预期成果

### 视觉效果
- 🌟 电影级粒子发光效果
- 🌟 6种不同风格主题
- 🌟 流畅的交互反馈
- 🌟 专业的控制面板 UI

### 技术指标
- ⚡ 60fps 稳定帧率
- ⚡ 支持 10000+ 粒子
- ⚡ 内存占用 < 100MB
- ⚡ 首屏加载 < 2s

### 代码质量
- ✅ 100% TypeScript 类型覆盖
- ✅ 90%+ 测试覆盖率
- ✅ TDD 开发流程
- ✅ 完整文档注释

---

**准备开始实现！** 🚀
