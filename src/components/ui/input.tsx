import styled, { CSSObject } from "@emotion/styled";

export const inputStyles = {
  width: "100%",
  minWidth: 0,
  height: 36,

  paddingInline: 12,
  paddingBlock: 4,

  border: "1px solid var(--input)",
  borderRadius: "9999px",

  background: "color-mix(in oklch, var(--input) 30%, transparent)",

  fontSize: "1rem",

  outline: "none",
  transition: "border-color 150ms, box-shadow 150ms",

  "&::placeholder": {
    color: "var(--muted-foreground)",
  },

  "&:focus-visible": {
    borderColor: "var(--ring)",
    boxShadow: "0 0 0 3px color-mix(in oklch, var(--ring) 50%, transparent)",
  },

  "&:disabled": {
    pointerEvents: "none",
    cursor: "not-allowed",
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

  "&::file-selector-button": {
    display: "inline-flex",
    alignItems: "center",

    height: 28,

    border: 0,
    background: "transparent",

    fontSize: "0.875rem",
    fontWeight: 500,
    color: "var(--foreground)",

    marginRight: 8,
    padding: 0,
  },

  "@media (min-width: 768px)": {
    fontSize: "0.875rem",
  },
} satisfies CSSObject;

export const Input = styled.input(inputStyles);
