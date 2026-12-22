import { useQueries, useQuery } from "@tanstack/react-query"
import { useSession } from "~/hooks/app/useSession"
import { getRaidHubApi } from "~/services/raidhub/common"
import { RaidHubError } from "./RaidHubError"
import { type RaidHubPlayerProfileResponse } from "./types"

export function useRaidHubPlayers(
    membershipIds: string[],
    opts?: {
        enabled?: boolean
    }
) {
    const session = useSession()

    const authHeaders: HeadersInit = session.data?.raidHubAccessToken?.value
        ? {
              Authorization: `Bearer ${session.data.raidHubAccessToken.value}`
          }
        : {}

    const queries = useQueries({
        queries: membershipIds.map(membershipId => ({
            queryFn: () =>
                getRaidHubApi(
                    "/player/{membershipId}/profile",
                    { membershipId: membershipId },
                    null,
                    {
                        headers: authHeaders,
                        // Totals change every few seconds while a profile loads, so check with the API
                        cache: "no-cache"
                    }
                ).then(res => res.response),
            queryKey: ["raidhub", "player", membershipId] as const,
            // A first visit to a profile makes the API crawl it from Bungie, so a not-found profile is
            // checked again every few seconds for about a minute instead of staying not found.
            refetchInterval: (
                _data: RaidHubPlayerProfileResponse | undefined,
                query: { state: { error: unknown; errorUpdateCount: number } }
            ) =>
                isNotFound(query.state.error) && query.state.errorUpdateCount < NOT_FOUND_RECHECKS
                    ? NOT_FOUND_RECHECK_MS
                    : false
        })),
        ...opts,
        ...(session.status === "loading" ? { enabled: false } : {})
    })

    const players = queries
        .map(q => q.data)
        .filter((data): data is RaidHubPlayerProfileResponse => !!data)
    const isLoading = queries.some(q => q.isLoading)

    return {
        refetch: () => queries.forEach(q => q.refetch()),
        players,
        isLoading,
        errors: queries.map(q => q.error)
    }
}

const NOT_FOUND_RECHECK_MS = 5_000
const NOT_FOUND_RECHECKS = 12

const isNotFound = (error: unknown) =>
    error instanceof RaidHubError && error.errorCode === "PlayerNotFoundError"

export const useRaidHubPlayer = (
    membershipId: string,
    opts?: {
        enabled?: boolean
    }
) => {
    const session = useSession()

    const authHeaders: HeadersInit = session.data?.raidHubAccessToken?.value
        ? {
              Authorization: `Bearer ${session.data.raidHubAccessToken.value}`
          }
        : {}

    return useQuery<RaidHubPlayerProfileResponse, RaidHubError>({
        queryFn: () =>
            getRaidHubApi("/player/{membershipId}/profile", { membershipId: membershipId }, null, {
                headers: authHeaders,
                cache: "no-cache"
            }).then(res => res.response),
        queryKey: ["raidhub", "player", membershipId] as const,
        ...opts
    })
}
