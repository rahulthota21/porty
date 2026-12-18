import { queryOptions } from "@tanstack/react-query";

import { getBeyond, getDesigns, getFavList, getPost, getPosts } from "./site.functions";

const staleTime = 60_000;

export const beyondQuery = queryOptions({
  queryKey: ["beyond"],
  queryFn: () => getBeyond(),
  staleTime,
});
export const designsQuery = queryOptions({
  queryKey: ["beyond", "designs"],
  queryFn: () => getDesigns(),
  staleTime,
});
export const postsQuery = queryOptions({
  queryKey: ["beyond", "posts"],
  queryFn: () => getPosts(),
  staleTime,
});
export const listQuery = (slug: string) =>
  queryOptions({
    queryKey: ["beyond", "list", slug],
    queryFn: () => getFavList({ data: { slug } }),
    staleTime,
  });
export const postQuery = (slug: string) =>
  queryOptions({
    queryKey: ["beyond", "post", slug],
    queryFn: () => getPost({ data: { slug } }),
    staleTime,
  });
