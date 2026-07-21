import type { Config } from 'tailwindcss';

const preset: Partial<Config> = {
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--lv-primary)',
          hover: 'var(--lv-primary-hover)',
          active: 'var(--lv-primary-active)',
          subtle: 'var(--lv-primary-subtle)',
          foreground: 'var(--lv-primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--lv-secondary)',
          hover: 'var(--lv-secondary-hover)',
          subtle: 'var(--lv-secondary-subtle)',
          foreground: 'var(--lv-secondary-foreground)',
        },
        accent: {
          DEFAULT: 'var(--lv-accent)',
          hover: 'var(--lv-accent-hover)',
          subtle: 'var(--lv-accent-subtle)',
          foreground: 'var(--lv-accent-foreground)',
        },
        success: {
          DEFAULT: 'var(--lv-success)',
          subtle: 'var(--lv-success-subtle)',
          foreground: 'var(--lv-success-foreground)',
        },
        warning: {
          DEFAULT: 'var(--lv-warning)',
          subtle: 'var(--lv-warning-subtle)',
          foreground: 'var(--lv-warning-foreground)',
        },
        error: {
          DEFAULT: 'var(--lv-error)',
          subtle: 'var(--lv-error-subtle)',
          foreground: 'var(--lv-error-foreground)',
        },
        info: {
          DEFAULT: 'var(--lv-info)',
          subtle: 'var(--lv-info-subtle)',
          foreground: 'var(--lv-info-foreground)',
        },
        surface: {
          DEFAULT: 'var(--lv-surface)',
          elevated: 'var(--lv-surface-elevated)',
          overlay: 'var(--lv-surface-overlay)',
          glass: 'var(--lv-surface-glass)',
        },
        background: 'var(--lv-bg)',
        'background-subtle': 'var(--lv-bg-subtle)',
        'background-sunken': 'var(--lv-bg-sunken)',
        foreground: {
          DEFAULT: 'var(--lv-fg)',
          secondary: 'var(--lv-fg-secondary)',
          muted: 'var(--lv-fg-muted)',
          disabled: 'var(--lv-fg-disabled)',
          inverse: 'var(--lv-fg-inverse)',
        },
        border: {
          DEFAULT: 'var(--lv-border)',
          strong: 'var(--lv-border-strong)',
          focus: 'var(--lv-border-focus)',
        },
        code: {
          bg: 'var(--lv-code-bg)',
          fg: 'var(--lv-code-fg)',
        },
      },
      fontFamily: {
        sans: ['var(--lv-font-sans)'],
        mono: ['var(--lv-font-mono)'],
      },
      fontSize: {
        'display-lg': ['var(--lv-text-display-lg)', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '700' }],
        'display-md': ['var(--lv-text-display-md)', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '700' }],
        h1: ['var(--lv-text-h1)', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '700' }],
        h2: ['var(--lv-text-h2)', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '600' }],
        h3: ['var(--lv-text-h3)', { lineHeight: '1.3', fontWeight: '600' }],
        h4: ['var(--lv-text-h4)', { lineHeight: '1.4', fontWeight: '600' }],
        'body-lg': ['var(--lv-text-body-lg)', { lineHeight: '1.6' }],
        body: ['var(--lv-text-body)', { lineHeight: '1.6' }],
        'body-sm': ['var(--lv-text-body-sm)', { lineHeight: '1.5' }],
        caption: ['var(--lv-text-caption)', { lineHeight: '1.4' }],
        label: ['var(--lv-text-label)', { lineHeight: '1.4', fontWeight: '500' }],
      },
      spacing: {
        'lv-1': 'var(--lv-space-1)',
        'lv-2': 'var(--lv-space-2)',
        'lv-3': 'var(--lv-space-3)',
        'lv-4': 'var(--lv-space-4)',
        'lv-6': 'var(--lv-space-6)',
        'lv-8': 'var(--lv-space-8)',
        'lv-12': 'var(--lv-space-12)',
        'lv-16': 'var(--lv-space-16)',
        'lv-20': 'var(--lv-space-20)',
        'lv-24': 'var(--lv-space-24)',
        section: 'var(--lv-section-gap)',
        'section-x': 'var(--lv-section-padding)',
      },
      borderRadius: {
        'lv-sm': 'var(--lv-radius-sm)',
        'lv-md': 'var(--lv-radius-md)',
        lv: 'var(--lv-radius-lg)',
        'lv-xl': 'var(--lv-radius-xl)',
        'lv-2xl': 'var(--lv-radius-2xl)',
      },
      boxShadow: {
        'lv-sm': 'var(--lv-shadow-sm)',
        lv: 'var(--lv-shadow-md)',
        'lv-lg': 'var(--lv-shadow-lg)',
        'lv-xl': 'var(--lv-shadow-xl)',
        'glow-primary': 'var(--lv-shadow-glow-primary)',
        'glow-secondary': 'var(--lv-shadow-glow-secondary)',
        'glow-accent': 'var(--lv-shadow-glow-accent)',
        glass: 'var(--lv-glass-shadow)',
      },
      backgroundImage: {
        'gradient-brand': 'var(--lv-gradient-brand)',
        'gradient-accent': 'var(--lv-gradient-accent)',
        'gradient-success': 'var(--lv-gradient-success)',
        'gradient-hero': 'var(--lv-gradient-hero)',
      },
      transitionDuration: {
        instant: 'var(--lv-duration-instant)',
        fast: 'var(--lv-duration-fast)',
        normal: 'var(--lv-duration-normal)',
        slow: 'var(--lv-duration-slow)',
        slower: 'var(--lv-duration-slower)',
      },
      transitionTimingFunction: {
        default: 'var(--lv-ease-default)',
        spring: 'var(--lv-ease-spring)',
        'out-expo': 'var(--lv-ease-out-expo)',
        'in-out-soft': 'var(--lv-ease-in-out-soft)',
      },
      keyframes: {
        'lv-fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'lv-fade-out': {
          from: { opacity: '1' },
          to: { opacity: '0' },
        },
        'lv-slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'lv-scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'lv-scale-out': {
          from: { opacity: '1', transform: 'scale(1)' },
          to: { opacity: '0', transform: 'scale(0.96)' },
        },
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'lv-fade-in': 'lv-fade-in var(--lv-duration-normal) var(--lv-ease-default)',
        'lv-fade-out': 'lv-fade-out var(--lv-duration-fast) var(--lv-ease-default)',
        'lv-slide-up': 'lv-slide-up var(--lv-duration-normal) var(--lv-ease-default)',
        'lv-scale-in': 'lv-scale-in var(--lv-duration-fast) var(--lv-ease-spring)',
        'lv-scale-out': 'lv-scale-out var(--lv-duration-fast) var(--lv-ease-default)',
        'accordion-down': 'accordion-down var(--lv-duration-normal) var(--lv-ease-default)',
        'accordion-up': 'accordion-up var(--lv-duration-normal) var(--lv-ease-default)',
        shimmer: 'shimmer 1.5s ease-in-out infinite',
      },
      backdropBlur: {
        glass: '20px',
      },
    },
  },
};

export default preset;
