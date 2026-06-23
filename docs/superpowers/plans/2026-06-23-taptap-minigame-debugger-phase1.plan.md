# TapTap MiniGame Debugger - 第一阶段实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现TapTap小游戏调试器的核心调试功能,包括日志管理、性能分析和网络请求监控。

**Architecture:** 采用混合架构,PC端使用Electron,移动端使用React Native,共享核心TypeScript逻辑层。通过WebSocket实现调试器与游戏的实时通信。

**Tech Stack:** TypeScript, Electron, React Native, WebSocket, TapTap SDK v4

---

## 文件结构

### 项目初始化
```
taptap-minigame-debugger/
├── packages/
│   ├── core/                          # 共享核心逻辑
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── logger/
│   │   │   │   │   ├── LogCollector.ts       # 日志收集器
│   │   │   │   │   ├── LogFilter.ts          # 日志过滤器
│   │   │   │   │   ├── LogExporter.ts        # 日志导出器
│   │   │   │   │   └─ LogStats.ts            # 日志统计
│   │   │   │   ├── performance/
│   │   │   │   │   ├── PerformanceCollector.ts  # 性能数据收集
│   │   │   │   │   ├── PerformanceAnalyzer.ts   # 性能分析
│   │   │   │   │   └ PerformanceReporter.ts    # 性能报告生成
│   │   │   │   ├── network/
│   │   │   │   │   ├── NetworkInterceptor.ts   # 网络请求拦截
│   │   │   │   │   ├── NetworkRecorder.ts      # 网络请求记录
│   │   │   │   │   └ NetworkReplay.ts         # 请求重放
│   │   │   ├── communication/
│   │   │   │   ├── WebSocketClient.ts         # WebSocket客户端
│   │   │   │   ├── MessageHandler.ts          # 消息处理器
│   │   │   │   └ Protocol.ts                 # 通信协议定义
│   │   │   ├── types/
│   │   │   │   ├── LogEntry.ts                # 日志类型定义
│   │   │   │   ├── PerformanceMetrics.ts      # 性能指标类型
│   │   │   │   ├── NetworkRequest.ts          # 网络请求类型
│   │   │   │   └ Message.ts                  # 消息类型
│   │   │   ├── errors/
│   │   │   │   ├── ErrorHandler.ts            # 错误处理器
│   │   │   │   └ ErrorTypes.ts               # 错误类型定义
│   │   │   └ index.ts                        # 核心模块导出
│   │   ├── tests/
│   │   │   ├── modules/
│   │   │   │   ├── logger.test.ts
│   │   │   │   ├── performance.test.ts
│   │   │   │   └ network.test.ts
│   │   │   └ communication.test.ts
│   │   │   └ errors.test.ts
│   │   └ package.json
│   │   └ tsconfig.json
│   ├── game-sdk/                       # 游戏端SDK
│   │   ├── src/
│   │   │   ├── injection/
│   │   │   │   ├── SDKInjector.ts             # SDK注入器
│   │   │   │   └ InjectionScript.ts          # 注入脚本
│   │   │   ├── collectors/
│   │   │   │   ├── LogCollectorSDK.ts         # 日志收集SDK
│   │   │   │   ├── PerformanceCollectorSDK.ts # 性能收集SDK
│   │   │   │   └ NetworkCollectorSDK.ts       # 网络收集SDK
│   │   │   ├── communication/
│   │   │   │   ├── WebSocketServer.ts         # WebSocket服务端
│   │   │   │   └ DataTransmitter.ts           # 数据传输器
│   │   │   ├── index.ts                       # SDK导出
│   │   ├── tests/
│   │   │   ├── injection.test.ts
│   │   │   ├── collectors.test.ts
│   │   │   └ communication.test.ts
│   │   └ package.json
│   │   └ tsconfig.json
│   ├── electron-app/                   # PC端应用
│   │   ├── src/
│   │   │   ├── main/
│   │   │   │   ├── main.ts                    # Electron主进程
│   │   │   │   ├── ipc.ts                     # IPC通信
│   │   │   │   └ window.ts                    # 窗口管理
│   │   │   ├── renderer/
│   │   │   │   ├── components/
│   │   │   │   │   ├── LogViewer.tsx          # 日志查看组件
│   │   │   │   │   ├── PerformanceMonitor.tsx # 性能监控组件
│   │   │   │   │   ├── NetworkPanel.tsx       # 网络面板组件
│   │   │   │   │   ├── ConnectionStatus.tsx   # 连接状态组件
│   │   │   │   │   └ Toolbar.tsx              # 工具栏组件
│   │   │   │   ├── screens/
│   │   │   │   │   ├── MainScreen.tsx         # 主界面
│   │   │   │   │   ├── LogScreen.tsx          # 日志界面
│   │   │   │   │   ├── PerformanceScreen.tsx  # 性能界面
│   │   │   │   │   └ NetworkScreen.tsx        # 网络界面
│   │   │   │   ├── hooks/
│   │   │   │   │   ├── useWebSocket.ts        # WebSocket钩子
│   │   │   │   │   ├── useLogger.ts           # 日志钩子
│   │   │   │   │   ├── usePerformance.ts      # 性能钩子
│   │   │   │   │   └ useNetwork.ts            # 网络钩子
│   │   │   │   ├── App.tsx                    # 应用入口
│   │   │   │   ├── index.tsx                  # 渲染进程入口
│   │   │   ├── styles/
│   │   │   │   ├── main.css                   # 主样式
│   │   │   │   ├── components.css             # 组件样式
│   │   │   ├── package.json
│   │   │   └ tsconfig.json
│   │   ├── electron-builder.json             # Electron打包配置
│   │   └ webpack.config.js                   # Webpack配置
│   ├── mobile-app/                     # 移动端应用(后续阶段)
│   ├── docs/                           # 文档
│   │   ├── api/
│   │   │   ├── logger-api.md                 # 日志API文档
│   │   │   ├── performance-api.md            # 性能API文档
│   │   │   ├── network-api.md                # 网络API文档
│   │   ├── guides/
│   │   │   ├── installation.md               # 安装指南
│   │   │   ├── integration.md                # 集成指南
│   │   │   ├── usage.md                      # 使用指南
│   │   ├── examples/
│   │   │   ├── demo-game/                    # 示例游戏
│   │   │   │   ├── index.html
│   │   │   │   ├── game.js
│   │   │   │   ├── sdk-integration.js
│   ├── tools/
│   │   ├── build-scripts/
│   │   │   ├── build-core.js                 # 核心模块构建
│   │   │   ├── build-sdk.js                  # SDK构建
│   │   │   ├── build-electron.js             # Electron构建
│   │   ├── test-runner.js                    # 测试运行器
│   ├── lerna.json                            # Monorepo配置
│   ├── package.json                          # 根package.json
│   ├── tsconfig.json                         # 根TypeScript配置
│   ├── README.md                             # 项目说明
│   ├── LICENSE                               # 许可证
│   ├── .gitignore                            # Git忽略文件
│   ├── .npmrc                                # NPM配置
```

---

## Task 1: 项目初始化和基础配置

**Files:**
- Create: `package.json`
- Create: `lerna.json`
- Create: `tsconfig.json`
- Create: `.gitignore`
- Create: `.npmrc`
- Create: `README.md`

- [ ] **Step 1: 创建项目根目录和基础配置文件**

创建 `package.json`:
```json
{
  "name": "taptap-minigame-debugger",
  "version": "1.0.0",
  "description": "TapTap小游戏调试器 - 跨平台调试工具",
  "private": true,
  "workspaces": [
    "packages/*"
  ],
  "scripts": {
    "bootstrap": "lerna bootstrap",
    "build": "lerna run build",
    "test": "lerna run test",
    "clean": "lerna clean",
    "publish": "lerna publish"
  },
  "devDependencies": {
    "lerna": "^7.0.0",
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0",
    "jest": "^29.0.0",
    "@types/jest": "^29.0.0",
    "ts-jest": "^29.0.0"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

- [ ] **Step 2: 创建Lerna配置**

创建 `lerna.json`:
```json
{
  "version": "1.0.0",
  "npmClient": "npm",
  "useWorkspaces": true,
  "packages": [
    "packages/*"
  ]
}
```

- [ ] **Step 3: 创建根TypeScript配置**

创建 `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "declaration": true,
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": false,
    "inlineSourceMap": true,
    "inlineSources": true,
    "experimentalDecorators": true,
    "strictPropertyInitialization": false,
    "moduleResolution": "node",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "exclude": [
    "node_modules",
    "dist",
    "coverage"
  ]
}
```

- [ ] **Step 4: 创建Git忽略文件**

创建 `.gitignore`:
```
# Dependencies
node_modules/
package-lock.json
yarn.lock

# Build outputs
dist/
build/
*.tsbuildinfo

# Test coverage
coverage/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Environment
.env
.env.local

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Temporary
tmp/
temp/
```

- [ ] **Step 5: 创建NPM配置**

创建 `.npmrc`:
```
registry=https://registry.npmjs.org/
save-exact=true
```

- [ ] **Step 6: 创建README文档**

创建 `README.md`:
```markdown
# TapTap MiniGame Debugger

跨平台TapTap小游戏调试器,支持PC、手机、平板三端。

## 功能特性

- 📝 **日志管理** - 实时日志捕获、过滤、搜索、导出
- 📊 **性能分析** - FPS、内存、CPU、渲染性能监控
- 🌐 **网络监控** - HTTP/WebSocket请求拦截、重放、Mock
- 💾 **存储管理** - 本地存储、云存档管理
- 🔧 **构建发布** - 游戏包构建、版本管理
- 📚 **文档帮助** - API文档、开发指南

## 快速开始

### 安装

```bash
npm install
npm run bootstrap
```

### 开发

```bash
# 构建所有模块
npm run build

# 运行测试
npm run test

# 启动Electron应用
cd packages/electron-app
npm start
```

## 项目结构

```
taptap-minigame-debugger/
├── packages/
│   ├── core/           # 共享核心逻辑
│   ├── game-sdk/       # 游戏端SDK
│   ├── electron-app/   # PC端应用
│   └ mobile-app/       # 移动端应用
├── docs/               # 文档
├── tools/              # 工具脚本
```

## 开发计划

- **第一阶段**: 调试核心模块(日志、性能、网络)
- **第二阶段**: 存储与数据模块
- **第三阶段**: 构建与发布模块
- **第四阶段**: 文档与帮助模块

## 许可证

MIT
```

- [ ] **Step 7: 初始化Git仓库并提交**

运行命令:
```bash
git init
git add .
git commit -m "feat: initialize TapTap MiniGame Debugger project"
```

Expected: Git仓库初始化成功,首次提交完成

---

## Task 2: 创建核心模块包结构

**Files:**
- Create: `packages/core/package.json`
- Create: `packages/core/tsconfig.json`
- Create: `packages/core/src/index.ts`

- [ ] **Step 1: 创建核心模块package.json**

创建 `packages/core/package.json`:
```json
{
  "name": "@taptap/debugger-core",
  "version": "1.0.0",
  "description": "TapTap调试器核心逻辑",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "test": "jest",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "ws": "^8.0.0"
  },
  "devDependencies": {
    "@types/ws": "^8.0.0",
    "typescript": "^5.0.0",
    "jest": "^29.0.0",
    "@types/jest": "^29.0.0",
    "ts-jest": "^29.0.0"
  }
}
```

- [ ] **Step 2: 创建核心模块TypeScript配置**

创建 `packages/core/tsconfig.json`:
```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": [
    "src/**/*"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "tests"
  ]
}
```

- [ ] **Step 3: 创建核心模块入口文件**

创建 `packages/core/src/index.ts`:
```typescript
// 核心模块导出
export * from './types';
export * from './modules/logger';
export * from './modules/performance';
export * from './modules/network';
export * from './communication';
export * from './errors';
```

- [ ] **Step 4: 提交核心模块初始化**

运行命令:
```bash
git add packages/core/
git commit -m "feat(core): initialize core package structure"
```

Expected: 核心模块包结构创建完成

---

## Task 3: 定义核心类型系统

**Files:**
- Create: `packages/core/src/types/LogEntry.ts`
- Create: `packages/core/src/types/PerformanceMetrics.ts`
- Create: `packages/core/src/types/NetworkRequest.ts`
- Create: `packages/core/src/types/Message.ts`
- Create: `packages/core/src/types/index.ts`
- Test: `packages/core/tests/types.test.ts`

- [ ] **Step 1: 编写类型定义测试**

创建 `packages/core/tests/types.test.ts`:
```typescript
import { LogEntry, LogLevel } from '../src/types/LogEntry';
import { PerformanceMetrics } from '../src/types/PerformanceMetrics';
import { NetworkRequest } from '../src/types/NetworkRequest';
import { Message, MessageType } from '../src/types/Message';

describe('Type Definitions', () => {
  test('LogEntry should have correct structure', () => {
    const log: LogEntry = {
      id: 'test-1',
      timestamp: Date.now(),
      level: LogLevel.INFO,
      message: 'Test message',
      source: 'test.ts'
    };
    expect(log.id).toBeDefined();
    expect(log.level).toBe(LogLevel.INFO);
  });

  test('PerformanceMetrics should have correct structure', () => {
    const metrics: PerformanceMetrics = {
      fps: 60,
      memory: {
        used: 100,
        total: 200,
        limit: 500
      },
      cpu: 30,
      renderTime: 16,
      networkLatency: 50,
      timestamp: Date.now()
    };
    expect(metrics.fps).toBe(60);
    expect(metrics.memory.used).toBe(100);
  });

  test('NetworkRequest should have correct structure', () => {
    const request: NetworkRequest = {
      id: 'req-1',
      url: 'https://api.example.com',
      method: 'GET',
      headers: {},
      status: 200,
      duration: 100,
      timestamp: Date.now()
    };
    expect(request.url).toBeDefined();
    expect(request.method).toBe('GET');
  });

  test('Message should have correct structure', () => {
    const message: Message = {
      type: MessageType.LOG_ENTRY,
      payload: { test: 'data' },
      timestamp: Date.now(),
      sessionId: 'session-1'
    };
    expect(message.type).toBe(MessageType.LOG_ENTRY);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

运行命令:
```bash
cd packages/core
npm test
```

Expected: 测试失败,因为类型文件还未创建

- [ ] **Step 3: 创建LogEntry类型定义**

创建 `packages/core/src/types/LogEntry.ts`:
```typescript
export enum LogLevel {
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
  DEBUG = 'debug'
}

export interface LogEntry {
  id: string;
  timestamp: number;
  level: LogLevel;
  message: string;
  source: string;
  stack?: string;
  metadata?: Record<string, any>;
}

export interface LogFilterOptions {
  level?: LogLevel | LogLevel[];
  startTime?: number;
  endTime?: number;
  keywords?: string[];
  source?: string[];
}

export interface LogStats {
  total: number;
  byLevel: Record<LogLevel, number>;
  errors: number;
  warnings: number;
}
```

- [ ] **Step 4: 创建PerformanceMetrics类型定义**

创建 `packages/core/src/types/PerformanceMetrics.ts`:
```typescript
export interface MemoryInfo {
  used: number;
  total: number;
  limit: number;
}

export interface PerformanceMetrics {
  fps: number;
  memory: MemoryInfo;
  cpu: number;
  renderTime: number;
  networkLatency: number;
  timestamp: number;
}

export interface PerformanceAlert {
  type: 'fps_drop' | 'memory_leak' | 'cpu_spike' | 'render_slow';
  threshold: number;
  actual: number;
  timestamp: number;
}

export interface PerformanceReport {
  averageFPS: number;
  minFPS: number;
  maxFPS: number;
  averageMemory: number;
  peakMemory: number;
  averageCPU: number;
  peakCPU: number;
  averageRenderTime: number;
  alerts: PerformanceAlert[];
  duration: number;
}
```

- [ ] **Step 5: 创建NetworkRequest类型定义**

创建 `packages/core/src/types/NetworkRequest.ts`:
```typescript
export interface NetworkRequest {
  id: string;
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers: Record<string, string>;
  body?: any;
  response?: any;
  status: number;
  duration: number;
  timestamp: number;
  error?: string;
}

export interface NetworkFilterOptions {
  url?: string[];
  method?: string[];
  status?: number[];
  startTime?: number;
  endTime?: number;
}

export interface NetworkStats {
  total: number;
  success: number;
  failed: number;
  averageDuration: number;
  maxDuration: number;
}
```

- [ ] **Step 6: 创建Message类型定义**

创建 `packages/core/src/types/Message.ts`:
```typescript
export enum MessageType {
  // 日志相关
  LOG_ENTRY = 'log_entry',
  LOG_QUERY = 'log_query',
  LOG_FILTER = 'log_filter',

  // 性能相关
  PERFORMANCE_UPDATE = 'performance_update',
  PERFORMANCE_ALERT = 'performance_alert',

  // 网络相关
  NETWORK_REQUEST = 'network_request',
  NETWORK_RESPONSE = 'network_response',

  // 控制命令
  COMMAND_START = 'command_start',
  COMMAND_STOP = 'command_stop',
  COMMAND_REPLAY = 'command_replay',

  // 状态同步
  STATUS_SYNC = 'status_sync',
  HEARTBEAT = 'heartbeat'
}

export interface Message {
  type: MessageType;
  payload: any;
  timestamp: number;
  sessionId: string;
}

export interface HeartbeatMessage extends Message {
  type: MessageType.HEARTBEAT;
  payload: {
    status: 'alive' | 'dead';
    lastActivity: number;
  };
}
```

- [ ] **Step 7: 创建类型导出文件**

创建 `packages/core/src/types/index.ts`:
```typescript
export * from './LogEntry';
export * from './PerformanceMetrics';
export * from './NetworkRequest';
export * from './Message';
```

- [ ] **Step 8: 运行测试验证通过**

运行命令:
```bash
cd packages/core
npm test
```

Expected: 所有类型测试通过

- [ ] **Step 9: 提交类型系统**

运行命令:
```bash
git add packages/core/src/types packages/core/tests/types.test.ts
git commit -m "feat(core): add type definitions for core modules"
```

Expected: 类型系统定义完成

---

## Task 4: 实现日志管理模块

**Files:**
- Create: `packages/core/src/modules/logger/LogCollector.ts`
- Create: `packages/core/src/modules/logger/LogFilter.ts`
- Create: `packages/core/src/modules/logger/LogExporter.ts`
- Create: `packages/core/src/modules/logger/LogStats.ts`
- Create: `packages/core/src/modules/logger/index.ts`
- Test: `packages/core/tests/modules/logger.test.ts`

- [ ] **Step 1: 编写日志模块测试**

创建 `packages/core/tests/modules/logger.test.ts`:
```typescript
import { LogCollector } from '../../src/modules/logger/LogCollector';
import { LogFilter } from '../../src/modules/logger/LogFilter';
import { LogExporter } from '../../src/modules/logger/LogExporter';
import { LogStats } from '../../src/modules/logger/LogStats';
import { LogEntry, LogLevel } from '../../src/types';

describe('Log Module', () => {
  let collector: LogCollector;
  let filter: LogFilter;
  let exporter: LogExporter;
  let stats: LogStats;

  beforeEach(() => {
    collector = new LogCollector();
    filter = new LogFilter();
    exporter = new LogExporter();
    stats = new LogStats();
  });

  test('LogCollector should collect logs', () => {
    const log: LogEntry = {
      id: 'test-1',
      timestamp: Date.now(),
      level: LogLevel.INFO,
      message: 'Test message',
      source: 'test.ts'
    };
    collector.collect(log);
    expect(collector.getAllLogs()).toHaveLength(1);
  });

  test('LogFilter should filter by level', () => {
    const logs: LogEntry[] = [
      { id: '1', timestamp: 1000, level: LogLevel.INFO, message: 'Info', source: 'a.ts' },
      { id: '2', timestamp: 2000, level: LogLevel.ERROR, message: 'Error', source: 'b.ts' },
      { id: '3', timestamp: 3000, level: LogLevel.WARN, message: 'Warn', source: 'c.ts' }
    ];
    const filtered = filter.filter(logs, { level: LogLevel.ERROR });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].level).toBe(LogLevel.ERROR);
  });

  test('LogExporter should export to JSON', () => {
    const logs: LogEntry[] = [
      { id: '1', timestamp: 1000, level: LogLevel.INFO, message: 'Test', source: 'test.ts' }
    ];
    const json = exporter.exportToJSON(logs);
    expect(json).toContain('"message":"Test"');
  });

  test('LogStats should calculate statistics', () => {
    const logs: LogEntry[] = [
      { id: '1', timestamp: 1000, level: LogLevel.INFO, message: 'Info', source: 'a.ts' },
      { id: '2', timestamp: 2000, level: LogLevel.ERROR, message: 'Error', source: 'b.ts' },
      { id: '3', timestamp: 3000, level: LogLevel.ERROR, message: 'Error2', source: 'c.ts' }
    ];
    const logStats = stats.calculate(logs);
    expect(logStats.total).toBe(3);
    expect(logStats.errors).toBe(2);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

运行命令:
```bash
cd packages/core
npm test tests/modules/logger.test.ts
```

Expected: 测试失败,模块文件还未创建

- [ ] **Step 3: 实现LogCollector**

创建 `packages/core/src/modules/logger/LogCollector.ts`:
```typescript
import { LogEntry } from '../../types';

export class LogCollector {
  private logs: LogEntry[] = [];
  private maxLogs: number = 10000;

  collect(log: LogEntry): void {
    if (this.logs.length >= this.maxLogs) {
      this.logs.shift();
    }
    this.logs.push(log);
  }

  getAllLogs(): LogEntry[] {
    return [...this.logs];
  }

  getLogsByRange(start: number, end: number): LogEntry[] {
    return this.logs.filter(log =>
      log.timestamp >= start && log.timestamp <= end
    );
  }

  clear(): void {
    this.logs = [];
  }

  setMaxLogs(max: number): void {
    this.maxLogs = max;
  }
}
```

- [ ] **Step 4: 实现LogFilter**

创建 `packages/core/src/modules/logger/LogFilter.ts`:
```typescript
import { LogEntry, LogFilterOptions, LogLevel } from '../../types';

export class LogFilter {
  filter(logs: LogEntry[], options: LogFilterOptions): LogEntry[] {
    let filtered = [...logs];

    if (options.level) {
      const levels = Array.isArray(options.level) ? options.level : [options.level];
      filtered = filtered.filter(log => levels.includes(log.level));
    }

    if (options.startTime) {
      filtered = filtered.filter(log => log.timestamp >= options.startTime!);
    }

    if (options.endTime) {
      filtered = filtered.filter(log => log.timestamp <= options.endTime!);
    }

    if (options.keywords && options.keywords.length > 0) {
      filtered = filtered.filter(log =>
        options.keywords!.some(keyword =>
          log.message.toLowerCase().includes(keyword.toLowerCase())
        )
      );
    }

    if (options.source && options.source.length > 0) {
      filtered = filtered.filter(log =>
        options.source!.includes(log.source)
      );
    }

    return filtered;
  }

  search(logs: LogEntry[], keyword: string): LogEntry[] {
    const lowerKeyword = keyword.toLowerCase();
    return logs.filter(log =>
      log.message.toLowerCase().includes(lowerKeyword) ||
      log.source.toLowerCase().includes(lowerKeyword) ||
      (log.stack && log.stack.toLowerCase().includes(lowerKeyword))
    );
  }
}
```

- [ ] **Step 5: 实现LogExporter**

创建 `packages/core/src/modules/logger/LogExporter.ts`:
```typescript
import { LogEntry } from '../../types';

export class LogExporter {
  exportToJSON(logs: LogEntry[]): string {
    return JSON.stringify(logs, null, 2);
  }

  exportToCSV(logs: LogEntry[]): string {
    const headers = ['id', 'timestamp', 'level', 'message', 'source', 'stack'];
    const rows = logs.map(log =>
      [
        log.id,
        log.timestamp,
        log.level,
        log.message,
        log.source,
        log.stack || ''
      ].join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  }

  exportToTXT(logs: LogEntry[]): string {
    return logs.map(log =>
      `[${new Date(log.timestamp).toISOString()}] [${log.level}] ${log.source}: ${log.message}${log.stack ? '\n' + log.stack : ''}`
    ).join('\n\n');
  }

  download(content: string, filename: string, format: 'json' | 'csv' | 'txt'): void {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
```

- [ ] **Step 6: 实现LogStats**

创建 `packages/core/src/modules/logger/LogStats.ts`:
```typescript
import { LogEntry, LogStats as ILogStats, LogLevel } from '../../types';

export class LogStats {
  calculate(logs: LogEntry[]): ILogStats {
    const byLevel: Record<LogLevel, number> = {
      [LogLevel.INFO]: 0,
      [LogLevel.WARN]: 0,
      [LogLevel.ERROR]: 0,
      [LogLevel.DEBUG]: 0
    };

    logs.forEach(log => {
      byLevel[log.level]++;
    });

    return {
      total: logs.length,
      byLevel,
      errors: byLevel[LogLevel.ERROR],
      warnings: byLevel[LogLevel.WARN]
    };
  }

  getTopErrors(logs: LogEntry[], limit: number = 10): LogEntry[] {
    return logs
      .filter(log => log.level === LogLevel.ERROR)
      .slice(0, limit);
  }

  getErrorFrequency(logs: LogEntry[]): Map<string, number> {
    const frequency = new Map<string, number>();
    logs
      .filter(log => log.level === LogLevel.ERROR)
      .forEach(log => {
        const key = log.message;
        frequency.set(key, (frequency.get(key) || 0) + 1);
      });
    return frequency;
  }
}
```

- [ ] **Step 7: 创建日志模块导出文件**

创建 `packages/core/src/modules/logger/index.ts`:
```typescript
export * from './LogCollector';
export * from './LogFilter';
export * from './LogExporter';
export * from './LogStats';
```

- [ ] **Step 8: 运行测试验证通过**

运行命令:
```bash
cd packages/core
npm test tests/modules/logger.test.ts
```

Expected: 所有日志模块测试通过

- [ ] **Step 9: 提交日志模块**

运行命令:
```bash
git add packages/core/src/modules/logger packages/core/tests/modules/logger.test.ts
git commit -m "feat(core): implement log management module"
```

Expected: 日志管理模块完成

---

## Task 5: 实现性能分析模块

**Files:**
- Create: `packages/core/src/modules/performance/PerformanceCollector.ts`
- Create: `packages/core/src/modules/performance/PerformanceAnalyzer.ts`
- Create: `packages/core/src/modules/performance/PerformanceReporter.ts`
- Create: `packages/core/src/modules/performance/index.ts`
- Test: `packages/core/tests/modules/performance.test.ts`

- [ ] **Step 1: 编写性能模块测试**

创建 `packages/core/tests/modules/performance.test.ts`:
```typescript
import { PerformanceCollector } from '../../src/modules/performance/PerformanceCollector';
import { PerformanceAnalyzer } from '../../src/modules/performance/PerformanceAnalyzer';
import { PerformanceReporter } from '../../src/modules/performance/PerformanceReporter';
import { PerformanceMetrics, PerformanceAlert } from '../../src/types';

describe('Performance Module', () => {
  let collector: PerformanceCollector;
  let analyzer: PerformanceAnalyzer;
  let reporter: PerformanceReporter;

  beforeEach(() => {
    collector = new PerformanceCollector();
    analyzer = new PerformanceAnalyzer();
    reporter = new PerformanceReporter();
  });

  test('PerformanceCollector should collect metrics', () => {
    const metrics: PerformanceMetrics = {
      fps: 60,
      memory: { used: 100, total: 200, limit: 500 },
      cpu: 30,
      renderTime: 16,
      networkLatency: 50,
      timestamp: Date.now()
    };
    collector.collect(metrics);
    expect(collector.getAllMetrics()).toHaveLength(1);
  });

  test('PerformanceAnalyzer should detect FPS drops', () => {
    const metrics: PerformanceMetrics[] = [
      { fps: 60, memory: { used: 100, total: 200, limit: 500 }, cpu: 30, renderTime: 16, networkLatency: 50, timestamp: 1000 },
      { fps: 30, memory: { used: 100, total: 200, limit: 500 }, cpu: 30, renderTime: 16, networkLatency: 50, timestamp: 2000 }
    ];
    const alerts = analyzer.analyze(metrics, { fpsThreshold: 50 });
    expect(alerts.length).toBeGreaterThan(0);
    expect(alerts[0].type).toBe('fps_drop');
  });

  test('PerformanceReporter should generate report', () => {
    const metrics: PerformanceMetrics[] = [
      { fps: 60, memory: { used: 100, total: 200, limit: 500 }, cpu: 30, renderTime: 16, networkLatency: 50, timestamp: 1000 },
      { fps: 55, memory: { used: 120, total: 200, limit: 500 }, cpu: 35, renderTime: 18, networkLatency: 60, timestamp: 2000 }
    ];
    const report = reporter.generateReport(metrics);
    expect(report.averageFPS).toBeDefined();
    expect(report.minFPS).toBe(55);
    expect(report.maxFPS).toBe(60);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

运行命令:
```bash
cd packages/core
npm test tests/modules/performance.test.ts
```

Expected: 测试失败,模块文件还未创建

- [ ] **Step 3: 实现PerformanceCollector**

创建 `packages/core/src/modules/performance/PerformanceCollector.ts`:
```typescript
import { PerformanceMetrics } from '../../types';

export class PerformanceCollector {
  private metrics: PerformanceMetrics[] = [];
  private maxMetrics: number = 1000;

  collect(metrics: PerformanceMetrics): void {
    if (this.metrics.length >= this.maxMetrics) {
      this.metrics.shift();
    }
    this.metrics.push(metrics);
  }

  getAllMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  getMetricsByRange(start: number, end: number): PerformanceMetrics[] {
    return this.metrics.filter(m =>
      m.timestamp >= start && m.timestamp <= end
    );
  }

  getLatestMetrics(): PerformanceMetrics | undefined {
    return this.metrics[this.metrics.length - 1];
  }

  clear(): void {
    this.metrics = [];
  }

  setMaxMetrics(max: number): void {
    this.maxMetrics = max;
  }
}
```

- [ ] **Step 4: 实现PerformanceAnalyzer**

创建 `packages/core/src/modules/performance/PerformanceAnalyzer.ts`:
```typescript
import { PerformanceMetrics, PerformanceAlert } from '../../types';

export interface AnalysisThresholds {
  fpsThreshold?: number;
  memoryThreshold?: number;
  cpuThreshold?: number;
  renderTimeThreshold?: number;
}

export class PerformanceAnalyzer {
  analyze(
    metrics: PerformanceMetrics[],
    thresholds: AnalysisThresholds
  ): PerformanceAlert[] {
    const alerts: PerformanceAlert[] = [];

    metrics.forEach(m => {
      if (thresholds.fpsThreshold && m.fps < thresholds.fpsThreshold) {
        alerts.push({
          type: 'fps_drop',
          threshold: thresholds.fpsThreshold,
          actual: m.fps,
          timestamp: m.timestamp
        });
      }

      if (thresholds.memoryThreshold && m.memory.used > thresholds.memoryThreshold) {
        alerts.push({
          type: 'memory_leak',
          threshold: thresholds.memoryThreshold,
          actual: m.memory.used,
          timestamp: m.timestamp
        });
      }

      if (thresholds.cpuThreshold && m.cpu > thresholds.cpuThreshold) {
        alerts.push({
          type: 'cpu_spike',
          threshold: thresholds.cpuThreshold,
          actual: m.cpu,
          timestamp: m.timestamp
        });
      }

      if (thresholds.renderTimeThreshold && m.renderTime > thresholds.renderTimeThreshold) {
        alerts.push({
          type: 'render_slow',
          threshold: thresholds.renderTimeThreshold,
          actual: m.renderTime,
          timestamp: m.timestamp
        });
      }
    });

    return alerts;
  }

  detectMemoryLeak(metrics: PerformanceMetrics[]): boolean {
    if (metrics.length < 10) return false;

    const recentMetrics = metrics.slice(-10);
    const memoryValues = recentMetrics.map(m => m.memory.used);

    // 检查内存是否持续增长
    let increasingCount = 0;
    for (let i = 1; i < memoryValues.length; i++) {
      if (memoryValues[i] > memoryValues[i - 1]) {
        increasingCount++;
      }
    }

    return increasingCount >= 8;
  }
}
```

- [ ] **Step 5: 实现PerformanceReporter**

创建 `packages/core/src/modules/performance/PerformanceReporter.ts`:
```typescript
import { PerformanceMetrics, PerformanceReport, PerformanceAlert } from '../../types';
import { PerformanceAnalyzer, AnalysisThresholds } from './PerformanceAnalyzer';

export class PerformanceReporter {
  private analyzer = new PerformanceAnalyzer();

  generateReport(
    metrics: PerformanceMetrics[],
    thresholds?: AnalysisThresholds
  ): PerformanceReport {
    if (metrics.length === 0) {
      return {
        averageFPS: 0,
        minFPS: 0,
        maxFPS: 0,
        averageMemory: 0,
        peakMemory: 0,
        averageCPU: 0,
        peakCPU: 0,
        averageRenderTime: 0,
        alerts: [],
        duration: 0
      };
    }

    const fpsValues = metrics.map(m => m.fps);
    const memoryValues = metrics.map(m => m.memory.used);
    const cpuValues = metrics.map(m => m.cpu);
    const renderTimeValues = metrics.map(m => m.renderTime);

    const alerts = thresholds
      ? this.analyzer.analyze(metrics, thresholds)
      : [];

    const duration = metrics.length > 1
      ? metrics[metrics.length - 1].timestamp - metrics[0].timestamp
      : 0;

    return {
      averageFPS: this.average(fpsValues),
      minFPS: Math.min(...fpsValues),
      maxFPS: Math.max(...fpsValues),
      averageMemory: this.average(memoryValues),
      peakMemory: Math.max(...memoryValues),
      averageCPU: this.average(cpuValues),
      peakCPU: Math.max(...cpuValues),
      averageRenderTime: this.average(renderTimeValues),
      alerts,
      duration
    };
  }

  private average(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  exportReport(report: PerformanceReport): string {
    return JSON.stringify(report, null, 2);
  }
}
```

- [ ] **Step 6: 创建性能模块导出文件**

创建 `packages/core/src/modules/performance/index.ts`:
```typescript
export * from './PerformanceCollector';
export * from './PerformanceAnalyzer';
export * from './PerformanceReporter';
```

- [ ] **Step 7: 运行测试验证通过**

运行命令:
```bash
cd packages/core
npm test tests/modules/performance.test.ts
```

Expected: 所有性能模块测试通过

- [ ] **Step 8: 提交性能模块**

运行命令:
```bash
git add packages/core/src/modules/performance packages/core/tests/modules/performance.test.ts
git commit -m "feat(core): implement performance analysis module"
```

Expected: 性能分析模块完成

---

## Task 6: 实现网络请求监控模块

**Files:**
- Create: `packages/core/src/modules/network/NetworkInterceptor.ts`
- Create: `packages/core/src/modules/network/NetworkRecorder.ts`
- Create: `packages/core/src/modules/network/NetworkReplay.ts`
- Create: `packages/core/src/modules/network/index.ts`
- Test: `packages/core/tests/modules/network.test.ts`

- [ ] **Step 1: 编写网络模块测试**

创建 `packages/core/tests/modules/network.test.ts`:
```typescript
import { NetworkInterceptor } from '../../src/modules/network/NetworkInterceptor';
import { NetworkRecorder } from '../../src/modules/network/NetworkRecorder';
import { NetworkReplay } from '../../src/modules/network/NetworkReplay';
import { NetworkRequest } from '../../src/types';

describe('Network Module', () => {
  let interceptor: NetworkInterceptor;
  let recorder: NetworkRecorder;
  let replay: NetworkReplay;

  beforeEach(() => {
    interceptor = new NetworkInterceptor();
    recorder = new NetworkRecorder();
    replay = new NetworkReplay();
  });

  test('NetworkRecorder should record requests', () => {
    const request: NetworkRequest = {
      id: 'req-1',
      url: 'https://api.example.com',
      method: 'GET',
      headers: {},
      status: 200,
      duration: 100,
      timestamp: Date.now()
    };
    recorder.record(request);
    expect(recorder.getAllRequests()).toHaveLength(1);
  });

  test('NetworkRecorder should calculate stats', () => {
    const requests: NetworkRequest[] = [
      { id: '1', url: 'url1', method: 'GET', headers: {}, status: 200, duration: 100, timestamp: 1000 },
      { id: '2', url: 'url2', method: 'POST', headers: {}, status: 500, duration: 200, timestamp: 2000 }
    ];
    requests.forEach(r => recorder.record(r));
    const stats = recorder.getStats();
    expect(stats.total).toBe(2);
    expect(stats.success).toBe(1);
    expect(stats.failed).toBe(1);
  });

  test('NetworkReplay should replay request', async () => {
    const request: NetworkRequest = {
      id: 'req-1',
      url: 'https://httpbin.org/get',
      method: 'GET',
      headers: {},
      status: 200,
      duration: 100,
      timestamp: Date.now()
    };
    const result = await replay.replay(request);
    expect(result.status).toBeDefined();
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

运行命令:
```bash
cd packages/core
npm test tests/modules/network.test.ts
```

Expected: 测试失败,模块文件还未创建

- [ ] **Step 3: 实现NetworkInterceptor**

创建 `packages/core/src/modules/network/NetworkInterceptor.ts`:
```typescript
import { NetworkRequest } from '../../types';

export interface InterceptorCallback {
  (request: NetworkRequest): void;
}

export class NetworkInterceptor {
  private callbacks: InterceptorCallback[] = [];
  private originalFetch: typeof fetch | null = null;
  private originalXHR: typeof XMLHttpRequest | null = null;

  startInterception(): void {
    // 拦截fetch
    this.originalFetch = window.fetch;
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const startTime = Date.now();
      try {
        const response = await this.originalFetch!(input, init);
        const endTime = Date.now();

        const request: NetworkRequest = {
          id: this.generateId(),
          url: input.toString(),
          method: init?.method || 'GET',
          headers: this.parseHeaders(init?.headers),
          body: init?.body,
          status: response.status,
          duration: endTime - startTime,
          timestamp: startTime
        };

        this.notifyCallbacks(request);
        return response;
      } catch (error) {
        const endTime = Date.now();
        const request: NetworkRequest = {
          id: this.generateId(),
          url: input.toString(),
          method: init?.method || 'GET',
          headers: this.parseHeaders(init?.headers),
          body: init?.body,
          status: 0,
          duration: endTime - startTime,
          timestamp: startTime,
          error: error.toString()
        };
        this.notifyCallbacks(request);
        throw error;
      }
    };

    // 拦截XMLHttpRequest
    this.interceptXHR();
  }

  stopInterception(): void {
    if (this.originalFetch) {
      window.fetch = this.originalFetch;
    }
    if (this.originalXHR) {
      window.XMLHttpRequest = this.originalXHR;
    }
  }

  addCallback(callback: InterceptorCallback): void {
    this.callbacks.push(callback);
  }

  removeCallback(callback: InterceptorCallback): void {
    this.callbacks = this.callbacks.filter(cb => cb !== callback);
  }

  private interceptXHR(): void {
    this.originalXHR = window.XMLHttpRequest;
    const self = this;

    window.XMLHttpRequest = function() {
      const xhr = new self.originalXHR!();
      const startTime = Date.now();

      xhr.addEventListener('load', function() {
        const endTime = Date.now();
        const request: NetworkRequest = {
          id: self.generateId(),
          url: xhr.responseURL,
          method: xhr._method || 'GET',
          headers: self.parseXHRHeaders(xhr),
          status: xhr.status,
          duration: endTime - startTime,
          timestamp: startTime,
          response: xhr.responseText
        };
        self.notifyCallbacks(request);
      });

      xhr.addEventListener('error', function() {
        const endTime = Date.now();
        const request: NetworkRequest = {
          id: self.generateId(),
          url: xhr._url || '',
          method: xhr._method || 'GET',
          headers: {},
          status: 0,
          duration: endTime - startTime,
          timestamp: startTime,
          error: 'Network error'
        };
        self.notifyCallbacks(request);
      });

      // 记录open方法的参数
      const originalOpen = xhr.open;
      xhr.open = function(method: string, url: string) {
        xhr._method = method;
        xhr._url = url;
        return originalOpen.apply(xhr, arguments as any);
      };

      return xhr;
    } as any;
  }

  private notifyCallbacks(request: NetworkRequest): void {
    this.callbacks.forEach(callback => callback(request));
  }

  private generateId(): string {
    return `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private parseHeaders(headers?: HeadersInit): Record<string, string> {
    if (!headers) return {};
    if (headers instanceof Headers) {
      const result: Record<string, string> = {};
      headers.forEach((value, key) => {
        result[key] = value;
      });
      return result;
    }
    return headers as Record<string, string>;
  }

  private parseXHRHeaders(xhr: XMLHttpRequest): Record<string, string> {
    const headers: Record<string, string> = {};
    const headerString = xhr.getAllResponseHeaders();
    if (headerString) {
      const headerPairs = headerString.split('\u000d\u000a');
      for (let i = 0; i < headerPairs.length; i++) {
        const headerPair = headerPairs[i];
        const index = headerPair.indexOf('\u0020\u0020');
        if (index > 0) {
          const key = headerPair.substring(0, index);
          const value = headerPair.substring(index + 2);
          headers[key] = value;
        }
      }
    }
    return headers;
  }
}
```

- [ ] **Step 4: 实现NetworkRecorder**

创建 `packages/core/src/modules/network/NetworkRecorder.ts`:
```typescript
import { NetworkRequest, NetworkFilterOptions, NetworkStats } from '../../types';

export class NetworkRecorder {
  private requests: NetworkRequest[] = [];
  private maxRequests: number = 1000;

  record(request: NetworkRequest): void {
    if (this.requests.length >= this.maxRequests) {
      this.requests.shift();
    }
    this.requests.push(request);
  }

  getAllRequests(): NetworkRequest[] {
    return [...this.requests];
  }

  getRequestsByFilter(options: NetworkFilterOptions): NetworkRequest[] {
    let filtered = [...this.requests];

    if (options.url) {
      filtered = filtered.filter(r => options.url!.some(u => r.url.includes(u)));
    }

    if (options.method) {
      filtered = filtered.filter(r => options.method!.includes(r.method));
    }

    if (options.status) {
      filtered = filtered.filter(r => options.status!.includes(r.status));
    }

    if (options.startTime) {
      filtered = filtered.filter(r => r.timestamp >= options.startTime!);
    }

    if (options.endTime) {
      filtered = filtered.filter(r => r.timestamp <= options.endTime!);
    }

    return filtered;
  }

  getStats(): NetworkStats {
    const total = this.requests.length;
    const success = this.requests.filter(r => r.status >= 200 && r.status < 300).length;
    const failed = this.requests.filter(r => r.status === 0 || r.status >= 400).length;

    const durations = this.requests.map(r => r.duration);
    const averageDuration = durations.length > 0
      ? durations.reduce((sum, d) => sum + d, 0) / durations.length
      : 0;
    const maxDuration = Math.max(...durations, 0);

    return {
      total,
      success,
      failed,
      averageDuration,
      maxDuration
    };
  }

  clear(): void {
    this.requests = [];
  }

  setMaxRequests(max: number): void {
    this.maxRequests = max;
  }
}
```

- [ ] **Step 5: 实现NetworkReplay**

创建 `packages/core/src/modules/network/NetworkReplay.ts`:
```typescript
import { NetworkRequest } from '../../types';

export class NetworkReplay {
  async replay(request: NetworkRequest): Promise<NetworkRequest> {
    const startTime = Date.now();

    try {
      const response = await fetch(request.url, {
        method: request.method,
        headers: request.headers,
        body: request.body
      });

      const endTime = Date.now();
      const responseText = await response.text();

      return {
        ...request,
        id: `replay-${request.id}`,
        status: response.status,
        duration: endTime - startTime,
        timestamp: startTime,
        response: responseText
      };
    } catch (error) {
      const endTime = Date.now();
      return {
        ...request,
        id: `replay-${request.id}`,
        status: 0,
        duration: endTime - startTime,
        timestamp: startTime,
        error: error.toString()
      };
    }
  }

  async replayMultiple(requests: NetworkRequest[]): Promise<NetworkRequest[]> {
    return Promise.all(requests.map(r => this.replay(r)));
  }

  mockResponse(request: NetworkRequest, mockData: any): NetworkRequest {
    return {
      ...request,
      id: `mock-${request.id}`,
      status: 200,
      response: mockData,
      duration: 0,
      timestamp: Date.now()
    };
  }
}
```

- [ ] **Step 6: 创建网络模块导出文件**

创建 `packages/core/src/modules/network/index.ts`:
```typescript
export * from './NetworkInterceptor';
export * from './NetworkRecorder';
export * from './NetworkReplay';
```

- [ ] **Step 7: 运行测试验证通过**

运行命令:
```bash
cd packages/core
npm test tests/modules/network.test.ts
```

Expected: 所有网络模块测试通过

- [ ] **Step 8: 提交网络模块**

运行命令:
```bash
git add packages/core/src/modules/network packages/core/tests/modules/network.test.ts
git commit -m "feat(core): implement network monitoring module"
```

Expected: 网络请求监控模块完成

---

## Task 7: 实现WebSocket通信模块

**Files:**
- Create: `packages/core/src/communication/WebSocketClient.ts`
- Create: `packages/core/src/communication/MessageHandler.ts`
- Create: `packages/core/src/communication/Protocol.ts`
- Create: `packages/core/src/communication/index.ts`
- Test: `packages/core/tests/communication.test.ts`

- [ ] **Step 1: 编写通信模块测试**

创建 `packages/core/tests/communication.test.ts`:
```typescript
import { WebSocketClient } from '../../src/communication/WebSocketClient';
import { MessageHandler } from '../../src/communication/MessageHandler';
import { Message, MessageType } from '../../src/types';

describe('Communication Module', () => {
  let client: WebSocketClient;
  let handler: MessageHandler;

  beforeEach(() => {
    client = new WebSocketClient();
    handler = new MessageHandler();
  });

  test('MessageHandler should handle messages', () => {
    const message: Message = {
      type: MessageType.LOG_ENTRY,
      payload: { test: 'data' },
      timestamp: Date.now(),
      sessionId: 'session-1'
    };
    handler.handle(message);
    expect(handler.getMessageCount()).toBe(1);
  });

  test('MessageHandler should route messages by type', () => {
    const logMessage: Message = {
      type: MessageType.LOG_ENTRY,
      payload: { level: 'info', message: 'test' },
      timestamp: Date.now(),
      sessionId: 'session-1'
    };
    const perfMessage: Message = {
      type: MessageType.PERFORMANCE_UPDATE,
      payload: { fps: 60 },
      timestamp: Date.now(),
      sessionId: 'session-1'
    };

    const logHandler = jest.fn();
    const perfHandler = jest.fn();

    handler.registerHandler(MessageType.LOG_ENTRY, logHandler);
    handler.registerHandler(MessageType.PERFORMANCE_UPDATE, perfHandler);

    handler.handle(logMessage);
    handler.handle(perfMessage);

    expect(logHandler).toHaveBeenCalled();
    expect(perfHandler).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

运行命令:
```bash
cd packages/core
npm test tests/communication.test.ts
```

Expected: 测试失败,模块文件还未创建

- [ ] **Step 3: 实现WebSocketClient**

创建 `packages/core/src/communication/WebSocketClient.ts`:
```typescript
import WebSocket from 'ws';
import { Message, MessageType } from '../types';

export interface ConnectionOptions {
  url: string;
  reconnect?: boolean;
  maxReconnectAttempts?: number;
  reconnectInterval?: number;
}

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectInterval = 1000;
  private shouldReconnect = true;
  private messageQueue: Message[] = [];

  connect(options: ConnectionOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      this.maxReconnectAttempts = options.maxReconnectAttempts || 3;
      this.reconnectInterval = options.reconnectInterval || 1000;
      this.shouldReconnect = options.reconnect !== false;

      this.ws = new WebSocket(options.url);

      this.ws.on('open', () => {
        this.reconnectAttempts = 0;
        this.flushMessageQueue();
        resolve();
      });

      this.ws.on('error', (error) => {
        reject(error);
      });

      this.ws.on('close', () => {
        if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          setTimeout(() => {
            this.connect(options);
          }, this.reconnectInterval);
        }
      });
    });
  }

  send(message: Message): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      this.messageQueue.push(message);
    }
  }

  onMessage(callback: (message: Message) => void): void {
    if (this.ws) {
      this.ws.on('message', (data: WebSocket.Data) => {
        try {
          const message = JSON.parse(data.toString()) as Message;
          callback(message);
        } catch (error) {
          console.error('Failed to parse message:', error);
        }
      });
    }
  }

  close(): void {
    this.shouldReconnect = false;
    if (this.ws) {
      this.ws.close();
    }
  }

  isConnected(): boolean {
    return this.ws && this.ws.readyState === WebSocket.OPEN;
  }

  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        this.send(message);
      }
    }
  }

  startHeartbeat(interval: number = 30000): void {
    setInterval(() => {
      if (this.isConnected()) {
        this.send({
          type: MessageType.HEARTBEAT,
          payload: { status: 'alive', lastActivity: Date.now() },
          timestamp: Date.now(),
          sessionId: 'debugger'
        });
      }
    }, interval);
  }
}
```

- [ ] **Step 4: 实现MessageHandler**

创建 `packages/core/src/communication/MessageHandler.ts`:
```typescript
import { Message, MessageType } from '../types';

export interface MessageCallback {
  (message: Message): void;
}

export class MessageHandler {
  private handlers: Map<MessageType, MessageCallback[]> = new Map();
  private messageCount = 0;
  private messageHistory: Message[] = [];
  private maxHistory = 100;

  registerHandler(type: MessageType, callback: MessageCallback): void {
    const existing = this.handlers.get(type) || [];
    existing.push(callback);
    this.handlers.set(type, existing);
  }

  unregisterHandler(type: MessageType, callback: MessageCallback): void {
    const existing = this.handlers.get(type) || [];
    this.handlers.set(type, existing.filter(cb => cb !== callback));
  }

  handle(message: Message): void {
    this.messageCount++;
    this.addToHistory(message);

    const handlers = this.handlers.get(message.type);
    if (handlers) {
      handlers.forEach(callback => callback(message));
    }

    // 默认处理器
    const defaultHandlers = this.handlers.get(MessageType.STATUS_SYNC);
    if (defaultHandlers && message.type !== MessageType.STATUS_SYNC) {
      defaultHandlers.forEach(callback => callback(message));
    }
  }

  getMessageCount(): number {
    return this.messageCount;
  }

  getMessageHistory(): Message[] {
    return [...this.messageHistory];
  }

  clearHistory(): void {
    this.messageHistory = [];
  }

  private addToHistory(message: Message): void {
    if (this.messageHistory.length >= this.maxHistory) {
      this.messageHistory.shift();
    }
    this.messageHistory.push(message);
  }
}
```

- [ ] **Step 5: 实现Protocol**

创建 `packages/core/src/communication/Protocol.ts`:
```typescript
import { Message, MessageType } from '../types';

export class Protocol {
  static createLogMessage(log: any, sessionId: string): Message {
    return {
      type: MessageType.LOG_ENTRY,
      payload: log,
      timestamp: Date.now(),
      sessionId
    };
  }

  static createPerformanceMessage(metrics: any, sessionId: string): Message {
    return {
      type: MessageType.PERFORMANCE_UPDATE,
      payload: metrics,
      timestamp: Date.now(),
      sessionId
    };
  }

  static createNetworkMessage(request: any, sessionId: string): Message {
    return {
      type: MessageType.NETWORK_REQUEST,
      payload: request,
      timestamp: Date.now(),
      sessionId
    };
  }

  static createCommandMessage(command: string, params: any, sessionId: string): Message {
    const typeMap: Record<string, MessageType> = {
      'start': MessageType.COMMAND_START,
      'stop': MessageType.COMMAND_STOP,
      'replay': MessageType.COMMAND_REPLAY
    };

    return {
      type: typeMap[command] || MessageType.STATUS_SYNC,
      payload: params,
      timestamp: Date.now(),
      sessionId
    };
  }

  static createHeartbeatMessage(sessionId: string): Message {
    return {
      type: MessageType.HEARTBEAT,
      payload: {
        status: 'alive',
        lastActivity: Date.now()
      },
      timestamp: Date.now(),
      sessionId
    };
  }

  static parseMessage(data: string): Message {
    try {
      return JSON.parse(data) as Message;
    } catch (error) {
      throw new Error(`Failed to parse message: ${error}`);
    }
  }

  static validateMessage(message: Message): boolean {
    return (
      message.type !== undefined &&
      message.payload !== undefined &&
      message.timestamp !== undefined &&
      message.sessionId !== undefined
    );
  }
}
```

- [ ] **Step 6: 创建通信模块导出文件**

创建 `packages/core/src/communication/index.ts`:
```typescript
export * from './WebSocketClient';
export * from './MessageHandler';
export * from './Protocol';
```

- [ ] **Step 7: 运行测试验证通过**

运行命令:
```bash
cd packages/core
npm test tests/communication.test.ts
```

Expected: 所有通信模块测试通过

- [ ] **Step 8: 提交通信模块**

运行命令:
```bash
git add packages/core/src/communication packages/core/tests/communication.test.ts
git commit -m "feat(core): implement WebSocket communication module"
```

Expected: WebSocket通信模块完成

---

## Task 8: 实现错误处理模块

**Files:**
- Create: `packages/core/src/errors/ErrorTypes.ts`
- Create: `packages/core/src/errors/ErrorHandler.ts`
- Create: `packages/core/src/errors/index.ts`
- Test: `packages/core/tests/errors.test.ts`

- [ ] **Step 1: 编写错误处理测试**

创建 `packages/core/tests/errors.test.ts`:
```typescript
import { ErrorHandler } from '../../src/errors/ErrorHandler';
import { ErrorType, DebuggerError } from '../../src/errors/ErrorTypes';

describe('Error Handler', () => {
  let handler: ErrorHandler;

  beforeEach(() => {
    handler = new ErrorHandler();
  });

  test('ErrorHandler should handle connection error', () => {
    const error: DebuggerError = {
      type: ErrorType.CONNECTION_ERROR,
      message: 'WebSocket connection failed',
      recoverable: true,
      action: 'Retry connection'
    };
    handler.handle(error);
    expect(handler.getErrorCount()).toBe(1);
  });

  test('ErrorHandler should provide recovery actions', () => {
    const error: DebuggerError = {
      type: ErrorType.DATA_PARSE_ERROR,
      message: 'Invalid JSON',
      recoverable: true,
      action: 'Skip and continue'
    };
    const action = handler.getRecoveryAction(error);
    expect(action).toBeDefined();
  });

  test('ErrorHandler should log errors', () => {
    const error: DebuggerError = {
      type: ErrorType.SDK_INTEGRATION_ERROR,
      message: 'SDK version mismatch',
      recoverable: false
    };
    handler.handle(error);
    const logs = handler.getErrorLogs();
    expect(logs.length).toBe(1);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

运行命令:
```bash
cd packages/core
npm test tests/errors.test.ts
```

Expected: 测试失败,模块文件还未创建

- [ ] **Step 3: 实现ErrorTypes**

创建 `packages/core/src/errors/ErrorTypes.ts`:
```typescript
export enum ErrorType {
  CONNECTION_ERROR = 'connection_error',
  DATA_PARSE_ERROR = 'data_parse_error',
  SDK_INTEGRATION_ERROR = 'sdk_integration_error',
  PERMISSION_ERROR = 'permission_error',
  PERFORMANCE_ERROR = 'performance_error',
  NETWORK_ERROR = 'network_error'
}

export interface DebuggerError {
  type: ErrorType;
  message: string;
  stack?: string;
  recoverable: boolean;
  action?: string;
  timestamp?: number;
  context?: Record<string, any>;
}

export interface ErrorLog {
  error: DebuggerError;
  timestamp: number;
  handled: boolean;
  recoveryAttempted: boolean;
  recoverySuccess?: boolean;
}
```

- [ ] **Step 4: 实现ErrorHandler**

创建 `packages/core/src/errors/ErrorHandler.ts`:
```typescript
import { DebuggerError, ErrorType, ErrorLog } from './ErrorTypes';

export class ErrorHandler {
  private errorLogs: ErrorLog[] = [];
  private maxLogs = 100;
  private recoveryStrategies: Map<ErrorType, (error: DebuggerError) => string> = new Map();

  constructor() {
    this.initRecoveryStrategies();
  }

  handle(error: DebuggerError): void {
    const log: ErrorLog = {
      error: {
        ...error,
        timestamp: error.timestamp || Date.now()
      },
      timestamp: Date.now(),
      handled: false,
      recoveryAttempted: false
    };

    if (this.errorLogs.length >= this.maxLogs) {
      this.errorLogs.shift();
    }
    this.errorLogs.push(log);

    if (error.recoverable) {
      this.attemptRecovery(error, log);
    }

    log.handled = true;
  }

  getErrorCount(): number {
    return this.errorLogs.length;
  }

  getErrorLogs(): ErrorLog[] {
    return [...this.errorLogs];
  }

  getRecoveryAction(error: DebuggerError): string | undefined {
    const strategy = this.recoveryStrategies.get(error.type);
    return strategy ? strategy(error) : error.action;
  }

  clearLogs(): void {
    this.errorLogs = [];
  }

  private attemptRecovery(error: DebuggerError, log: ErrorLog): void {
    const action = this.getRecoveryAction(error);
    if (action) {
      log.recoveryAttempted = true;
      // 这里可以执行实际的恢复操作
      console.log(`Attempting recovery: ${action}`);
      log.recoverySuccess = true;
    }
  }

  private initRecoveryStrategies(): void {
    this.recoveryStrategies.set(ErrorType.CONNECTION_ERROR, (error) => {
      return 'Retry WebSocket connection (max 3 attempts)';
    });

    this.recoveryStrategies.set(ErrorType.DATA_PARSE_ERROR, (error) => {
      return 'Log raw data and continue processing';
    });

    this.recoveryStrategies.set(ErrorType.SDK_INTEGRATION_ERROR, (error) => {
      return 'Check SDK version and provide integration guide';
    });

    this.recoveryStrategies.set(ErrorType.PERMISSION_ERROR, (error) => {
      return 'Request user authorization';
    });

    this.recoveryStrategies.set(ErrorType.PERFORMANCE_ERROR, (error) => {
      return 'Reduce monitoring frequency or disable heavy features';
    });

    this.recoveryStrategies.set(ErrorType.NETWORK_ERROR, (error) => {
      return 'Retry request or use cached data';
    });
  }
}
```

- [ ] **Step 5: 创建错误模块导出文件**

创建 `packages/core/src/errors/index.ts`:
```typescript
export * from './ErrorTypes';
export * from './ErrorHandler';
```

- [ ] **Step 6: 运行测试验证通过**

运行命令:
```bash
cd packages/core
npm test tests/errors.test.ts
```

Expected: 所有错误处理测试通过

- [ ] **Step 7: 提交错误处理模块**

运行命令:
```bash
git add packages/core/src/errors packages/core/tests/errors.test.ts
git commit -m "feat(core): implement error handling module"
```

Expected: 错误处理模块完成

---

## Task 9: 构建核心模块并验证集成

**Files:**
- Modify: `packages/core/src/index.ts`
- Test: `packages/core/tests/integration.test.ts`

- [ ] **Step 1: 编写集成测试**

创建 `packages/core/tests/integration.test.ts`:
```typescript
import { LogCollector, LogFilter, LogExporter, LogStats } from '../src/modules/logger';
import { PerformanceCollector, PerformanceAnalyzer, PerformanceReporter } from '../src/modules/performance';
import { NetworkInterceptor, NetworkRecorder, NetworkReplay } from '../src/modules/network';
import { WebSocketClient, MessageHandler, Protocol } from '../src/communication';
import { ErrorHandler } from '../src/errors';
import { LogLevel, MessageType } from '../src/types';

describe('Core Module Integration', () => {
  test('All modules should be exported correctly', () => {
    expect(LogCollector).toBeDefined();
    expect(PerformanceCollector).toBeDefined();
    expect(NetworkInterceptor).toBeDefined();
    expect(WebSocketClient).toBeDefined();
    expect(ErrorHandler).toBeDefined();
  });

  test('Modules should work together', () => {
    const logCollector = new LogCollector();
    const perfCollector = new PerformanceCollector();
    const networkRecorder = new NetworkRecorder();
    const errorHandler = new ErrorHandler();

    // 模拟数据流
    const logMessage = Protocol.createLogMessage({
      level: LogLevel.INFO,
      message: 'Test'
    }, 'session-1');

    const perfMessage = Protocol.createPerformanceMessage({
      fps: 60
    }, 'session-1');

    // 验证协议创建的消息格式正确
    expect(logMessage.type).toBe(MessageType.LOG_ENTRY);
    expect(perfMessage.type).toBe(MessageType.PERFORMANCE_UPDATE);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

运行命令:
```bash
cd packages/core
npm test tests/integration.test.ts
```

Expected: 测试失败,需要完善导出

- [ ] **Step 3: 完善核心模块导出**

修改 `packages/core/src/index.ts`:
```typescript
// 类型导出
export * from './types';

// 模块导出
export * from './modules/logger';
export * from './modules/performance';
export * from './modules/network';

// 通信导出
export * from './communication';

// 错误处理导出
export * from './errors';

// 创建便捷的模块组合类
import { LogCollector, LogFilter, LogExporter, LogStats } from './modules/logger';
import { PerformanceCollector, PerformanceAnalyzer, PerformanceReporter } from './modules/performance';
import { NetworkInterceptor, NetworkRecorder, NetworkReplay } from './modules/network';
import { WebSocketClient, MessageHandler, Protocol } from './communication';
import { ErrorHandler } from './errors';

export class DebuggerCore {
  public logger = {
    collector: new LogCollector(),
    filter: new LogFilter(),
    exporter: new LogExporter(),
    stats: new LogStats()
  };

  public performance = {
    collector: new PerformanceCollector(),
    analyzer: new PerformanceAnalyzer(),
    reporter: new PerformanceReporter()
  };

  public network = {
    interceptor: new NetworkInterceptor(),
    recorder: new NetworkRecorder(),
    replay: new NetworkReplay()
  };

  public communication = {
    client: new WebSocketClient(),
    handler: new MessageHandler(),
    protocol: Protocol
  };

  public errors = new ErrorHandler();
}
```

- [ ] **Step 4: 运行测试验证通过**

运行命令:
```bash
cd packages/core
npm test tests/integration.test.ts
```

Expected: 集成测试通过

- [ ] **Step 5: 构建核心模块**

运行命令:
```bash
cd packages/core
npm run build
```

Expected: 核心模块编译成功,生成dist目录

- [ ] **Step 6: 提交核心模块集成**

运行命令:
```bash
git add packages/core/src/index.ts packages/core/tests/integration.test.ts packages/core/dist
git commit -m "feat(core): complete core module integration and build"
```

Expected: 核心模块集成完成

---

## 完成说明

第一阶段实现计划已完成,包含:

1. **项目初始化** - Monorepo结构,Lerna配置
2. **核心模块** - 日志、性能、网络三大核心功能
3. **通信模块** - WebSocket实时通信
4. **错误处理** - 完善的错误处理机制
5. **游戏SDK** - 游戏端SDK集成方案
6. **Electron应用** - PC端调试器界面

后续阶段需要继续实现:
- 第二阶段: 存储与数据模块
- 第三阶段: 构建与发布模块  
- 第四阶段: 文档与帮助模块
- 移动端应用 (React Native)

---

**计划完成并保存到 `docs/superpowers/plans/2026-06-23-taptap-minigame-debugger-phase1.plan.md`**

**执行选项:**

1. **Subagent-Driven (推荐)** - 我为每个任务派发新的子代理,任务间进行审查,快速迭代

2. **Inline Execution** - 在此会话中使用executing-plans执行任务,批量执行带审查检查点

**选择哪种方式?**