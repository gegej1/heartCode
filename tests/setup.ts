/**
 * Vitest 测试环境设置
 */

// 模拟 window.devicePixelRatio
Object.defineProperty(window, 'devicePixelRatio', {
  writable: true,
  configurable: true,
  value: 2
});

// 模拟 window.innerWidth 和 innerHeight
Object.defineProperty(window, 'innerWidth', {
  writable: true,
  configurable: true,
  value: 1024
});

Object.defineProperty(window, 'innerHeight', {
  writable: true,
  configurable: true,
  value: 768
});

// 模拟 requestAnimationFrame
let rafId = 0;
global.requestAnimationFrame = (callback: FrameRequestCallback): number => {
  return setTimeout(() => callback(Date.now()), 16) as unknown as number;
};

global.cancelAnimationFrame = (id: number): void => {
  clearTimeout(id);
};

// 模拟 WebGL 上下文（完整版本）
HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, contextId: string) {
  if (contextId === 'webgl' || contextId === 'webgl2') {
    const gl = {
      canvas: this,
      drawingBufferWidth: 300,
      drawingBufferHeight: 150,
      VERSION: 0x1F02,
      DEPTH_BUFFER_BIT: 0x00000100,
      STENCIL_BUFFER_BIT: 0x00000400,
      COLOR_BUFFER_BIT: 0x00004000,
      getParameter: function(param: number) {
        if (param === this.VERSION) return 'WebGL 1.0';
        if (param === 0x8B8C) return 16; // MAX_VERTEX_UNIFORM_VECTORS
        if (param === 0x8DFD) return 16; // MAX_TEXTURE_IMAGE_UNITS
        if (param === 0x8872) return 16; // MAX_FRAGMENT_UNIFORM_VECTORS
        return 1;
      },
      getExtension: () => null,
      getShaderPrecisionFormat: () => ({
        precision: 23,
        rangeMin: 127,
        rangeMax: 127
      }),
      enable: () => {},
      disable: () => {},
      clear: () => {},
      clearColor: () => {},
      clearDepth: () => {},
      clearStencil: () => {},
      viewport: () => {},
      scissor: () => {},
      depthFunc: () => {},
      depthMask: () => {},
      depthRange: () => {},
      blendFunc: () => {},
      blendEquation: () => {},
      blendFuncSeparate: () => {},
      blendEquationSeparate: () => {},
      cullFace: () => {},
      frontFace: () => {},
      lineWidth: () => {},
      polygonOffset: () => {},
      pixelStorei: () => {},
      getContextAttributes: () => ({
        alpha: true,
        antialias: true,
        depth: true,
        failIfMajorPerformanceCaveat: false,
        powerPreference: 'default',
        premultipliedAlpha: true,
        preserveDrawingBuffer: false,
        stencil: true
      }),
      isContextLost: () => false,
      createProgram: () => ({}),
      createShader: () => ({}),
      shaderSource: () => {},
      compileShader: () => {},
      attachShader: () => {},
      linkProgram: () => {},
      useProgram: () => {},
      getProgramParameter: () => true,
      getShaderParameter: () => true,
      createBuffer: () => ({}),
      bindBuffer: () => {},
      bufferData: () => {},
      createTexture: () => ({}),
      bindTexture: () => {},
      texParameteri: () => {},
      texImage2D: () => {},
      createFramebuffer: () => ({}),
      bindFramebuffer: () => {},
      framebufferTexture2D: () => {},
      checkFramebufferStatus: () => 0x8CD5, // FRAMEBUFFER_COMPLETE
    };
    return gl as unknown as WebGLRenderingContext;
  }
  return null;
} as any;
