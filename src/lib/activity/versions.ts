/** Version ids seeded by Services (seeds/dungeons.json) and exposed by the API manifest. */
export const DungeonVersion = {
    Standard: 1,
    Master: 4,
    Contest: 32,
    Explorer: 64,
    Eternity: 65,
    Ultimatum: 66
} as const

/** Rite of the Nine tiers count toward the parent dungeon's clears but are never Standard, Master or Contest. */
const RITE_OF_THE_NINE_VERSION_IDS: readonly number[] = [
    DungeonVersion.Explorer,
    DungeonVersion.Eternity,
    DungeonVersion.Ultimatum
]

export const isRiteOfTheNineVersion = (versionId: number) =>
    RITE_OF_THE_NINE_VERSION_IDS.includes(versionId)

export const isMasterVersion = (versionId: number) => versionId === DungeonVersion.Master
