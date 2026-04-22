/**
 * 真实应用示例：实时股票价格监控
 * 
 * 完整的生产级别应用示例
 * 功能：
 * - 实时监控多个股票的价格变化
 * - 显示专业的格式化输出
 * - 跟踪价格动态
 * - 支持自定义监控间隔
 * 
 * 运行方式:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/07-real-app-monitor.ts
 */

import { StockClient } from '../../src/index';
import type { APIResponse, QuoteData, QuoteDataMap } from '../../src/index';

/**
 * 股票监控器应用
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
     * 启动监控
     */
    async start(): Promise<void> {
        if (this.isRunning) {
            console.log('⚠️  监控已在运行中');
            return;
        }

        this.isRunning = true;
        console.log(this.getWelcomeMessage());

        // 立即执行第一次更新
        await this.performUpdate();

        // 定期更新
        this.updateTimer = setInterval(() => {
            this.performUpdate().catch(error => {
                console.error('❌ 更新失败:', (error as Error).message);
            });
        }, this.updateInterval);

        // 处理退出信号
        process.on('SIGINT', () => this.stop());
    }

    /**
     * 停止监控
     */
    stop(): void {
        console.log('\n\n⭕ 收到中断信号，正在关闭...');

        if (this.updateTimer) {
            clearInterval(this.updateTimer as any);
            this.updateTimer = null;
        }

        this.isRunning = false;
        this.displaySummary();
        process.exit(0);
    }

    /**
     * 执行一次数据更新
     */
    private async performUpdate(): Promise<void> {
        try {
            const response: APIResponse<QuoteDataMap> = await this.client.getQuotes({ region: this.region, codes: this.codes }
            );
            if (response.code === 0 && response.data) {
                this.displayUpdate(response.data);
            } else {
                console.error(`❌ 获取数据失败: ${response.msg}`);
            }
        } catch (error) {
            console.error(`❌ 请求异常: ${(error as Error).message}`);
        }
    }

    /**
     * 显示更新
     */
    private displayUpdate(quotes: QuoteDataMap): void {
        // 清屏（如果支持）
        if (this.rawModeSupported) console.clear();
        this.displayHeader();
        const quoteList = Object.values(quotes);
        for (const quote of quoteList) {
            this.displayQuoteRow(quote);
        };
        this.displayFooter(quoteList);
    }

    /**
     * 显示表头
     */
    private displayHeader(): void {
        const header = `
╔════════════════════════════════════════════════════════════════════════════════╗
║                           📈 实时股票价格监控器                              ║
╠════════════════════════════════════════════════════════════════════════════════╣
║ 代码  │   最新   │  开盘   │  最高   │  最低   │   成交量    │  涨跌幅   │ 变化  ║
╟──────┼──────────┼─────────┼─────────┼─────────┼─────────────┼──────────┼───────╢`;
        console.log(header);
    }

    /**
     * 显示单个报价行
     */
    private displayQuoteRow(quote: QuoteData): void {
        const code = quote.s.padEnd(6);
        const price = quote.ld.toFixed(2).padEnd(8);
        const open = quote.o.toFixed(2).padEnd(7);
        const high = quote.h.toFixed(2).padEnd(7);
        const low = quote.l.toFixed(2).padEnd(7);
        const volume = (quote.v / 1000000).toFixed(1).padEnd(11);

        // 涨跌幅颜色和符号
        const changePercent = quote.chp;
        const changeSymbol = changePercent > 0 ? '🔴' : changePercent < 0 ? '🟢' : '⚪';
        const changeStr = `${changeSymbol} ${changePercent.toFixed(2)}%`.padEnd(8);

        // 价格变化趋势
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

        // 记录当前价格
        this.previousPrices.set(quote.s, quote.ld);
        this.previousChangePercents.set(quote.s, quote.chp);
    }

    /**
     * 显示表尾
     */
    private displayFooter(quotes: QuoteData[]): void {
        // 计算统计信息
        const totalVolume = quotes.reduce((sum, q) => sum + q.v, 0);
        const avgChange = quotes.reduce((sum, q) => sum + q.chp, 0) / quotes.length;
        const upCount = quotes.filter(q => q.chp > 0).length;
        const downCount = quotes.filter(q => q.chp < 0).length;

        const footer = `╠════════════════════════════════════════════════════════════════════════════════╣
║ 统计信息:                                                                    ║
║  • 总成交量: ${(totalVolume / 1000000).toFixed(2)} 百万手                                                    ║
║  • 平均涨跌: ${avgChange >= 0 ? '🔴 ' : '🟢 '} ${avgChange.toFixed(2)}%                                                    ║
║  • 上涨/下跌: ${upCount} / ${downCount}                                                       ║
║                                                                              ║
║ 更新时间: ${new Date().toLocaleString()}                                    ║
║ 间隔: ${this.updateInterval / 1000} 秒 | 按 Ctrl+C 停止监控                           ║
╚════════════════════════════════════════════════════════════════════════════════╝`;
        console.log(footer);
    }

    /**
     * 显示欢迎信息
     */
    private getWelcomeMessage(): string {
        return `
╔════════════════════════════════════════════════════════════════════════════════╗
║                                                                                ║
║                      🚀 iTick 实时股票价格监控器                              ║
║                                                                                ║
║ 配置:                                                                          ║
║  • 区域: ${this.region}                                                                 ║
║  • 股票: ${this.codes.join(', ')}                                                           ║
║  • 更新间隔: ${this.updateInterval / 1000} 秒                                                        ║
║                                                                                ║
╚════════════════════════════════════════════════════════════════════════════════╝
`;
    }

    /**
     * 显示总结信息
     */
    private displaySummary(): void {
        console.log(`
╔════════════════════════════════════════════════════════════════════════════════╗
║                          📊 监控会话总结                                      ║
╠════════════════════════════════════════════════════════════════════════════════╣
║ 监控的股票数: ${this.codes.length}                                                           ║
║ 监控区域: ${this.region}                                                                ║
║ 监控时长: ${this.formatDuration()}                                                        ║
║ 感谢使用 iTick SDK!                                                            ║
╚════════════════════════════════════════════════════════════════════════════════╝
        `);
    }

    /**
     * 格式化时长
     */
    private formatDuration(): string {
        // 这里简化处理，实际应计算监控时长
        return 'N/A';
    }
}

/**
 * 主函数
 */
async function main() {
    const token = process.env.ITICK_TOKEN;

    if (!token) {
        console.error('❌ 错误: 环境变量 ITICK_TOKEN 未设置');
        console.log('\n快速设置:');
        console.log('export ITICK_TOKEN="your-api-token"');
        console.log('\n使用方法:');
        console.log('npx ts-node example/07-real-app-monitor.ts');
        process.exit(1);
    }

    // 创建监控器实例
    const monitor = new StockMonitorApp(token, {
        region: 'HK',
        stocks: ['700', '9988', '1810'],  // 监控这些股票代码
        interval: 5000              // 每 5 秒更新一次
    });

    // 启动监控
    try {
        await monitor.start();
    } catch (error) {
        console.error('❌ 启动失败:', (error as Error).message);
        process.exit(1);
    }
}

// 运行应用
main();
