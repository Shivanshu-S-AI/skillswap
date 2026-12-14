import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Coins,
  Sparkles,
  Users,
} from "lucide-react";
import { Link } from "react-router";
import { OFFER_CATEGORIES } from "../../shared/constants";
import type { OfferSummary } from "../../shared/types";
import { api } from "../api/client";
import { HERO_CAMPUS_ASSET, STEP_ASSETS } from "../assets/registry";
import { OfferCard } from "../components/marketplace/OfferCard";
import {
  ClayStage3D,
  ClayTiltCard,
  MagneticLink,
} from "../components/motion";
import { Badge, LoadingState } from "../components/ui";
import { getStudentRollNumber } from "../lib/config";
import {
  refreshScrollTriggers,
  runHeroMotion,
  runScrollReveals,
  useGsapScope,
} from "../motion/gsap";

const EXCHANGE_STEPS = [
  {
    num: "01",
    title: "Discover",
    rule: "Category · Level · Open Slots",
    asset: STEP_ASSETS.discover,
  },
  {
    num: "02",
    title: "Exchange",
    rule: "30 / 60 min · 1–5 CR · Zero Cash",
    asset: STEP_ASSETS.exchange,
  },
  {
    num: "03",
    title: "Earn",
    rule: "Teach Peers · Credit Ledger",
    asset: STEP_ASSETS.earn,
  },
] as const;

const EXCHANGE_RULES = [
  { value: "10 CR", label: "Starting Grant", tag: "Every new member" },
  { value: "1–5 CR", label: "Session Cost", tag: "Bounded peer rate" },
  { value: "30 / 60m", label: "Fixed Blocks", tag: "Structured time" },
  { value: "0 SELF", label: "Peer Only", tag: "No self-booking" },
] as const;

export function LandingPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [featuredOffers, setFeaturedOffers] = useState<OfferSummary[]>([]);
  const [totalOfferCount, setTotalOfferCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const roll = getStudentRollNumber();

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      api.listOffers({ featured: true, sort: "featured" }, controller.signal),
      api.listOffers({ sort: "featured" }, controller.signal),
    ])
      .then(([featured, all]) => {
        setFeaturedOffers(featured.slice(0, 4));
        setTotalOfferCount(all.length);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setFeaturedOffers([]);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!loading) {
      refreshScrollTriggers();
    }
  }, [loading]);

  useGsapScope(
    rootRef,
    () => {
      if (rootRef.current) {
        runHeroMotion(rootRef.current);
        runScrollReveals(rootRef.current);
      }
    },
    []
  );

  const [leadOffer, ...secondaryOffers] = featuredOffers;

  return (
    <div ref={rootRef}>
      <a href="#landing-main" className="skip-link">
        Skip to content
      </a>

      {/* 01. Navigation */}
      <header className="ss-landing-header">
        <div className="ss-container ss-header__inner">
          <Link to="/" className="ss-brand" aria-label="SkillSwap home">
            <span className="ss-brand__mark" aria-hidden="true">
              SS
            </span>
            <span>SkillSwap</span>
          </Link>

          <nav className="ss-nav-list" aria-label="Landing navigation">
            <a href="#how-it-works" className="ss-nav-item ss-landing-nav-link">
              How it works
            </a>
            <Link to="/app/marketplace" className="ss-nav-item ss-landing-nav-link">
              Explore
            </Link>
            <MagneticLink to="/select-member" className="ss-btn ss-btn--primary ss-btn--sm">
              <span>Enter SkillSwap</span>
              <ArrowRight size={14} aria-hidden="true" />
            </MagneticLink>
          </nav>
        </div>
      </header>

      <main id="landing-main">
        {/* 02. Hero */}
        <section className="ss-hero">
          <div className="ss-container">
            <div className="ss-hero__dispatch-bar" data-hero-fade>
              <span className="ss-hero__dispatch-title">
                <Sparkles size={14} aria-hidden="true" />
                <span>CAMPUS SKILL STUDIO · TIME CREDIT EXCHANGE</span>
              </span>
              <span
                className="ss-roll-badge"
                title={
                  roll.isConfigured
                    ? `Student Roll Number: ${roll.displayLabel}`
                    : "Configure VITE_STUDENT_ROLL_NUMBER in .env.local"
                }
              >
                <span>ROLL NO.</span>
                <strong>{roll.displayLabel}</strong>
              </span>
            </div>

            <div className="ss-hero__grid">
              <div>
                <h1 className="ss-hero__headline">
                  <span className="ss-hero__line">
                    <span className="ss-hero__line-inner" data-hero-line>
                      Trade Time.
                    </span>
                  </span>
                  <span className="ss-hero__line">
                    <span className="ss-hero__line-inner" data-hero-line>
                      Master Skills.
                    </span>
                  </span>
                </h1>

                <p className="ss-hero__sub" data-hero-fade>
                  Peer teaching studios backed by time credits. Zero money.
                </p>

                <div className="ss-hero__cta-row" data-hero-fade>
                  <MagneticLink to="/app/marketplace" className="ss-btn ss-btn--primary ss-btn--lg">
                    <span>Explore Skills</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </MagneticLink>
                  <Link to="/select-member" className="ss-btn ss-btn--secondary ss-btn--lg">
                    <Users size={16} aria-hidden="true" />
                    <span>Choose Character</span>
                  </Link>
                </div>

                <div className="ss-hero__metrics" data-hero-fade>
                  <div className="ss-hero__metric-pill">
                    <div className="ss-hero__metric-val tabular-nums">10 CR</div>
                    <div className="ss-hero__metric-lbl">Initial Grant</div>
                  </div>
                  <div className="ss-hero__metric-pill">
                    <div className="ss-hero__metric-val tabular-nums">
                      {totalOfferCount ?? "14"}
                    </div>
                    <div className="ss-hero__metric-lbl">Active Offers</div>
                  </div>
                  <div className="ss-hero__metric-pill">
                    <div className="ss-hero__metric-val tabular-nums">
                      {OFFER_CATEGORIES.length}
                    </div>
                    <div className="ss-hero__metric-lbl">Studios</div>
                  </div>
                </div>
              </div>

              {/* Sculpted Clay Campus Skill-World Diorama Showcase */}
              <ClayStage3D
                className="ss-hero-diorama"
                stageClassName="ss-hero-diorama__stage"
                ariaLabel="SkillSwap miniature campus studios"
              >
                <img
                  src={HERO_CAMPUS_ASSET.src}
                  alt={HERO_CAMPUS_ASSET.alt}
                  width={HERO_CAMPUS_ASSET.width}
                  height={HERO_CAMPUS_ASSET.height}
                  fetchPriority="high"
                  className="ss-hero-diorama__img"
                />
                <div
                  className="ss-hero-diorama__coin"
                  data-ticket-stamp
                  data-clay-float="1.25"
                >
                  <Coins size={15} aria-hidden="true" />
                  <span>1:1 TIME CREDIT</span>
                </div>
                <div className="ss-hero-diorama__roll" data-clay-float="0.9">
                  <span className="ss-hero-diorama__roll-lbl">ROLL</span>
                  <strong className="mono">{roll.displayLabel}</strong>
                </div>
              </ClayStage3D>
            </div>
          </div>
        </section>

        {/* 03. How It Works */}
        <section id="how-it-works" className="ss-section" data-reveal>
          <div className="ss-container">
            <div className="ss-section__head">
              <h2 className="ss-section__title">How It Works</h2>
              <Badge tone="neutral">Discover → Exchange → Earn</Badge>
            </div>

            <div className="ss-track">
              {EXCHANGE_STEPS.map(({ num, title, rule, asset }) => (
                <ClayTiltCard key={num} as="div" className="ss-track__step">
                  <div className="ss-track__head">
                    <span className="ss-track__num">{num}</span>
                  </div>
                  <div className="ss-track__art-frame">
                    <img
                      src={asset.src}
                      alt={asset.alt}
                      width={asset.width}
                      height={asset.height}
                      loading="lazy"
                      data-clay-depth
                      className="ss-track__art"
                    />
                  </div>
                  <h3 className="ss-track__title">{title}</h3>
                  <div className="ss-track__rule">{rule}</div>
                </ClayTiltCard>
              ))}
            </div>
          </div>
        </section>

        {/* 04. Featured Skills */}
        <section className="ss-section" data-reveal>
          <div className="ss-container">
            <div className="ss-section__head">
              <h2 className="ss-section__title">Featured Studios</h2>
              <Link to="/app/marketplace" className="ss-btn ss-btn--secondary ss-btn--sm">
                <span>All Offers</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {loading ? (
              <LoadingState rows={3} label="Loading featured offers" />
            ) : (
              <div className="ss-featured-grid">
                {leadOffer && (
                  <div className="ss-featured-grid__lead">
                    <OfferCard offer={leadOffer} variant="featured" />
                  </div>
                )}
                {secondaryOffers.map((offer) => (
                  <OfferCard key={offer.id} offer={offer} variant="editorial" />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 05. Exchange Rules */}
        <section className="ss-section" data-reveal>
          <div className="ss-container">
            <div className="ss-section__head">
              <h2 className="ss-section__title">Exchange Rules</h2>
              <Badge tone="burgundy">Ledger Invariants</Badge>
            </div>

            <div className="ss-rules-ledger">
              {EXCHANGE_RULES.map((rule) => (
                <div key={rule.label} className="ss-rule-cell">
                  <div className="ss-rule-cell__num tabular-nums">{rule.value}</div>
                  <div className="ss-rule-cell__label">{rule.label}</div>
                  <div className="ss-rule-cell__tag">{rule.tag}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 06. Final CTA */}
        <section className="ss-final-cta" data-reveal>
          <div className="ss-container ss-final-cta__inner">
            <h2 className="ss-section__title">Start with 10 Credits.</h2>
            <div className="ss-final-cta__actions">
              <MagneticLink to="/app/marketplace" className="ss-btn ss-btn--primary ss-btn--lg">
                <Coins size={16} aria-hidden="true" />
                <span>Enter Marketplace</span>
              </MagneticLink>
              <Link to="/select-member" className="ss-btn ss-btn--secondary ss-btn--lg">
                <span>Choose Character</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="ss-footer">
        <div className="ss-container ss-footer__inner">
          <div className="mono">
            SKILLSWAP · CAMPUS TIME EXCHANGE · ROLL: {roll.displayLabel}
          </div>
          <div className="ss-footer__links">
            <Link to="/app/marketplace">Explore</Link>
            <Link to="/app/sessions">Sessions</Link>
            <Link to="/app/wallet">Wallet</Link>
            <Link to="/app/mentor">Teach</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
