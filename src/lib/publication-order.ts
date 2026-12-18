/** Respect the editable publication order before using year as a tie-breaker. */
export function orderPublications<
  T extends {
    order: (column: string, options?: { ascending?: boolean; nullsFirst?: boolean }) => T;
  },
>(query: T): T {
  return query
    .order("sort_order", { ascending: true, nullsFirst: false })
    .order("year", { ascending: false, nullsFirst: false });
}
