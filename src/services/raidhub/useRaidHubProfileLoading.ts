import { useQueries } from "@tanstack/react-query"
import { getRaidHubApi } from "./common"
import { type RaidHubPlayerLoadingResponse } from "./types"

const POLL_MS = 3_000
/** The first answers can predate the crawler picking the profile up, so a settled answer is checked again. */
const MIN_POLLS = 4

const isLoadingState = (data: RaidHubPlayerLoadingResponse | undefined) =>
    data?.state === "reading" || data?.state === "loading"

/**
 * How much of the players' histories is still being loaded. Asks every few seconds while the page is visible, until
 * everything is stored.
 */
export const useRaidHubProfileLoading = (membershipIds: string[]) => {
    const queries = useQueries({
        queries: membershipIds.map(membershipId => ({
            queryKey: ["raidhub", "player", "loading", membershipId] as const,
            queryFn: () =>
                getRaidHubApi("/player/{membershipId}/loading", { membershipId }, null, {
                    cache: "no-store"
                }).then(res => res.response),
            refetchInterval: (
                data: RaidHubPlayerLoadingResponse | undefined,
                query: { state: { dataUpdateCount: number; errorUpdateCount: number } }
            ) =>
                isLoadingState(data) ||
                query.state.dataUpdateCount + query.state.errorUpdateCount < MIN_POLLS
                    ? POLL_MS
                    : (false as const),
            refetchIntervalInBackground: false,
            retry: false
        }))
    })

    const loading = queries.map(q => q.data).filter(isLoadingState)
    const secondsLeft = loading.map(l => l?.secondsLeft ?? null)

    return {
        isLoading: loading.length > 0,
        isReading: loading.some(l => l?.state === "reading"),
        runsLeft: loading.reduce((sum, l) => sum + (l?.runsLeft ?? 0), 0),
        /** The slowest of the accounts, or null while any of them is unknown */
        secondsLeft: secondsLeft.some(s => s === null)
            ? null
            : Math.max(0, ...secondsLeft.map(s => s ?? 0))
    }
}
