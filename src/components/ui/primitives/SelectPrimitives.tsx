import styled, { CSSObject } from "@emotion/styled";
import { Select as SelectPrimitive } from "radix-ui";

const selectTriggerStyles = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",

  width: "fit-content",
  gap: 6,

  paddingInline: 12,
  paddingBlock: 8,

  border: "1px solid var(--input)",
  borderRadius: "9999px",

  background: "color-mix(in oklch, var(--input) 30%, transparent)",

  fontSize: "0.875rem",
  whiteSpace: "nowrap",

  outline: "none",

  transition: "border-color 150ms, box-shadow 150ms",

  "&[data-placeholder]": {
    color: "var(--muted-foreground)",
  },

  "&:focus-visible": {
    borderColor: "var(--ring)",
    boxShadow: "0 0 0 3px color-mix(in oklch, var(--ring) 50%, transparent)",
  },

  "&:disabled": {
    cursor: "not-allowed",
    opacity: 0.5,
  },

  '&[aria-invalid="true"]': {
    borderColor: "var(--destructive)",
    boxShadow:
      "0 0 0 3px color-mix(in oklch, var(--destructive) 20%, transparent)",
  },

  "& svg": {
    pointerEvents: "none",
    flexShrink: 0,
  },

  '& svg:not([class*="size-"])': {
    width: 16,
    height: 16,
  },

  '& [data-slot="select-value"]': {
    display: "flex",
    alignItems: "center",
    gap: 6,
    overflow: "hidden",
  },
} satisfies CSSObject;

const selectContentStyles = {
  position: "relative",
  zIndex: 50,

  maxHeight: "var(--radix-select-content-available-height)",

  minWidth: 144, // min-w-36

  overflowX: "hidden",
  overflowY: "auto",

  borderRadius: "1rem", // rounded-2xl

  background: "var(--popover)",
  color: "var(--popover-foreground)",

  transformOrigin: "var(--radix-select-content-transform-origin)",

  boxShadow:
    "0 25px 50px -12px rgb(0 0 0 / 0.25), 0 0 0 1px color-mix(in oklch, var(--foreground) 5%, transparent)",
} satisfies CSSObject;

const popperOffsetStyles = {
  '&[data-side="bottom"]': {
    transform: "translateY(0.25rem)",
  },

  '&[data-side="top"]': {
    transform: "translateY(-0.25rem)",
  },

  '&[data-side="left"]': {
    transform: "translateX(-0.25rem)",
  },

  '&[data-side="right"]': {
    transform: "translateX(0.25rem)",
  },
} satisfies CSSObject;

const selectViewportStyles = {
  '&[data-position="popper"]': {
    height: "var(--radix-select-trigger-height)",
    width: "100%",
    minWidth: "var(--radix-select-trigger-width)",
  },
} satisfies CSSObject;

const selectGroupStyles = {
  padding: 4,
  scrollMarginBlock: 4,
} satisfies CSSObject;

const selectLabelStyles = {
  paddingInline: 12,
  paddingBlock: 10,

  fontSize: "0.75rem",
  color: "var(--muted-foreground)",
} satisfies CSSObject;

const selectItemStyles = {
  position: "relative",

  display: "flex",
  alignItems: "center",

  width: "100%",

  gap: 10,

  paddingLeft: 12,
  paddingRight: 32,
  paddingBlock: 8,

  borderRadius: "0.75rem",

  fontSize: "0.875rem",

  userSelect: "none",
  cursor: "default",
  outline: "none",

  "&:focus": {
    background: "var(--accent)",
    color: "var(--accent-foreground)",
  },

  "&[data-disabled]": {
    pointerEvents: "none",
    opacity: 0.5,
  },

  "& svg": {
    pointerEvents: "none",
    flexShrink: 0,
  },
} satisfies CSSObject;

const selectItemIndicatorStyles = {
  position: "absolute",
  right: 8,

  display: "flex",
  alignItems: "center",
  justifyContent: "center",

  width: 16,
  height: 16,

  pointerEvents: "none",
} satisfies CSSObject;

const selectSeparatorStyles = {
  pointerEvents: "none",

  height: 1,

  marginInline: -4,
  marginBlock: 4,

  background: "color-mix(in oklch, var(--border) 50%, transparent)",
} satisfies CSSObject;

const selectScrollButtonStyles = {
  zIndex: 10,

  display: "flex",
  alignItems: "center",
  justifyContent: "center",

  paddingBlock: 4,

  cursor: "default",

  background: "var(--popover)",

  "& svg": {
    width: 16,
    height: 16,
  },
} satisfies CSSObject;

export const StyledTrigger = styled(SelectPrimitive.Trigger)<{
  size: "sm" | "default";
}>(({ size }) => {
  return {
    ...selectTriggerStyles,
    height: size === "sm" ? 32 : 36,
  };
});

export const StyledContent = styled(SelectPrimitive.Content)<{
  position?: "item-aligned" | "popper";
}>(({ position }) => ({
  ...selectContentStyles,
  ...(position === "popper" && popperOffsetStyles),
}));

export const StyledViewport = styled(SelectPrimitive.Viewport)(
  selectViewportStyles,
);

export const StyledGroup = styled(SelectPrimitive.Group)(selectGroupStyles);

export const StyledLabel = styled(SelectPrimitive.Label)(selectLabelStyles);

export const StyledItem = styled(SelectPrimitive.Item)(selectItemStyles);

export const StyledSeparator = styled(SelectPrimitive.Separator)(
  selectSeparatorStyles,
);

export const StyledScrollUpButton = styled(SelectPrimitive.ScrollUpButton)(
  selectScrollButtonStyles,
);

export const StyledScrollDownButton = styled(SelectPrimitive.ScrollDownButton)(
  selectScrollButtonStyles,
);

export const StyledItemIndicator = styled(SelectPrimitive.SelectItemIndicator)(
  selectItemIndicatorStyles,
);
