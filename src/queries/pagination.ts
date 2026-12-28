export type Paginated<T> = T & {
  limit: number | null;
  offset: number | null;
};

export type Searchable<T> = T & {
  search: string | null;
};
