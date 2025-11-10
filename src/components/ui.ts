import { ThemeManager, PRESET_THEMES } from './themes';

/**
 * UI 控制面板管理器
 * 负责创建主题切换按钮和处理用户交互
 */
export class UIController {
  private themeManager: ThemeManager;
  private panel: HTMLElement;
  private toggleBtn: HTMLElement;
  private currentThemeNameEl: HTMLElement;
  private themeButtonsContainer: HTMLElement;
  private themeButtons: Map<string, HTMLButtonElement> = new Map();

  constructor(themeManager: ThemeManager) {
    this.themeManager = themeManager;

    // 获取 DOM 元素
    this.panel = document.getElementById('control-panel')!;
    this.toggleBtn = document.getElementById('toggle-panel')!;
    this.currentThemeNameEl = document.getElementById('current-theme-name')!;
    this.themeButtonsContainer = document.getElementById('theme-buttons')!;

    if (!this.panel || !this.toggleBtn || !this.currentThemeNameEl || !this.themeButtonsContainer) {
      console.error('UI 控制面板元素未找到');
      return;
    }

    // 初始化
    this.createThemeButtons();
    this.setupEventListeners();
    this.updateUI();

    console.log('🎮 UI 控制面板已初始化');
  }

  /**
   * 创建主题按钮
   */
  private createThemeButtons(): void {
    const themes = Object.keys(PRESET_THEMES);

    themes.forEach((themeName) => {
      const theme = PRESET_THEMES[themeName as keyof typeof PRESET_THEMES];
      const button = document.createElement('button');

      button.className = 'theme-btn';
      button.dataset.theme = themeName;
      button.textContent = theme.displayName;
      button.title = `切换到${theme.displayName}`;

      // 点击事件
      button.addEventListener('click', () => {
        this.switchTheme(themeName as keyof typeof PRESET_THEMES);
      });

      this.themeButtonsContainer.appendChild(button);
      this.themeButtons.set(themeName, button);
    });
  }

  /**
   * 设置事件监听
   */
  private setupEventListeners(): void {
    // 面板折叠/展开
    this.toggleBtn.addEventListener('click', () => {
      this.panel.classList.toggle('collapsed');
      this.toggleBtn.textContent = this.panel.classList.contains('collapsed') ? '+' : '−';
    });

    // 监听主题变化
    this.themeManager.onThemeChange(() => {
      this.updateUI();
    });

    // 监听过渡开始
    this.themeManager.onTransitionStart(() => {
      this.setButtonsDisabled(true);
    });

    // 监听过渡结束
    this.themeManager.onTransitionEnd(() => {
      this.setButtonsDisabled(false);
    });
  }

  /**
   * 切换主题
   */
  private async switchTheme(themeName: keyof typeof PRESET_THEMES): Promise<void> {
    try {
      await this.themeManager.switchTheme(themeName);
    } catch (error) {
      console.error('主题切换失败:', error);
    }
  }

  /**
   * 更新 UI 显示
   */
  private updateUI(): void {
    const currentTheme = this.themeManager.getCurrentTheme();
    const theme = PRESET_THEMES[currentTheme];

    // 更新当前主题名称
    this.currentThemeNameEl.textContent = theme.displayName;

    // 更新按钮激活状态
    this.themeButtons.forEach((button, themeName) => {
      if (themeName === currentTheme) {
        button.classList.add('active');
      } else {
        button.classList.remove('active');
      }
    });
  }

  /**
   * 设置所有按钮的禁用状态
   */
  private setButtonsDisabled(disabled: boolean): void {
    this.themeButtons.forEach((button) => {
      button.disabled = disabled;
    });
  }

  /**
   * 显示面板
   */
  show(): void {
    this.panel.style.display = 'block';
  }

  /**
   * 隐藏面板
   */
  hide(): void {
    this.panel.style.display = 'none';
  }

  /**
   * 销毁
   */
  destroy(): void {
    this.themeButtons.clear();
    this.themeButtonsContainer.innerHTML = '';
  }
}
