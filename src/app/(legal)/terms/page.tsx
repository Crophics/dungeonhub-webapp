import { type Metadata } from "next"
import { baseMetadata } from "~/lib/metadata"
import { LegalPage } from "../LegalPage"

export const metadata: Metadata = {
    title: "Terms of Service",
    openGraph: {
        ...baseMetadata.openGraph,
        title: "Terms of Service"
    }
}

const effectiveDate = new Date("December 21, 2026 12:00 PM EST")
const issuesUrl = "https://github.com/Crophics/dungeonhub-webapp/issues"

export default function Page() {
    return (
        <LegalPage title="Terms of Service" effectiveDate={effectiveDate}>
            <p>
                These terms govern your use of DungeonHub (the &quot;Site&quot;), an independent,
                non-commercial fan project that tracks Destiny 2 dungeon activity. By using the
                Site, you agree to them.
            </p>
            <h2>Not Affiliated With Bungie or RaidHub</h2>
            <p>
                DungeonHub is not affiliated with, endorsed by or sponsored by Bungie, Inc. or
                RaidHub. Destiny, Destiny 2 and related names and images are trademarks of Bungie,
                Inc. DungeonHub is built on the open-source{" "}
                <a
                    href="https://github.com/Raid-Hub/Services"
                    target="_blank"
                    rel="noopener noreferrer">
                    RaidHub
                </a>{" "}
                project.
            </p>
            <h2>Data</h2>
            <p>
                The Site shows data from the public Bungie.net API and figures we derive from it,
                such as clears, tags and rankings. Our processing can differ from Bungie&apos;s, and
                we do not guarantee that any data is complete or accurate. Your use of Bungie data
                is also subject to{" "}
                <a
                    href="https://www.bungie.net/7/en/Legal/terms"
                    target="_blank"
                    rel="noopener noreferrer">
                    Bungie&apos;s terms of use
                </a>
                . How we handle data is described in our <a href="/privacy">Privacy Policy</a>.
            </p>
            <h2>Accounts</h2>
            <p>
                Signing in is optional and handled by Bungie.net and the providers you choose to
                link. Use only your own accounts, and do not impersonate anyone.
            </p>
            <h2>Acceptable Use</h2>
            <p>
                Do not abuse the Site or its API: no automated scraping that degrades the service,
                no attempts to break or bypass its security or rate limits, and no false or
                malicious reports about other players. We may remove content, hide profiles from
                leaderboards or suspend accounts that break these rules.
            </p>
            <h2>No Warranty</h2>
            <p>
                The Site is provided &quot;as is&quot;, without warranties of any kind, and may
                change or go offline at any time. To the extent the law allows, DungeonHub and its
                contributors are not liable for any loss or damage arising from your use of the
                Site.
            </p>
            <h2>Changes</h2>
            <p>
                We may update these terms as the Site changes. The effective date above shows the
                latest version; continuing to use the Site means you accept it.
            </p>
            <h2>Contact</h2>
            <p>
                Until DungeonHub has a public domain and email address, please send questions
                through{" "}
                <a href={issuesUrl} target="_blank" rel="noopener noreferrer">
                    our GitHub issues page
                </a>
                .
            </p>
        </LegalPage>
    )
}
