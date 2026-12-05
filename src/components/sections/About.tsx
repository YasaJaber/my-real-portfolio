"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Download, X } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Reveal } from "@/components/visuals/Reveal";
import { CameraShutter } from "@/components/visuals/CameraShutter";
import { useLanguage } from "@/i18n/LanguageContext";
import { siteConfig } from "@/config/site";

const easeOut = [0.22, 1, 0.36, 1] as const;
const cvFileUrl = siteConfig.cvPath;

export function About() {
  const [isImageHovered, setIsImageHovered] = useState(false);
  const [shutterTrigger, setShutterTrigger] = useState(0);
  const [isCvOpen, setIsCvOpen] = useState(false);
  const { locale, t } = useLanguage();
  const audioPreloadedRef = useRef(false);

  const canUseDOM = typeof document !== "undefined";

  // Pre-load audio on first user interaction
  useEffect(() => {
    if (audioPreloadedRef.current) return;

    const preloadAudio = () => {
      if (audioPreloadedRef.current) return;
      
      try {
        const audio = new Audio("/sounds/camera-shutter.mp3");
        audio.volume = 0.5;
        audio.preload = "auto";
        audio.load();
        audioPreloadedRef.current = true;
      } catch {
        // Ignore errors
      }
    };

    // Listen for any user interaction to pre-load audio
    const events = ["click", "touchstart", "keydown", "scroll"];
    events.forEach((event) => {
      document.addEventListener(event, preloadAudio, { once: true });
    });

    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, preloadAudio);
      });
    };
  }, []);

  useEffect(() => {
    if (!isCvOpen) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsCvOpen(false);
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isCvOpen]);

  return (
    <>
      <section id="about" className="section-wrapper overflow-hidden">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16 lg:gap-24">
        {/* Left: bio text */}
        <div className="about-chat-clearance order-2 flex flex-col md:order-1">
          <Reveal direction="up" distance={14}>
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-white/60">
              {t.about.label[locale]}
            </span>
          </Reveal>

          <Reveal direction="up" delay={0.08}>
            <h2 className="mt-5 font-display text-3xl font-semibold leading-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
              {t.about.heading[locale]}
            </h2>
          </Reveal>

          <Reveal direction="up" delay={0.16}>
            <p className="mt-6 text-pretty text-base leading-relaxed text-white/65 md:text-lg">
              {locale === "en" ? (
                <>
                  I&apos;m <span className="text-white font-medium">Yasa</span>, a full stack developer from Sohag, Egypt, studying Information Technology at the Egyptian E-Learning University. I build complete web applications — from the interface to the database — with React, Next.js and TypeScript on the front end and Node.js, Express and MongoDB or PostgreSQL on the back.
                </>
              ) : (
                <>
                  أنا <span className="text-white font-medium">يسي</span>، مطوّر Full Stack من سوهاج، بدرس تكنولوجيا المعلومات في الجامعة المصرية للتعلّم الإلكتروني. ببني تطبيقات ويب كاملة — من الواجهة للداتابيز — بـ React وNext.js وTypeScript في الفرونت، وNode.js وExpress وMongoDB أو PostgreSQL في الباك.
                </>
              )}
            </p>
          </Reveal>

          <Reveal direction="up" delay={0.22}>
            <p className="mt-4 text-pretty text-base leading-relaxed text-white/65 md:text-lg">
              {locale === "en" ? (
                <>
                  Recent work includes Masar, a MERN e-learning platform with JWT auth, protected video delivery and auto-generated certificates; Tamkeen, a multi-tenant platform on Next.js and Supabase (PostgreSQL with Row Level Security); and a church management system used weekly by a real church, with role-based dashboards, attendance tracking and PDF/Excel reports.
                </>
              ) : (
                <>
                  من أحدث شغلي: مسار، منصة تعليمية MERN فيها مصادقة JWT وفيديوهات محمية وشهادات أوتوماتيك؛ وتمكين، منصة متعددة المدرسين على Next.js وSupabase (PostgreSQL مع Row Level Security)؛ ونظام إدارة كنيسة مستخدم فعليًا كل أسبوع، فيه لوحات تحكم حسب الدور وحضور وتقارير PDF وExcel.
                </>
              )}
            </p>
          </Reveal>

          <Reveal direction="up" delay={0.28}>
            <p className="mt-4 text-pretty text-base leading-relaxed text-white/65 md:text-lg">
              {locale === "en" ? (
                <>
                  I care about clean architecture, secure authentication (JWT, OAuth 2.0, role-based access) and interfaces that stay fast and accessible. I also build custom WordPress sites when a project calls for one.
                </>
              ) : (
                <>
                  بيهمني الكود المنظم، والمصادقة الآمنة (JWT وOAuth 2.0 وصلاحيات حسب الدور)، وواجهات سريعة وسهلة الوصول. وبرضو ببني مواقع ووردبريس مخصصة لما المشروع يحتاجها.
                </>
              )}
            </p>
          </Reveal>

            <Reveal direction="up" delay={0.34}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  className="btn-primary"
                  data-cursor-grow
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setIsCvOpen(true)}
                >
                  <span>{t.about.showCv[locale]}</span>
                </motion.button>
              </div>
            </Reveal>

            {/* Experience highlight */}
            <Reveal direction="up" delay={0.36}>
              <div className="mt-10 flex items-center gap-4 border-t border-white/10 pt-7 sm:gap-6">
                <span className="font-display text-5xl font-semibold leading-none tracking-tight text-white sm:text-6xl md:text-7xl">
                  6
                </span>
                <span aria-hidden className="h-12 w-px bg-white/15" />
                <div className="flex flex-col gap-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-white/50">
                    {t.about.yearsExp[locale]}
                  </p>
                  <p className="text-base font-medium text-white md:text-lg">
                    {t.about.frontEndDev[locale]}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right: photo */}
          <Reveal direction="up" delay={0.12}>
            <motion.div
              className="group relative order-1 mx-auto w-full max-w-sm overflow-hidden md:order-2 md:max-w-none"
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.5, ease: easeOut }}
              onPointerEnter={() => {
                setIsImageHovered(true);
                setShutterTrigger((trigger) => trigger + 1);
                try {
                  const audio = new Audio("/sounds/camera-shutter.mp3");
                  audio.volume = 0.5;
                  audio.play().catch(() => {});
                } catch {}
              }}
              onPointerLeave={() => setIsImageHovered(false)}
            >
              {/* Ambient glow — emerald/cyan to complement the B&W portrait */}
              <span
                aria-hidden
                className="pointer-events-none absolute -inset-8 rounded-3xl opacity-60 blur-3xl"
                style={{
                  background:
                    "radial-gradient(ellipse at 55% 40%, rgba(52,211,153,0.18), rgba(6,182,212,0.12) 55%, transparent 80%)",
                }}
              />

              {/* Subtle corner accent glow top-right */}
              <span
                aria-hidden
                className="pointer-events-none absolute -top-6 -right-6 h-40 w-40 rounded-full opacity-40 blur-2xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(99,102,241,0.3), transparent 70%)",
                }}
              />

              {/* Outer decorative border */}
              <span
                aria-hidden
                className="absolute -inset-[3px] rounded-2xl border border-white/[0.07]"
              />

              {/* Photo container */}
              <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.9)]">
                {/* B&W portrait — already dark bg, just brighten slightly */}
                <Image
                  src="/yasa-jaber-hero.jpg"
                  alt="Yasa Jaber"
                  width={600}
                  height={750}
                  priority
                  className="w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  style={{
                    aspectRatio: "4/5",
                    filter: "brightness(1.05) contrast(1.05)",
                  }}
                />

                {/* Subtle cyan-emerald colour-grade on the B&W photo */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 mix-blend-color"
                  style={{
                    background:
                      "linear-gradient(160deg, rgba(52,211,153,0.12) 0%, rgba(6,182,212,0.08) 50%, transparent 100%)",
                  }}
                />

                {/* Bottom vignette fade into page bg */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(3,3,3,0.65) 0%, rgba(3,3,3,0.15) 30%, transparent 55%)",
                  }}
                />

                {/* Edge vignette — blends dark photo bg with site bg seamlessly */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    boxShadow: "inset 0 0 80px 20px rgba(3,3,3,0.55)",
                  }}
                />

                {/* Camera shutter sits above every image grade/vignette layer. */}
                <CameraShutter
                  isHovered={isImageHovered}
                  triggerKey={shutterTrigger}
                  className="z-30"
                />
              </div>

              {/* Available badge */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.4, ease: easeOut }}
                className="absolute bottom-4 left-4 flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2.5 backdrop-blur-md rtl:left-auto rtl:right-4"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                <span className="text-xs font-medium text-white/80">
                  {t.about.availableForWork[locale]}
                </span>
              </motion.div>
            </motion.div>
          </Reveal>
        </div>
      </section>

      {canUseDOM
        ? createPortal(
            <AnimatePresence>
              {isCvOpen ? (
                <motion.div
                  className="fixed inset-0 z-[999] overflow-y-auto bg-black/80 backdrop-blur-md"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsCvOpen(false)}
                >
                  <div className="flex min-h-dvh items-start justify-center px-3 py-4 sm:items-center sm:px-4 sm:py-6">
                    <motion.div
                      className="glass-strong relative flex h-[88dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl sm:h-[85dvh] sm:rounded-3xl"
                      initial={{ opacity: 0, y: 24, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 24, scale: 0.98 }}
                      transition={{ duration: 0.3, ease: easeOut }}
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="flex flex-col gap-3 border-b border-white/10 px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between md:px-6">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/60">
                            {t.about.resume[locale]}
                          </p>
                          <h3 className="mt-1 text-lg font-medium text-white">
                            Yasa Jaber CV
                          </h3>
                        </div>

                        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                          <motion.a
                            href={cvFileUrl}
                            download="Yasa-Jaber-CV.pdf"
                            className="btn-ghost w-full !px-4 !py-2.5 sm:w-auto"
                            data-cursor-grow
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.97 }}
                          >
                            <Download size={16} />
                            <span>{t.about.downloadCv[locale]}</span>
                          </motion.a>

                          <motion.button
                            type="button"
                            onClick={() => setIsCvOpen(false)}
                            className="btn-ghost w-full !px-4 !py-2.5 sm:w-auto"
                            aria-label="Close CV preview"
                            data-cursor-grow
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.97 }}
                          >
                            <X size={16} />
                            <span>{t.about.close[locale]}</span>
                          </motion.button>
                        </div>
                      </div>

                      <div className="min-h-0 flex-1 bg-black/30 p-2 sm:p-3 md:p-4">
                        <iframe
                          src={`${cvFileUrl}#view=FitH`}
                          title="Yasa Jaber CV Preview"
                          className="h-full w-full rounded-2xl border border-white/10 bg-white"
                        />
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
