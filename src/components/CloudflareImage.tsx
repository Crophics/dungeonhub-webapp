"use client"

import Image, { type ImageLoader } from "next/image"
import { useCallback, type ComponentPropsWithoutRef } from "react"
import { SPLASH_PLACEHOLDER_URL } from "~/lib/splash"
import { cn } from "~/lib/tw"
import { type ImageSize } from "~/services/raidhub/types"
import { useRaidHubManifest } from "./providers/RaidHubManifestManager"

const cloudflareVariants: {
    name: ImageSize
    w: number
    h: number
}[] = [
    { name: "tiny", w: 320, h: 180 },
    {
        name: "small",
        w: 640,
        h: 360
    },
    {
        name: "medium",
        w: 1366,
        h: 768
    },
    {
        name: "large",
        w: 1920,
        h: 1080
    },
    {
        name: "xlarge",
        w: 2560,
        h: 1440
    }
]

export const FallbackSplash = SPLASH_PLACEHOLDER_URL

type StrippedImageProps = Omit<ComponentPropsWithoutRef<typeof Image>, "alt" | "src" | "loader"> & {
    alt?: string
}

/**
 * Badge and content icons. Absolute URLs are used as-is; relative content paths resolve under
 * NEXT_PUBLIC_CONTENT_CDN_URL when DungeonHub has a content CDN, and fall back to the local logo otherwise.
 */
const contentCdnUrl = process.env.NEXT_PUBLIC_CONTENT_CDN_URL?.replace(/\/+$/, "")

const cloudflareIconLoader: ImageLoader = ({ src: path }) => {
    if (/^https?:\/\//.test(path)) return path
    if (!contentCdnUrl) return "/logo.svg"
    return `${contentCdnUrl}/${path.startsWith("/") ? path.slice(1) : path}`
}

export const CloudflareIcon = ({
    path,
    alt = "",
    ...props
}: { path: string } & StrippedImageProps) => (
    <Image loader={cloudflareIconLoader} {...props} src={path} alt={alt} />
)

export const CloudflareActivitySplash = ({
    activityId,
    versionId,
    alt,
    ...props
}: { activityId: number; versionId?: number } & StrippedImageProps) => {
    const { getImageVariantsForActivity, getImageVariantsForVersion, getActivityDefinition } =
        useRaidHubManifest()

    const loader = useCallback<ImageLoader>(
        ({ width, quality }) => {
            // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
            const minWidth = (width * (quality || 75)) / 100

            const versionVariants = versionId != null ? getImageVariantsForVersion(versionId) : []
            const splashVariants = versionVariants.length
                ? versionVariants
                : getImageVariantsForActivity(activityId)
            if (!splashVariants.length) {
                return FallbackSplash
            }

            const availableSizes = new Set(splashVariants.map(c => c.size))

            const variants = cloudflareVariants.filter(item => availableSizes.has(item.name))
            const size = (
                variants.find(item => item.w >= minWidth && availableSizes.has(item.name)) ??
                variants[variants.length - 1]
            ).name
            const content = splashVariants.find(c => c.size === size)!

            return content.url
        },
        [activityId, versionId, getImageVariantsForActivity, getImageVariantsForVersion]
    )

    const activityDefinition = getActivityDefinition(activityId)
    const altText = alt ?? activityDefinition?.name ?? "Dungeon splash art"

    return (
        <Image
            loader={loader}
            {...props}
            className={cn(props.fill && "object-cover object-[center_30%]", props.className)}
            src="placeholder"
            alt={altText}
        />
    )
}
