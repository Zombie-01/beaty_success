import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { MotionConfig } from "framer-motion";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { ChatWidget } from "@/components/layout/ChatWidget";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MenuOverlay } from "@/components/layout/MenuOverlay";
import { Butterfly } from "@/components/butterfly/Butterfly";
import { applyOverrides } from "@/content/products";
import { CartProvider } from "@/lib/cart";
import { getCatalogOverrides } from "@/lib/catalog";
import { I18nProvider } from "@/lib/i18n";
import { INTRO_BOOT_SCRIPT } from "@/lib/intro-store";
import { SITE } from "@/content/site";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <Butterfly colors={["#E64B91", "#9870A8"]} size={90} className="mx-auto" />
        <h1 className="mt-6 font-display text-6xl text-foreground">404</h1>
        <h2 className="mt-2 font-display text-2xl italic text-foreground">
          This butterfly flew away
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="label-caps inline-flex items-center justify-center rounded-full bg-primary px-6 py-3.5 text-primary-foreground transition-opacity hover:opacity-85"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-3xl text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="label-caps inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 text-primary-foreground"
          >
            Try again
          </button>
          <a
            href="/"
            className="label-caps inline-flex items-center justify-center rounded-full bg-secondary px-5 py-3 text-foreground"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // /admin product edits: applied on the server before any child loader runs, and handed to
  // the browser through window.__BS_CATALOG__ (see RootShell) so hydration sees the same prices.
  beforeLoad: async () => {
    if (typeof window !== "undefined") return { catalog: window.__BS_CATALOG__ ?? {} };
    const catalog = await getCatalogOverrides();
    applyOverrides(catalog);
    return { catalog };
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Beauty Success — The Art of Fragrance" },
      {
        name: "description",
        content: "Beauty Success Mongolia — a French house of fragrance and beauty in Ulaanbaatar.",
      },
      { name: "author", content: "Beauty Success Mongolia" },
      { name: "theme-color", content: "#F8F3EA" },
      { property: "og:site_name", content: "Beauty Success" },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE.url}/beauty-success-logo.png` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Manrope:wght@300;400;500;600&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
    ],
    scripts: [
      { children: INTRO_BOOT_SCRIPT },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Store",
          name: `${SITE.name} Mongolia`,
          url: SITE.url,
          logo: `${SITE.url}/beauty-success-logo.png`,
          telephone: SITE.phone,
          address: SITE.address
            ? {
                "@type": "PostalAddress",
                streetAddress: SITE.address.en,
                addressLocality: "Ulaanbaatar",
                addressCountry: "MN",
              }
            : undefined,
          sameAs: [SITE.facebook, SITE.instagram, SITE.youtube].filter(Boolean),
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const ctx = Route.useRouteContext();
  const catalog = (typeof window !== "undefined" ? window.__BS_CATALOG__ : ctx.catalog) ?? {};
  return (
    <html lang="mn" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `window.__BS_CATALOG__=${JSON.stringify(catalog).replace(/</g, "\\u003c")}`,
          }}
        />
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <I18nProvider>
          <CartProvider>
            <a
              href="#main"
              className="label-caps sr-only z-[90] rounded-full bg-foreground px-4 py-2 text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
            >
              Skip to content
            </a>
            <Header onMenu={openMenu} />
            <MenuOverlay open={menuOpen} onClose={closeMenu} />
            <CartDrawer />
            <main id="main">
              {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
              <Outlet />
            </main>
            <Footer />
            <ChatWidget />
          </CartProvider>
        </I18nProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}
