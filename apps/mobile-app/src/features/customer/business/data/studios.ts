/**
 * Shared studio & service menu catalog for Customer Home and Business Detail screens.
 */
export interface StudioServiceItem {
  id: string;
  name: string;
  duration: string;
  specialist: string;
  price: number;
  description?: string;
  image: string;
}

export interface StudioServiceGroup {
  id: string;
  title: string;
  services: StudioServiceItem[];
}

export interface StudioReview {
  id: string;
  author: string;
  initials: string;
  service: string;
  timeAgo: string;
  rating: string;
  comment: string;
}

export interface StudioProfile {
  id: string;
  name: string;
  services: string;
  badge: string;
  badgeBg: string;
  offerLine: string;
  nextSlot: string;
  shortSlot: string;
  distance: string;
  address: string;
  fullAddress: string;
  hours: string;
  weeklyHours: Array<{ day: string; time: string }>;
  parkingNote: string;
  phone: string;
  rating: number;
  reviewCount: number;
  trustText: string;
  priceAvg: number;
  categoryIds: string[];
  image: string;
  photos: string[];
  serviceGroups: StudioServiceGroup[];
  reviews: StudioReview[];
}

const DEFAULT_GROUPS: StudioServiceGroup[] = [
  {
    id: 'haircut-styling',
    title: 'Haircut & Styling',
    services: [
      {
        id: 'srv-1',
        name: 'Signature Haircut & Wash',
        duration: '45 mins',
        specialist: 'Senior Stylist',
        price: 550,
        description:
          'Includes personalized style consultation, relaxing scalp cleanse, precision scissor & clipper cut, and blow-dry finish with organic serum.',
        image:
          'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=300&q=80',
      },
      {
        id: 'srv-2',
        name: 'Precision Fade & Styling',
        duration: '40 mins',
        specialist: 'Master Barber',
        price: 650,
        description:
          'Seamless skin or taper fade blended to your head shape, finished with razor-sharp neckline detailing and matte clay styling.',
        image:
          'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=300&q=80',
      },
      {
        id: 'srv-3',
        name: 'Express Dry Haircut',
        duration: '25 mins',
        specialist: 'Quick Trim',
        price: 399,
        image:
          'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=300&q=80',
      },
    ],
  },
  {
    id: 'beard-grooming',
    title: 'Beard & Grooming',
    services: [
      {
        id: 'srv-4',
        name: 'Beard Sculpt & Hot Towel',
        duration: '25 mins',
        specialist: 'Essential Oils',
        price: 299,
        description:
          'Warm eucalyptus towel wrap, straight-razor cheek & neck line-up, and nourishing argan beard oil massage.',
        image:
          'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=300&q=80',
      },
      {
        id: 'srv-5',
        name: 'Detan & Charcoal Clean Up',
        duration: '35 mins',
        specialist: 'Pore Detox',
        price: 699,
        image:
          'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=300&q=80',
      },
    ],
  },
  {
    id: 'head-spa',
    title: 'Head Spa & Rituals',
    services: [
      {
        id: 'srv-6',
        name: 'Ayurvedic Scalp Therapy',
        duration: '40 mins',
        specialist: 'Herbal Oils',
        price: 799,
        image:
          'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=300&q=80',
      },
      {
        id: 'srv-7',
        name: 'Relaxing Head & Neck Massage',
        duration: '30 mins',
        specialist: 'Stress Relief',
        price: 499,
        image:
          'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=300&q=80',
      },
    ],
  },
];

const DEFAULT_REVIEWS: StudioReview[] = [
  {
    id: 'rev-1',
    author: 'Vikram S.',
    initials: 'VS',
    service: 'Signature Haircut',
    timeAgo: '2 days ago',
    rating: '5.0',
    comment:
      'Zero wait time! Walked in at 2:15 PM and Aarav gave one of the cleanest fades. Super hygienic tools.',
  },
  {
    id: 'rev-2',
    author: 'Arjun Kulkarni',
    initials: 'AK',
    service: 'Beard Sculpt',
    timeAgo: '1 week ago',
    rating: '4.8',
    comment:
      'Great ambience and hot towel service. Booking through the app saved me ₹200 with the promo code.',
  },
  {
    id: 'rev-3',
    author: 'Rohan Mehta',
    initials: 'RM',
    service: 'Ayurvedic Scalp Therapy',
    timeAgo: '2 weeks ago',
    rating: '4.9',
    comment:
      'Very calm atmosphere, polite staff, and spotless studio. Definitely coming back next month.',
  },
];

export const STUDIOS_CATALOG: StudioProfile[] = [
  {
    id: 'st-1',
    name: 'Atelier Hair & Grooming Co.',
    services: 'Haircut · Beard Styling · Scalp Detox',
    badge: '25% OFF UPTO ₹250',
    badgeBg: 'bg-[#C85A17]',
    offerLine: 'FLAT 20% OFF · CODE GREEN200',
    nextSlot: 'Next slot: 2:15 PM · 10 mins away',
    shortSlot: '2:15 PM',
    distance: '0.4 km',
    address: '100 Feet Rd · 0.4 km',
    fullAddress: '742, 100 Feet Road, HAL 2nd Stage, Above Third Wave Coffee',
    hours: 'Mon - Sun · 9:00 AM - 9:30 PM',
    weeklyHours: [
      { day: 'Monday', time: '9:00 AM - 9:30 PM' },
      { day: 'Tuesday', time: '9:00 AM - 9:30 PM' },
      { day: 'Wednesday', time: '9:00 AM - 9:30 PM' },
      { day: 'Thursday', time: '9:00 AM - 9:30 PM' },
      { day: 'Friday', time: '9:00 AM - 9:30 PM' },
      { day: 'Saturday', time: '9:00 AM - 10:00 PM' },
      { day: 'Sunday', time: '10:00 AM - 9:00 PM' },
    ],
    parkingNote: 'Free 2-wheeler & car valet parking',
    phone: '+919876543210',
    rating: 4.9,
    reviewCount: 420,
    trustText: 'Hygiene & Tool Sterilized',
    priceAvg: 599,
    categoryIds: ['haircut', 'beard', 'headspa', 'color'],
    image:
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80',
    photos: [
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80',
    ],
    serviceGroups: DEFAULT_GROUPS,
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: 'st-2',
    name: 'Botanica Wellness & Spa',
    services: 'Ayurvedic Spa · Aromatherapy · Facials',
    badge: 'FREE HEAD MASSAGE',
    badgeBg: 'bg-[#127947]',
    offerLine: 'FREE HEAD MASSAGE · CODE GREEN200',
    nextSlot: 'Next slot: 3:00 PM · 1.1 km',
    shortSlot: '3:00 PM',
    distance: '1.1 km',
    address: '12th Main Rd · 1.1 km',
    fullAddress: '118, 12th Main Road, Near Botanical Garden Gate',
    hours: 'Mon - Sun · 10:00 AM - 9:00 PM',
    weeklyHours: [
      { day: 'Monday', time: '10:00 AM - 9:00 PM' },
      { day: 'Tuesday', time: '10:00 AM - 9:00 PM' },
      { day: 'Wednesday', time: '10:00 AM - 9:00 PM' },
      { day: 'Thursday', time: '10:00 AM - 9:00 PM' },
      { day: 'Friday', time: '10:00 AM - 9:00 PM' },
      { day: 'Saturday', time: '9:30 AM - 9:30 PM' },
      { day: 'Sunday', time: '10:00 AM - 8:30 PM' },
    ],
    parkingNote: 'Complimentary valet parking available',
    phone: '+919876543211',
    rating: 4.8,
    reviewCount: 318,
    trustText: '1,240+ bookings this month',
    priceAvg: 999,
    categoryIds: ['bodyspa', 'cleanup', 'detan', 'headspa'],
    image:
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=900&q=80',
    photos: [
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=600&q=80',
    ],
    serviceGroups: DEFAULT_GROUPS,
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: 'st-3',
    name: 'Verde Skin & Grooming Bar',
    services: 'Detan · Clean Up · Express Trim',
    badge: 'FLAT ₹150 OFF',
    badgeBg: 'bg-[#127947]',
    offerLine: 'FLAT ₹150 OFF · CODE VERDE150',
    nextSlot: 'Next slot: 3:30 PM · 1.8 km',
    shortSlot: '3:30 PM',
    distance: '1.8 km',
    address: '80 Feet Rd · 1.8 km',
    fullAddress: '45, 80 Feet Road, Ground Floor Courtyard',
    hours: 'Mon - Sun · 9:30 AM - 9:30 PM',
    weeklyHours: [
      { day: 'Monday', time: '9:30 AM - 9:30 PM' },
      { day: 'Tuesday', time: '9:30 AM - 9:30 PM' },
      { day: 'Wednesday', time: '9:30 AM - 9:30 PM' },
      { day: 'Thursday', time: '9:30 AM - 9:30 PM' },
      { day: 'Friday', time: '9:30 AM - 9:30 PM' },
      { day: 'Saturday', time: '9:30 AM - 10:00 PM' },
      { day: 'Sunday', time: '10:00 AM - 9:00 PM' },
    ],
    parkingNote: 'Street & basement parking available',
    phone: '+919876543212',
    rating: 4.6,
    reviewCount: 194,
    trustText: 'Dermatologist Approved Care',
    priceAvg: 449,
    categoryIds: ['cleanup', 'detan', 'beard', 'haircut'],
    image:
      'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=900&q=80',
    photos: [
      'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=600&q=80',
    ],
    serviceGroups: DEFAULT_GROUPS,
    reviews: DEFAULT_REVIEWS,
  },
];

export function findStudioById(id?: string): StudioProfile {
  return STUDIOS_CATALOG.find((s) => s.id === id) ?? STUDIOS_CATALOG[0];
}
