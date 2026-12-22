export type RTABoardCategory =
    | "standard"
    | "any-percent"
    | "trio"
    | "quad"
    | "prestige"
    | "trio-all-encounters"

export const destiny2GameId = "4d7y5zd7"

export const SpeedrunPlacementIcons = {
    base: "https://www.speedrun.com/static/theme/prdlmnwn/",
    variants: {
        [1]: "1st",
        [2]: "2nd",
        [3]: "3rd"
    }
}

export const SpeedrunVariables: Record<
    string,
    {
        categoryId: string
        variable?: {
            variableId: string
            values: Partial<Record<RTABoardCategory, { id: string; displayName: string }>>
        }
    }
> = {
    // Keyed by dungeon path. RaidHub's entries were raid categories; add dungeon category and variable ids only
    // after reading them from the speedrun.com API (games/4d7y5zd7/categories), never by guessing.
}
