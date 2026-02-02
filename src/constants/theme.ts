/**
 * Dark theme configuration for the Live Trade Chart application
 * Designed for a premium fintech/trading dashboard experience
 */

export const theme = {
    /**
     * Color palette
     */
    colors: {
        // Primary colors
        primary: '#00D9FF', // Bright cyan for accents
        primaryDark: '#00A8CC',
        primaryLight: '#33E0FF',

        // Secondary colors
        secondary: '#7B61FF', // Purple for highlights
        secondaryDark: '#5B41FF',
        secondaryLight: '#9B81FF',

        // Background colors
        background: '#0A0E27', // Deep dark blue
        backgroundSecondary: '#141B3D',
        backgroundTertiary: '#1E2749',

        // Surface colors (for cards, panels)
        surface: '#1A2238',
        surfaceLight: '#252F4A',
        surfaceDark: '#0F1629',

        // Text colors
        text: '#FFFFFF',
        textSecondary: '#B8C5D6',
        textTertiary: '#7A8BA3',
        textMuted: '#4A5568',

        // Status colors
        success: '#00E676', // Green for price increases
        successDark: '#00C853',
        error: '#FF3D71', // Red for price decreases
        errorDark: '#FF1744',
        warning: '#FFB800',
        info: '#00D9FF',

        // Chart colors
        chartLine: '#00D9FF',
        chartGrid: 'rgba(255, 255, 255, 0.05)',
        chartAxis: 'rgba(255, 255, 255, 0.1)',

        // Volume bar colors
        volumeUp: '#00E676',
        volumeDown: '#FF3D71',
        volumeNeutral: '#7A8BA3',

        // Border colors
        border: 'rgba(255, 255, 255, 0.08)',
        borderLight: 'rgba(255, 255, 255, 0.12)',
        borderDark: 'rgba(255, 255, 255, 0.04)',

        // Overlay colors
        overlay: 'rgba(10, 14, 39, 0.8)',
        overlayLight: 'rgba(10, 14, 39, 0.6)',

        // Gradient colors
        gradientStart: '#00D9FF',
        gradientEnd: '#7B61FF',
    },

    /**
     * Typography system
     */
    typography: {
        // Font families
        fontFamily: {
            regular: 'System',
            medium: 'System',
            bold: 'System',
            mono: 'Courier',
        },

        // Font sizes
        fontSize: {
            xs: 10,
            sm: 12,
            base: 14,
            lg: 16,
            xl: 18,
            '2xl': 20,
            '3xl': 24,
            '4xl': 28,
            '5xl': 32,
            '6xl': 40,
            '7xl': 48,
        },

        // Font weights
        fontWeight: {
            light: '300',
            regular: '400',
            medium: '500',
            semibold: '600',
            bold: '700',
            extrabold: '800',
        },

        // Line heights
        lineHeight: {
            tight: 1.2,
            normal: 1.5,
            relaxed: 1.75,
            loose: 2,
        },
    },

    /**
     * Spacing system (based on 4px grid)
     */
    spacing: {
        xs: 4,
        sm: 8,
        md: 12,
        lg: 16,
        xl: 20,
        '2xl': 24,
        '3xl': 32,
        '4xl': 40,
        '5xl': 48,
        '6xl': 64,
    },

    /**
     * Border radius values
     */
    borderRadius: {
        none: 0,
        sm: 4,
        md: 8,
        lg: 12,
        xl: 16,
        '2xl': 20,
        full: 9999,
    },

    /**
     * Shadow definitions
     */
    shadows: {
        none: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0,
            shadowRadius: 0,
            elevation: 0,
        },
        sm: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.18,
            shadowRadius: 1.0,
            elevation: 1,
        },
        md: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.23,
            shadowRadius: 2.62,
            elevation: 4,
        },
        lg: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 4.65,
            elevation: 8,
        },
        xl: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.37,
            shadowRadius: 7.49,
            elevation: 12,
        },
        glow: {
            shadowColor: '#00D9FF',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.5,
            shadowRadius: 10,
            elevation: 5,
        },
    },

    /**
     * Animation durations (in milliseconds)
     */
    animation: {
        fast: 150,
        normal: 300,
        slow: 500,
    },

    /**
     * Z-index layers
     */
    zIndex: {
        base: 0,
        dropdown: 1000,
        sticky: 1100,
        fixed: 1200,
        overlay: 1300,
        modal: 1400,
        popover: 1500,
        tooltip: 1600,
    },
} as const;

export type Theme = typeof theme;

// Export individual theme sections for convenience
export const { colors, typography, spacing, borderRadius, shadows, animation, zIndex } = theme;

export default theme;
