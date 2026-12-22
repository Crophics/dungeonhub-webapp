import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { baseMetadata } from "~/lib/metadata"
import { type PathParamsForLeaderboardURL } from "~/services/raidhub/types"
import { Leaderboard } from "../../../Leaderboard"
import { LeaderboardSSR } from "../../../LeaderboardSSR"
import { Splash } from "../../../LeaderboardSplashComponents"

export const dynamicParams = true
export const revalidate = 900
export const dynamic = "force-static"
export const fetchCache = "default-no-store"

type CategoryParam =
    PathParamsForLeaderboardURL<"/leaderboard/individual/global/{category}">["category"]

const GLOBAL_CATEGORY_TITLES = {
    clears: "Clears",
    "full-clears": "Full Clears",
    sherpas: "Sherpas",
    speedrun: "Speedrun",
    "world-first-rankings": "Contest Rating",
    "in-dungeon-time": "In Dungeon Time"
} as const satisfies Record<CategoryParam, string>

// Bungie splash art for each global board, by DungeonHub activity id (core seeds): Equilibrium, Sundered
// Doctrine, Vesper's Host, Warlord's Ruin, Ghosts of the Deep and Spire of the Watcher. An id without art
// falls back to the placeholder.
const GLOBAL_CATEGORY_SPLASH_ACTIVITY = {
    "full-clears": 11,
    clears: 10,
    sherpas: 9,
    "in-dungeon-time": 8,
    "world-first-rankings": 7,
    speedrun: 6
} as const satisfies Record<CategoryParam, number>

const tryGetCategoryTitle = (category: string) =>
    GLOBAL_CATEGORY_TITLES[category as CategoryParam] ?? null

type DynamicParams = {
    params: {
        category: CategoryParam
    }
    searchParams: Record<string, string>
}

export async function generateMetadata({ params }: DynamicParams): Promise<Metadata> {
    const categoryName = tryGetCategoryTitle(params.category)
    if (!categoryName) {
        return {}
    }
    const title = `${categoryName} Leaderboards`
    const description = `View the Destiny 2 dungeon ${categoryName.toLowerCase()} leaderboard`

    return {
        title: title,
        description: description,
        keywords: [...baseMetadata.keywords, categoryName, "top", "rankings"],
        openGraph: {
            ...baseMetadata.openGraph,
            title: title,
            description: description
        }
    }
}

const ENTRIES_PER_PAGE = 50

export default async function Page({ params, searchParams }: DynamicParams) {
    const categoryName = tryGetCategoryTitle(params.category)
    if (!categoryName) {
        notFound()
    }

    const apiParams = {
        category: params.category
    }

    return (
        <Leaderboard
            pageProps={{
                entriesPerPage: ENTRIES_PER_PAGE,
                layout: "individual",
                queryKey: ["raidhub", "leaderboard", "global", params.category],
                apiUrl: "/leaderboard/individual/global/{category}",
                params: apiParams
            }}
            hasSearch
            hasPages
            external={false}
            heading={
                <Splash title={categoryName} tertiaryTitle="Global Leaderboards">
                    <CloudflareActivitySplash
                        activityId={GLOBAL_CATEGORY_SPLASH_ACTIVITY[params.category]}
                        alt=""
                        fill
                        priority
                        className="z-[-1]"
                    />
                </Splash>
            }
            entries={
                <LeaderboardSSR
                    page={searchParams.page ?? "1"}
                    entriesPerPage={ENTRIES_PER_PAGE}
                    apiUrl="/leaderboard/individual/global/{category}"
                    params={apiParams}
                />
            }
        />
    )
}
