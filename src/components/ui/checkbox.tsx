import styled, { CSSObject } from "@emotion/styled";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { forwardRef } from "react";
import { IconCheck } from "@tabler/icons-react";

type CheckboxStyleProps = {
  checked?: boolean;
  disabled?: boolean;
  invalid?: boolean;
};

const checkboxStyles = ({
  checked,
  disabled,
  invalid,
}: CheckboxStyleProps): CSSObject => ({
  position: "relative",

  display: "flex",
  alignItems: "center",
  justifyContent: "center",

  width: 16,
  height: 16,
  flexShrink: 0,

  border: "1px solid",
  borderColor: checked ? "var(--primary)" : "var(--input)",
  borderRadius: 6,

  background: checked ? "var(--primary)" : "transparent",
  color: checked ? "var(--primary-foreground)" : undefined,

  outline: "none",

  transition: "border-color 150ms, background-color 150ms, box-shadow 150ms",

  opacity: disabled ? 0.5 : 1,
  cursor: disabled ? "not-allowed" : undefined,

  "&::after": {
    content: '""',
    position: "absolute",
    left: -12,
    right: -12,
    top: -8,
    bottom: -8,
  },

  ...(invalid && {
    borderColor: checked ? "var(--primary)" : "var(--destructive)",

    boxShadow:
      "0 0 0 3px color-mix(in oklch, var(--destructive) 20%, transparent)",
  }),

  "&:focus-visible": {
    borderColor: "var(--ring)",
    boxShadow: "0 0 0 3px color-mix(in oklch, var(--ring) 50%, transparent)",
  },
});

const indicatorStyles = {
  display: "grid",
  placeContent: "center",

  "& > svg": {
    width: 14,
    height: 14,
  },
} satisfies CSSObject;

const StyledCheckboxRoot = styled(CheckboxPrimitive.Root)<CheckboxStyleProps>(
  checkboxStyles,
);

const StyledCheckboxIndicator = styled(CheckboxPrimitive.Indicator)(
  indicatorStyles,
);

export type CheckboxProps = React.ComponentPropsWithoutRef<
  typeof CheckboxPrimitive.Root
> & {
  invalid?: boolean;
};

export const Checkbox = forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ checked, disabled, invalid, ...props }, ref) => (
  <StyledCheckboxRoot
    ref={ref}
    checked={checked == true}
    disabled={disabled}
    invalid={invalid}
    {...props}
  >
    <StyledCheckboxIndicator>
      <IconCheck />
    </StyledCheckboxIndicator>
  </StyledCheckboxRoot>
));

Checkbox.displayName = "Checkbox";
