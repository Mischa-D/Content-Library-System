import { ItemCard } from "@/components/containers/ItemCard";
import { ErrorIndicator } from "@/components/indicators/ErrorIndicator.tsx";
import { LoadingIndicator } from "@/components/indicators/LoadingIndicator.tsx";
import { ItemCreateDialog } from "@/components/modals/ItemCreateDialog.tsx";
import { Button, ButtonVariant } from "@/components/ui/button.tsx";
import { useTheme } from "@/providers/theme.tsx";
import { useGetItemsQuery } from "@/queries/items.ts";
import { isOk, queryError } from "@/queries/queryGuards.ts";
import { useState } from "react";
import { useParams } from "react-router";

export const CollectionItems = () => {
  const { collectionId } = useParams();
  const collectionIdNum = collectionId ? parseInt(collectionId) : null;
  const { breakpoints } = useTheme();
  const [createDialog, setCreateDialog] = useState(false);

  let { status, data, error } = useGetItemsQuery({
    collection_id: collectionIdNum,
    tags: [],
    search: null,
    page: 1,
    page_size: 20,
  });

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexDirection: "column",
        gap: 32,
      }}
    >
      Collection {collectionId} items
      <div
        style={{
          width: "100%",
          maxWidth: breakpoints.md ? "720px" : "100%",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <ErrorIndicator error={queryError({ data, status, error })} />
        {status == "pending" && <LoadingIndicator />}
        {isOk(data) && data.data.map((item) => <ItemCard item={item} />)}
      </div>
      <Button
        variant={ButtonVariant.Secondary}
        style={{ position: "fixed", bottom: "10px", right: "20px" }}
        onClick={() => {
          setCreateDialog(true);
        }}
      >
        Add Item
      </Button>
      <ItemCreateDialog open={createDialog} setOpen={setCreateDialog} />
    </div>
  );
};
