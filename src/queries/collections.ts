import { commands } from "@/bindings.ts";
import { useMutation, useQuery } from "@tanstack/react-query";

export const useGetCollectionsQuery = () =>
  useQuery({
    queryKey: ["collections"],
    queryFn: () => commands.getCollections(),
  });

export const useCreateCollectionMutation = () =>
  useMutation({
    mutationFn: ({ name }: { name: string }) => commands.createCollection(name),
  });
