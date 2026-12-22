import { Collection } from "@discordjs/collection"
import {
    useQueries,
    useQuery,
    useQueryClient,
    type Query,
    type UseQueryOptions
} from "@tanstack/react-query"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useSession } from "~/hooks/app/useSession"
import { getRaidHubApi } from "./common"
import { type RaidHubInstanceForPlayer, type RaidHubPlayerHistoryResponse } from "./types"

async function getActivities({
    membershipId,
    cursor,
    bearerToken
}: {
    membershipId: string
    cursor?: string
    bearerToken?: string
}) {
    const authHeaders: HeadersInit = bearerToken
        ? {
              Authorization: `Bearer ${bearerToken}`
          }
        : {}

    const response = await getRaidHubApi(
        "/player/{membershipId}/history",
        { membershipId },
        { cursor, count: cursor ? 2000 : 250 },
        {
            headers: authHeaders,
            // Revalidate with the API instead of reusing the browser's HTTP cache: older pages change while
            // backfills and missed-PGCR retries store runs, and a cached page hid newly stored clears.
            cache: "no-cache"
        }
    )
    return response.response
}

const useCreateQuery = <T = RaidHubPlayerHistoryResponse>(
    opts?: UseQueryOptions<RaidHubPlayerHistoryResponse, Error, T>
) => {
    const session = useSession()

    return useCallback(
        (
            membershipId: string,
            cursor?: string,
            overrides: UseQueryOptions<RaidHubPlayerHistoryResponse, Error, T> = {}
        ): UseQueryOptions<RaidHubPlayerHistoryResponse, Error, T> => ({
            queryKey: ["raidhub", "player", "activities", membershipId, cursor ?? ""] as const,
            queryFn: () =>
                getActivities({
                    membershipId,
                    cursor,
                    bearerToken: session.data?.raidHubAccessToken?.value
                }),
            refetchIntervalInBackground: false,
            retry: false,
            ...opts,
            ...overrides,
            ...(session.status === "loading" ? { enabled: false } : {})
        }),
        [opts, session.data?.raidHubAccessToken?.value, session.status]
    )
}

export const useRaidHubActivtiesFirstPage = <T = RaidHubPlayerHistoryResponse>(
    membershipId: string,
    opts?: UseQueryOptions<RaidHubPlayerHistoryResponse, Error, T>
) => {
    const createQuery = useCreateQuery(opts)

    return useQuery(createQuery(membershipId))
}
/**
 * @returns The activities of all memberships in reverse chronological order
 */
export const useRaidHubActivities = (
    membershipIds: string[],
    opts?: {
        enabled?: boolean
    }
): {
    refresh: () => void
    activities: Collection<string, RaidHubInstanceForPlayer>
    isLoading: boolean
} => {
    const queryClient = useQueryClient()
    // Collection of membership IDs and their cursors
    const [cursors, setCursors] = useState(() => new Collection<string, Set<string>>())

    const createQuery = useCreateQuery(opts)

    const handleSuccessfulFirstPage = useCallback((data: RaidHubPlayerHistoryResponse) => {
        setCursors(oldCursors => {
            // Clear the old cursors
            oldCursors.get(data.membershipId)?.clear()
            return oldCursors
                .clone()
                .set(data.membershipId, new Set(data.nextCursor ? [data.nextCursor] : []))
        })
    }, [])

    const updateCursors = useCallback((data: RaidHubPlayerHistoryResponse) => {
        const { membershipId, nextCursor } = data
        if (!nextCursor) return

        setCursors(oldCursors => {
            const membershipCursors = oldCursors.get(membershipId)
            if (membershipCursors?.has(nextCursor)) return oldCursors

            const newCursors = oldCursors.clone()
            if (!membershipCursors) {
                newCursors.set(membershipId, new Set([nextCursor]))
            } else {
                newCursors.get(membershipId)!.add(nextCursor)
            }
            return newCursors
        })
    }, [])

    const allQueryOptions = useMemo(() => {
        const primaryQueries = membershipIds.map(membershipId =>
            createQuery(membershipId, undefined, {
                keepPreviousData: true,
                staleTime: 150_000,
                refetchInterval: 300_000,
                refetchIntervalInBackground: false,
                refetchOnWindowFocus: true,
                refetchOnReconnect: true,
                onSuccess: handleSuccessfulFirstPage
            })
        )
        const additionalQueries = cursors.map((cursors, membershipId) =>
            Array.from(cursors).map(c =>
                createQuery(membershipId, c, {
                    // Older pages still change while history is backfilled, so they are refetched when stale.
                    staleTime: 300_000,
                    refetchOnWindowFocus: false,
                    refetchOnReconnect: false,
                    onSuccess: updateCursors
                })
            )
        )
        return [...primaryQueries, ...additionalQueries.flat()]
    }, [membershipIds, cursors, createQuery, handleSuccessfulFirstPage, updateCursors])

    const queries = useQueries({
        queries: allQueryOptions
    })

    useEffect(() => {
        queries.forEach(query => {
            if (query.data) {
                updateCursors(query.data)
            }
        })
    }, [queries, updateCursors])

    const isLoading =
        queries.length === 0 || queries.slice(0, membershipIds.length).some(q => q.isLoading)

    // Cursor pages that are still loading must not hide the pages already fetched, so only
    // first-page loading empties the list. Page arrays keep their identity until the query data
    // changes, which lets the merged collection be reused across unrelated renders.
    const pages = isLoading ? [] : queries.map(q => q.data?.activities)
    // A refetched first page can point at a new older page. Until that page arrives the previous, longer list stays,
    // so totals and graphs do not drop and jump back.
    const playersKey = membershipIds.join()
    const isWaitingForOlderPage =
        !isLoading && queries.slice(membershipIds.length).some(q => q.isLoading)
    const mergedRef = useRef<{
        playersKey: string
        pages: typeof pages
        activities: Collection<string, RaidHubInstanceForPlayer>
    } | null>(null)
    const isUnchanged =
        mergedRef.current?.playersKey === playersKey &&
        mergedRef.current.pages.length === pages.length &&
        pages.every((page, i) => page === mergedRef.current?.pages[i])
    const keepsPrevious =
        isWaitingForOlderPage &&
        mergedRef.current?.playersKey === playersKey &&
        mergedRef.current.activities.size > pages.reduce((sum, p) => sum + (p?.length ?? 0), 0)
    if (!mergedRef.current || !(isUnchanged || keepsPrevious)) {
        mergedRef.current = {
            playersKey,
            pages,
            activities: new Collection(
                pages
                    .flatMap(page => page ?? [])
                    .map(a => ({ a, completedAt: Date.parse(a.dateCompleted) }))
                    .sort((x, y) => y.completedAt - x.completedAt)
                    .map(({ a }) => [a.instanceId, a])
            )
        }
    }
    const activities = mergedRef.current.activities

    return useMemo(
        () => ({
            refresh: () => {
                // Every page of these players, cursor pages included, so a refresh shows newly stored older runs
                const predicate = (query: Query) => {
                    return (
                        query.queryKey[0] === "raidhub" &&
                        query.queryKey[1] === "player" &&
                        query.queryKey[2] === "activities" &&
                        membershipIds.includes(query.queryKey[3] as string)
                    )
                }

                void Promise.all([
                    // Resetting will set the status to loading
                    queryClient.resetQueries({
                        predicate
                    }),
                    queryClient.refetchQueries({
                        predicate
                    })
                ])
            },
            activities,
            isLoading
        }),
        [membershipIds, activities, isLoading, queryClient]
    )
}
