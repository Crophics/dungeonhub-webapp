import { notFound } from "next/navigation"
import { getLowmanTag } from "~/lib/activity/tags"
import { DungeonVersion } from "~/lib/activity/versions"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { getRaidHubApi } from "~/services/raidhub/common"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"
import { reactRequestDedupe } from "~/util/react-cache"

export const assertValidPath = (instanceId: string) => {
    if (!/^\d+$/.test(instanceId)) {
        notFound()
    }
}

export const tryPrefetchActivity = reactRequestDedupe((instanceId: string) =>
    getRaidHubApi("/instance/{instanceId}", { instanceId }, null)
        .then(res => res.response)
        .catch(err => {
            if (err instanceof RaidHubError && err.errorCode === "InstanceNotFoundError") {
                return null
            } else {
                throw err
            }
        })
)

export const prefetchActivity = reactRequestDedupe(async (instanceId: string) => {
    const activity = await tryPrefetchActivity(instanceId)
    if (!activity) {
        notFound()
    }

    return activity
})

export const getMetaData = (activity: RaidHubInstanceExtended) => {
    // "Solo Flawless" / "Duo" etc., or "Flawless" for larger fireteams; never a lowman tag above two players.
    const lowmanTag = getLowmanTag(activity)
    const lowmanPrefix = lowmanTag
    const flawlessPrefix = !lowmanTag && activity.completed && activity.flawless ? "Flawless" : null

    const versionPrefix =
        activity.versionId === DungeonVersion.Standard ? null : activity.metadata.versionName

    const activityName = activity.metadata.activityName

    const resultSuffix = activity.completed
        ? activity.fresh === false
            ? "checkpoint cleared on"
            : "completed on"
        : "attempted on"

    const placementSuffix = activity.leaderboardRank ? `#${activity.leaderboardRank}` : null

    const dateCompleted = new Date(activity.dateCompleted)

    const dateString = dateCompleted.toLocaleString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
        timeZone: "America/Los_Angeles",
        timeZoneName: "short"
    })

    const idTitle = [activityName, activity.instanceId].filter(Boolean).join(" ")

    const ogTitle = [
        lowmanPrefix,
        flawlessPrefix,
        activityName,
        `(${activity.metadata.versionName})`
    ]
        .filter(Boolean)
        .join(" ")

    const description = [
        lowmanPrefix,
        flawlessPrefix,
        versionPrefix,
        activityName,
        placementSuffix,
        resultSuffix,
        dateString
    ]
        .filter(Boolean)
        .join(" ")

    return {
        ogTitle,
        idTitle,
        description,
        dateString
    }
}
