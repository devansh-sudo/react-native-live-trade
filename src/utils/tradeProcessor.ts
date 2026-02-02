/**
 * Trade data processing utilities
 */

import { FinnhubTradeData, ProcessedTrade, TradeStats } from '../types';
import { formatTime } from './timeFormatter';

/**
 * Processes raw Finnhub trade data into normalized format
 * @param rawTrade - Raw trade data from Finnhub
 * @param previousPrice - Previous trade price for direction calculation
 * @returns Processed trade data
 */
export const processTrade = (
    rawTrade: FinnhubTradeData,
    previousPrice?: number
): ProcessedTrade => {
    const { p: price, v: volume, t: timestamp } = rawTrade;

    // Determine price direction
    let direction: 'up' | 'down' | 'neutral' = 'neutral';
    if (previousPrice !== undefined) {
        if (price > previousPrice) {
            direction = 'up';
        } else if (price < previousPrice) {
            direction = 'down';
        }
    }

    return {
        price,
        volume,
        timestamp,
        formattedTime: formatTime(timestamp),
        direction,
    };
};

/**
 * Processes an array of raw trades
 * @param rawTrades - Array of raw trade data
 * @param existingTrades - Existing processed trades for direction calculation
 * @returns Array of processed trades
 */
export const processTrades = (
    rawTrades: FinnhubTradeData[],
    existingTrades: ProcessedTrade[] = []
): ProcessedTrade[] => {
    const processedTrades: ProcessedTrade[] = [];

    for (let i = 0; i < rawTrades.length; i++) {
        const previousPrice = i > 0
            ? rawTrades[i - 1].p
            : existingTrades.length > 0
                ? existingTrades[existingTrades.length - 1].price
                : undefined;

        processedTrades.push(processTrade(rawTrades[i], previousPrice));
    }

    return processedTrades;
};

/**
 * Maintains a sliding window of trades
 * @param trades - Current array of trades
 * @param newTrades - New trades to add
 * @param maxSize - Maximum number of trades to keep
 * @returns Updated array with sliding window applied
 */
export const maintainSlidingWindow = <T>(
    trades: T[],
    newTrades: T[],
    maxSize: number
): T[] => {
    const combined = [...trades, ...newTrades];

    if (combined.length > maxSize) {
        return combined.slice(combined.length - maxSize);
    }

    return combined;
};

/**
 * Calculates trade statistics from processed trades
 * @param trades - Array of processed trades
 * @returns Trade statistics
 */
export const calculateTradeStats = (trades: ProcessedTrade[]): TradeStats | null => {
    if (trades.length === 0) {
        return null;
    }

    const currentTrade = trades[trades.length - 1];
    const previousTrade = trades.length > 1 ? trades[trades.length - 2] : currentTrade;

    const currentPrice = currentTrade.price;
    const previousPrice = previousTrade.price;
    const priceChange = currentPrice - previousPrice;
    const priceChangePercent = previousPrice !== 0
        ? (priceChange / previousPrice) * 100
        : 0;

    // Calculate total volume
    const totalVolume = trades.reduce((sum, trade) => sum + trade.volume, 0);

    // Find high and low prices
    const prices = trades.map(t => t.price);
    const highPrice = Math.max(...prices);
    const lowPrice = Math.min(...prices);

    return {
        currentPrice,
        previousPrice,
        priceChange,
        priceChangePercent,
        totalVolume,
        tradeCount: trades.length,
        highPrice,
        lowPrice,
    };
};

/**
 * Validates raw trade data
 * @param trade - Raw trade data to validate
 * @returns True if valid, false otherwise
 */
export const isValidTrade = (trade: any): trade is FinnhubTradeData => {
    if (!trade || typeof trade !== 'object') {
        return false;
    }

    const { p, v, t } = trade;

    // Check if all required fields exist and are numbers
    if (typeof p !== 'number' || typeof v !== 'number' || typeof t !== 'number') {
        return false;
    }

    // Check if values are valid
    if (isNaN(p) || isNaN(v) || isNaN(t)) {
        return false;
    }

    // Check if values are positive
    if (p <= 0 || v < 0 || t <= 0) {
        return false;
    }

    return true;
};

/**
 * Filters out invalid trades from an array
 * @param trades - Array of raw trades
 * @returns Filtered array of valid trades
 */
export const filterValidTrades = (trades: any[]): FinnhubTradeData[] => {
    return trades.filter(isValidTrade);
};

/**
 * Throttles function execution
 * @param func - Function to throttle
 * @param delay - Delay in milliseconds
 * @returns Throttled function
 */
export const throttle = <T extends (...args: any[]) => any>(
    func: T,
    delay: number
): ((...args: Parameters<T>) => void) => {
    let lastCall = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return (...args: Parameters<T>) => {
        const now = Date.now();

        if (now - lastCall >= delay) {
            lastCall = now;
            func(...args);
        } else {
            if (timeoutId) {
                clearTimeout(timeoutId);
            }

            timeoutId = setTimeout(() => {
                lastCall = Date.now();
                func(...args);
            }, delay - (now - lastCall));
        }
    };
};

/**
 * Debounces function execution
 * @param func - Function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced function
 */
export const debounce = <T extends (...args: any[]) => any>(
    func: T,
    delay: number
): ((...args: Parameters<T>) => void) => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return (...args: Parameters<T>) => {
        if (timeoutId) {
            clearTimeout(timeoutId);
        }

        timeoutId = setTimeout(() => {
            func(...args);
        }, delay);
    };
};
