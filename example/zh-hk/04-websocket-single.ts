/**
 * WebSocket 單實例連線
 * 
 * 示範如何建立 WebSocket 連線并接收即時數據推送
 * 適用於單個客戶端實例的場景
 * 
 * 運行方式:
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
     * 示範 1: 基礎連線
     */
    async demo1_BasicConnection() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('示範 1: 基礎 WebSocket 連線');
        console.log('═══════════════════════════════════════════════\n');

        try {
            // 設定事件處理器
            const socket = this.client.createSocket({
                subscribeData: {
                    codes: ['AAPL$US'],
                    types: 'quote',
                },
            });

            socket.onSocketOpen(() => {
                console.log('✅ WebSocket 連線已建立');
                console.log('   狀態: 已連線');
                console.log('   時間: ' + new Date().toLocaleTimeString());
            });

            socket.onSocketError((error: Error) => {
                console.error('❌ WebSocket 錯誤:', error.message);
            });

            socket.onSocketClose(() => {
                console.log('⭕ WebSocket 連線已關閉');
            });

            // 建立連線
            console.log('► 正在連線到 WebSocket...');

            // 等待連線建立
            await this.delay(2000);

            // 檢查連線狀態
            const isConnected = socket.checkSocketConnected();
            console.log(`\n► 連線狀態檢查: ${isConnected ? '已連線 ✅' : '未連線 ❌'}`);

            // 中斷連線
            await this.delay(2000);
            console.log('\n► 正在中斷連線...');
            socket.disconnectSocket();
            await this.delay(1000);

        } catch (error) {
            console.error('❌ 錯誤:', (error as Error).message);
        }
    }

    /**
     * 示範 2: 處理即時訊息
     */
    async demo2_ReceiveMessages() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('示範 2: 接收即時 WebSocket 訊息');
        console.log('═══════════════════════════════════════════════\n');

        try {
            let messageCount = 0;
            const socket = this.client.createSocket({
                subscribeData: {
                    codes: ['600941$HK', '600519$HK'],
                    types: 'quote',
                },
            });
            // 設定訊息處理器
            socket.onSocketMessage(response => {
                messageCount++;
                const { data, code, msg, resAc } = response;
                console.log(`📨 收到訊息`);
                console.log(`   內容: ${data}`);
                console.log(`   時間: ${new Date().toLocaleTimeString()}`);
                console.log('');

                // 接收 3 條訊息后中斷
                if (messageCount >= 3) {
                    console.log('✅ 已接收 3 條訊息，示範完成');
                    socket.disconnectSocket();
                }
            });

            socket.onSocketOpen(() => {
                console.log('✅ WebSocket 連線已建立\n');
                console.log('► 等待即時訊息（最多 3 條）...\n');
            });

            // 建立連線并接收訊息
            console.log('► 正在連線到 WebSocket...');

            // 等待訊息接收和中斷
            await this.delay(15000);

        } catch (error) {
            console.error('❌ 錯誤:', (error as Error).message);
        }
    }

    /**
     * 示範 3: 完整的錯誤處理
     */
    async demo3_ErrorHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('示範 3: 錯誤處理和重連');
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
        // 設定打開處理器
        socket.onSocketOpen(() => {
            connectionAttempts++;
            console.log(`✅ 連線成功 (第 ${connectionAttempts} 次)`);
            console.log(`   時間: ${new Date().toLocaleTimeString()}`);
        });
        // 設定錯誤處理器
        socket.onSocketError((error: Error) => {
            errorCount++;
            console.log(`⚠️  錯誤發生 (第 ${errorCount} 次)`);
            console.log(`   訊息: ${error.message}`);
            console.log(`   時間: ${new Date().toLocaleTimeString()}`);
        });

        // 設定關閉處理器
        socket.onSocketClose(() => {
            console.log('⭕ 連線已關閉');
            console.log(`   連線成功次數: ${connectionAttempts}`);
            console.log(`   錯誤次數: ${errorCount}`);
        });

        // 建立連線
        console.log('► 正在連線...\n');

        // 觀察連線狀態
        await this.delay(5000);

        console.log('\n► 示範完成');
        socket.disconnectSocket();
        await this.delay(1000);
    }

    /**
     * 示範 4: 自訂組態的 WebSocket
     */
    async demo4_CustomWebSocketURL() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('示範 4: 使用自訂 WebSocket URL');
        console.log('═══════════════════════════════════════════════\n');

        // 使用自訂 WebSocket URL 創建客戶端
        const customClient = new StockClient(this.token, {
            wssURL: 'wss://custom-api.example.com'
        });
        const socket = customClient.createSocket();
        console.log('► 創建使用自訂 URL 的客戶端:');
        console.log('  代碼:');
        console.log('    const client = new StockClient(token, {');
        console.log('      wssURL: "wss://custom-api.example.com"');
        console.log('    });');
        console.log('');

        socket.onSocketOpen(() => {
            console.log('✅ 連線到自訂 URL 成功');
        });

        socket.onSocketError((error: Error) => {
            console.log('⚠️  連線到自訂 URL 失敗（這是正常的，如果 URL 不存在）');
            console.log(`   原因: ${error.message}`);
        });

        console.log('► 正在連線...\n');

        await this.delay(3000);

        console.log('\n► 示範完成');
        socket.disconnectSocket();
        await this.delay(1000);
    }

    /**
     * 示範 5: 監控連線狀態
     */
    async demo5_MonitorConnectionState() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('示範 5: 監控連線狀態');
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
                console.log('✅ 連線已建立\n');
                console.log('► 開始監控連線狀態（每秒檢查一次）...\n');

                // 定期檢查連線狀態
                const stateCheckInterval = setInterval(() => {
                    stateCheckCount++;
                    const isConnected = socket.checkSocketConnected();
                    const status = isConnected ? '✅ 已連線' : '❌ 未連線';
                    console.log(`  檢查 #${stateCheckCount}: ${status} (${new Date().toLocaleTimeString()})`);

                    // 檢查 5 次後停止
                    if (stateCheckCount >= 5) {
                        clearInterval(stateCheckInterval);
                        console.log('\n✅ 狀態監控完成');
                        socket.disconnectSocket();
                    }
                }, 1000);
            });

            console.log('► 正在連線...');

            // 等待監控完成
            await this.delay(8000);

        } catch (error) {
            console.error('❌ 錯誤:', (error as Error).message);
        }
    }

    /**
     * 輔助方法：延遲
     */
    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 運行所有示範
     */
    async runAll() {
        console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║      iTick SDK - WebSocket 單實例連線完整指南            ║
║                                                            ║
║  學習如何建立和管理 WebSocket 即時連線                   ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
        `);

        // 運行示範
        await this.demo1_BasicConnection();
        await this.demo2_ReceiveMessages();
        await this.demo3_ErrorHandling();
        await this.demo4_CustomWebSocketURL();
        await this.demo5_MonitorConnectionState();

        console.log(`
═══════════════════════════════════════════════════════════
                    🎉 所有示範已完成！

💡 關鍵要點:
1️⃣  使用 setOpenHandler 處理連線成功
2️⃣  使用 setMessageHandler 處理接收的訊息
3️⃣  使用 setErrorHandler 處理錯誤
4️⃣  使用 setCloseHandler 處理連線關閉
5️⃣  使用 isWebSocketConnected() 檢查連線狀態
6️⃣  使用 disconnectWebSocket() 中斷連線

🚀 下一步:
  • 參考 example/05-websocket-shared.ts 了解共享 WebSocket
  • 參考 example/07-real-app-monitor.ts 檢視實際應用
═══════════════════════════════════════════════════════════
        `);
    }
}

async function main() {
    const token = process.env.ITICK_TOKEN;

    if (!token) {
        console.error('❌ 錯誤: 環境變數 ITICK_TOKEN 未設定');
        console.log('\n快速設定:');
        console.log('export ITICK_TOKEN="your-api-token"');
        process.exit(1);
    }

    const demo = new WebSocketDemo(token);
    await demo.runAll();
}

main().catch(console.error);
