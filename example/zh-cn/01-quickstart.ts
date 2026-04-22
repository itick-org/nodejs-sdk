/**
 * 快速开始指南
 * 
 * 最简单的使用示例，可以在 5 分钟内快速上手 iTick SDK
 * 
 * 运行方式:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/01-quickstart.ts
 */

import { StockClient } from '../../src/index';
import type { APIResponse, QuoteData } from '../../src/index';

async function main() {
    try {
        // =========== 第一步：创建客户端 ===========
        const token = process.env.ITICK_TOKEN;
        if (!token) {
            console.error('❌ 错误: 环境变量 ITICK_TOKEN 未设置');
            console.log('\n快速设置:');
            console.log('export ITICK_TOKEN="your-api-token"');
            process.exit(1);
        }

        // 创建股票客户端实例
        const client = new StockClient(token);
        console.log('✅ 客户端已创建\n');

        // =========== 第二步：获取数据 ===========
        console.log('📊 正在获取股票报价数据...');

        // 获取单个股票的报价
        const response: APIResponse<QuoteData> = await client.getQuote({ region: 'HK', code: '700' });

        if (response.code === 0 && response.data) {
            const quote = response.data;

            console.log('\n✅ 成功获取数据！\n');
            console.log('股票信息:');
            console.log(`  代码: ${quote.s}`);
            console.log(`  最新价: ${quote.ld}`);
            console.log(`  开盘价: ${quote.o}`);
            console.log(`  最高价: ${quote.h}`);
            console.log(`  最低价: ${quote.l}`);
            console.log(`  成交量: ${(quote.v / 1000000).toFixed(2)} 百万手`);
            console.log(`  成交额: ${(quote.tu / 100000000).toFixed(2)} 百万元`);
            console.log(`  涨跌幅: ${quote.chp > 0 ? '🔴' : '🟢'} ${quote.chp}%`);
        } else {
            console.error(`❌ 获取失败: ${response.msg}`);
        }

    } catch (error) {
        console.error('❌ 发生错误:', (error as Error).message);
    }
}

main();
