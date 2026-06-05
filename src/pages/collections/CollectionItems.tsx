import { useParams } from "react-router";

export const CollectionItems = () => {
  const { collectionId } = useParams();

  return <div>Collection {collectionId} items</div>;
};
