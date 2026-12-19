import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Mail, Phone, MapPin } from 'lucide-react';
import Logo from '@/components/Logo';
import { TRADES } from '@/data/trades';

const Footer = () => {
  const omisAppLink = "https://omis-crm.com/";

  // Audited links mapping perfectly to App.jsx routes
  const footerSections = [
    {
      title: "Websites",
      dot: "bg-blue-600",
      links: [
        { text: "All website designs", href: "/templates/" },
        ...TRADES.map((t) => ({ text: t.label, to: `/for/${t.slug}` })),
      ]
    },
    {
      title: "OMIS booking",
      dot: "bg-emerald-600",
      links: [
        { text: "How OMIS works", to: "/omis-product" },
        { text: "Try OMIS free", external: omisAppLink },
        { text: "Pricing", to: "/pricing" },
        { text: "ROI Calculator", to: "/roi-calculator" },
      ]
    },
    {
      title: "Data & analytics",
      dot: "bg-violet-600",
      links: [
        { text: "Power BI Consulting", to: "/services" },
        { text: "Data Cleanup", to: "/services" },
        { text: "Custom Dashboards", to: "/services" },
        { text: "Strategy Calls", to: "/services" },
      ]
    },
    {
      title: "Company",
      links: [
        { text: "About Us", to: "/about" },
        { text: "Blog", to: "/blog" },
        { text: "Contact", to: "/contact" },
        { text: "Client sign-in", to: "/dashboard" },
        { text: "Book an OMIS demo", to: "/book-demo" },
        { text: "Privacy Policy", to: "/privacy-policy" },
        { text: "Terms of Service", to: "/terms-of-service" },
        { text: "Account Deletion", to: "/account-deletion-request" },
      ]
    },
  ];

  return (
    <footer className="bg-slate-100 text-slate-900 border-t-2 border-slate-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
          
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <Logo />
            </Link>
            <p className="text-sm text-slate-800 font-medium leading-relaxed mb-6">
              Websites and OMIS booking for appointment-based shops, plus data and analytics consulting. Ontario, Canada.
            </p>
          </div>

          {footerSections.map(section => (
            <div key={section.title}>
              <p className="font-extrabold text-slate-900 mb-4 text-sm uppercase tracking-wider inline-flex items-center gap-2">{section.dot && <span className={`h-2.5 w-2.5 rounded-full ${section.dot}`} aria-hidden="true" />}{section.title}</p>
              <ul className="space-y-3 text-sm">
                {section.links.map(link => (
                  <li key={link.text}>
                    {link.external ? (
                         <a href={link.external} target="_blank" rel="noopener noreferrer" className="text-blue-800 font-bold hover:text-blue-900 hover:underline transition-colors flex items-center gap-2">
                            {link.text} <ExternalLink className="w-3 h-3" />
                         </a>
                    ) : link.href ? (
                      <a href={link.href} className="text-slate-800 font-medium hover:text-blue-800 hover:font-bold hover:underline transition-all hover:translate-x-1 inline-block transform duration-200">{link.text}</a>
                    ) : (
                      <Link to={link.to} className="text-slate-800 font-medium hover:text-blue-800 hover:font-bold hover:underline transition-all hover:translate-x-1 inline-block transform duration-200">{link.text}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        <div className="border-t-2 border-slate-200 pt-8">
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <p className="text-sm text-slate-800 font-medium mb-2 flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-700" />
                <a href="mailto:info@bdoanalyticssolutions.com" className="font-bold hover:text-blue-800 hover:underline transition-colors">info@bdoanalyticssolutions.com</a>
              </p>
              <p className="text-sm text-slate-800 font-medium flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-700" />
                <a href="tel:+14164779893" className="font-bold hover:text-blue-800 hover:underline transition-colors">+1 (416) 477-9893</a>
              </p>
              <p className="text-sm text-slate-800 font-medium flex items-start gap-2 mt-2">
                <MapPin className="w-4 h-4 text-slate-700 mt-0.5 shrink-0" />
                <span><span className="font-bold">Mailing address:</span> 1025 King Street East, Unit 107 #1737, Cambridge, ON N3H 3P5</span>
              </p>
              <p className="text-sm text-slate-800 font-medium flex items-center gap-2 mt-2">
                <ExternalLink className="w-4 h-4 text-slate-700" />
                <a href="https://maps.app.goo.gl/YzYjv45bX4paP487A" target="_blank" rel="noopener noreferrer" className="font-bold hover:text-blue-800 hover:underline transition-colors">Find us on Google</a>
              </p>
            </div>
            <div className="text-sm text-slate-800 font-medium md:text-right">
              
            </div>
          </div>
          <p className="text-slate-800 font-bold text-sm text-center">© 2026 BDO Analytics Solutions. All rights reserved. | *Performance statistics based on third-party research including McKinsey & Company, BlackLine, PwC, and EasyInsights. Results vary. Not a guarantee of individual outcomes.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;