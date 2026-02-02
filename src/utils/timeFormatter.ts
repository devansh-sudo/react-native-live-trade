/**
 * Time formatting utilities for the Live Trade Chart application
 */

/**
 * Formats a Unix timestamp (milliseconds) to HH:mm:ss format
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted time string (e.g., "14:30:45")
 */
export const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
};

/**
 * Formats a Unix timestamp for chart labels (HH:mm)
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted time string (e.g., "14:30")
 */
export const formatChartTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
};

/**
 * Formats a Unix timestamp to full datetime string
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted datetime string (e.g., "Feb 02, 2026 14:30:45")
 */
export const formatDateTime = (timestamp: number): string => {
    const date = new Date(timestamp);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();

    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${month} ${day}, ${year} ${hours}:${minutes}:${seconds}`;
};

/**
 * Formats a Unix timestamp to date only
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted date string (e.g., "Feb 02, 2026")
 */
export const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();

    return `${month} ${day}, ${year}`;
};

/**
 * Gets relative time string (e.g., "2 seconds ago", "1 minute ago")
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Relative time string
 */
export const getRelativeTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) {
        return `${seconds} second${seconds !== 1 ? 's' : ''} ago`;
    } else if (minutes < 60) {
        return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    } else if (hours < 24) {
        return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    } else {
        return `${days} day${days !== 1 ? 's' : ''} ago`;
    }
};

/**
 * Validates if a timestamp is valid
 * @param timestamp - Unix timestamp in milliseconds
 * @returns True if valid, false otherwise
 */
export const isValidTimestamp = (timestamp: number): boolean => {
    if (typeof timestamp !== 'number' || isNaN(timestamp)) {
        return false;
    }

    // Check if timestamp is in reasonable range (year 2000 to 2100)
    const minTimestamp = new Date('2000-01-01').getTime();
    const maxTimestamp = new Date('2100-01-01').getTime();

    return timestamp >= minTimestamp && timestamp <= maxTimestamp;
};

/**
 * Formats milliseconds to a duration string
 * @param ms - Duration in milliseconds
 * @returns Formatted duration (e.g., "1h 30m 45s")
 */
export const formatDuration = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    const h = hours;
    const m = minutes % 60;
    const s = seconds % 60;

    const parts: string[] = [];
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    if (s > 0 || parts.length === 0) parts.push(`${s}s`);

    return parts.join(' ');
};
