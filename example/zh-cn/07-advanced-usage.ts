/**
 * 高级用法
 * 
 * 展示如何在实际项目中使用 iTick SDK 的高级技巧
 * 包括：
 * - 多环境配置
 * - 模块化架构
 * - 类型安全使用
 * - 性能优化
 * 
 * 运行方式:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/08-advanced-usage.ts
 */

import { StockClient } from '../../src/index';
import type { ClientOptions, APIResponse } from '../../src/index';

/**
 * 环境配置
 */
/**
 * API 地址参考: https://docs.itick.org/api-url.md
 */
class EnvironmentConfig {
    static readonly ENVIRONMENTS = {
        development: {
            baseURL: 'http://localhost:8080/stock',
            wssURL: 'ws://localhost:8081/stock',
            timeout: 10000,
            retries: 5
        },
        // 免费体验环境
        'free-trial': {
            baseURL: 'https://api-free.itick.org/stock',
            wssURL: 'wss://api-free.itick.org/stock',
            timeout: 8000,
            retries: 3
        },
        // 生产环境
        production: {
            baseURL: 'https://api.itick.org/stock',
            wssURL: 'wss://api.itick.org/stock',
            timeout: 5000,
            retries: 2
        }
    };

    static getConfig(env: string = process.env.NODE_ENV || 'production') {
        const config = this.ENVIRONMENTS[env as keyof typeof this.ENVIRONMENTS];
        if (!config) {
            throw new Error(`未知的环境: ${env}`);
        }
        return config;
    }
}

/**
 * 演示 1: 多环境配置
 */
function demo1_MultiEnvironment() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('演示 1: 多环境配置管理');
    console.log('═══════════════════════════════════════════════\n');

    console.log('代码示例:\n');
    console.log(`
class EnvironmentConfig {
  static ENVIRONMENTS = {
    development: { baseURL: 'http://localhost:8080', ... },
    staging: { baseURL: 'https://staging-api...', ... },
    production: { baseURL: 'https://api.itick.org', ... }
  };
  
  static getConfig(env: string) {
    return this.ENVIRONMENTS[env];
  }
}
    `);

    // 展示不同环境的配置
    for (const [env, config] of Object.entries(EnvironmentConfig.ENVIRONMENTS)) {
        console.log(`\n► 环境: ${env}`);
        console.log(`  baseURL: ${config.baseURL}`);
        console.log(`  wssURL: ${config.wssURL}`);
        console.log(`  timeout: ${config.timeout}ms`);
        console.log(`  retries: ${config.retries}`);
    }
}

/**
 * 演示 2: 模块化客户端工厂
 */
function demo2_ModularArchitecture() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('演示 2: 模块化架构和工厂模式');
    console.log('═══════════════════════════════════════════════\n');

    // 定义不同模块的数据接口
    interface ClientConfig {
        token: string;
        region: string;
        options?: ClientOptions;
    }

    // 创建模块特定的客户端工厂
    class ClientFactory {
        static createStockClient(config: ClientConfig): StockClient {
            console.log(`✓ 创建股票客户端 (区域: ${config.region})`);
            return new StockClient(config.token, config.options);
        }

        static createForexClient(config: ClientConfig): StockClient {
            console.log(`✓ 创建外汇客户端 (区域: ${config.region})`);
            return new StockClient(config.token, config.options);
        }

        static createCryptoClient(config: ClientConfig): StockClient {
            console.log(`✓ 创建加密货币客户端 (区域: ${config.region})`);
            return new StockClient(config.token, config.options);
        }
    }

    console.log('代码示例:\n');
    console.log(`
class ClientFactory {
  static createStockClient(config: ClientConfig): StockClient { ... }
  static createForexClient(config: ClientConfig): StockClient { ... }
  static createCryptoClient(config: ClientConfig): StockClient { ... }
}
    `);

    console.log('\n► 使用工厂创建客户端:\n');

    const config: ClientConfig = {
        token: 'your-token',
        region: 'HK',
        options: { baseURL: 'https://api.itick.org' }
    };

    const stockClient = ClientFactory.createStockClient(config);
    const forexClient = ClientFactory.createForexClient(config);
    const cryptoClient = ClientFactory.createCryptoClient(config);
}

/**
 * 演示 3: 类型安全的数据处理
 */
function demo3_TypeSafeDataHandling() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('演示 3: 类型安全的数据处理');
    console.log('═══════════════════════════════════════════════\n');

    // 定义类型安全的数据操作
    interface SafeAPIResponse<T> {
        ok: boolean;
        data?: T;
        error?: string;
    }

    // 安全的响应处理器
    class SafeResponseHandler {
        static handle<T>(response: APIResponse<T>): SafeAPIResponse<T> {
            if (response.code !== 0 || !response.data) {
                return {
                    ok: false,
                    error: response.msg || '未知错误'
                };
            }

            return {
                ok: true,
                data: response.data
            };
        }

        static async handleBatch<T>(
            responses: APIResponse<T>[]
        ): Promise<SafeAPIResponse<T[]>> {
            const data: T[] = [];
            const errors: string[] = [];

            for (const response of responses) {
                const result = this.handle(response);
                if (result.ok && result.data) {
                    data.push(result.data);
                } else {
                    errors.push(result.error || '未知错误');
                }
            }

            return errors.length === 0
                ? { ok: true, data }
                : { ok: false, error: `部分请求失败: ${errors.join('; ')}` };
        }
    }

    console.log('代码示例:\n');
    console.log(`
class SafeResponseHandler {
  static handle<T>(response: APIResponse<T>): SafeAPIResponse<T> {
    if (response.code !== 0 || !response.data) {
      return { ok: false, error: response.msg };
    }
    return { ok: true, data: response.data };
  }

  static async handleBatch<T>(responses: APIResponse<T>[]) {
    // 处理多个响应
  }
}
    `);

    console.log('\n✅ 类型安全的数据处理已应用');
}

/**
 * 演示 4: 缓存策略
 */
function demo4_CachingStrategy() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('演示 4: 缓存策略优化');
    console.log('═══════════════════════════════════════════════\n');

    // 简单的缓存实现
    interface CacheItem<T> {
        data: T;
        timestamp: number;
        ttl: number;
    }

    class CacheManager {
        private cache = new Map<string, CacheItem<any>>();

        set<T>(key: string, data: T, ttlMs: number = 60000): void {
            this.cache.set(key, {
                data,
                timestamp: Date.now(),
                ttl: ttlMs
            });
        }

        get<T>(key: string): T | null {
            const item = this.cache.get(key);

            if (!item) {
                return null;
            }

            // 检查是否过期
            if (Date.now() - item.timestamp > item.ttl) {
                this.cache.delete(key);
                return null;
            }

            return item.data as T;
        }

        clear(): void {
            this.cache.clear();
        }

        getStats(): { size: number; keys: string[] } {
            return {
                size: this.cache.size,
                keys: Array.from(this.cache.keys())
            };
        }
    }

    console.log('代码示例:\n');
    console.log(`
class CacheManager {
  set<T>(key: string, data: T, ttlMs: number): void
  get<T>(key: string): T | null
  clear(): void
  getStats(): { size: number; keys: string[] }
}

// 使用示例
const cache = new CacheManager();
cache.set('HK.700', stockData, 30000); // 缓存 30 秒
const cached = cache.get('HK.700');    // 从缓存获取
    `);

    // 演示缓存
    console.log('\n► 缓存演示:\n');

    const cache = new CacheManager();
    
    // 缓存一些数据
    cache.set('AAPL', { price: 150 }, 30000);
    cache.set('MSFT', { price: 300 }, 30000);
    
    console.log(`✓ 添加 2 条缓存项`);
    console.log(`✓ 缓存统计:`, cache.getStats());
    
    // 查询缓存
    const cached = cache.get('AAPL');
    console.log(`✓ 查询 AAPL: ${cached ? JSON.stringify(cached) : '(未找到)'}`);
}

/**
 * 演示 5: 性能监控和指标收集
 */
function demo5_PerformanceMonitoring() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('演示 5: 性能监控和指标收集');
    console.log('═══════════════════════════════════════════════\n');

    interface Metrics {
        requestCount: number;
        successCount: number;
        errorCount: number;
        totalResponseTime: number;
        minResponseTime: number;
        maxResponseTime: number;
        avgResponseTime: number;
    }

    class PerformanceMonitor {
        private metrics: Metrics = {
            requestCount: 0,
            successCount: 0,
            errorCount: 0,
            totalResponseTime: 0,
            minResponseTime: Infinity,
            maxResponseTime: 0,
            avgResponseTime: 0
        };

        recordRequest(responseTime: number, success: boolean): void {
            this.metrics.requestCount++;
            this.metrics.totalResponseTime += responseTime;
            this.metrics.minResponseTime = Math.min(
                this.metrics.minResponseTime,
                responseTime
            );
            this.metrics.maxResponseTime = Math.max(
                this.metrics.maxResponseTime,
                responseTime
            );

            if (success) {
                this.metrics.successCount++;
            } else {
                this.metrics.errorCount++;
            }

            this.metrics.avgResponseTime =
                this.metrics.totalResponseTime / this.metrics.requestCount;
        }

        getMetrics(): Metrics {
            return { ...this.metrics };
        }

        getSuccessRate(): string {
            if (this.metrics.requestCount === 0) return '0%';
            const rate = (
                (this.metrics.successCount / this.metrics.requestCount) *
                100
            ).toFixed(2);
            return `${rate}%`;
        }

        print(): void {
            console.log('\n📊 性能指标:');
            console.log(`  请求总数: ${this.metrics.requestCount}`);
            console.log(`  成功: ${this.metrics.successCount}, 失败: ${this.metrics.errorCount}`);
            console.log(`  成功率: ${this.getSuccessRate()}`);
            console.log(`  响应时间: 最小 ${this.metrics.minResponseTime.toFixed(2)}ms, 最大 ${this.metrics.maxResponseTime.toFixed(2)}ms, 平均 ${this.metrics.avgResponseTime.toFixed(2)}ms`);
        }
    }

    console.log('代码示例:\n');
    console.log(`
class PerformanceMonitor {
  recordRequest(responseTime: number, success: boolean): void
  getMetrics(): Metrics
  getSuccessRate(): string
  print(): void
}
    `);

    // 演示性能监控
    console.log('\n► 性能监控演示:\n');

    const monitor = new PerformanceMonitor();

    // 模拟一些请求
    monitor.recordRequest(45, true);
    monitor.recordRequest(52, true);
    monitor.recordRequest(48, true);
    monitor.recordRequest(1000, false);  // 失败的请求
    monitor.recordRequest(50, true);

    monitor.print();
}

/**
 * 高级用法总结
 */
function summary() {
    console.log(`
═══════════════════════════════════════════════════════════
                    🎓 高级用法总结

1️⃣  多环境配置
   • 为不同环境配置不同的 API 端点
   • 使用环境变量管理配置
   • 动态加载配置

2️⃣  模块化架构
   • 使用工厂模式创建客户端
   • 为不同模块独立配置
   • 便于测试和维护

3️⃣  类型安全
   • 充分利用 TypeScript 类型
   • 创建类型安全的包装器
   • 验证 API 响应

4️⃣  缓存优化
   • 实现智能缓存层
   • 设置适当的 TTL
   • 减少 API 调用

5️⃣  性能监控
   • 收集请求指标
   • 计算成功率
   • 分析响应时间

6️⃣  生产最佳实践
   • 实现完整的错误处理
   • 使用日志记录
   • 监控应用性能
   • 实现断路器模式
   • 使用连接池

═══════════════════════════════════════════════════════════
    `);
}

async function main() {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║           iTick SDK - 高级用法完整指南                   ║
║                                                            ║
║  学习在实际项目中使用 SDK 的最佳实践和高级技巧          ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);

    demo1_MultiEnvironment();
    demo2_ModularArchitecture();
    demo3_TypeSafeDataHandling();
    demo4_CachingStrategy();
    demo5_PerformanceMonitoring();
    summary();

    console.log('\n✅ 所有演示已完成！\n');
}

main().catch(console.error);
