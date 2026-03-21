export type ListingStatus = 'draft' | 'pending' | 'published' | 'rejected';
export type LeadStatus = 'new' | 'in_progress' | 'contacted' | 'meeting_set' | 'closed' | 'not_relevant';
export type EntityType = 'project' | 'property' | 'plan';
export type MediaType = 'image' | 'video';

export interface ProjectListing {
  id?: string;
  userId: string;
  companyName?: string;
  country: string;
  city: string;
  projectName: string;
  address: string;
  description?: string;
  shortDescription?: string;
  buildingCount?: number;
  buildingsCount?: number;
  buildingHeight?: number;
  floorCount?: number;
  totalUnits?: number;
  apartmentsCount?: number;
  occupancyDate?: string;
  projectStage: 'launch' | 'permit_received' | 'under_construction' | 'occupancy_within_year' | 'last_apartments' | 'special_offers';
  specFileUrl?: string;
  videoUrl?: string;
  mediaUrls?: string[];
  contactPhone?: string;
  website?: string;
  apartmentTypes?: ApartmentType[];
  status: ListingStatus;
  createdAt: any;
  updatedAt: any;
}

export interface ApartmentType {
  id?: string;
  projectId: string;
  typeName?: string;
  apartmentTypeName: string;
  unitsCount?: number;
  area?: number;
  rooms?: number;
  balconyArea?: number;
  storage?: boolean;
  parking?: number;
  price?: number;
  startingPrice?: number;
  notes?: string;
  isActive: boolean;
}

export interface ApartmentPlan {
  id?: string;
  apartmentTypeId: string;
  planName: string;
  fileUrl: string;
  description?: string;
  isPrimary: boolean;
  sortOrder?: number;
}

export interface PropertyListing {
  id?: string;
  userId: string;
  country: string;
  city: string;
  address?: string;
  rooms: number;
  area?: number;
  builtArea: number;
  balconySize?: number;
  hasMamad?: boolean;
  hasParking?: boolean;
  hasBalcony?: boolean;
  hasStorage?: boolean;
  isRenovated?: boolean;
  floor: number;
  totalFloors: number;
  yearBuilt?: number;
  hasElevator?: boolean;
  hasAC?: boolean;
  description?: string;
  price: number;
  phone: string;
  contactPhone?: string;
  mediaUrls?: string[];
  status: ListingStatus;
  createdAt: any;
  updatedAt: any;
}

export interface MediaFile {
  id?: string;
  entityType: EntityType;
  entityId: string;
  mediaType: MediaType;
  url: string;
  isPrimary: boolean;
  sortOrder?: number;
}

export interface Lead {
  id?: string;
  ownerUserId: string;
  companyName?: string;
  sourceType: 'project' | 'property';
  sourceId: string;
  sourceTitle: string;
  fullName: string;
  email?: string;
  phone: string;
  subject?: string;
  message?: string;
  status: LeadStatus;
  createdAt: any;
  updatedAt: any;
}

export interface Notification {
  id?: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: any;
}

export interface Product {
  id?: string;
  userId: string;
  name: string;
  description?: string;
  price: number;
  category?: string;
  manufacturer?: string;
  importer?: string;
  images: string[];
  status: 'pending' | 'active' | 'rejected';
  createdAt: any;
  updatedAt?: any;
}

export interface Order {
  id?: string;
  buyerId: string;
  sellerId: string;
  productId: string;
  amount: number;
  status: 'created' | 'paid' | 'pending_delivery' | 'delivered' | 'confirmed' | 'escrow_release_pending' | 'completed' | 'dispute';
  paymentStatus: 'held_in_escrow' | 'pending_approval' | 'approved_for_release' | 'released' | 'refunded';
  customerConfirmed?: boolean;
  shippingConfirmed?: boolean;
  sellerConfirmed?: boolean;
  escrowReleaseDate?: any;
  createdAt: any;
  updatedAt?: any;
}

export interface SocialPublication {
  id?: string;
  productId: string;
  platform: 'Facebook' | 'Instagram' | 'LinkedIn' | 'TikTok' | 'Telegram' | 'GoogleBusiness';
  status: 'pending' | 'published' | 'failed';
  scheduledAt: any;
  publishedAt?: any;
  error?: string;
}
