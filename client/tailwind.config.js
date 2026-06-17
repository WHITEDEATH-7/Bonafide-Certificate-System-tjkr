/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                inter: ['Inter', 'sans-serif'],
                public: ['"Public Sans"', 'sans-serif'],
            },
            colors: {
                primary: {
                    50: '#f0f4f8',
                    100: '#d9e2ec',
                    200: '#bcccdc',
                    300: '#9fb3c8',
                    400: '#829ab1',
                    500: '#0A1D37', // Deep Midnight Blue
                    600: '#08172c',
                    700: '#061222',
                    800: '#040c17',
                    900: '#02060b',
                    DEFAULT: '#0A1D37',
                },
                secondary: {
                    50: '#f8fafc',
                    100: '#f1f5f9',
                    200: '#e2e8f0',
                    300: '#cbd5e1',
                    400: '#94a3b8',
                    500: '#415A77', // Rich Slate Blue
                    600: '#334155',
                    700: '#1e293b',
                    800: '#0f172a',
                    900: '#020617',
                    DEFAULT: '#415A77',
                },
                gold: {
                    50: '#fefdf6',
                    100: '#fdfbe7',
                    200: '#fbf5cf',
                    300: '#f7ebab',
                    400: '#f1db7b',
                    500: '#C5A059', // Subtle Academic Gold
                    600: '#a58444',
                    700: '#7e6231',
                    DEFAULT: '#C5A059',
                },
                registrar: {
                    bg: '#050B14',      // Deep midnight dark background
                    card: '#0A1322',    // Slate blue card surface
                    border: '#1A293E',  // Tech blue border
                    surface: '#0E1A2C', // Hover surface
                },
                bgWarm: '#FAF9F6',      // Soft Warm White
                charcoal: '#1C1C1C',    // Dark Charcoal
                successGreen: '#2E7D32',// Professional Green
                errorRed: '#C53030',    // Muted Red
            },
        },
    },
    plugins: [],
}
