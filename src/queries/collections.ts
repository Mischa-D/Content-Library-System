import { commands } from "@/bindings.ts";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

const GET_COLLECTIONS_QUERY_KEY = "collections";

export const useGetCollectionsQuery = () => {
  const queryClient = useQueryClient();

  return {
    ...useQuery({
      queryKey: [GET_COLLECTIONS_QUERY_KEY],
      queryFn: () => commands.getCollections(),
    }),
    invalidate: () =>
      queryClient.invalidateQueries({ queryKey: [GET_COLLECTIONS_QUERY_KEY] }),
  };
};

export const useCreateCollectionMutation = () =>
  useMutation({
    mutationFn: ({ name }: { name: string }) => commands.createCollection(name),
  });
