/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                slate: {
                    50: '#f8fafc',
                    100: '#f1f5f9',
                    200: '#e2e8f0',
                    800: '#1e293b',
                    900: '#0f172a',
                },
                blue: {
                    50: '#eff6ff',
                    500: '#3b82f6',
                    600: '#2563eb',
                }
            }
        },
    },
    plugins: [],
}
