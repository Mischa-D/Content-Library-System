import { Dialog as DialogPrimitive } from "radix-ui";

import { Button, ButtonSize, ButtonVariant } from "@/components/ui/button";
import { IconX } from "@tabler/icons-react";
import styled, { CSSObject } from "@emotion/styled";
import { CSSProperties } from "react";
export const dialogOverlayStyles = {
  position: "fixed",
  inset: 0,
  isolation: "isolate",
  zIndex: 50,

  background: "rgb(0 0 0 / 0.8)",

  backdropFilter: "blur(2px)",

  transition: "opacity 100ms",

  '&[data-state="open"]': {
    opacity: 1,
  },

  '&[data-state="closed"]': {
    opacity: 0,
  },
} satisfies CSSObject;

export const dialogContentStyles = {
  position: "fixed",
  top: "50%",
  left: "50%",
  zIndex: 50,

  display: "grid",
  gap: 24,

  width: "100%",
  maxWidth: "calc(100% - 2rem)",

  transform: "translate(-50%, -50%)",

  borderRadius: "2rem",
  padding: 24,

  background: "var(--popover)",
  color: "var(--popover-foreground)",

  fontSize: "0.875rem",

  boxShadow: "0 0 0 1px color-mix(in oklch, var(--foreground) 5%, transparent)",

  outline: "none",

  transition: "opacity 100ms, transform 100ms",

  "@media (min-width: 640px)": {
    maxWidth: 448,
  },

  '&[data-state="open"]': {
    opacity: 1,
    transform: "translate(-50%, -50%) scale(1)",
  },

  '&[data-state="closed"]': {
    opacity: 0,
    transform: "translate(-50%, -50%) scale(.95)",
  },
} satisfies CSSObject;

export const dialogHeaderStyles = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
} satisfies CSSObject;

export const dialogFooterStyles = {
  display: "flex",
  flexDirection: "column-reverse",
  gap: 8,

  "@media (min-width: 640px)": {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
} satisfies CSSObject;

export const dialogTitleStyles = {
  fontFamily: "var(--font-heading)",
  fontSize: "1rem",
  lineHeight: 1,
  fontWeight: 500,
} satisfies CSSObject;

export const dialogDescriptionStyles = {
  fontSize: "0.875rem",
  color: "var(--muted-foreground)",

  "& a": {
    textDecoration: "underline",
    textUnderlineOffset: 3,

    "&:hover": {
      color: "var(--foreground)",
    },
  },
} satisfies CSSObject;

export const dialogCloseButtonStyles = {
  position: "absolute",
  top: 16,
  right: 16,
} satisfies CSSObject satisfies CSSProperties;

const StyledOverlay = styled(DialogPrimitive.Overlay)(dialogOverlayStyles);

const StyledContent = styled(DialogPrimitive.Content)(dialogContentStyles);

const StyledHeader = styled.div(dialogHeaderStyles);

const StyledFooter = styled.div(dialogFooterStyles);

const StyledTitle = styled(DialogPrimitive.Title)(dialogTitleStyles);

const StyledDescription = styled(DialogPrimitive.Description)(
  dialogDescriptionStyles,
);

export const Dialog = DialogPrimitive.Root;

export const DialogTrigger = DialogPrimitive.Trigger;

export const DialogPortal = DialogPrimitive.Portal;

export const DialogClose = DialogPrimitive.Close;

export const DialogTitle = StyledTitle;

export const DialogDescription = StyledDescription;

export function DialogOverlay(
  props: React.ComponentProps<typeof DialogPrimitive.Overlay>,
) {
  return <StyledOverlay {...props} />;
}

export interface DialogContentProps extends React.ComponentProps<
  typeof DialogPrimitive.Content
> {
  showCloseButton?: boolean;
}

export function DialogContent({
  children,
  showCloseButton = true,
  ...props
}: DialogContentProps) {
  return (
    <DialogPortal>
      <DialogOverlay />

      <StyledContent {...props}>
        {children}

        {showCloseButton && (
          <DialogPrimitive.Close asChild>
            <Button
              variant={ButtonVariant.Ghost}
              size={ButtonSize.iconSm}
              style={dialogCloseButtonStyles}
            >
              <IconX />
              <span className="sr-only">Close</span>
            </Button>
          </DialogPrimitive.Close>
        )}
      </StyledContent>
    </DialogPortal>
  );
}

export function DialogHeader(props: React.ComponentProps<"div">) {
  return <StyledHeader {...props} />;
}

export interface DialogFooterProps extends React.ComponentProps<"div"> {
  showCloseButton?: boolean;
}

export function DialogFooter({
  children,
  showCloseButton = false,
  ...props
}: DialogFooterProps) {
  return (
    <StyledFooter {...props}>
      {children}

      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant={ButtonVariant.Outline}>Close</Button>
        </DialogPrimitive.Close>
      )}
    </StyledFooter>
  );
}
