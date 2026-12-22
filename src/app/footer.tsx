import { type LucideIcon } from "lucide-react"
import Link from "next/link"

let version = "unknown"
switch (process.env.APP_ENV) {
    case "local":
        version = "local"
        break
    case "preview":
        version = `preview-${process.env.APP_VERSION}`
        break
    case "staging":
        version = `staging-${process.env.APP_VERSION}`
        break
    case "production":
        version = `${process.env.APP_VERSION}`
        break
}

// DungeonHub has no community or contact channels yet; add them here. RaidHub's own channels are not ours to list.
const contactIcons: { url: string; Icon: LucideIcon }[] = []

export default function Footer() {
    return (
        <footer
            id="footer"
            className="bg-background/40 border-border-dark/60 h-footer mt-auto flex min-w-full justify-between overflow-hidden border-y p-2 text-sm text-zinc-500 backdrop-blur-xs">
            <div className="flex h-full flex-col items-start justify-between">
                <p>
                    Built on the open-source{" "}
                    <Link
                        href="https://github.com/Raid-Hub/Services"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-extrabold">
                        RaidHub
                    </Link>{" "}
                    project
                </p>
                <p className="text-xs text-zinc-600">Not affiliated with RaidHub or Bungie, Inc.</p>
                <p>
                    DungeonHub <span className="text-zinc-400">{version}</span>
                </p>
            </div>
            <div className="flex h-full flex-col items-end justify-between">
                <div className="flex items-center justify-center gap-4">
                    {contactIcons.map(({ url, Icon }, key) => (
                        <Link
                            key={key}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-zinc-500 transition-colors hover:text-zinc-400">
                            <Icon className="size-6" />
                        </Link>
                    ))}
                </div>
                <div className="flex items-center justify-center gap-2">
                    <Link href="/faq">FAQ</Link>
                    <Link href="/privacy">Privacy</Link>
                    <Link href="/terms">Terms</Link>
                </div>
            </div>
        </footer>
    )
}
