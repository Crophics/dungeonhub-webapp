import { StatusLabel } from "~/models/tag"
import { getAchievementTags, getStatusLabel } from "./tags"
import { DungeonVersion, isRiteOfTheNineVersion } from "./versions"

export type ActivityDisplayInput = {
    activityId: number
    playerCount: number
    fresh: boolean | null
    flawless: boolean | null
    versionId: number
    isContest: boolean
    isDayOne?: boolean
    completed: boolean
}

export type ActivityDisplayContext = {
    getActivityString: (activityId: number) => string
    getVersionString: (versionId: number) => string
    getCheckpointName: (activityId: number) => string | null
}

export type ActivityDisplayParts = {
    title: string
    /** Version shown next to the title: Rite of the Nine tiers and any non-Standard version without its own tag. */
    versionLabel: string | null
    /** Achievement tags, then the Rite of the Nine tier when the title is hidden, then a neutral status label. */
    tags: string[]
    /** Final-encounter name, for describing a Checkpoint label. */
    checkpointName: string | null
}

/** Master and Contest are achievement tags, and Standard needs no label. */
const getIntrinsicVersionLabel = (versionId: number, versionName: string): string | null => {
    if (
        versionId === DungeonVersion.Standard ||
        versionId === DungeonVersion.Master ||
        versionId === DungeonVersion.Contest ||
        versionName === "Unknown"
    ) {
        return null
    }
    return versionName
}

export const getActivityDisplayParts = (
    activity: ActivityDisplayInput,
    ctx: ActivityDisplayContext,
    opts?: {
        /** Show the neutral Full label on fresh, non-flawless clears. */
        includeFresh?: boolean
        excludeTitle?: boolean
    }
): ActivityDisplayParts | null => {
    const versionName = ctx.getVersionString(activity.versionId)
    const versionLabel = getIntrinsicVersionLabel(activity.versionId, versionName)

    const tags: string[] = getAchievementTags(activity)
    if (opts?.excludeTitle && versionLabel && isRiteOfTheNineVersion(activity.versionId)) {
        tags.push(versionLabel)
    }
    const status = getStatusLabel(activity)
    if (status === StatusLabel.CHECKPOINT || (status === StatusLabel.FULL && opts?.includeFresh)) {
        tags.push(status)
    }

    const checkpointName =
        status === StatusLabel.CHECKPOINT ? ctx.getCheckpointName(activity.activityId) : null

    if (opts?.excludeTitle) {
        return tags.length > 0 ? { title: "", versionLabel: null, tags, checkpointName } : null
    }

    return {
        title: ctx.getActivityString(activity.activityId),
        versionLabel,
        tags,
        checkpointName
    }
}

export const formatActivityDisplayParts = ({
    title,
    versionLabel,
    tags
}: Pick<ActivityDisplayParts, "title" | "versionLabel" | "tags">): string => {
    const titleText = [title, versionLabel].filter(Boolean).join(" ")

    if (!titleText) {
        return tags.join(" ")
    }
    if (tags.length === 0) {
        return titleText
    }
    return [titleText, ...tags].join(" ")
}
