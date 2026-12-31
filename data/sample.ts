export type KeyFact = {
  id: string;
  value: string;
  label: string;
  note: string;
};

export type FacilityIconName =
  | "dumbbell"
  | "heartPulse"
  | "flame"
  | "target"
  | "sparkles"
  | "shieldCheck";

export type Facility = {
  id: string;
  title: string;
  category: string;
  description: string;
  features: string[];
  icon: FacilityIconName;
  image: string;
  imageAlt: string;
};

export type MembershipPlan = {
  id: string;
  name: string;
  badge?: string;
  priceINR: string;
  billingCycle: string;
  effectiveRate: string;
  description: string;
  features: string[];
  featured?: boolean;
};

export type Trainer = {
  id: string;
  name: string;
  role: string;
  experience: string;
  certification: string;
  specialties: string[];
  initials: string;
  image: string;
  imageAlt: string;
};

export type GalleryItem = {
  id: string;
  title: string;
  zone: string;
  aspect: "wide" | "square";
  image: string;
  imageAlt: string;
};

export type Review = {
  id: string;
  author: string;
  role: string;
  rating: number;
  quote: string;
  tag: string;
};

export const keyFacts: KeyFact[] = [
  {
    id: "members",
    value: "1,250+",
    label: "Active Members",
    note: "Sample count",
  },
  {
    id: "trainers",
    value: "18",
    label: "Certified Trainers",
    note: "Sample count",
  },
  {
    id: "years",
    value: "9+",
    label: "Years Open",
    note: "Sample history",
  },
];

export const facilities: Facility[] = [
  {
    id: "strength-floor",
    title: "Strength & Barbell Floor",
    category: "Zone 01",
    description:
      "Competition racks, calibrated plates, heavy dumbbell racks, and shock-absorbing platforms for progressive overload.",
    features: ["6 Power Racks", "Dumbbells up to 50 kg", "Deadlift Platforms"],
    icon: "dumbbell",
    image: "/placeholders/facility-strength.svg",
    imageAlt: "Placeholder graphic for the Strength and Barbell Floor zone",
  },
  {
    id: "cardio-deck",
    title: "Cardio & Endurance Deck",
    category: "Zone 02",
    description:
      "Curved treadmills, air bikes, rowing ergometers, and stair climbers spaced out for airflow and comfortable pacing.",
    features: ["Air Bikes & Rowers", "Incline Treadmills", "HR Tracking Ready"],
    icon: "heartPulse",
    image: "/placeholders/facility-cardio.svg",
    imageAlt: "Placeholder graphic for the Cardio and Endurance Deck zone",
  },
  {
    id: "functional-turf",
    title: "Functional & Turf Lane",
    category: "Zone 03",
    description:
      "Sled track, kettlebell bays, battle ropes, and plyo boxes designed for athletic conditioning and small-group circuits.",
    features: ["25m Sled Turf", "Kettlebell Wall", "Core & Mobility Area"],
    icon: "flame",
    image: "/placeholders/facility-turf.svg",
    imageAlt: "Placeholder graphic for the Functional and Turf Lane zone",
  },
  {
    id: "pt-studio",
    title: "Personal Training Studio",
    category: "Zone 04",
    description:
      "A quieter private training bay dedicated to 1-on-1 coaching, movement screening, and form-focused strength blocks.",
    features: ["1-on-1 Coaching", "Form Assessment", "Custom Programming"],
    icon: "target",
    image: "/placeholders/facility-pt.svg",
    imageAlt: "Placeholder graphic for the Personal Training Studio",
  },
  {
    id: "recovery-zone",
    title: "Recovery & Stretch Bay",
    category: "Zone 05",
    description:
      "Guided foam rolling, assisted stretching space, and cooldown mats to help you bounce back stronger between sessions.",
    features: ["Cooldown Mats", "Mobility Tools", "Breathwork Corner"],
    icon: "sparkles",
    image: "/placeholders/facility-recovery.svg",
    imageAlt: "Placeholder graphic for the Recovery and Stretch Bay",
  },
  {
    id: "locker-suites",
    title: "Locker & Shower Suites",
    category: "Zone 06",
    description:
      "Clean, well-ventilated locker rooms with digital pin storage, hot showers, and filtered hydration refill stations.",
    features: ["Private Showers", "Secure Lockers", "Hydration Station"],
    icon: "shieldCheck",
    image: "/placeholders/facility-lockers.svg",
    imageAlt: "Placeholder graphic for the Locker and Shower Suites",
  },
];

export const membershipPlans: MembershipPlan[] = [
  {
    id: "monthly",
    name: "Monthly Flex",
    priceINR: "₹2,499",
    billingCycle: "per month",
    effectiveRate: "No long-term lock-in",
    description:
      "Ideal for getting started or testing the club rhythm on a flexible monthly pass.",
    features: [
      "Full gym floor & cardio access",
      "Locker & shower suite access",
      "1 introductory orientation session",
      "Standard club hours entry",
    ],
  },
  {
    id: "quarterly",
    name: "Quarterly Pro",
    badge: "Most Popular",
    priceINR: "₹6,499",
    billingCycle: "for 3 months",
    effectiveRate: "≈ ₹2,166 / month",
    description:
      "Balanced commitment for building consistent training habits with structured progress check-ins.",
    features: [
      "Everything in Monthly Flex",
      "Bi-weekly trainer check-in",
      "Basic strength plan template",
      "1 guest pass for a friend",
    ],
    featured: true,
  },
  {
    id: "annual",
    name: "Annual Elite",
    priceINR: "₹21,999",
    billingCycle: "for 12 months",
    effectiveRate: "≈ ₹1,833 / month",
    description:
      "Best value for dedicated lifters training year-round with added coaching perks.",
    features: [
      "Everything in Quarterly Pro",
      "Monthly body composition review",
      "4 guest passes per year",
      "Priority personal training slots",
    ],
  },
];

export const trainers: Trainer[] = [
  {
    id: "trainer-1",
    name: "Aarav Mehta",
    role: "Head Strength Coach",
    experience: "8 yrs exp.",
    certification: "CSCS (Sample)",
    specialties: ["Barbell Strength", "Powerbuilding"],
    initials: "AM",
    image: "/placeholders/trainer-01.svg",
    imageAlt: "Illustrated placeholder avatar for sample trainer Aarav Mehta",
  },
  {
    id: "trainer-2",
    name: "Neha Kulkarni",
    role: "Conditioning Specialist",
    experience: "6 yrs exp.",
    certification: "ACE-CPT (Sample)",
    specialties: ["HIIT & Turf", "Fat Loss"],
    initials: "NK",
    image: "/placeholders/trainer-02.svg",
    imageAlt: "Illustrated placeholder avatar for sample trainer Neha Kulkarni",
  },
  {
    id: "trainer-3",
    name: "Vikram Nair",
    role: "Mobility & Rehab Coach",
    experience: "7 yrs exp.",
    certification: "FRCms (Sample)",
    specialties: ["Joint Mobility", "Posture"],
    initials: "VN",
    image: "/placeholders/trainer-03.svg",
    imageAlt: "Illustrated placeholder avatar for sample trainer Vikram Nair",
  },
  {
    id: "trainer-4",
    name: "Priya Rao",
    role: "Personal Trainer",
    experience: "5 yrs exp.",
    certification: "NASM-CPT (Sample)",
    specialties: ["Beginner Foundations", "Hypertrophy"],
    initials: "PR",
    image: "/placeholders/trainer-04.svg",
    imageAlt: "Illustrated placeholder avatar for sample trainer Priya Rao",
  },
];

export const galleryItems: GalleryItem[] = [
  {
    id: "gal-1",
    title: "Main Barbell Bay",
    zone: "Floor A",
    aspect: "wide",
    image: "/placeholders/gallery-01.svg",
    imageAlt: "Marked placeholder image for Main Barbell Bay",
  },
  {
    id: "gal-2",
    title: "Dumbbell Alley",
    zone: "Floor A",
    aspect: "square",
    image: "/placeholders/gallery-02.svg",
    imageAlt: "Marked placeholder image for Dumbbell Alley",
  },
  {
    id: "gal-3",
    title: "Turf Conditioning Strip",
    zone: "Zone B",
    aspect: "square",
    image: "/placeholders/gallery-03.svg",
    imageAlt: "Marked placeholder image for Turf Conditioning Strip",
  },
  {
    id: "gal-4",
    title: "Cardio Mezzanine",
    zone: "Level 2",
    aspect: "wide",
    image: "/placeholders/gallery-04.svg",
    imageAlt: "Marked placeholder image for Cardio Mezzanine",
  },
  {
    id: "gal-5",
    title: "Stretch & Recovery Corner",
    zone: "Zone C",
    aspect: "square",
    image: "/placeholders/gallery-05.svg",
    imageAlt: "Marked placeholder image for Stretch and Recovery Corner",
  },
  {
    id: "gal-6",
    title: "Reception & Check-In",
    zone: "Entry",
    aspect: "square",
    image: "/placeholders/gallery-06.svg",
    imageAlt: "Marked placeholder image for Reception and Check-In",
  },
];

export const reviews: Review[] = [
  {
    id: "rev-1",
    author: "Siddharth K.",
    role: "Sample Member • Quarterly Plan",
    rating: 5,
    quote:
      "Clean racks, solid spacing between benches, and coaches who actually correct your form instead of crowding the floor.",
    tag: "Sample Review",
  },
  {
    id: "rev-2",
    author: "Ananya D.",
    role: "Sample Member • Annual Plan",
    rating: 5,
    quote:
      "The early morning atmosphere is focused and welcoming. I started with the free trial and never looked back.",
    tag: "Sample Review",
  },
  {
    id: "rev-3",
    author: "Karthik R.",
    role: "Sample Member • Monthly Plan",
    rating: 5,
    quote:
      "Love the dark studio lighting and turf area. Great layout for mixing strength work with quick conditioning finishers.",
    tag: "Sample Review",
  },
];
