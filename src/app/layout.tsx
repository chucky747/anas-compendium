import type { Metadata } from "next";
import { Navigation } from "@/components/layout/Navigation";
import { ConditionalFooter } from "@/components/layout/ConditionalFooter";
import { getSiteConfig } from "@/lib/config";
import "@/styles/globals.css";

/**
 * Root layout — provides the structural shell (nav, main, footer)
 * for every page. Fonts, metadata, and global styles are loaded here.
 */
export function generateMetadata(): Metadata {
  const config = getSiteConfig();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: {
      default: config.seo.default_title,
      template: config.seo.title_template,
    },
    description: config.seo.default_description,
    openGraph: {
      title: config.seo.default_title,
      description: config.seo.default_description,
      images: [config.seo.og_image],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const config = getSiteConfig();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Prevent FOUC for dark mode */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.getItem('theme') === 'dark' ||
                    (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] antialiased">
        <Navigation
          siteName={config.site.name}
          tagline={config.site.tagline}
          links={config.navigation.main}
        />
        <main className="flex-1">{children}</main>
        <ConditionalFooter
          artistName={config.artist.name}
          contactEmail={config.artist.contact_email}
          social={config.artist.social}
          navLinks={config.navigation.main}
          tagline={config.footer?.tagline}
          copyrightText={config.footer?.copyrightText}
        />
      </body>
    </html>
  );
}
