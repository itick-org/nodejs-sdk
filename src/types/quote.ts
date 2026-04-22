/**
 * Real-Time Quote Data
 * Contains the latest market quote information for a product
 * - s: product code
 * - ld: last price
 * - o: open price
 * - h: high price
 * - l: low price
 * - p: previous close price
 * - t: timestamp (milliseconds)
 * - v: trade volume
 * - tu: trade amount
 * - ts: trading status 0:normal 1:suspended 2:delisted 3:circuit breaker
 * - ch: change amount
 * - chp: change percentage
 */
export interface QuoteData {
  /** Product code */
  s: string;
  /** Last price */
  ld: number;
  /** Open price */
  o: number;
  /** High price */
  h: number;
  /** Low price */
  l: number;
  /** Previous close price */
  p: number;
  /** Timestamp */
  t: number;
  /** Trade volume */
  v: number;
  /** Trade amount */
  tu: number;
  /** Trading status 0:normal 1:suspended 2:delisted 3:circuit breaker */
  ts: number;
  /** Change amount */
  ch: number;
  /** Change percentage */
  chp: number;
}

/**
* Quote Data Map
* Market quote data object mapped by product code
* @property key - Product code
* @property value - Real-time quote data for corresponding product {@link QuoteData}
*/
export type QuoteDataMap = {
  [key: string]: QuoteData;
}
