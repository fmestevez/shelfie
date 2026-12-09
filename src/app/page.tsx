import { AccountMenu, AppMenu, SkipLink } from "@theboardgamesfamily/ui";
import ClientApp from "@/components/ClientApp";
import { CollectionForm } from "@/components/CollectionForm";
import { LoadStatus } from "@/components/LoadStatus";
import { WelcomeGate } from "@/components/WelcomeGate";
import { Credit } from "@/components/Credit";
import { CREATOR_NAME, CREATOR_SITE, CREATOR_URL, REPO_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: "GameApplication",
  applicationSubCategory: "Board game collection shelf planner",
  operatingSystem: "Any (web browser with WebGL)",
  browserRequirements: "Requires WebGL",
  inLanguage: "en",
  image: `${SITE_URL}/opengraph-image`,
  screenshot: `${SITE_URL}/opengraph-image`,
  // The same organization as on the homepage and in the other apps.
  author: {
    "@type": "Organization",
    "@id": `${CREATOR_SITE}/#organization`,
    name: CREATOR_NAME,
    url: CREATOR_SITE,
    sameAs: [CREATOR_URL],
  },
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  license: "https://www.gnu.org/licenses/gpl-3.0.html",
  codeRepository: REPO_URL,
  featureList: [
    "Import a BoardGameGeek collection by username",
    "Real box sizes from each game's BGG versions",
    "IKEA Kallax and Billy shelves, or custom shelves with your own measurements",
    "Sort by type, theme, category, mechanism, family, designer, artist, publisher, series, colour, size, year, complexity or rating",
    "Sort by player count, best player count, playing time, your plays or your own rating",
    "Upright, stacked or mixed boxes, rows behind rows, spacing and alignment",
    "Physics mode and manual drag-and-drop placement",
    "Five rooms, from a living room to a game café",
    "Find any game on the shelves by name",
    "Share links and image export",
  ],
};

export default function Page() {
  return (
    <>
      <SkipLink />
      <header className="flex h-14 shrink-0 items-center justify-between border-b bg-background px-3">
        <AppMenu app="shelfie" face="/family.png" />
        <AccountMenu quiet />
      </header>
      <ClientApp />
      <WelcomeGate>
        <section
          aria-labelledby="intro-title"
          className="pointer-events-none fixed inset-x-0 bottom-0 top-14 z-[5] flex items-start justify-center overflow-y-auto p-4 md:items-center"
        >
          <div className="pointer-events-auto max-w-md rounded-2xl bg-card/95 p-6 text-foreground shadow-2xl ring-1 ring-border backdrop-blur">
            <h1 id="intro-title" className="text-2xl font-bold tracking-tight">
              See your board game collection on real shelves
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Shelfie loads your <strong>BoardGameGeek</strong> collection, works out every box size, and packs the
              games onto IKEA <strong>Kallax</strong> and <strong>Billy</strong> shelves, or shelves with your own
              measurements, in 3D. Plan your shelves before you buy them, or find space for your next game.
            </p>
            <div className="mt-4">
              <CollectionForm label="Your BoardGameGeek username" demo />
              <LoadStatus className="mt-3" />
            </div>
            <ul className="mt-4 list-disc space-y-1 border-t border-border pl-5 pt-4 text-sm text-muted-foreground">
              <li>Sort by type, theme, mechanism, player count, playing time, your plays or colour</li>
              <li>Stand boxes up, stack them, or mix both; use rows behind rows</li>
              <li>Move the boxes around, or place every game yourself</li>
              <li>Fix box sizes, add or remove games, share a link or save a picture</li>
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              Free and{" "}
              <a href={REPO_URL} className="underline hover:text-foreground" rel="noopener">
                open source
              </a>
              . Not affiliated with BoardGameGeek or IKEA.
            </p>
            <Credit className="mt-1 text-xs text-muted-foreground" />
          </div>
        </section>
      </WelcomeGate>
      <script
        type="application/ld+json"
        // Static, trusted data; escaping "<" keeps it from closing the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
