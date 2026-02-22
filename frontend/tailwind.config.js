/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "#090514", // Deeper dark
                surface: "#150E2A", // Dark violet surface
                primary: "#A855F7", // Purple-500
                secondary: "#EC4899", // Pink-500
                accent: "#06B6D4", // Cyan-400
                success: "#10B981",
                warning: "#F59E0B",
                danger: "#EF4444",
                glass: "rgba(255, 255, 255, 0.03)",
                "glass-border": "rgba(255, 255, 255, 0.08)",
            },
            fontFamily: {
                sans: ['Outfit', 'Inter', 'sans-serif'], // Added dynamic modern font
            },
            animation: {
                'scan': 'scan 3s linear infinite',
                'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'float': 'float 6s ease-in-out infinite',
                'gradient-x': 'gradient-x 15s ease infinite',
                'glow': 'glow 2s ease-in-out infinite alternate',
            },
            keyframes: {
                scan: {
                    '0%': { top: '0%' },
                    '100%': { top: '100%' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                'gradient-x': {
                    '0%, 100%': {
                        'background-size': '200% 200%',
                        'background-position': 'left center'
                    },
                    '50%': {
                        'background-size': '200% 200%',
                        'background-position': 'right center'
                    }
                },
                glow: {
                    '0%': { 'box-shadow': '0 0 10px rgba(168, 85, 247, 0.2), 0 0 20px rgba(168, 85, 247, 0.1)' },
                    '100%': { 'box-shadow': '0 0 20px rgba(168, 85, 247, 0.6), 0 0 30px rgba(168, 85, 247, 0.4)' },
                }
            }
        },
    },
    plugins: [],
}
