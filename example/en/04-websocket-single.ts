/**
 * WebSocket Single Instance Connection
 * 
 * Demonstrates how to establish a WebSocket connection and receive real-time data streams
 * Suitable for scenarios with a single client instance
 * 
 * How to run:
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
     * Demo 1: Basic Connection
     */
    async demo1_BasicConnection() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('Demo 1: Basic WebSocket Connection');
        console.log('═══════════════════════════════════════════════\n');

        try {
            // Set up event handlers
            const socket = this.client.createSocket({
                subscribeData: {
                    codes: ['AAPL$US'],
                    types: 'quote',
                },
            });

            socket.onSocketOpen(() => {
                console.log('✅ WebSocket connection established');
                console.log('   Status: Connected');
                console.log('   Time: ' + new Date().toLocaleTimeString());
            });

            socket.onSocketError((error: Error) => {
                console.error('❌ WebSocket error:', error.message);
            });

            socket.onSocketClose(() => {
                console.log('⭕ WebSocket connection closed');
            });

            // Establish connection
            console.log('► Connecting to WebSocket...');

            // Wait for connection to be established
            await this.delay(2000);

            // Check connection status
            const isConnected = socket.checkSocketConnected();
            console.log(`\n► Connection status check: ${isConnected ? 'Connected ✅' : 'Not connected ❌'}`);

            // Disconnect
            await this.delay(2000);
            console.log('\n► Disconnecting...');
            socket.disconnectSocket();
            await this.delay(1000);

        } catch (error) {
            console.error('❌ Error:', (error as Error).message);
        }
    }

    /**
     * Demo 2: Handle Real-Time Messages
     */
    async demo2_ReceiveMessages() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('Demo 2: Receive Real-Time WebSocket Messages');
        console.log('═══════════════════════════════════════════════\n');

        try {
            let messageCount = 0;
            const socket = this.client.createSocket({
                subscribeData: {
                    codes: ['600941$HK', '600519$HK'],
                    types: 'quote',
                },
            });
            // Set up message handler
            socket.onSocketMessage(response => {
                messageCount++;
                const { data, code, msg, resAc } = response;
                console.log(`📨 Message received`);
                console.log(`   Content: ${data}`);
                console.log(`   Time: ${new Date().toLocaleTimeString()}`);
                console.log('');

                // Disconnect after receiving 3 messages
                if (messageCount >= 3) {
                    console.log('✅ Received 3 messages, demo complete');
                    socket.disconnectSocket();
                }
            });

            socket.onSocketOpen(() => {
                console.log('✅ WebSocket connection established\n');
                console.log('► Waiting for real-time messages (up to 3)...\n');
            });

            // Establish connection and receive messages
            console.log('► Connecting to WebSocket...');

            // Wait for message reception and disconnection
            await this.delay(15000);

        } catch (error) {
            console.error('❌ Error:', (error as Error).message);
        }
    }

    /**
     * Demo 3: Complete Error Handling
     */
    async demo3_ErrorHandling() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('Demo 3: Error Handling and Reconnection');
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
        // Set up open handler
        socket.onSocketOpen(() => {
            connectionAttempts++;
            console.log(`✅ Connection successful (Attempt ${connectionAttempts})`);
            console.log(`   Time: ${new Date().toLocaleTimeString()}`);
        });
        // Set up error handler
        socket.onSocketError((error: Error) => {
            errorCount++;
            console.log(`⚠️  Error occurred (Occurrence ${errorCount})`);
            console.log(`   Message: ${error.message}`);
            console.log(`   Time: ${new Date().toLocaleTimeString()}`);
        });

        // Set up close handler
        socket.onSocketClose(() => {
            console.log('⭕ Connection closed');
            console.log(`   Successful connection attempts: ${connectionAttempts}`);
            console.log(`   Error count: ${errorCount}`);
        });

        // Establish connection
        console.log('► Connecting...\n');

        // Observe connection status
        await this.delay(5000);

        console.log('\n► Demo complete');
        socket.disconnectSocket();
        await this.delay(1000);
    }

    /**
     * Demo 4: Custom Configured WebSocket
     */
    async demo4_CustomWebSocketURL() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('Demo 4: Using Custom WebSocket URL');
        console.log('═══════════════════════════════════════════════\n');

        // Create client with custom WebSocket URL
        const customClient = new StockClient(this.token, {
            wssURL: 'wss://custom-api.example.com'
        });
        const socket = customClient.createSocket();
        console.log('► Creating client with custom URL:');
        console.log('  Code:');
        console.log('    const client = new StockClient(token, {');
        console.log('      wssURL: "wss://custom-api.example.com"');
        console.log('    });');
        console.log('');

        socket.onSocketOpen(() => {
            console.log('✅ Successfully connected to custom URL');
        });

        socket.onSocketError((error: Error) => {
            console.log('⚠️  Failed to connect to custom URL (this is normal if URL does not exist)');
            console.log(`   Reason: ${error.message}`);
        });

        console.log('► Connecting...\n');

        await this.delay(3000);

        console.log('\n► Demo complete');
        socket.disconnectSocket();
        await this.delay(1000);
    }

    /**
     * Demo 5: Monitor Connection State
     */
    async demo5_MonitorConnectionState() {
        console.log('\n═══════════════════════════════════════════════');
        console.log('Demo 5: Monitor Connection State');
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
                console.log('✅ Connection established\n');
                console.log('► Start monitoring connection state (check every second)...\n');

                // Periodically check connection status
                const stateCheckInterval = setInterval(() => {
                    stateCheckCount++;
                    const isConnected = socket.checkSocketConnected();
                    const status = isConnected ? '✅ Connected' : '❌ Not connected';
                    console.log(`  Check #${stateCheckCount}: ${status} (${new Date().toLocaleTimeString()})`);

                    // Stop after 5 checks
                    if (stateCheckCount >= 5) {
                        clearInterval(stateCheckInterval);
                        console.log('\n✅ State monitoring complete');
                        socket.disconnectSocket();
                    }
                }, 1000);
            });

            console.log('► Connecting...');

            // Wait for monitoring to complete
            await this.delay(8000);

        } catch (error) {
            console.error('❌ Error:', (error as Error).message);
        }
    }

    /**
     * Helper method: Delay
     */
    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Run all demos
     */
    async runAll() {
        console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║      iTick SDK - WebSocket Single Instance Connection     ║
║                  Complete Guide                           ║
║                                                            ║
║  Learn how to establish and manage WebSocket              ║
║  real-time connections                                    ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
        `);

        // Run demos
        await this.demo1_BasicConnection();
        await this.demo2_ReceiveMessages();
        await this.demo3_ErrorHandling();
        await this.demo4_CustomWebSocketURL();
        await this.demo5_MonitorConnectionState();

        console.log(`
═══════════════════════════════════════════════════════════
                    🎉 All demos completed!

💡 Key Points:
1️⃣  Use setOpenHandler to handle successful connections
2️⃣  Use setMessageHandler to handle received messages
3️⃣  Use setErrorHandler to handle errors
4️⃣  Use setCloseHandler to handle connection closure
5️⃣  Use isWebSocketConnected() to check connection status
6️⃣  Use disconnectWebSocket() to disconnect

🚀 Next Steps:
  • Refer to example/05-websocket-shared.ts for shared WebSocket
  • Refer to example/07-real-app-monitor.ts for real applications
═══════════════════════════════════════════════════════════
        `);
    }
}

async function main() {
    const token = process.env.ITICK_TOKEN;

    if (!token) {
        console.error('❌ Error: Environment variable ITICK_TOKEN is not set');
        console.log('\nQuick setup:');
        console.log('export ITICK_TOKEN="your-api-token"');
        process.exit(1);
    }

    const demo = new WebSocketDemo(token);
    await demo.runAll();
}

main().catch(console.error);
