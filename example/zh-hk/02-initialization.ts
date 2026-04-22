/**
 * 初始化選項組態指南
 * 
 * 展示如何使用 ClientOptions 組態不同的 API 端點
 * 
 * 運行方式:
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
    section('範例 1: 使用預設選項');
    
    const client = new StockClient('your-token');
    console.log('代碼:');
    console.log('  const client = new StockClient("your-token");\n');
    console.log('效果:');
    console.log('  ✓ baseURL: https://api.itick.org (預設生產環境)');
    console.log('  ✓ wssURL: wss://api.itick.org (預設生產環境)');
    console.log('\n📍 更多產品 API 位址請參考:');
    console.log('  https://docs.itick.org/api-url.md');
}

async function example2_CustomBaseURL() {
    section('範例 2: 自訂 HTTP 端點');
    
    // 使用免費體驗環境的 API 位址
    const options: ClientOptions = {
        baseURL: 'https://api-free.itick.org'
    };
    const client = new StockClient('your-token', options);
    
    console.log('代碼:');
    console.log('  const options: ClientOptions = {');
    console.log('    baseURL: "https://api-free.itick.org"  // 免費體驗環境');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('效果:');
    console.log('  ✓ baseURL: https://api-free.itick.org');
    console.log('  ✓ wssURL: wss://api.itick.org (預設值 - 生產環境)');
}

async function example3_CustomWebSocket() {
    section('範例 3: 自訂 WebSocket 端點');
    
    const options: ClientOptions = {
        wssURL: 'wss://api-free.itick.org'
    };
    const client = new StockClient('your-token', options);
    
    console.log('代碼:');
    console.log('  const options: ClientOptions = {');
    console.log('    wssURL: "wss://api-free.itick.org"  // 免費體驗環境');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('效果:');
    console.log('  ✓ baseURL: https://api.itick.org (預設值 - 生產環境)');
    console.log('  ✓ wssURL: wss://api-free.itick.org');
}

async function example4_CustomBoth() {
    section('範例 4: 同時自訂兩個端點');
    
    // 完整的生產環境組態範例
    const options: ClientOptions = {
        baseURL: 'https://api.itick.org',
        wssURL: 'wss://api.itick.org'
    };
    const client = new StockClient('your-token', options);
    
    console.log('代碼:');
    console.log('  const options: ClientOptions = {');
    console.log('    baseURL: "https://api.itick.org",    // 生產環境');
    console.log('    wssURL: "wss://api.itick.org"       // 生產環境');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('效果:');
    console.log('  ✓ baseURL: https://api.itick.org');
    console.log('  ✓ wssURL: wss://api.itick.org');
}

async function example5_EnvironmentBased() {
    section('範例 5: 基於環境變數的組態（推薦）');
    
    // 模擬環境變數
    process.env.API_BASE_URL = process.env.API_BASE_URL || 'https://api.itick.org';
    process.env.API_WSS_URL = process.env.API_WSS_URL || 'wss://api.itick.org';
    
    const options: ClientOptions = {
        baseURL: process.env.API_BASE_URL,
        wssURL: process.env.API_WSS_URL
    };
    const client = new StockClient('your-token', options);
    
    console.log('代碼:');
    console.log('  // .env 檔案');
    console.log('  API_BASE_URL=https://api.itick.org');
    console.log('  API_WSS_URL=wss://api.itick.org');
    console.log('');
    console.log('  // 代碼中');
    console.log('  const options: ClientOptions = {');
    console.log('    baseURL: process.env.API_BASE_URL,');
    console.log('    wssURL: process.env.API_WSS_URL');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('效果:');
    console.log(`  ✓ baseURL: ${options.baseURL}`);
    console.log(`  ✓ wssURL: ${options.wssURL}`);
    console.log('\n💡 提示: 使用環境變數管理組態，便於在不同環境間切換');
}

async function example6_MultipleClients() {
    section('範例 6: 創建多個客戶端（不同端點）');
    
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
    
    console.log('代碼:');
    console.log('  // 生產環境');
    console.log('  const prodClient = new StockClient("prod-token", {');
    console.log('    baseURL: "https://api.itick.org",');
    console.log('    wssURL: "wss://api.itick.org"');
    console.log('  });');
    console.log('');
    console.log('  // 免費體驗環境');
    console.log('  const freeTrialClient = new StockClient("trial-token", {');
    console.log('    baseURL: "https://api-free.itick.org",');
    console.log('    wssURL: "wss://api-free.itick.org"');
    console.log('  });\n');
    console.log('效果:');
    console.log('  ✓ 生產環境客戶端已創建');
    console.log('  ✓ 免費體驗環境客戶端已創建');
    console.log('\n✨ API 位址參考: https://docs.itick.org/api-url.md');
}

async function example7_DevEnvironment() {
    section('範例 7: 本地開發環境組態');
    
    const devOptions: ClientOptions = {
        baseURL: 'http://localhost:8080/stock',
        wssURL: 'ws://localhost:8081/stock'
    };
    const client = new StockClient('dev-token', devOptions);
    
    console.log('代碼:');
    console.log('  const devOptions: ClientOptions = {');
    console.log('    baseURL: "http://localhost:8080",');
    console.log('    wssURL: "ws://localhost:8081"');
    console.log('  };');
    console.log('  const client = new StockClient("dev-token", devOptions);\n');
    console.log('效果:');
    console.log('  ✓ 連線到本地開發伺服器');
    console.log('  ✓ baseURL: http://localhost:8080');
    console.log('  ✓ wssURL: ws://localhost:8081');
}

async function main() {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         iTick SDK - 初始化選項組態完整指南                ║
║                                                            ║
║  在實際開發中，你可以根據運行環境選擇不同的初始化方式    ║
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

    section('💡 最佳實踐');
    console.log(`
1️⃣  生產環境: https://api.itick.org/ (股票/期貨/基金/外匯/指數/加密)
2️⃣  免費體驗: https://api-free.itick.org/ (免費 API 體驗)
3️⃣  開發環境: 使用本地開發伺服器位址
4️⃣  多產品: 為不同產品類型創建不同的客戶端實例
5️⃣  Token 管理: 建議使用環境變數儲存 Token，不要寫在代碼中
6️⃣  參考文件: https://docs.itick.org/api-url.md (所有 API 位址列表)
    `);

    console.log('\n✅ 所有範例已展示完畢！\n');
}

main().catch(console.error);
