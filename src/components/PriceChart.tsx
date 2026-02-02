/**
 * PriceChart Component
 * Skia-based line chart for price visualization
 */

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Canvas, Path, Line, vec, Skia } from '@shopify/react-native-skia';
import { PriceChartProps } from '../types';
import { theme } from '../constants/theme';
import { calculateDomain, createScale, formatPriceLabel } from '../utils/chartHelpers';

const CHART_PADDING = { top: 20, right: 20, bottom: 30, left: 50 };

export const PriceChart: React.FC<PriceChartProps> = ({
    data,
    height = 250,
    width = Dimensions.get('window').width - 32
}) => {
    const chartWidth = width - CHART_PADDING.left - CHART_PADDING.right;
    const chartHeight = height - CHART_PADDING.top - CHART_PADDING.bottom;

    // Calculate scales
    const { xScale, yScale, yDomain, path } = useMemo(() => {
        if (data.length === 0) {
            return {
                xScale: () => 0,
                yScale: () => 0,
                yDomain: { min: 0, max: 1 },
                path: null,
            };
        }

        const yValues = data.map(d => d.y);
        const yDomain = calculateDomain(yValues);

        const xScale = createScale(
            { min: 0, max: data.length - 1 },
            [0, chartWidth]
        );

        const yScale = createScale(
            yDomain,
            [chartHeight, 0] // Inverted for canvas coordinates
        );

        // Create path
        const skiaPath = Skia.Path.Make();

        data.forEach((point, index) => {
            const x = xScale(point.x);
            const y = yScale(point.y);

            if (index === 0) {
                skiaPath.moveTo(x, y);
            } else {
                skiaPath.lineTo(x, y);
            }
        });

        return { xScale, yScale, yDomain, path: skiaPath };
    }, [data, chartWidth, chartHeight]);

    // Y-axis labels
    const yLabels = useMemo(() => {
        const labels: Array<{ value: number; y: number; label: string }> = [];
        const labelCount = 5;

        for (let i = 0; i < labelCount; i++) {
            const value = yDomain.min + (yDomain.max - yDomain.min) * (i / (labelCount - 1));
            const y = yScale(value);
            labels.push({
                value,
                y,
                label: formatPriceLabel(value),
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

                    {/* Price line */}
                    {path && (
                        <Path
                            path={path}
                            color={theme.colors.chartLine}
                            style="stroke"
                            strokeWidth={2}
                            strokeCap="round"
                            strokeJoin="round"
                            transform={[{ translateY: CHART_PADDING.top }]}
                        />
                    )}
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

export default React.memo(PriceChart);
