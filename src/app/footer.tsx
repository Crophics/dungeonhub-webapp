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
            className="bg-background/40 border-border-dark/60 h-footer mt-auto flex min-w-full flex-col justify-center gap-1 overflow-hidden border-y px-3 py-2 text-sm text-zinc-500 backdrop-blur-xs">
            <p>
                Built on the open-source{" "}
                <Link
                    href="https://github.com/Raid-Hub/Services"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-extrabold hover:text-zinc-400">
                    RaidHub
                </Link>{" "}
                project · Not affiliated with RaidHub or Bungie, Inc.
            </p>
            <div className="flex items-center justify-between gap-4">
                <p>
                    DungeonHub <span className="text-zinc-400">{version}</span>
                </p>
                <div className="flex items-center gap-4">
                    {contactIcons.map(({ url, Icon }, key) => (
                        <Link
                            key={key}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-zinc-500 transition-colors hover:text-zinc-400">
                            <Icon className="size-5" />
                        </Link>
                    ))}
                    <nav className="flex items-center gap-2">
                        <Link href="/faq" className="hover:text-zinc-400">
                            FAQ
                        </Link>
                        <span aria-hidden>·</span>
                        <Link href="/privacy" className="hover:text-zinc-400">
                            Privacy
                        </Link>
                        <span aria-hidden>·</span>
                        <Link href="/terms" className="hover:text-zinc-400">
                            Terms
                        </Link>
                    </nav>
                </div>
            </div>
        </footer>
    )
}
