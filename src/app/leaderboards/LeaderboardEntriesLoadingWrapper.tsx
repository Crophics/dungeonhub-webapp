import { LeaderboardEntries } from "./LeaderboardEntries"
import { LeaderboardEntriesLoading } from "./LeaderboardEntriesLoading"
import { type UseLeaderboardResult } from "./useLeaderboard"

export const LeaderboardEntriesLoadingWrapper = ({
    icons,
    ...query
}: UseLeaderboardResult & { icons?: Record<number, JSX.Element> }) => {
    // Not isFetching: server-rendered data older than staleTime refetches on the first client render, and showing the
    // loading rows there would not match the server's HTML (hydration error)
    if (query.isLoading) {
        return <LeaderboardEntriesLoading />
    } else {
        return <LeaderboardEntries entries={query.data ?? []} icons={icons} />
    }
}
