/*
 * Scroll choreography (GSAP + ScrollTrigger + SplitText via @gsap/react).
 *
 * GSAP owns everything tied to scroll position; Motion owns component state
 * (tabs, previews, cursor) and React Bits supplies the marquee, decoding labels
 * and magnetic buttons. Content is complete without any of this: everything is
 * registered in gsap.matchMedia so reduced motion reverts it, splits are
 * reverted when they finish, and figures never count up.
 */
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useReduced } from "../lib/hooks";
import { isLite, isReduced } from "../lib/motion";
import { CHART_AREAS } from "../lib/chartLab";
import { velocity } from "../lib/velocity";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, CustomEase);

let introPlayed = false;

export default function Choreography() {
  // The visitor's motion choice (header toggle, else the system setting). Changing it
  // reverts everything below and runs it again.
  const reducedChoice = useReduced();
  useGSAP(() => {
    // Read live (the hook reads "not reduced" for one pass during hydration).
    const reduced = isReduced();
    CustomEase.create("lab-out", "0.23, 1, 0.32, 1");
    CustomEase.create("lab-in-out", "0.77, 0, 0.175, 1");
    CustomEase.create("lab-expo", "0.16, 1, 0.3, 1");
    gsap.defaults({ ease: "lab-out", duration: 0.7 });
    ScrollTrigger.config({ ignoreMobileResize: true });

    const root = document.documentElement;
    const hero = document.querySelector<HTMLElement>("[data-lab]");
    const lenisActive = () => !!(window as unknown as { portfolioMotion?: { lenis?: unknown } }).portfolioMotion?.lenis;
    // Blur is costly to paint: light on desktop, none on phones or without a GPU.
    const soft = !isLite() && matchMedia("(min-width: 761px)").matches;
    const blur = (px: number) => (soft ? `blur(${px}px)` : "blur(0px)");
    /* Reveal once on entry. The waiting state (hidden, lowered) is set now, but blur
       is added only when the reveal starts: elements waiting off screen with a
       filter each need their own compositing and are re-rasterised as the page
       scrolls (≈190 of them did, which was the main source of scroll stutter). */
    const reveal = (targets: Element[] | NodeListOf<Element>, from: gsap.TweenVars, px: number, vars: gsap.TweenVars, trigger: ScrollTrigger.Vars) => {
      const list = [...targets];
      if (!list.length) return;
      gsap.set(list, from);
      ScrollTrigger.create({
        ...trigger, once: true,
        onEnter: () => {
          const start = px && soft ? { ...from, filter: blur(px) } : from;
          const end: gsap.TweenVars = { opacity: 1, x: 0, y: 0, xPercent: 0, yPercent: 0, ...(px && soft ? { filter: "blur(0px)" } : {}) };
          const clear = [vars.clearProps, px && soft ? "filter" : ""].filter(Boolean).join(",");
          gsap.fromTo(list, start, { ...end, ...vars, ...(clear ? { clearProps: clear } : {}) });
        },
      });
    };
    const splits = new Set<SplitText>();
    const split = (element: Element, type: string, { noMask = false } = {}) => {
      const mask = type.includes("chars") ? "lines" : type.includes("words") ? "words" : "lines";
      const instance = SplitText.create(element, {
        type, aria: "auto", autoSplit: false, ...(noMask ? {} : { mask }),
        linesClass: "split-line", wordsClass: "split-word", charsClass: "split-char",
      } as SplitText.Vars);
      splits.add(instance);
      return instance;
    };
    const revert = (instance: SplitText) => { instance.revert(); splits.delete(instance); };

    // Without Lenis (touch, reduced motion), ScrollTrigger's velocity stands in.
    const settle = gsap.delayedCall(0.15, () => { if (!lenisActive()) velocity.emit(0); }).pause();
    ScrollTrigger.create({ onUpdate: (self) => { if (lenisActive()) return; velocity.emit(self.getVelocity() / 60); settle.restart(true); } });

    // ---- Opening -----------------------------------------------------------
    const playIntro = hero && !introPlayed && !location.hash && scrollY < 100 && !reduced
      && (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type !== "back_forward";
    if (playIntro && hero) {
      introPlayed = true;
      const names = [...hero.querySelectorAll(".name-line")].map((line) => split(line, "chars"));
      // The thesis holds React Bits RotatingText, so it moves as one block (never split).
      gsap.timeline({ onComplete: () => { names.forEach(revert); } })
        .from(hero.querySelectorAll(".hero-meta p"), { y: 12, opacity: 0, duration: 0.6, stagger: 0.06, clearProps: "all" }, 0)
        .from(names[0].chars, { yPercent: 105, duration: 1.15, ease: "lab-expo", stagger: 0.035 }, 0.15)
        .from(names[1].chars, { yPercent: 105, duration: 1.15, ease: "lab-expo", stagger: { each: 0.035, from: "end" } }, 0.3)
        .from(hero.querySelectorAll(".hero-thesis .spec-line, .hero-thesis .verbs em"), { y: 14, opacity: 0, stagger: 0.06, clearProps: "all" }, 0.75)
        .from(hero.querySelector(".stage-thesis"), { y: 26, opacity: 0, filter: blur(6), duration: 0.9, clearProps: "all" }, 0.85)
        .from(hero.querySelectorAll(".stage-description, .intro-actions > *"), { y: 16, opacity: 0, stagger: 0.06, clearProps: "all" }, 1.05)
        .from(hero.querySelector(".instrument"), { clipPath: "inset(0 0 100% 0)", duration: 1.2, ease: "lab-expo", clearProps: "clipPath" }, 0.7)
        .from(hero.querySelector(".lab"), { y: 40, opacity: 0, duration: 1, ease: "lab-expo", clearProps: "all" }, 0.9);
    }

    const mm = gsap.matchMedia();
    if (!reduced) mm.add("all", () => {
      const once = { start: "top 86%", once: true } as const;

      if (hero) {
        // The name's lines drift apart and rise faster than the brief (layered parallax).
        const [first, second] = hero.querySelectorAll(".name-line");
        const drift = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
        gsap.to(first, { xPercent: -8, yPercent: -22, ease: "none", scrollTrigger: drift });
        gsap.to(second, { xPercent: 6, yPercent: -12, ease: "none", scrollTrigger: drift });
        // Leaving the opening: the brief drifts up and dims.
        gsap.to(hero.querySelectorAll(".hero-brief > *"), {
          y: (index: number) => -40 - index * 30, opacity: 0.25, ease: "none",
          scrollTrigger: { trigger: hero.querySelector(".hero-brief"), start: "bottom 45%", end: "bottom top", scrub: 0.8 },
        });
        gsap.to(hero.querySelector(".hero-meta"), { opacity: 0, y: -30, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "30% top", scrub: 0.6 } });
      }

      // Big type leans with scroll speed, then springs upright.
      const leaners = gsap.utils.toArray<HTMLElement>(".hero-name, .giant, .contact h2, .section-heading h2, .project-number");
      const skew = gsap.quickTo(leaners, "skewY", { duration: 0.6, ease: "power3.out" });
      const stopLean = velocity.on((value) => skew(gsap.utils.clamp(-3.5, 3.5, value * -0.12)));

      gsap.utils.toArray<HTMLElement>(".giant").forEach((word) => {
        gsap.fromTo(word, { xPercent: 6 }, { xPercent: -6, ease: "none", scrollTrigger: { trigger: word, start: "top bottom", end: "bottom top", scrub: true } });
      });
      // LABEL ——— LABEL: the rule draws once its line arrives (the labels decode via React Bits).
      root.classList.add("js-rules");
      gsap.utils.toArray<HTMLElement>(".spec-line").forEach((line) => {
        ScrollTrigger.create({ trigger: line, start: "top 90%", once: true, onEnter: () => line.classList.add("is-drawn") });
      });
      gsap.utils.toArray<HTMLElement>(".verbs").forEach((row) => {
        gsap.from(row.children, { y: 18, opacity: 0, duration: 0.6, stagger: 0.09, clearProps: "all", scrollTrigger: { trigger: row, start: "top 90%", once: true } });
      });

      // Project titles rise word by word; other headings come into focus out of a blur.
      gsap.utils.toArray<HTMLElement>(".project-copy > h3, .audio-lab h3").forEach((heading) => {
        const instance = split(heading, "words");
        gsap.from(instance.words, { yPercent: 110, duration: 1.1, ease: "lab-expo", stagger: 0.07, scrollTrigger: { trigger: heading, ...once }, onComplete: () => revert(instance) });
      });
      gsap.utils.toArray<HTMLElement>(".section-heading h2, .semantic-lab h2, .about h2, .research-question").forEach((heading) => {
        const instance = split(heading, "words", { noMask: true });
        reveal(instance.words, { opacity: 0, yPercent: 35 }, 7, { duration: 1.2, stagger: 0.06, onComplete: () => revert(instance) }, { trigger: heading, start: once.start });
      });
      gsap.utils.toArray<HTMLElement>(".project-number").forEach((number) => {
        gsap.from(number, { yPercent: 70, opacity: 0, duration: 1.1, ease: "lab-expo", scrollTrigger: { trigger: number, ...once } });
      });

      // Paragraphs fade in line by line, each line lifting out of a soft blur.
      const scrubbed = ".work-intro > p:last-child, .about-copy > p:first-of-type, .contact-question";
      const prose = gsap.utils.toArray<HTMLElement>([
        ".project-copy > p:not(.spec-line):not(.verbs)", ".audio-lab > div > p:not(.eyebrow)", ".semantic-design > p",
        ".about-copy > p", ".contact-invitation > p", ".capability-grid p", ".section-heading > p",
        ".research-explanation", ".research-caveat", ".audio-scope li p", ".result-statement",
      ].join(",")).filter((paragraph) => !paragraph.matches(scrubbed) && !paragraph.closest(".case-study"));
      [...new Set(prose)].forEach((paragraph) => {
        const instance = split(paragraph, "lines", { noMask: true });
        reveal(instance.lines, { opacity: 0, y: 22 }, 4, { duration: 1.1, stagger: 0.09, onComplete: () => revert(instance) }, { trigger: paragraph, start: "top 90%" });
      });
      gsap.utils.toArray<HTMLElement>(".project-copy, .audio-lab > div:first-child, .about-copy, .semantic-design, .contact-invitation").forEach((block) => {
        const items = [...block.querySelectorAll(":scope > .metrics, :scope > .tags, :scope > .text-links, :scope > .actions, :scope > .education, :scope > .source-link, :scope > dl, :scope > ol, :scope > h4, :scope > .semantic-legend, :scope > .paper-study, :scope > a")];
        if (items.length) gsap.from(items, { y: 30, opacity: 0, duration: 1, stagger: 0.08, clearProps: "transform,opacity", scrollTrigger: { trigger: block, start: "top 80%", once: true } });
      });
      // Scroll-linked reading: words brighten as the paragraph passes through view.
      gsap.utils.toArray<HTMLElement>(scrubbed).forEach((paragraph) => {
        const instance = split(paragraph, "words", { noMask: true });
        gsap.fromTo(instance.words, { opacity: 0.18 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: paragraph, start: "top 88%", end: "bottom 55%", scrub: true } });
      });

      // Featured index rows arrive one by one; the preview frame opens.
      const featured = document.querySelector("[data-featured]");
      if (featured) {
        gsap.from(featured.querySelectorAll(".featured-list a"), { yPercent: 60, opacity: 0, duration: 0.9, ease: "lab-expo", stagger: 0.07, clearProps: "transform,opacity", scrollTrigger: { trigger: featured, start: "top 80%", once: true } });
        gsap.from(featured.querySelector(".featured-preview"), { clipPath: "inset(18% 12% 18% 12%)", opacity: 0.4, duration: 1.2, ease: "lab-expo", clearProps: "clipPath,opacity", scrollTrigger: { trigger: featured, start: "top 75%", once: true } });
      }

      // Evidence panels rise into place while their story stays sticky.
      gsap.utils.toArray<HTMLElement>(".project-grid > .evidence-panel, .research-sidebar, .audio-scope").forEach((panel) => {
        gsap.from(panel, { y: 90, scale: 0.96, opacity: 0.4, ease: "none", transformOrigin: "50% 0%", scrollTrigger: { trigger: panel, start: "top bottom", end: "top 62%", scrub: 0.6 } });
      });
      // Images expand from an inset frame and settle their zoom.
      gsap.utils.toArray<HTMLElement>(".gameplay-shot, .paper-study, .evidence-panel > a > img").forEach((frame) => {
        // Scale the distortion wrapper when present so its canvas moves with the image.
        const image = frame.matches("img") ? null : frame.querySelector(".distort") ?? frame.querySelector("img");
        gsap.fromTo(frame, { clipPath: "inset(14% 10% 14% 10% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 10px)", ease: "none", scrollTrigger: { trigger: frame, start: "top 95%", end: "top 45%", scrub: 0.5 } });
        if (image) gsap.fromTo(image, { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } });
      });
      // Measured bars grow from zero once; chart guides draw; measured points stay put.
      gsap.utils.toArray<HTMLElement>(".bar-track i").forEach((bar, index) => {
        gsap.from(bar, { scaleX: 0, duration: 1.1, ease: "lab-expo", delay: (index % 2) * 0.12, scrollTrigger: { trigger: bar, start: "top 90%", once: true } });
      });
      gsap.utils.toArray<SVGPathElement>(".partition-chart .draw-line").forEach((line) => {
        gsap.fromTo(line, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "lab-in-out", scrollTrigger: { trigger: line, start: "top 85%", once: true }, clearProps: "strokeDasharray,strokeDashoffset" });
      });
      gsap.utils.toArray<HTMLElement>(".frontier").forEach((figure) => {
        ScrollTrigger.create({
          trigger: figure, start: "top 80%", once: true,
          onEnter: () => {
            const fit = figure.querySelector<SVGPathElement>(".privacy-fit");
            if (!fit) return;
            const length = fit.getTotalLength();
            gsap.fromTo(fit, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 1.2, ease: "lab-in-out", clearProps: "strokeDasharray,strokeDashoffset" });
            gsap.from(figure.querySelectorAll(".privacy-measure"), { opacity: 0, y: 10, stagger: 0.18, delay: 0.35, duration: 0.5, clearProps: "all" });
          },
        });
      });
      gsap.utils.toArray<HTMLElement>(".metrics dd").forEach((figure) => {
        gsap.from(figure, { yPercent: 60, opacity: 0, duration: 0.9, ease: "lab-expo", scrollTrigger: { trigger: figure, start: "top 92%", once: true }, clearProps: "all" });
      });
      gsap.utils.toArray<HTMLElement>(".signal-system, .order-flow, .method-rail, .semantic-chain, .simulation-branches, .token-flow, .audit-grid").forEach((diagram) => {
        const items = diagram.matches(".signal-system") ? diagram.querySelectorAll(".system-node, .flow-line, .split-rail") : diagram.children;
        gsap.from([...items].filter((node) => !node.matches(".evidence-inspector")), { y: 16, opacity: 0, duration: 0.6, stagger: 0.07, clearProps: "transform,opacity", scrollTrigger: { trigger: diagram, start: "top 85%", once: true } });
      });
      // The fuchsia methods band opens from a slit; its cards follow.
      gsap.utils.toArray<HTMLElement>(".capabilities").forEach((band) => {
        gsap.fromTo(band, { clipPath: "inset(18% 6% 18% 6%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "top 30%", scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>(".capability-grid a").forEach((card, index) => {
        gsap.from(card, { y: 50, opacity: 0, duration: 0.9, delay: index * 0.08, clearProps: "transform,opacity", scrollTrigger: { trigger: ".capability-grid", start: "top 85%", once: true } });
      });
      // "Let's talk." letters (React Bits VariableProximity spans) rise from behind the heading's mask.
      const contact = document.querySelector(".contact h2");
      if (contact) {
        const letters = contact.querySelectorAll(".variable-proximity [data-word] > span[aria-hidden='true']");
        gsap.from(letters, { yPercent: 110, rotate: 6, duration: 1.1, ease: "lab-expo", stagger: 0.035, scrollTrigger: { trigger: contact, start: "top 85%", once: true }, clearProps: "transform,rotate" });
      }

      // ---- Pinned statement: words come into focus as you scroll, then the key words light up.
      const statement = document.querySelector<HTMLElement>(".statement");
      if (statement) {
        const text = statement.querySelector<HTMLElement>(".statement-text")!;
        const words = split(text, "words", { noMask: true });
        gsap.timeline({ scrollTrigger: { trigger: statement, start: "top top", end: "+=150%", scrub: 0.6, pin: true, anticipatePin: 1 } })
          // Opacity and rise only: a scrubbed blur re-rasterised every word on every scroll frame.
          .fromTo(words.words, { opacity: 0.08, yPercent: 30 }, { opacity: 1, yPercent: 0, stagger: 0.12, ease: "none" })
          .fromTo(text.querySelectorAll("em"), { color: "#f2f0ec" }, { color: "#ff3d9a", stagger: 0.25, duration: 0.6, ease: "none" }, ">-0.6")
          .fromTo(statement.querySelector(".statement-rule i"), { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 }, 0)
          .fromTo(statement.querySelectorAll(".statement-kicker span"), { opacity: 0.2 }, { opacity: 1, stagger: 0.3, ease: "none" }, 0);
      }
      gsap.utils.toArray<HTMLElement>(".tags").forEach((list) => {
        gsap.from(list.children, { x: -10, opacity: 0, duration: 0.5, stagger: 0.04, clearProps: "all", scrollTrigger: { trigger: list, start: "top 92%", once: true } });
      });

      return () => { stopLean(); splits.forEach((instance) => instance.revert()); splits.clear(); };
    });

    // Fine pointers: a soft fuchsia spotlight follows the pointer, but only fades in
    // while it is over a chart or chart explorer; elsewhere it fades out.
    if (!reduced) mm.add("(hover: hover) and (pointer: fine)", () => {
      let frame = 0;
      let last: PointerEvent | null = null;
      let lit: HTMLElement | null = null;
      const spotlight = (event: PointerEvent) => {
        last = event;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const target = last?.target as HTMLElement | null;
          const panel = target?.closest?.(CHART_AREAS) ? target.closest<HTMLElement>(".evidence-panel") : null;
          if (lit !== panel) { lit?.classList.remove("is-lit"); panel?.classList.add("is-lit"); lit = panel; }
          if (!panel || !last) return;
          const rect = panel.getBoundingClientRect();
          panel.style.setProperty("--spot-x", `${last.clientX - rect.left}px`);
          panel.style.setProperty("--spot-y", `${last.clientY - rect.top}px`);
        });
      };
      const off = () => { lit?.classList.remove("is-lit"); lit = null; };
      document.addEventListener("pointermove", spotlight, { passive: true });
      document.documentElement.addEventListener("pointerleave", off);
      return () => { off(); document.removeEventListener("pointermove", spotlight); document.documentElement.removeEventListener("pointerleave", off); };
    });

    // Feedback for the evidence figures' own selections (<= 220ms).
    const onPrivacy = (event: Event) => {
      if (isReduced()) return;
      const chart = event.target as HTMLElement;
      const guide = chart.querySelector(".privacy-selection-guide");
      const detail = (event as CustomEvent<{ offsetX?: number }>).detail;
      if (guide) gsap.fromTo(guide, { x: detail?.offsetX || 0 }, { x: 0, duration: 0.22, ease: "lab-in-out", clearProps: "transform" });
      const dot = chart.querySelector(".is-selected .privacy-dot");
      if (dot) gsap.fromTo(dot, { strokeWidth: 6 }, { strokeWidth: 2, duration: 0.22, clearProps: "strokeWidth" });
    };
    const onInspect = (event: Event) => {
      const target = (event as CustomEvent<{ target?: Element }>).detail?.target;
      if (!target || isReduced()) return;
      gsap.fromTo(target, { y: 4, opacity: 0.55 }, { y: 0, opacity: 1, duration: 0.22, clearProps: "transform,opacity" });
    };
    // A focused control and its ancestors stop moving at once.
    const onFocus = (event: FocusEvent) => {
      for (let element = event.target as HTMLElement | null; element && element !== document.body; element = element.parentElement) {
        gsap.getTweensOf(element).forEach((tween) => { if (!tween.scrollTrigger?.vars.scrub) tween.progress(1); });
      }
    };
    let refresh = 0;
    const onToggle = () => { clearTimeout(refresh); refresh = window.setTimeout(() => ScrollTrigger.refresh(), 300); };
    document.addEventListener("privacyselect", onPrivacy);
    document.addEventListener("evidenceinspect", onInspect);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("toggle", onToggle, true);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    // Re-measure trigger positions whenever the page's height changes: hydration
    // collapses the bench to one panel, disclosures open, images and fonts arrive.
    let lastHeight = document.body.scrollHeight;
    const resizer = new ResizeObserver(() => {
      if (Math.abs(document.body.scrollHeight - lastHeight) < 2) return;
      lastHeight = document.body.scrollHeight;
      clearTimeout(refresh);
      // Never re-measure mid-scroll (that is what makes pinned sections jump): wait for rest.
      const settle = () => {
        const smooth = (window as unknown as { portfolioMotion?: { lenis?: { isScrolling?: unknown } } }).portfolioMotion?.lenis;
        if (smooth?.isScrolling) refresh = window.setTimeout(settle, 200);
        else ScrollTrigger.refresh();
      };
      refresh = window.setTimeout(settle, 160);
    });
    resizer.observe(document.body);
    return () => {
      resizer.disconnect();
      document.removeEventListener("privacyselect", onPrivacy);
      document.removeEventListener("evidenceinspect", onInspect);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("toggle", onToggle, true);
    };
  }, { dependencies: [reducedChoice], revertOnUpdate: true });

  return null;
}
