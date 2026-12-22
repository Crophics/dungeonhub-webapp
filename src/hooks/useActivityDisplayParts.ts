import { useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import {
    getActivityDisplayParts,
    type ActivityDisplayInput,
    type ActivityDisplayParts
} from "~/lib/activity/display"

export const useActivityDisplayParts = (
    activity: ActivityDisplayInput,
    opts?: {
        includeFresh?: boolean
        excludeTitle?: boolean
    }
): ActivityDisplayParts | null => {
    const { getActivityString, getVersionString, getCheckpointName } = useRaidHubManifest()
    const { includeFresh, excludeTitle } = opts ?? {}

    return useMemo(
        () =>
            getActivityDisplayParts(
                activity,
                { getActivityString, getVersionString, getCheckpointName },
                { includeFresh, excludeTitle }
            ),
        [
            activity,
            excludeTitle,
            getActivityString,
            getCheckpointName,
            getVersionString,
            includeFresh
        ]
    )
}
