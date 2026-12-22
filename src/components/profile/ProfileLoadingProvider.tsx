"use client"

import { useQueryClient } from "@tanstack/react-query"
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { type ProfileProps } from "~/lib/profile/types"
import { useLinkedProfiles } from "~/services/bungie/hooks"
import { useRaidHubProfileLoading } from "~/services/raidhub/hooks"

type ProfileLoadingState = ReturnType<typeof useRaidHubProfileLoading>

const REFRESH_MS = 5_000

const ProfileLoadingContext = createContext<ProfileLoadingState>({
    isLoading: false,
    isReading: false,
    runsLeft: 0,
    secondsLeft: null
})

export const useProfileLoading = () => useContext(ProfileLoadingContext)

/** Follows how much of the profile is still being loaded, and refreshes its data while runs are being stored. */
export const ProfileLoadingProvider = ({ children }: { children: ReactNode }) => {
    const { destinyMembershipId } = usePageProps<ProfileProps>()
    const { data: linkedProfiles } = useLinkedProfiles({ membershipId: destinyMembershipId })
    const queryClient = useQueryClient()

    const membershipIds = useMemo(
        () => linkedProfiles?.profiles.map(p => p.membershipId) ?? [destinyMembershipId],
        [linkedProfiles, destinyMembershipId]
    )
    const { isLoading, isReading, runsLeft, secondsLeft } = useRaidHubProfileLoading(membershipIds)

    // The interval must not restart on every poll, and one last refresh follows when loading ends
    const wasLoading = useRef(false)
    useEffect(() => {
        const refresh = () =>
            void queryClient.refetchQueries({
                type: "active",
                predicate: ({ queryKey }) =>
                    queryKey[0] === "raidhub" &&
                    queryKey[1] === "player" &&
                    (queryKey[2] === "activities"
                        ? membershipIds.includes(queryKey[3] as string)
                        : queryKey.length === 3 && membershipIds.includes(queryKey[2] as string))
            })

        if (!isLoading) {
            if (wasLoading.current) refresh()
            wasLoading.current = false
            return
        }

        wasLoading.current = true
        const interval = setInterval(() => {
            if (document.visibilityState === "visible") refresh()
        }, REFRESH_MS)
        return () => clearInterval(interval)
    }, [isLoading, membershipIds, queryClient])

    const value = useMemo(
        () => ({ isLoading, isReading, runsLeft, secondsLeft }),
        [isLoading, isReading, runsLeft, secondsLeft]
    )

    return <ProfileLoadingContext.Provider value={value}>{children}</ProfileLoadingContext.Provider>
}
