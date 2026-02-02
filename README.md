# 🚀 React Native Live Trade Chart — BTC/USDT

React Native application that visualizes real-time BTC/USDT trade data from Finnhub WebSocket API using `react-native-skia`.

---

## 📱 Screenshots

![App Screenshot](file:///Users/sourceinfosys/Documents/react-UI/Assignment/src/screenshot/homescreen.jpg)
![App Screenshot](file:///Users/sourceinfosys/Documents/react-UI/Assignment/src/screenshot/Screenshot-iPhone 16e.jpg)

---

## 🛠️ Setup Steps

### 1. Prerequisites
- Node.js (v18+)
- React Native CLI
- Android Studio / Xcode
- [Finnhub API Key](https://finnhub.io/register)

### 2. Installation
```bash
# Clone the repository (or enter directory)
cd Assignment

# Install dependencies
npm install

# Install iOS dependencies (if on Mac)
cd ios && pod install && cd ..
```

### 3. Environment Variables
Copy the `.env.example` file to create your `.env` file:
```bash
cp .env.example .env
```

Then edit `.env` and add your Finnhub API key:
```env
FINNHUB_API_KEY=your_api_key_here
```

### 4. Running the App
```bash
# Start Metro Bundler
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

---

## 🏗️ Architecture Explanation

The application follows a modular, event-driven architecture designed for high-frequency data updates.

### Core Modules:
- **`WebSocketService`**: A singleton service that manages the connection to Finnhub, handles subscriptions, and implements an exponential backoff reconnection strategy.
- **`useTradeSocket`**: A custom React hook that bridges the WebSocket service with the UI, managing trade buffering and batched state updates.
- **`tradeProcessor`**: Pure utility functions for normalizing trade data, calculating real-time statistics (High, Low, Change), and maintaining a sliding window of trades.
- **`chartHelpers`**: Math utilities for scaling data points to Skia canvas coordinates and generating chart paths.

### Data Flow:
1. **Source**: WebSocket receives raw JSON trade data.
2. **Buffer**: `useTradeSocket` pushes data into a pending buffer.
3. **Throttle**: Every 500ms, the buffer is flushed to the React state.
4. **Transform**: `useMemo` hooks transform the trade history into Skia-optimized paths.
5. **Render**: `react-native-skia` draws the charts using GPU-accelerated commands.

---

## ⚡ Performance Considerations

To maintain 60 FPS and zero UI freezes during high-volume trading sessions:

- **Batched Updates**: UI updates are throttled to 500ms (configured in `config.ts`) to prevent the React render cycle from becoming a bottleneck.
- **GPU Acceleration**: Used `@shopify/react-native-skia` for rendering charts instead of standard SVG or View-based libraries, offloading draw calls to the GPU.
- **Data Pruning**: Maintains a sliding window of the last 1000 trades in memory, and only renders the last 100 points in the active chart view.
- **Memoization**: Heavily utilized `React.memo`, `useMemo`, and `useCallback` to prevent unnecessary re-renders of complex chart components.
- **Batched Ref Updates**: Uses `useRef` for high-frequency pending data to avoid premature state triggers.

---

## 🧪 Testing

The project includes a comprehensive suite of unit tests for all core logic:

```bash
# Run all tests
npm test
```

- **`timeFormatter.test.ts`**: Verifies 7 Different time formats.
- **`tradeProcessor.test.ts`**: Validates trade normalization and sliding window logic.
- **`chartHelpers.test.ts`**: Ensures scaling and conversion logic is mathematically correct.

---

## 📦 APK File

The production-ready Android APK is located at:
`android/app/build/outputs/apk/release/app-release.apk`

To generate a new release build:
```bash
cd android
./gradlew assembleRelease
```
