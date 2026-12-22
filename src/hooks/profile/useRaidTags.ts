import type { Collection } from "@discordjs/collection"
import { useCallback, useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { LOWMAN_MAX_PLAYERS } from "~/lib/activity/fireteam"
import { type RaidHubInstance, type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { includedIn } from "~/util/helpers"

const opItemEvents: Record<
    string,
    {
        start: Date
        end: Date
    }
> = {
    horseman: { start: new Date("2023-04-26T17:00:00Z"), end: new Date("2023-04-28T17:00:00Z") },
    craftening: { start: new Date("2023-09-15T17:00:00Z"), end: new Date("2023-09-21T17:00:00Z") },
    quickfang: { start: new Date("2025-09-16T17:00:00Z"), end: new Date("2025-09-23T17:00:00Z") },
    shattershafts: {
        start: new Date("2026-01-27T17:00:00Z"),
        end: new Date("2025-02-03T17:00:00Z")
    }
}

const isDuringOpItemEvent = (dateStr: string) => {
    const date = new Date(dateStr)
    return Object.entries(opItemEvents).some(([_, { start, end }]) => date >= start && date <= end)
}

export const basicActivityFilter = (activity: RaidHubInstanceForPlayer) =>
    activity.player.completed &&
    !activity.isBlacklisted &&
    !isDuringOpItemEvent(activity.dateStarted)

export const useRaidTags = (activities: Collection<string, RaidHubInstanceForPlayer>) => {
    const getWeight = useGetWeight()

    return useMemo(() => {
        const sortedElligibleTags = activities
            .filter(basicActivityFilter)
            .map(activity => ({
                activity,
                weight: getWeight(activity)
            }))
            .filter(a => a.weight > 0)
            .sort(
                (a, b) =>
                    a.activity.playerCount - b.activity.playerCount ||
                    b.weight - a.weight ||
                    (new Date(a.activity.dateCompleted) < new Date(b.activity.dateCompleted)
                        ? -1
                        : 1)
            )

        let bitfield = 0
        let bitfieldForElevatedDifficulty = 0
        const result = new Array<{
            activity: RaidHubInstance
            bestPossible: boolean
        }>()
        for (const { activity, weight } of sortedElligibleTags) {
            const isElevatedDifficulty = !!(weight & Tier2Difficulty)
            const covers = isElevatedDifficulty
                ? weight & ~bitfieldForElevatedDifficulty
                : weight & ~bitfield

            if (covers) {
                if (isElevatedDifficulty) {
                    bitfieldForElevatedDifficulty |= weight
                }
                bitfield |= weight

                result.push({
                    activity,
                    bestPossible: bitfieldMatches(weight, Solo | Flawless)
                })
                if (result.length >= 3) break
            }
        }

        return result
    }, [activities, getWeight])
}

// Each wider tag includes the narrower ones, so a Solo covers a Duo and a Flawless covers a full clear.
const Duo = 0b00100
const Solo = 0b10000 | Duo
const Fresh = 0b00010
const Flawless = 0b01000 | Fresh
const Tier2Difficulty = 0b00001

const useGetWeight = () => {
    const { elevatedDifficulties } = useRaidHubManifest()

    return useCallback(
        (activity: RaidHubInstance) => {
            if (!activity.completed || activity.isBlacklisted) return 0

            const isLowman = activity.playerCount <= LOWMAN_MAX_PLAYERS
            // A full-size (or larger, D3) clear is only a profile tag when it was flawless.
            if (!isLowman && !activity.flawless) return 0

            let bitfield = 0
            if (activity.playerCount === 1) bitfield |= Solo
            else if (activity.playerCount === 2) bitfield |= Duo

            if (activity.flawless) {
                bitfield |= Flawless
            }
            if (activity.fresh && isLowman) {
                bitfield |= Fresh
            }
            if (includedIn(elevatedDifficulties, activity.versionId)) {
                bitfield |= Tier2Difficulty
            }

            return bitfield
        },
        [elevatedDifficulties]
    )
}

function bitfieldMatches(a: number, compareTo: number) {
    return (a & compareTo) === compareTo
}
