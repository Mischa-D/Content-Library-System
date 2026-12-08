import { ItemCard } from "@/components/containers/ItemCard";
import { ErrorIndicator } from "@/components/indicators/ErrorIndicator.tsx";
import { LoadingIndicator } from "@/components/indicators/LoadingIndicator.tsx";
import { useTheme } from "@/providers/theme.tsx";
import { useGetItemsQuery } from "@/queries/items.ts";
import { useParams } from "react-router";

export const CollectionItems = () => {
  const { collectionId } = useParams();
  const collectionIdNum = collectionId ? parseInt(collectionId) : null;
  const { breakpoints } = useTheme();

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
        {status == "error" && <ErrorIndicator error={error!} />}
        {data?.status == "error" && <ErrorIndicator error={data.error} />}
        {status == "pending" && <LoadingIndicator />}
        {data &&
          data.status == "ok" &&
          data.data.map((item) => <ItemCard item={item} />)}
      </div>
    </div>
  );
};
