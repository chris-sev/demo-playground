import type { Metadata } from "next";
import Link from "next/link";
import { Metrics } from "@/components/roadshow/metrics";
import { Header } from "@/components/roadshow/header";
import { Icon } from "@/components/roadshow/icon";
import { SITE } from "@/lib/site";
import { entries } from "@/lib/roadshow";
import "./globals.css";
import "./planning.css";
export const metadata: Metadata = {
  title: { default: SITE.name, template: "%s · " + SITE.name },
  description: SITE.description,
};
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="tour">
        <div id="app">
          <Header resources={entries().map((item) => item.href)} />
          <main id="content" tabIndex={-1}>
            {children}
            <footer>
              <span>Auth0 Developer Relations</span>
              <Link href="/submit">
                Submit a resource <Icon name="arrow" size={16} />
              </Link>
            </footer>
          </main>
        </div>
        <Metrics />
      </body>
    </html>
  );
}
