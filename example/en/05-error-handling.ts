/**
 * Error Handling and Best Practices
 * 
 * Demonstrates how to properly handle errors, implement retry mechanisms, and logging
 * 
 * How to run:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/06-error-handling.ts
 */

import { StockClient } from '../../src/index';
import type { APIResponse, QuoteData } from '../../src/index';

/**
 * Simple logger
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
            console.error(`    Reason: ${error.message}`);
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
     * Demo 1: Basic Error Handling
     */
    async demo1_BasicErrorHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('Demo 1: Basic Error Handling');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('Objective: Capture and handle API request errors\n');

        const client = new StockClient(this.token);

        // Scenario 1: Correct request
        this.logger.info('Scenario 1: Making a correct request');
        try {
            const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

            if (response.code === 0 && response.data) {
                this.logger.success(`Successfully retrieved stock quote: ${response.data.s}`);
            } else {
                this.logger.warn(`API returned error: ${response.msg} (Code: ${response.code})`);
            }
        } catch (error) {
            this.logger.error('Request exception', error as Error);
        }

        console.log('');

        // Scenario 2: Network error (simulated)
        this.logger.info('Scenario 2: Handling network errors (using invalid token)');
        try {
            const badClient = new StockClient('invalid-token');
            const response = await badClient.getQuote({ region: 'HK', code: '700' });

            this.logger.warn(`API returned: ${response.msg}`);
        } catch (error) {
            this.logger.error('Network request failed', error as Error);
        }

        console.log('');

        // Scenario 3: Data validation
        this.logger.info('Scenario 3: Validating response data');
        try {
            const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

            if (response.code !== 0) {
                throw new Error(`API error: ${response.msg}`);
            }

            if (!response.data) {
                throw new Error('No data returned');
            }

            if (!response.data.s) {
                throw new Error('Stock code missing');
            }

            this.logger.success('Data validation passed');
        } catch (error) {
            this.logger.error('Data validation failed', error as Error);
        }
    }

    /**
     * Demo 2: Retry Mechanism
     */
    async demo2_RetryMechanism() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('Demo 2: Implementing Retry Mechanism');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('Objective: Automatically retry on failure\n');

        async function fetchWithRetry(
            fn: () => Promise<APIResponse<QuoteData>>,
            maxRetries: number = 3,
            delayMs: number = 1000
        ): Promise<APIResponse<QuoteData> | null> {
            let lastError: Error | null = null;

            for (let attempt = 1; attempt <= maxRetries; attempt++) {
                try {
                    console.log(`  Attempt #${attempt}...`);
                    const result = await fn();

                    if (result.code === 0) {
                        console.log(`  ✅ Success (Attempt ${attempt})`);
                        return result;
                    } else {
                        throw new Error(`API returned error: ${result.msg}`);
                    }
                } catch (error) {
                    lastError = error as Error;
                    console.log(`  ⚠️  Failed: ${lastError.message}`);

                    if (attempt < maxRetries) {
                        console.log(`  ⏳ Waiting ${delayMs}ms before retry...\n`);
                        await new Promise(resolve => setTimeout(resolve, delayMs));
                    }
                }
            }

            return null;
        }

        const client = new StockClient(this.token);

        // Try to get data, retry up to 3 times
        const result = await fetchWithRetry(
            () => client.getQuote({ region: 'HK', code: '700' }),
            3,
            500
        );

        if (result) {
            this.logger.success('Retry successful');
        } else {
            this.logger.error('All retries failed');
        }
    }

    /**
     * Demo 3: Timeout Handling
     */
    async demo3_TimeoutHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('Demo 3: Implementing Timeout Control');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('Objective: Set timeout limits for requests\n');

        async function fetchWithTimeout<T>(
            fn: () => Promise<T>,
            timeoutMs: number = 5000
        ): Promise<T> {
            return Promise.race([
                fn(),
                new Promise<T>((_, reject) =>
                    setTimeout(() => reject(new Error(`Request timeout (${timeoutMs}ms)`)), timeoutMs)
                )
            ]);
        }

        const client = new StockClient(this.token);

        try {
            this.logger.info('Making request with 5 second timeout...');
            const result = await fetchWithTimeout(
                () => client.getQuote({ region: 'HK', code: '700' }),
                5000
            );

            if (result && 'code' in result) {
                this.logger.success(`Request successful, code: ${result.code}`);
            }
        } catch (error) {
            this.logger.error('Request timeout or failed', error as Error);
        }
    }

    /**
     * Demo 4: WebSocket Error Handling
     */
    async demo4_WebSocketErrorHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('Demo 4: WebSocket Error Handling and Auto-Reconnection');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('Objective: Properly handle WebSocket connection errors\n');

        try {
            const client = new StockClient(this.token);

            let connectionAttempts = 0;
            let lastError: Error | null = null;
            const socket = client.createSocket({
                maxReconnectTimes: 3,
                reconnectInterval: 5000,
                pingInterval: 30000,
            });
            // Set up event handlers
            socket.onSocketOpen(() => {
                connectionAttempts++;
                this.logger.success(`WebSocket connection successful (Attempt ${connectionAttempts})`);
            });

            socket.onSocketError((error: Error) => {
                lastError = error;
                this.logger.error('WebSocket connection error', error);
                this.logger.warn('Attempting to reconnect...');
            });

            socket.onSocketClose(() => {
                this.logger.warn('WebSocket connection closed');
                this.logger.info(`Total connection attempts: ${connectionAttempts}`);
                if (lastError) {
                    this.logger.info(`Last error: ${lastError.message}`);
                }
            });

            // Attempt connection
            this.logger.info('Connecting to WebSocket...\n');

            // Wait for connection result
            await this.delay(3000);

            // Disconnect
            this.logger.info('\nDisconnecting...');
            socket.disconnectSocket();
            await this.delay(1000);

        } catch (error) {
            this.logger.error('WebSocket demo error', error as Error);
        }
    }

    /**
     * Demo 5: Comprehensive Error Handling Strategy
     */
    async demo5_ComprehensiveStrategy() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('Demo 5: Comprehensive Error Handling Strategy');
        console.log('═══════════════════════════════════════════════\n');

        this.logger.info('Objective: Implement production-level error handling\n');

        /**
         * Generic API call wrapper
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
                this.logger.info(`Executing operation: ${operationName}`);

                for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
                    try {
                        // Set timeout
                        const result = await Promise.race([
                            fn(),
                            new Promise<APIResponse<T>>((_, reject) =>
                                setTimeout(() => reject(new Error('Timeout')), this.timeout)
                            )
                        ]);

                        // Check API response
                        if (result.code === 0 && result.data) {
                            this.logger.success(`${operationName} successful`);
                            return result.data;
                        } else {
                            throw new Error(`API error: ${result.msg}`);
                        }
                    } catch (error) {
                        const err = error as Error;
                        this.logger.warn(`${operationName} failed (Attempt ${attempt}/${this.maxRetries}): ${err.message}`);

                        if (attempt < this.maxRetries) {
                            const delay = Math.pow(2, attempt - 1) * 500; // Exponential backoff
                            this.logger.info(`Waiting ${delay}ms before retry...`);
                            await this.sleep(delay);
                        }
                    }
                }

                this.logger.error(`${operationName} failed (all retries exhausted)`);
                return null;
            }

            private sleep(ms: number): Promise<void> {
                return new Promise(resolve => setTimeout(resolve, ms));
            }
        }

        // Use generic API client
        const apiClient = new APIClient(this.token);

        const client = new StockClient(this.token);

        const quote = await apiClient.call(
            () => client.getQuote({ region: 'HK', code: '700' }),
            'Get stock quote'
        );

        if (quote && 'ld' in quote) {
            console.log(`\n✅ Final result: Retrieved quote data for stock ${(quote as any).s}`);
        }
    }

    /**
     * Helper method: Delay
     */
    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Run all demos
     */
    async runAll() {
        console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║      iTick SDK - Error Handling and Best Practices       ║
║              Complete Guide                               ║
║                                                            ║
║  Learn how to implement robust error handling             ║
║  and logging                                              ║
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
                    🎉 All demos completed!

📚 Error Handling Best Practices:

1️⃣  Always use try-catch
    try {
      const result = await client.getStockQuote(...);
    } catch (error) {
      // Handle error
    }

2️⃣  Check API response code
    if (response.code !== 0) {
      // Handle API error
    }

3️⃣  Implement retry mechanism
    • Automatically retry on temporary network failures
    • Use exponential backoff to avoid excessive retries
    • Limit maximum retry attempts

4️⃣  Set timeout
    • Prevent requests from waiting indefinitely
    • Use Promise.race() to implement timeout control

5️⃣  Log everything
    • Record all error information
    • Include error stack traces
    • Facilitate post-mortem analysis

6️⃣  WebSocket error handling
    • Register all event handlers
    • Implement disconnection and reconnection logic
    • Monitor connection status

═══════════════════════════════════════════════════════════
        `);
    }
}

async function main() {
    const token = process.env.ITICK_TOKEN;

    if (!token) {
        console.error('❌ Error: Environment variable ITICK_TOKEN is not set');
        console.log('\nQuick setup:');
        console.log('export ITICK_TOKEN="your-api-token"');
        process.exit(1);
    }

    const demo = new ErrorHandlingDemo(token);
    await demo.runAll();
}

main().catch(console.error);
