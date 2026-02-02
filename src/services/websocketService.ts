/**
 * WebSocket service for connecting to Finnhub and streaming real-time trade data
 * Implements singleton pattern with auto-reconnection and error handling
 */

import { FinnhubWebSocketMessage, ConnectionStatus } from '../types';
import { WEBSOCKET_CONFIG, ERROR_MESSAGES, SUCCESS_MESSAGES, DEV_CONFIG } from '../constants/config';

type TradeCallback = (message: FinnhubWebSocketMessage) => void;
type StatusCallback = (status: ConnectionStatus, error?: string) => void;

class WebSocketService {
    private static instance: WebSocketService;
    private ws: WebSocket | null = null;
    private reconnectAttempts = 0;
    private reconnectTimeoutId: ReturnType<typeof setTimeout> | null = null;
    private pingIntervalId: ReturnType<typeof setInterval> | null = null;
    private connectionStatus: ConnectionStatus = 'disconnected';
    private isManualDisconnect = false;

    // Callbacks
    private tradeCallbacks: Set<TradeCallback> = new Set();
    private statusCallbacks: Set<StatusCallback> = new Set();

    private constructor() {
        // Private constructor for singleton
    }

    /**
     * Get singleton instance
     */
    public static getInstance(): WebSocketService {
        if (!WebSocketService.instance) {
            WebSocketService.instance = new WebSocketService();
        }
        return WebSocketService.instance;
    }

    /**
     * Connect to Finnhub WebSocket
     */
    public connect(): void {
        if (this.ws?.readyState === WebSocket.OPEN) {
            this.log('Already connected');
            return;
        }

        if (!WEBSOCKET_CONFIG.API_KEY || WEBSOCKET_CONFIG.API_KEY.trim() === '') {
            this.log('API Key check failed:', {
                apiKeyExists: !!WEBSOCKET_CONFIG.API_KEY,
                apiKeyLength: WEBSOCKET_CONFIG.API_KEY?.length || 0,
            });
            this.handleError(ERROR_MESSAGES.INVALID_API_KEY);
            return;
        }

        this.isManualDisconnect = false;
        this.updateStatus('connecting');

        try {
            const url = `${WEBSOCKET_CONFIG.URL}?token=${WEBSOCKET_CONFIG.API_KEY}`;
            this.ws = new WebSocket(url);

            this.ws.onopen = this.handleOpen.bind(this);
            this.ws.onmessage = this.handleMessage.bind(this);
            this.ws.onerror = this.handleWebSocketError.bind(this);
            this.ws.onclose = this.handleClose.bind(this);

            // Set connection timeout
            setTimeout(() => {
                if (this.connectionStatus === 'connecting') {
                    this.log('Connection timeout');
                    this.ws?.close();
                    this.handleError(ERROR_MESSAGES.WEBSOCKET_CONNECTION_FAILED);
                }
            }, WEBSOCKET_CONFIG.CONNECTION_TIMEOUT);

        } catch (error) {
            this.handleError(ERROR_MESSAGES.WEBSOCKET_CONNECTION_FAILED, error);
        }
    }

    /**
     * Disconnect from WebSocket
     */
    public disconnect(): void {
        this.isManualDisconnect = true;
        this.cleanup();
        this.updateStatus('disconnected');
    }

    /**
     * Subscribe to trade data updates
     */
    public onTrade(callback: TradeCallback): () => void {
        this.tradeCallbacks.add(callback);

        // Return unsubscribe function
        return () => {
            this.tradeCallbacks.delete(callback);
        };
    }

    /**
     * Subscribe to connection status updates
     */
    public onStatusChange(callback: StatusCallback): () => void {
        this.statusCallbacks.add(callback);

        // Immediately call with current status
        callback(this.connectionStatus);

        // Return unsubscribe function
        return () => {
            this.statusCallbacks.delete(callback);
        };
    }

    /**
     * Get current connection status
     */
    public getStatus(): ConnectionStatus {
        return this.connectionStatus;
    }

    /**
     * Handle WebSocket open event
     */
    private handleOpen(): void {
        this.log(SUCCESS_MESSAGES.WEBSOCKET_CONNECTED);
        this.updateStatus('connected');
        this.reconnectAttempts = 0;

        // Subscribe to BTC/USDT
        this.subscribe();

        // Start ping interval to keep connection alive
        this.startPingInterval();
    }

    /**
     * Handle incoming WebSocket messages
     */
    private handleMessage(event: any): void {
        try {
            const message: FinnhubWebSocketMessage = JSON.parse(event.data);

            // Handle different message types
            if (message.type === 'trade' && message.data) {
                this.notifyTradeCallbacks(message);
            } else if (message.type === 'ping') {
                // Respond to ping
                this.ws?.send(JSON.stringify({ type: 'pong' }));
            } else if (message.type === 'error') {
                this.handleError(message.msg || ERROR_MESSAGES.WEBSOCKET_ERROR);
            }

        } catch (error) {
            this.log(ERROR_MESSAGES.MALFORMED_DATA, error);
            // Don't disconnect on malformed data, just log and continue
        }
    }

    /**
     * Handle WebSocket error event
     */
    private handleWebSocketError(event: Event): void {
        this.log('WebSocket error', event);
        this.handleError(ERROR_MESSAGES.WEBSOCKET_ERROR);
    }

    /**
     * Handle WebSocket close event
     */
    private handleClose(event: any): void {
        this.log(`WebSocket closed: ${event.code} - ${event.reason}`);
        this.cleanup();

        if (!this.isManualDisconnect) {
            this.updateStatus('disconnected');
            this.attemptReconnect();
        }
    }

    /**
     * Subscribe to BINANCE:BTCUSDT
     */
    private subscribe(): void {
        if (this.ws?.readyState === WebSocket.OPEN) {
            const subscribeMessage = {
                type: 'subscribe',
                symbol: WEBSOCKET_CONFIG.SYMBOL,
            };

            this.ws.send(JSON.stringify(subscribeMessage));
            this.log(`Subscribed to ${WEBSOCKET_CONFIG.SYMBOL}`);
        }
    }

    /**
     * Attempt to reconnect with exponential backoff
     */
    private attemptReconnect(): void {
        if (this.isManualDisconnect) {
            return;
        }

        if (this.reconnectAttempts >= WEBSOCKET_CONFIG.MAX_RECONNECT_ATTEMPTS) {
            this.handleError(ERROR_MESSAGES.MAX_RECONNECT_ATTEMPTS);
            return;
        }

        // Calculate delay with exponential backoff
        const delay = Math.min(
            WEBSOCKET_CONFIG.INITIAL_RECONNECT_DELAY *
            Math.pow(WEBSOCKET_CONFIG.RECONNECT_BACKOFF_MULTIPLIER, this.reconnectAttempts),
            WEBSOCKET_CONFIG.MAX_RECONNECT_DELAY
        );

        this.reconnectAttempts++;
        this.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${WEBSOCKET_CONFIG.MAX_RECONNECT_ATTEMPTS})`);

        this.reconnectTimeoutId = setTimeout(() => {
            this.connect();
        }, delay);
    }

    /**
     * Start ping interval to keep connection alive
     */
    private startPingInterval(): void {
        this.stopPingInterval();

        this.pingIntervalId = setInterval(() => {
            if (this.ws?.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify({ type: 'ping' }));
            }
        }, WEBSOCKET_CONFIG.PING_INTERVAL);
    }

    /**
     * Stop ping interval
     */
    private stopPingInterval(): void {
        if (this.pingIntervalId) {
            clearInterval(this.pingIntervalId);
            this.pingIntervalId = null;
        }
    }

    /**
     * Cleanup resources
     */
    private cleanup(): void {
        this.stopPingInterval();

        if (this.reconnectTimeoutId) {
            clearTimeout(this.reconnectTimeoutId);
            this.reconnectTimeoutId = null;
        }

        if (this.ws) {
            this.ws.onopen = null;
            this.ws.onmessage = null;
            this.ws.onerror = null;
            this.ws.onclose = null;

            if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
                this.ws.close();
            }

            this.ws = null;
        }
    }

    /**
     * Update connection status and notify callbacks
     */
    private updateStatus(status: ConnectionStatus, error?: string): void {
        this.connectionStatus = status;
        this.notifyStatusCallbacks(status, error);
    }

    /**
     * Handle errors
     */
    private handleError(message: string, error?: any): void {
        this.log(`Error: ${message}`, error);
        this.updateStatus('error', message);
    }

    /**
     * Notify trade callbacks
     */
    private notifyTradeCallbacks(message: FinnhubWebSocketMessage): void {
        this.tradeCallbacks.forEach(callback => {
            try {
                callback(message);
            } catch (error) {
                this.log('Error in trade callback', error);
            }
        });
    }

    /**
     * Notify status callbacks
     */
    private notifyStatusCallbacks(status: ConnectionStatus, error?: string): void {
        this.statusCallbacks.forEach(callback => {
            try {
                callback(status, error);
            } catch (error) {
                this.log('Error in status callback', error);
            }
        });
    }

    /**
     * Log messages (only in development)
     */
    private log(message: string, data?: any): void {
        if (DEV_CONFIG.ENABLE_LOGGING) {
            if (data) {
                console.log(`[WebSocketService] ${message}`, data);
            } else {
                console.log(`[WebSocketService] ${message}`);
            }
        }
    }
}

// Export singleton instance
export default WebSocketService.getInstance();
