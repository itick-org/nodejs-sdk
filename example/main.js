const Client = require('../index');

async function main() {
    try {
        // 初始化客户端
        const token = '8850*****************ee4127087';
        const client = new Client(token);

        // 设置 WebSocket 消息处理器
        client.setMessageHandler((message) => {
            console.log('Received WebSocket message:', message);
        });

        // 设置 WebSocket 错误处理器
        client.setErrorHandler((error) => {
            console.error('WebSocket error:', error);
        });

        // 设置 WebSocket 打开处理器
        client.setOpenHandler(() => {
            console.log('WebSocket connected');
        });

        // 设置 WebSocket 关闭处理器
        client.setCloseHandler(() => {
            console.log('WebSocket closed');
        });

        // 测试外汇实时成交接口
        console.log('Testing forex tick...');
        const tick = await client.getForexTick('GB', 'EURUSD');
        console.log(tick);

        // 测试外汇实时报价接口
        console.log('\nTesting forex quote...');
        const quote = await client.getForexQuote('GB', 'EURUSD');
        console.log(quote);

        // 测试外汇实时盘口接口
        console.log('\nTesting forex depth...');
        const depth = await client.getForexDepth('GB', 'EURUSD');
        console.log(depth);

        // 测试外汇历史K线接口
        console.log('\nTesting forex kline...');
        const kline = await client.getForexKline('GB', 'EURUSD', 2, 10);
        console.log(kline);

        // 测试 WebSocket 连接
        console.log('\nTesting WebSocket...');
        try {
            client.connectForexWebSocket();
            
            // 等待连接建立
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // 发送订阅消息
            client.sendWebSocketMessage('{"action": "subscribe", "codes": ["EURUSD"]}');
            
            // 等待接收消息
            console.log('Waiting for WebSocket messages...');
            await new Promise(resolve => setTimeout(resolve, 10000));
            
            // 检查连接状态
            console.log('WebSocket connected:', client.isWebSocketConnected());
            
        } catch (error) {
            console.error('WebSocket error:', error);
        } finally {
            // 关闭 WebSocket
            client.closeWebSocket();
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

main();
