/**
 * 真實應用範例：即時股票價格監控
 * 
 * 完整的生產級別應用範例
 * 功能：
 * - 即時監控多個股票的價格變化
 * - 顯示專業的格式化輸出
 * - 追蹤價格動態
 * - 支援自訂監控間隔
 * 
 * 運行方式:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/07-real-app-monitor.ts
 */

import { StockClient } from '../../src/index';
import type { APIResponse, QuoteData, QuoteDataMap } from '../../src/index';

/**
 * 股票監控器應用
 */
class StockMonitorApp {
    private client: StockClient;
    private codes: string[];
    private region: string;
    private updateInterval: number; // 毫秒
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
     * 啟動監控
     */
    async start(): Promise<void> {
        if (this.isRunning) {
            console.log('⚠️  監控已在運行中');
            return;
        }

        this.isRunning = true;
        console.log(this.getWelcomeMessage());

        // 立即執行第一次更新
        await this.performUpdate();

        // 定期更新
        this.updateTimer = setInterval(() => {
            this.performUpdate().catch(error => {
                console.error('❌ 更新失敗:', (error as Error).message);
            });
        }, this.updateInterval);

        // 處理離開信號
        process.on('SIGINT', () => this.stop());
    }

    /**
     * 停止監控
     */
    stop(): void {
        console.log('\n\n⭕ 收到中斷信號，正在關閉...');

        if (this.updateTimer) {
            clearInterval(this.updateTimer as any);
            this.updateTimer = null;
        }

        this.isRunning = false;
        this.displaySummary();
        process.exit(0);
    }

    /**
     * 執行一次數據更新
     */
    private async performUpdate(): Promise<void> {
        try {
            const response: APIResponse<QuoteDataMap> = await this.client.getQuotes({ region: this.region, codes: this.codes }
            );
            if (response.code === 0 && response.data) {
                this.displayUpdate(response.data);
            } else {
                console.error(`❌ 獲取數據失敗: ${response.msg}`);
            }
        } catch (error) {
            console.error(`❌ 請求例外: ${(error as Error).message}`);
        }
    }

    /**
     * 顯示更新
     */
    private displayUpdate(quotes: QuoteDataMap): void {
        // 清屏（如果支援）
        if (this.rawModeSupported) console.clear();
        this.displayHeader();
        const quoteList = Object.values(quotes);
        for (const quote of quoteList) {
            this.displayQuoteRow(quote);
        };
        this.displayFooter(quoteList);
    }

    /**
     * 顯示表頭
     */
    private displayHeader(): void {
        const header = `
╔════════════════════════════════════════════════════════════════════════════════╗
║                           📈 即時股票價格監控器                              ║
╠════════════════════════════════════════════════════════════════════════════════╣
║ 代碼  │   最新   │  開盤   │  最高   │  最低   │   成交量    │  漲跌幅   │ 變化  ║
╟──────┼──────────┼─────────┼─────────┼─────────┼─────────────┼──────────┼───────╢`;
        console.log(header);
    }

    /**
     * 顯示單個報價行
     */
    private displayQuoteRow(quote: QuoteData): void {
        const code = quote.s.padEnd(6);
        const price = quote.ld.toFixed(2).padEnd(8);
        const open = quote.o.toFixed(2).padEnd(7);
        const high = quote.h.toFixed(2).padEnd(7);
        const low = quote.l.toFixed(2).padEnd(7);
        const volume = (quote.v / 1000000).toFixed(1).padEnd(11);

        // 漲跌幅顏色和符號
        const changePercent = quote.chp;
        const changeSymbol = changePercent > 0 ? '🔴' : changePercent < 0 ? '🟢' : '⚪';
        const changeStr = `${changeSymbol} ${changePercent.toFixed(2)}%`.padEnd(8);

        // 價格變化趨勢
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

        // 記錄目前價格
        this.previousPrices.set(quote.s, quote.ld);
        this.previousChangePercents.set(quote.s, quote.chp);
    }

    /**
     * 顯示表尾
     */
    private displayFooter(quotes: QuoteData[]): void {
        // 計算統計資訊
        const totalVolume = quotes.reduce((sum, q) => sum + q.v, 0);
        const avgChange = quotes.reduce((sum, q) => sum + q.chp, 0) / quotes.length;
        const upCount = quotes.filter(q => q.chp > 0).length;
        const downCount = quotes.filter(q => q.chp < 0).length;

        const footer = `╠════════════════════════════════════════════════════════════════════════════════╣
║ 統計資訊:                                                                    ║
║  • 總成交量: ${(totalVolume / 1000000).toFixed(2)} 百萬手                                                    ║
║  • 平均漲跌: ${avgChange >= 0 ? '🔴 ' : '🟢 '} ${avgChange.toFixed(2)}%                                                    ║
║  • 上漲/下跌: ${upCount} / ${downCount}                                                       ║
║                                                                              ║
║ 更新時間: ${new Date().toLocaleString()}                                    ║
║ 間隔: ${this.updateInterval / 1000} 秒 | 按 Ctrl+C 停止監控                           ║
╚════════════════════════════════════════════════════════════════════════════════╝`;
        console.log(footer);
    }

    /**
     * 顯示歡迎資訊
     */
    private getWelcomeMessage(): string {
        return `
╔════════════════════════════════════════════════════════════════════════════════╗
║                                                                                ║
║                      🚀 iTick 即時股票價格監控器                              ║
║                                                                                ║
║ 組態:                                                                          ║
║  • 區域: ${this.region}                                                                 ║
║  • 股票: ${this.codes.join(', ')}                                                           ║
║  • 更新間隔: ${this.updateInterval / 1000} 秒                                                        ║
║                                                                                ║
╚════════════════════════════════════════════════════════════════════════════════╝
`;
    }

    /**
     * 顯示總結資訊
     */
    private displaySummary(): void {
        console.log(`
╔════════════════════════════════════════════════════════════════════════════════╗
║                          📊 監控會話總結                                      ║
╠════════════════════════════════════════════════════════════════════════════════╣
║ 監控的股票數: ${this.codes.length}                                                           ║
║ 監控區域: ${this.region}                                                                ║
║ 監控時長: ${this.formatDuration()}                                                        ║
║ 感謝使用 iTick SDK!                                                            ║
╚════════════════════════════════════════════════════════════════════════════════╝
        `);
    }

    /**
     * 格式化時長
     */
    private formatDuration(): string {
        // 這裡簡化處理，實際應計算監控時長
        return 'N/A';
    }
}

/**
 * 主函數
 */
async function main() {
    const token = process.env.ITICK_TOKEN;

    if (!token) {
        console.error('❌ 錯誤: 環境變數 ITICK_TOKEN 未設定');
        console.log('\n快速設定:');
        console.log('export ITICK_TOKEN="your-api-token"');
        console.log('\n使用方法:');
        console.log('npx ts-node example/07-real-app-monitor.ts');
        process.exit(1);
    }

    // 建立監控器實例
    const monitor = new StockMonitorApp(token, {
        region: 'HK',
        stocks: ['700', '9988', '1810'],  // 監控這些股票代碼
        interval: 5000              // 每 5 秒更新一次
    });

    // 啟動監控
    try {
        await monitor.start();
    } catch (error) {
        console.error('❌ 啟動失敗:', (error as Error).message);
        process.exit(1);
    }
}

// 運行應用
main();
