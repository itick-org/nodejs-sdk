/**
 * Advanced Usage
 * 
 * Demonstrates advanced techniques for using iTick SDK in real projects
 * Including:
 * - Multi-environment configuration
 * - Modular architecture
 * - Type-safe usage
 * - Performance optimization
 * 
 * How to run:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/08-advanced-usage.ts
 */

import { StockClient } from '../../src/index';
import type { ClientOptions, APIResponse } from '../../src/index';

/**
 * Environment configuration
 */
/**
 * API address reference: https://docs.itick.org/api-url.md
 */
class EnvironmentConfig {
    static readonly ENVIRONMENTS = {
        development: {
            baseURL: 'http://localhost:8080/stock',
            wssURL: 'ws://localhost:8081/stock',
            timeout: 10000,
            retries: 5
        },
        // Free trial environment
        'free-trial': {
            baseURL: 'https://api-free.itick.org/stock',
            wssURL: 'wss://api-free.itick.org/stock',
            timeout: 8000,
            retries: 3
        },
        // Production environment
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
            throw new Error(`Unknown environment: ${env}`);
        }
        return config;
    }
}

/**
 * Demo 1: Multi-environment configuration
 */
function demo1_MultiEnvironment() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('Demo 1: Multi-Environment Configuration Management');
    console.log('═══════════════════════════════════════════════\n');

    console.log('Code Example:\n');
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

    // Display configurations for different environments
    for (const [env, config] of Object.entries(EnvironmentConfig.ENVIRONMENTS)) {
        console.log(`\n► Environment: ${env}`);
        console.log(`  baseURL: ${config.baseURL}`);
        console.log(`  wssURL: ${config.wssURL}`);
        console.log(`  timeout: ${config.timeout}ms`);
        console.log(`  retries: ${config.retries}`);
    }
}

/**
 * Demo 2: Modular client factory
 */
function demo2_ModularArchitecture() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('Demo 2: Modular Architecture and Factory Pattern');
    console.log('═══════════════════════════════════════════════\n');

    // Define data interfaces for different modules
    interface ClientConfig {
        token: string;
        region: string;
        options?: ClientOptions;
    }

    // Create module-specific client factory
    class ClientFactory {
        static createStockClient(config: ClientConfig): StockClient {
            console.log(`✓ Creating stock client (Region: ${config.region})`);
            return new StockClient(config.token, config.options);
        }

        static createForexClient(config: ClientConfig): StockClient {
            console.log(`✓ Creating forex client (Region: ${config.region})`);
            return new StockClient(config.token, config.options);
        }

        static createCryptoClient(config: ClientConfig): StockClient {
            console.log(`✓ Creating cryptocurrency client (Region: ${config.region})`);
            return new StockClient(config.token, config.options);
        }
    }

    console.log('Code Example:\n');
    console.log(`
class ClientFactory {
  static createStockClient(config: ClientConfig): StockClient { ... }
  static createForexClient(config: ClientConfig): StockClient { ... }
  static createCryptoClient(config: ClientConfig): StockClient { ... }
}
    `);

    console.log('\n► Creating clients using factory:\n');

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
 * Demo 3: Type-safe data handling
 */
function demo3_TypeSafeDataHandling() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('Demo 3: Type-Safe Data Handling');
    console.log('═══════════════════════════════════════════════\n');

    // Define type-safe data operations
    interface SafeAPIResponse<T> {
        ok: boolean;
        data?: T;
        error?: string;
    }

    // Safe response handler
    class SafeResponseHandler {
        static handle<T>(response: APIResponse<T>): SafeAPIResponse<T> {
            if (response.code !== 0 || !response.data) {
                return {
                    ok: false,
                    error: response.msg || 'Unknown error'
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
                    errors.push(result.error || 'Unknown error');
                }
            }

            return errors.length === 0
                ? { ok: true, data }
                : { ok: false, error: `Partial request failure: ${errors.join('; ')}` };
        }
    }

    console.log('Code Example:\n');
    console.log(`
class SafeResponseHandler {
  static handle<T>(response: APIResponse<T>): SafeAPIResponse<T> {
    if (response.code !== 0 || !response.data) {
      return { ok: false, error: response.msg };
    }
    return { ok: true, data: response.data };
  }

  static async handleBatch<T>(responses: APIResponse<T>[]) {
    // Process multiple responses
  }
}
    `);

    console.log('\n✅ Type-safe data handling applied');
}

/**
 * Demo 4: Caching strategy
 */
function demo4_CachingStrategy() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('Demo 4: Caching Strategy Optimization');
    console.log('═══════════════════════════════════════════════\n');

    // Simple cache implementation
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

            // Check if expired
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

    console.log('Code Example:\n');
    console.log(`
class CacheManager {
  set<T>(key: string, data: T, ttlMs: number): void
  get<T>(key: string): T | null
  clear(): void
  getStats(): { size: number; keys: string[] }
}

// Usage example
const cache = new CacheManager();
cache.set('HK.700', stockData, 30000); // Cache for 30 seconds
const cached = cache.get('HK.700');    // Retrieve from cache
    `);

    // Demonstrate caching
    console.log('\n► Caching demonstration:\n');

    const cache = new CacheManager();
    
    // Cache some data
    cache.set('AAPL', { price: 150 }, 30000);
    cache.set('MSFT', { price: 300 }, 30000);
    
    console.log(`✓ Added 2 cache items`);
    console.log(`✓ Cache stats:`, cache.getStats());
    
    // Query cache
    const cached = cache.get('AAPL');
    console.log(`✓ Query AAPL: ${cached ? JSON.stringify(cached) : '(not found)'}`);
}

/**
 * Demo 5: Performance monitoring and metrics collection
 */
function demo5_PerformanceMonitoring() {
    console.log('\n═══════════════════════════════════════════════');
    console.log('Demo 5: Performance Monitoring and Metrics Collection');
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
            console.log('\n📊 Performance Metrics:');
            console.log(`  Total Requests: ${this.metrics.requestCount}`);
            console.log(`  Success: ${this.metrics.successCount}, Failed: ${this.metrics.errorCount}`);
            console.log(`  Success Rate: ${this.getSuccessRate()}`);
            console.log(`  Response Time: Min ${this.metrics.minResponseTime.toFixed(2)}ms, Max ${this.metrics.maxResponseTime.toFixed(2)}ms, Avg ${this.metrics.avgResponseTime.toFixed(2)}ms`);
        }
    }

    console.log('Code Example:\n');
    console.log(`
class PerformanceMonitor {
  recordRequest(responseTime: number, success: boolean): void
  getMetrics(): Metrics
  getSuccessRate(): string
  print(): void
}
    `);

    // Demonstrate performance monitoring
    console.log('\n► Performance monitoring demonstration:\n');

    const monitor = new PerformanceMonitor();

    // Simulate some requests
    monitor.recordRequest(45, true);
    monitor.recordRequest(52, true);
    monitor.recordRequest(48, true);
    monitor.recordRequest(1000, false);  // Failed request
    monitor.recordRequest(50, true);

    monitor.print();
}

/**
 * Advanced usage summary
 */
function summary() {
    console.log(`
═══════════════════════════════════════════════════════════
                    🎓 Advanced Usage Summary

1️⃣  Multi-Environment Configuration
   • Configure different API endpoints for different environments
   • Use environment variables to manage configuration
   • Dynamically load configuration

2️⃣  Modular Architecture
   • Use factory pattern to create clients
   • Configure independently for different modules
   • Easy to test and maintain

3️⃣  Type Safety
   • Fully leverage TypeScript types
   • Create type-safe wrappers
   • Validate API responses

4️⃣  Caching Optimization
   • Implement intelligent caching layer
   • Set appropriate TTL
   • Reduce API calls

5️⃣  Performance Monitoring
   • Collect request metrics
   • Calculate success rate
   • Analyze response times

6️⃣  Production Best Practices
   • Implement complete error handling
   • Use logging
   • Monitor application performance
   • Implement circuit breaker pattern
   • Use connection pooling

═══════════════════════════════════════════════════════════
    `);
}

async function main() {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║           iTick SDK - Advanced Usage Complete Guide       ║
║                                                            ║
║  Learn best practices and advanced techniques for         ║
║  using the SDK in real projects                           ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);

    demo1_MultiEnvironment();
    demo2_ModularArchitecture();
    demo3_TypeSafeDataHandling();
    demo4_CachingStrategy();
    demo5_PerformanceMonitoring();
    summary();

    console.log('\n✅ All demos completed!\n');
}

main().catch(console.error);
