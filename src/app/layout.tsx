import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const interTight = Inter_Tight({ variable: "--ff-inter-tight", subsets: ["latin"], weight: ["600", "700", "800"] });
const inter = Inter({ variable: "--ff-inter", subsets: ["latin"], weight: ["400", "500", "600"] });
const instrument = Instrument_Serif({ variable: "--ff-instrument", subsets: ["latin"], weight: "400", style: "italic" });
const mono = JetBrains_Mono({ variable: "--ff-mono", subsets: ["latin"], weight: ["400", "500"] });

// Domínio de produção ainda não definido (specs/site.md §10): configure NEXT_PUBLIC_SITE_URL no build.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const description = "Roblox 3D Environment Artist. I build maps, map assets and lighting that make worlds feel alive.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "BouladoS — Roblox 3D Environment Artist",
  description,
  openGraph: {
    title: "BouladoS — Roblox 3D Environment Artist",
    description,
    type: "website",
    locale: "en_US",
    alternateLocale: ["pt_BR"],
  },
  twitter: { card: "summary_large_image", title: "BouladoS — Roblox 3D Environment Artist", description },
};

export const viewport: Viewport = {
  themeColor: "#07080a",
  colorScheme: "dark",
};

// Marca a página como "com JS" antes da pintura (as entradas ao rolar escondem o conteúdo só nesse caso).
// Se a hidratação falhar, o conteúdo reaparece sozinho em 4 s.
const bootScript = `(function(d){d.classList.add('js');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.add('no-motion')},4000)})(document.documentElement)`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${inter.variable} ${instrument.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
