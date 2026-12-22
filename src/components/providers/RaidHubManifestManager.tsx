"use client"

import { useQuery } from "@tanstack/react-query"
import { createContext, useContext, useMemo, type ReactNode } from "react"
import { isRiteOfTheNineVersion } from "~/lib/activity/versions"
import { getRaidHubApi } from "~/services/raidhub/common"
import type {
    ImageContentData,
    RaidHubActivityDefinition,
    RaidHubManifestResponse,
    RaidHubVersionDefinition
} from "~/services/raidhub/types"

type ManifestContextData = RaidHubManifestResponse & {
    listedVerions: readonly number[]
    activeDungeons: readonly number[]
    /** Master: ranks above Standard on profile tags. Rite of the Nine tiers are shown separately. */
    elevatedDifficulties: readonly number[]
    isRiteOfTheNineVersion(versionId: number): boolean
    milestoneHashes: Map<number, RaidHubActivityDefinition>
    getVersionString(versionId: number): string
    getActivityString(activityId: number): string
    getUrlPathForActivity(activityId: number): string | null
    getUrlPathForVersion(versionId: number): string | null
    getDefinitionFromHash(hash: string | number): {
        activity: RaidHubActivityDefinition
        version: RaidHubVersionDefinition
    } | null
    getVersionsForActivity(activityId: number): readonly RaidHubVersionDefinition[]
    getActivityDefinition(activityId: number): RaidHubActivityDefinition | null
    isChallengeMode(versionId: number): boolean
    getCheckpointName(activityId: number): string | null
    getImageVariantsForActivity(activityId: number | string): readonly ImageContentData[]
    getImageVariantsForVersion(versionId: number | string): readonly ImageContentData[]
}

const ManifestContext = createContext<ManifestContextData | undefined>(undefined)

export function RaidHubManifestManager(props: {
    children: ReactNode
    serverManifest: RaidHubManifestResponse
}) {
    const { data } = useQuery<RaidHubManifestResponse>({
        queryKey: ["raidhub-manifest"],
        queryFn: ({ signal }) =>
            getRaidHubApi("/manifest", null, null, { signal }).then(res => res.response),
        initialData: props.serverManifest,
        staleTime: 1000 * 3600 // 1 hour
    })

    const value = useMemo((): ManifestContextData => {
        return {
            ...data,
            listedVerions: Object.keys(data.versionDefinitions).map(Number),
            activeDungeons: data.listedDungeonIds.filter(id => !data.sunsetDungeonIds.includes(id)),
            elevatedDifficulties: [data.masterVersionId],
            isRiteOfTheNineVersion(versionId) {
                return (
                    data.riteOfTheNineVersionIds?.includes(versionId) ??
                    isRiteOfTheNineVersion(versionId)
                )
            },
            milestoneHashes: new Map(
                Object.entries(data.activityDefinitions)
                    .filter(([, value]) => !!value.milestoneHash)
                    .map(([, value]) => [Number(value.milestoneHash!), value])
            ),
            getVersionString(versionId) {
                return data.versionDefinitions[versionId]?.name ?? "Unknown"
            },
            getActivityString(activityId) {
                return data.activityDefinitions[activityId]?.name ?? "Unknown"
            },
            getUrlPathForActivity(activityId) {
                return data.activityDefinitions[activityId]?.path ?? null
            },
            getUrlPathForVersion(activityId) {
                return data.versionDefinitions[activityId]?.path ?? null
            },
            getDefinitionFromHash(hash) {
                const obj = data.hashes[hash]
                if (!obj) return null

                return {
                    activity: data.activityDefinitions[obj.activityId],
                    version: data.versionDefinitions[obj.versionId]
                }
            },
            getVersionsForActivity(activityId) {
                return (data.versionsForActivity[activityId] ?? []).map(
                    v => data.versionDefinitions[v]
                )
            },
            getActivityDefinition(activityId) {
                return data.activityDefinitions[activityId] ?? null
            },
            isChallengeMode(versionId) {
                return data.versionDefinitions[versionId]?.isChallengeMode ?? false
            },
            getCheckpointName(activityId) {
                return data.checkpointNames?.[activityId] ?? null
            },
            getImageVariantsForActivity(activityId) {
                const variants = data.splashUrls[activityId]
                return variants ?? []
            },
            getImageVariantsForVersion(versionId) {
                const variants = data.versionSplashUrls?.[versionId]
                return variants ?? []
            }
        }
    }, [data])

    return <ManifestContext.Provider value={value}>{props.children}</ManifestContext.Provider>
}

export function useRaidHubManifest() {
    const manifest = useContext(ManifestContext)
    if (manifest === undefined)
        throw new Error("Cannot use the DungeonHub manifest context outside of the provider")

    return manifest
}
