import type { OfferCategory } from "../../shared/constants";

export interface CategoryAsset {
  category: OfferCategory;
  src: string;
  alt: string;
  accentVar: string;
  tintVar: string;
  shortLabel: string;
}

export const HERO_CAMPUS_ASSET = {
  src: "/assets/clay/hero-campus.webp",
  alt: "Isometric matte clay campus studio island with coding, design, craft, and music alcoves",
  width: 1200,
  height: 900,
} as const;

export const STEP_ASSETS = {
  discover: {
    src: "/assets/clay/step-discover.webp",
    alt: "Clay compass on a porcelain pedestal",
    width: 384,
    height: 384,
  },
  exchange: {
    src: "/assets/clay/step-exchange.webp",
    alt: "Clay time-credit exchange tokens and hourglass",
    width: 384,
    height: 384,
  },
  earn: {
    src: "/assets/clay/step-earn.webp",
    alt: "Clay star trophy on stacked books",
    width: 384,
    height: 384,
  },
} as const;

export const EMPTY_STUDIO_ASSET = {
  src: "/assets/clay/empty-studio.webp",
  alt: "Quiet clay campus study desk with notebook and warm lamp",
  width: 480,
  height: 360,
} as const;

export const CATEGORY_ASSETS: Record<OfferCategory, CategoryAsset> = {
  Systems: {
    category: "Systems",
    src: "/assets/clay/cat-systems.webp",
    alt: "Systems miniature clay terminal and server studio",
    accentVar: "var(--cat-systems)",
    tintVar: "var(--cat-systems-bg)",
    shortLabel: "Systems",
  },
  Design: {
    category: "Design",
    src: "/assets/clay/cat-design.webp",
    alt: "Design miniature clay drafting studio",
    accentVar: "var(--cat-design)",
    tintVar: "var(--cat-design-bg)",
    shortLabel: "Design",
  },
  Data: {
    category: "Data",
    src: "/assets/clay/cat-data.webp",
    alt: "Data miniature clay bar-chart observatory",
    accentVar: "var(--cat-data)",
    tintVar: "var(--cat-data-bg)",
    shortLabel: "Data",
  },
  Languages: {
    category: "Languages",
    src: "/assets/clay/cat-languages.webp",
    alt: "Languages miniature clay book and dialogue alcove",
    accentVar: "var(--cat-languages)",
    tintVar: "var(--cat-languages-bg)",
    shortLabel: "Languages",
  },
  Music: {
    category: "Music",
    src: "/assets/clay/cat-music.webp",
    alt: "Music miniature clay guitar and synthesizer studio",
    accentVar: "var(--cat-music)",
    tintVar: "var(--cat-music-bg)",
    shortLabel: "Music",
  },
  Craft: {
    category: "Craft",
    src: "/assets/clay/cat-craft.webp",
    alt: "Craft miniature clay bookbinding workbench",
    accentVar: "var(--cat-craft)",
    tintVar: "var(--cat-craft-bg)",
    shortLabel: "Craft",
  },
};

export const MEMBER_PORTRAITS: Record<string, string> = {
  mem_ananya: "/assets/clay/member-ananya.webp",
  mem_dev: "/assets/clay/member-dev.webp",
  mem_meera: "/assets/clay/member-meera.webp",
  mem_rohan: "/assets/clay/member-rohan.webp",
};

export function getMemberPortrait(memberId: string): string | undefined {
  return MEMBER_PORTRAITS[memberId];
}

export function getCategoryAsset(category: OfferCategory): CategoryAsset {
  return CATEGORY_ASSETS[category];
}
