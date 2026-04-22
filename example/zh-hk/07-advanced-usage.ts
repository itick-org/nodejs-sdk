/**
 * 進階用法
 * 
 * 展示如何在實際專案中使用 iTick SDK 的進階技巧
 * 包括：
 * - 多環境組態
 * - 模組化架構
 * - 類型安全使用
 * - 效能優化
 * 
 * 運行方式:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/08-advanced-usage.ts
 */

import { StockClient } from '../../src/index';
import type { ClientOptions, APIResponse } from '../../src/index';

/**
 * 環境組態
 */
/**
 * API 位址參考: https://docs.itick.org/api-url.md
 */
class EnvironmentConfig {
    static readonly ENVIRONMENTS = {
        development: {
            baseURL: 'http://localhost:8080/stock',
            wssURL: 'ws://localhost:8081/stock',
            timeout: 10000,
            retries: 5
        },
        // 免費體驗環境
        'free-trial': {
            baseURL: 'https://api-free.itick.org/stock',
            wssURL: 'wss://api-free.itick.org/stock',
            timeout: 8000,
            retries: 3
        },
        // 生產環境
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
            throw new Error(`未知的環境: ${env}`);
        }
        return config;
    }
}

/**
 * 示範 1: 多環境組態
 */
function demo1_MultiEnvironment() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('示範 1: 多環境組態管理');
    console.log('═══════════════════════════════════════════════\n');

    console.log('代碼範例:\n');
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

    // 展示不同環境的組態
    for (const [env, config] of Object.entries(EnvironmentConfig.ENVIRONMENTS)) {
        console.log(`\n► 環境: ${env}`);
        console.log(`  baseURL: ${config.baseURL}`);
        console.log(`  wssURL: ${config.wssURL}`);
        console.log(`  timeout: ${config.timeout}ms`);
        console.log(`  retries: ${config.retries}`);
    }
}

/**
 * 示範 2: 模組化客戶端工廠
 */
function demo2_ModularArchitecture() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('示範 2: 模組化架構和工廠模式');
    console.log('═══════════════════════════════════════════════\n');

    // 定義不同模組的數據介面
    interface ClientConfig {
        token: string;
        region: string;
        options?: ClientOptions;
    }

    // 建立模組特定的客戶端工廠
    class ClientFactory {
        static createStockClient(config: ClientConfig): StockClient {
            console.log(`✓ 建立股票客戶端 (區域: ${config.region})`);
            return new StockClient(config.token, config.options);
        }

        static createForexClient(config: ClientConfig): StockClient {
            console.log(`✓ 建立外匯客戶端 (區域: ${config.region})`);
            return new StockClient(config.token, config.options);
        }

        static createCryptoClient(config: ClientConfig): StockClient {
            console.log(`✓ 建立加密貨幣客戶端 (區域: ${config.region})`);
            return new StockClient(config.token, config.options);
        }
    }

    console.log('代碼範例:\n');
    console.log(`
class ClientFactory {
  static createStockClient(config: ClientConfig): StockClient { ... }
  static createForexClient(config: ClientConfig): StockClient { ... }
  static createCryptoClient(config: ClientConfig): StockClient { ... }
}
    `);

    console.log('\n► 使用工廠建立客戶端:\n');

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
 * 示範 3: 類型安全的數據處理
 */
function demo3_TypeSafeDataHandling() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('示範 3: 類型安全的數據處理');
    console.log('═══════════════════════════════════════════════\n');

    // 定義類型安全的數據操作
    interface SafeAPIResponse<T> {
        ok: boolean;
        data?: T;
        error?: string;
    }

    // 安全的響應處理器
    class SafeResponseHandler {
        static handle<T>(response: APIResponse<T>): SafeAPIResponse<T> {
            if (response.code !== 0 || !response.data) {
                return {
                    ok: false,
                    error: response.msg || '未知錯誤'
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
                    errors.push(result.error || '未知錯誤');
                }
            }

            return errors.length === 0
                ? { ok: true, data }
                : { ok: false, error: `部分請求失敗: ${errors.join('; ')}` };
        }
    }

    console.log('代碼範例:\n');
    console.log(`
class SafeResponseHandler {
  static handle<T>(response: APIResponse<T>): SafeAPIResponse<T> {
    if (response.code !== 0 || !response.data) {
      return { ok: false, error: response.msg };
    }
    return { ok: true, data: response.data };
  }

  static async handleBatch<T>(responses: APIResponse<T>[]) {
    // 處理多個響應
  }

}
    `);

    console.log('\n✅ 類型安全的數據處理已應用');
}

/**
 * 示範 4: 快取策略
 */
function demo4_CachingStrategy() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('示範 4: 快取策略優化');
    console.log('═══════════════════════════════════════════════\n');

    // 簡單的快取實現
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

            // 檢查是否過期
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

    console.log('代碼範例:\n');
    console.log(`
class CacheManager {
  set<T>(key: string, data: T, ttlMs: number): void
  get<T>(key: string): T | null
  clear(): void
  getStats(): { size: number; keys: string[] }
}

// 使用範例
const cache = new CacheManager();
cache.set('HK.700', stockData, 30000); // 快取 30 秒
const cached = cache.get('HK.700');    // 從快取獲取
    `);

    // 示範快取
    console.log('\n► 快取示範:\n');

    const cache = new CacheManager();
    
    // 快取一些數據
    cache.set('AAPL', { price: 150 }, 30000);
    cache.set('MSFT', { price: 300 }, 30000);
    
    console.log(`✓ 新增 2 條快取項`);
    console.log(`✓ 快取統計:`, cache.getStats());
    
    // 查詢快取
    const cached = cache.get('AAPL');
    console.log(`✓ 查詢 AAPL: ${cached ? JSON.stringify(cached) : '(未找到)'}`);
}

/**
 * 示範 5: 效能監控和指標收集
 */
function demo5_PerformanceMonitoring() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('示範 5: 效能監控和指標收集');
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
            console.log('\n📊 效能指標:');
            console.log(`  請求總數: ${this.metrics.requestCount}`);
            console.log(`  成功: ${this.metrics.successCount}, 失敗: ${this.metrics.errorCount}`);
            console.log(`  成功率: ${this.getSuccessRate()}`);
            console.log(`  響應時間: 最小 ${this.metrics.minResponseTime.toFixed(2)}ms, 最大 ${this.metrics.maxResponseTime.toFixed(2)}ms, 平均 ${this.metrics.avgResponseTime.toFixed(2)}ms`);
        }
    }

    console.log('代碼範例:\n');
    console.log(`
class PerformanceMonitor {
  recordRequest(responseTime: number, success: boolean): void
  getMetrics(): Metrics
  getSuccessRate(): string
  print(): void
}
    `);

    // 示範效能監控
    console.log('\n► 效能監控示範:\n');

    const monitor = new PerformanceMonitor();

    // 模擬一些請求
    monitor.recordRequest(45, true);
    monitor.recordRequest(52, true);
    monitor.recordRequest(48, true);
    monitor.recordRequest(1000, false);  // 失敗的請求
    monitor.recordRequest(50, true);

    monitor.print();
}

/**
 * 進階用法總結
 */
function summary() {
    console.log(`
═══════════════════════════════════════════════════════════
                    🎓 進階用法總結

1️⃣  多環境組態
   • 為不同環境組態不同的 API 端點
   • 使用環境變數管理組態
   • 動態載入組態

2️⃣  模組化架構
   • 使用工廠模式建立客戶端
   • 為不同模組獨立組態
   • 便於測試和維護

3️⃣  類型安全
   • 充分利用 TypeScript 類型
   • 建立類型安全的包裝器
   • 驗證 API 響應

4️⃣  快取優化
   • 實現智能快取層
   • 設定適當的 TTL
   • 減少 API 調用

5️⃣  效能監控
   • 收集請求指標
   • 計算成功率
   • 分析響應時間

6️⃣  生產最佳實踐
   • 實現完整的錯誤處理
   • 使用日誌記錄
   • 監控應用效能
   • 實現斷路器模式
   • 使用連線池

═══════════════════════════════════════════════════════════
    `);
}

async function main() {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║           iTick SDK - 進階用法完整指南                   ║
║                                                            ║
║  學習在實際專案中使用 SDK 的最佳實踐和進階技巧          ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);

    demo1_MultiEnvironment();
    demo2_ModularArchitecture();
    demo3_TypeSafeDataHandling();
    demo4_CachingStrategy();
    demo5_PerformanceMonitoring();
    summary();

    console.log('\n✅ 所有示範已完成！\n');
}

main().catch(console.error);
