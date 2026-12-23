import { Popover } from "radix-ui";
import {
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxClear,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopover,
  ComboboxTrigger,
} from "../combobox.tsx";
import {
  StyledComboboxEmpty,
  StyledComboboxInputContainer,
} from "../styledComponents/ComboboxPrimitives.tsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { Key, useKeyEvent } from "@/components/hooks/useKeyEvent.ts";
import { IconCheck } from "@tabler/icons-react";

export type AutocompleteOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type AutocompletePropsBase = {
  // Options
  options: AutocompleteOption[];

  // Input
  placeholder?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  inputId?: string;

  // Filtering
  filterOptions?: (option: AutocompleteOption, query: string) => boolean;

  // Display
  emptyMessage?: React.ReactNode;
  clearable?: boolean;

  // Behavior
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnSelect?: boolean;
};

export interface AutocompletePropsSingle extends AutocompletePropsBase {
  // Selection
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  multiple?: false;
}

export interface AutocompletePropsMultiple extends AutocompletePropsBase {
  // Selection
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  multiple: true;
}

const normalizeToArray = (value: string | string[] | undefined): string[] => {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
};

const defaultFilterOptions = (
  option: AutocompleteOption,
  query: string,
): boolean => {
  return option.label.toLowerCase().includes(query.toLowerCase());
};

export const AutocompleteInput = ({
  options,
  filterOptions,
  multiple,
  clearable,
  defaultValue,
  value,
  onValueChange,
  invalid,
  inputId,
}: AutocompletePropsMultiple | AutocompletePropsSingle) => {
  const defaultValues = normalizeToArray(defaultValue);
  const listBoxId = useRef(
    `combobox.listbox.${Math.random().toString(36).substring(2, 15)}`,
  );
  const controlled = !!value && !!onValueChange;
  const [selectedValues, setSelectedValues] = useState<string[]>(defaultValues);
  const [searchValue, setSearchValue] = useState<string>("");
  const [popupOpen, setPopupOpen] = useState(false);
  const [activeElementIndex, setActiveElementIndex] = useState(0);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!controlled) return;
    setSelectedValues(normalizeToArray(value));
  }, [value]);

  const setValues = (values: string[]) => {
    if (!controlled) {
      setSelectedValues(values);
      return;
    }
    if (!multiple) onValueChange(values[0]);
    if (multiple) onValueChange(values);
  };

  const selectedOptions = useMemo(
    () =>
      selectedValues
        .map((value) => options.find((opt) => opt.value === value))
        .filter((v) => !!v),
    [selectedValues],
  );

  const filteredOptions = options.filter((option) =>
    (filterOptions ? filterOptions : defaultFilterOptions)(option, searchValue),
  );

  const handleSelectOption = (option: AutocompleteOption) => () => {
    if (multiple) {
      if (selectedValues.includes(option.value)) {
        setValues(selectedValues.filter((v) => v !== option.value));
      } else {
        setValues([...selectedValues, option.value]);
      }
      return;
    }

    setValues([option.value]);

    setSearchValue("");
    if (!multiple) {
      setPopupOpen(false);
    }
  };

  // Keyboard events
  useKeyEvent(Key.ArrowDown, () => {
    if (!focused) return false;

    if (!popupOpen) {
      setPopupOpen(true);
      return true;
    }

    let next = activeElementIndex + 1;
    if (filteredOptions.length == next) next = 0;
    setActiveElementIndex(next);
    return true;
  });

  useKeyEvent(Key.ArrowUp, () => {
    if (!popupOpen) return false;
    let next = activeElementIndex - 1;
    if (next < 0) next = filteredOptions.length - 1;
    setActiveElementIndex(next);
    return true;
  });

  useKeyEvent(Key.Enter, () => {
    if (!popupOpen) return false;
    setSearchValue("");
    handleSelectOption(filteredOptions[activeElementIndex])();
    return true;
  });

  useKeyEvent(Key.Escape, () => {
    if (!popupOpen) return false;
    setPopupOpen(false);
    return true;
  });

  useKeyEvent(Key.Backspace, () => {
    if (!focused) return false;
    if (searchValue != "") return false;
    setValues(selectedValues.slice(0, -1));
    return true;
  });

  return (
    <Popover.Root open={popupOpen} onOpenChange={setPopupOpen}>
      <Popover.Anchor asChild>
        <StyledComboboxInputContainer
          aria-invalid={invalid}
          onBlur={() => setFocused(false)}
          onFocus={() => setFocused(true)}
        >
          {multiple &&
            selectedOptions.map((option) => (
              <ComboboxChip key={option.value}>
                {option.label}
                <ComboboxChipRemove onClick={handleSelectOption(option)} />
              </ComboboxChip>
            ))}

          <ComboboxInput
            listboxId={listBoxId.current}
            id={inputId}
            value={searchValue}
            onChange={(v) => {
              setSearchValue(v.target.value);
              setPopupOpen(true);
            }}
            expanded={popupOpen}
          />

          {clearable && <ComboboxClear />}
          <ComboboxTrigger
            onClick={() => {
              setPopupOpen(true);
            }}
          />
        </StyledComboboxInputContainer>
      </Popover.Anchor>

      <ComboboxPopover>
        <ComboboxList
          id={listBoxId.current}
          empty={filteredOptions.length <= 0}
          multiple={multiple}
        >
          {filteredOptions.map((option) => (
            <ComboboxItem
              key={option.value}
              value={option.value}
              selected={selectedValues.includes(option.value)}
              highlighted={filteredOptions[activeElementIndex] === option}
              onClick={handleSelectOption(option)}
            >
              {option.label}{" "}
              {selectedValues.includes(option.value) && <IconCheck />}
            </ComboboxItem>
          ))}

          {filteredOptions.length === 0 && <StyledComboboxEmpty />}
        </ComboboxList>
      </ComboboxPopover>
    </Popover.Root>
  );
};
