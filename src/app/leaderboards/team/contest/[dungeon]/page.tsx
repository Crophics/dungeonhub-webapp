import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { Leaderboard } from "~/app/leaderboards/Leaderboard"
import { LeaderboardSSR } from "~/app/leaderboards/LeaderboardSSR"
import { Splash } from "~/app/leaderboards/LeaderboardSplashComponents"
import { tryGetDungeonDefinition } from "~/app/leaderboards/util"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { baseMetadata } from "~/lib/metadata"
import { prefetchManifest } from "~/services/raidhub/prefetchRaidHubManifest"
import { type PathParamsForLeaderboardURL } from "~/services/raidhub/types"

export const dynamicParams = true
export const revalidate = 900
export const dynamic = "force-static"
export const fetchCache = "default-no-store"

type DynamicParams = {
    params: PathParamsForLeaderboardURL<"/leaderboard/team/contest/{dungeon}">
    searchParams: Record<string, string>
}

export async function generateMetadata({ params }: DynamicParams): Promise<Metadata> {
    const manifest = await prefetchManifest()
    const definition = tryGetDungeonDefinition(params.dungeon, manifest)
    if (!definition) {
        return {}
    }

    const title = `${definition.name} Contest Leaderboard`
    const description = `View the first teams to complete ${definition.name} in Contest mode or on Day One`
    return {
        title: title,
        description: description,
        keywords: [
            definition.name,
            "contest",
            "day one",
            "race",
            "placements",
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
    const definition = tryGetDungeonDefinition(params.dungeon, manifest)
    if (!definition) {
        notFound()
    }

    return (
        <Leaderboard
            heading={
                <Splash
                    title={definition.name}
                    subtitle={
                        manifest.contestDungeonIds.includes(definition.id) ? "Contest" : "Day One"
                    }
                    tertiaryTitle="Contest Leaderboards">
                    <CloudflareActivitySplash activityId={definition.id} fill className="z-[-1]" />
                </Splash>
            }
            hasPages
            hasSearch
            external={false}
            pageProps={{
                layout: "team",
                queryKey: ["raidhub", "leaderboard", "contest", params.dungeon],
                entriesPerPage: 50,
                apiUrl: "/leaderboard/team/contest/{dungeon}",
                params
            }}
            entries={
                <LeaderboardSSR
                    page={searchParams.page ?? "1"}
                    entriesPerPage={50}
                    apiUrl="/leaderboard/team/contest/{dungeon}"
                    params={params}
                />
            }
        />
    )
}
