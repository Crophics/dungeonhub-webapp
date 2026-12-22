import { type Metadata } from "next"
import { baseMetadata } from "~/lib/metadata"
import { LegalPage } from "../LegalPage"

export const metadata: Metadata = {
    title: "Privacy Policy",
    openGraph: {
        ...baseMetadata.openGraph,
        title: "Privacy Policy"
    }
}

const effectiveDate = new Date("December 21, 2026 12:00 PM EST")
const issuesUrl = "https://github.com/Crophics/dungeonhub-webapp/issues"

export default function Page() {
    return (
        <LegalPage title="Privacy Policy" effectiveDate={effectiveDate}>
            <p>
                This policy explains what DungeonHub (the &quot;Site&quot;) stores and why.
                DungeonHub is an independent fan project that tracks Destiny 2 dungeon activity. It
                is not affiliated with or endorsed by Bungie, Inc. or RaidHub.
            </p>
            <h2>Public Destiny 2 Data</h2>
            <p>
                Most of what the Site shows comes from the public Bungie.net API: player names and
                platforms, emblems, and the activity history and post-game carnage reports of
                dungeon runs. We store this data to build profiles and leaderboards. It is the same
                data anyone can see through Bungie.net. If you make your activity private in your{" "}
                <a
                    href="https://www.bungie.net/7/en/User/Account/Privacy"
                    target="_blank"
                    rel="noopener noreferrer">
                    Bungie.net privacy settings
                </a>
                , we can no longer read it, but runs we stored earlier may remain.
            </p>
            <h2>Optional Sign-In</h2>
            <p>
                You can use the Site without an account. If you sign in with Bungie.net, we store
                your Bungie.net membership ID, display name and avatar, the Destiny profiles linked
                to it, a session cookie that keeps you signed in, and the sign-in tokens Bungie
                issues. If you choose to link Discord, Twitch, Twitter or YouTube, we store that
                account&apos;s ID, display name and profile link, and its sign-in tokens. A linked
                provider may share an email address with us; we do not display it or use it to
                contact you. Settings you choose while signed in (such as a pinned activity or a
                profile vanity URL) and reports you submit about suspicious runs are also stored
                with your account.
            </p>
            <h2>Your Browser</h2>
            <p>
                The Site keeps your preferences and a cached copy of the Destiny game manifest in
                your browser&apos;s local storage and IndexedDB. This data stays on your device; you
                can clear it at any time in your browser settings. The only cookies the Site sets
                are the ones sign-in needs and one that remembers whether a sidebar is open; it uses
                no advertising or tracking cookies.
            </p>
            <h2>Error Reports</h2>
            <p>
                When error monitoring is enabled, technical details of errors (the page, the error,
                and your browser and operating system) are sent to Sentry so we can fix problems.
            </p>
            <h2>Sharing</h2>
            <p>
                We do not sell your data or share it with advertisers. Public Destiny data is shown
                on the Site and through its API, as it is on Bungie.net. Account data is shared only
                with the services that run the Site (hosting, database and error monitoring) or when
                the law requires it.
            </p>
            <h2>Deleting Your Data</h2>
            <p>
                You can unlink a provider from your account settings. To have your account and its
                data deleted, open a request on our issues page (below); please do not post private
                information there.
            </p>
            <h2>Changes</h2>
            <p>
                We may update this policy as the Site changes. The effective date above shows the
                latest version.
            </p>
            <h2>Contact</h2>
            <p>
                Until DungeonHub has a public domain and email address, please send questions about
                this policy through{" "}
                <a href={issuesUrl} target="_blank" rel="noopener noreferrer">
                    our GitHub issues page
                </a>
                .
            </p>
        </LegalPage>
    )
}
