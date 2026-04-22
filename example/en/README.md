# iTick SDK Example Guide

Welcome to the iTick SDK example tutorial! This guide contains complete example code from beginner to advanced levels.

## 📚 Example Directory

### Quick Start (5 Minutes)
- **[01-quickstart.ts](./01-quickstart.ts)** - The simplest usage example
  - Create client instance
  - Retrieve stock quotes
  - Basic error handling

### Initialization and Configuration ⭐
- **[02-initialization.ts](./02-initialization.ts)** - Complete guide to ClientOptions configuration
  - Default parameters
  - Custom baseURL and wssURL
  - Environment variable configuration
  - **Production environment vs Free trial environment**
  - Multi-client scenarios

### HTTP Interface
- **[03-http-requests.ts](./03-http-requests.ts)** - Comprehensive guide to all data endpoints
  - Tick data (latest trades)
  - Quote data (real-time market data)
  - Depth data (order book depth)
  - Kline data (candlestick/OHLC data)
  - Batch requests

### WebSocket - Single Instance
- **[04-websocket-single.ts](./04-websocket-single.ts)** - WebSocket connection for single client instance
  - Basic connection
  - Message handling
  - Error handling
  - Custom WebSocket URL
  - Connection state monitoring

### Error Handling
- **[05-error-handling.ts](./05-error-handling.ts)** - Complete error handling guide
  - Basic error handling
  - Retry mechanism (exponential backoff)
  - Timeout control
  - WebSocket disconnection and reconnection
  - Production-grade error handling wrapper

### Real-World Application
- **[06-real-app-monitor.ts](./06-real-app-monitor.ts)** - Real-time stock monitoring application
  - Practical application example
  - Formatted output
  - Real-time updates
  - Professional UI design

### Advanced Usage
- **[07-advanced-usage.ts](./07-advanced-usage.ts)** - Production-level best practices
  - Multi-environment configuration management
  - Modular architecture
  - Type-safe data handling
  - Caching strategies
  - Performance monitoring metrics

## 🚀 Quick Start

### 1. Set Environment Variables

```bash
# Use production environment
export ITICK_TOKEN="your-api-token"
export API_BASE_URL="https://api.itick.org/stock"
export API_WSS_URL="wss://api.itick.org/stock"

# Or use free trial environment
export ITICK_TOKEN="your-trial-token"
export API_BASE_URL="https://api-free.itick.org/stock"
export API_WSS_URL="wss://api-free.itick.org/stock"
```

### 2. Run the Simplest Example
```bash
npx ts-node example/01-quickstart.ts
```

### 3. Learn Other Examples Sequentially
```bash
npx ts-node example/02-initialization.ts   # Learn configuration
npx ts-node example/03-http-requests.ts    # Learn HTTP interface
npx ts-node example/04-websocket-single.ts # Learn WebSocket
npx ts-node example/05-error-handling.ts   # Learn error handling
npx ts-node example/06-real-app-monitor.ts # View complete application
npx ts-node example/07-advanced-usage.ts   # Learn best practices
```

## 📍 API Endpoint Reference

### Official Documentation
[View complete API endpoint list](https://docs.itick.org/api-url.md)

### Production Environment
```
Stocks: https://api.itick.org/stock | wss://api.itick.org/stock
Futures: https://api.itick.org/future | wss://api.itick.org/future
Funds: https://api.itick.org/fund | wss://api.itick.org/fund
Forex: https://api.itick.org/forex | wss://api.itick.org/forex
Indices: https://api.itick.org/indices | wss://api.itick.org/indices
Crypto: https://api.itick.org/crypto | wss://api.itick.org/crypto
```

### Free Trial Environment
```
Stocks: https://api-free.itick.org/stock | wss://api-free.itick.org/stock
Futures: https://api-free.itick.org/future | wss://api-free.itick.org/future
Funds: https://api-free.itick.org/fund | wss://api-free.itick.org/fund
Forex: https://api-free.itick.org/forex | wss://api-free.itick.org/forex
Indices: https://api-free.itick.org/indices | wss://api-free.itick.org/indices
Crypto: https://api-free.itick.org/crypto | wss://api-free.itick.org/crypto
```

## 💡 Common Use Cases

### Use Case 1: Get Latest Stock Quotes
```bash
npx ts-node example/01-quickstart.ts
```

### Use Case 2: Monitor Multiple Stocks in Real-Time
```bash
npx ts-node example/06-real-app-monitor.ts
```

### Use Case 3: Establish WebSocket Connection for Real-Time Push
```bash
npx ts-node example/04-websocket-single.ts
```

### Use Case 4: Implement Complete Error Handling
```bash
npx ts-node example/05-error-handling.ts
```

### Use Case 5: Build a Complete Production Application
Refer to best practices in 07-advanced-usage.ts

## 🔧 Edit and Extend Examples

All examples can be directly modified and used:

```bash
# Modify example code
vi example/01-quickstart.ts

# Run the modified code
npx ts-node example/01-quickstart.ts
```

## 📝 Code Structure

Each example follows this structure:

```typescript
/**
 * File header comment: explains purpose and usage
 */

// Import necessary modules and types
import { StockClient } from '../src/index';

/**
 * Main demonstration class or function
 */
class/function Demo {
    // Implementation details
}

/**
 * Main function
 */
async function main() {
    // Environment check
    if (!token) {
        console.error('Error message');
        process.exit(1);
    }
    
    // Run demonstration
}

// Start application
main();
```

## 🎯 Learning Recommendations

1. **Learn in order** - Follow the recommended learning path
2. **Practice while learning** - Modify example code to see what happens
3. **Understand the principles** - Don't just look at the code, understand why it's done this way
4. **Refer to documentation** - Check the main README.md for detailed API documentation
5. **Apply to real projects** - Apply learned knowledge to actual projects

## 🐛 Encountering Problems?

### Problem: Token Error
- Verify environment variables are correctly set
- Ensure token validity

### Problem: Connection Timeout
- Check network connectivity
- Verify API endpoints are accessible
- Review timeout handling in 05-error-handling.ts

### Problem: WebSocket Connection Failure
- Ensure endpoint supports WebSocket
- Check firewall settings
- Review logs in 04-websocket-single.ts

## 📚 Further Reading

- [SDK Documentation](../README.md)
- [Type Definitions](../src/types) - API response types

## ✅ Checklist

After completing all examples, you should be able to:

- [ ] Create and configure iTick client instances
- [ ] Retrieve various market data (Tick, Quote, Depth, Kline)
- [ ] Establish and manage WebSocket connections
- [ ] Implement comprehensive error handling
- [ ] Optimize application performance
- [ ] Deploy in production environments

## 🎉 Next Steps

After completing all examples:

1. Browse [src/](../src/) to review SDK source code
2. Check the main README.md for more configuration options
3. Integrate iTick SDK into your projects
4. Optimize your applications using production-level best practices

Happy coding! If you have any questions, feel free to provide feedback. 🚀
