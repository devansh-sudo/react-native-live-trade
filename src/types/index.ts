/**
 * Type definitions for the Live Trade Chart application
 */

/**
 * Raw trade data received from Finnhub WebSocket
 */
export interface FinnhubTradeData {
    /** Price of the trade */
    p: number;
    /** Volume of the trade */
    v: number;
    /** Timestamp in milliseconds */
    t: number;
    /** Trade conditions (optional) */
    c?: string[];
    /** Symbol */
    s?: string;
}

/**
 * WebSocket message structure from Finnhub
 */
export interface FinnhubWebSocketMessage {
    /** Message type */
    type: 'trade' | 'ping' | 'error';
    /** Array of trade data */
    data?: FinnhubTradeData[];
    /** Error message if type is 'error' */
    msg?: string;
}

/**
 * Processed trade data for internal use
 */
export interface ProcessedTrade {
    /** Price of the trade */
    price: number;
    /** Volume of the trade */
    volume: number;
    /** Timestamp in milliseconds */
    timestamp: number;
    /** Formatted time string */
    formattedTime: string;
    /** Price change direction */
    direction: 'up' | 'down' | 'neutral';
}

/**
 * Chart data point for price chart
 */
export interface PriceDataPoint {
    /** X-axis value (timestamp) */
    x: number;
    /** Y-axis value (price) */
    y: number;
}

/**
 * Chart data point for volume chart
 */
export interface VolumeDataPoint {
    /** X-axis value (timestamp) */
    x: number;
    /** Y-axis value (volume) */
    y: number;
    /** Color based on price direction */
    color: string;
}

/**
 * WebSocket connection status
 */
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

/**
 * WebSocket service configuration
 */
export interface WebSocketConfig {
    /** WebSocket URL */
    url: string;
    /** API key for authentication */
    apiKey: string;
    /** Symbol to subscribe to */
    symbol: string;
    /** Maximum reconnection attempts */
    maxReconnectAttempts?: number;
    /** Initial reconnection delay in ms */
    reconnectDelay?: number;
    /** Reconnection backoff multiplier */
    reconnectBackoffMultiplier?: number;
}

/**
 * Chart configuration
 */
export interface ChartConfig {
    /** Maximum number of data points to display */
    maxDataPoints: number;
    /** Update interval in milliseconds */
    updateInterval: number;
    /** Chart height */
    height: number;
    /** Enable animations */
    animated: boolean;
}

/**
 * Trade statistics
 */
export interface TradeStats {
    /** Current price */
    currentPrice: number;
    /** Previous price */
    previousPrice: number;
    /** Price change */
    priceChange: number;
    /** Price change percentage */
    priceChangePercent: number;
    /** Total volume */
    totalVolume: number;
    /** Number of trades */
    tradeCount: number;
    /** Highest price */
    highPrice: number;
    /** Lowest price */
    lowPrice: number;
}

/**
 * Component props for HeaderStats
 */
export interface HeaderStatsProps {
    /** Current price */
    price: number;
    /** Price change percentage */
    priceChangePercent: number;
    /** Last update timestamp */
    lastUpdate: string;
    /** Connection status */
    connectionStatus: ConnectionStatus;
}

/**
 * Component props for ConnectionStatus
 */
export interface ConnectionStatusProps {
    /** Current connection status */
    status: ConnectionStatus;
    /** Optional error message */
    errorMessage?: string;
}

/**
 * Component props for PriceChart
 */
export interface PriceChartProps {
    /** Array of price data points */
    data: PriceDataPoint[];
    /** Chart height */
    height?: number;
    /** Chart width */
    width?: number;
}

/**
 * Component props for VolumeChart
 */
export interface VolumeChartProps {
    /** Array of volume data points */
    data: VolumeDataPoint[];
    /** Chart height */
    height?: number;
    /** Chart width */
    width?: number;
}

/**
 * Chart domain (min/max range)
 */
export interface ChartDomain {
    /** Minimum value */
    min: number;
    /** Maximum value */
    max: number;
}

/**
 * Chart scale function type
 */
export type ChartScale = (value: number) => number;

