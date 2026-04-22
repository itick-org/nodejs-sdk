# iTick SDK 示例指南

欢迎来到 iTick SDK 示例教程！这里包含了从入门到精通的完整示例代码。

## 📚 示例目录

### 快速开始 (5 分钟)
- **[01-quickstart.ts](./01-quickstart.ts)** - 最简单的使用示例
  - 创建客户端
  - 获取股票报价
  - 基础错误处理

### 初始化和配置 ⭐
- **[02-initialization.ts](./02-initialization.ts)** - ClientOptions 配置完整指南
  - 默认参数
  - 自定义 baseURL 和 wssURL
  - 环境变量配置
  - **生产环境 vs 免费体验环境**
  - 多客户端场景

### HTTP 接口
- **[03-http-requests.ts](./03-http-requests.ts)** - 所有数据接口详解
  - Tick 数据（最新成交）
  - Quote 数据（实时行情）
  - Depth 数据（盘口深度）
  - Kline 数据（K线数据）
  - 批量请求

### WebSocket - 单实例
- **[04-websocket-single.ts](./04-websocket-single.ts)** - 单个客户端的 WebSocket 连接
  - 基础连接
  - 消息处理
  - 错误处理
  - 自定义 WebSocket URL
  - 连接状态监控

### 错误处理
- **[05-error-handling.ts](./05-error-handling.ts)** - 完整的错误处理指南
  - 基础错误处理
  - 重试机制（指数退避）
  - 超时控制
  - WebSocket 断线重连
  - 生产级错误处理包装器

### 实际应用
- **[06-real-app-monitor.ts](./06-real-app-monitor.ts)** - 实时股票监控应用
  - 实际应用示例
  - 格式化输出
  - 实时更新
  - 专业的 UI 设计

### 高级用法
- **[07-advanced-usage.ts](./07-advanced-usage.ts)** - 生产级最佳实践
  - 多环境配置管理
  - 模块化架构
  - 类型安全处理
  - 缓存策略
  - 性能监控指标

## 🚀 快速开始

### 1. 设置环境变量

```bash
# 使用生产环境
export ITICK_TOKEN="your-api-token"
export API_BASE_URL="https://api.itick.org/stock"
export API_WSS_URL="wss://api.itick.org/stock"

# 或使用免费体验环境
export ITICK_TOKEN="your-trial-token"
export API_BASE_URL="https://api-free.itick.org/stock"
export API_WSS_URL="wss://api-free.itick.org/stock"
```

### 2. 运行最简单的示例
```bash
npx ts-node example/01-quickstart.ts
```

### 3. 依次学习其他示例
```bash
npx ts-node example/02-initialization.ts   # 学习配置
npx ts-node example/03-http-requests.ts    # 学习 HTTP 接口
npx ts-node example/04-websocket-single.ts # 学习 WebSocket
npx ts-node example/05-error-handling.ts   # 学习错误处理
npx ts-node example/06-real-app-monitor.ts # 查看完整应用
npx ts-node example/07-advanced-usage.ts   # 学习最佳实践
```

## 📍 API 地址参考

### 官方文档
[查看完整的 API 地址列表](https://docs.itick.org/api-url.md)

### 生产环境 (Production)
```
股票: https://api.itick.org/stock | wss://api.itick.org/stock
期货: https://api.itick.org/future | wss://api.itick.org/future
基金: https://api.itick.org/fund | wss://api.itick.org/fund
外汇: https://api.itick.org/forex | wss://api.itick.org/forex
指数: https://api.itick.org/indices | wss://api.itick.org/indices
加密: https://api.itick.org/crypto | wss://api.itick.org/crypto
```

### 免费体验环境 (Free Trial)
```
股票: https://api-free.itick.org/stock | wss://api-free.itick.org/stock
期货: https://api-free.itick.org/future | wss://api-free.itick.org/future
基金: https://api-free.itick.org/fund | wss://api-free.itick.org/fund
外汇: https://api-free.itick.org/forex | wss://api-free.itick.org/forex
指数: https://api-free.itick.org/indices | wss://api-free.itick.org/indices
加密: https://api-free.itick.org/crypto | wss://api-free.itick.org/crypto
```

## 💡 常见使用场景

### 场景 1: 获取最新股票行情
```bash
npx ts-node example/01-quickstart.ts
```

### 场景 2: 实时监控多个股票
```bash
npx ts-node example/06-real-app-monitor.ts
```

### 场景 3: 建立 WebSocket 连接接收实时推送
```bash
npx ts-node example/04-websocket-single.ts
```

### 场景 4: 实现完整的错误处理
```bash
npx ts-node example/05-error-handling.ts
```

### 场景 5: 实现完整的生产应用
参考 07-advanced-usage.ts 中的最佳实践

## 🔧 编辑和扩展示例

所有示例都可以直接修改使用：

```bash
# 修改示例代码
vi example/01-quickstart.ts

# 运行修改后的代码
npx ts-node example/01-quickstart.ts
```

## 📝 代码结构

每个示例都遵循以下结构：

```typescript
/**
 * 文件顶部注释：说明用途和运行方式
 */

// 导入必要的模块和类型
import { StockClient } from '../src/index';

/**
 * 主要演示类或函数
 */
class/function Demo {
    // 实现细节
}

/**
 * 主函数
 */
async function main() {
    // 环境检查
    if (!token) {
        console.error('错误提示');
        process.exit(1);
    }
    
    // 运行演示
}

// 启动应用
main();
```

## 🎯 学习建议

1. **按顺序学习** - 遵循推荐的学习路径
2. **边学边练** - 修改示例代码，看看会发生什么
3. **理解原理** - 不仅要看代码，还要理解为什么这样做
4. **参考文档** - 查看主 README.md 了解详细的接口文档
5. **实战应用** - 将学到的知识应用到实际项目中

## 🐛 遇到问题？

### 问题：Token 错误
- 检查环境变量是否正确设置
- 确保 Token 有效性

### 问题：连接超时
- 检查网络连接
- 验证 API 端点是否可访问
- 查看 05-error-handling.ts 的超时处理

### 问题：WebSocket 连接失败
- 确保端点支持 WebSocket
- 检查防火墙设置
- 查看 04-websocket-single.ts 的日志

## 📚 扩展阅读

- [SDK 文档](../README.md)
- [类型定义](../src/types) - API 响应类型

## ✅ 检查清单

学完所有示例后，你应该能够：

- [ ] 创建和配置 iTick 客户端
- [ ] 获取各类市场数据（Tick、Quote、Depth、Kline）
- [ ] 建立和管理 WebSocket 连接
- [ ] 实现完整的错误处理
- [ ] 优化应用性能
- [ ] 在生产环境中部署

## 🎉 下一步

完成所有示例后：

1. 浏览 [src/](../src/) 查看 SDK 源代码
2. 查看主 README.md 了解更多配置选项
3. 在你的项目中集成 iTick SDK
4. 参考生产级最佳实践优化你的应用

祝你使用愉快！如有问题，欢迎反馈。 🚀
