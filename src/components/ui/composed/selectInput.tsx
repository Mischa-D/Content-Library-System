import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../select.tsx";

export interface SelectItem {
  label: string;
  value: string;
}

interface SelectInputProps {
  id: string;
  items: SelectItem[];
  placeholder: string;
  selectProps?: React.ComponentProps<typeof Select>;
  invalid?: boolean;
}

export const SelectInput = ({
  id,
  items,
  selectProps,
  placeholder,
  invalid,
}: SelectInputProps) => {
  return (
    <Select {...selectProps}>
      <SelectTrigger id={id} style={{ width: "100%" }} aria-invalid={invalid}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
