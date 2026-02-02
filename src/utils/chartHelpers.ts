/**
 * Chart helper utilities for scaling, calculations, and formatting
 */

import { ChartDomain, ChartScale, ProcessedTrade, PriceDataPoint, VolumeDataPoint } from '../types';
import { formatChartTime } from './timeFormatter';
import { theme } from '../constants/theme';

/**
 * Calculate domain (min/max) from array of numbers
 */
export const calculateDomain = (values: number[]): ChartDomain => {
    if (values.length === 0) {
        return { min: 0, max: 1 };
    }

    const min = Math.min(...values);
    const max = Math.max(...values);

    // Add 10% padding to avoid values touching edges
    const padding = (max - min) * 0.1;

    return {
        min: min - padding,
        max: max + padding,
    };
};

/**
 * Create a linear scale function
 */
export const createScale = (
    domain: ChartDomain,
    range: [number, number]
): ChartScale => {
    const [rangeMin, rangeMax] = range;
    const domainSpan = domain.max - domain.min;
    const rangeSpan = rangeMax - rangeMin;

    if (domainSpan === 0) {
        return () => rangeMin;
    }

    return (value: number) => {
        const normalized = (value - domain.min) / domainSpan;
        return rangeMin + normalized * rangeSpan;
    };
};

/**
 * Convert processed trades to price data points
 */
export const tradesToPriceData = (trades: ProcessedTrade[]): PriceDataPoint[] => {
    return trades.map((trade, index) => ({
        x: index,
        y: trade.price,
    }));
};

/**
 * Convert processed trades to volume data points
 */
export const tradesToVolumeData = (trades: ProcessedTrade[]): VolumeDataPoint[] => {
    return trades.map((trade, index) => {
        let color: string = theme.colors.volumeNeutral;

        if (trade.direction === 'up') {
            color = theme.colors.volumeUp;
        } else if (trade.direction === 'down') {
            color = theme.colors.volumeDown;
        }

        return {
            x: index,
            y: trade.volume,
            color,
        };
    });
};

/**
 * Calculate bar width based on chart width and data count
 */
export const calculateBarWidth = (chartWidth: number, dataCount: number, maxBars: number = 100): number => {
    const availableWidth = chartWidth * 0.9; // 90% of width for bars
    const barCount = Math.min(dataCount, maxBars);

    if (barCount === 0) {
        return 0;
    }

    const barWidth = availableWidth / barCount;
    return Math.max(2, Math.min(barWidth, 20)); // Min 2px, max 20px
};

/**
 * Format axis label for price
 */
export const formatPriceLabel = (value: number): string => {
    if (value >= 1000) {
        return `$${(value / 1000).toFixed(1)}k`;
    }
    return `$${value.toFixed(0)}`;
};

/**
 * Format axis label for volume
 */
export const formatVolumeLabel = (value: number): string => {
    if (value >= 1) {
        return value.toFixed(1);
    }
    return value.toFixed(3);
};

/**
 * Generate time labels for X-axis
 */
export const generateTimeLabels = (trades: ProcessedTrade[], count: number = 5): string[] => {
    if (trades.length === 0) {
        return [];
    }

    const step = Math.max(1, Math.floor(trades.length / (count - 1)));
    const labels: string[] = [];

    for (let i = 0; i < trades.length; i += step) {
        labels.push(formatChartTime(trades[i].timestamp));
    }

    // Always include the last trade
    if (trades.length > 0 && labels.length < count) {
        labels.push(formatChartTime(trades[trades.length - 1].timestamp));
    }

    return labels;
};

/**
 * Create SVG path from data points
 */
export const createPathFromPoints = (
    points: PriceDataPoint[],
    xScale: ChartScale,
    yScale: ChartScale
): string => {
    if (points.length === 0) {
        return '';
    }

    const pathCommands: string[] = [];

    points.forEach((point, index) => {
        const x = xScale(point.x);
        const y = yScale(point.y);

        if (index === 0) {
            pathCommands.push(`M ${x} ${y}`);
        } else {
            pathCommands.push(`L ${x} ${y}`);
        }
    });

    return pathCommands.join(' ');
};

/**
 * Clamp value between min and max
 */
export const clamp = (value: number, min: number, max: number): number => {
    return Math.min(Math.max(value, min), max);
};
