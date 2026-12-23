import { Label } from "radix-ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog.tsx";
import { Input } from "../ui/input.tsx";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { SelectInput, SelectItem } from "../ui/composed/selectInput.tsx";
import { useGetCollectionsQuery } from "@/queries/collections.ts";
import { isOk } from "@/queries/queryGuards.ts";
import { AutocompleteInput } from "../ui/composed/autocompleteInput.tsx";

interface ItemCreateDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const ItemCreateDialog = ({ open, setOpen }: ItemCreateDialogProps) => {
  const { data } = useGetCollectionsQuery();
  const [collectionId, setCollectionId] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    if (collectionId) return;
    if (!isOk(data)) return;

    const firstCollection = data.data[0];
    if (!firstCollection) return;

    setCollectionId(firstCollection.id.toString());
  }, [data]);

  const collectionItems: SelectItem[] | undefined = useMemo(() => {
    if (!isOk(data)) return;

    return data.data.map((collection) => ({
      label: collection.name,
      value: collection.id.toString(),
    }));
  }, [data]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent style={{ width: "80%", margin: "20px" }}>
        <DialogHeader>
          <DialogTitle>Insert New Item</DialogTitle>
          <DialogDescription>
            Create a new gallery item and choose the collection it gets inserted
            into.
          </DialogDescription>
        </DialogHeader>
        <LabeledInput
          label="Item Title"
          renderInput={(id) => <Input id={id} />}
        />
        <LabeledInput
          label="Collection"
          renderInput={(id) => (
            <SelectInput
              id={id}
              items={collectionItems ?? items}
              placeholder="Select which collection this belongs to"
              selectProps={{
                value: collectionId ?? "",
                onValueChange(value) {
                  setCollectionId(value);
                },
              }}
            />
          )}
        />
        <LabeledInput
          label="Tag"
          renderInput={(id) => (
            <AutocompleteInput
              inputId={id}
              value={tags}
              onValueChange={setTags}
              options={[
                { value: "cool", label: "This is cool" },
                { value: "bad", label: "Too bad" },
                { value: "meh", label: "Meh" },
              ]}
              multiple={true}
            />
          )}
        />
      </DialogContent>
    </Dialog>
  );
};

const items: SelectItem[] = [
  { label: "Collection 1", value: "1" },
  { label: "Collection 2", value: "2" },
  { label: "Collection 3", value: "3" },
];

interface LabeledControlledInputProps {
  label: string;
  renderInput: (id: string) => ReactNode;
}

const LabeledInput = ({ label, renderInput }: LabeledControlledInputProps) => {
  const id = label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Label.Root htmlFor={id}>{label}</Label.Root>
      {renderInput(id)}
    </div>
  );
};
