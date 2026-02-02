/**
 * ConnectionStatus Component
 * Displays real-time WebSocket connection status with visual indicator
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { ConnectionStatus as ConnectionStatusType } from '../types';
import { theme } from '../constants/theme';

interface ConnectionStatusProps {
    status: ConnectionStatusType;
    errorMessage?: string;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ status, errorMessage }) => {
    const pulseAnim = useRef(new Animated.Value(1)).current;

    // Pulse animation for connecting state
    useEffect(() => {
        if (status === 'connecting') {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.5,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        } else {
            pulseAnim.setValue(1);
        }
    }, [status, pulseAnim]);

    const getStatusColor = (): string => {
        switch (status) {
            case 'connected':
                return theme.colors.success;
            case 'connecting':
                return theme.colors.warning;
            case 'disconnected':
            case 'error':
                return theme.colors.error;
            default:
                return theme.colors.textMuted;
        }
    };

    const getStatusText = (): string => {
        switch (status) {
            case 'connected':
                return 'Connected';
            case 'connecting':
                return 'Connecting...';
            case 'disconnected':
                return 'Disconnected';
            case 'error':
                return errorMessage || 'Connection Error';
            default:
                return 'Unknown';
        }
    };

    return (
        <View style={styles.container}>
            <Animated.View
                style={[
                    styles.indicator,
                    {
                        backgroundColor: getStatusColor(),
                        transform: [{ scale: status === 'connecting' ? pulseAnim : 1 }],
                    },
                ]}
            />
            <Text style={[styles.text, { color: getStatusColor() }]}>
                {getStatusText()}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.sm,
    },
    indicator: {
        width: 12,
        height: 12,
        borderRadius: theme.borderRadius.full,
        ...theme.shadows.glow,
    },
    text: {
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.medium as any,
        letterSpacing: 0.5,
    },
});

export default ConnectionStatus;
