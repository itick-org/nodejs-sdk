/**
 * 快速開始指南
 * 
 * 最簡單的使用範例，可以在 5 分鐘內快速上手 iTick SDK
 * 
 * 運行方式:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/01-quickstart.ts
 */

import { StockClient } from '../../src/index';
import type { APIResponse, QuoteData } from '../../src/index';

async function main() {
    try {
        // =========== 第一步：創建客戶端 ===========
        const token = process.env.ITICK_TOKEN;
        if (!token) {
            console.error('❌ 錯誤: 環境變數 ITICK_TOKEN 未設置');
            console.log('\n快速設置:');
            console.log('export ITICK_TOKEN="your-api-token"');
            process.exit(1);
        }

        // 創建股票客戶端實例
        const client = new StockClient(token);
        console.log('✅ 客戶端已創建\n');

        // =========== 第二步：獲取數據 ===========
        console.log('📊 正在獲取股票報價數據...');

        // 獲取單個股票的報價
        const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const quote = response.data;

            console.log('\n✅ 成功獲取數據！\n');
            console.log('股票資訊:');
            console.log(`  代碼: ${quote.s}`);
            console.log(`  最新價: ${quote.ld}`);
            console.log(`  開盤價: ${quote.o}`);
            console.log(`  最高價: ${quote.h}`);
            console.log(`  最低價: ${quote.l}`);
            console.log(`  成交量: ${(quote.v / 1000000).toFixed(2)} 百萬手`);
            console.log(`  成交額: ${(quote.tu / 100000000).toFixed(2)} 百萬元`);
            console.log(`  漲跌幅: ${quote.chp > 0 ? '🔴' : '🟢'} ${quote.chp}%`);
        } else {
            console.error(`❌ 獲取失敗: ${response.msg}`);
        }

    } catch (error) {
        console.error('❌ 發生錯誤:', (error as Error).message);
    }
}

main();
