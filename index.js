const axios = require('axios');
const WebSocket = require('ws');

class Client {
    constructor(token) {
        this.token = token;
        this.baseURL = 'https://api.itick.org';
        this.wssURL = 'wss://api.itick.org';
        this.ws = null;
        this.wsPath = null;
        this.isRunning = false;
        this.reconnectAttempts = 0;
        this.pingInterval = null;
        this.reconnectTimeout = null;
        
        // WebSocket constants
        this.PING_INTERVAL = 30000; // 30 seconds
        this.RECONNECT_INTERVAL = 5000; // 5 seconds
        this.MAX_RECONNECT_ATTEMPTS = 10;
        
        // Callbacks
        this.messageHandler = null;
        this.errorHandler = null;
        this.openHandler = null;
        this.closeHandler = null;
    }

    async get(path, params) {
        try {
            const url = this.baseURL + path;
            const response = await axios.get(url, {
                params,
                headers: {
                    'accept': 'application/json',
                    'token': this.token
                }
            });

            if (response.data.code !== 0) {
                throw new Error(`API error: ${response.data.msg}`);
            }

            return response.data.data;
        } catch (error) {
            throw error;
        }
    }

    // WebSocket methods with enhanced functionality
    
    setMessageHandler(handler) {
        this.messageHandler = handler;
    }
    
    setErrorHandler(handler) {
        this.errorHandler = handler;
    }
    
    setOpenHandler(handler) {
        this.openHandler = handler;
    }
    
    setCloseHandler(handler) {
        this.closeHandler = handler;
    }

    connectWebSocket(path) {
        this.wsPath = path;
        this.isRunning = true;
        this._connectWebSocket();
    }

    _connectWebSocket() {
        const url = this.wssURL + this.wsPath;
        this.ws = new WebSocket(url, {
            headers: {
                'token': this.token
            }
        });

        this.ws.on('open', () => {
            this.reconnectAttempts = 0;
            this._startPing();
            if (this.openHandler) {
                this.openHandler();
            } else {
                console.log('WebSocket connected');
            }
        });

        this.ws.on('message', (message) => {
            if (this.messageHandler) {
                this.messageHandler(message);
            } else {
                console.log('WebSocket message:', message);
            }
        });

        this.ws.on('close', () => {
            this._stopPing();
            if (this.closeHandler) {
                this.closeHandler();
            } else {
                console.log('WebSocket closed');
            }
            if (this.isRunning) {
                this._scheduleReconnect();
            }
        });

        this.ws.on('error', (error) => {
            if (this.errorHandler) {
                this.errorHandler(error);
            } else {
                console.error('WebSocket error:', error);
            }
        });
    }

    _startPing() {
        this._stopPing();
        this.pingInterval = setInterval(() => {
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                this.ws.ping();
            }
        }, this.PING_INTERVAL);
    }

    _stopPing() {
        if (this.pingInterval) {
            clearInterval(this.pingInterval);
            this.pingInterval = null;
        }
    }

    _scheduleReconnect() {
        if (this.reconnectAttempts >= this.MAX_RECONNECT_ATTEMPTS) {
            if (this.errorHandler) {
                this.errorHandler(new Error('Max reconnect attempts reached'));
            }
            return;
        }

        this.reconnectAttempts++;
        this.reconnectTimeout = setTimeout(() => {
            if (this.isRunning) {
                this._connectWebSocket();
            }
        }, this.RECONNECT_INTERVAL);
    }

    sendWebSocketMessage(message) {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            throw new Error('WebSocket not connected');
        }
        this.ws.send(message);
    }

    closeWebSocket() {
        this.isRunning = false;
        this._stopPing();
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
        }
        if (this.ws) {
            this.ws.close();
        }
    }

    isWebSocketConnected() {
        return this.ws && this.ws.readyState === WebSocket.OPEN;
    }



    // 基础模块
    async getSymbolList() {
        return this.get('/symbol/list', {});
    }

    async getSymbolHolidays() {
        return this.get('/symbol/holidays', {});
    }

    // 股票模块
    async getStockInfo(region, code) {
        return this.get('/stock/info', { region, code });
    }

    async getStockIPO(region, code) {
        return this.get('/stock/ipo', { region, code });
    }

    async getStockSplit(region, code) {
        return this.get('/stock/split', { region, code });
    }

    async getStockTick(region, code) {
        return this.get('/stock/tick', { region, code });
    }

    async getStockQuote(region, code) {
        return this.get('/stock/quote', { region, code });
    }

    async getStockDepth(region, code) {
        return this.get('/stock/depth', { region, code });
    }

    async getStockKline(region, code, period, limit, end = null) {
        const params = { region, code, period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/stock/kline', params);
    }

    async getStockTicks(region, codes) {
        return this.get('/stock/ticks', { region, codes: codes.join(',') });
    }

    async getStockQuotes(region, codes) {
        return this.get('/stock/quotes', { region, codes: codes.join(',') });
    }

    async getStockDepths(region, codes) {
        return this.get('/stock/depths', { region, codes: codes.join(',') });
    }

    async getStockKlines(region, codes, period, limit, end = null) {
        const params = { region, codes: codes.join(','), period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/stock/klines', params);
    }

    connectStockWebSocket() {
        this.connectWebSocket('/websocket/stock');
    }

    // 指数模块
    async getIndicesTick(region, code) {
        return this.get('/indices/tick', { region, code });
    }

    async getIndicesQuote(region, code) {
        return this.get('/indices/quote', { region, code });
    }

    async getIndicesDepth(region, code) {
        return this.get('/indices/depth', { region, code });
    }

    async getIndicesKline(region, code, period, limit, end = null) {
        const params = { region, code, period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/indices/kline', params);
    }

    async getIndicesTicks(region, codes) {
        return this.get('/indices/ticks', { region, codes: codes.join(',') });
    }

    async getIndicesQuotes(region, codes) {
        return this.get('/indices/quotes', { region, codes: codes.join(',') });
    }

    async getIndicesDepths(region, codes) {
        return this.get('/indices/depths', { region, codes: codes.join(',') });
    }

    async getIndicesKlines(region, codes, period, limit, end = null) {
        const params = { region, codes: codes.join(','), period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/indices/klines', params);
    }

    connectIndicesWebSocket() {
        this.connectWebSocket('/websocket/indices');
    }

    // 期货模块
    async getFutureTick(region, code) {
        return this.get('/future/tick', { region, code });
    }

    async getFutureQuote(region, code) {
        return this.get('/future/quote', { region, code });
    }

    async getFutureDepth(region, code) {
        return this.get('/future/depth', { region, code });
    }

    async getFutureKline(region, code, period, limit, end = null) {
        const params = { region, code, period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/future/kline', params);
    }

    async getFutureTicks(region, codes) {
        return this.get('/future/ticks', { region, codes: codes.join(',') });
    }

    async getFutureQuotes(region, codes) {
        return this.get('/future/quotes', { region, codes: codes.join(',') });
    }

    async getFutureDepths(region, codes) {
        return this.get('/future/depths', { region, codes: codes.join(',') });
    }

    async getFutureKlines(region, codes, period, limit, end = null) {
        const params = { region, codes: codes.join(','), period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/future/klines', params);
    }

    connectFutureWebSocket() {
        this.connectWebSocket('/websocket/future');
    }

    // 基金模块
    async getFundTick(region, code) {
        return this.get('/fund/tick', { region, code });
    }

    async getFundQuote(region, code) {
        return this.get('/fund/quote', { region, code });
    }

    async getFundDepth(region, code) {
        return this.get('/fund/depth', { region, code });
    }

    async getFundKline(region, code, period, limit, end = null) {
        const params = { region, code, period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/fund/kline', params);
    }

    async getFundTicks(region, codes) {
        return this.get('/fund/ticks', { region, codes: codes.join(',') });
    }

    async getFundQuotes(region, codes) {
        return this.get('/fund/quotes', { region, codes: codes.join(',') });
    }

    async getFundDepths(region, codes) {
        return this.get('/fund/depths', { region, codes: codes.join(',') });
    }

    async getFundKlines(region, codes, period, limit, end = null) {
        const params = { region, codes: codes.join(','), period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/fund/klines', params);
    }

    connectFundWebSocket() {
        this.connectWebSocket('/websocket/fund');
    }

    // 外汇模块
    async getForexTick(region, code) {
        return this.get('/forex/tick', { region, code });
    }

    async getForexQuote(region, code) {
        return this.get('/forex/quote', { region, code });
    }

    async getForexDepth(region, code) {
        return this.get('/forex/depth', { region, code });
    }

    async getForexKline(region, code, period, limit, end = null) {
        const params = { region, code, period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/forex/kline', params);
    }

    async getForexTicks(region, codes) {
        return this.get('/forex/ticks', { region, codes: codes.join(',') });
    }

    async getForexQuotes(region, codes) {
        return this.get('/forex/quotes', { region, codes: codes.join(',') });
    }

    async getForexDepths(region, codes) {
        return this.get('/forex/depths', { region, codes: codes.join(',') });
    }

    async getForexKlines(region, codes, period, limit, end = null) {
        const params = { region, codes: codes.join(','), period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/forex/klines', params);
    }

    connectForexWebSocket() {
        this.connectWebSocket('/websocket/forex');
    }

    // 加密货币模块
    async getCryptoTick(region, code) {
        return this.get('/crypto/tick', { region, code });
    }

    async getCryptoQuote(region, code) {
        return this.get('/crypto/quote', { region, code });
    }

    async getCryptoDepth(region, code) {
        return this.get('/crypto/depth', { region, code });
    }

    async getCryptoKline(region, code, period, limit, end = null) {
        const params = { region, code, period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/crypto/kline', params);
    }

    async getCryptoTicks(region, codes) {
        return this.get('/crypto/ticks', { region, codes: codes.join(',') });
    }

    async getCryptoQuotes(region, codes) {
        return this.get('/crypto/quotes', { region, codes: codes.join(',') });
    }

    async getCryptoDepths(region, codes) {
        return this.get('/crypto/depths', { region, codes: codes.join(',') });
    }

    async getCryptoKlines(region, codes, period, limit, end = null) {
        const params = { region, codes: codes.join(','), period, limit };
        if (end) {
            params.end = end;
        }
        return this.get('/crypto/klines', params);
    }

    connectCryptoWebSocket() {
        this.connectWebSocket('/websocket/crypto');
    }
}

module.exports = Client;
