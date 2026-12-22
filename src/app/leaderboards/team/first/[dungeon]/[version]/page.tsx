import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { Leaderboard } from "~/app/leaderboards/Leaderboard"
import { LeaderboardSSR } from "~/app/leaderboards/LeaderboardSSR"
import { Splash } from "~/app/leaderboards/LeaderboardSplashComponents"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { baseMetadata } from "~/lib/metadata"
import { prefetchManifest } from "~/services/raidhub/prefetchRaidHubManifest"
import { type RaidHubManifestResponse } from "~/services/raidhub/types"

export const dynamicParams = true
export const revalidate = 900
export const dynamic = "force-static"
export const fetchCache = "default-no-store"

type DynamicParams = {
    params: {
        dungeon: string
        version: string
    }
    searchParams: Record<string, string>
}

const tryGetDefinitions = (params: DynamicParams["params"], manifest: RaidHubManifestResponse) => {
    const version = Object.values(manifest.versionDefinitions).find(
        def => def.path === params.version
    )
    const activity = Object.values(manifest.activityDefinitions).find(
        def => def.isDungeon && def.path === params.dungeon
    )

    if (!version || !activity) {
        return null
    }

    return { version, activity }
}

const getDefinitions = (params: DynamicParams["params"], manifest: RaidHubManifestResponse) => {
    return tryGetDefinitions(params, manifest)
}

export async function generateMetadata({ params }: DynamicParams): Promise<Metadata> {
    const manifest = await prefetchManifest()
    const definitions = tryGetDefinitions(params, manifest)
    if (!definitions) {
        return {}
    }

    const { version, activity } = definitions

    const title = `${version.name} ${activity.name} First Completions Leaderboard`
    const description = `View the first completions for ${version.name} ${activity.name}`

    return {
        title: title,
        description: description,
        keywords: [
            activity.name,
            version.name,
            "first clear",
            "rankings",
            ...baseMetadata.keywords
        ],
        openGraph: {
            ...baseMetadata.openGraph,
            title: title,
            description: description
        }
    }
}

export default async function Page({ params, searchParams }: DynamicParams) {
    const manifest = await prefetchManifest()
    const definitions = getDefinitions(params, manifest)
    if (!definitions) {
        notFound()
    }

    const { version, activity } = definitions

    return (
        <Leaderboard
            heading={
                <Splash
                    tertiaryTitle="First Completion Leaderboards"
                    title="First Completions Leaderboard"
                    subtitle={`${version.name} ${activity.name}`}>
                    <CloudflareActivitySplash activityId={activity.id} fill className="z-[-1]" />
                </Splash>
            }
            hasPages
            hasSearch
            external={false}
            pageProps={{
                layout: "team",
                queryKey: ["raidhub", "leaderboard", "first", params.dungeon, params.version],
                entriesPerPage: 50,
                apiUrl: "/leaderboard/team/first/{activity}/{version}",
                params: {
                    activity: params.dungeon,
                    version: params.version
                }
            }}
            entries={
                <LeaderboardSSR
                    page={searchParams.page ?? "1"}
                    entriesPerPage={50}
                    apiUrl="/leaderboard/team/first/{activity}/{version}"
                    params={{
                        activity: params.dungeon,
                        version: params.version
                    }}
                />
            }
        />
    )
}
