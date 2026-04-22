/**
 * WebSocket 单实例连接
 * 
 * 演示如何建立 WebSocket 连接并接收实时数据推送
 * 适用于单个客户端实例的场景
 * 
 * 运行方式:
 * export ITICK_TOKEN="your-token"
 * npx ts-node example/04-websocket-single.ts
 */

import { StockClient } from '../../src/index';
class WebSocketDemo {
    private client: StockClient;
    private token: string;

    constructor(token: string) {
        this.token = token;
        this.client = new StockClient(token);
    }

    /**
     * 演示 1: 基础连接
     */
    async demo1_BasicConnection() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('演示 1: 基础 WebSocket 连接');
        console.log('═══════════════════════════════════════════════\n');

        try {
            // 设置事件处理器
            const socket = this.client.createSocket({
                subscribeData: {
                    codes: ['AAPL$US'],
                    types: 'quote',
                },
            });

            socket.onSocketOpen(() => {
                console.log('✅ WebSocket 连接已建立');
                console.log('   状态: 已连接');
                console.log('   时间: ' + new Date().toLocaleTimeString());
            });

            socket.onSocketError((error: Error) => {
                console.error('❌ WebSocket 错误:', error.message);
            });

            socket.onSocketClose(() => {
                console.log('⭕ WebSocket 连接已关闭');
            });

            // 建立连接
            console.log('► 正在连接到 WebSocket...');

            // 等待连接建立
            await this.delay(2000);

            // 检查连接状态
            const isConnected = socket.checkSocketConnected();
            console.log(`\n► 连接状态检查: ${isConnected ? '已连接 ✅' : '未连接 ❌'}`);

            // 断开连接
            await this.delay(2000);
            console.log('\n► 正在断开连接...');
            socket.disconnectSocket();
            await this.delay(1000);

        } catch (error) {
            console.error('❌ 错误:', (error as Error).message);
        }
    }

    /**
     * 演示 2: 处理实时消息
     */
    async demo2_ReceiveMessages() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('演示 2: 接收实时 WebSocket 消息');
        console.log('═══════════════════════════════════════════════\n');

        try {
            let messageCount = 0;
            const socket = this.client.createSocket({
                subscribeData: {
                    codes: ['600941$HK', '600519$HK'],
                    types: 'quote',
                },
            });
            // 设置消息处理器
            socket.onSocketMessage(response => {
                messageCount++;
                const { data, code, msg, resAc } = response;
                console.log(`📨 收到消息`);
                console.log(`   内容: ${data}`);
                console.log(`   时间: ${new Date().toLocaleTimeString()}`);
                console.log('');

                // 接收 3 条消息后断开
                if (messageCount >= 3) {
                    console.log('✅ 已接收 3 条消息，演示完成');
                    socket.disconnectSocket();
                }
            });

            socket.onSocketOpen(() => {
                console.log('✅ WebSocket 连接已建立\n');
                console.log('► 等待实时消息（最多 3 条）...\n');
            });

            // 建立连接并接收消息
            console.log('► 正在连接到 WebSocket...');

            // 等待消息接收和断开
            await this.delay(15000);

        } catch (error) {
            console.error('❌ 错误:', (error as Error).message);
        }
    }

    /**
     * 演示 3: 完整的错误处理
     */
    async demo3_ErrorHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('演示 3: 错误处理和重连');
        console.log('═══════════════════════════════════════════════\n');

        let connectionAttempts = 0;
        let errorCount = 0;
        const socket = this.client.createSocket({
            maxReconnectTimes: 5,
            reconnectInterval: 5000,
            subscribeData: {
                types: 'quote',
                codes: ['9988$HK', '700$HK'],
            },
        });
        // 设置打开处理器
        socket.onSocketOpen(() => {
            connectionAttempts++;
            console.log(`✅ 连接成功 (第 ${connectionAttempts} 次)`);
            console.log(`   时间: ${new Date().toLocaleTimeString()}`);
        });
        // 设置错误处理器
        socket.onSocketError((error: Error) => {
            errorCount++;
            console.log(`⚠️  错误发生 (第 ${errorCount} 次)`);
            console.log(`   消息: ${error.message}`);
            console.log(`   时间: ${new Date().toLocaleTimeString()}`);
        });

        // 设置关闭处理器
        socket.onSocketClose(() => {
            console.log('⭕ 连接已关闭');
            console.log(`   连接成功次数: ${connectionAttempts}`);
            console.log(`   错误次数: ${errorCount}`);
        });

        // 建立连接
        console.log('► 正在连接...\n');

        // 观察连接状态
        await this.delay(5000);

        console.log('\n► 演示完成');
        socket.disconnectSocket();
        await this.delay(1000);
    }

    /**
     * 演示 4: 自定义配置的 WebSocket
     */
    async demo4_CustomWebSocketURL() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('演示 4: 使用自定义 WebSocket URL');
        console.log('═══════════════════════════════════════════════\n');

        // 使用自定义 WebSocket URL 创建客户端
        const customClient = new StockClient(this.token, {
            wssURL: 'wss://custom-api.example.com'
        });
        const socket = customClient.createSocket();
        console.log('► 创建使用自定义 URL 的客户端:');
        console.log('  代码:');
        console.log('    const client = new StockClient(token, {');
        console.log('      wssURL: "wss://custom-api.example.com"');
        console.log('    });');
        console.log('');

        socket.onSocketOpen(() => {
            console.log('✅ 连接到自定义 URL 成功');
        });

        socket.onSocketError((error: Error) => {
            console.log('⚠️  连接到自定义 URL 失败（这是正常的，如果 URL 不存在）');
            console.log(`   原因: ${error.message}`);
        });

        console.log('► 正在连接...\n');

        await this.delay(3000);

        console.log('\n► 演示完成');
        socket.disconnectSocket();
        await this.delay(1000);
    }

    /**
     * 演示 5: 监控连接状态
     */
    async demo5_MonitorConnectionState() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('演示 5: 监控连接状态');
        console.log('═══════════════════════════════════════════════\n');

        try {
            let stateCheckCount = 0;
            const socket = this.client.createSocket({
                subscribeData: {
                    types: 'quote',
                    codes: ['AAPL$US'],
                },
            });
            socket.onSocketOpen(() => {
                console.log('✅ 连接已建立\n');
                console.log('► 开始监控连接状态（每秒检查一次）...\n');

                // 定期检查连接状态
                const stateCheckInterval = setInterval(() => {
                    stateCheckCount++;
                    const isConnected = socket.checkSocketConnected();
                    const status = isConnected ? '✅ 已连接' : '❌ 未连接';
                    console.log(`  检查 #${stateCheckCount}: ${status} (${new Date().toLocaleTimeString()})`);

                    // 检查 5 次后停止
                    if (stateCheckCount >= 5) {
                        clearInterval(stateCheckInterval);
                        console.log('\n✅ 状态监控完成');
                        socket.disconnectSocket();
                    }
                }, 1000);
            });

            console.log('► 正在连接...');

            // 等待监控完成
            await this.delay(8000);

        } catch (error) {
            console.error('❌ 错误:', (error as Error).message);
        }
    }

    /**
     * 辅助方法：延迟
     */
    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 运行所有演示
     */
    async runAll() {
        console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║      iTick SDK - WebSocket 单实例连接完整指南            ║
║                                                            ║
║  学习如何建立和管理 WebSocket 实时连接                   ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
        `);

        // 运行演示
        await this.demo1_BasicConnection();
        await this.demo2_ReceiveMessages();
        await this.demo3_ErrorHandling();
        await this.demo4_CustomWebSocketURL();
        await this.demo5_MonitorConnectionState();

        console.log(`
═══════════════════════════════════════════════════════════
                    🎉 所有演示已完成！

💡 关键要点:
1️⃣  使用 setOpenHandler 处理连接成功
2️⃣  使用 setMessageHandler 处理接收的消息
3️⃣  使用 setErrorHandler 处理错误
4️⃣  使用 setCloseHandler 处理连接关闭
5️⃣  使用 isWebSocketConnected() 检查连接状态
6️⃣  使用 disconnectWebSocket() 断开连接

🚀 下一步:
  • 参考 example/05-websocket-shared.ts 了解共享 WebSocket
  • 参考 example/07-real-app-monitor.ts 查看实际应用
═══════════════════════════════════════════════════════════
        `);
    }
}

async function main() {
    const token = process.env.ITICK_TOKEN;

    if (!token) {
        console.error('❌ 错误: 环境变量 ITICK_TOKEN 未设置');
        console.log('\n快速设置:');
        console.log('export ITICK_TOKEN="your-api-token"');
        process.exit(1);
    }

    const demo = new WebSocketDemo(token);
    await demo.runAll();
}

main().catch(console.error);
