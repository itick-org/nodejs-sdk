/**
 * Real Application Example: Real-Time Stock Price Monitor
 * 
 * Complete production-level application example
 * Features:
 * - Real-time monitoring of multiple stock price changes
 * - Display professional formatted output
 * - Track price dynamics
 * - Support custom monitoring intervals
 * 
 * How to run:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/07-real-app-monitor.ts
 */

import { StockClient } from '../../src/index';
import type { APIResponse, QuoteData, QuoteDataMap } from '../../src/index';

/**
 * Stock monitor application
 */
class StockMonitorApp {
    private client: StockClient;
    private codes: string[];
    private region: string;
    private updateInterval: number; // milliseconds
    private previousPrices: Map<string, number> = new Map();
    private previousChangePercents: Map<string, number> = new Map();
    private updateTimer: NodeJS.Timer | null = null;
    private isRunning: boolean = false;
    private rawModeSupported: boolean;

    constructor(
        token: string,
        options: {
            region?: string;
            stocks?: string[];
            interval?: number;
        } = {}
    ) {
        this.client = new StockClient(token);
        this.region = options.region || 'HK';
        this.codes = options.stocks || ['700', '9988', '1810'];
        this.updateInterval = options.interval || 5000;
        this.rawModeSupported = process.stdout.isTTY === true;
    }

    /**
     * Start monitoring
     */
    async start(): Promise<void> {
        if (this.isRunning) {
            console.log('⚠️  Monitoring already running');
            return;
        }

        this.isRunning = true;
        console.log(this.getWelcomeMessage());

        // Execute first update immediately
        await this.performUpdate();

        // Periodic updates
        this.updateTimer = setInterval(() => {
            this.performUpdate().catch(error => {
                console.error('❌ Update failed:', (error as Error).message);
            });
        }, this.updateInterval);

        // Handle exit signals
        process.on('SIGINT', () => this.stop());
    }

    /**
     * Stop monitoring
     */
    stop(): void {
        console.log('\n\n⭕ Received interrupt signal, shutting down...');

        if (this.updateTimer) {
            clearInterval(this.updateTimer as any);
            this.updateTimer = null;
        }

        this.isRunning = false;
        this.displaySummary();
        process.exit(0);
    }

    /**
     * Perform one data update
     */
    private async performUpdate(): Promise<void> {
        try {
            const response: APIResponse<QuoteDataMap> = await this.client.getQuotes({ region: this.region, codes: this.codes }
            );
            if (response.code === 0 && response.data) {
                this.displayUpdate(response.data);
            } else {
                console.error(`❌ Failed to retrieve data: ${response.msg}`);
            }
        } catch (error) {
            console.error(`❌ Request exception: ${(error as Error).message}`);
        }
    }

    /**
     * Display update
     */
    private displayUpdate(quotes: QuoteDataMap): void {
        // Clear screen (if supported)
        if (this.rawModeSupported) console.clear();
        this.displayHeader();
        const quoteList = Object.values(quotes);
        for (const quote of quoteList) {
            this.displayQuoteRow(quote);
        };
        this.displayFooter(quoteList);
    }

    /**
     * Display header
     */
    private displayHeader(): void {
        const header = `
╔════════════════════════════════════════════════════════════════════════════════╗
║                           📈 Real-Time Stock Price Monitor                   ║
╠════════════════════════════════════════════════════════════════════════════════╣
║ Code  │   Last   │  Open   │  High   │  Low    │   Volume    │ Change % │ Trend ║
╟──────┼──────────┼─────────┼─────────┼─────────┼─────────────┼──────────┼───────╢`;
        console.log(header);
    }

    /**
     * Display single quote row
     */
    private displayQuoteRow(quote: QuoteData): void {
        const code = quote.s.padEnd(6);
        const price = quote.ld.toFixed(2).padEnd(8);
        const open = quote.o.toFixed(2).padEnd(7);
        const high = quote.h.toFixed(2).padEnd(7);
        const low = quote.l.toFixed(2).padEnd(7);
        const volume = (quote.v / 1000000).toFixed(1).padEnd(11);

        // Change percentage color and symbol
        const changePercent = quote.chp;
        const changeSymbol = changePercent > 0 ? '🔴' : changePercent < 0 ? '🟢' : '⚪';
        const changeStr = `${changeSymbol} ${changePercent.toFixed(2)}%`.padEnd(8);

        // Price change trend
        const previousPrice = this.previousPrices.get(quote.s);
        let trendSymbol = '━';

        if (previousPrice !== undefined) {
            if (quote.ld > previousPrice) {
                trendSymbol = '📈';
            } else if (quote.ld < previousPrice) {
                trendSymbol = '📉';
            } else {
                trendSymbol = '━';
            }
        }

        console.log(
            `║ ${code}│ ${price} │ ${open}│ ${high}│ ${low}│ ${volume}│ ${changeStr}│   ${trendSymbol}   ║`
        );

        // Record current price
        this.previousPrices.set(quote.s, quote.ld);
        this.previousChangePercents.set(quote.s, quote.chp);
    }

    /**
     * Display footer
     */
    private displayFooter(quotes: QuoteData[]): void {
        // Calculate statistics
        const totalVolume = quotes.reduce((sum, q) => sum + q.v, 0);
        const avgChange = quotes.reduce((sum, q) => sum + q.chp, 0) / quotes.length;
        const upCount = quotes.filter(q => q.chp > 0).length;
        const downCount = quotes.filter(q => q.chp < 0).length;

        const footer = `╠════════════════════════════════════════════════════════════════════════════════╣
║ Statistics:                                                                  ║
║  • Total Volume: ${(totalVolume / 1000000).toFixed(2)}M shares                                              ║
║  • Avg Change: ${avgChange >= 0 ? '🔴 ' : '🟢 '} ${avgChange.toFixed(2)}%                                                  ║
║  • Up/Down: ${upCount} / ${downCount}                                                         ║
║                                                                              ║
║ Update Time: ${new Date().toLocaleString()}                                    ║
║ Interval: ${this.updateInterval / 1000} seconds | Press Ctrl+C to stop monitoring               ║
╚════════════════════════════════════════════════════════════════════════════════╝`;
        console.log(footer);
    }

    /**
     * Display welcome message
     */
    private getWelcomeMessage(): string {
        return `
╔════════════════════════════════════════════════════════════════════════════════╗
║                                                                                ║
║                      🚀 iTick Real-Time Stock Price Monitor                  ║
║                                                                                ║
║ Configuration:                                                                 ║
║  • Region: ${this.region}                                                              ║
║  • Stocks: ${this.codes.join(', ')}                                                        ║
║  • Update Interval: ${this.updateInterval / 1000} seconds                                            ║
║                                                                                ║
╚════════════════════════════════════════════════════════════════════════════════╝
`;
    }

    /**
     * Display summary information
     */
    private displaySummary(): void {
        console.log(`
╔════════════════════════════════════════════════════════════════════════════════╗
║                          📊 Monitoring Session Summary                        ║
╠════════════════════════════════════════════════════════════════════════════════╣
║ Monitored Stocks: ${this.codes.length}                                                       ║
║ Monitoring Region: ${this.region}                                                           ║
║ Monitoring Duration: ${this.formatDuration()}                                               ║
║ Thank you for using iTick SDK!                                                ║
╚════════════════════════════════════════════════════════════════════════════════╝
        `);
    }

    /**
     * Format duration
     */
    private formatDuration(): string {
        // Simplified here, should calculate actual monitoring duration in practice
        return 'N/A';
    }
}

/**
 * Main function
 */
async function main() {
    const token = process.env.ITICK_TOKEN;

    if (!token) {
        console.error('❌ Error: Environment variable ITICK_TOKEN is not set');
        console.log('\nQuick setup:');
        console.log('export ITICK_TOKEN="your-api-token"');
        console.log('\nUsage:');
        console.log('npx ts-node example/07-real-app-monitor.ts');
        process.exit(1);
    }

    // Create monitor instance
    const monitor = new StockMonitorApp(token, {
        region: 'HK',
        stocks: ['700', '9988', '1810'],  // Monitor these stock codes
        interval: 5000              // Update every 5 seconds
    });

    // Start monitoring
    try {
        await monitor.start();
    } catch (error) {
        console.error('❌ Failed to start:', (error as Error).message);
        process.exit(1);
    }
}

// Run application
main();
