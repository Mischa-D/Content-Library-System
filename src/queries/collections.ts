import { commands } from "@/bindings.ts";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Searchable } from "./pagination.ts";

const GET_COLLECTIONS_QUERY_KEY = "collections";

export const useGetCollectionsQuery = ({search}: Searchable<{}>) => {
  const queryClient = useQueryClient();

  return {
    ...useQuery({
      queryKey: [GET_COLLECTIONS_QUERY_KEY, search ?? ""],
      queryFn: () => commands.getCollections(search ?? null),
    }),
    invalidate: () =>
      queryClient.invalidateQueries({ queryKey: [GET_COLLECTIONS_QUERY_KEY] }),
  };
};

export const useCreateCollectionMutation = () =>
  useMutation({
    mutationFn: ({ name }: { name: string }) => commands.createCollection(name),
  });
