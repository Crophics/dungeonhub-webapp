"use client"
import "katex/dist/katex.min.css"
import { BlockMath } from "react-katex"

export const WFRAnswer = () => {
    const dungeonNumber = 11
    const placement = 26
    const wfrExample = (Math.pow(1.25, dungeonNumber - 1) / Math.sqrt(placement)).toFixed(3)

    return (
        <div className="space-y-4">
            <p>
                The <strong>Contest Rating</strong> measures your placements in Dungeon Contest and
                Day One races (teams of at most 3 players). Newer dungeons are weighted more
                heavily, and higher placements award proportionally more points. The formula is:
            </p>

            <BlockMath
                math={`\\sum_{d=1}^{\\text{total dungeons}} \\frac{1.25^{(d-1)}}{\\sqrt{\\text{placement}(d)}}`}
            />

            <p className="text-center">
                For example, if you placed <strong>{placement}th</strong> in Equilibrium, the{" "}
                {dungeonNumber}th dungeon, your partial rating for that dungeon would be:
            </p>

            <BlockMath
                math={`\\frac{1.25^{(${dungeonNumber}-1)}}{\\sqrt{${placement}}} \\approx ${wfrExample}`}
            />
        </div>
    )
}
