// tailwind.config.ts
import type { Config } from "tailwindcss"
import plugin from "tailwindcss/plugin"
import animate from "tailwindcss-animate"

const config: Config = {
  darkMode: ["class"],

  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    // The shadcn kit is not used by any page and would double the stylesheet.
    // Drop this line when something from components/ui is imported again.
    "!./src/components/ui/**"
  ],

  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "1280px"
      }
    },

    extend: {
      screens: {
        // The header may stay in sight: it does not take half of the screen.
        pinned: { raw: "(min-width: 768px) and (min-height: 481px)" },
        // A phone turned on its side: wide enough, but very low.
        sideways: { raw: "(min-width: 540px) and (max-height: 480px)" }
      },

      fontFamily: {
        display: ["El Messiri", "El Messiri Fallback", "Georgia", "serif"],
        body: ["Golos Text", "Golos Fallback", "system-ui", "sans-serif"]
      },

      // Next to "sm" and "base"; 15 and 17 px on a phone.
      fontSize: {
        note: "0.9375rem",
        lead: "1.0625rem"
      },

      // Taken from the salon itself: plaster, rose walls, warm neon.
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",

        primary: {
          DEFAULT: "hsl(var(--primary))",
          hover: "hsl(var(--primary-hover))",
          foreground: "hsl(var(--primary-foreground))"
        },

        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))"
        },

        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))"
        },

        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))"
        },

        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))"
        },

        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))"
        },

        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))"
        },

        plaster: "hsl(var(--plaster))",
        glow: "hsl(var(--glow))"
      },

      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)"
      },

      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" }
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" }
        }
      },

      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out"
      }
    }
  },

  plugins: [
    animate,
    plugin(({ addVariant }) => {
      // The card itself is wide, whatever the screen; needs .card-slot around it.
      addVariant("wide", "@container (min-width: 34rem)")
    })
  ]
}

export default config
