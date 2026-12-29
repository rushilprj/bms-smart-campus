// A Supabase project can cap result sizes below the requested page size.
// Advance by the number actually received and stop at the exact count.
export async function studentPages<T>(
  query: (start: number, end: number) => PromiseLike<{
    data: T[] | null
    count: number | null
    error: unknown
  }>
) {
  const data: T[] = []
  let total: number | null = null
  do {
    const page = await query(data.length, data.length + 499)
    if (page.error) throw page.error
    if (page.count === null) throw new Error('Student count unavailable')
    if (total !== null && total !== page.count) throw new Error('Student list changed')
    total = page.count
    if (!page.data?.length && data.length < total) throw new Error('Student page unavailable')
    data.push(...(page.data ?? []))
  } while (data.length < total)
  return { data, error: null }
}
