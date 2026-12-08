import { commands } from "@/bindings.ts";
import { useQuery } from "@tanstack/react-query";

export const useGetCollectionsQuery = () =>
  useQuery({
    queryKey: ["collections"],
    queryFn: () => commands.getCollections(),
  });
