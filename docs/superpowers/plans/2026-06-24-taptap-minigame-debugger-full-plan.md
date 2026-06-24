# TapTap MiniGame Debugger 完整开发计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 完成 TapTap 小游戏调试器的全部四阶段开发,实现 PC 端可用的完整调试工具,并为移动端预留扩展能力。

**Architecture:** 采用 Monorepo 架构,核心逻辑 TypeScript 跨平台共享,PC 端 Electron + React,游戏端 SDK 通过 WebSocket 实时通信。

**Tech Stack:** TypeScript, Electron, React, WebSocket (ws), Jest, Lerna, Webpack

**Current Status:** 项目骨架已搭建(core / game-sdk / electron-app 三端基础结构),类型定义和核心模块类已创建,测试文件已存在。需完善实现、通过测试、完成集成、补充剩余阶段模块。

---

## 总览:四阶段路线图

| 阶段 | 主题 | 工期 | 核心交付物 |
|------|------|------|-----------|
| 第一阶段 | 调试核心模块完善与集成 | 2 周 | 可运行的日志/性能/网络调试工具,Electron 端可连接游戏 SDK |
| 第二阶段 | 存储与数据模块 | 1.5 周 | 本地存储、数据导出、云存档对接 |
| 第三阶段 | 构建与发布模块 | 1 周 | 游戏包构建、版本管理、发布流程 |
| 第四阶段 | 文档与帮助 + Demo | 1 周 | API 文档、开发指南、示例游戏、最佳实践 |

---

## 文件结构总览

```
taptap-minigame-debugger/
├── packages/
│   ├── core/                          # 共享核心逻辑(已有骨架)
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── logger/            # ✅ 已有 - 待完善验证
│   │   │   │   ├── performance/       # ✅ 已有 - 待完善验证
│   │   │   │   ├── network/           # ✅ 已有 - 待完善验证
│   │   │   │   ├── storage/           # ⏳ 第二阶段新增
│   │   │   │   └── builder/           # ⏳ 第三阶段新增
│   │   │   ├── communication/         # ✅ 已有 - 待完善验证
│   │   │   ├── errors/                # ✅ 已有 - 待完善验证
│   │   │   ├── types/                 # ✅ 已有 - 待扩展
│   │   │   └── index.ts               # ✅ 已有
│   │   └── tests/                     # ✅ 已有 - 待补充
│   ├── game-sdk/                      # 游戏端 SDK(已有骨架)
│   │   ├── src/
│   │   │   ├── injection/             # ✅ 已有 - 待完善
│   │   │   ├── collectors/            # ✅ 已有 - 待完善
│   │   │   └── communication/         # ✅ 已有 - 待完善
│   │   └── tests/                     # ⏳ 待新增
│   ├── electron-app/                  # PC 端(已有骨架)
│   │   ├── src/
│   │   │   ├── main/                  # ✅ 已有 - 待完善
│   │   │   └── renderer/              # ✅ 已有 - 待完善
│   │   └── tests/                     # ⏳ 待新增
│   └── mobile-app/                    # ⏳ 后续阶段
├── examples/
│   └── demo-game/                     # ⏳ 第四阶段新增
├── docs/
│   ├── api/                           # ⏳ 第四阶段新增
│   ├── guides/                        # ⏳ 第四阶段新增
│   └── best-practices/                # ⏳ 第四阶段新增
└── tools/
    └── build-scripts/                 # ⏳ 第三阶段新增
```

---

# 第一阶段:调试核心模块完善与集成(2 周)

**目标:** 让日志、性能、网络三大核心模块在 Electron 端和游戏 SDK 端真正跑通,实现端到端调试。

---

## Task 1: 核心模块代码审查与修复

**Files:**
- Verify: `packages/core/src/modules/logger/*.ts`
- Verify: `packages/core/src/modules/performance/*.ts`
- Verify: `packages/core/src/modules/network/*.ts`
- Verify: `packages/core/src/communication/*.ts`
- Verify: `packages/core/src/errors/*.ts`
- Test: `packages/core/tests/`

- [ ] **Step 1: 安装依赖并尝试构建 core 包**

```bash
cd /workspace
npm install
cd packages/core
npm run build
```

Expected: TypeScript 编译通过,生成 `dist/` 目录

- [ ] **Step 2: 运行现有测试,标记失败用例**

```bash
cd packages/core
npm test
```

Expected: 列出所有失败测试,记录失败原因

- [ ] **Step 3: 修复类型定义不匹配**

检查各模块类型引用一致性,确保:
- `LogStats` 接口名与类名不冲突(接口加 `I` 前缀或重命名)
- `NetworkFilterOptions` / `NetworkStats` 在 types 中正确导出
- `PerformanceAlert` / `PerformanceReport` 类型完整

- [ ] **Step 4: 修复 LogExporter.download 方法的平台兼容**

`LogExporter.download` 使用了浏览器 DOM API,在 Node.js 环境不可用。
添加平台检测,Node.js 环境下抛出友好错误或写入文件:

```typescript
// 在 LogExporter.ts 中
download(content: string, filename: string, format: 'json' | 'csv' | 'txt'): void {
  if (typeof document !== 'undefined') {
    // 浏览器环境
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  } else if (typeof require !== 'undefined') {
    // Node.js 环境
    const fs = require('fs');
    const path = require('path');
    fs.writeFileSync(path.join(process.cwd(), `${filename}.${format}`), content);
  } else {
    throw new Error('Unsupported environment for download');
  }
}
```

- [ ] **Step 5: 修复 NetworkInterceptor 的 XHR 拦截逻辑**

当前 XHR 拦截使用 `_method` / `_url` 等自定义属性,需要确保类型兼容。
补充 `XMLHttpRequest` 接口扩展声明:

```typescript
declare global {
  interface XMLHttpRequest {
    _method?: string;
    _url?: string;
  }
}
```

- [ ] **Step 6: 验证所有 core 测试通过**

```bash
cd packages/core
npm test
```

Expected: 全部测试通过,覆盖率 >= 80%

- [ ] **Step 7: 提交修复**

```bash
git add packages/core/
git commit -m "fix(core): fix type mismatches and platform compatibility issues"
```

---

## Task 2: 完善 Game SDK 各模块实现

**Files:**
- Verify/Modify: `packages/game-sdk/src/collectors/LogCollectorSDK.ts`
- Verify/Modify: `packages/game-sdk/src/collectors/PerformanceCollectorSDK.ts`
- Verify/Modify: `packages/game-sdk/src/collectors/NetworkCollectorSDK.ts`
- Verify/Modify: `packages/game-sdk/src/injection/SDKInjector.ts`
- Verify/Modify: `packages/game-sdk/src/communication/DataTransmitter.ts`
- Create: `packages/game-sdk/tests/collectors.test.ts`
- Create: `packages/game-sdk/tests/communication.test.ts`

- [ ] **Step 1: 读取当前各 SDK 收集器实现**

检查以下文件的实际内容与完整度:
- `LogCollectorSDK.ts` - 是否真正 hook 了 console 方法
- `PerformanceCollectorSDK.ts` - 是否实现了 FPS/内存/CPU 采集
- `NetworkCollectorSDK.ts` - 是否对接了 NetworkInterceptor
- `DataTransmitter.ts` - 是否将采集数据通过 WebSocket 发出

- [ ] **Step 2: 完善 LogCollectorSDK**

确保实现了:
- 劫持 `console.log/warn/error/debug`
- 自动生成 LogEntry 对象(id/timestamp/source)
- 支持暂停/恢复收集
- 通过 DataTransmitter 发送日志

```typescript
// LogCollectorSDK.ts 核心结构
export class LogCollectorSDK {
  private originalConsole: Record<string, Function> = {};
  private isRunning = false;
  private transmitter: DataTransmitter;

  start(): void {
    if (this.isRunning) return;
    this.originalConsole.log = console.log;
    this.originalConsole.warn = console.warn;
    this.originalConsole.error = console.error;
    this.originalConsole.debug = console.debug;

    (['log', 'warn', 'error', 'debug'] as const).forEach(level => {
      console[level] = (...args: any[]) => {
        this.originalConsole[level].apply(console, args);
        const logEntry = this.createLogEntry(level, args);
        this.transmitter.sendLog(logEntry);
      };
    });
    this.isRunning = true;
  }

  stop(): void { /* 恢复原始 console */ }

  private createLogEntry(level: string, args: any[]): LogEntry {
    return {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
      level: level as LogLevel,
      message: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '),
      source: 'game-runtime',
      stack: level === 'error' ? new Error().stack : undefined
    };
  }
}
```

- [ ] **Step 3: 完善 PerformanceCollectorSDK**

确保实现了:
- FPS 计算(基于 requestAnimationFrame)
- 内存采集(performance.memory 或估算)
- 定时采样并上报
- 可配置采样频率

```typescript
// PerformanceCollectorSDK.ts 核心结构
export class PerformanceCollectorSDK {
  private isRunning = false;
  private frameCount = 0;
  private lastFpsTime = 0;
  private currentFps = 0;
  private sampleInterval: number = 1000;
  private timer: number | null = null;
  private transmitter: DataTransmitter;
  private rafId: number | null = null;

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.startFpsCounter();
    this.timer = window.setInterval(() => this.sample(), this.sampleInterval);
  }

  private startFpsCounter(): void {
    const loop = () => {
      this.frameCount++;
      const now = performance.now();
      if (now - this.lastFpsTime >= 1000) {
        this.currentFps = Math.round(this.frameCount * 1000 / (now - this.lastFpsTime));
        this.frameCount = 0;
        this.lastFpsTime = now;
      }
      if (this.isRunning) {
        this.rafId = requestAnimationFrame(loop);
      }
    };
    this.rafId = requestAnimationFrame(loop);
  }

  private sample(): void {
    const memory = (performance as any).memory || { usedJSHeapSize: 0, totalJSHeapSize: 0, jsHeapSizeLimit: 0 };
    const metrics: PerformanceMetrics = {
      fps: this.currentFps,
      memory: {
        used: memory.usedJSHeapSize / 1024 / 1024,
        total: memory.totalJSHeapSize / 1024 / 1024,
        limit: memory.jsHeapSizeLimit / 1024 / 1024
      },
      cpu: 0, // 浏览器端无法直接获取 CPU,留空或估算
      renderTime: 0,
      networkLatency: 0,
      timestamp: Date.now()
    };
    this.transmitter.sendPerformance(metrics);
  }

  stop(): void { /* 停止定时器和 RAF */ }
}
```

- [ ] **Step 4: 完善 NetworkCollectorSDK**

确保实现了:
- 启动/停止网络拦截
- 将拦截到的请求通过 transmitter 发送
- 过滤内部调试通信请求

- [ ] **Step 5: 完善 DataTransmitter**

确保实现了:
- 与 WebSocketServer 对接
- 发送日志、性能、网络数据
- 消息队列缓存(连接断开时)
- 连接恢复后补发

- [ ] **Step 6: 编写 SDK 单元测试**

创建 `packages/game-sdk/tests/collectors.test.ts`:
- 测试 LogCollectorSDK 能劫持 console 并生成 LogEntry
- 测试 PerformanceCollectorSDK 能正确计算 FPS
- 测试 DataTransmitter 的消息队列机制

- [ ] **Step 7: 构建并测试 game-sdk**

```bash
cd packages/game-sdk
npm run build
npm test
```

Expected: 构建通过,测试通过

- [ ] **Step 8: 提交 game-sdk 完善**

```bash
git add packages/game-sdk/
git commit -m "feat(sdk): complete SDK collectors and data transmission"
```

---

## Task 3: 完善 Electron 端 UI 与核心逻辑对接

**Files:**
- Modify: `packages/electron-app/src/renderer/hooks/useWebSocket.ts` (新建)
- Modify: `packages/electron-app/src/renderer/hooks/useLogger.ts` (新建)
- Modify: `packages/electron-app/src/renderer/hooks/usePerformance.ts` (新建)
- Modify: `packages/electron-app/src/renderer/hooks/useNetwork.ts` (新建)
- Modify: `packages/electron-app/src/renderer/components/LogViewer.tsx`
- Modify: `packages/electron-app/src/renderer/components/PerformanceMonitor.tsx`
- Modify: `packages/electron-app/src/renderer/components/NetworkPanel.tsx`
- Modify: `packages/electron-app/src/renderer/screens/LogScreen.tsx`
- Modify: `packages/electron-app/src/renderer/screens/PerformanceScreen.tsx`
- Modify: `packages/electron-app/src/renderer/screens/NetworkScreen.tsx`
- Modify: `packages/electron-app/src/main/ipc.ts`
- Modify: `packages/electron-app/src/styles/main.css`

- [ ] **Step 1: 创建 useWebSocket hook**

创建 `packages/electron-app/src/renderer/hooks/useWebSocket.ts`:
- 封装 WebSocketClient 的连接/断开/重连逻辑
- 暴露 isConnected, connect, disconnect, sendMessage
- 管理消息回调注册

```typescript
import { useState, useEffect, useCallback, useRef } from 'react';
import { WebSocketClient, Message, MessageType } from '@taptap/debugger-core';

export function useWebSocket() {
  const clientRef = useRef<WebSocketClient>(new WebSocketClient());
  const [isConnected, setIsConnected] = useState(false);
  const [url, setUrl] = useState('ws://localhost:9527');
  const handlersRef = useRef<Map<MessageType, Set<Function>>>(new Map());

  const connect = useCallback(async (targetUrl?: string) => {
    const connectUrl = targetUrl || url;
    try {
      await clientRef.current.connect({ url: connectUrl, reconnect: true });
      setIsConnected(true);
      setUrl(connectUrl);
      clientRef.current.onMessage(handleMessage);
    } catch (e) {
      console.error('Connect failed:', e);
    }
  }, [url]);

  const disconnect = useCallback(() => {
    clientRef.current.close();
    setIsConnected(false);
  }, []);

  const handleMessage = (msg: Message) => {
    const handlers = handlersRef.current.get(msg.type);
    handlers?.forEach(h => h(msg.payload));
  };

  const on = useCallback((type: MessageType, handler: Function) => {
    if (!handlersRef.current.has(type)) {
      handlersRef.current.set(type, new Set());
    }
    handlersRef.current.get(type)!.add(handler);
    return () => handlersRef.current.get(type)!.delete(handler);
  }, []);

  return { isConnected, url, connect, disconnect, on, send: clientRef.current.send.bind(clientRef.current) };
}
```

- [ ] **Step 2: 创建 useLogger hook**

创建 `packages/electron-app/src/renderer/hooks/useLogger.ts`:
- 管理日志列表状态
- 对接 LogCollector / LogFilter / LogStats
- 提供过滤、搜索、导出方法

- [ ] **Step 3: 创建 usePerformance hook**

创建 `packages/electron-app/src/renderer/hooks/usePerformance.ts`:
- 管理性能指标历史
- 计算统计数据(平均/峰值/最低)
- 检测告警

- [ ] **Step 4: 创建 useNetwork hook**

创建 `packages/electron-app/src/renderer/hooks/useNetwork.ts`:
- 管理请求列表
- 提供过滤、重放、统计功能

- [ ] **Step 5: 完善 LogViewer 组件**

`packages/electron-app/src/renderer/components/LogViewer.tsx`:
- 实时滚动的日志列表
- 按级别着色(info=灰, warn=黄, error=红, debug=蓝)
- 显示时间戳、来源、消息内容
- 支持展开查看堆栈
- 顶部工具栏:级别过滤、搜索框、清空、导出按钮

- [ ] **Step 6: 完善 PerformanceMonitor 组件**

`packages/electron-app/src/renderer/components/PerformanceMonitor.tsx`:
- FPS 实时数字显示 + 趋势小图
- 内存使用进度条
- CPU 使用率显示
- 告警提示区域(红色闪烁)
- 历史数据曲线图(使用简单 Canvas 或 CSS)

- [ ] **Step 7: 完善 NetworkPanel 组件**

`packages/electron-app/src/renderer/components/NetworkPanel.tsx`:
- 请求列表(URL、方法、状态码、耗时)
- 点击请求查看详情(请求头、响应体)
- 顶部过滤栏(方法过滤、状态过滤、搜索)
- 重放按钮、Mock 按钮

- [ ] **Step 8: 整合 App.tsx,实现数据联通**

修改 `packages/electron-app/src/renderer/App.tsx`:
- 使用 useWebSocket 管理连接
- 将连接状态、日志数据、性能数据、网络数据通过 props 或 context 下发
- 实现真正的 WebSocket 消息分发到各模块

- [ ] **Step 9: 完善样式**

`packages/electron-app/src/renderer/styles/main.css`:
- 深色主题(调试工具惯例)
- 清晰的面板分割线
- 统一的字体和间距
- 响应式布局

- [ ] **Step 10: 验证 Electron 构建**

```bash
cd packages/electron-app
npm run build
```

Expected: 主进程和渲染进程均构建成功

- [ ] **Step 11: 提交 Electron 端完善**

```bash
git add packages/electron-app/
git commit -m "feat(electron): connect UI with core logic via hooks and real data"
```

---

## Task 4: 集成测试与端到端验证

**Files:**
- Create: `packages/core/tests/integration.test.ts` (已有,待完善)
- Create: `examples/demo-game/index.html` (先做简易版用于测试)
- Create: `tests/e2e/connection.test.ts`

- [ ] **Step 1: 完善 core 集成测试**

`packages/core/tests/integration.test.ts`:
- 测试 LogCollector + LogFilter 串联
- 测试 PerformanceCollector + PerformanceAnalyzer 串联
- 测试 MessageHandler 消息路由到各模块

- [ ] **Step 2: 创建简易 Demo 游戏(用于 E2E 测试)**

创建 `examples/demo-game/index.html`:
- 一个简单的 Canvas 动画(产生 FPS 数据)
- 几个按钮(产生日志)
- 一个发送请求的按钮(产生网络请求)
- 内嵌 game-sdk 脚本

```html
<!DOCTYPE html>
<html>
<head><title>Demo Game</title></head>
<body>
  <h1>Demo Game for Debugger</h1>
  <canvas id="game" width="400" height="300"></canvas>
  <div>
    <button onclick="doLog()">打日志</button>
    <button onclick="doError()">抛错误</button>
    <button onclick="doRequest()">发请求</button>
  </div>
  <script src="../../packages/game-sdk/dist/index.js"></script>
  <script>
    // 初始化 SDK
    const sdk = new TapTapDebuggerSDK();
    sdk.init({ port: 9527 });

    // 动画循环
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    let x = 0;
    function animate() {
      ctx.clearRect(0, 0, 400, 300);
      ctx.fillRect(x, 100, 50, 50);
      x = (x + 2) % 400;
      requestAnimationFrame(animate);
    }
    animate();

    function doLog() { console.log('User clicked log button', Date.now()); }
    function doError() { console.error('Test error', new Error('Something went wrong')); }
    function doRequest() { fetch('https://httpbin.org/get').then(r => r.json()).then(console.log); }
  </script>
</body>
</html>
```

- [ ] **Step 3: 手动 E2E 验证流程**

1. 构建 game-sdk: `cd packages/game-sdk && npm run build`
2. 用浏览器打开 `examples/demo-game/index.html`
3. 启动 Electron 应用
4. 在 Electron 中连接 `ws://localhost:9527`
5. 验证:日志实时出现、性能数据更新、网络请求可捕获

- [ ] **Step 4: 编写自动化 E2E 测试(简化版)**

创建 `tests/e2e/connection.test.ts`:
- 启动 WebSocketServer
- 用 WebSocketClient 连接
- 发送各类消息,验证接收
- 模拟断开重连

- [ ] **Step 5: 运行全部测试,确保覆盖率达标**

```bash
cd /workspace
npm test
```

Expected: 所有测试通过,core 包覆盖率 >= 80%

- [ ] **Step 6: 提交集成测试与 Demo**

```bash
git add packages/core/tests/integration.test.ts examples/demo-game/ tests/e2e/
git commit -m "test: add integration tests and demo game for E2E validation"
```

---

## Task 5: 第一阶段收尾与质量把关

**Files:**
- Modify: `README.md`
- Create: `docs/CHANGES_PHASE1.md` (不主动创建,仅在需要时)

- [ ] **Step 1: 运行完整构建流程**

```bash
cd /workspace
npm run build
```

Expected: 所有包构建成功

- [ ] **Step 2: 运行完整测试**

```bash
npm test
```

Expected: 全部通过

- [ ] **Step 3: 更新 README,标注第一阶段完成**

在 README 的开发计划部分,标记第一阶段为 ✅ 已完成。

- [ ] **Step 4: 第一阶段验收检查清单**

- [ ] 日志实时捕获和展示正常
- [ ] 性能数据准确采集
- [ ] 网络请求完整拦截
- [ ] WebSocket 连接稳定(含自动重连)
- [ ] Electron 端 UI 功能完整
- [ ] 游戏端 SDK 可注入使用
- [ ] 单元测试覆盖率 >= 80%
- [ ] 构建全部通过

- [ ] **Step 5: 提交阶段收尾**

```bash
git add README.md
git commit -m "docs: mark phase 1 complete in README"
git tag v0.1.0-phase1
```

---

# 第二阶段:存储与数据模块(1.5 周)

**目标:** 实现本地持久化存储、数据导出、云存档对接功能。

---

## Task 6: 存储管理模块(core 端)

**Files:**
- Create: `packages/core/src/types/StorageEntry.ts`
- Create: `packages/core/src/modules/storage/StorageManager.ts`
- Create: `packages/core/src/modules/storage/LocalStorageAdapter.ts`
- Create: `packages/core/src/modules/storage/IndexedDBAdapter.ts`
- Create: `packages/core/src/modules/storage/CloudStorageAdapter.ts`
- Create: `packages/core/src/modules/storage/index.ts`
- Test: `packages/core/tests/modules/storage.test.ts`

- [ ] **Step 1: 定义存储相关类型**

`packages/core/src/types/StorageEntry.ts`:
```typescript
export interface StorageEntry {
  key: string;
  value: any;
  timestamp: number;
  size: number;
  type: 'log' | 'performance' | 'network' | 'custom';
}

export interface StorageOptions {
  maxSize?: number; // 最大存储字节
  maxItems?: number; // 最大条目数
  ttl?: number; // 存活时间(毫秒)
}

export interface StorageStats {
  totalItems: number;
  totalSize: number;
  byType: Record<string, number>;
}
```

在 `types/index.ts` 中导出。

- [ ] **Step 2: 编写存储模块测试**

`packages/core/tests/modules/storage.test.ts`:
- 测试 LocalStorageAdapter 的 CRUD
- 测试 StorageManager 的统一接口
- 测试 TTL 过期清理
- 测试容量限制和自动淘汰

- [ ] **Step 3: 实现 LocalStorageAdapter**

基于浏览器 localStorage 或 Node.js 的文件系统:
- 自动检测环境
- 统一的 get/set/remove/clear 接口
- 支持 JSON 序列化

- [ ] **Step 4: 实现 IndexedDBAdapter(浏览器端)**

基于 IndexedDB 的大容量存储:
- 用于存储大量历史日志和性能数据
- 支持按时间范围查询
- 支持分页加载

- [ ] **Step 5: 实现 CloudStorageAdapter(骨架)**

云存档对接的抽象层:
- 定义 upload/download/list/delete 接口
- 预留 TapTap 云服务对接位置
- 当前阶段提供 Mock 实现

- [ ] **Step 6: 实现 StorageManager 统一门面**

`StorageManager` 统一管理各适配器:
- 自动选择最优存储方案
- 内存 + 持久化双层缓存
- 统一的查询接口
- 数据导出能力

- [ ] **Step 7: 创建模块导出文件并更新 index.ts**

`packages/core/src/modules/storage/index.ts` + 更新 `core/src/index.ts`

- [ ] **Step 8: 运行测试验证**

```bash
cd packages/core
npm test tests/modules/storage.test.ts
```

Expected: 全部通过

- [ ] **Step 9: 提交存储模块**

```bash
git add packages/core/src/modules/storage packages/core/src/types/StorageEntry.ts packages/core/tests/modules/storage.test.ts packages/core/src/index.ts
git commit -m "feat(core): add storage management module"
```

---

## Task 7: 数据导出功能完善

**Files:**
- Modify: `packages/core/src/modules/logger/LogExporter.ts`
- Create: `packages/core/src/modules/performance/PerformanceExporter.ts`
- Create: `packages/core/src/modules/network/NetworkExporter.ts`
- Create: `packages/core/src/modules/storage/DataExporter.ts`

- [ ] **Step 1: 统一各模块的导出接口**

为性能、网络模块添加 Exporter 类:
- 支持 JSON / CSV / TXT 格式
- 支持按时间范围导出
- 支持导出到文件(浏览器下载 / Node.js 写文件)

- [ ] **Step 2: 实现 DataExporter 统一导出入口**

`DataExporter` 支持:
- 导出全部数据(日志+性能+网络)
- 按会话(session)导出
- 生成带摘要的导出包
- 导出文件命名规范

- [ ] **Step 3: Electron 端添加导出 UI**

在各面板工具栏添加「导出」按钮:
- 选择格式(下拉)
- 选择时间范围
- 进度提示
- 成功/失败反馈

- [ ] **Step 4: 编写导出功能测试**

测试各格式导出的内容正确性。

- [ ] **Step 5: 提交导出功能**

```bash
git add packages/core/src/modules/ packages/electron-app/src/renderer/
git commit -m "feat: add data export functionality for all modules"
```

---

## Task 8: 云存档对接(对接 TapTap 云服务)

**Files:**
- Create: `packages/core/src/modules/storage/TapCloudAdapter.ts`
- Modify: `packages/game-sdk/src/collectors/CloudSyncCollector.ts`
- Modify: `packages/electron-app/src/renderer/screens/StorageScreen.tsx`

- [ ] **Step 1: 实现 TapCloudAdapter**

基于 TapSDK v4 的云存档接口:
- 上传存档数据
- 下载存档数据
- 列出存档列表
- 删除存档
- 进度回调

- [ ] **Step 2: 游戏 SDK 端添加云同步功能**

游戏运行时可自动/手动同步存档到云端。

- [ ] **Step 3: Electron 端添加存储管理面板**

新的「存储」面板:
- 本地存储使用量统计
- 云存档列表
- 上传/下载/删除按钮
- 同步状态显示

- [ ] **Step 4: 测试与验证**

使用 Mock TapSDK 进行测试验证。

- [ ] **Step 5: 提交云存档功能**

```bash
git add packages/ packages/electron-app/
git commit -m "feat: add cloud storage integration"
```

---

## Task 9: 第二阶段收尾

- [ ] **Step 1: 运行全部测试**
- [ ] **Step 2: 运行全部构建**
- [ ] **Step 3: 更新 README 标记第二阶段**
- [ ] **Step 4: 打 tag v0.2.0-phase2**

---

# 第三阶段:构建与发布模块(1 周)

**目标:** 提供小游戏打包构建、版本管理、发布流程自动化工具。

---

## Task 10: 游戏包构建工具

**Files:**
- Create: `packages/core/src/modules/builder/GameBuilder.ts`
- Create: `packages/core/src/modules/builder/BuildConfig.ts`
- Create: `packages/core/src/modules/builder/index.ts`
- Create: `packages/core/tests/modules/builder.test.ts`
- Create: `tools/build-scripts/build-game.js`

- [ ] **Step 1: 定义构建配置类型**

`BuildConfig.ts`:
```typescript
export interface BuildConfig {
  entry: string;           // 入口文件
  outputDir: string;       // 输出目录
  minify: boolean;         // 是否压缩
  sourceMap: boolean;      // 是否生成 sourcemap
  platform: 'taptap' | 'h5' | 'wechat'; // 目标平台
  version: string;         // 版本号
  appId: string;           // TapTap 小游戏 ID
  assets: string[];        // 资源文件列表
  plugins: string[];       // 插件列表
}
```

- [ ] **Step 2: 实现 GameBuilder 核心类**

`GameBuilder.ts`:
- 读取构建配置
- 打包 JS/CSS/HTML(使用 esbuild 或 rollup)
- 处理资源文件(图片、音频等)
- 生成 manifest.json
- 生成版本信息文件
- 输出构建报告

- [ ] **Step 3: 实现 CLI 构建脚本**

`tools/build-scripts/build-game.js`:
- 命令行参数解析
- 读取配置文件
- 调用 GameBuilder
- 输出构建结果

- [ ] **Step 4: 编写构建模块测试**

用示例项目测试构建流程。

- [ ] **Step 5: 提交构建模块**

```bash
git add packages/core/src/modules/builder tools/build-scripts/
git commit -m "feat(builder): add game package build tool"
```

---

## Task 11: 版本管理系统

**Files:**
- Create: `packages/core/src/modules/builder/VersionManager.ts`
- Create: `packages/core/src/modules/builder/ChangelogGenerator.ts`

- [ ] **Step 1: 实现 VersionManager**

功能:
- 语义化版本号管理(major/minor/patch)
- 版本历史记录
- 版本对比(差异检查)
- 版本回滚支持

- [ ] **Step 2: 实现 ChangelogGenerator**

功能:
- 基于 Git commit 生成变更日志
- 分类显示(feat/fix/docs 等)
- 支持自定义模板

- [ ] **Step 3: Electron 端添加构建发布面板**

新的「构建」面板:
- 构建配置表单
- 构建进度显示
- 版本历史列表
- 发布按钮

- [ ] **Step 4: 提交版本管理**

```bash
git add packages/ packages/electron-app/
git commit -m "feat(builder): add version management and changelog"
```

---

## Task 12: 发布流程自动化

**Files:**
- Create: `packages/core/src/modules/builder/Publisher.ts`
- Create: `tools/build-scripts/publish-game.js`

- [ ] **Step 1: 实现 Publisher**

功能:
- 打包产物上传(对接 TapTap 开放平台)
- 发布状态跟踪
- 灰度发布配置
- 回滚操作

- [ ] **Step 2: 实现发布 CLI 脚本**

- [ ] **Step 3: Electron 端完善发布功能**

- [ ] **Step 4: 测试与验证**

- [ ] **Step 5: 提交发布模块**

```bash
git add packages/ tools/
git commit -m "feat(builder): add publish automation"
```

---

## Task 13: 第三阶段收尾

- [ ] **Step 1: 运行全部测试**
- [ ] **Step 2: 运行全部构建**
- [ ] **Step 3: 更新 README 标记第三阶段**
- [ ] **Step 4: 打 tag v0.3.0-phase3**

---

# 第四阶段:文档与帮助 + Demo 完善(1 周)

**目标:** 产出完整的文档体系和可运行的示例游戏,让开发者能上手使用。

---

## Task 14: API 文档生成

**Files:**
- Create: `docs/api/logger-api.md`
- Create: `docs/api/performance-api.md`
- Create: `docs/api/network-api.md`
- Create: `docs/api/storage-api.md`
- Create: `docs/api/builder-api.md`
- Create: `docs/api/sdk-api.md`

- [ ] **Step 1: 为 core 模块编写 API 文档**

每个模块一份文档,包含:
- 模块概述
- 类/接口列表
- 构造函数参数
- 方法签名与说明
- 类型定义
- 使用示例

- [ ] **Step 2: 为 game-sdk 编写 API 文档**

重点说明:
- 初始化方法
- 配置选项
- 生命周期管理
- 注意事项

- [ ] **Step 3: 提交 API 文档**

```bash
git add docs/api/
git commit -m "docs: add API documentation for all modules"
```

---

## Task 15: 开发指南与教程

**Files:**
- Create: `docs/guides/installation.md`
- Create: `docs/guides/integration.md`
- Create: `docs/guides/usage.md`
- Create: `docs/guides/faq.md`

- [ ] **Step 1: 安装指南**

- 环境要求
- npm 安装方式
- 直接下载方式
- 常见安装问题

- [ ] **Step 2: 集成指南**

- 游戏端 SDK 集成步骤
- 调试器端使用步骤
- 连接配置说明
- 常见集成问题排查

- [ ] **Step 3: 使用指南**

- 日志功能使用详解
- 性能分析使用详解
- 网络监控使用详解
- 数据导出与云存档
- 构建与发布流程

- [ ] **Step 4: FAQ**

收集常见问题与解答。

- [ ] **Step 5: 提交指南文档**

```bash
git add docs/guides/
git commit -m "docs: add developer guides and tutorials"
```

---

## Task 16: 最佳实践与示例

**Files:**
- Create: `docs/best-practices/performance-optimization.md`
- Create: `docs/best-practices/debugging-tips.md`
- Create: `docs/best-practices/sdk-integration-patterns.md`
- Enhance: `examples/demo-game/`

- [ ] **Step 1: 性能优化最佳实践**

- 常见性能瓶颈识别
- FPS 优化技巧
- 内存管理建议
- 网络请求优化

- [ ] **Step 2: 调试技巧**

- 高效使用日志
- 性能问题定位流程
- 网络问题排查步骤
- BUG 复现与定位技巧

- [ ] **Step 3: SDK 集成模式**

- 不同游戏引擎的集成方式(Cocos/Laya/EGRET/原生 H5)
- 生产环境 vs 开发环境切换
- 条件加载 SDK 的最佳实践

- [ ] **Step 4: 完善 Demo 游戏**

`examples/demo-game/`:
- 增加更多游戏元素(音效、UI、场景切换)
- 增加 SDK 功能演示按钮
- 增加 README 说明如何运行
- 覆盖所有调试功能的演示

- [ ] **Step 5: 提交最佳实践与 Demo**

```bash
git add docs/best-practices/ examples/demo-game/
git commit -m "docs: add best practices and enhance demo game"
```

---

## Task 17: 第四阶段收尾与项目总验收

**Files:**
- Modify: `README.md`
- Create: `CHANGELOG.md`

- [ ] **Step 1: 完善 README**

- 项目介绍
- 功能截图(文字描述)
- 快速开始
- 文档导航
- 贡献指南

- [ ] **Step 2: 创建 CHANGELOG.md**

汇总所有版本变更。

- [ ] **Step 3: 最终验收检查清单**

- [ ] 所有功能模块正常运行
- [ ] PC 端 Electron 应用完整可用
- [ ] 游戏端 SDK 可正常集成
- [ ] 性能指标达标(响应时间 < 100ms)
- [ ] 文档完整清晰
- [ ] 示例游戏可运行
- [ ] 单元测试覆盖率 >= 80%
- [ ] 构建流程通畅

- [ ] **Step 4: 打 tag v1.0.0**

```bash
git tag v1.0.0
```

---

# 后续扩展(非本期计划)

以下为设计文档中的后续方向,本期不实现:

1. **移动端应用** - React Native / Flutter 实现手机/平板端
2. **多语言支持** - i18n 国际化
3. **插件系统** - 第三方扩展能力
4. **团队协作** - 多人调试会话共享

---

# 附录:常用命令速查

| 命令 | 说明 |
|------|------|
| `npm install` | 安装根依赖 |
| `npm run bootstrap` | Lerna 安装所有包依赖 |
| `npm run build` | 构建所有包 |
| `npm test` | 运行所有测试 |
| `cd packages/core && npm test` | 只运行 core 测试 |
| `cd packages/electron-app && npm run dev` | 启动 Electron 开发模式 |
| `cd packages/electron-app && npm run build` | 构建 Electron 应用 |
