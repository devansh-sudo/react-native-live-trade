/**
 * Unit tests for timeFormatter utilities
 */

import {
    formatTime,
    formatChartTime,
    formatDateTime,
    formatDate,
    getRelativeTime,
    isValidTimestamp,
    formatDuration,
} from '../../src/utils/timeFormatter';

describe('timeFormatter', () => {
    const testTimestamp = 1704067200000; // 2024-01-01 00:00:00 UTC

    describe('formatTime', () => {
        it('should format timestamp to HH:mm:ss', () => {
            const result = formatTime(testTimestamp);
            expect(result).toMatch(/^\d{2}:\d{2}:\d{2}$/);
        });

        it('should handle current time', () => {
            const result = formatTime(Date.now());
            expect(result).toMatch(/^\d{2}:\d{2}:\d{2}$/);
        });
    });

    describe('formatChartTime', () => {
        it('should format timestamp to HH:mm', () => {
            const result = formatChartTime(testTimestamp);
            expect(result).toMatch(/^\d{2}:\d{2}$/);
        });
    });

    describe('formatDateTime', () => {
        it('should format full datetime', () => {
            const result = formatDateTime(testTimestamp);
            expect(result).toBeTruthy();
            expect(typeof result).toBe('string');
        });
    });

    describe('formatDate', () => {
        it('should format date only', () => {
            const result = formatDate(testTimestamp);
            expect(result).toBeTruthy();
            expect(typeof result).toBe('string');
        });
    });

    describe('getRelativeTime', () => {
        it('should return relative time for recent timestamps', () => {
            const recent = Date.now() - 1000; // 1 second ago
            const result = getRelativeTime(recent);
            expect(result).toContain('ago');
        });

        it('should return seconds ago', () => {
            const timestamp = Date.now() - 30000; // 30 seconds ago
            const result = getRelativeTime(timestamp);
            expect(result).toContain('second');
        });

        it('should return minutes ago', () => {
            const timestamp = Date.now() - 120000; // 2 minutes ago
            const result = getRelativeTime(timestamp);
            expect(result).toContain('minute');
        });

        it('should return hours ago', () => {
            const timestamp = Date.now() - 7200000; // 2 hours ago
            const result = getRelativeTime(timestamp);
            expect(result).toContain('hour');
        });
    });

    describe('isValidTimestamp', () => {
        it('should return true for valid timestamps', () => {
            expect(isValidTimestamp(testTimestamp)).toBe(true);
            expect(isValidTimestamp(Date.now())).toBe(true);
        });

        it('should return false for invalid timestamps', () => {
            expect(isValidTimestamp(0)).toBe(false);
            expect(isValidTimestamp(-1)).toBe(false);
            expect(isValidTimestamp(NaN)).toBe(false);
        });

        it('should handle future timestamps', () => {
            const nearFuture = Date.now() + 1000; // 1 second ahead
            expect(isValidTimestamp(nearFuture)).toBe(true);
        });
    });

    describe('formatDuration', () => {
        it('should format seconds', () => {
            expect(formatDuration(30000)).toBe('30s');
        });

        it('should format minutes and seconds', () => {
            expect(formatDuration(90000)).toBe('1m 30s');
        });

        it('should format hours, minutes, and seconds', () => {
            expect(formatDuration(3661000)).toBe('1h 1m 1s');
        });

        it('should handle zero duration', () => {
            expect(formatDuration(0)).toBe('0s');
        });
    });
});
