import { Select as SelectPrimitive } from "radix-ui";

import {
  IconSelector,
  IconCheck,
  IconChevronUp,
  IconChevronDown,
} from "@tabler/icons-react";
import {
  StyledContent,
  StyledGroup,
  StyledItem,
  StyledItemIndicator,
  StyledLabel,
  StyledScrollDownButton,
  StyledScrollUpButton,
  StyledSeparator,
  StyledTrigger,
  StyledViewport,
} from "./styledComponents/SelectPrimitives.tsx";

function Select({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root {...props} />;
}

function SelectGroup({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <StyledGroup {...props} />;
}

function SelectValue({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value {...props} />;
}

function SelectTrigger({
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default";
}) {
  return (
    <StyledTrigger size={size} {...props}>
      {children}
      <SelectPrimitive.Icon asChild>
        <IconSelector style={{ pointerEvents: "none" }} />
      </SelectPrimitive.Icon>
    </StyledTrigger>
  );
}

function SelectContent({
  children,
  position = "item-aligned",
  align = "center",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <StyledContent
        data-align-trigger={position === "item-aligned"}
        position={position}
        align={align}
        {...props}
      >
        <SelectScrollUpButton />
        <StyledViewport data-position={position}>{children}</StyledViewport>
        <SelectScrollDownButton />
      </StyledContent>
    </SelectPrimitive.Portal>
  );
}

function SelectLabel({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return <StyledLabel {...props} />;
}

function SelectItem({
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <StyledItem {...props}>
      <StyledItemIndicator>
        <IconCheck />
      </StyledItemIndicator>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </StyledItem>
  );
}

function SelectSeparator({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return <StyledSeparator {...props} />;
}

function SelectScrollUpButton({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <StyledScrollUpButton {...props}>
      <IconChevronUp />
    </StyledScrollUpButton>
  );
}

function SelectScrollDownButton({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <StyledScrollDownButton {...props}>
      <IconChevronDown />
    </StyledScrollDownButton>
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};

// TODO: make a convenient select field from this
