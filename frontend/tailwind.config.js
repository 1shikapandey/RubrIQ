/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Plus Jakarta Sans"', 'sans-serif'],
            },
            colors: {
                brand: {
                    50: '#ffffff', // White
                    100: '#f5f5f5', // Very light grey
                    200: '#e5e5e5',
                    300: '#d4d4d4',
                    400: '#a3a3a3',
                    500: '#737373', // Neutral Grey
                    600: '#525252',
                    700: '#404040',
                    800: '#262626', // Dark Grey
                    900: '#171717', // Almost Black
                    950: '#0a0a0a', // Black
                }
            }
        },
    },
    plugins: [],
}
