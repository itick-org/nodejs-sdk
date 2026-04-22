/**
 * 错误处理和最佳实践
 * 
 * 演示如何正确处理错误、实现重试机制和日志记录
 * 
 * 运行方式:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/06-error-handling.ts
 */

import { StockClient } from '../../src/index';
import type { APIResponse, QuoteData } from '../../src/index';

/**
 * 简单日志记录器
 */
class Logger {
    private name: string;

    constructor(name: string) {
        this.name = name;
    }

    info(message: string) {
        console.log(`[${this.getTime()}] ℹ️  [${this.name}] ${message}`);
    }

    error(message: string, error?: Error) {
        console.error(`[${this.getTime()}] ❌ [${this.name}] ${message}`);
        if (error) {
            console.error(`    原因: ${error.message}`);
        }
    }

    warn(message: string) {
        console.warn(`[${this.getTime()}] ⚠️  [${this.name}] ${message}`);
    }

    success(message: string) {
        console.log(`[${this.getTime()}] ✅ [${this.name}] ${message}`);
    }

    private getTime(): string {
        return new Date().toLocaleTimeString();
    }
}

class ErrorHandlingDemo {
    private logger = new Logger('ErrorHandling');
    private token: string;

    constructor(token: string) {
        this.token = token;
    }

    /**
     * 演示 1: 基础错误处理
     */
    async demo1_BasicErrorHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('演示 1: 基础错误处理');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('演示的目标：捕获并处理 API 请求错误\n');

        const client = new StockClient(this.token);

        // 场景 1: 正确的请求
        this.logger.info('场景 1: 发起正确的请求');
        try {
            const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

            if (response.code === 0 && response.data) {
                this.logger.success(`获取股票行情成功: ${response.data.s}`);
            } else {
                this.logger.warn(`API 返回错误: ${response.msg} (代码: ${response.code})`);
            }
        } catch (error) {
            this.logger.error('请求异常', error as Error);
        }

        console.log('');

        // 场景 2: 网络错误（模拟）
        this.logger.info('场景 2: 处理网络错误（使用无效的 token）');
        try {
            const badClient = new StockClient('invalid-token');
            const response = await badClient.getQuote({ region: 'HK', code: '700' });

            this.logger.warn(`API 返回: ${response.msg}`);
        } catch (error) {
            this.logger.error('网络请求失败', error as Error);
        }

        console.log('');

        // 场景 3: 数据验证
        this.logger.info('场景 3: 验证响应数据');
        try {
            const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

            if (response.code !== 0) {
                throw new Error(`API 错误: ${response.msg}`);
            }

            if (!response.data) {
                throw new Error('没有返回数据');
            }

            if (!response.data.s) {
                throw new Error('股票代码缺失');
            }

            this.logger.success('数据验证通过');
        } catch (error) {
            this.logger.error('数据验证失败', error as Error);
        }
    }

    /**
     * 演示 2: 重试机制
     */
    async demo2_RetryMechanism() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('演示 2: 实现重试机制');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('演示的目标：在失败时自动重试\n');

        async function fetchWithRetry(
            fn: () => Promise<APIResponse<QuoteData>>,
            maxRetries: number = 3,
            delayMs: number = 1000
        ): Promise<APIResponse<QuoteData> | null> {
            let lastError: Error | null = null;

            for (let attempt = 1; attempt <= maxRetries; attempt++) {
                try {
                    console.log(`  尝试 #${attempt}...`);
                    const result = await fn();

                    if (result.code === 0) {
                        console.log(`  ✅ 成功（第 ${attempt} 次尝试）`);
                        return result;
                    } else {
                        throw new Error(`API 返回错误: ${result.msg}`);
                    }
                } catch (error) {
                    lastError = error as Error;
                    console.log(`  ⚠️  失败: ${lastError.message}`);

                    if (attempt < maxRetries) {
                        console.log(`  ⏳ 等待 ${delayMs}ms 后重试...\n`);
                        await new Promise(resolve => setTimeout(resolve, delayMs));
                    }
                }
            }

            return null;
        }

        const client = new StockClient(this.token);

        // 尝试获取数据，最多重试 3 次
        const result = await fetchWithRetry(
            () => client.getQuote({ region: 'HK', code: '700' }),
            3,
            500
        );

        if (result) {
            this.logger.success('重试成功');
        } else {
            this.logger.error('所有重试都失败了');
        }
    }

    /**
     * 演示 3: 超时处理
     */
    async demo3_TimeoutHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('演示 3: 实现超时控制');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('演示的目标：为请求设置超时时间限制\n');

        async function fetchWithTimeout<T>(
            fn: () => Promise<T>,
            timeoutMs: number = 5000
        ): Promise<T> {
            return Promise.race([
                fn(),
                new Promise<T>((_, reject) =>
                    setTimeout(() => reject(new Error(`请求超时 (${timeoutMs}ms)`)), timeoutMs)
                )
            ]);
        }

        const client = new StockClient(this.token);

        try {
            this.logger.info('发起请求，设置 5 秒超时...');
            const result = await fetchWithTimeout(
                () => client.getQuote({ region: 'HK', code: '700' }),
                5000
            );

            if (result && 'code' in result) {
                this.logger.success(`请求成功，代码: ${result.code}`);
            }
        } catch (error) {
            this.logger.error('请求超时或失败', error as Error);
        }
    }

    /**
     * 演示 4: WebSocket 错误处理
     */
    async demo4_WebSocketErrorHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('演示 4: WebSocket 错误处理和自动重连');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('演示的目标：正确处理 WebSocket 连接错误\n');

        try {
            const client = new StockClient(this.token);

            let connectionAttempts = 0;
            let lastError: Error | null = null;
            const socket = client.createSocket({
                maxReconnectTimes: 3,
                reconnectInterval: 5000,
                pingInterval: 30000,
            });
            // 设置事件处理器
            socket.onSocketOpen(() => {
                connectionAttempts++;
                this.logger.success(`WebSocket 连接成功 (第 ${connectionAttempts} 次尝试)`);
            });

            socket.onSocketError((error: Error) => {
                lastError = error;
                this.logger.error('WebSocket 连接错误', error);
                this.logger.warn('尝试重新连接...');
            });

            socket.onSocketClose(() => {
                this.logger.warn('WebSocket 连接已关闭');
                this.logger.info(`总连接尝试次数: ${connectionAttempts}`);
                if (lastError) {
                    this.logger.info(`最后的错误: ${lastError.message}`);
                }
            });

            // 尝试连接
            this.logger.info('正在连接到 WebSocket...\n');

            // 等待连接结果
            await this.delay(3000);

            // 断开连接
            this.logger.info('\n正在断开连接...');
            socket.disconnectSocket();
            await this.delay(1000);

        } catch (error) {
            this.logger.error('WebSocket 演示出错', error as Error);
        }
    }

    /**
     * 演示 5: 综合错误处理策略
     */
    async demo5_ComprehensiveStrategy() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('演示 5: 综合错误处理策略');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('演示的目标：实现生产级别的错误处理\n');

        /**
         * 通用 API 调用包装器
         */
        class APIClient {
            private client: StockClient;
            private logger: Logger;
            private maxRetries: number = 3;
            private timeout: number = 5000;

            constructor(token: string) {
                this.client = new StockClient(token);
                this.logger = new Logger('APIClient');
            }

            async call<T>(
                fn: () => Promise<APIResponse<T>>,
                operationName: string
            ): Promise<T | null> {
                this.logger.info(`执行操作: ${operationName}`);

                for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
                    try {
                        // 设置超时
                        const result = await Promise.race([
                            fn(),
                            new Promise<APIResponse<T>>((_, reject) =>
                                setTimeout(() => reject(new Error('超时')), this.timeout)
                            )
                        ]);

                        // 检查 API 响应
                        if (result.code === 0 && result.data) {
                            this.logger.success(`${operationName} 成功`);
                            return result.data;
                        } else {
                            throw new Error(`API 错误: ${result.msg}`);
                        }
                    } catch (error) {
                        const err = error as Error;
                        this.logger.warn(`${operationName} 失败（尝试 ${attempt}/${this.maxRetries}）: ${err.message}`);

                        if (attempt < this.maxRetries) {
                            const delay = Math.pow(2, attempt - 1) * 500; // 指数退避
                            this.logger.info(`等待 ${delay}ms 后重试...`);
                            await this.sleep(delay);
                        }
                    }
                }

                this.logger.error(`${operationName} 失败（所有重试都已用尽）`);
                return null;
            }

            private sleep(ms: number): Promise<void> {
                return new Promise(resolve => setTimeout(resolve, ms));
            }
        }

        // 使用通用 API 客户端
        const apiClient = new APIClient(this.token);

        const client = new StockClient(this.token);

        const quote = await apiClient.call(
            () => client.getQuote({ region: 'HK', code: '700' }),
            '获取股票行情'
        );

        if (quote && 'ld' in quote) {
            console.log(`\n✅ 最终结果: 获取到股票 ${(quote as any).s} 的行情数据`);
        }
    }

    /**
     * 辅助方法：延迟
     */
    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 运行所有演示
     */
    async runAll() {
        console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║      iTick SDK - 错误处理和最佳实践完整指南             ║
║                                                            ║
║  学习如何实现健壮的错误处理和日志记录                    ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
        `);

        await this.demo1_BasicErrorHandling();
        await this.demo2_RetryMechanism();
        await this.demo3_TimeoutHandling();
        await this.demo4_WebSocketErrorHandling();
        await this.demo5_ComprehensiveStrategy();

        console.log(`
═══════════════════════════════════════════════════════════
                    🎉 所有演示已完成！

📚 错误处理最佳实践:

1️⃣  始终使用 try-catch
    try {
      const result = await client.getStockQuote(...);
    } catch (error) {
      // 处理错误
    }

2️⃣  检查 API 响应代码
    if (response.code !== 0) {
      // 处理 API 错误
    }

3️⃣  实现重试机制
    • 网络临时故障时自动重试
    • 使用指数退避避免过度重试
    • 限制最大重试次数

4️⃣  设置超时时间
    • 防止请求无限期等待
    • 使用 Promise.race() 实现超时控制

5️⃣  记录日志
    • 记录所有错误信息
    • 包括错误堆栈跟踪
    • 便于事后分析

6️⃣  WebSocket 错误处理
    • 注册所有事件处理器
    • 实现断线重连逻辑
    • 监控连接状态

═══════════════════════════════════════════════════════════
        `);
    }
}

async function main() {
    const token = process.env.ITICK_TOKEN;

    if (!token) {
        console.error('❌ 错误: 环境变量 ITICK_TOKEN 未设置');
        console.log('\n快速设置:');
        console.log('export ITICK_TOKEN="your-api-token"');
        process.exit(1);
    }

    const demo = new ErrorHandlingDemo(token);
    await demo.runAll();
}

main().catch(console.error);
