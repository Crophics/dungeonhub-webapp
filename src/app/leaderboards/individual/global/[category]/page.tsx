import { type Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { baseMetadata } from "~/lib/metadata"
import { SPLASH_PLACEHOLDER_URL } from "~/lib/splash"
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
                    <Image
                        src={SPLASH_PLACEHOLDER_URL}
                        alt=""
                        unoptimized
                        className="z-[-1] object-cover"
                        fill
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
