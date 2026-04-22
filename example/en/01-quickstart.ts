/**
 * Quick Start Guide
 * 
 * The simplest usage example, you can get started with iTick SDK in 5 minutes
 * 
 * How to run:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/01-quickstart.ts
 */

import { StockClient } from '../../src/index';
import type { APIResponse, QuoteData } from '../../src/index';

async function main() {
    try {
        // =========== Step 1: Create Client ===========
        const token = process.env.ITICK_TOKEN;
        if (!token) {
            console.error('❌ Error: Environment variable ITICK_TOKEN is not set');
            console.log('\nQuick setup:');
            console.log('export ITICK_TOKEN="your-api-token"');
            process.exit(1);
        }

        // Create stock client instance
        const client = new StockClient(token);
        console.log('✅ Client created\n');

        // =========== Step 2: Get Data ===========
        console.log('📊 Fetching stock quote data...');

        // Get quote for a single stock
        const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const quote = response.data;

            console.log('\n✅ Successfully retrieved data!\n');
            console.log('Stock Information:');
            console.log(`  Code: ${quote.s}`);
            console.log(`  Last Price: ${quote.ld}`);
            console.log(`  Open Price: ${quote.o}`);
            console.log(`  High Price: ${quote.h}`);
            console.log(`  Low Price: ${quote.l}`);
            console.log(`  Volume: ${(quote.v / 1000000).toFixed(2)}M shares`);
            console.log(`  Turnover: ${(quote.tu / 100000000).toFixed(2)}M`);
            console.log(`  Change %: ${quote.chp > 0 ? '🔴' : '🟢'} ${quote.chp}%`);
        } else {
            console.error(`❌ Failed to retrieve: ${response.msg}`);
        }

    } catch (error) {
        console.error('❌ Error occurred:', (error as Error).message);
    }
}

main();
