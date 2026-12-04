/**
 * Shared types and preview dataset for the Vendors Directory UI.
 * TODO: Replace with @booking-platform/types and Phase 4 API calls.
 */
export type VendorTabStatus =
  | 'All'
  | 'Pending'
  | 'Approved'
  | 'Free Trial'
  | 'Rejected'
  | 'Suspended';

export interface VendorKycDoc {
  name: string;
  status: 'Verified' | 'Pending';
}

export interface VendorDirectoryItem {
  id: string;
  businessName: string;
  locality: string;
  city: string;
  plan: string;
  planDetail: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Suspended';
  isFreeTrial?: boolean;
  mrr: string;
  owner: string;
  phone: string;
  branchesSummary: string;
  submittedAt: string;
  documents: VendorKycDoc[];
}

export const SAMPLE_VENDORS: VendorDirectoryItem[] = [
  {
    id: '1',
    businessName: 'Aarav Grooming Studio',
    locality: 'Indiranagar, Bengaluru',
    city: 'Bengaluru',
    plan: 'Standard',
    planDetail: 'Standard (30d trial)',
    status: 'Pending',
    mrr: '₹199',
    owner: 'Aarav Deshmukh',
    phone: '+91 98450 11234',
    branchesSummary: '2 (Indiranagar, HSR)',
    submittedAt: 'Submitted 15 Nov, 10:42 IST',
    documents: [
      { name: 'GST Certificate', status: 'Verified' },
      { name: 'Shop & Establishment', status: 'Pending' },
    ],
  },
  {
    id: '2',
    businessName: 'Nizam Heritage Salon',
    locality: 'Jubilee Hills, Hyderabad',
    city: 'Hyderabad',
    plan: 'Premium',
    planDetail: 'Premium (Monthly)',
    status: 'Approved',
    mrr: '₹399',
    owner: 'Farhan Siddiqui',
    phone: '+91 98490 22311',
    branchesSummary: '3 (Jubilee Hills, Banjara, Gachibowli)',
    submittedAt: 'Approved 12 Nov, 16:15 IST',
    documents: [
      { name: 'GST Certificate', status: 'Verified' },
      { name: 'Shop & Establishment', status: 'Verified' },
    ],
  },
  {
    id: '3',
    businessName: 'Veda Hair Lounge',
    locality: 'Koramangala, Bengaluru',
    city: 'Bengaluru',
    plan: 'Basic',
    planDetail: 'Basic (Free)',
    status: 'Approved',
    mrr: '₹0',
    owner: 'Meera Nair',
    phone: '+91 99001 44520',
    branchesSummary: '1 (Koramangala)',
    submittedAt: 'Approved 09 Nov, 11:20 IST',
    documents: [
      { name: 'PAN Card', status: 'Verified' },
      { name: 'Shop & Establishment', status: 'Verified' },
    ],
  },
  {
    id: '4',
    businessName: 'Deccan Wellness Spa',
    locality: 'Madhapur, Hyderabad',
    city: 'Hyderabad',
    plan: 'Standard',
    planDetail: 'Standard (Monthly)',
    status: 'Suspended',
    mrr: '₹0',
    owner: 'Rohan Kulkarni',
    phone: '+91 97012 88901',
    branchesSummary: '1 (Madhapur)',
    submittedAt: 'Suspended 02 Nov, 09:05 IST',
    documents: [
      { name: 'GST Certificate', status: 'Verified' },
      { name: 'Shop & Establishment', status: 'Pending' },
    ],
  },
  {
    id: '5',
    businessName: 'Aura Luxe Spa & Nails',
    locality: 'Indiranagar, Bengaluru',
    city: 'Bengaluru',
    plan: 'Standard',
    planDetail: 'Standard (30d trial · 14d left)',
    status: 'Approved',
    isFreeTrial: true,
    mrr: '₹0 (Trial)',
    owner: 'Kavya Rao',
    phone: '+91 98451 77210',
    branchesSummary: '2 (Indiranagar, Whitefield)',
    submittedAt: 'Trial started 19 Nov, 14:10 IST',
    documents: [
      { name: 'GST Certificate', status: 'Verified' },
      { name: 'Shop & Establishment', status: 'Verified' },
    ],
  },
];
