# iTick SDK 範例指南

歡迎來到 iTick SDK 範例教學！這裡包含了從入門到精通的完整範例代碼。

## 📚 範例目錄

### 快速開始 (5 分鐘)
- **[01-quickstart.ts](./01-quickstart.ts)** - 最簡單的使用範例
  - 建立客戶端
  - 獲取股票報價
  - 基礎錯誤處理

### 初始化和組態 ⭐
- **[02-initialization.ts](./02-initialization.ts)** - ClientOptions 組態完整指南
  - 預設參數
  - 自訂 baseURL 和 wssURL
  - 環境變數組態
  - **生產環境 vs 免費體驗環境**
  - 多客戶端場景

### HTTP 介面
- **[03-http-requests.ts](./03-http-requests.ts)** - 所有數據介面詳解
  - Tick 數據（最新成交）
  - Quote 數據（即時行情）
  - Depth 數據（盤口深度）
  - Kline 數據（K線數據）
  - 批量請求

### WebSocket - 單實例
- **[04-websocket-single.ts](./04-websocket-single.ts)** - 單個客戶端的 WebSocket 連線
  - 基礎連線
  - 訊息處理
  - 錯誤處理
  - 自訂 WebSocket URL
  - 連線狀態監控

### 錯誤處理
- **[05-error-handling.ts](./05-error-handling.ts)** - 完整的錯誤處理指南
  - 基礎錯誤處理
  - 重試機制（指數退避）
  - 逾時控制
  - WebSocket 斷線重連
  - 生產級錯誤處理包裝器

### 實際應用
- **[06-real-app-monitor.ts](./06-real-app-monitor.ts)** - 即時股票監控應用
  - 實際應用範例
  - 格式化輸出
  - 即時更新
  - 專業的 UI 設計

### 進階用法
- **[07-advanced-usage.ts](./07-advanced-usage.ts)** - 生產級最佳實踐
  - 多環境組態管理
  - 模組化架構
  - 類型安全處理
  - 快取策略
  - 效能監控指標

## 🚀 快速開始

### 1. 設定環境變數

```bash
# 使用生產環境
export ITICK_TOKEN="your-api-token"
export API_BASE_URL="https://api.itick.org/stock"
export API_WSS_URL="wss://api.itick.org/stock"

# 或使用免費體驗環境
export ITICK_TOKEN="your-trial-token"
export API_BASE_URL="https://api-free.itick.org/stock"
export API_WSS_URL="wss://api-free.itick.org/stock"
```

### 2. 運行最簡單的範例
```bash
npx ts-node example/01-quickstart.ts
```

### 3. 依次學習其他範例
```bash
npx ts-node example/02-initialization.ts   # 學習組態
npx ts-node example/03-http-requests.ts    # 學習 HTTP 介面
npx ts-node example/04-websocket-single.ts # 學習 WebSocket
npx ts-node example/05-error-handling.ts   # 學習錯誤處理
npx ts-node example/06-real-app-monitor.ts # 檢視完整應用
npx ts-node example/07-advanced-usage.ts   # 學習最佳實踐
```

## 📍 API 位址參考

### 官方檔案
[檢視完整的 API 位址清單](https://docs.itick.org/api-url.md)

### 生產環境 (Production)
```
股票: https://api.itick.org/stock | wss://api.itick.org/stock
期貨: https://api.itick.org/future | wss://api.itick.org/future
基金: https://api.itick.org/fund | wss://api.itick.org/fund
外匯: https://api.itick.org/forex | wss://api.itick.org/forex
指數: https://api.itick.org/indices | wss://api.itick.org/indices
加密: https://api.itick.org/crypto | wss://api.itick.org/crypto
```

### 免費體驗環境 (Free Trial)
```
股票: https://api-free.itick.org/stock | wss://api-free.itick.org/stock
期貨: https://api-free.itick.org/future | wss://api-free.itick.org/future
基金: https://api-free.itick.org/fund | wss://api-free.itick.org/fund
外匯: https://api-free.itick.org/forex | wss://api-free.itick.org/forex
指數: https://api-free.itick.org/indices | wss://api-free.itick.org/indices
加密: https://api-free.itick.org/crypto | wss://api-free.itick.org/crypto
```

## 💡 常見使用情境

### 情境 1: 獲取最新股票行情
```bash
npx ts-node example/01-quickstart.ts
```

### 情境 2: 即時監控多個股票
```bash
npx ts-node example/06-real-app-monitor.ts
```

### 情境 3: 建立 WebSocket 連線接收即時推送
```bash
npx ts-node example/04-websocket-single.ts
```

### 情境 4: 實現完整的錯誤處理
```bash
npx ts-node example/05-error-handling.ts
```

### 情境 5: 實現完整的生產應用
參考 07-advanced-usage.ts 中的最佳實踐

## 🔧 編輯和擴展範例

所有範例都可以直接修改使用：

```bash
# 修改範例代碼
vi example/01-quickstart.ts

# 運行修改後的代碼
npx ts-node example/01-quickstart.ts
```

## 📝 代碼結構

每個範例都遵循以下結構：

```javascript
/**
 * 檔案頂部註解：說明用途和運行方式
 */

// 導入必要的模組和類型
import { StockClient } from '../src/index';

/**
 * 主要示範類或函數
 */
class/function Demo {
    // 實現細節
}

/**
 * 主函數
 */
async function main() {
    // 環境檢查
    if (!token) {
        console.error('錯誤提示');
        process.exit(1);
    }
    
    // 運行示範
}

// 啟動應用
main();
```

## 🎯 學習建議

1. **按順序學習** - 遵循推薦的學習路徑
2. **邊學邊練** - 修改範例代碼，看看會發生什麼
3. **理解原理** - 不僅要看代碼，還要理解為什麼這樣做
4. **參考檔案** - 檢視主 README.md 了解詳細的介面檔案
5. **實戰應用** - 將學到的知識應用到實際專案中

## 🐛 遇到問題？

### 問題：Token 錯誤
- 檢查環境變數是否正確設定
- 確保 Token 有效性

### 問題：連線逾時
- 檢查網路連線
- 驗證 API 端點是否可訪問
- 檢視 05-error-handling.ts 的逾時處理

### 問題：WebSocket 連線失敗
- 確保端點支援 WebSocket
- 檢查防火牆設定
- 檢視 04-websocket-single.ts 的日誌

## 📚 擴展閱讀

- [SDK 檔案](../README.md)
- [類型定義](../src/types) - API 響應類型

## ✅ 檢查清單

學完所有範例後，你應該能夠：

- [ ] 建立和組態 iTick 客戶端
- [ ] 獲取各類市場數據（Tick、Quote、Depth、Kline）
- [ ] 建立和管理 WebSocket 連線
- [ ] 實現完整的錯誤處理
- [ ] 優化應用效能
- [ ] 在生產環境中部署

## 🎉 下一步

完成所有範例後：

1. 瀏覽 [src/](../src/) 檢視 SDK 源代碼
2. 檢視主 README.md 了解更多組態選項
3. 在你的專案中集成 iTick SDK
4. 參考生產級最佳實踐優化你的應用

祝你使用愉快！如有問題，歡迎回饋。 🚀
