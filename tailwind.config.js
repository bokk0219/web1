/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}", "./ddik/index.html", "./ddik/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // DESIGN.md 토큰
        paper: "#f2cc4b", // 바탕 노랑
        card: "#ffffff",
        red: "#a8232b", // 화면 윗부분 띠, 일요일·공휴일
        navy: "#17254f", // 버튼, 고른 것
        sat: "#1f3f7a", // 토요일
        ink: "#1c1b1a",
        mute: "#5f5129",
        line: "#eadfb8",
        soft: "#fbeebb", // 흰 카드 안의 옅은 칸
        // 띡! 쇼핑 (ddik/)
        "dk-bg": "#f5f6f4",
        "dk-ink": "#15181a",
        "dk-mute": "#737a80",
        "dk-line": "#e1e4e6",
        "dk-soft": "#eef0f1",
        "dk-accent": "#0a8f6a",
      },
      fontFamily: {
        emoji: ['"Noto Emoji"', "sans-serif"],
        sans: [
          '"Gowun Dodum"',
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        soft: "none",
      },
      keyframes: {
        "word-in": {
          from: { opacity: "0", transform: "translateY(40%)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        drop: {
          "0%": { opacity: "0", transform: "translate(var(--dx), -42vh) rotate(var(--rot))" },
          "20%": { opacity: "1" },
          "80%": { opacity: "1", transform: "translate(0, 2px) rotate(calc(var(--rot) * -0.15))" },
          "100%": { opacity: "1", transform: "translate(0, 0) rotate(0deg)" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "page-flip": {
          "0%, 100%": { transform: "rotateX(0deg)" },
          "50%": { transform: "rotateX(-70deg)" },
        },
      },
      animation: {
        "word-in": "word-in 0.5s ease-out",
        "page-flip": "page-flip 0.6s ease-in-out",
        drop: "drop 1.6s cubic-bezier(0.22, 0.8, 0.3, 1) both",
        "fade-up": "fade-up 0.6s ease-out both",
      },
    },
  },
  plugins: [],
};
