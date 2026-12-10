// Dados do portfolio. Fonte de verdade: specs/site.md §4.
// Números de CCU são estimativas máximas de pico informadas pelo proprietário.
import type media from "@/data/media.json";

export type Lang = "en" | "pt";
export type L10n = Record<Lang, string>;
export type MediaKey = keyof typeof media;

export type Stat = { value: number; prefix?: string; suffix: string; label: L10n };

export const stats: Stat[] = [
  { value: 15, suffix: "+", label: { en: "Projects delivered", pt: "Projetos entregues" } },
  { value: 2, suffix: "+", label: { en: "Years building on Roblox", pt: "Anos criando no Roblox" } },
  { value: 590, suffix: "M+", label: { en: "Combined visits", pt: "Visitas somadas" } },
  { value: 35, prefix: "~", suffix: "K", label: { en: "Peak CCU (est.)", pt: "Pico de CCU (est.)" } },
];

export type WorkCategory = "environment" | "asset";

export type Work = {
  id: string;
  title: string;
  category: WorkCategory;
  origin: L10n;
  image: MediaKey;
  alt: L10n;
  video?: { mp4: string; webm: string };
  featured?: boolean;
};

const personal: L10n = { en: "Personal project", pt: "Projeto pessoal" };

export const works: Work[] = [
  {
    id: "dungeon",
    title: "Omni-X — Dungeon",
    category: "environment",
    origin: { en: "Omni-X", pt: "Omni-X" },
    image: "work/dungeon",
    video: { mp4: "/media/video/hero-desktop.mp4", webm: "/media/video/hero-desktop.webm" },
    featured: true,
    alt: {
      en: "Torch-lit dungeon courtyard with wooden balconies, climbing plants and a stone floor",
      pt: "Pátio de dungeon iluminado por tochas, com sacadas de madeira, plantas trepadeiras e piso de pedra",
    },
  },
  {
    id: "church",
    title: "Crescent Moon — Church",
    category: "environment",
    origin: { en: "Crescent Moon", pt: "Crescent Moon" },
    image: "work/church",
    video: { mp4: "/media/video/church.mp4", webm: "/media/video/church.webm" },
    alt: {
      en: "Gothic church nave with wooden pews, chandeliers and light beams through tall windows",
      pt: "Nave de igreja gótica com bancos de madeira, lustres e feixes de luz entrando pelas janelas altas",
    },
  },
  {
    id: "school-hall",
    title: "School Hall",
    category: "environment",
    origin: personal,
    image: "work/school-hall",
    alt: {
      en: "School hallway with blue daylight streaming through large windows onto a tiled floor",
      pt: "Corredor de escola com luz azulada entrando pelas janelas grandes sobre o piso",
    },
  },
  {
    id: "theater",
    title: "Theater",
    category: "environment",
    origin: personal,
    image: "work/theater",
    alt: {
      en: "Dark theater stage set with a city-view window, warm lamps, neon strips and red patterned carpet",
      pt: "Palco de teatro escuro com janela para a cidade, abajures quentes, neon e carpete vermelho estampado",
    },
  },
  {
    id: "poolrooms",
    title: "Poolrooms",
    category: "environment",
    origin: personal,
    image: "work/poolrooms",
    alt: {
      en: "Tiled indoor pool corridor with glowing windows and water caustics on the ceiling",
      pt: "Corredor de piscina coberta com azulejos, janelas brilhantes e reflexos da água no teto",
    },
  },
  {
    id: "pipe-organ",
    title: "Pipe Organ",
    category: "asset",
    origin: personal,
    image: "asset/pipe-organ",
    alt: { en: "Wooden pipe organ with bench in warm light", pt: "Órgão de tubos de madeira com banco, em luz quente" },
  },
  {
    id: "turret-set",
    title: "Turret Set LV1–6",
    category: "asset",
    origin: personal,
    image: "asset/turret-set",
    alt: {
      en: "Six stylized turret models showing upgrade levels one to six",
      pt: "Seis modelos de torreta estilizados mostrando os níveis de upgrade de um a seis",
    },
  },
  {
    id: "gothic-chapel",
    title: "Gothic Chapel",
    category: "asset",
    origin: personal,
    image: "asset/gothic-chapel",
    alt: {
      en: "Gothic chapel model with spires and an arched iron gate, shown with wireframe",
      pt: "Modelo de capela gótica com pináculos e portão de ferro em arco, exibido com wireframe",
    },
  },
  {
    id: "city-building-01",
    title: "City Building 01",
    category: "asset",
    origin: personal,
    image: "asset/city-building-01",
    alt: { en: "Tall residential city building model", pt: "Modelo de prédio residencial alto" },
  },
  {
    id: "city-building-02",
    title: "City Building 02",
    category: "asset",
    origin: personal,
    image: "asset/city-building-02",
    alt: {
      en: "City tower model with a glass façade and a ground-floor entrance",
      pt: "Modelo de torre urbana com fachada de vidro e entrada no térreo",
    },
  },
];

export type Game = {
  id: string;
  name: string;
  kind: "game" | "studio";
  url: string;
  image: MediaKey;
  roles: string[];
  metrics: L10n[];
  note?: L10n;
  featured?: boolean;
};

export const games: Game[] = [
  {
    id: "omni-x",
    name: "Omni-X",
    kind: "game",
    url: "https://www.roblox.com/games/131073412590872/Omini-X-Definitive-8-2",
    image: "game/omni-x",
    roles: ["Map Creator", "Game Designer", "Environment Map Artist", "3D Modeler"],
    metrics: [
      { en: "~35K peak CCU (est.)", pt: "~35K de pico de CCU (est.)" },
      { en: "Once ranked #13 by CCU on Roblox", pt: "Já chegou ao 13º lugar em CCU no Roblox" },
      { en: "130M+ visits", pt: "130M+ visitas" },
    ],
    note: {
      en: "The dungeon at the top of this page was built for Omni-X.",
      pt: "A dungeon do topo desta página foi feita para o Omni-X.",
    },
    featured: true,
  },
  {
    id: "roblox-podcasts",
    name: "Roblox Podcasts",
    kind: "game",
    url: "https://www.roblox.com/games/110584310129887/Podcasts",
    image: "game/roblox-podcasts",
    roles: ["Map Creator (contributor)", "3D Modeler"],
    metrics: [
      { en: "~15K peak CCU (est.), 18+ and regular servers", pt: "~15K de pico de CCU (est.), servidores 18+ e normais" },
      { en: "100M+ visits", pt: "100M+ visitas" },
    ],
  },
  {
    id: "whale-studio",
    name: "Whale Studio",
    kind: "studio",
    url: "https://www.roblox.com/communities/14258605/Whale-Studios#!/about",
    image: "game/whale-studio",
    roles: ["Level Designer", "Map Creator"],
    metrics: [
      { en: "Once in Roblox's top 50", pt: "Já esteve no top 50 do Roblox" },
      { en: "~7K peak CCU (est.)", pt: "~7K de pico de CCU (est.)" },
      { en: "350M+ visits", pt: "350M+ visitas" },
    ],
  },
  {
    id: "244-studios",
    name: "244 Studios",
    kind: "studio",
    url: "https://www.roblox.com/games/113501114090677/Grau-De-Montadinhas",
    image: "game/244-studios",
    roles: ["Map Creator"],
    metrics: [
      { en: "~2K peak CCU across games (est.)", pt: "~2K de pico de CCU somando os jogos (est.)" },
      { en: "~10M visits (est.)", pt: "~10M visitas (est.)" },
    ],
    note: { en: "Known for Grau De Montadinhas.", pt: "Conhecido por Grau De Montadinhas." },
  },
  {
    id: "crescent-moon",
    name: "Crescent Moon",
    kind: "game",
    url: "https://www.roblox.com/pt/games/115397634048907/Vampire-Crescent-Moon",
    image: "game/crescent-moon",
    roles: ["Asset Creator", "Map Designer", "Lighting Artist"],
    metrics: [
      { en: "550 peak CCU (est.)", pt: "550 de pico de CCU (est.)" },
      { en: "500K+ visits", pt: "500K+ visitas" },
    ],
    note: { en: "The church in the gallery is from Crescent Moon.", pt: "A igreja da galeria é do Crescent Moon." },
  },
];

export const tools = ["Roblox Studio", "Blender", "Substance Painter"];
