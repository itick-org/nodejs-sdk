/**
 * HTTP 请求完整指南
 * 
 * 展示如何使用 iTick SDK 获取各类市场数据
 * - Tick 数据（最新成交）
 * - Quote 数据（实时行情）
 * - Depth 数据（盘口深度）
 * - Kline 数据（K线数据）
 * - 批量请求
 * 
 * 运行方式:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/03-http-requests.ts
 */

import { StockClient } from '../../src/index';
import type { APIResponse, TickData, QuoteData, DepthData, KlineData, TickDataMap, QuoteDataMap } from '../../src/index';

function section(title: string) {
    console.log(`\n${'═'.repeat(60)}`);
    console.log(`📌 ${title}`);
    console.log(`${'═'.repeat(60)}\n`);
}

function subsection(title: string) {
    console.log(`\n► ${title}\n`);
}

async function demonstrateTickData(client: StockClient) {
    section('Tick 数据（最新成交价格)');

    try {
        subsection('1. 获取单个股票的 Tick 数据');
        console.log('代码:');
        console.log('  const response = await client.getTick({region:"HK", code:"700"});');
        console.log('');

        const response: APIResponse<TickData> = await client.getTick({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const tick = response.data;
            console.log('✅ 成功获取数据:\n');
            console.log('  字段说明:');
            console.log(`    s (symbol)  : 股票代码 = ${tick.s}`);
            console.log(`    ld (last)   : 最新价   = ${tick.ld}`);
            console.log(`    v (volume)  : 成交量   = ${tick.v}`);
            console.log(`    t (time)    : 时间戳   = ${tick.t} (${new Date(tick.t).toLocaleString()})`);
            console.log(`    te (session): 时段     = ${['常规', '盘前', '盘后'][tick.te as any]}`);
        } else {
            console.log(`❌ 获取失败: ${response.msg}`);
        }

        subsection('2. 获取多个股票的 Tick 数据');
        console.log('代码:');
        console.log('  const response = await client.getTicks({region: "HK", codes:["700", "9988", "1810"]});');
        console.log('');

        const multiResponse: APIResponse<TickDataMap> = await client.getTicks({ region: 'HK', codes: ["700", "9988", "1810"] });

        if (multiResponse.code === 0 && Array.isArray(multiResponse.data)) {
            console.log('✅ 成功获取数据:\n');
            (multiResponse.data as TickData[]).forEach((tick, index) => {
                console.log(`  [${index + 1}] ${tick.s} - 最新价: ${tick.ld}, 成交量: ${tick.v}`);
            });
        } else {
            console.log(`❌ 获取失败: ${multiResponse.msg}`);
        }

    } catch (error) {
        console.error(`❌ 错误: ${(error as Error).message}`);
    }
}

async function demonstrateQuoteData(client: StockClient) {
    section('Quote 数据（实时行情)');

    try {
        subsection('1. 获取单个股票的完整行情');
        console.log('代码:');
        console.log('  const response = await client.getQuote({region:"HK", code:"700"});');
        console.log('');

        const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const quote = response.data;
            console.log('✅ 成功获取数据:\n');
            console.log(`  代码     : ${quote.s}`);
            console.log(`  最新价   : ${quote.ld}`);
            console.log(`  开盘价   : ${quote.o}`);
            console.log(`  最高价   : ${quote.h}`);
            console.log(`  最低价   : ${quote.l}`);
            console.log(`  成交量   : ${(quote.v / 1000000).toFixed(2)} 百万手`);
            console.log(`  成交额   : ${(quote.tu / 100000000).toFixed(2)} 百万元`);
            console.log(`  涨跌额   : ${quote.ch > 0 ? '🔴' : '🟢'} ${quote.ch}`);
            console.log(`  涨跌幅   : ${quote.chp > 0 ? '🔴' : '🟢'} ${quote.chp}%`);
            console.log(`  交易状态 : ${['正常', '停牌', '退市', '熔断'][quote.ts as any]}`);
        } else {
            console.log(`❌ 获取失败: ${response.msg}`);
        }

        subsection('2. 批量获取多个股票的行情');
        console.log('代码:');
        console.log('  const response = await client.getQuotes({region: "HK", codes:["700", "9988", "1810"]});');
        console.log('');

        const multiResponse: APIResponse<QuoteDataMap> = await client.getQuotes({ region: 'HK', codes: ["700", "9988", "1810"] });

        if (multiResponse.code === 0 && multiResponse.data) {
            console.log('✅ 成功获取数据:\n');
            (Object.keys(multiResponse.data)).forEach((key, index) => {
                const quote = multiResponse.data[key];
                console.log(`  [${index + 1}] ${quote.s}`);
                console.log(`      价: ${quote.ld}, 高: ${quote.h}, 低: ${quote.l}`);
                console.log(`      涨跌: ${quote.chp > 0 ? '🔴' : '🟢'} ${quote.chp}%, 量: ${(quote.v / 1000000).toFixed(1)}M`);
            });
        } else {
            console.log(`❌ 获取失败: ${multiResponse.msg}`);
        }

    } catch (error) {
        console.error(`❌ 错误: ${(error as Error).message}`);
    }
}

async function demonstrateDepthData(client: StockClient) {
    section('Depth 数据（盘口深度)');

    try {
        subsection('获取盘口深度信息');
        console.log('代码:');
        console.log('  const response = await client.getDepth({ region: "HK", code: "700" });');
        console.log('');

        const response: APIResponse<DepthData> = await client.getDepth({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const depth = response.data;
            console.log('✅ 成功获取数据:\n');

            console.log('  卖盘（Ask） - 前 3 档:\n');
            depth.a.slice(0, 3).forEach((level, i) => {
                console.log(`    [${i + 1}] 价格: ${level.p}, 挂单量: ${level.v}, 订单数: ${level.o}`);
            });

            console.log('');
            console.log(`  // DepthData 中卖盘价格和买盘价格都会提供，上面的数据即为最新报价`);
            console.log('');

            console.log('  买盘（Bid） - 前 3 档:\n');
            depth.b.slice(0, 3).forEach((level, i) => {
                console.log(`    [${i + 1}] 价格: ${level.p}, 挂单量: ${level.v}, 订单数: ${level.o}`);
            });
        } else {
            console.log(`❌ 获取失败: ${response.msg}`);
        }

    } catch (error) {
        console.error(`❌ 错误: ${(error as Error).message}`);
    }
}

async function demonstrateKlineData(client: StockClient) {
    section('Kline 数据（K线数据)');

    try {
        subsection('获取 K 线数据');
        console.log('代码:');
        console.log('  const response = await client.getKline(');
        console.log('   { region: "HK", code: "700", interval: 2, limit: 5 }');
        console.log('    // 区域, 代码, 周期, 数量');
        console.log('  );');
        console.log('');
        console.log('周期说明:');
        console.log('  1 = 1 分钟    2 = 5 分钟   3 = 15 分钟');
        console.log('  4 = 30 分钟   5 = 60 分钟  6 = 2小时  7 = 4小时');
        console.log('  6 = 日线      7 = 周线      8 = 月线\n');

        const response: APIResponse<KlineData[]> = await client.getKline({ region: 'HK', code: '700', interval:2, limit: 5 });

        if (response.code === 0 && Array.isArray(response.data)) {
            console.log('✅ 成功获取数据:\n');
            const klines = response.data

            console.log('  序号  开盘价  最高价  最低价  收盘价    成交量      成交额');
            console.log('  ' + '─'.repeat(60));

            klines.forEach((kline, i) => {
                console.log(
                    `  ${(i + 1).toString().padEnd(4)} ` +
                    `${kline.o.toFixed(2).padEnd(7)} ` +
                    `${kline.h.toFixed(2).padEnd(7)} ` +
                    `${kline.l.toFixed(2).padEnd(7)} ` +
                    `${kline.c.toFixed(2).padEnd(7)} ` +
                    `${(kline.v / 1000000).toFixed(2).padEnd(8)}M ` +
                    `${(kline.tu / 100000000).toFixed(2)}M`
                );
            });
        } else {
            console.log(`❌ 获取失败: ${response.msg}`);
        }

    } catch (error) {
        console.error(`❌ 错误: ${(error as Error).message}`);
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

    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         iTick SDK - HTTP 请求完整指南                    ║
║                                                            ║
║  学习如何获取 Tick、Quote、Depth 和 Kline 数据           ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);

    const client = new StockClient(token);

    await demonstrateTickData(client);
    await demonstrateQuoteData(client);
    await demonstrateDepthData(client);
    await demonstrateKlineData(client);

    section('📚 更多资源');
    console.log(`
  • 更多数据类型: 指数、期货、基金、外汇、加密货币
  • WebSocket 实时推送: 参考 example/04-websocket-single.ts
  • 错误处理: 参考 example/06-error-handling.ts
  • 实际应用: 参考 example/07-real-app-monitor.ts
    `);

    console.log('\n✅ 所有示例已展示完毕！\n');
}

main().catch(console.error);
