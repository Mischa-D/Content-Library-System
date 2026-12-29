import { commands } from "@/bindings.ts";
import { Searchable, usePaginatedQuery } from "./pagination.ts";

export const useGetTagsQueryInfinite = ({ search }: Searchable<{}>) =>
  usePaginatedQuery(
    ({ pageParam }) =>
      commands.searchTags({ search, offset: pageParam, limit: 20 }),
    ["tags"],
  );
