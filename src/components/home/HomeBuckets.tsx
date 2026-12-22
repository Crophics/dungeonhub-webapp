"use client"

import { ChevronRight } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { DungeonVersion } from "~/lib/activity/versions"
import { SpeedrunVariables } from "~/lib/speedrun/speedrun-com-mappings"
import { cn } from "~/lib/tw"
import type { RaidHubActivityDefinition } from "~/services/raidhub/types"
import { Card, CardContent, CardHeader, CardTitle } from "~/shad/card"
import { CloudflareActivitySplash } from "../CloudflareImage"

type LinkItem = { href: string; label: string; accent?: "gold" }
type LinkSection = { title: string; links: LinkItem[] }

const cardClass =
    "border-border/60 bg-card/65 flex h-full flex-col gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
const headerClass = "relative h-28 cursor-pointer p-0 md:cursor-default"
const contentClass =
    "divide-border/50 bg-muted/15 divide-y overflow-hidden p-0 transition-all duration-200 md:block"
const rowClass =
    "hover:bg-raidhub/5 group flex items-center justify-between gap-3 px-4 py-2 transition-colors"

export const Buckets = () => {
    const { listedDungeonIds, getActivityDefinition } = useRaidHubManifest()

    // listedDungeonIds is newest first with sunset dungeons last.
    const dungeons = useMemo(
        () =>
            listedDungeonIds
                .map(id => getActivityDefinition(id))
                .filter((dungeon): dungeon is RaidHubActivityDefinition => dungeon != null),
        [listedDungeonIds, getActivityDefinition]
    )

    return (
        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,22rem),1fr))] items-stretch gap-3 sm:gap-4">
            {dungeons.map(dungeon => (
                <DungeonCard key={dungeon.id} dungeon={dungeon} />
            ))}
        </div>
    )
}

function formatReleaseDate(iso: string | null | undefined): string | null {
    if (!iso) return null

    return new Date(iso).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
    })
}

function SplashHeader({
    title,
    activityId,
    versionId,
    releaseDate,
    expanded,
    onToggle
}: {
    title: string
    activityId?: number | null
    versionId?: number | null
    releaseDate?: string | null
    expanded: boolean
    onToggle: () => void
}) {
    const formattedReleaseDate = formatReleaseDate(releaseDate)

    return (
        <CardHeader className={headerClass} onClick={onToggle}>
            {activityId ? (
                <CloudflareActivitySplash
                    activityId={activityId}
                    versionId={versionId ?? undefined}
                    alt=""
                    fill
                    className="object-cover object-[center_30%] brightness-[0.8]"
                />
            ) : (
                <div className="bg-muted h-full w-full" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />
            <div className="absolute right-10 bottom-3 left-4 z-1 flex min-w-0 flex-col gap-0.5">
                {formattedReleaseDate ? (
                    <span className="text-[10px] font-normal tracking-wide text-white/50 uppercase tabular-nums drop-shadow-md">
                        {formattedReleaseDate}
                    </span>
                ) : null}
                <CardTitle className="truncate text-lg font-bold text-white/95 drop-shadow-md">
                    {title}
                </CardTitle>
            </div>
            <ChevronRight
                className={cn(
                    "absolute right-4 bottom-3.5 z-1 size-4 text-white/70 transition-transform md:hidden",
                    expanded && "rotate-90"
                )}
            />
        </CardHeader>
    )
}

function LinkRow({ href, label, accent }: LinkItem) {
    const isGold = accent === "gold"

    return (
        <Link href={href} className={cn(rowClass, isGold && "hover:bg-raidhub/8")}>
            <span
                className={cn(
                    "min-w-0 text-sm transition-colors",
                    isGold
                        ? "text-raidhub/80 group-hover:text-raidhub"
                        : "text-foreground/75 group-hover:text-raidhub"
                )}>
                {label}
            </span>
            <ChevronRight
                className={cn(
                    "size-3.5 shrink-0 transition-colors",
                    isGold
                        ? "text-raidhub/60 group-hover:text-raidhub"
                        : "text-muted-foreground/70 group-hover:text-raidhub"
                )}
            />
        </Link>
    )
}

function SplitLinkSection({ title, links }: LinkSection) {
    return (
        <div className="border-border/50 flex border-b last:border-b-0">
            <div className="border-border/50 bg-muted/25 text-foreground/85 flex w-[42%] shrink-0 items-center border-r px-4 py-2 text-sm leading-snug">
                {title}
            </div>
            <div className="divide-border/50 bg-background/25 flex min-w-0 flex-1 flex-col divide-y">
                {links.map(link => (
                    <LinkRow key={link.href} {...link} />
                ))}
            </div>
        </div>
    )
}

function DungeonCard({ dungeon }: { dungeon: RaidHubActivityDefinition }) {
    const { contestDungeonIds, getVersionsForActivity } = useRaidHubManifest()
    const [expanded, setExpanded] = useState(false)
    const sections = useMemo(
        () => buildDungeonSections(dungeon, contestDungeonIds, getVersionsForActivity),
        [dungeon, contestDungeonIds, getVersionsForActivity]
    )

    return (
        <Card className={cardClass}>
            <SplashHeader
                title={dungeon.name}
                activityId={dungeon.id}
                releaseDate={dungeon.releaseDate}
                expanded={expanded}
                onToggle={() => setExpanded(e => !e)}
            />
            <CardContent
                className={cn(
                    contentClass,
                    "flex flex-1 flex-col divide-y-0",
                    expanded
                        ? "max-md:max-h-[2000px] max-md:opacity-100"
                        : "max-md:h-0 max-md:max-h-0 max-md:opacity-0"
                )}>
                {sections.map(section => (
                    <SplitLinkSection key={section.title} {...section} />
                ))}
            </CardContent>
        </Card>
    )
}

function buildDungeonSections(
    dungeon: RaidHubActivityDefinition,
    contestDungeonIds: readonly number[],
    getVersionsForActivity: (
        activityId: number
    ) => readonly { id: number; path: string; name: string }[]
): LinkSection[] {
    const path = dungeon.path
    const team: LinkItem[] = [
        {
            href: `/leaderboards/team/contest/${path}`,
            label: contestDungeonIds.includes(dungeon.id) ? "Contest" : "Day One",
            accent: "gold"
        }
    ]

    // The Contest board above already ranks the Contest version.
    for (const version of getVersionsForActivity(dungeon.id)) {
        if (version.id === DungeonVersion.Contest) continue
        team.push({
            href: `/leaderboards/team/first/${path}/${version.path}`,
            label: `First ${version.name}`
        })
    }

    const speedrun: LinkItem[] = []
    const srcVar = SpeedrunVariables[path]
    if (srcVar?.variable) {
        for (const [type, data] of Object.entries(srcVar.variable.values)) {
            speedrun.push({
                href: `/leaderboards/team/speedrun/${path}/${type}`,
                label: data.displayName
            })
        }
    } else if (srcVar) {
        speedrun.push({ href: `/leaderboards/team/speedrun/${path}/all`, label: "Any %" })
    }

    const individual: LinkItem[] = [
        { href: `/leaderboards/individual/dungeon/${path}/freshClears`, label: "Full Clears" },
        { href: `/leaderboards/individual/dungeon/${path}/clears`, label: "Any Clears" },
        { href: `/leaderboards/individual/dungeon/${path}/sherpas`, label: "Sherpas" }
    ]

    return [
        { title: "Team", links: team },
        ...(speedrun.length ? [{ title: "Speedrun", links: speedrun }] : []),
        { title: "Individual", links: individual }
    ]
}
