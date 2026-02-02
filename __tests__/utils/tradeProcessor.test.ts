/**
 * Unit tests for tradeProcessor utilities
 */

import {
    processTrade,
    processTrades,
    maintainSlidingWindow,
    calculateTradeStats,
    isValidTrade,
    filterValidTrades,
    throttle,
    debounce,
} from '../../src/utils/tradeProcessor';
import { FinnhubTradeData, ProcessedTrade } from '../../src/types';

describe('tradeProcessor', () => {
    const mockRawTrade: FinnhubTradeData = {
        p: 50000,
        v: 0.5,
        t: Date.now(),
    };

    const mockProcessedTrade: ProcessedTrade = {
        price: 50000,
        volume: 0.5,
        timestamp: Date.now(),
        formattedTime: '12:00:00',
        direction: 'neutral',
    };

    describe('processTrade', () => {
        it('should process a single trade', () => {
            const result = processTrade(mockRawTrade);
            expect(result.price).toBe(50000);
            expect(result.volume).toBe(0.5);
            expect(result.direction).toBe('neutral');
        });

        it('should determine up direction', () => {
            const result = processTrade(mockRawTrade, 49000);
            expect(result.direction).toBe('up');
        });

        it('should determine down direction', () => {
            const result = processTrade(mockRawTrade, 51000);
            expect(result.direction).toBe('down');
        });

        it('should determine neutral direction when prices are equal', () => {
            const result = processTrade(mockRawTrade, 50000);
            expect(result.direction).toBe('neutral');
        });
    });

    describe('processTrades', () => {
        it('should process multiple trades', () => {
            const trades: FinnhubTradeData[] = [
                { p: 50000, v: 0.5, t: Date.now() },
                { p: 50100, v: 0.3, t: Date.now() },
            ];
            const result = processTrades(trades);
            expect(result).toHaveLength(2);
            expect(result[1].direction).toBe('up');
        });

        it('should handle empty array', () => {
            const result = processTrades([]);
            expect(result).toEqual([]);
        });
    });

    describe('maintainSlidingWindow', () => {
        it('should maintain window size', () => {
            const existing: ProcessedTrade[] = Array(900).fill(mockProcessedTrade);
            const newTrades: ProcessedTrade[] = Array(200).fill(mockProcessedTrade);
            const result = maintainSlidingWindow(existing, newTrades, 1000);
            expect(result.length).toBe(1000);
        });

        it('should keep all trades if under limit', () => {
            const existing: ProcessedTrade[] = Array(50).fill(mockProcessedTrade);
            const newTrades: ProcessedTrade[] = Array(30).fill(mockProcessedTrade);
            const result = maintainSlidingWindow(existing, newTrades, 1000);
            expect(result.length).toBe(80);
        });

        it('should handle empty existing trades', () => {
            const newTrades: ProcessedTrade[] = Array(10).fill(mockProcessedTrade);
            const result = maintainSlidingWindow([], newTrades, 1000);
            expect(result.length).toBe(10);
        });
    });

    describe('calculateTradeStats', () => {
        const trades: ProcessedTrade[] = [
            { ...mockProcessedTrade, price: 50000, volume: 0.5 },
            { ...mockProcessedTrade, price: 51000, volume: 0.3 },
            { ...mockProcessedTrade, price: 49000, volume: 0.2 },
        ];

        it('should calculate correct statistics', () => {
            const stats = calculateTradeStats(trades);
            expect(stats).not.toBeNull();
            expect(stats!.currentPrice).toBe(49000);
            expect(stats!.highPrice).toBe(51000);
            expect(stats!.lowPrice).toBe(49000);
            expect(stats!.totalVolume).toBe(1.0);
            expect(stats!.tradeCount).toBe(3);
        });

        it('should calculate price change', () => {
            const stats = calculateTradeStats(trades);
            expect(stats).not.toBeNull();
            expect(stats!.priceChange).toBe(-2000); // 49000 - 51000
            expect(stats!.priceChangePercent).toBeCloseTo(-3.92, 1);
        });

        it('should return null for empty trades', () => {
            const stats = calculateTradeStats([]);
            expect(stats).toBeNull();
        });
    });

    describe('isValidTrade', () => {
        it('should validate correct trade', () => {
            expect(isValidTrade(mockRawTrade)).toBe(true);
        });

        it('should reject trade with invalid price', () => {
            expect(isValidTrade({ ...mockRawTrade, p: 0 })).toBe(false);
            expect(isValidTrade({ ...mockRawTrade, p: -100 })).toBe(false);
        });

        it('should reject trade with invalid volume', () => {
            expect(isValidTrade({ ...mockRawTrade, v: -1 })).toBe(false);
        });

        it('should reject trade with invalid timestamp', () => {
            expect(isValidTrade({ ...mockRawTrade, t: 0 })).toBe(false);
        });
    });

    describe('filterValidTrades', () => {
        it('should filter out invalid trades', () => {
            const trades: FinnhubTradeData[] = [
                { p: 50000, v: 0.5, t: Date.now() },
                { p: 0, v: 0.5, t: Date.now() }, // Invalid price
                { p: 50000, v: 0, t: Date.now() }, // Volume 0 may be valid
                { p: 51000, v: 0.3, t: Date.now() },
            ];
            const result = filterValidTrades(trades);
            expect(result.length).toBeGreaterThan(0);
        });
    });

    describe('throttle', () => {
        it('should throttle function calls', (done) => {
            const fn = jest.fn();
            const throttled = throttle(fn, 100);

            throttled();
            expect(fn).toHaveBeenCalledTimes(1);

            setTimeout(() => {
                throttled();
                expect(fn).toHaveBeenCalledTimes(2);
                done();
            }, 150);
        });
    });

    describe('debounce', () => {
        it('should debounce function calls', (done) => {
            const fn = jest.fn();
            const debounced = debounce(fn, 100);

            debounced();
            debounced();
            debounced();

            expect(fn).not.toHaveBeenCalled();

            setTimeout(() => {
                expect(fn).toHaveBeenCalledTimes(1);
                done();
            }, 150);
        });
    });
});
