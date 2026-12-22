"use client"

import { Collection } from "@discordjs/collection"
import { useMemo, useState } from "react"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { Loading } from "~/components/Loading"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { WeeklyProgress } from "~/components/profile/raids/expanded/WeeklyProgress"
import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { basicActivityFilter, useRaidTags } from "~/hooks/profile/useRaidTags"
import { useTimeout } from "~/hooks/util/useTimeout"
import { LOWMAN_MAX_PLAYERS, isWithinFireteam } from "~/lib/activity/fireteam"
import {
    type RaidHubInstanceForPlayer,
    type RaidHubWorldFirstEntry
} from "~/services/raidhub/types"
import { medianElement } from "~/util/math"
import { formattedNumber, secondsToHMS, secondsToYDHMS } from "~/util/presentation/formatting"
import BigNumberStatItem from "./BigNumberStatItem"
import DotGraphWrapper, { FULL_HEIGHT } from "./DotGraph"
import RaceTagLabel from "./RaceTagLabel"
import RaidTagLabel from "./RaidTagLabel"
import styles from "./raids.module.css"

/** @deprecated */
export default function RaidCard({
    leaderboardEntry,
    isExpanded,
    minimumClears = 0,
    olderClears = 0
}: {
    leaderboardEntry: RaidHubWorldFirstEntry | null
    isExpanded?: boolean
    /** Clears known before all of their runs are listed, while the profile is still loading */
    minimumClears?: number
    /** Clears from before May 2022, whose runs are not stored. Shown apart from the total. */
    olderClears?: number
}) {
    const { activities, isLoadingActivities, raidId, versionId } = useRaidCardContext()
    const { getVersionString, getActivityDefinition } = useRaidHubManifest()
    const { locale } = useLocale()

    const displayVersionId = versionId ?? raidId
    const activityDefinition = getActivityDefinition(raidId)

    const [hoveredTag, setHoveredTag] = useState<string | null>(null)

    useTimeout(() => setHoveredTag(null), 2500, [hoveredTag])

    const recentClear = useMemo(
        () => activities?.findLast(a => a.player.completed && a.fresh) ?? null,
        [activities]
    )

    const tags = useRaidTags(activities ?? new Collection())

    const firstContestClear = useMemo(() => {
        if (!activityDefinition) {
            return null
        }

        if (leaderboardEntry) {
            return leaderboardEntry
        }

        // Contest and Day One are team placements: runs with more players than a fireteam never count (D3).
        const elligibleActs = activities?.filter(
            a => !a.isBlacklisted && a.player.completed && isWithinFireteam(a.playerCount)
        )
        if (!elligibleActs || elligibleActs.size === 0) return null

        const getEarliest = (col?: Collection<string, RaidHubInstanceForPlayer>) => {
            if (!col || col.size === 0) return null
            const arr = Array.from(col.values())
            return arr.reduce((min, curr) =>
                new Date(curr.dateCompleted) < new Date(min.dateCompleted) ? curr : min
            )
        }

        // Priority: contest on day one -> contest -> day one
        const instance =
            getEarliest(elligibleActs.filter(a => a.isContest && a.isDayOne)) ??
            getEarliest(elligibleActs.filter(a => a.isContest)) ??
            getEarliest(elligibleActs.filter(a => a.isDayOne))

        if (!instance) return null

        return {
            instanceId: instance.instanceId,
            isDayOne: instance.isDayOne,
            isContest: instance.isContest,
            rank: null
        }
    }, [activities, leaderboardEntry, activityDefinition])

    const { fastestFullClear, averageClear, stats } = useMemo(() => {
        const freshFulls = activities?.filter(basicActivityFilter).filter(a => a.fresh)
        const fastestFullClear = freshFulls?.size
            ? freshFulls?.reduce<RaidHubInstanceForPlayer>((curr, nxt) =>
                  nxt.duration < curr.duration ? nxt : curr
              )
            : undefined

        const averageClear = freshFulls
            ? medianElement(freshFulls.toSorted((a, b) => a.duration - b.duration))
            : undefined

        const stats = activities?.reduce(
            (acc, curr) => {
                acc.timePlayedSeconds += curr.player.timePlayedSeconds
                if (curr.player.completed) {
                    acc.sherpas += curr.player.sherpas
                    if (curr.playerCount <= LOWMAN_MAX_PLAYERS) {
                        acc.lowmans++
                    }
                }
                return acc
            },
            {
                timePlayedSeconds: 0,
                sherpas: 0,
                lowmans: 0
            }
        )

        return { fastestFullClear, averageClear, stats }
    }, [activities])

    return (
        <div className={styles.card}>
            <div className={styles["card-img-container"]}>
                <CloudflareActivitySplash
                    className={styles["card-background"]}
                    priority
                    width={960}
                    height={540}
                    activityId={raidId}
                    versionId={versionId}
                />
                <div className={styles["card-top"]}>
                    {firstContestClear && (
                        <RaceTagLabel
                            rank={firstContestClear.rank}
                            instanceId={firstContestClear.instanceId}
                            isDayOne={firstContestClear.isDayOne}
                            isContest={firstContestClear.isContest}
                            setActiveId={setHoveredTag}
                        />
                    )}
                </div>
                <div className={styles["img-overlay-bottom"]}>
                    <div className={styles["card-challenge-tags"]}>
                        {tags?.map(tag => (
                            <RaidTagLabel
                                completed={tag.activity.completed}
                                key={tag.activity.instanceId}
                                activityId={tag.activity.activityId}
                                versionId={tag.activity.versionId}
                                setActiveId={setHoveredTag}
                                instanceId={tag.activity.instanceId}
                                isBestPossible={tag.bestPossible}
                                playerCount={tag.activity.playerCount}
                                fresh={tag.activity.fresh}
                                flawless={tag.activity.flawless}
                                isContest={tag.activity.isContest}
                            />
                        ))}
                    </div>
                    <span className={styles["card-title"]}>
                        {activityDefinition?.name ?? getVersionString(displayVersionId)}
                    </span>
                </div>
            </div>
            <div className={styles["card-content"]}>
                <div className={styles["graph-content"]}>
                    {isLoadingActivities ? (
                        <div className={styles["dots-container"]} style={{ height: FULL_HEIGHT }}>
                            <Loading $alpha={0.75} />
                        </div>
                    ) : (
                        <DotGraphWrapper activities={activities} targetDot={hoveredTag} />
                    )}
                    <div className={styles["graph-right"]}>
                        <BigNumberStatItem
                            displayValue={Math.max(
                                activities?.filter(a => a.player.completed).size ?? 0,
                                minimumClears
                            )}
                            isLoading={isLoadingActivities}
                            name={"Total\nClears"}
                            extraLarge={true}
                        />
                    </div>
                </div>
                {olderClears > 0 && !isLoadingActivities && (
                    <p className="text-secondary text-right text-xs">
                        +{formattedNumber(olderClears, locale)}{" "}
                        {olderClears === 1 ? "clear" : "clears"} before May 2022
                    </p>
                )}

                <div className={styles.timings}>
                    <BigNumberStatItem
                        displayValue={
                            recentClear ? secondsToHMS(recentClear.duration, false) : "N/A"
                        }
                        isLoading={isLoadingActivities}
                        name="Recent"
                        href={recentClear ? `/pgcr/${recentClear.instanceId}` : undefined}
                    />
                    <BigNumberStatItem
                        displayValue={
                            fastestFullClear
                                ? secondsToHMS(fastestFullClear.duration, false)
                                : "N/A"
                        }
                        isLoading={isLoadingActivities}
                        name="Fastest"
                        href={fastestFullClear ? `/pgcr/${fastestFullClear.instanceId}` : undefined}
                    />
                    <BigNumberStatItem
                        displayValue={
                            averageClear ? secondsToHMS(averageClear.duration, false) : "N/A"
                        }
                        isLoading={isLoadingActivities}
                        name="Average"
                        href={averageClear ? `/pgcr/${averageClear.instanceId}` : undefined}
                    />
                </div>
                {isExpanded && (
                    <>
                        <div className={styles.timings}>
                            <BigNumberStatItem
                                displayValue={
                                    stats ? secondsToYDHMS(stats.timePlayedSeconds, 2) : 0
                                }
                                isLoading={isLoadingActivities}
                                name="Time Played"
                            />
                            <BigNumberStatItem
                                displayValue={stats ? formattedNumber(stats.sherpas, locale) : 0}
                                isLoading={isLoadingActivities}
                                name="Sherpas"
                            />
                            <BigNumberStatItem
                                displayValue={stats ? formattedNumber(stats.lowmans, locale) : 0}
                                isLoading={isLoadingActivities}
                                name="Lowmans"
                            />
                            {/* <BigNumberStatItem
                                displayValue={formattedNumber(looted, locale)}
                                isLoading={isLoadingActivities}
                                name="Looted"
                            /> */}
                        </div>
                        {activityDefinition?.isDungeon && !activityDefinition.isSunset && (
                            <WeeklyProgress raid={activityDefinition.id} />
                        )}
                    </>
                )}
            </div>
        </div>
    )
}
