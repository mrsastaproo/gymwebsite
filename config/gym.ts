export const gymConfig = {
  name: "Demo Fitness Club",
  shortName: "DFC",
  tagline: "Strength • Conditioning • Recovery",
  logo: {
    monogram: "DFC",
    primaryText: "DEMO",
    secondaryText: "FITNESS CLUB",
    ariaLabel: "Demo Fitness Club home",
    // Set to e.g. "/logo.png" to swap in a custom gym logo image everywhere.
    imageUrl: null as string | null,
  },
  colors: {
    // One accent colour drives buttons, highlights, active states, and borders.
    accent: "#B6FF2E",
    accentForeground: "#0A0B0A",
    background: "#090A09",
    surface: "#111311",
    surfaceElevated: "#181B18",
    border: "#262A26",
    foreground: "#F5F7F4",
    muted: "#9CA39B",
  },
  contact: {
    phoneDisplay: "+91 98765 43210",
    phoneHref: "tel:+919876543210",
    whatsappNumber: "919876543210",
    whatsappMessage:
      "Hi Demo Fitness Club, I would like to know more about the free trial and memberships.",
    email: "hello@demofitnessclub.example",
    addressLine1: "2nd Floor, Sample Arcade, MG Road",
    addressLine2: "Indiranagar, Bengaluru, Karnataka 560038",
    addressNote: "Demo placeholder address — replace in config/gym.ts",
    mapLink: "https://maps.google.com/?q=MG+Road+Bengaluru",
    mapLinkLabel: "Open in Google Maps",
  },
  timings: [
    { days: "Monday – Friday", hours: "5:30 AM – 10:30 PM" },
    { days: "Saturday", hours: "6:00 AM – 9:30 PM" },
    { days: "Sunday", hours: "7:00 AM – 2:00 PM" },
  ],
  seo: {
    title: "Demo Fitness Club — Strength, Conditioning & Recovery",
    description:
      "Template home page for Demo Fitness Club. Dark premium gym layout with facilities, ₹ membership plans, trainers, sample reviews, and a free trial booking form.",
  },
  nav: {
    items: [
      { label: "Facilities", href: "#facilities" },
      { label: "Plans", href: "#plans" },
      { label: "Trainers", href: "#trainers" },
      { label: "Gallery", href: "#gallery" },
      { label: "Reviews", href: "#reviews" },
      { label: "Location", href: "#location" },
    ],
    ctaLabel: "Free Trial",
    ctaHref: "#free-trial",
    menuOpenLabel: "Open navigation menu",
    menuCloseLabel: "Close navigation menu",
  },
  copy: {
    hero: {
      eyebrow: "DEMO TEMPLATE • SAMPLE DATA",
      headlineLine1: "BUILT FOR",
      headlineLine2: "SERIOUS",
      headlineAccent: "STRENGTH.",
      description:
        "Precision strength equipment, structured conditioning zones, and focused coaching in a dark, distraction-free training floor.",
      primaryCta: "Book Free Trial",
      primaryCtaHref: "#free-trial",
      secondaryCta: "WhatsApp Us",
      metaNote: "Zero obligation demo visit • Sample gym details",
      journey: {
        themeLabel: "IRON UNDERGROUND",
        skipToPlans: "Skip to plans",
        loading3D: "Loading 3D scene…",
        scrollHint: "Scroll to open shutter",
        scene2Title: "Heavy Iron Floor",
        scene2Subtitle:
          "Scroll further to drop the stack. Rewind smoothly anytime.",
        gravityFlipLabel: "GRAVITY FLIP",
        gravityFlipTitle: "New Floor Unlocked",
        scene3Eyebrow: "SCENE 03 • LOAD THE BAR",
        scene3Title: "Choose Your Load",
        scene3Tabs: ["1M", "3M", "12M"] as const,
        comparePlansLabel: "Compare all plans",
        compareModalTitle: "Compare Membership Plans",
        compareCloseLabel: "Close comparison",
        reducedMotionNote:
          "Showing simplified flat view (reduced motion or WebGL unavailable).",
      },
      stage3D: {
        badge: "3D STAGE RESERVED",
        title: "Interactive 3D Animation Area",
        subtitle:
          "Drop your Spline, Three.js, or React Three Fiber scene into components/Hero3DStage.tsx.",
        specs: ["16:10 / Square Stage", "WebGL Ready Slot", "Reduced-Motion Safe"],
      },
    },
    keyFacts: {
      eyebrow: "KEY FACTS",
      title: "Numbers at a Glance",
      sampleBadge: "SAMPLE DATA",
      disclaimer:
        "Placeholder figures shown for template preview. Update them in data/sample.ts.",
    },
    facilities: {
      eyebrow: "FACILITIES",
      title: "Spaces Designed to Train Hard",
      subtitle:
        "Every zone is laid out for clean flow, proper lighting, and uninterrupted sessions — from heavy barbells to recovery.",
      placeholderNotice: "All facility visuals are labelled placeholder graphics.",
    },
    plans: {
      eyebrow: "MEMBERSHIP PLANS",
      title: "Simple, Transparent Pricing",
      subtitle:
        "Choose a sample plan below. Final pricing, offers, and GST details can be updated anytime in data/sample.ts.",
      popularBadge: "Most Popular",
      ctaLabel: "Try Before You Join",
      ctaHref: "#free-trial",
      footnote: "All prices shown in Indian Rupees (₹) as sample template data.",
    },
    trainers: {
      eyebrow: "COACHING TEAM",
      title: "Trainers Who Coach Form First",
      subtitle:
        "Fictional trainer profiles using clearly marked avatar placeholders — no photos of real people.",
      sampleBadge: "SAMPLE PROFILES",
    },
    gallery: {
      eyebrow: "PHOTO GALLERY",
      title: "Inside the Club",
      subtitle:
        "Swap these marked placeholder frames with your real gym photography when launching.",
      sampleBadge: "PLACEHOLDER IMAGES",
    },
    reviews: {
      eyebrow: "MEMBER REVIEWS",
      title: "What Members Say",
      subtitle:
        "Representative testimonials included for layout preview only.",
      sampleBadge: "SAMPLE REVIEWS",
      disclaimer:
        "These are fictional sample reviews, not verified customer feedback.",
    },
    freeTrial: {
      eyebrow: "FREE TRIAL",
      title: "Book Your First Session",
      subtitle:
        "Pick a time slot that fits your schedule. This form runs locally in demo mode — nothing is sent or saved anywhere.",
      demoTag: "DEMO FORM ONLY",
      highlights: [
        "Full floor tour and guided warm-up",
        "Strength & mobility baseline check",
        "Zero spam — form submits locally in demo mode",
      ],
      fields: {
        nameLabel: "Full Name",
        namePlaceholder: "e.g. Rohan Sharma",
        phoneLabel: "Phone Number",
        phonePlaceholder: "e.g. +91 98765 43210",
        timeLabel: "Preferred Time",
        timePlaceholder: "Select a preferred window",
        timeOptions: [
          "Early Morning (6:00 AM – 8:00 AM)",
          "Mid Morning (8:00 AM – 11:00 AM)",
          "Evening (5:00 PM – 7:30 PM)",
          "Late Evening (7:30 PM – 9:30 PM)",
        ],
      },
      validation: {
        nameRequired: "Please enter your name.",
        nameShort: "Please enter at least 2 characters.",
        phoneRequired: "Please enter your phone number.",
        phoneInvalid: "Enter a valid phone number (at least 10 digits).",
        timeRequired: "Please choose a preferred time slot.",
      },
      submitLabel: "Request Free Trial (Demo)",
      disclaimer:
        "Demo mode: validating locally in your browser. No data is transmitted.",
      successTitle: "Demo Request Confirmed",
      successBody:
        "Thanks! Your inputs passed validation, and nothing was sent or stored because this is a template demo.",
      resetLabel: "Submit Another Demo Entry",
    },
    location: {
      eyebrow: "VISIT US",
      title: "Location, Timings & Contact",
      subtitle:
        "Easy access with dedicated parking and flexible hours across the week.",
      addressHeading: "Address",
      timingsHeading: "Club Timings",
      contactHeading: "Direct Contact",
      phoneLabel: "Call Us",
      whatsappLabel: "WhatsApp Us",
      emailLabel: "Email",
      mapCardBadge: "MAP PLACEHOLDER",
      mapCardTitle: "Demo Location Preview",
      mapCardCaption:
        "Replace this card with an interactive Google Maps embed or your custom venue directions.",
    },
    footer: {
      description:
        "A dark, mobile-first gym website template built with Next.js, TypeScript, and Tailwind CSS. All details, numbers, images, and reviews are sample data.",
      quickLinksHeading: "Explore",
      contactHeading: "Contact",
      demoNotice:
        "Demo template notice: Fictional brand (Demo Fitness Club), placeholder graphics, and sample data only.",
      copyrightSuffix: "All rights reserved (template demo).",
    },
  },
} as const;

export function getWhatsAppUrl(customMessage?: string) {
  const message = customMessage ?? gymConfig.contact.whatsappMessage;
  return `https://wa.me/${gymConfig.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
