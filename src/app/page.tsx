import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { Games } from "@/components/Games";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { LangProvider } from "@/components/LangProvider";
import { MobileBar } from "@/components/MobileBar";
import { Motion } from "@/components/Motion";
import { Outside } from "@/components/Outside";
import { Process } from "@/components/Process";
import { Services } from "@/components/Services";
import { SkipLink } from "@/components/SkipLink";
import { Stats } from "@/components/Stats";
import { Toast } from "@/components/Toast";
import { Work } from "@/components/Work";

// Ordem das seções: specs/site.md §7.
export default function Home() {
  return (
    <LangProvider>
      <SkipLink />
      <Header />
      <main id="main">
        <Hero />
        <Stats />
        <Work />
        <Games />
        <Services />
        <Process />
        <About />
        <Outside />
        <Contact />
      </main>
      <Footer />
      <MobileBar />
      <Toast />
      <Cursor />
      <Motion />
    </LangProvider>
  );
}
