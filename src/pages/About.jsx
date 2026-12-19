import React from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  LayoutTemplate,
  CalendarCheck,
  BarChart2,
  CheckCircle2,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Breadcrumbs from '@/components/Breadcrumbs';

// Every OMIS report named here was checked against the OMIS app (OMIS chat, 2026-12-18).
// Not built or not advertised, so never listed: profit tracking outside the auto shop reports,
// busiest hours, deposit reports, churn or anomaly alerts, "real-time", the Power BI export.
const SERVICES = [
  {
    icon: LayoutTemplate,
    title: 'Websites',
    desc: 'A website made for your trade, ready to preview before you pay, with online booking behind the Book button.',
    to: '/templates/',
    link: 'See the designs',
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
  },
  {
    icon: CalendarCheck,
    title: 'OMIS booking',
    desc: 'Online booking, deposits paid straight into your own Stripe account, waivers and reminders. No commission on your bookings.',
    to: '/omis-product',
    link: 'How OMIS works',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
  {
    icon: BarChart2,
    title: 'Analytics and strategy calls',
    desc: 'We sit down with you, look at your numbers, and plan what to change. We also build Power BI dashboards and clean up data for any business.',
    to: '/services',
    link: 'Our analytics services',
    color: 'text-violet-700',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
  },
];

const ANALYTICS = [
  { who: 'Every plan', what: "A dashboard with today's appointments, new clients this month, monthly revenue, pending invoices and no-shows." },
  { who: 'Professional and Enterprise', what: 'Revenue and appointments over time, your no-show rate, top services by revenue, each team member\'s revenue and completed appointments, and customer and location breakdowns. Export appointments and revenue to a spreadsheet.' },
  { who: 'AI assistant (Professional and Enterprise)', what: 'Ask about your numbers in plain English, like "Which service brought in the most this month?"' },
  { who: 'Enterprise', what: 'Forecasting for revenue, customers and appointments.' },
  { who: 'Auto shops', what: 'Shop reports: gross profit per job, labour vs parts, technician hours and what customers owe.' },
];

const STEPS = [
  { step: '01', title: 'Strategy call', desc: 'We learn how your business runs and what you want more of.' },
  { step: '02', title: 'Set up', desc: 'We build your website and set up OMIS with you on a screen-share. No setup fees.' },
  { step: '03', title: 'Review together', desc: 'We look at your numbers with you and decide the next move.' },
];

const COMMITMENTS = [
  'Plain prices in Canadian dollars.',
  'No commission on your bookings.',
  'Deposits go straight to your own Stripe account.',
  'Leave any time.',
];

const About = () => {
  const siteUrl = 'https://www.bdoanalyticssolutions.com/about';
  const fadeInUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
  const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };

  return (
    <div className="bg-slate-50 font-sans min-h-screen">
      <Helmet>
        <title>About BDO Analytics Solutions | Websites, OMIS booking and analytics</title>
        <meta name="description" content="BDO Analytics Solutions is an Ontario practice building websites, OMIS online booking and the analytics to see what is working, for appointment businesses." />
        <link rel="canonical" href={siteUrl} />
      </Helmet>

      <div className="bg-white border-b border-slate-200">
        <Breadcrumbs />
      </div>

      {/* Hero */}
      <section className="relative pt-20 pb-24 overflow-hidden bg-white border-b border-slate-200">
        <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#0066FF 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div initial="hidden" animate="visible" variants={fadeInUp} className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 font-bold text-sm mb-6 shadow-sm">
              <BarChart2 className="w-4 h-4" aria-hidden="true" />
              <span>About BDO Analytics Solutions</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-8 leading-tight">
              We help appointment businesses <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-600">get booked, and understand their numbers.</span>
            </h1>
            <p className="text-xl text-slate-700 font-medium leading-relaxed max-w-3xl mx-auto">
              BDO Analytics Solutions is an Ontario practice that builds three things for small businesses: websites made for your trade, OMIS online booking, and the analytics to see what is working. You deal with the people who build it, not a call centre.
            </p>
          </motion.div>
        </div>
      </section>

      {/* What we do */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 tracking-tight">What we do</h2>
          <p className="text-lg text-slate-600 font-medium max-w-2xl mx-auto">Each one stands on its own, and they work even better together.</p>
        </div>
        <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {SERVICES.map((s) => (
            <motion.div key={s.title} variants={fadeInUp} className="bg-white p-8 rounded-3xl shadow-lg border border-slate-200 flex flex-col">
              <div className={`w-14 h-14 ${s.bg} ${s.border} border rounded-2xl flex items-center justify-center mb-6`}>
                <s.icon className={`w-7 h-7 ${s.color}`} aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{s.title}</h3>
              <p className="text-slate-600 font-medium leading-relaxed flex-1">{s.desc}</p>
              {s.to.endsWith('/') ? (
                <a href={s.to} className={`mt-6 inline-flex items-center gap-1 font-bold ${s.color} hover:underline`}>{s.link} <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
              ) : (
                <Link to={s.to} className={`mt-6 inline-flex items-center gap-1 font-bold ${s.color} hover:underline`}>{s.link} <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
              )}
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Analytics inside OMIS */}
      <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 tracking-tight text-white">The analytics inside OMIS</h2>
            <p className="text-lg text-slate-300 font-medium leading-relaxed">
              OMIS takes the bookings, and it also shows you what they add up to: where your revenue comes from, who is busy, and how many clients do not show.
            </p>
          </div>
          <motion.ul variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid md:grid-cols-2 gap-6">
            {ANALYTICS.map((a) => (
              <motion.li key={a.who} variants={fadeInUp} className="bg-slate-800 border border-slate-700 rounded-2xl p-6 flex gap-4">
                <CheckCircle2 className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold text-white mb-1">{a.who}</p>
                  <p className="text-slate-300 font-medium leading-relaxed">{a.what}</p>
                </div>
              </motion.li>
            ))}
          </motion.ul>
          <div className="mt-10">
            <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl">
              <Link to="/omis-product">See OMIS and its plans <ArrowRight className="ml-2 w-5 h-5" aria-hidden="true" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How we work */}
      <section className="py-24 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 tracking-tight">How we work</h2>
            <p className="text-lg text-slate-600 font-medium max-w-2xl mx-auto">Like a consultancy, with the tools built in.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((item) => (
              <motion.div key={item.step} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp} className="bg-white p-8 rounded-3xl shadow-md border border-slate-200 relative">
                <span className="absolute top-6 right-8 text-6xl font-extrabold text-slate-100" aria-hidden="true">{item.step}</span>
                <h3 className="text-2xl font-bold text-slate-900 mb-4 relative z-10">{item.title}</h3>
                <p className="text-slate-600 font-medium relative z-10 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-slate-600 font-medium mt-10">Strategy calls are priced to what you need. We agree the price with you before we start.</p>
        </div>
      </section>

      {/* Commitment */}
      <section className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp} className="p-10 rounded-3xl bg-blue-50 border border-blue-100">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6 tracking-tight">Our commitment</h2>
            <ul className="space-y-4">
              {COMMITMENTS.map((c) => (
                <li key={c} className="flex items-start gap-3 text-lg text-slate-800 font-medium">
                  <CheckCircle2 className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* Final call to action */}
      <section className="py-24 bg-slate-900 text-white text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp}>
            <h2 className="text-3xl md:text-5xl font-extrabold mb-6 tracking-tight text-white">Let's look at your business together</h2>
            <p className="text-lg md:text-xl text-slate-200 font-medium mb-10 max-w-2xl mx-auto leading-relaxed">
              Tell us how you take bookings today and what you want more of. We will tell you plainly what would help.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-6">
              <Button asChild size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white font-bold text-lg px-10 py-7 rounded-xl">
                <Link to="/contact"><MessageSquare className="mr-2 w-5 h-5" aria-hidden="true" />Book a strategy call</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto border-0 bg-white hover:bg-slate-100 text-slate-900 font-bold text-lg px-10 py-7 rounded-xl">
                <Link to="/omis-product">See OMIS</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default About;
