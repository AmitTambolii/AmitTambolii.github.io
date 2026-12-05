import { animate, motion, AnimatePresence, useScroll, useTransform, useInView, useMotionValue } from "framer-motion";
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

function ExperienceItem({ exp, index }: { exp: Experience; index: number }) {
  return <Reveal className="experience-item">
    <div className="experience-index">0{index + 1}</div>
    <div className="experience-main">
      <div className="experience-meta"><span>{exp.period}</span></div>
      <h3>{exp.company}</h3>
      {exp.roles ? <div className="experience-role-history">
        {exp.roles.map((role) => <div className="experience-role-entry" key={role.title}>
          <span className="experience-role">{role.title}</span>
          <span className="experience-role-period">{role.period}</span>
          {role.promoted && <b>PROMOTED</b>}
        </div>)}
      </div> : <p className="experience-role">{exp.role}</p>}
    </div>
    <p className="experience-note">{exp.note}</p>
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
          <div className="impact-grid">{impact.map(([num, label]) => <Reveal key={num} className="impact-item"><ImpactNumber value={num} /><span>{label}</span></Reveal>)}</div>
        </section>

        <section id="experience" className="experience section-shell">
          <div className="section-heading"><SectionLabel number="04" teal>CAREER JOURNEY</SectionLabel><h2>From customer conversations<br /><span>to store leadership.</span></h2><p>A career shaped across customer relationships, marketing, business development, premium retail and store operations.</p></div>
          <div className="experience-list">{experiences.map((exp, i) => <ExperienceItem key={`${exp.company}-${exp.role}`} exp={exp} index={i} />)}</div>
        </section>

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
