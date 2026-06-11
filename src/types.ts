/**
 * CampusMart Shared TypeScript Types
 */

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'STUDENT' | 'SELLER' | 'ADMIN';
  verified: boolean;
  college: string;
  department?: string;
  year?: string;
  avatar?: string;
  token?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  condition: 'NEW' | 'LIKE_NEW' | 'EXCELLENT' | 'GOOD' | 'FAIR';
  status: 'AVAILABLE' | 'SOLD';
  images: string[];
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  sellerCollege: string;
  sellerAvatar?: string;
  createdDate: string;
  views: number;
  likes: number;
}

export interface Message {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  productImage: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  senderId: string;
  message: string;
  timestamp: string;
  isAiResponse?: boolean;
}

export interface Review {
  id: string;
  productId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface ProductReport {
  id: string;
  productId: string;
  productName: string;
  reporterName: string;
  reason: string;
  status: 'PENDING' | 'RESOLVED';
  date: string;
}

export interface WishlistItem {
  productId: string;
}

export interface AppState {
  currentView: 'home' | 'product-details' | 'dashboard' | 'admin' | 'portfolio';
  selectedProductId: string | null;
  currentUser: User | null;
  authModalOpen: boolean;
  authModalType: 'login' | 'register' | 'forgot';
  searchTerm: string;
  selectedCategory: string;
  priceRange: [number, number];
  conditionFilter: string;
  sortOrder: 'latest' | 'price-low' | 'price-high' | 'popular';
  isDarkMode: boolean;
}
