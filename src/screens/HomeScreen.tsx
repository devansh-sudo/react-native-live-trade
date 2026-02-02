/**
 * HomeScreen - Main Dashboard
 * Displays real-time trade data with charts and statistics
 */

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTradeSocket } from '../hooks/useTradeSocket';
import { HeaderStats } from '../components/HeaderStats';
import { PriceChart } from '../components/PriceChart';
import { VolumeChart } from '../components/VolumeChart';
import { theme } from '../constants/theme';
import { CHART_CONFIG } from '../constants/config';
import { calculateTradeStats } from '../utils/tradeProcessor';
import { tradesToPriceData, tradesToVolumeData } from '../utils/chartHelpers';

export const HomeScreen: React.FC = () => {
    const { trades, connectionStatus, error, latestTrade } = useTradeSocket();

    // Calculate trade statistics
    const stats = useMemo(() => {
        return calculateTradeStats(trades);
    }, [trades]);

    // Convert trades to chart data (limit to last 100 points for performance)
    const priceData = useMemo(() => {
        const recentTrades = trades.slice(-CHART_CONFIG.MAX_DATA_POINTS);
        return tradesToPriceData(recentTrades);
    }, [trades]);

    const volumeData = useMemo(() => {
        const recentTrades = trades.slice(-CHART_CONFIG.MAX_DATA_POINTS);
        return tradesToVolumeData(recentTrades);
    }, [trades]);

    // Get display values
    const currentPrice = stats?.currentPrice || 0;
    const priceChange = stats?.priceChange || 0;
    const priceChangePercent = stats?.priceChangePercent || 0;
    const lastUpdate = latestTrade?.formattedTime || '--:--:--';

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="light-content" backgroundColor={theme.colors.background} />

            {/* Header with Stats */}
            <HeaderStats
                price={currentPrice}
                priceChange={priceChange}
                priceChangePercent={priceChangePercent}
                lastUpdate={lastUpdate}
                connectionStatus={connectionStatus}
                errorMessage={error || undefined}
            />

            {/* Main Content */}
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Price Chart */}
                <View style={styles.chartContainer}>
                    <Text style={styles.chartTitle}>Price Chart</Text>
                    <PriceChart data={priceData} />
                </View>

                {/* Volume Chart */}
                <View style={styles.chartContainer}>
                    <Text style={styles.chartTitle}>Volume Chart</Text>
                    <VolumeChart data={volumeData} />
                </View>

                {/* Trade Statistics */}
                {stats && (
                    <View style={styles.statsContainer}>
                        <Text style={styles.statsTitle}>Statistics</Text>
                        <View style={styles.statsGrid}>
                            <View style={styles.statItem}>
                                <Text style={styles.statLabel}>High</Text>
                                <Text style={styles.statValue}>${stats.highPrice.toFixed(2)}</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statLabel}>Low</Text>
                                <Text style={styles.statValue}>${stats.lowPrice.toFixed(2)}</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statLabel}>Trades</Text>
                                <Text style={styles.statValue}>{stats.tradeCount}</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={styles.statLabel}>Volume</Text>
                                <Text style={styles.statValue}>{stats.totalVolume.toFixed(4)}</Text>
                            </View>
                        </View>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: theme.spacing.lg,
        gap: theme.spacing.lg,
    },
    chartContainer: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.lg,
        ...theme.shadows.md,
    },
    chartTitle: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.bold as any,
        color: theme.colors.text,
        marginBottom: theme.spacing.md,
    },
    chartPlaceholder: {
        height: 250,
        backgroundColor: theme.colors.backgroundTertiary,
        borderRadius: theme.borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.colors.border,
        borderStyle: 'dashed',
    },
    placeholderText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.xs,
    },
    placeholderSubtext: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.textTertiary,
    },
    statsContainer: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.lg,
        ...theme.shadows.md,
        marginBottom: theme.spacing['3xl'],
    },
    statsTitle: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.bold as any,
        color: theme.colors.text,
        marginBottom: theme.spacing.md,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: theme.spacing.md,
    },
    statItem: {
        flex: 1,
        minWidth: '45%',
        backgroundColor: theme.colors.backgroundTertiary,
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        borderLeftWidth: 3,
        borderLeftColor: theme.colors.primary,
    },
    statLabel: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.xs,
    },
    statValue: {
        fontSize: theme.typography.fontSize.xl,
        fontWeight: theme.typography.fontWeight.bold as any,
        color: theme.colors.text,
    },
});

export default HomeScreen;
