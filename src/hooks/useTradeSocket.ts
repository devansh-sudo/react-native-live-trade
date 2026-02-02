/**
 * Custom React hook for managing WebSocket connection and trade data
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import websocketService from '../services/websocketService';
import { ProcessedTrade, ConnectionStatus, FinnhubWebSocketMessage } from '../types';
import { processTrades, maintainSlidingWindow, filterValidTrades } from '../utils/tradeProcessor';
import { DATA_CONFIG } from '../constants/config';

interface UseTradeSocketReturn {
    /** Array of processed trade data */
    trades: ProcessedTrade[];
    /** Current connection status */
    connectionStatus: ConnectionStatus;
    /** Error message if any */
    error: string | null;
    /** Latest trade */
    latestTrade: ProcessedTrade | null;
    /** Manually reconnect */
    reconnect: () => void;
    /** Disconnect */
    disconnect: () => void;
}

/**
 * Hook for managing WebSocket connection and real-time trade data
 * @returns Trade data, connection status, and control functions
 */
export const useTradeSocket = (): UseTradeSocketReturn => {
    const [trades, setTrades] = useState<ProcessedTrade[]>([]);
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
    const [error, setError] = useState<string | null>(null);
    const [latestTrade, setLatestTrade] = useState<ProcessedTrade | null>(null);

    // Use ref to avoid stale closures in callbacks
    const tradesRef = useRef<ProcessedTrade[]>([]);

    // Batching refs for performance optimization
    const pendingTrades = useRef<ProcessedTrade[]>([]);
    const batchTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    // Update ref when trades change
    useEffect(() => {
        tradesRef.current = trades;
    }, [trades]);

    /**
     * Handle incoming trade messages with batching for performance
     */
    const handleTradeMessage = useCallback((message: FinnhubWebSocketMessage) => {
        if (message.type === 'trade' && message.data) {
            // Filter valid trades
            const validTrades = filterValidTrades(message.data);

            if (validTrades.length === 0) {
                return;
            }

            // Process trades
            const processed = processTrades(validTrades, tradesRef.current);

            // Add to pending batch
            pendingTrades.current.push(...processed);

            // Clear existing timeout
            if (batchTimeout.current) {
                clearTimeout(batchTimeout.current);
            }

            // Batch updates every 300ms to reduce render frequency
            batchTimeout.current = setTimeout(() => {
                if (pendingTrades.current.length > 0) {
                    // Capture pending trades before clearing
                    const tradesToAdd = [...pendingTrades.current];

                    // Clear pending trades immediately
                    pendingTrades.current = [];

                    // Update state with sliding window
                    setTrades(prevTrades => {
                        const updated = maintainSlidingWindow(
                            prevTrades,
                            tradesToAdd,
                            DATA_CONFIG.MAX_TRADE_HISTORY
                        );
                        return updated;
                    });

                    // Update latest trade
                    const lastTrade = tradesToAdd[tradesToAdd.length - 1];
                    setLatestTrade(lastTrade);
                }
            }, DATA_CONFIG.UPDATE_THROTTLE_MS);
        }
    }, []);

    /**
     * Handle connection status changes
     */
    const handleStatusChange = useCallback((status: ConnectionStatus, errorMessage?: string) => {
        setConnectionStatus(status);

        if (status === 'error' && errorMessage) {
            setError(errorMessage);
        } else if (status === 'connected') {
            setError(null);
        }
    }, []);

    /**
     * Manually reconnect to WebSocket
     */
    const reconnect = useCallback(() => {
        setError(null);
        websocketService.disconnect();
        setTimeout(() => {
            websocketService.connect();
        }, 100);
    }, []);

    /**
     * Disconnect from WebSocket
     */
    const disconnect = useCallback(() => {
        websocketService.disconnect();
    }, []);

    /**
     * Setup WebSocket connection and listeners
     */
    useEffect(() => {
        // Subscribe to trade messages
        const unsubscribeTrade = websocketService.onTrade(handleTradeMessage);

        // Subscribe to status changes
        const unsubscribeStatus = websocketService.onStatusChange(handleStatusChange);

        // Connect to WebSocket
        websocketService.connect();

        // Cleanup on unmount
        return () => {
            unsubscribeTrade();
            unsubscribeStatus();
            websocketService.disconnect();
        };
    }, [handleTradeMessage, handleStatusChange]);

    return {
        trades,
        connectionStatus,
        error,
        latestTrade,
        reconnect,
        disconnect,
    };
};

export default useTradeSocket;
