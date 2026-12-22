import { type RaidHubManifestResponse } from "~/services/raidhub/types"

export const tryGetDungeonDefinition = (dungeon: string, manifest: RaidHubManifestResponse) => {
    return (
        Object.values(manifest.activityDefinitions).find(
            def => def.isDungeon && def.path === dungeon
        ) ?? null
    )
}
