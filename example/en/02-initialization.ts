/**
 * Initialization Options Configuration Guide
 * 
 * Demonstrates how to use ClientOptions to configure different API endpoints
 * 
 * How to run:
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
    section('Example 1: Using Default Options');
    
    const client = new StockClient('your-token');
    console.log('Code:');
    console.log('  const client = new StockClient("your-token");\n');
    console.log('Effect:');
    console.log('  ✓ baseURL: https://api.itick.org (default production environment)');
    console.log('  ✓ wssURL: wss://api.itick.org (default production environment)');
    console.log('\n📍 For more product API addresses, please refer to:');
    console.log('  https://docs.itick.org/api-url.md');
}

async function example2_CustomBaseURL() {
    section('Example 2: Custom HTTP Endpoint');
    
    // Use the free trial environment API address
    const options: ClientOptions = {
        baseURL: 'https://api-free.itick.org'
    };
    const client = new StockClient('your-token', options);
    
    console.log('Code:');
    console.log('  const options: ClientOptions = {');
    console.log('    baseURL: "https://api-free.itick.org"  // Free trial environment');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('Effect:');
    console.log('  ✓ baseURL: https://api-free.itick.org');
    console.log('  ✓ wssURL: wss://api.itick.org (default value - production environment)');
}

async function example3_CustomWebSocket() {
    section('Example 3: Custom WebSocket Endpoint');
    
    const options: ClientOptions = {
        wssURL: 'wss://api-free.itick.org'
    };
    const client = new StockClient('your-token', options);
    
    console.log('Code:');
    console.log('  const options: ClientOptions = {');
    console.log('    wssURL: "wss://api-free.itick.org"  // Free trial environment');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('Effect:');
    console.log('  ✓ baseURL: https://api.itick.org (default value - production environment)');
    console.log('  ✓ wssURL: wss://api-free.itick.org');
}

async function example4_CustomBoth() {
    section('Example 4: Customize Both Endpoints');
    
    // Complete production environment configuration example
    const options: ClientOptions = {
        baseURL: 'https://api.itick.org',
        wssURL: 'wss://api.itick.org'
    };
    const client = new StockClient('your-token', options);
    
    console.log('Code:');
    console.log('  const options: ClientOptions = {');
    console.log('    baseURL: "https://api.itick.org",    // Production environment');
    console.log('    wssURL: "wss://api.itick.org"       // Production environment');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('Effect:');
    console.log('  ✓ baseURL: https://api.itick.org');
    console.log('  ✓ wssURL: wss://api.itick.org');
}

async function example5_EnvironmentBased() {
    section('Example 5: Environment Variable-Based Configuration (Recommended)');
    
    // Simulate environment variables
    process.env.API_BASE_URL = process.env.API_BASE_URL || 'https://api.itick.org';
    process.env.API_WSS_URL = process.env.API_WSS_URL || 'wss://api.itick.org';
    
    const options: ClientOptions = {
        baseURL: process.env.API_BASE_URL,
        wssURL: process.env.API_WSS_URL
    };
    const client = new StockClient('your-token', options);
    
    console.log('Code:');
    console.log('  // .env file');
    console.log('  API_BASE_URL=https://api.itick.org');
    console.log('  API_WSS_URL=wss://api.itick.org');
    console.log('');
    console.log('  // In code');
    console.log('  const options: ClientOptions = {');
    console.log('    baseURL: process.env.API_BASE_URL,');
    console.log('    wssURL: process.env.API_WSS_URL');
    console.log('  };');
    console.log('  const client = new StockClient("your-token", options);\n');
    console.log('Effect:');
    console.log(`  ✓ baseURL: ${options.baseURL}`);
    console.log(`  ✓ wssURL: ${options.wssURL}`);
    console.log('\n💡 Tip: Use environment variables to manage configuration for easy switching between environments');
}

async function example6_MultipleClients() {
    section('Example 6: Create Multiple Clients (Different Endpoints)');
    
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
    
    console.log('Code:');
    console.log('  // Production environment');
    console.log('  const prodClient = new StockClient("prod-token", {');
    console.log('    baseURL: "https://api.itick.org",');
    console.log('    wssURL: "wss://api.itick.org"');
    console.log('  });');
    console.log('');
    console.log('  // Free trial environment');
    console.log('  const freeTrialClient = new StockClient("trial-token", {');
    console.log('    baseURL: "https://api-free.itick.org",');
    console.log('    wssURL: "wss://api-free.itick.org"');
    console.log('  });\n');
    console.log('Effect:');
    console.log('  ✓ Production environment client created');
    console.log('  ✓ Free trial environment client created');
    console.log('\n✨ API address reference: https://docs.itick.org/api-url.md');
}

async function example7_DevEnvironment() {
    section('Example 7: Local Development Environment Configuration');
    
    const devOptions: ClientOptions = {
        baseURL: 'http://localhost:8080/stock',
        wssURL: 'ws://localhost:8081/stock'
    };
    const client = new StockClient('dev-token', devOptions);
    
    console.log('Code:');
    console.log('  const devOptions: ClientOptions = {');
    console.log('    baseURL: "http://localhost:8080",');
    console.log('    wssURL: "ws://localhost:8081"');
    console.log('  };');
    console.log('  const client = new StockClient("dev-token", devOptions);\n');
    console.log('Effect:');
    console.log('  ✓ Connect to local development server');
    console.log('  ✓ baseURL: http://localhost:8080');
    console.log('  ✓ wssURL: ws://localhost:8081');
}

async function main() {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         iTick SDK - Complete Initialization Options Guide ║
║                                                            ║
║  In actual development, you can choose different          ║
║  initialization methods based on your runtime environment ║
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

    section('💡 Best Practices');
    console.log(`
1️⃣  Production: https://api.itick.org/ (Stock/Future/Fund/Forex/Indices/Crypto)
2️⃣  Free Trial: https://api-free.itick.org/ (Free API experience)
3️⃣  Development: Use local development server address
4️⃣  Multi-product: Create different client instances for different product types
5️⃣  Token Management: Store tokens in environment variables, not in code
6️⃣  Documentation: https://docs.itick.org/api-url.md (All API address list)
    `);

    console.log('\n✅ All examples have been demonstrated!\n');
}

main().catch(console.error);
