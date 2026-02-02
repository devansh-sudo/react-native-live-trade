/**
 * HeaderStats Component
 * Displays real-time BTC/USDT price, change, and last update time
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { theme } from '../constants/theme';
import { ConnectionStatus } from './ConnectionStatus';
import { ConnectionStatus as ConnectionStatusType } from '../types';

interface HeaderStatsProps {
    price: number;
    priceChange: number;
    priceChangePercent: number;
    lastUpdate: string;
    connectionStatus: ConnectionStatusType;
    errorMessage?: string;
}

export const HeaderStats: React.FC<HeaderStatsProps> = ({
    price,
    priceChange,
    priceChangePercent,
    lastUpdate,
    connectionStatus,
    errorMessage,
}) => {
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const prevPrice = useRef(price);

    // Pulse animation when price changes
    useEffect(() => {
        if (price !== prevPrice.current && price > 0) {
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();

            prevPrice.current = price;
        }
    }, [price, pulseAnim]);

    const isPositive = priceChange >= 0;
    const priceColor = isPositive ? theme.colors.success : theme.colors.error;
    const arrow = isPositive ? '▲' : '▼';

    const formatPrice = (value: number): string => {
        return value.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    const formatChange = (value: number): string => {
        const sign = value >= 0 ? '+' : '';
        return `${sign}${value.toFixed(2)}`;
    };

    const formatPercent = (value: number): string => {
        const sign = value >= 0 ? '+' : '';
        return `${sign}${value.toFixed(2)}%`;
    };

    return (
        <View style={styles.container}>
            <View style={styles.gradient}>
                <View style={styles.content}>
                    {/* Top Row: Connection Status */}
                    <View style={styles.topRow}>
                        <Text style={styles.symbol}>BTC/USDT</Text>
                        <ConnectionStatus status={connectionStatus} errorMessage={errorMessage} />
                    </View>

                    {/* Price Display */}
                    <Animated.View style={[styles.priceContainer, { transform: [{ scale: pulseAnim }] }]}>
                        <Text style={[styles.price, { color: price > 0 ? priceColor : theme.colors.text }]}>
                            ${formatPrice(price)}
                        </Text>
                    </Animated.View>

                    {/* Change Display */}
                    <View style={styles.changeContainer}>
                        <View style={[styles.changeBadge, { backgroundColor: `${priceColor}20` }]}>
                            <Text style={[styles.changeText, { color: priceColor }]}>
                                {arrow} {formatChange(priceChange)}
                            </Text>
                            <Text style={[styles.changePercent, { color: priceColor }]}>
                                ({formatPercent(priceChangePercent)})
                            </Text>
                        </View>
                    </View>

                    {/* Last Update */}
                    <Text style={styles.lastUpdate}>
                        Last update: {lastUpdate}
                    </Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        height: 160,
        overflow: 'hidden',
    },
    gradient: {
        flex: 1,
        backgroundColor: theme.colors.backgroundSecondary,
    },
    content: {
        flex: 1,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.md,
        justifyContent: 'space-between',
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    symbol: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.bold as any,
        color: theme.colors.text,
        letterSpacing: 1,
    },
    priceContainer: {
        alignItems: 'center',
        marginVertical: theme.spacing.sm,
    },
    price: {
        fontSize: theme.typography.fontSize['6xl'],
        fontWeight: theme.typography.fontWeight.bold as any,
        letterSpacing: -1,
    },
    changeContainer: {
        alignItems: 'center',
    },
    changeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.xs,
        borderRadius: theme.borderRadius.lg,
        gap: theme.spacing.xs,
    },
    changeText: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.semibold as any,
    },
    changePercent: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.medium as any,
    },
    lastUpdate: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginTop: theme.spacing.xs,
    },
});

export default HeaderStats;
