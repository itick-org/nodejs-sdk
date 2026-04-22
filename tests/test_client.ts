import { BaseClient, StockClient, IndicesClient, FutureClient, FundClient, ForexClient, CryptoClient } from '../src';

/**
 * iTick SDK Test Script
 * 
 * Usage:
 * 1. Replace the token variable with your real API key
 * 2. Run: npx ts-node tests/test_client.ts (development environment)
 * or: node dist/tests/test_client.js (production environment)
 */

async function testBaseModule(client: BaseClient): Promise<void> {
    console.log('\n📦 === Base Module Test ===');

    try {
        const symbolList = await client.getSymbolList({ type: 'stock', region: 'HK' });
        console.log('✅ getSymbolList success');
        console.log(`   Response code: ${symbolList.code}, Symbol count: ${symbolList.data?.length}`);
    } catch (e) {
        console.log(`❌ getSymbolList error: ${(e as Error).message}`);
    }

    try {
        const symbolHolidays = await client.getSymbolHolidays('HK');
        console.log('✅ getSymbolHolidays success');
        console.log(`   Response code: ${symbolHolidays.code}, Holiday count: ${symbolHolidays.data?.length}`);
    } catch (e) {
        console.log(`❌ getSymbolHolidays error: ${(e as Error).message}`);
    }
}

async function testStockModule(client: StockClient): Promise<void> {
    console.log('\n📈 === Stock Module Test ===');

    try {
        const stockInfo = await client.getInfo({ region: 'HK', code: '700' });
        console.log('✅ getStockInfo success');
        console.log(`   Response code: ${stockInfo.code}, Product code: ${stockInfo.data?.c}, Name: ${stockInfo.data?.n}`);
    } catch (e) {
        console.log(`❌ getStockInfo error: ${(e as Error).message}`);
    }

    try {
        const stockTick = await client.getTick({ region: 'HK', code: '700' });
        console.log('✅ getStockTick success');
        if (stockTick.code === 0 && stockTick.data) {
            const tick = stockTick.data;
            console.log(`   Product: ${tick.s}, Last price: ${tick.ld}, Volume: ${tick.v} Time: ${timestampToTime(tick.t)}`);
        }
    } catch (e) {
        console.log(`❌ getStockTick error: ${(e as Error).message}`);
    }

    try {
        const stockQuote = await client.getQuote({ region: 'HK', code: '700' });
        console.log('✅ getStockQuote success');
        if (stockQuote.code === 0 && stockQuote.data) {
            const quote = stockQuote.data;
            console.log(`   Product: ${quote.s}, Last: ${quote.ld}, Open: ${quote.o}, Change: ${quote.chp}%, Prev close: ${quote.p}, Time: ${timestampToTime(quote.t)}`);
        }
    } catch (e) {
        console.log(`❌ getStockQuote error: ${(e as Error).message}`);
    }

    try {
        const stockDepth = await client.getDepth({ region: 'HK', code: '700' });
        console.log('✅ getStockDepth success');
        if (stockDepth.code === 0 && stockDepth.data) {
            const depth = stockDepth.data
            console.log(`   Product: ${depth.s}, Bid levels: ${depth.b.length}, Ask levels: ${depth.a.length}`);
        }
    } catch (e) {
        console.log(`❌ getStockDepth error: ${(e as Error).message}`);
    }

    try {
        const stockKline = await client.getKline({ region: 'HK', code: '700', kType: 1, limit: 5 });
        console.log('✅ getStockKline success');
        if (stockKline.code === 0 && Array.isArray(stockKline.data)) {
            console.log(`   Retrieved ${(stockKline.data).length} K-line records`);
        }
    } catch (e) {
        console.log(`❌ getStockKline error: ${(e as Error).message}`);
    }

}

async function testIndicesModule(client: IndicesClient): Promise<void> {
    console.log('\n📊 === Indices Module Test ===');

    try {
        const indicesTick = await client.getTick({ region: 'US', code: 'SPX' });
        console.log('✅ getIndicesTick success');
        if (indicesTick.code === 0 && indicesTick.data) {
            const tick = indicesTick.data;
            console.log(`   Index: ${tick.s}, Last price: ${tick.ld}, Volume: ${tick.v}, Time: ${timestampToTime(tick.t)}`);
        }
    } catch (e) {
        console.log(`❌ getIndicesTick error: ${(e as Error).message}`);
    }

    try {
        const indicesQuote = await client.getQuote({ region: 'US', code: 'SPX' });
        console.log('✅ getIndicesQuote success');
        if (indicesQuote.code === 0 && indicesQuote.data) {
            const quote = indicesQuote.data;
            console.log(`   Index: ${quote.s}, Last: ${quote.ld}, Open: ${quote.o}, Change: ${quote.chp}%, Prev close: ${quote.p}, Time: ${timestampToTime(quote.t)}`);
        }

    } catch (e) {
        console.log(`❌ getIndicesQuote error: ${(e as Error).message}`);
    }
}

async function testFutureModule(client: FutureClient): Promise<void> {
    console.log('\n🔮 === Futures Module Test ===');

    try {
        const futureTick = await client.getTick({ region: 'US', code: 'CL' });
        console.log('✅ getFutureTick success');
        if (futureTick.code === 0 && futureTick.data) {
            const tick = futureTick.data;
            console.log(`   Crude Oil Futures: ${tick.s}, Last price: ${tick.ld}, Time: ${timestampToTime(tick.t)}`);
        }
    } catch (e) {
        console.log(`❌ getFutureTick error: ${(e as Error).message}`);
    }
}

async function testFundModule(client: FundClient): Promise<void> {
    console.log('\n💰 === Funds Module Test ===');

    try {
        const fundTick = await client.getTick({ region: 'US', code: 'SPY' });
        console.log('✅ getFundTick success');
        if (fundTick.code === 0 && fundTick.data) {
            const tick = fundTick.data;
            console.log(`   Fund: ${tick.s}, Last price: ${tick.ld}, Time: ${timestampToTime(tick.t)}`);
        }
    } catch (e) {
        console.log(`❌ getFundTick error: ${(e as Error).message}`);
    }
}

async function testForexModule(client: ForexClient): Promise<void> {
    console.log('\n💱 === Forex Module Test ===');

    try {
        const forexTick = await client.getTick({ region: 'GB', code: 'EURUSD' });
        console.log('✅ getForexTick success');
        if (forexTick.code === 0 && forexTick.data) {
            const tick = forexTick.data;
            console.log(`   Currency pair: ${tick.s}, Last price: ${tick.ld}, Time: ${timestampToTime(tick.t)}`);
        }
    } catch (e) {
        console.log(`❌ getForexTick error: ${(e as Error).message}`);
    }
}

async function testCryptoModule(client: CryptoClient): Promise<void> {
    console.log('\n🪙 === Cryptocurrency Module Test ===');

    try {
        const cryptoTick = await client.getTick({ region: 'BA', code: 'BTCUSDT' });
        console.log('✅ getCryptoTick success');
        if (cryptoTick.code === 0 && cryptoTick.data) {
            const tick = cryptoTick.data;
            console.log(`   Currency pair: ${tick.s}, Last price: ${tick.ld}, Time: ${timestampToTime(tick.t)}`);
        }
    } catch (e) {
        console.log(`❌ getCryptoTick error: ${(e as Error).message}`);
    }
}

async function main() {
    console.log('🚀 Starting iTick SDK test...\n');
    console.log('⚠️  Note: Please replace token with your real API key');

    // Please replace with your real API key
    const token = process.env.ITICK_TOKEN || 'effb99ca4cdb44de8555c72e87dde1020df760494ed149ee8151162fc4b5a4b4';

    if (token === 'your-api-token-here') {
        console.log('\n❌ Error: API token not configured');
        console.log('Usage:');
        console.log('1. Set environment variable: export ITICK_TOKEN="your-token"');
        console.log('2. Or directly modify the token value in the script');
        return;
    }

    try {
        const baseClient = new BaseClient(token);
        const stockClient = new StockClient(token);
        const indicesClient = new IndicesClient(token);
        const futureClient = new FutureClient(token);
        const fundClient = new FundClient(token);
        const forexClient = new ForexClient(token);
        const cryptoClient = new CryptoClient(token);

        // Run module tests in sequence
        await testBaseModule(baseClient);
        await testStockModule(stockClient);
        await testIndicesModule(indicesClient);
        await testFutureModule(futureClient);
        await testFundModule(fundClient);
        await testForexModule(forexClient);
        await testCryptoModule(cryptoClient);

        console.log('\n✅ All tests completed');

    } catch (error) {
        console.error('\n❌ Test error:', error);
    }
}


function timestampToTime(ts: number): string {
    return new Date(ts).toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false // Disable 12-hour format, use 24-hour
    });
}

main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
