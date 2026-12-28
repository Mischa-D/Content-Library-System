import { CollectionCard } from "@/components/containers/CollectionCard.tsx";
import {
  useDebounce,
  useDebouncedValue,
} from "@/components/hooks/useDebounce.ts";
import { ErrorIndicator } from "@/components/indicators/ErrorIndicator.tsx";
import { LoadingIndicator } from "@/components/indicators/LoadingIndicator.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import {
  useCreateCollectionMutation,
  useGetCollectionsQuery,
} from "@/queries/collections.ts";
import { isOk, queryError } from "@/queries/queryGuards.ts";
import { useState } from "react";

export const Collections = () => {
  const [searchName, setSearchName] = useState<string>("");
  const debouncedSearchName = useDebouncedValue(searchName, 600);

  const { status, data, error, invalidate } = useGetCollectionsQuery({
    search: debouncedSearchName,
  });
  const { mutate } = useCreateCollectionMutation();

  const compositeError = queryError({ data, status, error });

  const createCollection = () => {
    if (!searchName) return;

    mutate(
      { name: searchName },
      {
        onSuccess: () => {
          invalidate();
          setSearchName("");
        },
      },
    );
  };

  return (
    <>
      <div
        style={{
          flexDirection: "column",
          display: "flex",
          justifyContent: "space-evenly",
          alignItems: "center",
          height: "30svh",
          gap: 32,
        }}
      >
        <h1>Collections</h1>
        <span
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <Input
            placeholder="Search your Collections..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
          />
          <Button
            disabled={
              !searchName ||
              !!compositeError ||
              (isOk(data) && data.data.length != 0) // TODO: reenable once BE supports search (create if none found)
            }
            onClick={createCollection}
          >
            Create
          </Button>
        </span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          alignItems: "center",
        }}
      >
        <ErrorIndicator error={compositeError} />
        {status == "pending" && <LoadingIndicator />}
        {isOk(data) &&
          data.data.map((item) => (
            <CollectionCard collection={item}></CollectionCard>
          ))}
        <CollectionCard
          collection={{
            name: "Foobar Collection",
            id: 1028470,
            description:
              "A foobar collection containing lots of foo and bar elements",
            item_count: 20,
          }}
        />
      </div>
    </>
  );
};
