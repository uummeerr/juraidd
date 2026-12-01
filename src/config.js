// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to change everything the page says.
//  No other file needs touching for names, text or services.
// ─────────────────────────────────────────────────────────────
import {
  Globe,
  LayoutDashboard,
  MonitorSmartphone,
  Store,
  Sparkles,
  Workflow,
  PhoneCall,
  ClipboardCheck,
  FileSignature,
  Rocket,
  TrendingUp,
} from "lucide-react";

export const company = {
  name: "Blumargins",
  tld: "",
  full: "Blumargins",
  copyright: "© 2021–2026 BluMargins Technologies. All rights reserved.",
  site: "https://www.blumargins.com/",
  siteLabel: "blumargins.com",
  portfolio: "https://portfolio.blumargins.com/",
  tagline: "Growth with room to breathe.",
  bot: "BluBot",
};

export const manager = {
  name: "Juraid Rather",
  role: "Sales & Client Manager",
  title: "Manager at Blumargins",
  about: "Managing clients and working around product development.",
  email: "hey@blumargins.com",
  // TODO: drop your photo at  public/manager.jpg  (portrait, ~800×1000 works best)
  photo: "/manager.jpg",
  bio: "I'm the person you spoke to on the call. I listen first, work out where your growth is leaking, and match you with the right team at Blumargins — no jargon, no pressure, just a clear next step.",
  chips: ["Discovery calls", "Growth audits", "Proposals", "Client success"],
  whatIDo: [
    {
      title: "I listen to where you are",
      text: "Your goals, your numbers, what you've already tried. The call is about your business, not our pitch.",
    },
    {
      title: "I map the right service",
      text: "You get a plain-English plan: what we'd do, in what order, and what it should move.",
    },
    {
      title: "I stay your point of contact",
      text: "From the first follow-up to launch day, you have one person to message — me.",
    },
  ],
  // These are promises, not track-record numbers — change them to whatever you can stand behind.
  stats: [
    { value: "30 min", label: "Focused follow-up call" },
    { value: "< 24h", label: "Reply after every call" },
    { value: "1", label: "Point of contact, start to finish" },
    { value: "0", label: "Pressure. Ever." },
  ],
};

export const offer = {
  headline: "We do everything your brand needs",
};

export const services = [
  {
    id: "landing-page",
    title: "Landing page, Portfolio & 3D website",
    icon: Globe,
  },
  {
    id: "dashboard-crm",
    title: "Dashboard & CRM",
    icon: LayoutDashboard,
  },
  {
    id: "web-mobile-app",
    title: "Web/Mobile App & IOS",
    icon: MonitorSmartphone,
  },
  {
    id: "saas-marketplaces",
    title: "SAAS & Marketplaces",
    icon: Store,
  },
  {
    id: "ai-applications",
    title: "AI Powered Applications",
    icon: Sparkles,
  },
  {
    id: "ai-automation",
    title: "AI Automation",
    icon: Workflow,
  },
];

// The client journey. `current` marks where a visitor to this page is right now.
export const funnel = [
  {
    title: "Intro call",
    icon: PhoneCall,
    short: "We've spoken",
    text: "We had our first conversation. I learned about your business and what you're trying to grow.",
    done: true,
  },
  {
    title: "Follow-up & audit",
    icon: ClipboardCheck,
    short: "Book it below",
    text: "A 30-minute call where I walk you through what I found and answer every question you've had since.",
    current: true,
  },
  {
    title: "Proposal",
    icon: FileSignature,
    short: "Scope + pricing",
    text: "A clear scope, timeline and price in writing. You can adjust it until it fits.",
  },
  {
    title: "Onboarding",
    icon: Rocket,
    short: "Meet the team",
    text: "You meet the team doing the work, we collect access, and set the first 30-day targets.",
  },
  {
    title: "Launch & scale",
    icon: TrendingUp,
    short: "Results, reviewed",
    text: "Work goes live. We review numbers together and double down on what's working.",
  },
];

// 24h [hour, minute] — shown in the visitor's local time format
export const timeSlots = [
  // 11 AM – 4 PM, Monday to Saturday (Sundays are blocked in the calendar). Last 30-min call starts 3:30 PM.
  [11, 0],
  [11, 30],
  [12, 0],
  [12, 30],
  [13, 0],
  [13, 30],
  [14, 0],
  [14, 30],
  [15, 0],
  [15, 30],
];
