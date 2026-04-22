/**
 * HTTP 請求完整指南
 * 
 * 展示如何使用 iTick SDK 獲取各類市場數據
 * - Tick 數據（最新成交）
 * - Quote 數據（即時行情）
 * - Depth 數據（盤口深度）
 * - Kline 數據（K線數據）
 * - 批量請求
 * 
 * 運行方式:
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
    section('Tick 數據（最新成交價格)');

    try {
        subsection('1. 獲取單個股票的 Tick 數據');
        console.log('代碼:');
        console.log('  const response = await client.getTick({region:"HK", code:"700"});');
        console.log('');

        const response: APIResponse<TickData> = await client.getTick({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const tick = response.data;
            console.log('✅ 成功獲取數據:\n');
            console.log('  欄位說明:');
            console.log(`    s (symbol)  : 股票代碼 = ${tick.s}`);
            console.log(`    ld (last)   : 最新價   = ${tick.ld}`);
            console.log(`    v (volume)  : 成交量   = ${tick.v}`);
            console.log(`    t (time)    : 時間戳記 = ${tick.t} (${new Date(tick.t).toLocaleString()})`);
            console.log(`    te (session): 時段     = ${['常規', '盤前', '盤後'][tick.te as any]}`);
        } else {
            console.log(`❌ 獲取失敗: ${response.msg}`);
        }

        subsection('2. 獲取多個股票的 Tick 數據');
        console.log('代碼:');
        console.log('  const response = await client.getTicks({region: "HK", codes:["700", "9988", "1810"]});');
        console.log('');

        const multiResponse: APIResponse<TickDataMap> = await client.getTicks({ region: 'HK', codes: ["700", "9988", "1810"] });

        if (multiResponse.code === 0 && Array.isArray(multiResponse.data)) {
            console.log('✅ 成功獲取數據:\n');
            (multiResponse.data as TickData[]).forEach((tick, index) => {
                console.log(`  [${index + 1}] ${tick.s} - 最新價: ${tick.ld}, 成交量: ${tick.v}`);
            });
        } else {
            console.log(`❌ 獲取失敗: ${multiResponse.msg}`);
        }

    } catch (error) {
        console.error(`❌ 錯誤: ${(error as Error).message}`);
    }
}

async function demonstrateQuoteData(client: StockClient) {
    section('Quote 數據（即時行情)');

    try {
        subsection('1. 獲取單個股票的完整行情');
        console.log('代碼:');
        console.log('  const response = await client.getQuote({region:"HK", code:"700"});');
        console.log('');

        const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const quote = response.data;
            console.log('✅ 成功獲取數據:\n');
            console.log(`  代碼     : ${quote.s}`);
            console.log(`  最新價   : ${quote.ld}`);
            console.log(`  開盤價   : ${quote.o}`);
            console.log(`  最高價   : ${quote.h}`);
            console.log(`  最低價   : ${quote.l}`);
            console.log(`  成交量   : ${(quote.v / 1000000).toFixed(2)} 百萬手`);
            console.log(`  成交額   : ${(quote.tu / 100000000).toFixed(2)} 百萬元`);
            console.log(`  漲跌額   : ${quote.ch > 0 ? '🔴' : '🟢'} ${quote.ch}`);
            console.log(`  漲跌幅   : ${quote.chp > 0 ? '🔴' : '🟢'} ${quote.chp}%`);
            console.log(`  交易狀態 : ${['正常', '停牌', '退市', '熔斷'][quote.ts as any]}`);
        } else {
            console.log(`❌ 獲取失敗: ${response.msg}`);
        }

        subsection('2. 批量獲取多個股票的行情');
        console.log('代碼:');
        console.log('  const response = await client.getQuotes({region: "HK", codes:["700", "9988", "1810"]});');
        console.log('');

        const multiResponse: APIResponse<QuoteDataMap> = await client.getQuotes({ region: 'HK', codes: ["700", "9988", "1810"] });

        if (multiResponse.code === 0 && multiResponse.data) {
            console.log('✅ 成功獲取數據:\n');
            (Object.keys(multiResponse.data)).forEach((key, index) => {
                const quote = multiResponse.data[key];
                console.log(`  [${index + 1}] ${quote.s}`);
                console.log(`      價: ${quote.ld}, 高: ${quote.h}, 低: ${quote.l}`);
                console.log(`      漲跌: ${quote.chp > 0 ? '🔴' : '🟢'} ${quote.chp}%, 量: ${(quote.v / 1000000).toFixed(1)}M`);
            });
        } else {
            console.log(`❌ 獲取失敗: ${multiResponse.msg}`);
        }

    } catch (error) {
        console.error(`❌ 錯誤: ${(error as Error).message}`);
    }
}

async function demonstrateDepthData(client: StockClient) {
    section('Depth 數據（盤口深度)');

    try {
        subsection('獲取盤口深度資訊');
        console.log('代碼:');
        console.log('  const response = await client.getDepth({ region: "HK", code: "700" });');
        console.log('');

        const response: APIResponse<DepthData> = await client.getDepth({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const depth = response.data;
            console.log('✅ 成功獲取數據:\n');

            console.log('  賣盤（Ask） - 前 3 檔:\n');
            depth.a.slice(0, 3).forEach((level, i) => {
                console.log(`    [${i + 1}] 價格: ${level.p}, 掛單量: ${level.v}, 訂單數: ${level.o}`);
            });

            console.log('');
            console.log(`  // DepthData 中賣盤價格和買盤價格都會提供，上面的數據即為最新報價`);
            console.log('');

            console.log('  買盤（Bid） - 前 3 檔:\n');
            depth.b.slice(0, 3).forEach((level, i) => {
                console.log(`    [${i + 1}] 價格: ${level.p}, 掛單量: ${level.v}, 訂單數: ${level.o}`);
            });
        } else {
            console.log(`❌ 獲取失敗: ${response.msg}`);
        }

    } catch (error) {
        console.error(`❌ 錯誤: ${(error as Error).message}`);
    }
}

async function demonstrateKlineData(client: StockClient) {
    section('Kline 數據（K線數據)');

    try {
        subsection('獲取 K 線數據');
        console.log('代碼:');
        console.log('  const response = await client.getKline(');
        console.log('   { region: "HK", code: "700", kType: 2, limit: 5 }');
        console.log('    // 區域, 代碼, 週期, 數量');
        console.log('  );');
        console.log('');
        console.log('週期說明:');
        console.log('  1 = 1 分鐘    2 = 5 分鐘   3 = 15 分鐘');
        console.log('  4 = 30 分鐘   5 = 60 分鐘  6 = 2小時  7 = 4小時');
        console.log('  6 = 日線      7 = 週線      8 = 月線\n');

        const response: APIResponse<KlineData[]> = await client.getKline({ region: 'HK', code: '700', kType: 2, limit: 5 });

        if (response.code === 0 && Array.isArray(response.data)) {
            console.log('✅ 成功獲取數據:\n');
            const klines = response.data

            console.log('  序號  開盤價  最高價  最低價  收盤價    成交量      成交額');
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
            console.log(`❌ 獲取失敗: ${response.msg}`);
        }

    } catch (error) {
        console.error(`❌ 錯誤: ${(error as Error).message}`);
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

    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         iTick SDK - HTTP 請求完整指南                    ║
║                                                            ║
║  學習如何獲取 Tick、Quote、Depth 和 Kline 數據           ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);

    const client = new StockClient(token);

    await demonstrateTickData(client);
    await demonstrateQuoteData(client);
    await demonstrateDepthData(client);
    await demonstrateKlineData(client);

    section('📚 更多資源');
    console.log(`
  • 更多數據類型: 指數、期貨、基金、外匯、加密貨幣
  • WebSocket 即時推送: 參考 example/04-websocket-single.ts
  • 錯誤處理: 參考 example/06-error-handling.ts
  • 實際應用: 參考 example/07-real-app-monitor.ts
    `);

    console.log('\n✅ 所有範例已展示完畢！\n');
}

main().catch(console.error);
