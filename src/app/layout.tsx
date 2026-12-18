import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import SwRegister from "@/components/SwRegister";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — cricket training sessions in 30 seconds`, template: `%s | ${site.name}` },
  description: site.description,
  manifest: "/manifest.webmanifest",
  openGraph: { type: "website", siteName: site.name, title: `${site.name} — ${site.tagline}`, description: site.description, url: site.url },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: site.name, statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#023a1f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <footer className="site-footer">
          <div className="container footer-grid">
            <div>
              <h4>CAZ-Coach</h4>
              <p>
                Cricket sessions, sorted — for the coaches who give up their evenings and weekends. Part of the Rugby Anthem Zone family.
              </p>
              <p className="small">© {new Date().getFullYear()} The Rugby Anthem Zone. All rights reserved.</p>
              <p className="small">
                Drills and safety notes are guidance only. Always follow your board&apos;s age-group regulations and use your own judgement on the day.
              </p>
            </div>
            <div>
              <h4>Coach</h4>
              <ul>
                <li><Link href="/build/">Build a session</Link></li>
                <li><Link href="/drills/">Drill library</Link></li>
                <li><Link href="/season/">Season planner</Link></li>
                <li><Link href="/coach/">AI Coach</Link></li>
              </ul>
            </div>
            <div>
              <h4>About</h4>
              <ul>
                <li><Link href="/pricing/">Pricing</Link></li>
                <li><Link href="/founders/">Founders&apos; wall</Link></li>
                <li><Link href="/legal/">Privacy & terms</Link></li>
                <li><a href={site.tiktokUrl}>Follow us on TikTok</a></li>
                {site.email && <li><a href={`mailto:${site.email}`}>Contact</a></li>}
              </ul>
            </div>
            <div>
              <h4>Rugby Anthem Zone family</h4>
              <ul>
                <li><a href="https://www.rugbyanthemzone.com">Rugby Anthem Zone</a> — the rugby app</li>
                <li><a href="https://www.t-raz.co.za">T-RAZ</a> — rugby travel</li>
                <li><a href="https://www.raz-coach.co.za">RAZ-Coach</a> — rugby coaching</li>
                <li><a href="https://www.t-caz.co.za">T-CAZ</a> — cricket travel</li>
              </ul>
            </div>
          </div>
        </footer>
        <SwRegister />
      </body>
    </html>
  );
}
