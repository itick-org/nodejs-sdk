/**
 * 錯誤處理和最佳實踐
 * 
 * 示範如何正確處理錯誤、實現重試機制和日誌記錄
 * 
 * 運行方式:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/06-error-handling.ts
 */

import { StockClient } from '../../src/index';
import type { APIResponse, QuoteData } from '../../src/index';

/**
 * 簡單日誌記錄器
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
     * 示範 1: 基礎錯誤處理
     */
    async demo1_BasicErrorHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('示範 1: 基礎錯誤處理');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('示範的目標：捕捉并處理 API 請求錯誤\n');

        const client = new StockClient(this.token);

        // 場景 1: 正確的請求
        this.logger.info('場景 1: 發起正確的請求');
        try {
            const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

            if (response.code === 0 && response.data) {
                this.logger.success(`獲取股票行情成功: ${response.data.s}`);
            } else {
                this.logger.warn(`API 傳回錯誤: ${response.msg} (代碼: ${response.code})`);
            }
        } catch (error) {
            this.logger.error('請求例外', error as Error);
        }

        console.log('');

        // 場景 2: 網路錯誤（模擬）
        this.logger.info('場景 2: 處理網路錯誤（使用無效的 token）');
        try {
            const badClient = new StockClient('invalid-token');
            const response = await badClient.getQuote({ region: 'HK', code: '700' });

            this.logger.warn(`API 傳回: ${response.msg}`);
        } catch (error) {
            this.logger.error('網路請求失敗', error as Error);
        }

        console.log('');

        // 場景 3: 數據驗證
        this.logger.info('場景 3: 驗證響應數據');
        try {
            const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

            if (response.code !== 0) {
                throw new Error(`API 錯誤: ${response.msg}`);
            }

            if (!response.data) {
                throw new Error('沒有傳回數據');
            }

            if (!response.data.s) {
                throw new Error('股票代碼缺失');
            }

            this.logger.success('數據驗證通過');
        } catch (error) {
            this.logger.error('數據驗證失敗', error as Error);
        }
    }

    /**
     * 示範 2: 重試機制
     */
    async demo2_RetryMechanism() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('示範 2: 實現重試機制');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('示範的目標：在失敗時自動重試\n');

        async function fetchWithRetry(
            fn: () => Promise<APIResponse<QuoteData>>,
            maxRetries: number = 3,
            delayMs: number = 1000
        ): Promise<APIResponse<QuoteData> | null> {
            let lastError: Error | null = null;

            for (let attempt = 1; attempt <= maxRetries; attempt++) {
                try {
                    console.log(`  嘗試 #${attempt}...`);
                    const result = await fn();

                    if (result.code === 0) {
                        console.log(`  ✅ 成功（第 ${attempt} 次嘗試）`);
                        return result;
                    } else {
                        throw new Error(`API 傳回錯誤: ${result.msg}`);
                    }
                } catch (error) {
                    lastError = error as Error;
                    console.log(`  ⚠️  失敗: ${lastError.message}`);

                    if (attempt < maxRetries) {
                        console.log(`  ⏳ 等待 ${delayMs}ms 後重試...\n`);
                        await new Promise(resolve => setTimeout(resolve, delayMs));
                    }
                }
            }

            return null;
        }

        const client = new StockClient(this.token);

        // 嘗試獲取數據，最多重試 3 次
        const result = await fetchWithRetry(
            () => client.getQuote({ region: 'HK', code: '700' }),
            3,
            500
        );

        if (result) {
            this.logger.success('重試成功');
        } else {
            this.logger.error('所有重試都失敗了');
        }
    }

    /**
     * 示範 3: 逾時處理
     */
    async demo3_TimeoutHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('示範 3: 實現逾時控制');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('示範的目標：為請求設定逾時時間限制\n');

        async function fetchWithTimeout<T>(
            fn: () => Promise<T>,
            timeoutMs: number = 5000
        ): Promise<T> {
            return Promise.race([
                fn(),
                new Promise<T>((_, reject) =>
                    setTimeout(() => reject(new Error(`請求逾時 (${timeoutMs}ms)`)), timeoutMs)
                )
            ]);
        }

        const client = new StockClient(this.token);

        try {
            this.logger.info('發起請求，設定 5 秒逾時...');
            const result = await fetchWithTimeout(
                () => client.getQuote({ region: 'HK', code: '700' }),
                5000
            );

            if (result && 'code' in result) {
                this.logger.success(`請求成功，代碼: ${result.code}`);
            }
        } catch (error) {
            this.logger.error('請求逾時或失敗', error as Error);
        }
    }

    /**
     * 示範 4: WebSocket 錯誤處理
     */
    async demo4_WebSocketErrorHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('示範 4: WebSocket 錯誤處理和自動重連');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('示範的目標：正確處理 WebSocket 連線錯誤\n');

        try {
            const client = new StockClient(this.token);

            let connectionAttempts = 0;
            let lastError: Error | null = null;
            const socket = client.createSocket({
                maxReconnectTimes: 3,
                reconnectInterval: 5000,
                pingInterval: 30000,
            });
            // 設定事件處理器
            socket.onSocketOpen(() => {
                connectionAttempts++;
                this.logger.success(`WebSocket 連線成功 (第 ${connectionAttempts} 次嘗試)`);
            });

            socket.onSocketError((error: Error) => {
                lastError = error;
                this.logger.error('WebSocket 連線錯誤', error);
                this.logger.warn('嘗試重新連線...');
            });

            socket.onSocketClose(() => {
                this.logger.warn('WebSocket 連線已關閉');
                this.logger.info(`總連線嘗試次數: ${connectionAttempts}`);
                if (lastError) {
                    this.logger.info(`最後的錯誤: ${lastError.message}`);
                }
            });

            // 嘗試連線
            this.logger.info('正在連線到 WebSocket...\n');

            // 等待連線結果
            await this.delay(3000);

            // 中斷連線
            this.logger.info('\n正在中斷連線...');
            socket.disconnectSocket();
            await this.delay(1000);

        } catch (error) {
            this.logger.error('WebSocket 示範出錯', error as Error);
        }
    }

    /**
     * 示範 5: 綜合錯誤處理策略
     */
    async demo5_ComprehensiveStrategy() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('示範 5: 綜合錯誤處理策略');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('示範的目標：實現生產級別的錯誤處理\n');

        /**
         * 通用 API 調用包裝器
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
                this.logger.info(`執行操作: ${operationName}`);

                for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
                    try {
                        // 設定逾時
                        const result = await Promise.race([
                            fn(),
                            new Promise<APIResponse<T>>((_, reject) =>
                                setTimeout(() => reject(new Error('逾時')), this.timeout)
                            )
                        ]);

                        // 檢查 API 響應
                        if (result.code === 0 && result.data) {
                            this.logger.success(`${operationName} 成功`);
                            return result.data;
                        } else {
                            throw new Error(`API 錯誤: ${result.msg}`);
                        }
                    } catch (error) {
                        const err = error as Error;
                        this.logger.warn(`${operationName} 失敗（嘗試 ${attempt}/${this.maxRetries}）: ${err.message}`);

                        if (attempt < this.maxRetries) {
                            const delay = Math.pow(2, attempt - 1) * 500; // 指數退避
                            this.logger.info(`等待 ${delay}ms 後重試...`);
                            await this.sleep(delay);
                        }
                    }
                }

                this.logger.error(`${operationName} 失敗（所有重試都已用盡）`);
                return null;
            }

            private sleep(ms: number): Promise<void> {
                return new Promise(resolve => setTimeout(resolve, ms));
            }
        }

        // 使用通用 API 客戶端
        const apiClient = new APIClient(this.token);

        const client = new StockClient(this.token);

        const quote = await apiClient.call(
            () => client.getQuote({ region: 'HK', code: '700' }),
            '獲取股票行情'
        );

        if (quote && 'ld' in quote) {
            console.log(`\n✅ 最終結果: 獲取到股票 ${(quote as any).s} 的行情數據`);
        }
    }

    /**
     * 輔助方法：延遲
     */
    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 運行所有示範
     */
    async runAll() {
        console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║      iTick SDK - 錯誤處理和最佳實踐完整指南             ║
║                                                            ║
║  學習如何實現健壯的錯誤處理和日誌記錄                    ║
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
                    🎉 所有示範已完成！

📚 錯誤處理最佳實踐:

1️⃣  始終使用 try-catch
    try {
      const result = await client.getStockQuote(...);
    } catch (error) {
      // 處理錯誤
    }

2️⃣  檢查 API 響應代碼
    if (response.code !== 0) {
      // 處理 API 錯誤
    }

3️⃣  實現重試機制
    • 網路臨時故障時自動重試
    • 使用指數退避避免過度重試
    • 限制最大重試次數

4️⃣  設定逾時時間
    • 防止請求無限期等待
    • 使用 Promise.race() 實現逾時控制

5️⃣  記錄日誌
    • 記錄所有錯誤資訊
    • 包括錯誤堆疊追蹤
    • 便於事後分析

6️⃣  WebSocket 錯誤處理
    • 註冊所有事件處理器
    • 實現斷線重連邏輯
    • 監控連線狀態

═══════════════════════════════════════════════════════════
        `);
    }
}

async function main() {
    const token = process.env.ITICK_TOKEN;

    if (!token) {
        console.error('❌ 錯誤: 環境變數 ITICK_TOKEN 未設定');
        console.log('\n快速設定:');
        console.log('export ITICK_TOKEN="your-api-token"');
        process.exit(1);
    }

    const demo = new ErrorHandlingDemo(token);
    await demo.runAll();
}

main().catch(console.error);
