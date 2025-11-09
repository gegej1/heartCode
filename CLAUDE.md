# CLAUDE.md - HeartCode 项目指令

本文件为 Claude Code 提供项目指导和约束规范。

## 📋 项目概述

**项目名称**: HeartCode - 3D 交互爱心可视化系统
**技术方案**: Three.js 3D 爱心 + Spline 交互
**仓库地址**: https://github.com/gegej1/heartCode
**开发流程**: TDD（测试驱动开发）

## 🎯 核心开发约束

### 1. TDD 强制要求
**每个功能必须严格遵循 TDD 三步骤：**

1. **🔴 红阶段** - 先写失败的测试
   - 编写全面的测试用例
   - 运行测试确认全部失败
   - 提交测试代码

2. **🟢 绿阶段** - 编写最少代码让测试通过
   - 严禁修改已提交的测试
   - 只编写让测试通过的最小实现
   - 运行测试确认全部通过
   - 提交实现代码

3. **🔵 重构阶段** - 优化代码质量
   - 保持测试不变的前提下重构
   - 每次重构后运行测试确保通过

### 2. 任务记录强制要求

**❗ 重要：每完成一个任务必须立即记录到 TASK_LOG.md**

记录格式：
```markdown
### ✅ [任务名称] - YYYY-MM-DD HH:MM

**完成内容**:
- 具体完成的工作项1
- 具体完成的工作项2

**测试结果**:
- 测试通过情况

**Git 提交**:
- Commit ID: xxxxx

**下一步**:
- 待办事项
```

**记录时机**:
- ✅ 每完成一个 TDD 循环（红-绿-重构）
- ✅ 每次 Git 提交后
- ✅ 每个开发阶段完成后
- ✅ 每日开发结束时

### 3. Git 提交规范

```bash
# TDD 红阶段提交
git commit -m "test: 添加[功能名]测试用例（预期失败）"

# TDD 绿阶段提交
git commit -m "feat: 实现[功能名]，通过所有测试"

# 重构提交
git commit -m "refactor: 优化[模块名]代码结构"

# 所有提交必须包含
🤖 Generated with [Claude Code](https://claude.com/claude-code)
Co-Authored-By: Claude <noreply@anthropic.com>
```

### 4. 代码质量要求

- ✅ 仅完成用户明确要求的任务
- ✅ 创建文件/服务前先检测是否已存在
- ✅ 所有注释和文档使用中文
- ✅ TypeScript 严格模式
- ✅ 代码必须通过测试才能提交

## 🛠️ 技术栈

### 核心依赖
- **Three.js** v0.160.0 - 3D 渲染引擎
- **GSAP** v3.12.5 - 动画库
- **TypeScript** v5.3.3 - 类型安全
- **Vite** v5.0.11 - 构建工具

### 开发工具
- **Vitest** v1.2.0 - 测试框架
- **jsdom** - DOM 模拟环境
- **gh-pages** - GitHub Pages 部署

## 📦 开发命令

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
# 访问: http://localhost:3000/heartCode/

# 运行测试
npm test              # 单次运行
npm test -- --watch   # 监听模式
npm run test:ui       # UI 界面

# 构建生产版本
npm run build

# 部署到 GitHub Pages
npm run deploy
```

## 📂 项目结构

```
heart/
├── src/
│   ├── components/       # 3D 组件模块
│   │   └── scene.ts      # 场景创建
│   ├── utils/            # 工具函数
│   ├── shaders/          # GLSL Shader
│   ├── main.ts           # 入口文件
│   └── style.css         # 全局样式
├── tests/                # 测试文件
│   ├── *.test.ts         # 单元测试
│   └── setup.ts          # 测试环境配置
├── public/
│   └── textures/         # 纹理资源
├── TASK_LOG.md           # 📝 任务完成记录（必须更新）
├── PROJECT_PLAN.md       # 完整开发计划
└── README.md             # 项目文档
```

## 🎯 当前开发阶段

**阶段 1**: ✅ 基础设施搭建（已完成）
**阶段 2**: ✅ Three.js 基础场景（已完成）
**阶段 3**: 🔄 心形粒子系统（进行中）

详细计划见 [PROJECT_PLAN.md](./PROJECT_PLAN.md)

## 📊 开发状态

- **测试覆盖**: 10/10 passed ✓
- **Git 状态**: main 分支，已关联远程仓库
- **开发服务器**: 正常运行

## ⚠️ 重要提醒

1. **每完成任务必须更新 TASK_LOG.md** - 这是强制要求！
2. **严格遵循 TDD 流程** - 先测试，后实现
3. **测试未通过不得提交代码**
4. **使用中文编写所有注释和文档**

## 🔗 相关文档

- [PROJECT_PLAN.md](./PROJECT_PLAN.md) - 完整开发计划
- [TASK_LOG.md](./TASK_LOG.md) - 任务完成记录
- [README.md](./README.md) - 项目说明

---

**最后更新**: 2025-11-10
**维护者**: Claude Code
