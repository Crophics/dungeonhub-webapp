import Link from "next/link"
import { useCallback, useMemo } from "react"
import { useDebouncedHover } from "~/hooks/util/useDebouncedHover"
import { Tag } from "~/models/tag"
import styles from "./raids.module.css"

/** @deprecated */
const RaceTagLabel = ({
    rank,
    isDayOne,
    isContest,
    instanceId,
    setActiveId
}: {
    rank: number | null
    instanceId: string
    isDayOne: boolean
    isContest: boolean
    setActiveId: (instanceId: string) => void
}) => {
    const label = useRaceLabel({ rank, isDayOne, isContest })

    const hoverAction = useCallback(() => {
        if (instanceId) setActiveId(instanceId)
    }, [instanceId, setActiveId])

    const { handleHover, handleLeave } = useDebouncedHover({ action: hoverAction, debounce: 750 })

    return label ? (
        <Link
            className={styles["race-tag"]}
            href={`/pgcr/${instanceId}`}
            onMouseEnter={handleHover}
            onMouseLeave={handleLeave}>
            <span>{label}</span>
        </Link>
    ) : null
}

const useRaceLabel = (props: {
    rank: number | null
    isDayOne: boolean
    isContest: boolean
}): string | null => {
    const tag = useMemo(() => {
        if (props.isContest) {
            return Tag.CONTEST
        } else if (props.isDayOne) {
            return Tag.DAY_ONE
        } else {
            return null
        }
    }, [props.isDayOne, props.isContest])

    if (tag) {
        return `${tag}${props.rank ? ` #${props.rank}` : ""}`
    } else {
        return null
    }
}
export default RaceTagLabel
