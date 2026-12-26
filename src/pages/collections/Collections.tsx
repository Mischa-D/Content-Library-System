import { CollectionCard } from "@/components/containers/CollectionCard.tsx";
import { useDebounce } from "@/components/hooks/useDebounce.ts";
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
  const { status, data, error } = useGetCollectionsQuery();
  const { mutate: createCollection } = useCreateCollectionMutation();

  const compositeError = queryError({ data, status, error });
  const [searchName, setSearchName] = useState<string>();
  const debouncedSearchName = useDebounce(() => {
    console.log("search for", searchName);
  }, 600); // TODO: add search by name to collections commands

  return (
    <div
      style={{
        flexDirection: "column",
        display: "flex",
        alignItems: "center",
        height: "100svh",
        gap: 32,
      }}
    >
      <h1>Collections</h1>
      <span style={{ marginTop: "10svh", display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Input
          placeholder="Search your Collections..."
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        ></Input>
        <Button
          disabled={
            !searchName ||
            !!compositeError ||
            (isOk(data) && data.data.length != 0)
          }
          onClick={() => {
            searchName && createCollection({ name: searchName });
          }}
        >
          Create
        </Button>
      </span>
      <ErrorIndicator error={compositeError} />
      {status == "pending" && <LoadingIndicator />}
      {isOk(data) && data.data.map((item) => item.name)}
      <CollectionCard
        collection={{
          name: "Foobar Collection",
          id: 1028470,
          description:
            "A foobar collection containing lots of foo and bar elements",
          item_count: 20,
        }}
      ></CollectionCard>
    </div>
  );
};
