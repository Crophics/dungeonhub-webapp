"use client"

import Image from "next/image"

export const HomeLogo = () => {
    return (
        <div className="relative flex h-16 items-center justify-center">
            <Image
                src="/logo.svg"
                alt=""
                className="absolute size-16 opacity-10"
                width={64}
                height={64}
                unoptimized
            />
            <h1 className="relative font-sans text-[1.7rem] font-extrabold tracking-wider whitespace-nowrap text-white uppercase min-[400px]:text-4xl sm:text-5xl sm:tracking-widest">
                Dungeon
                <span className="text-raidhub">Hub</span>
            </h1>
        </div>
    )
}
