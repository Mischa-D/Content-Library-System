import type { CSSObject } from "@emotion/styled";
import styled from "@emotion/styled";

import { Popover } from "radix-ui";

import { Button } from "@/components/ui/button";

const comboboxInputContainerStyles = {
  display: "flex",
  minHeight: "2rem",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "0.25rem",
  border: "1px solid var(--input)",
  borderRadius: "0.5rem",
  backgroundColor: "transparent",
  backgroundClip: "padding-box",
  padding: "0.25rem 0.625rem",
  fontSize: "0.875rem",
  lineHeight: "1.25rem",
  transition: "color 150ms, box-shadow 150ms, border-color 150ms",

  "&:focus-within": {
    borderColor: "var(--ring)",
    boxShadow: "0 0 0 3px color-mix(in srgb, var(--ring) 50%, transparent)",
  },

  "&:has([aria-invalid])": {
    borderColor: "var(--destructive)",
    boxShadow:
      "0 0 0 3px color-mix(in srgb, var(--destructive) 20%, transparent)",
  },

  "&:has([data-slot='combobox-chip'])": {
    paddingInline: "0.25rem",
  },

  "@media (prefers-color-scheme: dark)": {
    backgroundColor: "color-mix(in srgb, var(--input) 30%, transparent)",

    "&:has([aria-invalid])": {
      borderColor: "color-mix(in srgb, var(--destructive) 50%, transparent)",
      boxShadow:
        "0 0 0 3px color-mix(in srgb, var(--destructive) 40%, transparent)",
    },
  },
} satisfies CSSObject;

const comboboxInputStyles = {
  minWidth: "4rem",
  minHeight: "1.5rem",
  flex: "1",
  border: 0,
  outline: "none",
  backgroundColor: "transparent",
  padding: 0,
  color: "inherit",
  fontSize: "inherit",
  lineHeight: "inherit",

  "&::placeholder": {
    color: "var(--muted-foreground)",
  },

  "&:disabled": {
    cursor: "not-allowed",
    opacity: 0.5,
  },
} satisfies CSSObject;

const comboboxPopoverStyles = {
  zIndex: 50,
  width: "var(--radix-popover-trigger-width, max-content)",
  minWidth: "min(calc(var(--radix-popover-trigger-width, 0px) + 1.75rem), 100%)",
  maxWidth: "var(--radix-popover-content-available-width)",
  maxHeight: "var(--radix-popover-content-available-height)",
  overflow: "hidden",
  transformOrigin: "var(--radix-popover-content-transform-origin)",
  borderRadius: "0.5rem",
  backgroundColor: "var(--popover)",
  color: "var(--popover-foreground)",
  boxShadow: "0 0 0 3px rgb(var(--ring) / 0.5)",
  outline: "1px solid color-mix(in srgb, var(--foreground) 10%, transparent)",
  outlineOffset: "-1px",
  transition: "opacity 100ms ease, transform 100ms ease",

  '&[data-state="open"]': {
    opacity: 1,
    transform: "scale(1)",
  },

  '&[data-state="closed"]': {
    opacity: 0,
    transform: "scale(0.95)",
  },

  '&[data-side="bottom"]': {
    transformOrigin: "top center",
  },

  '&[data-side="top"]': {
    transformOrigin: "bottom center",
  },

  '&[data-side="left"]': {
    transformOrigin: "right center",
  },

  '&[data-side="right"]': {
    transformOrigin: "left center",
  },

  "& > [data-slot='input-group']": {
    height: "2rem",
    margin: "0.25rem",
    marginBottom: 0,
    borderColor: "color-mix(in srgb, var(--input) 30%, transparent)",
    backgroundColor: "color-mix(in srgb, var(--input) 30%, transparent)",
    boxShadow: "none",
  },
} satisfies CSSObject;

const comboboxListStyles = {
  maxHeight:
    "min(15.75rem, calc(var(--radix-popover-content-available-height) - 2.25rem))",
  overflowX: "hidden",
  overflowY: "auto",
  overscrollBehavior: "contain",
  padding: "0.25rem",
  scrollPaddingBlock: "0.25rem",

  "&[data-empty]": {
    padding: 0,
  },

  scrollbarWidth: "none",

  "&::-webkit-scrollbar": {
    display: "none",
  },
} satisfies CSSObject;

type ComboboxItemProps = React.ComponentProps<"div"> & {
  highlighted?: boolean;
  active?: boolean;
  disabled?: boolean;
  variant?: "default" | "destructive";
};

export const StyledComboboxItem = styled.div<ComboboxItemProps>(
  ({ highlighted, active, disabled, variant }) => ({
    position: "relative",
    display: "flex",
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.5rem",
    borderRadius: "0.375rem",
    padding: "0.25rem 2rem 0.25rem 0.375rem",
    color: "inherit",
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    textAlign: "left",
    cursor: "default",
    userSelect: "none",
    outline: "none",
    backgroundColor: "transparent",

    ...(highlighted || active
      ? {
          backgroundColor: "var(--accent)",
          color: "var(--accent-foreground)",

          ...(variant !== "destructive" && {
            "& *": {
              color: "var(--accent-foreground)",
            },
          }),
        }
      : {}),

    ...(disabled && {
      pointerEvents: "none",
      opacity: 0.5,
    }),

    "& svg": {
      flexShrink: 0,
      pointerEvents: "none",
    },

    "& svg:not([class*='size-'])": {
      width: "1rem",
      height: "1rem",
    },
  }),
);

const comboboxChipStyles = {
  display: "inline-flex",
  width: "fit-content",
  height: "1.3125rem",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.25rem",
  borderRadius: "0.25rem",
  backgroundColor: "var(--muted)",
  padding: "0 0.375rem",
  color: "var(--foreground)",
  fontSize: "0.75rem",
  fontWeight: 500,
  lineHeight: "1rem",
  whiteSpace: "nowrap",

  "&:has(:disabled)": {
    pointerEvents: "none",
    cursor: "not-allowed",
    opacity: 0.5,
  },

  "&:has([data-slot='combobox-chip-remove'])": {
    paddingRight: 0,
  },
} satisfies CSSObject;

const comboboxChipRemoveStyles = {
  marginLeft: "-0.25rem",
  opacity: 0.5,
  transition: "opacity 150ms",

  "&:hover": {
    opacity: 1,
  },
} satisfies CSSObject;

const comboboxSeparatorStyles = {
  height: "1px",
  margin: "0.25rem -0.25rem",
  backgroundColor: "var(--border)",
  pointerEvents: "none",
} satisfies CSSObject;

const comboboxEmptyStyles = {
  display: "none",
  width: "100%",
  justifyContent: "center",
  padding: "0.5rem 0",
  color: "var(--muted-foreground)",
  fontSize: "0.875rem",
  lineHeight: "1.25rem",
  textAlign: "center",

  '[data-empty="true"] &': {
    display: "flex",
  },
} satisfies CSSObject;

// Input container

export const StyledComboboxInputContainer = styled.div(
  comboboxInputContainerStyles,
);

// Search input
export const StyledComboboxInput = styled.input(comboboxInputStyles);

// Popover
export const StyledComboboxPopoverContent = styled(Popover.Content)(
  comboboxPopoverStyles,
);

// Results list
export const StyledComboboxList = styled.div(comboboxListStyles);

// Selected chip

export const StyledComboboxChipSpan = styled("span")(comboboxChipStyles);

// Chip remove button

export const StyledComboboxChipRemoveButton = styled(Button)(
  comboboxChipRemoveStyles,
);

// Separator

export const StyledComboboxSeparator = styled.div(comboboxSeparatorStyles);

// Empty state

export const StyledComboboxEmpty = styled.div(comboboxEmptyStyles);
