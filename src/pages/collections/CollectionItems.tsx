import { ItemDto } from "@/bindings.ts";
import { ItemCard } from "@/components/containers/ItemCard";
import { InfiniteQueryLoader } from "@/components/InfiniteQueryLoader.tsx";
import { ItemCreateDialog } from "@/components/modals/ItemCreateDialog.tsx";
import { Button, ButtonVariant } from "@/components/ui/button.tsx";
import { useTheme } from "@/providers/theme.tsx";
import { useGetItemsQueryInfinite } from "@/queries/items.ts";
import { useState } from "react";
import { useParams } from "react-router";

export const CollectionItems = () => {
  const { collectionId } = useParams();
  const collectionIdNum = collectionId ? parseInt(collectionId) : null;
  const { breakpoints } = useTheme();
  const [createDialog, setCreateDialog] = useState(false);

  let itemsQuery = useGetItemsQueryInfinite({
    collection_id: collectionIdNum,
    tags: [],
    search: null,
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
        {itemsQuery.data?.map((item) => <ItemCard item={item} />)}
        <InfiniteQueryLoader query={itemsQuery}/>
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
      {createDialog && <ItemCreateDialog setOpen={setCreateDialog} />}
    </div>
  );
};
