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