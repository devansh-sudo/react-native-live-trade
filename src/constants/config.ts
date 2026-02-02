/**
 * Application configuration constants
 */

import { FINNHUB_API_KEY } from '@env';

// Debug: Log API key status (masked for security)
if (__DEV__) {
    const apiKeyValue = FINNHUB_API_KEY || '';
    const maskedKey = apiKeyValue ? `${apiKeyValue.substring(0, 4)}...${apiKeyValue.substring(apiKeyValue.length - 4)}` : 'MISSING';
    console.log('[Config] API Key Status:', {
        exists: !!apiKeyValue,
        length: apiKeyValue?.length || 0,
        masked: maskedKey,
    });
}

/**
 * WebSocket configuration
 */
export const WEBSOCKET_CONFIG = {
    /** Finnhub WebSocket URL */
    URL: 'wss://ws.finnhub.io',

    /** API Key from environment */
    API_KEY: (FINNHUB_API_KEY || '').trim(),

    /** Trading symbol to subscribe to */
    SYMBOL: 'BINANCE:BTCUSDT',

    /** Maximum reconnection attempts before giving up */
    MAX_RECONNECT_ATTEMPTS: 10,

    /** Initial reconnection delay in milliseconds */
    INITIAL_RECONNECT_DELAY: 1000,

    /** Reconnection backoff multiplier */
    RECONNECT_BACKOFF_MULTIPLIER: 1.5,

    /** Maximum reconnection delay in milliseconds */
    MAX_RECONNECT_DELAY: 30000,

    /** Connection timeout in milliseconds */
    CONNECTION_TIMEOUT: 10000,

    /** Ping interval to keep connection alive (in milliseconds) */
    PING_INTERVAL: 30000,
} as const;

/**
 * Chart configuration
 */
export const CHART_CONFIG = {
    /** Maximum number of data points to display on charts */
    MAX_DATA_POINTS: 100,

    /** UI update throttle interval in milliseconds */
    UPDATE_INTERVAL: 300,

    /** Price chart height */
    PRICE_CHART_HEIGHT: 250,

    /** Volume chart height */
    VOLUME_CHART_HEIGHT: 150,

    /** Enable smooth animations */
    ENABLE_ANIMATIONS: true,

    /** Animation duration in milliseconds */
    ANIMATION_DURATION: 300,

    /** Chart padding */
    CHART_PADDING: {
        top: 20,
        right: 20,
        bottom: 20,
        left: 50,
    },

    /** Grid line configuration */
    GRID: {
        enabled: true,
        strokeWidth: 1,
        opacity: 0.1,
    },

    /** Axis configuration */
    AXIS: {
        strokeWidth: 1,
        opacity: 0.2,
    },
} as const;

/**
 * Data processing configuration
 */
export const DATA_CONFIG = {
    /** Buffer size for incoming trades before processing */
    BUFFER_SIZE: 50,

    /** Maximum trades to keep in memory */
    MAX_TRADE_HISTORY: 1000,

    /** Throttle delay for data processing in milliseconds */
    PROCESSING_THROTTLE: 100,

    /** Update throttle for batched UI updates in milliseconds */
    UPDATE_THROTTLE_MS: 500,

    /** Time window for calculating statistics (in milliseconds) */
    STATS_TIME_WINDOW: 60000, // 1 minute
} as const;

/**
 * UI configuration
 */
export const UI_CONFIG = {
    /** Header height */
    HEADER_HEIGHT: 120,

    /** Status indicator size */
    STATUS_INDICATOR_SIZE: 12,

    /** Price update animation duration */
    PRICE_ANIMATION_DURATION: 500,

    /** Pulse animation duration for new trades */
    PULSE_ANIMATION_DURATION: 1000,

    /** Number of decimal places for price display */
    PRICE_DECIMALS: 2,

    /** Number of decimal places for volume display */
    VOLUME_DECIMALS: 4,

    /** Number of decimal places for percentage display */
    PERCENTAGE_DECIMALS: 2,
} as const;

/**
 * Time formatting configuration
 */
export const TIME_CONFIG = {
    /** Date format for display */
    DATE_FORMAT: 'MMM DD, YYYY',

    /** Time format for display */
    TIME_FORMAT: 'HH:mm:ss',

    /** Full datetime format */
    DATETIME_FORMAT: 'MMM DD, YYYY HH:mm:ss',

    /** Short time format for chart labels */
    CHART_TIME_FORMAT: 'HH:mm',
} as const;

/**
 * Error messages
 */
export const ERROR_MESSAGES = {
    WEBSOCKET_CONNECTION_FAILED: 'Failed to connect to WebSocket',
    WEBSOCKET_DISCONNECTED: 'WebSocket connection lost',
    WEBSOCKET_ERROR: 'WebSocket error occurred',
    INVALID_API_KEY: 'Invalid or missing API key',
    MALFORMED_DATA: 'Received malformed data',
    MAX_RECONNECT_ATTEMPTS: 'Maximum reconnection attempts reached',
    NETWORK_ERROR: 'Network error occurred',
} as const;

/**
 * Success messages
 */
export const SUCCESS_MESSAGES = {
    WEBSOCKET_CONNECTED: 'Connected to live trade stream',
    WEBSOCKET_RECONNECTED: 'Reconnected successfully',
    SUBSCRIPTION_SUCCESS: 'Subscribed to BTC/USDT',
} as const;

/**
 * App metadata
 */
export const APP_CONFIG = {
    NAME: 'Live Trade Chart',
    VERSION: '1.0.0',
    DESCRIPTION: 'Real-time BTC/USDT trading visualization',
} as const;

/**
 * Development configuration
 */
export const DEV_CONFIG = {
    /** Enable debug logging */
    ENABLE_LOGGING: __DEV__,

    /** Enable performance monitoring */
    ENABLE_PERFORMANCE_MONITORING: __DEV__,

    /** Show debug overlay */
    SHOW_DEBUG_OVERLAY: false,
} as const;

// Type exports for better TypeScript support
export type WebSocketConfig = typeof WEBSOCKET_CONFIG;
export type ChartConfig = typeof CHART_CONFIG;
export type DataConfig = typeof DATA_CONFIG;
export type UIConfig = typeof UI_CONFIG;
export type TimeConfig = typeof TIME_CONFIG;
