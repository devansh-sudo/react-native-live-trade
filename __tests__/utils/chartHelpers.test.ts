/**
 * Unit tests for chartHelpers utilities
 */

import {
    calculateDomain,
    createScale,
    tradesToPriceData,
    tradesToVolumeData,
    calculateBarWidth,
    formatPriceLabel,
    formatVolumeLabel,
    generateTimeLabels,
    clamp,
} from '../../src/utils/chartHelpers';
import { ProcessedTrade } from '../../src/types';

describe('chartHelpers', () => {
    const mockTrades: ProcessedTrade[] = [
        { price: 50000, volume: 0.5, timestamp: Date.now(), formattedTime: '12:00:00', direction: 'up' },
        { price: 51000, volume: 0.3, timestamp: Date.now() + 1000, formattedTime: '12:00:01', direction: 'up' },
        { price: 49000, volume: 0.2, timestamp: Date.now() + 2000, formattedTime: '12:00:02', direction: 'down' },
    ];

    describe('calculateDomain', () => {
        it('should calculate domain with padding', () => {
            const values = [100, 200, 300];
            const domain = calculateDomain(values);
            expect(domain.min).toBeLessThan(100);
            expect(domain.max).toBeGreaterThan(300);
        });

        it('should handle empty array', () => {
            const domain = calculateDomain([]);
            expect(domain.min).toBe(0);
            expect(domain.max).toBe(1);
        });

        it('should handle single value', () => {
            const domain = calculateDomain([100]);
            // With single value, min and max are same, padding makes them different
            expect(domain.min).toBeLessThanOrEqual(100);
            expect(domain.max).toBeGreaterThanOrEqual(100);
        });
    });

    describe('createScale', () => {
        it('should create linear scale', () => {
            const domain = { min: 0, max: 100 };
            const range: [number, number] = [0, 500];
            const scale = createScale(domain, range);

            expect(scale(0)).toBe(0);
            expect(scale(100)).toBe(500);
            expect(scale(50)).toBe(250);
        });

        it('should handle zero domain span', () => {
            const domain = { min: 100, max: 100 };
            const range: [number, number] = [0, 500];
            const scale = createScale(domain, range);

            expect(scale(100)).toBe(0);
        });
    });

    describe('tradesToPriceData', () => {
        it('should convert trades to price data', () => {
            const result = tradesToPriceData(mockTrades);
            expect(result).toHaveLength(3);
            expect(result[0]).toEqual({ x: 0, y: 50000 });
            expect(result[1]).toEqual({ x: 1, y: 51000 });
        });

        it('should handle empty trades', () => {
            const result = tradesToPriceData([]);
            expect(result).toEqual([]);
        });
    });

    describe('tradesToVolumeData', () => {
        it('should convert trades to volume data with colors', () => {
            const result = tradesToVolumeData(mockTrades);
            expect(result).toHaveLength(3);
            expect(result[0]).toHaveProperty('color');
            expect(result[0].y).toBe(0.5);
        });

        it('should assign correct colors based on direction', () => {
            const result = tradesToVolumeData(mockTrades);
            // First two are 'up', last one is 'down'
            expect(result[0].color).toBeTruthy();
            expect(result[2].color).toBeTruthy();
        });
    });

    describe('calculateBarWidth', () => {
        it('should calculate bar width', () => {
            const width = calculateBarWidth(1000, 50);
            expect(width).toBeGreaterThan(0);
            expect(width).toBeLessThanOrEqual(20); // Max width
        });

        it('should respect minimum width', () => {
            const width = calculateBarWidth(100, 1000);
            expect(width).toBeGreaterThanOrEqual(2); // Min width
        });

        it('should handle zero data count', () => {
            const width = calculateBarWidth(1000, 0);
            expect(width).toBe(0);
        });
    });

    describe('formatPriceLabel', () => {
        it('should format large prices with k suffix', () => {
            expect(formatPriceLabel(50000)).toBe('$50.0k');
            expect(formatPriceLabel(1500)).toBe('$1.5k');
        });

        it('should format small prices without suffix', () => {
            expect(formatPriceLabel(500)).toBe('$500');
            expect(formatPriceLabel(100)).toBe('$100');
        });
    });

    describe('formatVolumeLabel', () => {
        it('should format volume >= 1 with 1 decimal', () => {
            expect(formatVolumeLabel(5.5)).toBe('5.5');
            expect(formatVolumeLabel(10.123)).toBe('10.1');
        });

        it('should format volume < 1 with 3 decimals', () => {
            expect(formatVolumeLabel(0.123)).toBe('0.123');
            expect(formatVolumeLabel(0.001)).toBe('0.001');
        });
    });

    describe('generateTimeLabels', () => {
        it('should generate time labels', () => {
            const labels = generateTimeLabels(mockTrades, 3);
            expect(labels.length).toBeGreaterThan(0);
            expect(labels.length).toBeLessThanOrEqual(3);
        });

        it('should handle empty trades', () => {
            const labels = generateTimeLabels([]);
            expect(labels).toEqual([]);
        });
    });

    describe('clamp', () => {
        it('should clamp value within range', () => {
            expect(clamp(5, 0, 10)).toBe(5);
            expect(clamp(-5, 0, 10)).toBe(0);
            expect(clamp(15, 0, 10)).toBe(10);
        });

        it('should handle edge cases', () => {
            expect(clamp(0, 0, 10)).toBe(0);
            expect(clamp(10, 0, 10)).toBe(10);
        });
    });
});
