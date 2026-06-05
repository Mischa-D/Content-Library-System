import { Separator as SeparatorPrimitive } from "radix-ui";

import styled, { CSSObject } from "@emotion/styled";

const separatorStyle = {
  backgroundColor: "var(--color-border)",
  flexShrink: 0,
} satisfies CSSObject;

const verticalOrientationStyle = {
  width: 1,
  height: "100%",
  alignSelf: "stretch",
} satisfies CSSObject;

const horizontalOrientationStyle = {
  width: "100%",
  height: 1,
} satisfies CSSObject;

const StyledSeparator = styled(SeparatorPrimitive.Root)<{
  orientation: "horizontal" | "vertical";
}>(({ orientation }) => ({
  ...separatorStyle,
  ...(orientation == "vertical"
    ? verticalOrientationStyle
    : horizontalOrientationStyle),
}));

function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <StyledSeparator
      decorative={decorative}
      orientation={orientation}
      {...props}
    />
  );
}

export { Separator };
