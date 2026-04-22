/**
 * iTick SDK Unified Export
 * Provides unified access entry for all modules
 */

// ==================== Core Infrastructure ====================
export { Client, ClientOptions } from './utils/client';
export * from './types/index';
export * from './types/depth';
export * from './types/kline';
export * from './types/quote';
export * from './types/socket';
export * from './types/tick';

// ==================== Product-Specific Clients ====================
export { StockClient } from './modules/stock';
export { CryptoClient } from './modules/crypto';
export { ForexClient } from './modules/forex';
export { IndicesClient } from './modules/indices';
export { FutureClient } from './modules/future';
export { FundClient } from './modules/fund';
export { BaseClient } from './modules/base';
