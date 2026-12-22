"use client"

import { Loader2 } from "lucide-react"
import { useLocale } from "~/components/providers/LocaleManager"
import { formattedNumber } from "~/util/presentation/formatting"
import { useProfileLoading } from "./ProfileLoadingProvider"

/** Rounded up, so the profile is rarely later than the note says */
const formatTimeLeft = (seconds: number) => {
    if (seconds <= 45) return "less than a minute left"
    const minutes = Math.ceil(seconds / 60)
    if (minutes < 60) return `about ${minutes} ${minutes === 1 ? "minute" : "minutes"} left`
    const hours = Math.ceil(minutes / 60)
    return `about ${hours} ${hours === 1 ? "hour" : "hours"} left`
}

export const ProfileLoadingNote = () => {
    const { locale } = useLocale()
    const { isLoading, isReading, runsLeft, secondsLeft } = useProfileLoading()

    if (!isLoading) return null

    return (
        <div className="flex w-full items-center gap-3 border-t-1 border-zinc-800 bg-black/20 px-3 py-2 text-sm">
            <Loader2 className="text-raidhub size-4 shrink-0 animate-spin" aria-hidden />
            <p>
                {isReading || secondsLeft === null ? (
                    <b>Finding this player&apos;s runs.</b>
                ) : (
                    <>
                        <b>Still loading, {formatTimeLeft(secondsLeft)}.</b>{" "}
                        {formattedNumber(runsLeft, locale)} {runsLeft === 1 ? "run" : "runs"} to go.
                    </>
                )}{" "}
                <span className="text-secondary">This page updates by itself.</span>
            </p>
        </div>
    )
}
