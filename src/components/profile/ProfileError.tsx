"use client"

import { ErrorCard } from "~/components/ErrorCard"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { type RaidHubErrorCode } from "~/services/raidhub/types"

export const ProfileError = ({ error }: { error: unknown }) =>
    error instanceof RaidHubError ? (
        <ErrorCard>
            <p>
                <code>{error.errorCode}</code>
            </p>
            <p>{getMessage(error.errorCode)}</p>
        </ErrorCard>
    ) : null

const getMessage = (errorCode: RaidHubErrorCode) => {
    switch (errorCode) {
        case "PlayerPrivateProfileError":
            return "The owner of this profile has chosen to keep their activity history private. No Peeking!"
        case "PlayerNotFoundError":
            return "This profile isn't in DungeonHub's database yet. If it is a public Destiny 2 profile, it is being fetched from Bungie now and this page will update shortly."
        default:
            return "An error occurred"
    }
}
