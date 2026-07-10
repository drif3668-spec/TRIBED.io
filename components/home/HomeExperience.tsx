"use client";

import Image from "next/image";
import Link from "next/link";
import CountUp from "react-countup";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BarChart3,
  Check,
  Globe2,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
  Zap
} from "lucide-react";
import type { Plan, Strategy, Testimonial } from "@/lib/types";
import { cn, formatMoney, riskLabel } from "@/lib/utils";

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.65, ease: "easeOut" }
};

const stats = [
  { icon: Users, value: 25000, suffix: "+", label: "مستخدم نشط" },
  { icon: Star, value: 4.9, suffix: " / 5", label: "تقييم العملاء", decimals: 1 },
  { icon: Users, value: 20, suffix: "+", label: "متداول محترف" },
  { icon: Globe2, value: 150, suffix: "+", label: "دولة حول العالم" },
  { icon: BarChart3, value: 120, prefix: "$", suffix: "M+", label: "حجم التداول الشهري" },
  { icon: ShieldCheck, value: 100, suffix: "%", label: "أمان وشفافية" }
];

export function HomeExperience({
  strategies,
  testimonials,
  plans
}: {
  strategies: Strategy[];
  testimonials: Testimonial[];
  plans: Plan[];
}) {
  return (
    <main id="home" className="relative overflow-hidden">
      <div className="candles pointer-events-none absolute inset-x-0 top-0 h-[720px] opacity-25 animate-ticker" />
      <section className="section-shell grid min-h-[720px] items-center gap-12 pt-28 lg:grid-cols-[0.95fr_1.05fr] lg:pt-20">
        <motion.div {...reveal} className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-neon/25 bg-neon/10 px-4 py-2 text-sm font-bold text-mint">
            <Zap size={16} />
            منصة نسخ الصفقات الاحترافية
          </div>
          <h1 className="max-w-2xl text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
            ابدأ نسخ الصفقات <span className="block text-neon">الاحترافية في دقائق</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-white/78">
            اربط حسابك بمنصات MT4 و MT5، اختر استراتيجية مناسبة، وتحكم في نسبة المخاطرة من لوحة واحدة مصممة للوضوح والثقة.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register" className="btn-primary">
              ابدأ الآن <ArrowLeft size={18} />
            </Link>
            <Link href="/register?trial=14" className="btn-ghost">
              جرّب مجانًا 14 يومًا
            </Link>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-4 text-sm text-white/75">
            <span>تقييم 4.9 من أكثر من 2500 عميل</span>
            <span className="flex text-neon">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={17} fill="currentColor" />)}</span>
          </div>
          <div id="partners" className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-black text-white/72">
            {["MT4", "MT5", "TradingView", "SSL", "Neon Database", "Resend"].map((brand) => (
              <span key={brand} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">{brand}</span>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="relative z-10 min-h-[420px] lg:min-h-[560px]"
        >
          <div className="hero-stage">
            <div className="hero-chart-backdrop" aria-hidden="true">
              <svg className="hero-sparkline" viewBox="0 0 760 360" preserveAspectRatio="none">
                <path d="M0 250 C90 210 120 245 185 188 S315 132 380 170 S500 230 565 120 S680 92 760 58" />
              </svg>
              {Array.from({ length: 24 }).map((_, index) => (
                <span
                  key={index}
                  className={cn("hero-candle", index % 4 === 0 && "is-red")}
                  style={{
                    right: `${index * 4.6 - 4}%`,
                    top: `${20 + ((index * 17) % 46)}%`,
                    height: `${34 + ((index * 19) % 96)}px`,
                    animationDelay: `${index * -0.38}s`
                  }}
                />
              ))}
            </div>
            <div className="absolute inset-0 rounded-full bg-neon/10 blur-3xl" />
            <Image
              src="/images/tribed-hero.png"
              alt="واجهة تداول TRIBED.io مع لابتوب وهاتف"
              width={980}
              height={720}
              priority
              className="hero-device-cutout relative mx-auto w-full max-w-[760px] object-contain"
            />
            <Image
              src="/images/tribed-robot.png"
              alt="روبوت TRIBED.io"
              width={360}
              height={360}
              priority
              className="hero-robot-float"
            />
          </div>
        </motion.div>
      </section>

      <motion.section {...reveal} className="relative z-20 border-y border-slate-200/70 bg-white text-ink shadow-panel">
        <div className="section-shell grid grid-cols-2 gap-px py-5 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center justify-center gap-3 border-white/70 px-2 py-4 text-center">
              <stat.icon className="text-neon" size={28} />
              <div>
                <div className="text-2xl font-black">
                  {stat.prefix}<CountUp end={stat.value} decimals={stat.decimals ?? 0} enableScrollSpy scrollSpyOnce />{stat.suffix}
                </div>
                <div className="text-xs font-bold text-slate-700">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      <section id="strategies" className="section-shell py-16">
        <SectionTitle eyebrow="أفضل الاستراتيجيات" title="أفضل الاستراتيجيات المتاحة للنسخ" />
        {strategies.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {strategies.map((strategy) => (
              <motion.article key={strategy.id} {...reveal} whileHover={{ y: -8 }} className={cn("glass rounded-xl p-4 transition", strategy.isFeatured && "neon-border")}>
                <Avatar src={strategy.avatarUrl} name={strategy.name} />
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black">{strategy.name}</h3>
                    <p className="line-clamp-2 text-sm leading-6 text-white/65">{strategy.description}</p>
                  </div>
                  <span className="rounded-full bg-neon/10 px-2 py-1 text-xs font-black text-neon">{strategy.platform}</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                  <Metric label="الأداء" value={`+${strategy.monthlyReturn}%`} />
                  <Metric label="النجاح" value={`${strategy.successRate}%`} />
                  <Metric label="الناسخين" value={strategy.copiers.toLocaleString("en-US")} />
                  <Metric label="المخاطرة" value={riskLabel(strategy.riskLevel)} />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link className="btn-primary py-2" href={`/register?strategy=${strategy.id}`}>نسخ الآن</Link>
                  <Link className="btn-ghost py-2" href={`/strategies/${strategy.id}`}>التفاصيل</Link>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <EmptyState text="اربط DATABASE_URL وشغّل seed لعرض الاستراتيجيات من Neon." />
        )}
      </section>

      <section id="reviews" className="border-y border-white/10 bg-white/[0.03] py-16">
        <div className="section-shell">
          <SectionTitle eyebrow="تقييمات العملاء" title="آراء العملاء تتحرك بهدوء" />
          {testimonials.length ? (
            <div className="overflow-hidden">
              <motion.div className="flex gap-4" animate={{ x: ["0%", "35%"] }} transition={{ repeat: Infinity, duration: 28, ease: "linear", repeatType: "reverse" }}>
                {testimonials.concat(testimonials).map((review, index) => (
                  <article key={`${review.id}-${index}`} className="glass min-w-[310px] rounded-xl p-5">
                    <div className="flex items-center gap-3">
                      <Avatar src={review.avatarUrl} name={review.name} compact />
                      <div>
                        <h3 className="font-black">{review.name}</h3>
                        <p className="text-xs text-white/55">{review.country} · {review.reviewDate}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex text-neon">{Array.from({ length: review.stars }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}</div>
                    <p className="mt-3 text-sm leading-7 text-white/75">{review.comment}</p>
                  </article>
                ))}
              </motion.div>
            </div>
          ) : (
            <EmptyState text="التقييمات ستظهر هنا مباشرة بعد إضافتها من لوحة الأدمن." />
          )}
        </div>
      </section>

      <section id="how" className="section-shell py-16">
        <SectionTitle eyebrow="كيف يعمل النظام؟" title="خمس خطوات واضحة من التسجيل إلى النسخ" />
        <div className="grid gap-4 lg:grid-cols-5">
          {["إنشاء حساب", "اختيار MT4 أو MT5", "ربط حساب التداول", "اختيار الاستراتيجية", "بدء النسخ"].map((step, index) => (
            <motion.div key={step} {...reveal} className="relative rounded-xl border border-white/10 bg-white/[0.04] p-5 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full border border-neon/35 bg-neon/10 text-xl font-black text-neon shadow-glow">{index + 1}</div>
              <h3 className="mt-4 font-black">{step}</h3>
              {index < 4 ? <div className="absolute left-[-20px] top-11 hidden h-px w-10 bg-neon/50 animate-pulseLine lg:block" /> : null}
            </motion.div>
          ))}
        </div>
      </section>

      <section className="section-shell grid gap-6 py-16 lg:grid-cols-[0.85fr_1.15fr]">
        <motion.div {...reveal} className="glass rounded-xl p-7">
          <div className="grid size-20 place-items-center rounded-2xl border border-neon/30 bg-neon/10 text-neon shadow-glow">
            <ShieldCheck size={42} />
          </div>
          <h2 className="mt-5 text-2xl font-black">لماذا تختار TRIBED.io؟</h2>
          <div className="mt-5 grid gap-3 text-sm text-white/75">
            {["لا نطلب صلاحيات سحب من حسابك.", "أنت تتحكم في نسبة المخاطرة.", "متابعة مستمرة للصفقات والأداء.", "تجربة Demo قبل الحساب الحقيقي.", "حماية وتشفير بيانات الحساب."].map((item) => (
              <div key={item} className="flex items-center gap-2"><Check className="text-neon" size={17} />{item}</div>
            ))}
          </div>
        </motion.div>
        <motion.div {...reveal} className="glass rounded-xl p-7">
          <h2 className="text-2xl font-black">تطبيقنا قادم قريبًا</h2>
          <p className="mt-2 text-white/65">تجربة أفضل داخل تطبيق الجوال مع تنبيهات وربط أسرع للحسابات.</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button className="btn-ghost justify-center opacity-70" disabled>Google Play · قيد التطوير</button>
            <button className="btn-ghost justify-center opacity-70" disabled>App Store · قيد التطوير</button>
          </div>
        </motion.div>
      </section>

      <section id="plans" className="section-shell py-16">
        <SectionTitle eyebrow="الباقات" title="اختر الباقة المناسبة لك" />
        {plans.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {plans.map((plan) => (
              <motion.article key={plan.id} {...reveal} whileHover={{ y: -8 }} className={cn("glass rounded-xl p-5", plan.isPopular && "neon-border")}>
                {plan.isPopular ? <span className="rounded-full bg-neon px-3 py-1 text-xs font-black text-ink">الأكثر شعبية</span> : null}
                <h3 className="mt-4 text-xl font-black">{plan.name}</h3>
                <div className="mt-3 text-3xl font-black">{plan.priceUsd ? formatMoney(plan.priceUsd) : "مجاني"}</div>
                <p className="mt-1 text-sm text-white/55">{plan.trialDays ? `${plan.trialDays} يوم تجربة` : "اشتراك شهري"}</p>
                <div className="mt-5 grid gap-2 text-sm text-white/72">
                  {plan.features.map((feature) => <span key={feature} className="flex gap-2"><Check size={16} className="text-neon" />{feature}</span>)}
                </div>
                <button className="btn-primary mt-5 w-full py-2">اختر الباقة</button>
                <p className="mt-3 text-center text-xs text-white/45">الدفع قيد التطوير</p>
              </motion.article>
            ))}
          </div>
        ) : (
          <EmptyState text="الباقات ستظهر من Neon بعد إضافة البيانات أو تشغيل ملف seed." />
        )}
      </section>

      <section id="contact" className="section-shell py-16">
        <div className="glass rounded-2xl p-8 text-center neon-border">
          <h2 className="text-3xl font-black">جاهز لتجربة نسخ الصفقات؟</h2>
          <p className="mx-auto mt-3 max-w-2xl text-white/72">تواصل معنا عبر واتساب وابدأ تجربة مجانية لمدة 14 يومًا مع إعداد احترافي لحسابك.</p>
          <a className="btn-primary mt-6" href="https://wa.me/213779012833">واتساب +213 779 012 833</a>
        </div>
      </section>
    </main>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <motion.div {...reveal} className="mb-8 flex items-end justify-between gap-4">
      <div>
        <p className="text-sm font-black text-neon">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-black sm:text-3xl">{title}</h2>
      </div>
      <TrendingUp className="hidden text-neon sm:block" />
    </motion.div>
  );
}

function Avatar({ src, name, compact = false }: { src: string | null; name: string; compact?: boolean }) {
  return src ? (
    <Image src={src} alt={name} width={compact ? 44 : 72} height={compact ? 44 : 72} className="rounded-xl object-cover" />
  ) : (
    <div className={cn("grid rounded-xl bg-gradient-to-br from-neon/30 to-white/10 font-black text-neon", compact ? "size-11" : "size-16")}>
      <span className="m-auto">{name.slice(0, 1)}</span>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/18 p-3">
      <div className="text-xs text-white/45">{label}</div>
      <div className="mt-1 font-black text-neon">{value}</div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <div className="glass rounded-xl p-8 text-center text-white/65">{text}</div>;
}
