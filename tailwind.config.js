/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./components/**/*.{js,ts,jsx,tsx}",
        "./pages/**/*.{js,ts,jsx,tsx}",
        "./utils/**/*.{js,ts,jsx,tsx}",
        "./context/**/*.{js,ts,jsx,tsx}",
        "./hooks/**/*.{js,ts,jsx,tsx}",
        "./*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                ink: '#0F1720',
                bg: '#F7F9F6',
                panel: '#FFFFFF',
                accent: '#7FB4B9',
                gold: '#D4AF37',
                muted: '#9AA0A6',
                success: '#2F855A',
                danger: '#E53E3E',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                serif: ['Playfair Display', 'serif'],
            },
            container: {
                center: true,
                padding: '1rem',
            }
        }
    },
    plugins: [],
}
