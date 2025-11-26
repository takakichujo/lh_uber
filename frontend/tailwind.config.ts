import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#06c167',
          dark: '#05a857',
          light: '#39d98a',
        },
        secondary: {
          DEFAULT: '#000000',
          light: '#333333',
        },
      },
    },
  },
  plugins: [],
}
export default config

