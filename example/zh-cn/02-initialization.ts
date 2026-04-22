/**
 * 初始化选项配置指南
 * 
 * 展示如何使用 ClientOptions 配置不同的 API 端点
 * 
 * 运行方式:
 * npx ts-node example/02-initialization.ts
 */

import { StockClient } from '../../src/index';
import type { ClientOptions } from '../../src/index';

function section(title: string) {
    console.log(`\n═══════════════════════════════════════════`);
    console.log(`📌 ${title}`);
    console.log(`═══════════════════════════════════════════\n`);
}

async function example1_DefaultOptions() {
    section('示例 1: 使用默认选项');
    
    const client = new StockClient('your-token');
    console.log('代码:');
    console.log('  const client = new StockClient("your-token");\n');
    console.log('效果:');
    console.log('  ✓ baseURL: https://api.itick.org (默认生产环境)');
    console.log('  ✓ wssURL: wss://api.itick.org (默认生产环境)');
    console.log('\n📍 更多产品 API 地址请参考:');
    console.log('  https://docs.itick.org/api-url.md');
}

async function example2_CustomBaseURL() {
    section('示例 2: 自定义 HTTP 端点');
    
    // 使用免费体验环境的 API 地址
    const options: ClientOptions = {
        baseURL: 'https://api-free.itick.org'
    };
    const client = new StockClient('your-token', options);
    
    console.log('代码:');
    console.log('  const options: ClientOptions = {');
    console.log('    baseURL: "https://api-free.itick.org"  // 免费体验环境');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('效果:');
    console.log('  ✓ baseURL: https://api-free.itick.org');
    console.log('  ✓ wssURL: wss://api.itick.org (默认值 - 生产环境)');
}

async function example3_CustomWebSocket() {
    section('示例 3: 自定义 WebSocket 端点');
    
    const options: ClientOptions = {
        wssURL: 'wss://api-free.itick.org'
    };
    const client = new StockClient('your-token', options);
    
    console.log('代码:');
    console.log('  const options: ClientOptions = {');
    console.log('    wssURL: "wss://api-free.itick.org"  // 免费体验环境');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('效果:');
    console.log('  ✓ baseURL: https://api.itick.org (默认值 - 生产环境)');
    console.log('  ✓ wssURL: wss://api-free.itick.org');
}

async function example4_CustomBoth() {
    section('示例 4: 同时自定义两个端点');
    
    // 完整的生产环境配置示例
    const options: ClientOptions = {
        baseURL: 'https://api.itick.org',
        wssURL: 'wss://api.itick.org'
    };
    const client = new StockClient('your-token', options);
    
    console.log('代码:');
    console.log('  const options: ClientOptions = {');
    console.log('    baseURL: "https://api.itick.org",    // 生产环境');
    console.log('    wssURL: "wss://api.itick.org"       // 生产环境');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('效果:');
    console.log('  ✓ baseURL: https://api.itick.org');
    console.log('  ✓ wssURL: wss://api.itick.org');
}

async function example5_EnvironmentBased() {
    section('示例 5: 基于环境变量的配置（推荐）');
    
    // 模拟环境变量
    process.env.API_BASE_URL = process.env.API_BASE_URL || 'https://api.itick.org';
    process.env.API_WSS_URL = process.env.API_WSS_URL || 'wss://api.itick.org';
    
    const options: ClientOptions = {
        baseURL: process.env.API_BASE_URL,
        wssURL: process.env.API_WSS_URL
    };
    const client = new StockClient('your-token', options);
    
    console.log('代码:');
    console.log('  // .env 文件');
    console.log('  API_BASE_URL=https://api.itick.org');
    console.log('  API_WSS_URL=wss://api.itick.org');
    console.log('');
    console.log('  // 代码中');
    console.log('  const options: ClientOptions = {');
    console.log('    baseURL: process.env.API_BASE_URL,');
    console.log('    wssURL: process.env.API_WSS_URL');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('效果:');
    console.log(`  ✓ baseURL: ${options.baseURL}`);
    console.log(`  ✓ wssURL: ${options.wssURL}`);
    console.log('\n💡 提示: 使用环境变量管理配置，便于在不同环境间切换');
}

async function example6_MultipleClients() {
    section('示例 6: 创建多个客户端（不同端点）');
    
    const productionOptions: ClientOptions = {
        baseURL: 'https://api.itick.org',
        wssURL: 'wss://api.itick.org/stock'
    };
    
    const freeTrialOptions: ClientOptions = {
        baseURL: 'https://api-free.itick.org',
        wssURL: 'wss://api-free.itick.org'
    };
    
    const prodClient = new StockClient('prod-token', productionOptions);
    const freeTrialClient = new StockClient('trial-token', freeTrialOptions);
    
    console.log('代码:');
    console.log('  // 生产环境');
    console.log('  const prodClient = new StockClient("prod-token", {');
    console.log('    baseURL: "https://api.itick.org",');
    console.log('    wssURL: "wss://api.itick.org"');
    console.log('  });');
    console.log('');
    console.log('  // 免费体验环境');
    console.log('  const freeTrialClient = new StockClient("trial-token", {');
    console.log('    baseURL: "https://api-free.itick.org",');
    console.log('    wssURL: "wss://api-free.itick.org"');
    console.log('  });\n');
    console.log('效果:');
    console.log('  ✓ 生产环境客户端已创建');
    console.log('  ✓ 免费体验环境客户端已创建');
    console.log('\n✨ API 地址参考: https://docs.itick.org/api-url.md');
}

async function example7_DevEnvironment() {
    section('示例 7: 本地开发环境配置');
    
    const devOptions: ClientOptions = {
        baseURL: 'http://localhost:8080/stock',
        wssURL: 'ws://localhost:8081/stock'
    };
    const client = new StockClient('dev-token', devOptions);
    
    console.log('代码:');
    console.log('  const devOptions: ClientOptions = {');
    console.log('    baseURL: "http://localhost:8080",');
    console.log('    wssURL: "ws://localhost:8081"');
    console.log('  };');
    console.log('  const client = new StockClient("dev-token", devOptions);\n');
    console.log('效果:');
    console.log('  ✓ 连接到本地开发服务器');
    console.log('  ✓ baseURL: http://localhost:8080');
    console.log('  ✓ wssURL: ws://localhost:8081');
}

async function main() {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         iTick SDK - 初始化选项配置完整指南                ║
║                                                            ║
║  在实际开发中，你可以根据运行环境选择不同的初始化方式    ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);

    await example1_DefaultOptions();
    await example2_CustomBaseURL();
    await example3_CustomWebSocket();
    await example4_CustomBoth();
    await example5_EnvironmentBased();
    await example6_MultipleClients();
    await example7_DevEnvironment();

    section('💡 最佳实践');
    console.log(`
1️⃣  生产环境: https://api.itick.org/ (股票/期货/基金/外汇/指数/加密)
2️⃣  免费体验: https://api-free.itick.org/ (免费 API 体验)
3️⃣  开发环境: 使用本地开发服务器地址
4️⃣  多产品: 为不同产品类型创建不同的客户端实例
5️⃣  Token 管理: 建议使用环境变量存储 Token，不要写在代码中
6️⃣  参考文档: https://docs.itick.org/api-url.md (所有 API 地址列表)
    `);

    console.log('\n✅ 所有示例已展示完毕！\n');
}

main().catch(console.error);
