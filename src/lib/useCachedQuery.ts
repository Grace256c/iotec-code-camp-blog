import { useQuery, type OptionalRestArgsOrSkip } from 'convex/react'
import { getFunctionName, type FunctionArgs, type FunctionReference, type FunctionReturnType } from 'convex/server'

export interface UseCachedQueryOptions {
  gcTimeMs?: number
  keepPreviousData?: boolean
}

export function buildConvexQueryKey<Query extends FunctionReference<'query'>>(
  query: Query, args: FunctionArgs<Query>,
): string {
  return `${getFunctionName(query)}::${JSON.stringify(args)}`
}

/**
 * Use Convex's identity-aware reactive cache. Retaining private results in a
 * module-level map can show a previous viewer's data after an account change.
 * Keep the upstream call signature so table/editor consumers stay compatible.
 */
export function useCachedQuery<Query extends FunctionReference<'query'>>(
  query: Query,
  args: FunctionArgs<Query> | 'skip',
  _options?: UseCachedQueryOptions,
): FunctionReturnType<Query> | undefined {
  void _options
  return useQuery(query, ...([args] as OptionalRestArgsOrSkip<Query>))
}
