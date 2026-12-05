import { animate, motion, AnimatePresence, useScroll, useTransform, useInView, useMotionValue, useMotionValueEvent } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import MagneticButton from "@/components/ui/magnetic-button";
import Preloader from "@/components/ui/preloader";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Mail, Phone, Linkedin, type LucideIcon } from "lucide-react";
import {
  certifications,
  contactLinks,
  education,
  experiences,
  expertise,
  impact,
  marqueeLine,
  process,
  profile,
  type ContactLink,
  type Experience,
  type ExperienceRole,
} from "@/content/site";

const contactIcons: Record<ContactLink["icon"], LucideIcon> = { mail: Mail, phone: Phone, linkedin: Linkedin };

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-70px" }} transition={{ duration: .65, ease: [0.33, 1, 0.68, 1] }} className={className}>{children}</motion.div>;
}

function SectionLabel({ number, children, teal = false }: { number: string; children: React.ReactNode; teal?: boolean }) {
  return <span className={`section-label ${teal ? "label-teal" : ""}`}><i />{number} / {children}</span>;
}

function Marquee() {
  return <div className="marquee" aria-hidden="true"><div className="marquee-track">{[...Array(3)].map((_, i) => <span key={i}>{marqueeLine}</span>)}</div></div>;
}

/* Responsibility points for one title — shared by the stacked and pinned presentations. */
function Highlights({ points }: { points: string[] }) {
  return <ul className="experience-highlights">{points.map((point) => <li key={point}>{point}</li>)}</ul>;
}

/* Several titles under one company, oldest first, each keeping its own points so a
   promotion is never flattened into a single role. */
function RoleBlocks({ roles, layout }: { roles: ExperienceRole[]; layout: "stack" | "grid" }) {
  return <div className={layout === "grid" ? "journey-role-grid" : "experience-role-stack"}>
    {roles.map((role) => <div className="experience-role-block" key={role.title}>
      <div className="experience-role-head">
        <span className="experience-role">{role.title}</span>
        <span className="experience-role-period">{role.period}</span>
        {role.promoted && <b>PROMOTED</b>}
      </div>
      <Highlights points={role.responsibilities} />
    </div>)}
  </div>;
}

function ExperienceItem({ exp, index }: { exp: Experience; index: number }) {
  return <Reveal className="experience-item">
    <div className="experience-index">0{index + 1}</div>
    <div className="experience-main">
      <div className="experience-meta"><span>{exp.period}</span></div>
      <h3>{exp.company}</h3>
      {exp.roles
        ? <><p className="experience-summary">{exp.summary}</p><RoleBlocks roles={exp.roles} layout="stack" /></>
        : <><p className="experience-role">{exp.role}</p><p className="experience-summary">{exp.summary}</p><Highlights points={exp.highlights} /></>}
    </div>
  </Reveal>;
}

function ImpactNumber({ value }: { value: string }) {
  const numberRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(numberRef, { once: true, margin: "-70px" });
  const count = useMotionValue(0);
  const match = /^(\d+(?:\.\d+)?)(.*)$/.exec(value);
  const isNumeric = match !== null;
  const rawTarget = match?.[1] ?? "0";
  const suffix = match?.[2] ?? "";
  const target = Number(rawTarget);
  const precision = rawTarget.includes(".") ? 1 : 0;
  const displayValue = useTransform(count, (current) => `${current.toFixed(precision)}${suffix}`);

  useEffect(() => {
    if (!isInView) return;
    if (!isNumeric || !Number.isFinite(target)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      count.set(target);
      return;
    }

    const controls = animate(count, target, {
      duration: 0.85,
      ease: [0.33, 1, 0.68, 1],
    });
    return () => controls.stop();
  }, [count, isInView, isNumeric, target]);

  return <motion.strong ref={numberRef} aria-label={value}>{match ? displayValue : value}</motion.strong>;
}

/* 03 / SELECTED IMPACT — scroll drives which achievement is active; the items are also
   buttons so the same state can be reached directly by pointer, keyboard or screen reader. */
function ImpactGrid() {
  const gridRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { scrollYProgress } = useScroll({ target: gridRef, offset: ["start 0.75", "end 0.45"] });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const last = impact.length - 1;
    const next = Math.min(last, Math.max(0, Math.round(progress * last)));
    setActiveIndex((current) => (current === next ? current : next));
  });

  return <>
    <div ref={gridRef} className="impact-grid" role="group" aria-label="Selected impact achievements">
      {impact.map(([value, label], i) => <Reveal key={`${value}-${i}`} className="impact-item-cell">
        <button
          type="button"
          className={`impact-item ${i === activeIndex ? "is-active" : ""}`}
          aria-current={i === activeIndex ? "true" : undefined}
          onClick={() => setActiveIndex(i)}
          onFocus={() => setActiveIndex(i)}
        >
          <ImpactNumber value={value} />
          <span>{label}</span>
        </button>
      </Reveal>)}
    </div>
    <div className="impact-progress" style={{ gridTemplateColumns: `repeat(${impact.length}, 1fr)` }} aria-hidden="true">
      {impact.map(([value], i) => <i key={`${value}-cue-${i}`} className={`${i <= activeIndex ? "is-on" : ""}${i === activeIndex ? " is-current" : ""}`} />)}
    </div>
  </>;
}

/* 04 / CAREER JOURNEY — the heading, the entries and the closing copy are identical in both
   presentations; only the way the entries are traversed changes. */
function CareerHeading() {
  return <div className="section-heading"><SectionLabel number="04" teal>CAREER JOURNEY</SectionLabel><h2>From customer conversations<br /><span>to store leadership.</span></h2><p>A career shaped across customer relationships, marketing, business development, premium retail and store operations.</p></div>;
}

function JourneyPanel({ exp, index, active }: { exp: Experience; index: number; active: boolean }) {
  return <article className={`journey-panel ${exp.roles ? "has-roles" : ""} ${active ? "is-active" : ""}`} aria-current={active ? "true" : undefined}>
    <div className="experience-index">0{index + 1}</div>
    <div className="journey-panel-body">
      <div className="experience-meta"><span>{exp.period}</span></div>
      <h3>{exp.company}</h3>
      {exp.roles
        ? <><p className="experience-summary">{exp.summary}</p><RoleBlocks roles={exp.roles} layout="grid" /></>
        : <><p className="experience-role">{exp.role}</p><p className="experience-summary">{exp.summary}</p><Highlights points={exp.highlights} /></>}
    </div>
  </article>;
}

/* Vertical timeline: the original reading order, used on small screens and for reduced motion. */
function StackedJourney() {
  return <>
    <CareerHeading />
    <div className="experience-list">{experiences.map((exp, i) => <ExperienceItem key={`${exp.company}-${i}`} exp={exp} index={i} />)}</div>
  </>;
}

/* Pinned horizontal timeline: a tall wrapper holds a sticky viewport, so vertical scroll
   progress moves the track sideways and the section releases once the last entry is reached. */
/** Vertical scroll travelled per pixel of horizontal movement.
    Six entries therefore complete in roughly one screen of scrolling. */
const PIN_RATIO = 0.6;

function PinnedJourney() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return;

    const measure = () => {
      const overflow = track.scrollWidth - viewport.clientWidth;
      setDistance(overflow > 8 ? Math.round(overflow) : 0);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(viewport);
    window.addEventListener("resize", measure);
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  const progress = useMotionValue(0);
  const trackX = useMotionValue(0);
  /* Floored so the red cue is present at rest instead of collapsing to a zero-width box. */
  const fillScale = useTransform(progress, [0, 1], [0.04, 1]);

  /* Progress is read from the wrapper's own box rather than from a measured scroll range:
     the wrapper grows once `distance` is known, and a cached range would stay zero-length. */
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    let frame = 0;
    const read = () => {
      frame = 0;
      const span = wrap.offsetHeight - window.innerHeight;
      const top = wrap.getBoundingClientRect().top;
      const next = span <= 0 ? 0 : Math.min(1, Math.max(0, -top / span));
      progress.set(next);
      trackX.set(-distance * next);
      /* Equal share per entry: 06 takes over at 5/6 of the pin, well before the release. */
      const index = Math.min(experiences.length - 1, Math.floor(next * experiences.length));
      setActiveIndex((current) => (current === index ? current : index));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(read); };

    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [distance, progress, trackX]);

  return <div ref={wrapRef} className="journey-wrap" style={{ height: `calc(100svh + ${Math.round(distance * PIN_RATIO)}px)` }}>
    <div ref={viewportRef} className="journey-viewport">
      <div className="journey-head"><CareerHeading /></div>
      <div className="journey-track-shell">
        <motion.div ref={trackRef} className="journey-track" style={{ x: trackX }}>
          {experiences.map((exp, i) => <JourneyPanel key={`${exp.company}-${i}`} exp={exp} index={i} active={i === activeIndex} />)}
        </motion.div>
      </div>
      <div className="journey-footer">
        <div className="journey-progress" aria-hidden="true"><motion.span className="journey-progress-fill" style={{ scaleX: fillScale }} /></div>
        <div className="journey-status" aria-hidden="true">
          <span>{String(activeIndex + 1).padStart(2, "0")} / {String(experiences.length).padStart(2, "0")}</span>
          <strong>{experiences[activeIndex]?.company}</strong>
        </div>
      </div>
    </div>
  </div>;
}

function CareerJourney() {
  const [pinned, setPinned] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPinned(wide.matches && !calm.matches);
    sync();
    wide.addEventListener("change", sync);
    calm.addEventListener("change", sync);
    return () => { wide.removeEventListener("change", sync); calm.removeEventListener("change", sync); };
  }, []);

  return <section id="experience" className={`experience section-shell ${pinned ? "journey-pinned" : ""}`}>
    {pinned ? <PinnedJourney /> : <StackedJourney />}
  </section>;
}

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [processIndex, setProcessIndex] = useState(0);
  const { scrollY } = useScroll();
  const heroTextY = useTransform(scrollY, [0, 500], [0, -80]);
  const viewportHeight = typeof window === "undefined" ? 800 : window.innerHeight;
  const heroTextOpacity = useTransform(scrollY, [0, viewportHeight * 0.94, viewportHeight * 1.0], [1, 1, 0]);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const move = (e: MouseEvent) => rootRef.current?.style.setProperty("--mouse-x", `${e.clientX}px`);
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return <div ref={rootRef} className="portfolio">
    <AnimatePresence>{loading && <Preloader onComplete={() => setLoading(false)} />}</AnimatePresence>
    {!loading && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
      <Header />
      <main>
        <section className="hero">
          <motion.div className="hero-content" style={{ y: heroTextY, opacity: heroTextOpacity }}>
            <Reveal>
              <h1>MR. AMIT <span>TAMBOLI</span><b>.</b></h1>
               <span className="eyebrow burgundy">RETAIL SALES <em>·</em> BUSINESS DEVELOPMENT <em>·</em> CUSTOMER EXPERIENCE</span>
              <div className="hero-bottom">
                <div><h2>TURNING CONVERSATIONS<br />INTO <span>CONVERSIONS.</span></h2><p>Building relationships, understanding people and turning meaningful interactions into business results.</p></div>
                <div className="hero-actions"><MagneticButton><a className="btn btn-primary" href="#experience">VIEW EXPERIENCE <ArrowDown size={15} /></a></MagneticButton><MagneticButton><a className="btn btn-outline" href="#contact">START A CONVERSATION <ArrowUpRight size={15} /></a></MagneticButton></div>
              </div>
            </Reveal>
          </motion.div>
          <div className="scroll-cue"><span>SCROLL TO EXPLORE</span><ArrowDown size={15} /></div>
        </section>

        <Marquee />

        <section className="statement section-shell">
          <SectionLabel number="01" teal>PERSONAL PHILOSOPHY</SectionLabel>
          <Reveal><p>I DON'T BELIEVE EVERY<br />CONVERSATION SHOULD<br />END IN A <span className="teal-text">SALE.</span></p><p className="statement-reveal">BUT EVERY GOOD SALE<br />BEGINS WITH <span className="burgundy-text">ONE.</span></p></Reveal>
        </section>

        <section className="approach section-shell">
          <div className="section-heading"><SectionLabel number="02">HOW I WORK</SectionLabel><h2>Building <span>relationships.</span><br />Delivering results.</h2></div>
          <div className="process-list">{process.map(([n, title, desc], i) => <div className="process-row-shell" key={n}><MagneticButton><motion.button onClick={() => setProcessIndex(i)} className={`process-row ${processIndex === i ? "active" : ""}`}><span>{n}</span><strong>{title}</strong><small>{desc}</small><ArrowUpRight size={17} /></motion.button></MagneticButton></div>)}</div>
        </section>

        <section className="impact section-shell">
          <SectionLabel number="03">SELECTED IMPACT</SectionLabel>
          <div className="impact-intro"><h2>Results that<br /><span>stay with you.</span></h2><p>Selected milestones from a career built around understanding the customer, taking ownership and executing with intent.</p></div>
          <ImpactGrid />
        </section>

        <CareerJourney />

        <section className="education section-shell">
          <div><SectionLabel number="05">EDUCATION</SectionLabel><div className="education-list">{education.map((entry) => <Reveal key={entry.qualification}><span>{entry.qualification}</span><h3>{entry.institution}</h3><small>{entry.detail}</small></Reveal>)}</div></div>
          <div className="certs"><SectionLabel number="06" teal>CERTIFICATIONS & SKILLS</SectionLabel>{Object.entries(certifications).map(([group, items]) => <div className="cert-group" key={group}><b>{group}</b>{items.map(item => <p key={item}>{item}</p>)}</div>)}<div className="expertise"><b>AREAS OF EXPERTISE</b>{expertise.map(x => <span key={x}>{x}</span>)}</div></div>
        </section>

        <section className="beyond section-shell"><SectionLabel number="07" teal>BEYOND THE RESUME</SectionLabel><Reveal><h2>Curious about how<br />people <span>think.</span></h2><p>Interested in why they choose. Always looking for a better way to sell, communicate and execute.</p></Reveal></section>

        <section id="contact" className="cta section-shell"><SectionLabel number="08">NEXT CONVERSATION</SectionLabel><Reveal><h2>LET'S TURN A<br />CONVERSATION INTO<br /><span>AN OPPORTUNITY.</span></h2><div className="cta-actions"><MagneticButton><a className="btn btn-primary" href={`mailto:${profile.email}`}>START A CONVERSATION <ArrowUpRight size={16} /></a></MagneticButton><MagneticButton><a className="btn btn-outline" href={profile.linkedin.href} target="_blank" rel="noreferrer">VIEW LINKEDIN <ArrowUpRight size={16} /></a></MagneticButton></div><div className="contact-details">{contactLinks.map((link) => {
          const Icon = contactIcons[link.icon];
          return <MagneticButton key={link.label}><a href={link.href} {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}><Icon size={16} />{link.label}</a></MagneticButton>;
        })}</div></Reveal></section>
      </main>
      <Footer />
    </motion.div>}
  </div>;
}
