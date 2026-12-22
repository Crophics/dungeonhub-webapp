import { StatusLabel, Tag } from "~/models/tag"
import { LOWMAN_MAX_PLAYERS, isWithinFireteam } from "./fireteam"
import { isMasterVersion } from "./versions"

export type TaggableActivity = {
    completed: boolean
    playerCount: number
    fresh: boolean | null
    flawless: boolean | null
    versionId: number
    isContest?: boolean
    isDayOne?: boolean
}

/**
 * The lowman tag for a completed run, or null. Lowman tags need at most two players (D3), so runs with more
 * players than a fireteam can never earn one.
 */
export const getLowmanTag = (
    activity: Pick<TaggableActivity, "completed" | "playerCount" | "flawless">
): Tag | null => {
    if (!activity.completed || activity.playerCount > LOWMAN_MAX_PLAYERS) return null
    if (activity.playerCount === 1) return activity.flawless ? Tag.SOLO_FLAWLESS : Tag.SOLO
    if (activity.playerCount === 2) return activity.flawless ? Tag.DUO_FLAWLESS : Tag.DUO
    return null
}

/**
 * Achievement tags in display order. Flawless is credited at any player count (D3); Contest and Day One are team
 * placements, so runs with more players than a fireteam never show them.
 */
export const getAchievementTags = (activity: TaggableActivity): Tag[] => {
    const tags: Tag[] = []
    const lowman = getLowmanTag(activity)
    if (lowman) {
        tags.push(lowman)
    } else if (activity.completed && activity.flawless) {
        tags.push(Tag.FLAWLESS)
    }
    if (isMasterVersion(activity.versionId)) {
        tags.push(Tag.MASTER)
    }
    if (isWithinFireteam(activity.playerCount)) {
        if (activity.isContest) tags.push(Tag.CONTEST)
        else if (activity.isDayOne) tags.push(Tag.DAY_ONE)
    }
    return tags
}

/**
 * Neutral status of a completed run: Checkpoint when it did not start fresh, Full when it started fresh but was not
 * flawless. Runs with unknown freshness (pre-Haunted, D1) get no label.
 */
export const getStatusLabel = (
    activity: Pick<TaggableActivity, "completed" | "fresh" | "flawless">
): StatusLabel | null => {
    if (!activity.completed) return null
    if (activity.fresh === false) return StatusLabel.CHECKPOINT
    if (activity.fresh === true && !activity.flawless) return StatusLabel.FULL
    return null
}
