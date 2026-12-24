import type { Config } from "tailwindcss";

const svgToDataUri = require("mini-svg-data-uri");
const {
  default: flattenColorPalette,
} = require("tailwindcss/lib/util/flattenColorPalette");

export default {
    darkMode: ["class"],
    content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
  			'scroll-right': {
  				'0%': {
  					transform: 'translateX(0)'
  				},
  				'100%': {
  					transform: 'translateX(-33.333%)'
  				}
  			},
  			'scroll-left': {
  				'0%': {
  					transform: 'translateX(-33.333%)'
  				},
  				'100%': {
  					transform: 'translateX(0)'
  				}
  			},
  			'scroll-right-fast': {
  				'0%': {
  					transform: 'translateX(0)'
  				},
  				'100%': {
  					transform: 'translateX(-25%)'
  				}
  			},
  			'scroll-left-fast': {
  				'0%': {
  					transform: 'translateX(-25%)'
  				},
  				'100%': {
  					transform: 'translateX(0)'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'scroll-right': 'scroll-right 25s linear infinite',
  			'scroll-left': 'scroll-left 25s linear infinite',
  			'scroll-right-fast': 'scroll-right-fast 15s linear infinite',
  			'scroll-left-fast': 'scroll-left-fast 15s linear infinite'
  		},
  		screens: {
  			xs: '360px',
  			xss: '450px'
  		},
  		container: {
  			center: true,
  			padding: '1rem'
  		},
  		fontFamily: {
        sans: ["var(--font-satoshi)", "sans-serif"],
        heading: ["var(--font-clash-display)", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
  			// Legacy aliases — existing font-montserrat/font-poppins classes
  			// now resolve to the new pairing
  			montserrat: ["var(--font-clash-display)", "sans-serif"],
  			poppins: ["var(--font-satoshi)", "sans-serif"]
  		},
  		colors: {
  			accent: withAlpha('--accent'),
  			'accent-hover': withAlpha('--accent-hover'),
  			'accent-foreground': withAlpha('--accent-foreground'),
  			'accent-text': withAlpha('--accent-text'),
  			'accent-soft': withAlpha('--accent-soft'),
  			otto: {
  				hi: withAlpha('--otto-hi'),
  				body: withAlpha('--otto-body'),
  				shade: withAlpha('--otto-body-shade'),
  				deep: withAlpha('--otto-deep'),
  				visor: withAlpha('--otto-visor'),
  				eye: withAlpha('--otto-eye'),
  				blush: withAlpha('--otto-blush'),
  				antenna: withAlpha('--otto-antenna')
  			},
  			'signal-500': withAlpha('--signal-500'),
  			destructive: withAlpha('--destructive'),
  			'destructive-foreground': withAlpha('--destructive-foreground'),
  			background: withAlpha('--background'),
  			foreground: withAlpha('--foreground'),
  			card: withAlpha('--card'),
  			'card-foreground': withAlpha('--card-foreground'),
  			popover: withAlpha('--popover'),
  			'popover-foreground': withAlpha('--popover-foreground'),
  			primary: withAlpha('--primary'),
  			'primary-foreground': withAlpha('--primary-foreground'),
  			secondary: withAlpha('--secondary'),
  			'secondary-foreground': withAlpha('--secondary-foreground'),
  			muted: withAlpha('--muted'),
  			'muted-foreground': withAlpha('--muted-foreground'),
  			border: withAlpha('--border'),
  			input: withAlpha('--input'),
  			ring: withAlpha('--ring'),
  			heading: withAlpha('--heading'),
  			text: withAlpha('--text'),
  			text2: withAlpha('--text2'),
  			'toc-background': withAlpha('--toc-background'),
			blog: withAlpha('--blog'),
  		},
  		boxShadow: {
  			chat: 'var(--chat-shadow)'
  		},
  		transitionTimingFunction: {
  			'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)'
  		},
  		borderRadius: {
  			// Sharp scale — every rounded-* class resolves to hairline radii.
  			// `full` intentionally kept default so status dots stay circular.
  			sm: '2px',
  			DEFAULT: '4px',
  			md: '4px',
  			lg: '6px',
  			xl: '6px',
  			'2xl': '8px',
  			'3xl': '8px'
  		}
  		}
  },
  plugins: [
    addVariablesForColors,
    function ({ matchUtilities, theme }: any) {
      matchUtilities(
        {
          "bg-dot-thick": (value: any) => ({
            backgroundImage: `url("${svgToDataUri(
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16" height="16" fill="none"><circle fill="${value}" id="pattern-circle" cx="10" cy="10" r="2.5"></circle></svg>`
            )}")`,
          }),
        },
        { values: flattenColorPalette(theme("backgroundColor")), type: "color" }
      );
    },
      require("tailwindcss-animate")
],
} satisfies Config;


// Theme colours are CSS variables; wrap them so opacity modifiers (text-muted-foreground/60,
// bg-accent/15, …) work. Without this, Tailwind silently drops the modifier.
function withAlpha(variable: string) {
  return `color-mix(in srgb, var(${variable}) calc(<alpha-value> * 100%), transparent)`;
}

// This plugin adds each Tailwind color as a global CSS variable, e.g. var(--gray-200).
function addVariablesForColors({ addBase, theme }: any) {
  const allColors = flattenColorPalette(theme("colors"));
  const newVars = Object.fromEntries(
    Object.entries(allColors)
      // Theme tokens already are CSS variables; re-emitting them would self-reference.
      .filter(([, val]) => typeof val === "string" && !val.includes("var(--"))
      .map(([key, val]) => [`--${key}`, val])
  );
 
  addBase({
    ":root": newVars,
  });
}