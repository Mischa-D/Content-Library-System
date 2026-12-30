import { Label } from "radix-ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog.tsx";
import { Input } from "../ui/input.tsx";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { SelectInput, SelectItem } from "../ui/composed/selectInput.tsx";
import { useGetCollectionsQuery } from "@/queries/collections.ts";
import { isOk } from "@/queries/queryGuards.ts";
import {
  AutocompleteInput,
  AutocompleteOption,
} from "../ui/composed/autocompleteInput.tsx";
import { Button, ButtonVariant } from "../ui/button.tsx";
import { Combined, Validator } from "@/utils/validation/validators.ts";
import {
  NonEmptyInput,
  NonEmptySelect,
} from "@/utils/validation/nonEmptyValidator.ts";
import { UrlString } from "@/utils/validation/urlValidator.ts";
import { useCreateItemMutation, useResetItemPages } from "@/queries/items.ts";
import { useGetTagsQueryInfinite } from "@/queries/tags.ts";

interface ItemCreateDialogProps {
  setOpen: (open: boolean) => void;
}

export const ItemCreateDialog = ({ setOpen }: ItemCreateDialogProps) => {
  const { data: collectionsData } = useGetCollectionsQuery({ search: null });
  const tagsQuery = useGetTagsQueryInfinite({ search: null });

  const resetItemPages = useResetItemPages();
  const { mutate: createItem } = useCreateItemMutation();

  const [collectionId, setCollectionId] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (collectionId) return;
    if (!isOk(collectionsData)) return;

    const firstCollection = collectionsData.data[0];
    if (!firstCollection) return;

    setCollectionId(firstCollection.id.toString());
  }, [collectionsData]);

  const collectionItems: SelectItem[] | undefined = useMemo(() => {
    if (!isOk(collectionsData)) return;

    return collectionsData.data.map((collection) => ({
      label: collection.name,
      value: collection.id.toString(),
    }));
  }, [collectionsData]);

  const tagOptions: AutocompleteOption[] | undefined = useMemo(
    () =>
      tagsQuery.data?.map((tag) => ({
        label: tag.name,
        value: tag.name,
      })),
    [tagsQuery.data],
  );

  const onCreate = () => {
    createItem(
      { url, tags, collection: Number(collectionId) },
      {
        onSuccess: () => {
          resetItemPages();
          setOpen(false);
        },
      },
    );
  };

  const fieldValidation =
    (...validate: Validator[]) =>
    (id: string) =>
    (value: any) => {
      const validateCombined = Combined(...validate);
      setErrors({ ...errors, [id]: validateCombined(value) ?? "" });
    };

  return (
    <Dialog open onOpenChange={setOpen}>
      <DialogContent style={{ width: "80%", margin: "20px" }}>
        <DialogHeader>
          <DialogTitle>Insert New Item</DialogTitle>
          <DialogDescription>
            Create a new gallery item and choose the collection it gets inserted
            into.
          </DialogDescription>
        </DialogHeader>
        <LabeledInput
          label="URL"
          validation={fieldValidation(NonEmptyInput("URL"), UrlString("URL"))}
          errors={errors}
          required
          renderInput={(id, validate) => (
            <Input
              aria-invalid={!!errors[id]}
              id={id}
              value={url}
              onChange={(e) => {
                validate(e.target.value);
                setUrl(e.target.value);
              }}
            />
          )}
        />
        <LabeledInput
          label="Item Name"
          errors={errors}
          renderInput={(id) => (
            <Input
              aria-invalid={!!errors[id]}
              id={id}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
              }}
            />
          )}
        />
        <LabeledInput
          label="Collection"
          validation={fieldValidation(NonEmptySelect("Collection"))} // TODO: prefill this with current collection then this doesn't need validation/required flag
          errors={errors}
          renderInput={(id, validate) => (
            <SelectInput
              id={id}
              items={collectionItems ?? items}
              placeholder="Select which collection this belongs to"
              invalid={!!errors[id]}
              selectProps={{
                value: collectionId ?? "",
                onValueChange(value) {
                  validate(value);
                  setCollectionId(value);
                },
              }}
            />
          )}
        />
        <LabeledInput
          label="Tag"
          errors={errors}
          renderInput={(id) => (
            <AutocompleteInput
              inputId={id}
              value={tags}
              onValueChange={setTags}
              options={tagOptions ?? []} // TODO: integrate infinite query loading of the options
              freeSolo
              multiple={true}
            />
          )}
        />
        <DialogFooter>
          <Button
            variant={ButtonVariant.Outline}
            onClick={() => setOpen(false)}
          >
            Close
          </Button>
          <Button
            onClick={onCreate}
            disabled={
              !url || Object.values(errors).filter((v) => v).length != 0
            }
          >
            Insert
          </Button>
        </DialogFooter>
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
  renderInput: (id: string, validate: FieldValidation) => ReactNode;
  errors: Record<string, string>;
  validation?: Validation;
  required?: boolean;
}

type FieldValidation = (value: any) => void;
type Validation = (id: string) => FieldValidation;

const LabeledInput = ({
  label,
  renderInput,
  errors,
  validation,
  required,
}: LabeledControlledInputProps) => {
  const id = label.toLowerCase().replace(/\s+/g, "-");
  const fieldValidation = validation ? validation(id) : () => {};

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Label.Root htmlFor={id}>
        {label}
        {required && " *"}
      </Label.Root>
      {renderInput(id, fieldValidation)}
      {!!errors[id] && (
        <span style={{ color: "var(--destructive)" }}>{errors[id]}</span>
      )}
    </div>
  );
};
