/**
 * HTTP Requests Complete Guide
 * 
 * Demonstrates how to use iTick SDK to retrieve various market data
 * - Tick data (latest trades)
 * - Quote data (real-time quotes)
 * - Depth data (order book depth)
 * - Kline data (candlestick data)
 * - Batch requests
 * 
 * How to run:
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
    section('Tick Data (Latest Trade Prices)');

    try {
        subsection('1. Get Tick Data for a Single Stock');
        console.log('Code:');
        console.log('  const response = await client.getTick({region:"HK", code:"700"});');
        console.log('');

        const response: APIResponse<TickData> = await client.getTick({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const tick = response.data;
            console.log('✅ Successfully retrieved data:\n');
            console.log('  Field Descriptions:');
            console.log(`    s (symbol)  : Stock Code = ${tick.s}`);
            console.log(`    ld (last)   : Last Price = ${tick.ld}`);
            console.log(`    v (volume)  : Volume     = ${tick.v}`);
            console.log(`    t (time)    : Timestamp  = ${tick.t} (${new Date(tick.t).toLocaleString()})`);
            console.log(`    te (session): Session    = ${['Regular', 'Pre-Market', 'After-Hours'][tick.te as any]}`);
        } else {
            console.log(`❌ Failed to retrieve: ${response.msg}`);
        }

        subsection('2. Get Tick Data for Multiple Stocks');
        console.log('Code:');
        console.log('  const response = await client.getTicks({region: "HK", codes:["700", "9988", "1810"]});');
        console.log('');

        const multiResponse: APIResponse<TickDataMap> = await client.getTicks({ region: 'HK', codes: ["700", "9988", "1810"] });

        if (multiResponse.code === 0 && Array.isArray(multiResponse.data)) {
            console.log('✅ Successfully retrieved data:\n');
            (multiResponse.data as TickData[]).forEach((tick, index) => {
                console.log(`  [${index + 1}] ${tick.s} - Last Price: ${tick.ld}, Volume: ${tick.v}`);
            });
        } else {
            console.log(`❌ Failed to retrieve: ${multiResponse.msg}`);
        }

    } catch (error) {
        console.error(`❌ Error: ${(error as Error).message}`);
    }
}

async function demonstrateQuoteData(client: StockClient) {
    section('Quote Data (Real-Time Quotes)');

    try {
        subsection('1. Get Complete Quote for a Single Stock');
        console.log('Code:');
        console.log('  const response = await client.getQuote({region:"HK", code:"700"});');
        console.log('');

        const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const quote = response.data;
            console.log('✅ Successfully retrieved data:\n');
            console.log(`  Code       : ${quote.s}`);
            console.log(`  Last Price : ${quote.ld}`);
            console.log(`  Open Price : ${quote.o}`);
            console.log(`  High Price : ${quote.h}`);
            console.log(`  Low Price  : ${quote.l}`);
            console.log(`  Volume     : ${(quote.v / 1000000).toFixed(2)}M shares`);
            console.log(`  Turnover   : ${(quote.tu / 100000000).toFixed(2)}M`);
            console.log(`  Change     : ${quote.ch > 0 ? '🔴' : '🟢'} ${quote.ch}`);
            console.log(`  Change %   : ${quote.chp > 0 ? '🔴' : '🟢'} ${quote.chp}%`);
            console.log(`  Status     : ${['Normal', 'Suspended', 'Delisted', 'Circuit Breaker'][quote.ts as any]}`);
        } else {
            console.log(`❌ Failed to retrieve: ${response.msg}`);
        }

        subsection('2. Batch Get Quotes for Multiple Stocks');
        console.log('Code:');
        console.log('  const response = await client.getQuotes({region: "HK", codes:["700", "9988", "1810"]});');
        console.log('');

        const multiResponse: APIResponse<QuoteDataMap> = await client.getQuotes({ region: 'HK', codes: ["700", "9988", "1810"] });

        if (multiResponse.code === 0 && multiResponse.data) {
            console.log('✅ Successfully retrieved data:\n');
            (Object.keys(multiResponse.data)).forEach((key, index) => {
                const quote = multiResponse.data[key];
                console.log(`  [${index + 1}] ${quote.s}`);
                console.log(`      Price: ${quote.ld}, High: ${quote.h}, Low: ${quote.l}`);
                console.log(`      Change: ${quote.chp > 0 ? '🔴' : '🟢'} ${quote.chp}%, Vol: ${(quote.v / 1000000).toFixed(1)}M`);
            });
        } else {
            console.log(`❌ Failed to retrieve: ${multiResponse.msg}`);
        }

    } catch (error) {
        console.error(`❌ Error: ${(error as Error).message}`);
    }
}

async function demonstrateDepthData(client: StockClient) {
    section('Depth Data (Order Book Depth)');

    try {
        subsection('Get Order Book Depth Information');
        console.log('Code:');
        console.log('  const response = await client.getDepth({ region: "HK", code: "700" });');
        console.log('');

        const response: APIResponse<DepthData> = await client.getDepth({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const depth = response.data;
            console.log('✅ Successfully retrieved data:\n');

            console.log('  Ask Side - Top 3 Levels:\n');
            depth.a.slice(0, 3).forEach((level, i) => {
                console.log(`    [${i + 1}] Price: ${level.p}, Volume: ${level.v}, Orders: ${level.o}`);
            });

            console.log('');
            console.log(`  // Both ask and bid prices are provided in DepthData, the above data represents the latest quotes`);
            console.log('');

            console.log('  Bid Side - Top 3 Levels:\n');
            depth.b.slice(0, 3).forEach((level, i) => {
                console.log(`    [${i + 1}] Price: ${level.p}, Volume: ${level.v}, Orders: ${level.o}`);
            });
        } else {
            console.log(`❌ Failed to retrieve: ${response.msg}`);
        }

    } catch (error) {
        console.error(`❌ Error: ${(error as Error).message}`);
    }
}

async function demonstrateKlineData(client: StockClient) {
    section('Kline Data (Candlestick Data)');

    try {
        subsection('Get Kline Data');
        console.log('Code:');
        console.log('  const response = await client.getKline(');
        console.log('   { region: "HK", code: "700", kType: 2, limit: 5 }');
        console.log('    // Region, Code, Period, Count');
        console.log('  );');
        console.log('');
        console.log('Period Description:');
        console.log('  1 = 1 min     2 = 5 min    3 = 15 min');
        console.log('  4 = 30 min    5 = 60 min   6 = 2 hours  7 = 4 hours');
        console.log('  6 = Daily     7 = Weekly   8 = Monthly\n');

        const response: APIResponse<KlineData[]> = await client.getKline({ region: 'HK', code: '700', kType: 2, limit: 5 });

        if (response.code === 0 && Array.isArray(response.data)) {
            console.log('✅ Successfully retrieved data:\n');
            const klines = response.data

            console.log('  No.   Open    High    Low     Close   Volume      Turnover');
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
            console.log(`❌ Failed to retrieve: ${response.msg}`);
        }

    } catch (error) {
        console.error(`❌ Error: ${(error as Error).message}`);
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

    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         iTick SDK - HTTP Requests Complete Guide          ║
║                                                            ║
║  Learn how to retrieve Tick, Quote, Depth and Kline data  ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);

    const client = new StockClient(token);

    await demonstrateTickData(client);
    await demonstrateQuoteData(client);
    await demonstrateDepthData(client);
    await demonstrateKlineData(client);

    section('📚 More Resources');
    console.log(`
  • More data types: Indices, Futures, Funds, Forex, Cryptocurrency
  • WebSocket real-time streaming: Refer to example/04-websocket-single.ts
  • Error handling: Refer to example/06-error-handling.ts
  • Real application: Refer to example/07-real-app-monitor.ts
    `);

    console.log('\n✅ All examples have been demonstrated!\n');
}

main().catch(console.error);
