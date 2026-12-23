import React from "react";
import { Button, ButtonSize, ButtonVariant } from "./button.tsx";
import {
  StyledComboboxChipRemoveButton,
  StyledComboboxChipSpan,
  StyledComboboxInput,
  StyledComboboxItem,
  StyledComboboxList,
  StyledComboboxPopoverContent,
} from "./styledComponents/ComboboxPrimitives.tsx";
import { Popover } from "radix-ui";
import { Input } from "./input.tsx";
import { IconChevronDown, IconX } from "@tabler/icons-react";

type ComboboxChipRemoveProps = React.ComponentProps<typeof Button>;

export const ComboboxChip = React.forwardRef<
  HTMLSpanElement,
  React.ComponentProps<"span">
>(({ children, ...props }, ref) => (
  <StyledComboboxChipSpan ref={ref} {...props} data-slot="combobox-chip">
    {children}
  </StyledComboboxChipSpan>
));

export const ComboboxChipRemove = React.forwardRef<
  HTMLButtonElement,
  ComboboxChipRemoveProps
>(({ onPointerDown, ...props }, ref) => (
  <StyledComboboxChipRemoveButton
    {...props}
    ref={ref}
    type="button"
    variant={ButtonVariant.Ghost}
    size={ButtonSize.iconXs}
    data-slot="combobox-chip-remove"
    onPointerDown={(event) => {
      event.preventDefault();
      onPointerDown?.(event);
    }}
  >
    <IconX />
  </StyledComboboxChipRemoveButton>
));

type ComboboxItemProps = React.ComponentProps<"div"> & {
  value: string;
  selected?: boolean;
  highlighted?: boolean;
  disabled?: boolean;
};

export const ComboboxItem = React.forwardRef<HTMLDivElement, ComboboxItemProps>(
  (
    {
      value,
      selected = false,
      highlighted = false,
      disabled = false,
      children,
      ...props
    },
    ref,
  ) => (
    <StyledComboboxItem
      {...props}
      ref={ref}
      id={props.id}
      role="option"
      disabled={disabled}
      highlighted={highlighted}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
    >
      {children}
      {/* {selected && <ComboboxItemIndicator />} */}
    </StyledComboboxItem>
  ),
);

type ComboboxListProps = React.ComponentProps<"div"> & {
  id: string;
  empty?: boolean;
  multiple?: boolean;
};

export const ComboboxList = React.forwardRef<HTMLDivElement, ComboboxListProps>(
  ({ empty, multiple, ...props }, ref) => (
    <StyledComboboxList
      {...props}
      ref={ref}
      id={props.id}
      role="listbox"
      data-empty={empty ? "true" : undefined}
      aria-multiselectable={multiple || undefined}
    />
  ),
);

export const ComboboxPopover = React.forwardRef<
  React.ComponentRef<typeof Popover.Content>,
  React.ComponentPropsWithoutRef<typeof Popover.Content>
>(({ children, onOpenAutoFocus, onCloseAutoFocus, ...props }, ref) => (
  <Popover.Portal>
    <StyledComboboxPopoverContent
      {...props}
      ref={ref}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        onOpenAutoFocus?.(event);
      }}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        onCloseAutoFocus?.(event);
      }}
    >
      {children}
    </StyledComboboxPopoverContent>
  </Popover.Portal>
));

type ComboboxInputProps = React.ComponentProps<typeof Input> & {
  activeOptionId?: string;
  listboxId: string;
  expanded: boolean;
};

export const ComboboxInput = React.forwardRef<
  HTMLInputElement,
  ComboboxInputProps
>(({ activeOptionId, listboxId, expanded, ...props }, ref) => (
  <StyledComboboxInput
    {...props}
    ref={ref}
    role="combobox"
    aria-autocomplete="list"
    aria-expanded={expanded}
    aria-controls={listboxId}
    aria-activedescendant={activeOptionId || undefined}
  />
));

// Trigger

type ComboboxTriggerProps = React.ComponentProps<typeof Button>;

export const ComboboxTrigger = React.forwardRef<
  HTMLButtonElement,
  ComboboxTriggerProps
>((props, ref) => (
  <Button
    {...props}
    ref={ref}
    type="button"
    variant={ButtonVariant.Ghost}
    size={ButtonSize.iconXs}
    tabIndex={-1}
    aria-label="Toggle options"
  >
    <IconChevronDown />
  </Button>
));

ComboboxTrigger.displayName = "ComboboxTrigger";

// Clear button

type ComboboxClearProps = React.ComponentProps<typeof Button>;

export const ComboboxClear = React.forwardRef<
  HTMLButtonElement,
  ComboboxClearProps
>((props, ref) => (
  <Button
    {...props}
    ref={ref}
    type="button"
    variant={ButtonVariant.Ghost}
    size={ButtonSize.iconXs}
    tabIndex={-1}
    aria-label="Clear selection"
  >
    <IconX />
  </Button>
));
