import styled, { CSSObject } from "@emotion/styled";

const textAreaStyles = {
  display: "flex",
  width: "100%",
  minHeight: 32,
  padding: "4 6",
  transition: "border-color 150ms ease, box-shadow 150ms ease",
  border: "1px solid var(--input)",
  borderRadius: "var(--radius)",
  outline: "none",
  backgroundColor: "transparent",
  boxShadow: "box-shadow: 0 0 0 1px",
  color: "var(--foreground)",
  resize: "vertical",

  '&[aria-invalid="true"]': {
    borderColor: "var(--color-destructive)",
  },

  "&::placeholder": {
    color: "var(--color-muted-foreground)",
  },

  "&::selection": {
    backgroundColor: "var(--color-primary)",
    color: "var(--color-primary-foreground)",
  },

  "&:disabled": {
    opacity: 0.5,
    cursor: "not-allowed",
  },

  "&:focus": {
    '&:not([aria-invalid="true"])': {
      borderColor: "var(--color-ring)",
      boxShadow:
        "0 0 0 3px color-mix(in oklab, var(--color-ring) 50%, transparent)",
    },

    '&[aria-invalid="true"]': {
      boxShadow:
        "0 0 0 3px color-mix(in oklab, var(--color-destructive) 20%, transparent)",
    },
  },
  "@media (user-prefers-dark)": {
    backgroundColor: "color-mix(in oklab, var(--color-input) 30%, transparent)",
  },
} satisfies CSSObject;

const StyledTextArea = styled("textarea")(textAreaStyles);

function Textarea({ ...props }: React.ComponentProps<"textarea">) {
  return <StyledTextArea {...props} />;
}

export { Textarea };
