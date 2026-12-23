import styled, { CSSObject } from "@emotion/styled";

interface ButtonProps {
  variant: ButtonVariant;
  size: ButtonSize;
}
const variantStyles: Record<ButtonVariant, CSSObject> = {
  default: {
    background: "var(--primary)",
    color: "var(--primary-foreground)",

    "&:hover": {
      opacity: 0.8,
    },
  },

  outline: {
    borderColor: "var(--border)",
    background: "color-mix(in oklch, var(--input) 30%, transparent)",

    "&:hover": {
      background: "color-mix(in oklch, var(--input) 50%, transparent)",
      color: "var(--foreground)",
    },

    '&[aria-expanded="true"]': {
      background: "var(--muted)",
      color: "var(--foreground)",
    },
  },

  secondary: {
    background: "var(--secondary)",
    color: "var(--secondary-foreground)",

    "&:hover": {
      background: "color-mix(in oklch, var(--secondary), var(--foreground) 5%)",
    },

    '&[aria-expanded="true"]': {
      background: "var(--secondary)",
      color: "var(--secondary-foreground)",
    },
  },

  ghost: {
    backgroundColor: "transparent",

    "&:hover": {
      background: "var(--muted)",
      color: "var(--foreground)",
    },

    '&[aria-expanded="true"]': {
      background: "var(--muted)",
      color: "var(--foreground)",
    },

    ".dark &": {
      "&:hover": {
        background: "color-mix(in oklch, var(--muted) 50%, transparent)",
      },
    },
  },

  destructive: {
    background: "color-mix(in oklch, var(--destructive) 10%, transparent)",
    color: "var(--destructive)",

    "&:hover": {
      background: "color-mix(in oklch, var(--destructive) 20%, transparent)",
    },

    "&:focus-visible": {
      borderColor: "color-mix(in oklch, var(--destructive) 40%, transparent)",
      boxShadow:
        "0 0 0 3px color-mix(in oklch, var(--destructive) 20%, transparent)",
    },

    ".dark &": {
      background: "color-mix(in oklch, var(--destructive) 20%, transparent)",

      "&:hover": {
        background: "color-mix(in oklch, var(--destructive) 30%, transparent)",
      },

      "&:focus-visible": {
        boxShadow:
          "0 0 0 3px color-mix(in oklch, var(--destructive) 40%, transparent)",
      },
    },
  },

  link: {
    color: "var(--primary)",
    textUnderlineOffset: "4px",

    "&:hover": {
      textDecoration: "underline",
    },
  },
};

const sizeStyles: Record<ButtonSize, CSSObject> = {
  default: {
    height: 36,
    gap: 6,
    paddingInline: 12,

    '&[data-icon="inline-end"]': {
      paddingRight: 10,
    },

    '&[data-icon="inline-start"]': {
      paddingLeft: 10,
    },
  },

  xs: {
    height: 24,
    gap: 4,
    paddingInline: 10,
    fontSize: "0.75rem",

    '&[data-icon="inline-end"]': {
      paddingRight: 8,
    },

    '&[data-icon="inline-start"]': {
      paddingLeft: 8,
    },

    'svg:not([class*="size-"])': {
      width: 12,
      height: 12,
    },
  },

  sm: {
    height: 32,
    gap: 4,
    paddingInline: 12,

    '&[data-icon="inline-end"]': {
      paddingRight: 8,
    },

    '&[data-icon="inline-start"]': {
      paddingLeft: 8,
    },
  },

  lg: {
    height: 40,
    gap: 6,
    paddingInline: 16,

    '&[data-icon="inline-end"]': {
      paddingRight: 12,
    },

    '&[data-icon="inline-start"]': {
      paddingLeft: 12,
    },
  },

  icon: {
    width: 36,
    height: 36,
    padding: 0,
  },

  "icon-xs": {
    width: 24,
    height: 24,
    padding: 0,

    'svg:not([class*="size-"])': {
      width: 12,
      height: 12,
    },
  },

  "icon-sm": {
    width: 32,
    height: 32,
    padding: 0,
  },

  "icon-lg": {
    width: 40,
    height: 40,
    padding: 0,
  },
};

const baseStyles: CSSObject = {
  display: "inline-flex",
  flexShrink: 0,
  alignItems: "center",
  justifyContent: "center",

  border: "1px solid transparent",
  borderRadius: "9999px",
  backgroundClip: "padding-box",

  fontSize: "0.875rem",
  fontWeight: 500,
  whiteSpace: "nowrap",

  transition: "all 0.2s",
  outline: "none",
  userSelect: "none",

  "&:focus-visible": {
    borderColor: "var(--ring)",
    boxShadow: "0 0 0 3px color-mix(in oklch, var(--ring) 50%, transparent)",
  },

  "&:active:not([aria-haspopup])": {
    transform: "translateY(1px)",
  },

  "&:disabled": {
    pointerEvents: "none",
    opacity: 0.5,
  },

  '&[aria-invalid="true"]': {
    borderColor: "var(--destructive)",
    boxShadow:
      "0 0 0 3px color-mix(in oklch, var(--destructive) 20%, transparent)",
  },

  '.dark &[aria-invalid="true"]': {
    borderColor: "color-mix(in oklch, var(--destructive) 50%, transparent)",
    boxShadow:
      "0 0 0 3px color-mix(in oklch, var(--destructive) 40%, transparent)",
  },

  "& svg": {
    pointerEvents: "none",
    flexShrink: 0,
  },

  '& svg:not([class*="size-"])': {
    width: 16,
    height: 16,
  },
};

const StyledButton = styled("button")<ButtonProps>(({ variant, size }) => ({
  ...baseStyles,
  ...variantStyles[variant],
  ...sizeStyles[size],
}));

export enum ButtonVariant {
  Default = "default",
  Outline = "outline",
  Secondary = "secondary",
  Ghost = "ghost",
  Destructive = "destructive",
  Link = "link",
}

export enum ButtonSize {
  Default = "default",
  xs = "xs",
  sm = "sm",
  lg = "lg",
  icon = "icon",
  iconXs = "icon-xs",
  iconSm = "icon-sm",
  iconLg = "icon-lg",
}

function Button({
  className,
  variant = ButtonVariant.Default,
  size = ButtonSize.Default,
  ...props
}: React.ComponentProps<"button"> & Partial<ButtonProps>) {
  return <StyledButton variant={variant} size={size} {...props} />;
}

export { Button };
