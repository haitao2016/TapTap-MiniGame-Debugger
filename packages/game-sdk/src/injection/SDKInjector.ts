export class SDKInjector {
  generateInjectionScript(): string {
    return `
(function() {
  if (window.__TAP_DEBUGGER__) {
    console.warn('TapTap Debugger SDK already loaded');
    return;
  }

  window.__TAP_DEBUGGER__ = {
    version: '1.0.0',
    initialized: false,
    collectors: {},
    server: null
  };

  console.log('TapTap Debugger SDK injected');
})();
`;
  }

  getIntegrationCode(): string {
    return `
import { TapTapDebuggerSDK } from '@taptap/debugger-sdk';

const debuggerSDK = new TapTapDebuggerSDK();

debuggerSDK.init({
  port: 9527,
  autoStart: true
});
`;
  }

  injectIntoGame(gameWindow: any): void {
    const script = this.generateInjectionScript();
    if (gameWindow && gameWindow.eval) {
      gameWindow.eval(script);
    }
  }

  getQuickStartGuide(): string {
    return `
# TapTap Debugger SDK 快速开始

## 1. 安装
npm install @taptap/debugger-sdk

## 2. 集成
import { TapTapDebuggerSDK } from '@taptap/debugger-sdk';
const debuggerSDK = new TapTapDebuggerSDK();
debuggerSDK.init({ port: 9527 });

## 3. 连接调试器
打开 TapTap Debugger 应用,连接到 ws://localhost:9527

## 4. 开始调试
查看日志、监控性能、追踪网络请求
`;
  }
}