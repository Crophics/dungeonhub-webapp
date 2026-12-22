import { type Metadata } from "next"
import { baseUrl } from "~/lib/server/utils"

const title: Metadata["title"] = {
    absolute: "DungeonHub",
    template: "%s | DungeonHub"
}
const description: Metadata["description"] =
    "DungeonHub is a Destiny 2 dungeon analytics site. View lowman tags, Contest and Day One races, speedrun and full-clear leaderboards, and every dungeon completion."

export const baseMetadata = {
    title: title,
    description: description,
    icons: {
        shortcut: "/favicon.ico"
    },
    robots: {
        follow: true,
        index: true
    },
    keywords: [
        "destiny 2",
        "dungeonhub",
        "dungeon hub",
        "dungeon",
        "lowman",
        "leaderboards",
        "statistics"
    ],
    metadataBase: new URL(baseUrl),
    openGraph: {
        title: title,
        description: description,
        siteName: "DungeonHub",
        images: ["/og-default.png"] as string[] | undefined,
        type: "website"
    }
}
