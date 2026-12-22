import { useMemo } from "react"
import { getAchievementTags } from "~/lib/activity/tags"
import { Tag } from "~/models/tag"
import { usePGCRContext } from "./ClientStateManager"

/** Achievement tags for the PGCR header. The version (Master, Contest, Rite of the Nine) has its own badge. */
export const usePGCRTags = () => {
    const { data: activity } = usePGCRContext()

    return useMemo(() => {
        if (!activity) return []

        return getAchievementTags(activity)
            .filter(tag => tag !== Tag.MASTER)
            .map(tag => ({
                tag,
                placement:
                    tag === Tag.CONTEST || tag === Tag.DAY_ONE ? activity.leaderboardRank : null
            }))
    }, [activity])
}
