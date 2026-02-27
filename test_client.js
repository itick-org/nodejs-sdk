const Client = require('./index');

async function main() {
    // 使用真实API密钥
    const token = "8850*****************ee4127087";
    const client = new Client(token);

    // 测试基础模块
    console.log("=== 测试基础模块 ===");
    try {
        const symbolList = await client.getSymbolList();
        console.log("getSymbolList 成功");
    } catch (e) {
        console.log(`getSymbolList 错误: ${e.message}`);
    }

    try {
        const symbolHolidays = await client.getSymbolHolidays();
        console.log("getSymbolHolidays 成功");
    } catch (e) {
        console.log(`getSymbolHolidays 错误: ${e.message}`);
    }

    // 测试股票模块
    console.log("\n=== 测试股票模块 ===");
    try {
        const stockInfo = await client.getStockInfo("us", "AAPL");
        console.log("getStockInfo 成功");
    } catch (e) {
        console.log(`getStockInfo 错误: ${e.message}`);
    }

    try {
        const stockTick = await client.getStockTick("us", "AAPL");
        console.log("getStockTick 成功");
    } catch (e) {
        console.log(`getStockTick 错误: ${e.message}`);
    }

    // 测试指数模块
    console.log("\n=== 测试指数模块 ===");
    try {
        const indicesTick = await client.getIndicesTick("us", "SPX");
        console.log("getIndicesTick 成功");
    } catch (e) {
        console.log(`getIndicesTick 错误: ${e.message}`);
    }

    // 测试期货模块
    console.log("\n=== 测试期货模块 ===");
    try {
        const futureTick = await client.getFutureTick("us", "ES");
        console.log("getFutureTick 成功");
    } catch (e) {
        console.log(`getFutureTick 错误: ${e.message}`);
    }

    // 测试基金模块
    console.log("\n=== 测试基金模块 ===");
    try {
        const fundTick = await client.getFundTick("us", "SPY");
        console.log("getFundTick 成功");
    } catch (e) {
        console.log(`getFundTick 错误: ${e.message}`);
    }

    // 测试外汇模块
    console.log("\n=== 测试外汇模块 ===");
    try {
        const forexTick = await client.getForexTick("forex", "EURUSD");
        console.log("getForexTick 成功");
    } catch (e) {
        console.log(`getForexTick 错误: ${e.message}`);
    }

    // 测试加密货币模块
    console.log("\n=== 测试加密货币模块 ===");
    try {
        const cryptoTick = await client.getCryptoTick("crypto", "BTCUSD");
        console.log("getCryptoTick 成功");
    } catch (e) {
        console.log(`getCryptoTick 错误: ${e.message}`);
    }

    // 测试WebSocket
    console.log("\n=== 测试WebSocket ===");
    try {
        client.connectStockWebSocket();
        console.log("connectStockWebSocket 成功");
        client.closeWebSocket();
    } catch (e) {
        console.log(`connectStockWebSocket 错误: ${e.message}`);
    }

    console.log("\n所有测试完成");
}

main();
