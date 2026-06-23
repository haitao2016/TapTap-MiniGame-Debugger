# TapTap MiniGame Debugger 设计文档

**日期**: 2026-06-23
**项目**: TapTap 小游戏调试器插件
**版本**: v1.0

## 项目概述

### 目标
开发一个跨平台的 TapTap 小游戏调试器插件,支持 PC、手机、平板三个平台,提供完整的调试、监控、构建和文档功能。

### 核心功能
- **调试功能**: 日志查看、性能分析、网络请求监控、BUG修复
- **运维监控**: 性能监控、运行状态监控
- **构建发布**: 游戏包构建、版本管理
- **文档帮助**: API文档、开发指南、最佳实践

### 技术栈
- **PC端**: Electron + React/Vue
- **移动端**: React Native/Flutter
- **核心逻辑**: TypeScript,共享跨平台
- **通信**: WebSocket实时通信 + HTTP API
- **集成**: TapTap SDK v4

## 架构设计

### 整体架构

```
┌─────────────────────────────────────────┐
│         TapTap MiniGame Debugger        │
├─────────────────────────────────────────┤
│  PC端 (Electron)  │  移动端 (React Native) │
├─────────────────────────────────────────┤
│         共享核心逻辑层 (TypeScript)      │
│  ├─ 日志管理模块                        │
│  ├─ 性能分析模块                        │
│  ├─ 网络监控模块                        │
│  ├─ 存储管理模块                        │
│  ├─ 构建发布模块                        │
│  └─ 文档帮助模块                        │
├─────────────────────────────────────────┤
│         TapTap SDK 集成层               │
│  ├─ TapSDK v4 API                       │
│  ├─ 实时数据通信                        │
│  └─ 云服务对接                          │
├─────────────────────────────────────────┤
│         游戏运行环境                    │
│  ├─ TapTap 小游戏容器                   │
│  ├─ H5 游戏环境                         │
│  └─ 本地调试环境                        │
└─────────────────────────────────────────┘
```

### 设计原则
1. **模块独立性** - 每个模块可独立运行和测试
2. **接口标准化** - 统一的API接口和数据格式
3. **跨平台兼容** - PC和移动端共享核心逻辑
4. **实时通信** - WebSocket实时数据传输
5. **可扩展性** - 支持插件式扩展新功能

## 开发计划

### 渐进式开发方案

**第一阶段 (1-2周): 调试核心模块**
- 日志管理模块
- 性能分析模块
- 网络请求监控模块

**第二阶段 (1-2周): 存储与数据模块**
- 存储管理模块
- 数据导出功能
- 云存档对接

**第三阶段 (1周): 构建与发布模块**
- 游戏包构建
- 版本管理
- 发布流程

**第四阶段 (1周): 文档与帮助模块**
- API文档
- 开发指南
- 最佳实践

## 第一阶段核心模块设计

### 1. 日志管理模块

#### 功能设计
- **实时日志捕获** - 通过WebSocket连接游戏,实时接收日志
- **日志分类** - 按级别分类 (info/warn/error/debug)
- **日志过滤** - 支持按时间、级别、关键词过滤
- **日志搜索** - 全文搜索日志内容
- **日志导出** - 导出为JSON/CSV/TXT格式
- **日志统计** - 统计错误频率、警告数量等

#### 数据结构
```typescript
interface LogEntry {
  id: string;
  timestamp: number;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  source: string;  // 来源文件/模块
  stack?: string;  // 错误堆栈
  metadata?: any;  // 额外元数据
}
```

### 2. 性能分析模块

#### 功能设计
- **FPS监控** - 实时显示帧率,识别卡顿
- **内存监控** - 内存使用量、内存泄漏检测
- **CPU监控** - CPU占用率、热点函数分析
- **渲染性能** - 渲染时间、Draw Call统计
- **网络性能** - 请求响应时间、带宽使用
- **性能报告** - 生成性能分析报告

#### 数据结构
```typescript
interface PerformanceMetrics {
  fps: number;
  memory: {
    used: number;
    total: number;
    limit: number;
  };
  cpu: number;
  renderTime: number;
  networkLatency: number;
  timestamp: number;
}
```

### 3. 网络请求监控模块

#### 功能设计
- **请求拦截** - 拦截所有HTTP/WebSocket请求
- **请求详情** - 显示请求URL、参数、响应
- **请求时间** - 记录请求耗时
- **错误追踪** - 记录失败请求和错误信息
- **请求重放** - 支持重新发送请求
- **Mock数据** - 支持Mock响应数据用于测试

#### 数据结构
```typescript
interface NetworkRequest {
  id: string;
  url: string;
  method: string;
  headers: object;
  body?: any;
  response?: any;
  status: number;
  duration: number;
  timestamp: number;
  error?: string;
}
```

## 数据流和通信机制设计

### 通信架构

```
┌──────────────┐         ┌──────────────┐
│   Debugger   │◄───────►│    Game      │
│   (客户端)    │ WebSocket│  (小游戏)    │
└──────────────┘         └──────────────┐
       │                        │
       │                        │
       ▼                        ▼
┌──────────────┐         ┌──────────────┐
│  TapTap SDK  │◄───────►│ TapTap API   │
│   (集成层)    │  HTTP   │  (云服务)    │
└──────────────┘         └──────────────┘
```

### WebSocket通信协议

#### 消息类型定义
```typescript
enum MessageType {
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

interface Message {
  type: MessageType;
  payload: any;
  timestamp: number;
  sessionId: string;
}
```

### 数据流设计

#### 实时数据流
1. **游戏端注入SDK** - 在游戏中注入调试SDK代码
2. **建立WebSocket连接** - 调试器与游戏建立实时连接
3. **数据采集** - 游戏端采集日志、性能、网络数据
4. **数据传输** - 通过WebSocket实时传输到调试器
5. **数据展示** - 调试器实时展示数据
6. **数据存储** - 可选存储到本地或云端

#### 历史数据查询
1. **查询请求** - 调试器发送查询命令
2. **数据检索** - 从本地存储或云端检索历史数据
3. **数据返回** - 返回查询结果
4. **数据展示** - 展示历史数据

## 错误处理和测试策略设计

### 错误处理机制

#### 错误分类
```typescript
enum ErrorType {
  CONNECTION_ERROR = 'connection_error',     // 连接错误
  DATA_PARSE_ERROR = 'data_parse_error',     // 数据解析错误
  SDK_INTEGRATION_ERROR = 'sdk_integration_error', // SDK集成错误
  PERMISSION_ERROR = 'permission_error',     // 权限错误
  PERFORMANCE_ERROR = 'performance_error',   // 性能错误
  NETWORK_ERROR = 'network_error'            // 网络错误
}

interface ErrorHandler {
  type: ErrorType;
  message: string;
  stack?: string;
  recoverable: boolean;  // 是否可恢复
  action?: string;       // 建议操作
}
```

#### 错误处理策略

1. **连接错误**
   - 自动重连机制(最多3次)
   - 显示连接状态提示
   - 提供手动重连按钮

2. **数据解析错误**
   - 记录原始数据用于排查
   - 显示错误日志
   - 继续接收后续数据

3. **SDK集成错误**
   - 检测SDK版本兼容性
   - 提供集成指南
   - 自动降级到基础功能

4. **权限错误**
   - 提示用户授权
   - 提供权限申请流程
   - 记录权限状态

### 测试策略

#### 测试层次

```
┌─────────────────────────────────┐
│      E2E测试(端到端测试)         │
│  - 完整调试流程测试              │
│  - 跨平台兼容性测试              │
├─────────────────────────────────┤
│    Integration测试(集成测试)     │
│  - 模块间通信测试                │
│  - SDK集成测试                   │
├─────────────────────────────────┤
│     Unit测试(单元测试)           │
│  - 每个模块功能测试              │
│  - 数据处理逻辑测试              │
├─────────────────────────────────┤
│    Performance测试(性能测试)     │
│  - 大量日志处理测试              │
│  - 实时数据传输测试              │
└─────────────────────────────────┘
```

#### 测试覆盖
- **单元测试覆盖率**: 目标80%以上
- **关键路径测试**: 100%覆盖核心功能
- **边界测试**: 测试极限情况(大量数据、长时间运行)
- **兼容性测试**: 测试不同设备、不同游戏版本

## 技术实现细节

### 项目结构

```
taptap-minigame-debugger/
├── packages/
│   ├── core/                 # 共享核心逻辑
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── logger/
│   │   │   │   ├── performance/
│   │   │   │   ├── network/
│   │   │   │   ├── storage/
│   │   │   │   ├── builder/
│   │   │   │   └─ docs/
│   │   │   ├── communication/
│   │   │   │   ├── websocket/
│   │   │   │   └─ http/
│   │   │   ├── errors/
│   │   │   └─ utils/
│   │   └─ tests/
│   ├── electron-app/         # PC端应用
│   │   ├── src/
│   │   │   ├── main/
│   │   │   └─ renderer/
│   │   └── tests/
│   ├── mobile-app/           # 移动端应用
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── screens/
│   │   │   └─ native/
│   │   └ tests/
│   └─ game-sdk/              # 游戏端SDK
│       ├── src/
│       │   ├── injection/
│       │   ├── collectors/
│       │   └─ communication/
│       └ tests/
├── docs/
│   ├── api/
│   ├── guides/
│   └─ best-practices/
├── examples/
│   └─ demo-game/
└── tools/
    └── build-scripts/
```

### 关键技术点

#### 1. WebSocket实时通信
- 使用Socket.io或原生WebSocket
- 支持心跳检测和自动重连
- 消息队列管理,防止数据丢失

#### 2. 跨平台数据共享
- 使用Monorepo管理共享代码
- TypeScript类型定义共享
- 平台适配层隔离差异

#### 3. 游戏SDK注入
- 提供轻量级SDK代码
- 支持动态注入和静态集成
- 最小化对游戏性能影响

#### 4. 性能优化
- 数据分批传输,避免阻塞
- 本地缓存减少网络请求
- 懒加载和按需渲染

## 部署和发布

### PC端部署
- Electron打包为可执行文件
- Windows/Mac/Linux三平台支持
- 自动更新机制

### 移动端部署
- React Native打包为原生应用
- iOS/Android双平台支持
- 应用商店发布

### SDK发布
- NPM包发布
- 版本管理和兼容性检查
- 集成文档和示例

## 后续扩展

### 第二阶段功能
- 存储管理模块
- 数据导出和云存档
- BUG修复辅助工具

### 第三阶段功能
- 游戏包构建工具
- 版本管理系统
- 发布流程自动化

### 第四阶段功能
- 完整API文档
- 开发指南和教程
- 最佳实践和示例

## 成功标准

### 第一阶段验收标准
- 日志实时捕获和展示正常
- 性能数据准确采集
- 网络请求完整拦截
- WebSocket连接稳定
- 跨平台兼容性良好
- 单元测试覆盖率>80%

### 整体项目验收标准
- 所有功能模块正常运行
- 跨三平台(PC/手机/平板)兼容
- 性能指标达标(响应时间<100ms)
- 文档完整清晰
- 用户反馈良好

## 风险和挑战

### 技术风险
- WebSocket连接稳定性
- 跨平台兼容性问题
- SDK注入对游戏性能影响

### 解决方案
- 完善的错误处理和重连机制
- 充分的兼容性测试
- SDK性能优化和最小化设计

## 参考资料

- [TapSDK v4 文档](https://developer.taptap.cn/docs/en/sdk/integration-guides/unity/)
- [TapTap Open API MCP](https://www.npmjs.com/package/@taptap/instant-games-open-mcp)
- [Electron 官方文档](https://www.electronjs.org/docs)
- [React Native 官方文档](https://reactnative.dev/docs)