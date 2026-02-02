/**
 * VolumeChart Component
 * Skia-based bar chart for volume visualization
 */

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Canvas, Rect, Line, vec } from '@shopify/react-native-skia';
import { VolumeChartProps } from '../types';
import { theme } from '../constants/theme';
import { calculateDomain, createScale, formatVolumeLabel, calculateBarWidth } from '../utils/chartHelpers';

const CHART_PADDING = { top: 20, right: 20, bottom: 30, left: 50 };

export const VolumeChart: React.FC<VolumeChartProps> = ({
    data,
    height = 150,
    width = Dimensions.get('window').width - 32
}) => {
    const chartWidth = width - CHART_PADDING.left - CHART_PADDING.right;
    const chartHeight = height - CHART_PADDING.top - CHART_PADDING.bottom;

    // Calculate scales and bars
    const { yScale, yDomain, bars, barWidth } = useMemo(() => {
        if (data.length === 0) {
            return {
                yScale: () => 0,
                yDomain: { min: 0, max: 1 },
                bars: [],
                barWidth: 0,
            };
        }

        const yValues = data.map(d => d.y);
        const yDomain = {
            min: 0, // Volume always starts at 0
            max: Math.max(...yValues) * 1.1, // Add 10% padding
        };

        const yScale = createScale(
            yDomain,
            [chartHeight, 0] // Inverted for canvas coordinates
        );

        const barWidth = calculateBarWidth(chartWidth, data.length);
        const barSpacing = chartWidth / data.length;

        const bars = data.map((point, index) => {
            const x = index * barSpacing + (barSpacing - barWidth) / 2;
            const barHeight = chartHeight - yScale(point.y);
            const y = yScale(point.y);

            return {
                x,
                y,
                width: barWidth,
                height: barHeight,
                color: point.color,
            };
        });

        return { yScale, yDomain, bars, barWidth };
    }, [data, chartWidth, chartHeight]);

    // Y-axis labels
    const yLabels = useMemo(() => {
        const labels: Array<{ value: number; y: number; label: string }> = [];
        const labelCount = 3;

        for (let i = 0; i < labelCount; i++) {
            const value = yDomain.min + (yDomain.max - yDomain.min) * (i / (labelCount - 1));
            const y = yScale(value);
            labels.push({
                value,
                y,
                label: formatVolumeLabel(value),
            });
        }

        return labels;
    }, [yDomain, yScale]);

    if (data.length === 0) {
        return (
            <View style={[styles.container, { height }]}>
                <Text style={styles.emptyText}>No data available</Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { height }]}>
            {/* Y-axis labels */}
            <View style={styles.yAxisLabels}>
                {yLabels.map((label, index) => (
                    <View
                        key={index}
                        style={[
                            styles.yLabel,
                            { top: CHART_PADDING.top + label.y - 8 },
                        ]}
                    >
                        <Text style={styles.labelText}>{label.label}</Text>
                    </View>
                ))}
            </View>

            {/* Chart canvas */}
            <View style={[styles.chartArea, { marginLeft: CHART_PADDING.left }]}>
                <Canvas style={{ width: chartWidth, height }}>
                    {/* Grid lines */}
                    {yLabels.map((label, index) => (
                        <Line
                            key={`grid-${index}`}
                            p1={vec(0, CHART_PADDING.top + label.y)}
                            p2={vec(chartWidth, CHART_PADDING.top + label.y)}
                            color={theme.colors.chartGrid}
                            style="stroke"
                            strokeWidth={1}
                        />
                    ))}

                    {/* Volume bars */}
                    {bars.map((bar, index) => (
                        <Rect
                            key={`bar-${index}`}
                            x={bar.x}
                            y={CHART_PADDING.top + bar.y}
                            width={bar.width}
                            height={bar.height}
                            color={bar.color}
                        />
                    ))}
                </Canvas>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'relative',
        backgroundColor: theme.colors.backgroundTertiary,
        borderRadius: theme.borderRadius.md,
        overflow: 'hidden',
    },
    yAxisLabels: {
        position: 'absolute',
        left: 0,
        top: 0,
        width: CHART_PADDING.left,
        height: '100%',
    },
    yLabel: {
        position: 'absolute',
        right: 8,
        height: 16,
        justifyContent: 'center',
    },
    labelText: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.colors.textTertiary,
        fontWeight: theme.typography.fontWeight.medium as any,
    },
    chartArea: {
        flex: 1,
    },
    emptyText: {
        flex: 1,
        textAlign: 'center',
        textAlignVertical: 'center',
        color: theme.colors.textSecondary,
        fontSize: theme.typography.fontSize.base,
    },
});

export default React.memo(VolumeChart);
