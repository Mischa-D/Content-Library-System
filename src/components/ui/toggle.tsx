import { Toggle as TogglePrimitive } from "radix-ui";

import styled, { CSSObject } from "@emotion/styled";

type Variant = "default" | "outline";
type Size = "sm" | "md" | "lg";
type ToggleState = "on" | "off";

interface ToggleProps {
  variant?: Variant;
  size?: Size;
  state?: ToggleState;
}

const toggleStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "fit-content",

  transition:
    "color var(--default-transition-duration), box-shadow var(--default-transition-duration)",

  border: "1px solid transparent",
  outline: "none",

  fontSize: "var(--text-sm)",
  fontWeight: "var(--font-weight-medium)",
  lineHeight: "var(--text-sm--line-height)",

  "& > svg": {
    flexShrink: 0,
    width: "calc(var(--spacing) * 4)",
    height: "calc(var(--spacing) * 4)",
    pointerEvents: "none",
  },

  "&:focus-visible": {
    boxShadow:
      "0 0 0 3px color-mix(in oklab, var(--color-ring) 50%, transparent)",
  },

  '&[aria-invalid="true"]': {
    boxShadow:
      "0 0 0 2px color-mix(in oklab, var(--color-destructive) 20%, transparent)",
  },

  "&:disabled": {
    opacity: 0.5,
    pointerEvents: "none",
  },
} satisfies CSSObject;

const sizeStyles: Record<Size, CSSObject> = {
  sm: {
    height: "16",
    paddingInline: "3.5",
    borderRadius: "calc(var(--radius-) * 0.8)",
    gap: "3",
  },

  md: {
    height: "18",
    paddingInline: "4.5",
    gap: "4",
    borderRadius: "var(--radius)",
  },

  lg: {
    height: "20",
    paddingInline: "5.5)",
    gap: "4",
    borderRadius: "var(--radius)",
  },
};

const variantStyles: Record<Variant, CSSObject> = {
  default: {},

  outline: {
    borderColor: "var(--input)",
    boxShadow: "box-shadow: 0 0 0 1px",

    "&:focus-visible": {
      borderColor: "var(--ring)",
    },

    '&[aria-invalid="true"]': {
      borderColor: "var(--color-destructive)",
    },
  },
};

const stateStyles: Record<ToggleState, CSSObject> = {
  on: { backgroundColor: "var(--accent)", color: "var(--accent-foreground)" },
  off: {
    backgroundColor: "transparent",
    color: "inherit",
    "&:hover": {
      backgroundColor: "var(--muted)",
      color: "var(--muted-foreground",
    },
  },
};

const StyledToggle = styled.button<ToggleProps>(
  ({ variant = "default", size = "md", state = "off" }) => ({
    ...toggleStyle,
    ...stateStyles[state],
    ...variantStyles[variant],
    ...sizeStyles[size],
  }),
);

function Toggle({
  className,
  variant = "default",
  size = "md",
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & {
  variant?: Variant;
  size?: Size;
}) {
  return <StyledToggle variant={variant} size={size} {...props} />;
}

export { Toggle };
