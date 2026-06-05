import { Popover as PopoverPrimitive } from "radix-ui";

import styled, { CSSObject } from "@emotion/styled";
export const popoverHeaderStyles = {
  display: "flex",
  flexDirection: "column",
  gap: 4,

  fontSize: "0.875rem",
} satisfies CSSObject;

export const popoverTitleStyles = {
  fontSize: "1rem",
  fontWeight: 500,
} satisfies CSSObject;

export const popoverDescriptionStyles = {
  color: "var(--muted-foreground)",
} satisfies CSSObject;

export const popoverContentStyles = {
  zIndex: 50,
  display: "flex",
  flexDirection: "column",
  gap: 16,

  width: 288,

  borderRadius: "1rem",
  padding: 16,

  background: "var(--popover)",
  color: "var(--popover-foreground)",

  fontSize: "0.875rem",

  transformOrigin: "var(--radix-popover-content-transform-origin)",

  boxShadow:
    "0 25px 50px -12px rgb(0 0 0 / 0.25), 0 0 0 1px color-mix(in oklch, var(--foreground) 5%, transparent)",

  outline: "none",
} satisfies CSSObject;

const StyledPopoverContent = styled(PopoverPrimitive.Content)(
  popoverContentStyles,
);

const StyledPopoverHeader = styled.div(popoverHeaderStyles);

const StyledPopoverTitle = styled.h2(popoverTitleStyles);

const StyledPopoverDescription = styled.p(popoverDescriptionStyles);
export const Popover = PopoverPrimitive.Root;

export const PopoverTrigger = PopoverPrimitive.Trigger;

export const PopoverAnchor = PopoverPrimitive.Anchor;

export interface PopoverContentProps extends React.ComponentProps<
  typeof PopoverPrimitive.Content
> {}

export function PopoverContent({
  align = "center",
  sideOffset = 4,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal>
      <StyledPopoverContent align={align} sideOffset={sideOffset} {...props} />
    </PopoverPrimitive.Portal>
  );
}

export const PopoverHeader = StyledPopoverHeader;

export const PopoverTitle = StyledPopoverTitle;

export const PopoverDescription = StyledPopoverDescription;
