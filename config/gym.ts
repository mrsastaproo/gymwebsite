export const gymConfig = {
  name: "Demo Fitness Club",
  shortName: "DFC",
  tagline: "Strength • Conditioning • Recovery",
  area: "Sector 18, Noida • Delhi NCR",
  logo: {
    monogram: "DFC",
    primaryText: "DEMO",
    secondaryText: "FITNESS CLUB",
    ariaLabel: "Demo Fitness Club home",
    // Optional image path (e.g. "/logo.png") to replace the monogram square.
    imageUrl: null as string | null,
  },
  colors: {
    // Warm charcoal, concrete grey, chalk off-white, and one burnt orange accent.
    accent: "#E06A26",
    accentForeground: "#141210",
    background: "#141210",
    surface: "#1D1A17",
    surfaceElevated: "#27231F",
    border: "#3D3731",
    foreground: "#F4F0E8",
    muted: "#B8AEA2",
  },
  contact: {
    phoneDisplay: "+91 98765 43210",
    phoneHref: "tel:+919876543210",
    whatsappNumber: "919876543210",
    whatsappMessage:
      "Hi Demo Fitness Club, I would like to try one day free and check membership plans.",
    email: "hello@demofitnessclub.example",
    addressLine1: "2nd Floor, Sample Arcade, Sector 18",
    addressLine2: "Noida, Delhi NCR 201301",
    addressNote: "Sample Delhi NCR address for preview.",
    mapLink: "https://maps.google.com/?q=Sector+18+Noida+Delhi+NCR",
    mapLinkLabel: "Open in Google Maps",
  },
  timings: [
    { days: "Mon – Fri", hours: "5:30 AM – 10:30 PM" },
    { days: "Saturday", hours: "6:00 AM – 9:30 PM" },
    { days: "Sunday", hours: "7:00 AM – 2:00 PM" },
  ],
  seo: {
    title: "Demo Fitness Club — Noida, Delhi NCR",
    description:
      "Neighborhood strength and conditioning gym in Sector 18, Noida (Delhi NCR). See equipment, clear ₹ membership plans, coaches, photos, reviews, and book a free one-day trial.",
  },
  nav: {
    items: [
      { label: "Equipment", href: "#facilities" },
      { label: "Plans", href: "#plans" },
      { label: "Coaches", href: "#trainers" },
      { label: "Photos", href: "#gallery" },
      { label: "Reviews", href: "#reviews" },
      { label: "Location", href: "#location" },
    ],
    ctaLabel: "Try Free",
    ctaHref: "#free-trial",
    menuOpenLabel: "Open menu",
    menuCloseLabel: "Close menu",
  },
  copy: {
    hero: {
      eyebrow: "NEIGHBORHOOD GYM • SECTOR 18, NOIDA (DELHI NCR)",
      headlineLine1: "DEMO",
      headlineLine2: "FITNESS",
      headlineAccent: "CLUB.",
      description:
        "Free weights, squat racks, cardio machines, and friendly coaches who help you lift safely. Come try a full workout free before you decide.",
      pricePrimary: "Monthly ₹2,499",
      priceSecondary: "or ₹1,833/mo on the annual plan",
      primaryCta: "Try One Day Free",
      primaryCtaHref: "#free-trial",
      secondaryCta: "WhatsApp Us",
      metaNote: "Sample preview data • No card needed for your free day.",
      loading3D: "Loading backdrop…",
    },
    keyFacts: {
      eyebrow: "AT A GLANCE",
      title: "Quick Numbers",
      sampleBadge: "Sample data",
      disclaimer: "Example numbers shown for this gym preview.",
    },
    facilities: {
      eyebrow: "EQUIPMENT & ZONES",
      title: "Everything You Need to Train",
      subtitle:
        "Every zone is open for everyday training, from beginner machines to heavy barbells and stretching space.",
      placeholderNotice: "Zone photos shown here are labeled placeholders.",
    },
    plans: {
      eyebrow: "MEMBERSHIP PLANS",
      title: "Clear Monthly & Annual Prices",
      subtitle:
        "All three plans side by side so you can compare at a glance. Pick what fits your routine.",
      popularBadge: "Most Popular",
      ctaLabel: "Try One Day Free",
      ctaHref: "#free-trial",
      footnote: "All prices are sample amounts shown in Indian Rupees (₹).",
    },
    trainers: {
      eyebrow: "OUR COACHES",
      title: "Meet the Coaching Team",
      subtitle:
        "Helpful coaches focused on safe form, steady progress, and simple plans you can stick with.",
      sampleBadge: "Sample profiles",
    },
    gallery: {
      eyebrow: "GYM PHOTOS",
      title: "Look Around Inside",
      subtitle:
        "Tap any photo to view it larger. Placeholder pictures are marked clearly.",
      sampleBadge: "Placeholder photos",
    },
    reviews: {
      eyebrow: "MEMBER REVIEWS",
      title: "What Members Say",
      subtitle: "Honest feedback from everyday members training with us.",
      sampleBadge: "Sample reviews",
      disclaimer: "These are example reviews written for preview purposes.",
    },
    freeTrial: {
      eyebrow: "TRY ONE DAY FREE",
      title: "Book Your Free Trial Visit",
      subtitle:
        "Choose a time that works for you. This demo form checks your details right here in your browser — nothing is sent anywhere.",
      demoTag: "Demo form",
      highlights: [
        "Walk through the gym and meet a coach",
        "Try the racks, machines, and cardio floor free",
        "No pressure and nothing saved by this demo form",
      ],
      fields: {
        nameLabel: "Your Name",
        namePlaceholder: "e.g. Rohan Sharma",
        phoneLabel: "Phone Number",
        phonePlaceholder: "e.g. +91 98765 43210",
        timeLabel: "Preferred Time",
        timePlaceholder: "Pick a time slot",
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
        phoneInvalid: "Please enter a valid phone number (at least 10 digits).",
        timeRequired: "Please pick a time slot.",
      },
      submitLabel: "Book My Free Day (Demo)",
      disclaimer:
        "Demo mode only: your details are checked locally and nothing is sent.",
      successTitle: "Demo Visit Confirmed",
      successBody:
        "Looks good! Your details passed our check. Nothing was sent or stored because this is a preview form.",
      resetLabel: "Try Another Entry",
    },
    location: {
      eyebrow: "VISIT US",
      title: "Address, Timings & Contact",
      subtitle:
        "Right in Sector 18, Noida — open seven days a week with easy morning and evening hours.",
      addressHeading: "Address",
      timingsHeading: "Opening Hours",
      contactHeading: "Call or Message",
      phoneLabel: "Call Us",
      whatsappLabel: "WhatsApp Us",
      emailLabel: "Email",
      mapCardBadge: "Map preview",
      mapCardTitle: "Sector 18, Noida",
      mapCardCaption:
        "Tap below to open directions to this sample Delhi NCR location in Google Maps.",
    },
    footer: {
      description:
        "Strength, cardio, and coaching in Sector 18, Noida (Delhi NCR). All prices, photos, reviews, and address details shown here are sample preview data.",
      quickLinksHeading: "Sections",
      contactHeading: "Contact",
      demoNotice: "Preview website with sample data and placeholder images.",
      copyrightSuffix: "Sample preview.",
    },
  },
} as const;

export function getWhatsAppUrl(customMessage?: string) {
  const message = customMessage ?? gymConfig.contact.whatsappMessage;
  return `https://wa.me/${gymConfig.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
