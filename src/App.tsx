import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import {
  BUSINESS_INFO,
  IMAGES,
  MENU_CATEGORIES,
  MENU_DISHES,
  SHOWCASE_STAGES,
  SPICE_STYLES,
  type MenuCategoryId,
  type SpiceStyleId,
} from './data/menu';

gsap.registerPlugin(ScrollTrigger);

interface OrderItem {
  key: string;
  dishId: string;
  dishName: string;
  image: string;
  style: SpiceStyleId;
  portionLabel: string;
  unitPrice: number;
  qty: number;
}

interface ConfirmedReceipt {
  ticketId: string;
  items: OrderItem[];
  total: number;
  placedAt: string;
}

function ResilientImg({
  src,
  alt,
  className,
  fallbackTitle,
  ...rest
}: React.ImgHTMLAttributes<HTMLImageElement> & { fallbackTitle: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div className={`media-fallback ${className ?? ''}`} role="img" aria-label={alt}>
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M14 4V24M9.5 10C9.5 8 11.5 6.5 14 6.5C16.5 6.5 18.5 8 18.5 10C18.5 14 17 19.5 14 21.5C11 19.5 9.5 14 9.5 10Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [style, setStyle] = useState<SpiceStyleId>('classic');
  const [category, setCategory] = useState<MenuCategoryId>('shawarma');
  const [dishId, setDishId] = useState<string>(MENU_DISHES[0].id);
  const [portionIdx, setPortionIdx] = useState<number>(1);
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const [bag, setBag] = useState<OrderItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [receipt, setReceipt] = useState<ConfirmedReceipt | null>(null);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);

  const categoryDishes = MENU_DISHES.filter((d) => d.category === category);
  const activeDish =
    MENU_DISHES.find((d) => d.id === dishId) ?? categoryDishes[0] ?? MENU_DISHES[0];
  const safePortionIdx = Math.min(portionIdx, activeDish.portions.length - 1);
  const activePortion = activeDish.portions[safePortionIdx];
  const activeStyleMeta = SPICE_STYLES[style];
  const activeUnitPrice = activePortion.price + activeStyleMeta.priceDelta;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 14;
      targetRotX = -ny * 10;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(
            2
          )}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(
            -curRotY * 1.4
          ).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.01})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 4) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=280%',
            pin: true,
            scrub: 0.65,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 28,
          scale: 0.96,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 110);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleCategoryChange = (nextCategory: MenuCategoryId) => {
    setCategory(nextCategory);
    const firstDish = MENU_DISHES.find((d) => d.category === nextCategory);
    if (firstDish) {
      setDishId(firstDish.id);
      setPortionIdx(1);
    }
  };

  const handleDishChange = (nextDishId: string) => {
    setDishId(nextDishId);
    setPortionIdx(1);
  };

  const addToOrder = () => {
    setReceipt(null);
    const itemKey = `${activeDish.id}-${style}-${activePortion.label}`;
    setBag((prev) => {
      const idx = prev.findIndex((item) => item.key === itemKey);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          key: itemKey,
          dishId: activeDish.id,
          dishName: activeDish.name,
          image: activeDish.image,
          style,
          portionLabel: activePortion.label,
          unitPrice: activeUnitPrice,
          qty: 1,
        },
      ];
    });
    setDrawerOpen(true);
  };

  const updateBagQty = (idx: number, delta: number) => {
    setBag((prev) => {
      const next = [...prev];
      const updatedQty = next[idx].qty + delta;
      if (updatedQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: updatedQty };
      }
      return next;
    });
  };

  const handlePlaceOrder = () => {
    if (bag.length === 0) return;
    const randomCode = Math.floor(100 + Math.random() * 899);
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setReceipt({
      ticketId: `ABW-${randomCode}`,
      items: [...bag],
      total: totalPrice,
      placedAt: nowLabel,
    });
    setBag([]);
  };

  const handleStartNewOrder = () => {
    setReceipt(null);
    setDrawerOpen(false);
  };

  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = bag.reduce(
    (sum, item) => sum + item.unitPrice * item.qty,
    0
  );

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a
            href="#hero"
            className="brand-lockup"
            aria-label="Al-Baik World Home"
          >
            <svg
              className="brand-mark"
              width="24"
              height="24"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M14 3.5V24.5M9 10C9 7.8 11.2 6.2 14 6.2C16.8 6.2 19 7.8 19 10C19 14.2 17.2 19.6 14 21.8C10.8 19.6 9 14.2 9 10Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10.4 12.2H17.6M11.4 16.4H16.6"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            <span className="brand-wordmark">{BUSINESS_INFO.name}</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            <a href="#showcase" className="nav-link">
              Showcase
            </a>
            <a href="#compare" className="nav-link">
              Signature
            </a>
            <a href="#craft" className="nav-link">
              Kitchen
            </a>
            <a href="#order" className="nav-link">
              Menu
            </a>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn theme-toggle"
              id="theme-toggle"
              aria-label="Toggle color theme"
              title="Switch light or dark theme"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              <svg
                id="theme-icon-sun"
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="128"
                  cy="128"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="18"
                />
                <line
                  x1="128"
                  y1="24"
                  x2="128"
                  y2="44"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="128"
                  y1="212"
                  x2="128"
                  y2="232"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="24"
                  y1="128"
                  x2="44"
                  y2="128"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="212"
                  y1="128"
                  x2="232"
                  y2="128"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="54"
                  y1="54"
                  x2="68"
                  y2="68"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="188"
                  y1="188"
                  x2="202"
                  y2="202"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="54"
                  y1="202"
                  x2="68"
                  y2="188"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="188"
                  y1="68"
                  x2="202"
                  y2="54"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
              </svg>
              <svg
                id="theme-icon-moon"
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M210.69 158.18A96.78 96.78 0 0 1 192 160 96.11 96.11 0 0 1 96 64a96.78 96.78 0 0 1 1.82-18.69A96.04 96.04 0 1 0 210.69 158.18Z"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="icon-btn bag-trigger"
              id="bag-trigger"
              aria-label="Open order bag"
              onClick={() => setDrawerOpen(true)}
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="32"
                  y="72"
                  width="192"
                  height="144"
                  rx="16"
                  stroke="currentColor"
                  strokeWidth="18"
                />
                <path
                  d="M88 72V64a40 40 0 0 1 80 0v8"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
              </svg>
              <span className="bag-count" id="bag-count">
                {totalQty}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* SECTION 1: Asymmetric Split Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-meta">
                <span>Bhadohi, Uttar Pradesh</span>
                <span aria-hidden="true">·</span>
                <span>{BUSINESS_INFO.hours}</span>
              </div>
              <h1 className="hero-title">
                Carved over <em>charcoal.</em>
              </h1>
              <p className="hero-sub">
                Slow-roasted chicken shawarma shaved hot off the vertical spit,
                paired with pressure-broasted golden chicken and house-whipped
                garlic toum in the heart of Bhadohi.
              </p>

              <div className="hero-actions">
                <a href="#order" className="btn btn-primary">
                  Order Pickup
                </a>
                <a href="#showcase" className="btn btn-ghost">
                  Explore Kitchen
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="64"
                      y1="64"
                      x2="192"
                      y2="192"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="88 192 192 192 192 88"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="dish-tilt-wrap"
                ref={tiltWrapRef}
                id="dish-tilt-wrap"
              >
                <ResilientImg
                  src={IMAGES.heroShawarma}
                  alt="Al-Baik World signature charcoal chicken shawarma wrap with toasted flatbread and whipped garlic toum"
                  fallbackTitle="Signature Chicken Shawarma"
                  className="dish-hero-img"
                  id="hero-dish-img"
                  data-style={style}
                />
              </div>
              <div className="dish-shadow" ref={shadowRef} aria-hidden="true" />

              <div
                className="hero-swatches"
                role="radiogroup"
                aria-label="Select shawarma flavor style"
              >
                {(Object.keys(SPICE_STYLES) as SpiceStyleId[]).map((key) => {
                  const meta = SPICE_STYLES[key];
                  const isActive = style === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      className={`swatch-btn${isActive ? ' is-active' : ''}`}
                      data-style={key}
                      aria-checked={isActive}
                      aria-label={`${meta.name} style`}
                      onClick={() => setStyle(key)}
                    >
                      <span
                        className="swatch-dot"
                        style={{ background: meta.dot }}
                      />
                      <span className="swatch-label">{meta.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Pinned 4-Stage Full-Bleed Culinary Showcase */}
        <section id="showcase" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport" id="showcase-viewport">
            <div className="showcase-frames" id="showcase-frames">
              {SHOWCASE_STAGES.map((stage, i) => (
                <figure
                  key={stage.title}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
                  data-index={i}
                >
                  <ResilientImg
                    src={stage.src}
                    alt={stage.alt}
                    fallbackTitle={stage.title}
                    className="showcase-img"
                  />
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
                id="showcase-caption"
              >
                <h2 className="caption-title" id="caption-title">
                  {SHOWCASE_STAGES[activeStage].title}
                </h2>
                <p className="caption-sub" id="caption-sub">
                  {SHOWCASE_STAGES[activeStage].sub}
                </p>
              </div>

              <div
                className="showcase-dots"
                role="tablist"
                aria-label="Kitchen showcase scenes"
              >
                {SHOWCASE_STAGES.map((stage, i) => (
                  <button
                    key={stage.title}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                    aria-label={`Scene ${i + 1}: ${stage.title}`}
                    onClick={() => selectStage(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Split Comparison Slider */}
        <section id="compare" className="compare-section">
          <div className="container compare-grid">
            <div
              className="comparison-wrap"
              ref={compWrapRef}
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer">
                <ResilientImg
                  src={IMAGES.showcaseBroasted}
                  alt="Golden crispy broasted fried chicken with garlic toum dip"
                  fallbackTitle="Golden Broasted Chicken"
                  className="comparison-img"
                />
              </div>

              <div
                className="comparison-layer comparison-left"
                id="comparison-left"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 380ms var(--ease-out)'
                    : 'none',
                }}
              >
                <ResilientImg
                  src={IMAGES.showcaseGlaze}
                  alt="Freshly carved charcoal chicken shawarma roll with whipped garlic sauce"
                  fallbackTitle="Charcoal Spit Shawarma"
                  className="comparison-img"
                />
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                id="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Compare spit shawarma and broasted chicken"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 380ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob">
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <polyline
                      points="176 144 208 176 176 208"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="48"
                      y1="176"
                      x2="208"
                      y2="176"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="80 112 48 80 80 48"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="208"
                      y1="80"
                      x2="48"
                      y2="80"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="compare-copy">
              <h2 className="section-title">
                Smoky tender or <em>golden crisp.</em>
              </h2>
              <p className="section-sub">
                Every order comes straight from two signature stations: stacked
                spit chicken shaved off live embers, or pressure-broasted pieces
                sealed under a craggy golden crust.
              </p>

              <div
                className="segmented-control"
                role="tablist"
                aria-label="Compare house specialties"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 98}
                  onClick={() => updateSplit(100, true)}
                >
                  Spit Shawarma
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 2}
                  onClick={() => updateSplit(0, true)}
                >
                  Broasted Crisp
                </button>
              </div>

              <div className="compare-metrics">
                <div className="metric-item">
                  <span className="metric-value">12h</span>
                  <span className="metric-label">Spice marinade</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value">185°C</span>
                  <span className="metric-label">Pressure broast</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Asymmetric 3-Tile Editorial Bento */}
        <section id="craft" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <h2 className="section-title">
                Built around <em>the fire.</em>
              </h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall reveal-tile">
                <ResilientImg
                  src={IMAGES.showcaseSpit}
                  alt="Chef hand-carving caramelized chicken shawarma from a vertical charcoal rotisserie spit"
                  fallbackTitle="Hand-Carved Vertical Spit"
                  className="bento-img"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Hand-Carved Vertical Spit</h3>
                  <p className="bento-sub">
                    Stacked thighs roasted slow beside glowing charcoal and
                    sliced crisp to order
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-top reveal-tile">
                <ResilientImg
                  src={IMAGES.bentoZinger}
                  alt="Crispy chicken zinger burger and golden chicken popcorn served on dark slate"
                  fallbackTitle="Zinger & Crunch Sides"
                  className="bento-img"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Zingers & Crunch Bites</h3>
                  <p className="bento-sub">
                    Brioche zinger fillets, popcorn chicken, and house garlic
                    toum
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-bottom reveal-tile">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title">Station Road, Bhadohi</h3>
                    <p className="bento-sub">Near Janu Shaheed Mazar · 221401</p>
                  </div>
                  <span className="bento-spec-note">Fresh Daily</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 5: Interactive Full Menu Configurator + Pickup Order */}
        <section id="order" className="order-section">
          <div className="container order-grid">
            <div className="order-preview" id="order-preview">
              <div className="order-plinth" aria-hidden="true" />
              <div
                className="order-dish-frame"
                style={{ transform: `scale(${activePortion.scale})` }}
              >
                <ResilientImg
                  src={activeDish.image}
                  alt={activeDish.imageAlt}
                  fallbackTitle={activeDish.name}
                  className="order-dish-img"
                  id="order-dish-img"
                  data-style={style}
                />
              </div>
            </div>

            <div className="order-panel">
              <div
                className="category-tabs"
                role="tablist"
                aria-label="Menu categories"
              >
                {MENU_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={category === cat.id}
                    className={`category-tab${
                      category === cat.id ? ' is-active' : ''
                    }`}
                    onClick={() => handleCategoryChange(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <h2 className="section-title">{activeDish.name}</h2>
              <p className="order-price" id="order-price">
                ₹{activeUnitPrice}
              </p>

              <div className="config-group">
                <span className="config-label">Dish</span>
                <div className="option-row">
                  {categoryDishes.map((dish) => (
                    <button
                      key={dish.id}
                      type="button"
                      className={`pill-option${
                        activeDish.id === dish.id ? ' is-active' : ''
                      }`}
                      onClick={() => handleDishChange(dish.id)}
                    >
                      {dish.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">
                  Spice &amp; Glaze — {activeStyleMeta.note}
                </span>
                <div className="option-row" id="order-style-row">
                  {(Object.keys(SPICE_STYLES) as SpiceStyleId[]).map((key) => {
                    const meta = SPICE_STYLES[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`pill-option${
                          style === key ? ' is-active' : ''
                        }`}
                        onClick={() => setStyle(key)}
                      >
                        <span
                          className="dot"
                          style={{ background: meta.dot }}
                        />
                        {meta.name}
                        {meta.priceDelta > 0 ? ` (+₹${meta.priceDelta})` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">Portion</span>
                <div className="option-row" id="order-size-row">
                  {activeDish.portions.map((opt, idx) => (
                    <button
                      key={opt.label}
                      type="button"
                      className={`pill-option${
                        safePortionIdx === idx ? ' is-active' : ''
                      }`}
                      onClick={() => setPortionIdx(idx)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="spec-list">
                <div className="spec-row">
                  <span className="spec-key">Marinade</span>
                  <span className="spec-val">{activeDish.specs.marinade}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Preparation</span>
                  <span className="spec-val">
                    {activeDish.specs.preparation}
                  </span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Served With</span>
                  <span className="spec-val">{activeDish.specs.pairing}</span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full"
                id="add-to-bag-btn"
                onClick={addToOrder}
              >
                <span>Add to Order — ₹{activeUnitPrice}</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">{BUSINESS_INFO.name}</span>
          <a
            href={BUSINESS_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            {BUSINESS_INFO.addressShort} · Get Directions
          </a>
          <span className="footer-copy">
            © 2026 {BUSINESS_INFO.name} · Made by Sudhanshu Jaiswar
          </span>
        </div>
      </footer>

      {/* Slide-Over Order Bag & Pickup Confirmation Drawer */}
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            {receipt ? 'Pickup Confirmed' : 'Your Order'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Close order drawer"
            onClick={() => setDrawerOpen(false)}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="200"
                y1="56"
                x2="56"
                y2="200"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <line
                x1="200"
                y1="200"
                x2="56"
                y2="56"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body" id="drawer-body">
          {receipt ? (
            <div className="receipt-card" id="order-receipt">
              <div>
                <p className="receipt-meta">
                  Ticket #{receipt.ticketId} · Placed {receipt.placedAt} · Ready
                  in ~15 mins
                </p>
                <h3 className="receipt-heading">Order queued at the spit.</h3>
              </div>

              <p className="receipt-copy">
                Show ticket <strong>#{receipt.ticketId}</strong> at the counter
                when you arrive for fresh pickup.
              </p>

              <div className="receipt-list">
                {receipt.items.map((item) => (
                  <div key={item.key} className="receipt-line">
                    <span>
                      {item.qty}× {item.dishName} ({item.portionLabel},{' '}
                      {SPICE_STYLES[item.style].name})
                    </span>
                    <span className="receipt-line-price">
                      ₹{item.unitPrice * item.qty}
                    </span>
                  </div>
                ))}
                <div className="receipt-line">
                  <strong>Total at Pickup</strong>
                  <strong className="receipt-line-price">
                    ₹{receipt.total}
                  </strong>
                </div>
              </div>

              <div className="receipt-address">
                <strong>{BUSINESS_INFO.name}</strong>
                {BUSINESS_INFO.addressFull}
              </div>

              <div className="receipt-actions">
                <a
                  href={BUSINESS_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-full"
                >
                  Get Directions on Google Maps
                </a>
                <button
                  type="button"
                  className="btn btn-ghost btn-full"
                  onClick={handleStartNewOrder}
                >
                  Start New Order
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                className="drawer-empty"
                id="drawer-empty"
                hidden={bag.length > 0}
              >
                <p>Your order bag is empty.</p>
                <a
                  href="#order"
                  className="btn btn-primary btn-sm"
                  id="drawer-empty-cta"
                  onClick={() => setDrawerOpen(false)}
                >
                  Browse Menu
                </a>
              </div>

              <div
                className="drawer-items"
                id="drawer-items"
                hidden={bag.length === 0}
              >
                {bag.map((item, idx) => (
                  <div key={item.key} className="bag-item">
                    <ResilientImg
                      src={item.image}
                      alt={item.dishName}
                      fallbackTitle={item.dishName}
                      className="bag-item-thumb"
                      data-style={item.style}
                    />
                    <div className="bag-item-info">
                      <div className="bag-item-name">{item.dishName}</div>
                      <div className="bag-item-meta">
                        {SPICE_STYLES[item.style].name} · {item.portionLabel}{' '}
                        (₹{item.unitPrice})
                      </div>
                      <div className="bag-qty-row">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Decrease quantity"
                          onClick={() => updateBagQty(idx, -1)}
                        >
                          -
                        </button>
                        <span className="bag-qty">{item.qty}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Increase quantity"
                          onClick={() => updateBagQty(idx, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div
          className="drawer-footer"
          id="drawer-footer"
          hidden={bag.length === 0 || receipt !== null}
        >
          <div className="drawer-total-row">
            <span>Pickup Total</span>
            <span className="drawer-total" id="drawer-total">
              ₹{totalPrice}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-full"
            id="checkout-btn"
            onClick={handlePlaceOrder}
          >
            Confirm Pickup Order
          </button>
        </div>
      </aside>
    </>
  );
}
