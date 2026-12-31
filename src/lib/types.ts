export type Role = "buyer" | "seller" | "admin";

export interface Meta {
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
}
export interface Paged<T> {
  items: T[];
  meta: Meta;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  active: boolean;
  productCount?: number;
}

export type ProductStatus = "pending" | "approved" | "rejected" | "archived";

export interface ProductCardData {
  _id: string;
  name: string;
  slug: string;
  shortDescription: string;
  thumbnail: string;
  price: number;
  discountPrice: number | null;
  effectivePrice: number;
  fileType: string;
  fileSize: number;
  tags: string[];
  sellerId: string;
  sellerName: string;
  status: ProductStatus;
  rejectionReason: string | null;
  totalSales: number;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
  submittedAt: string;
  category?: { _id: string; name: string; slug: string };
}

export interface ProductDetail extends ProductCardData {
  categoryId: string;
  description: string;
  previews: string[];
  version: string;
  releaseNote: string;
  fileUpdatedAt: string;
  fileName: string;
  seller?: { _id: string; name: string; image?: string; storeName?: string; bio?: string };
}

export interface Creator {
  _id: string;
  name: string;
  image?: string | null;
  bio: string;
  website?: string;
  createdAt: string;
  productCount: number;
  totalSales: number;
  ratingAvg: number;
  ratingCount: number;
}

export interface Review {
  _id: string;
  productId: string;
  buyerId: string;
  rating: number;
  comment: string;
  status: "visible" | "removed";
  moderationReason: string | null;
  createdAt: string;
  updatedAt: string;
  reviewer?: { _id: string; name: string; image?: string | null };
  product?: { _id: string; name: string; slug: string; thumbnail: string; status: string };
}

export interface OrderItem {
  productId: string;
  name: string;
  slug: string;
  thumbnail: string;
  sellerName: string;
  regularPrice: number;
  price: number;
  quantity: number;
}

export interface PaymentInfo {
  gateway: string;
  status: "unpaid" | "paid" | "failed" | "cancelled";
  transactionId: string | null;
  amount: number;
  currency: string;
  validatedAt: string | null;
  validation: {
    source: string;
    sessionStatus: string | null;
    paymentStatus: string;
    amountMatched: boolean;
    livemode: boolean;
  } | null;
}

export interface Order {
  _id: string;
  orderNo: string;
  buyerName: string;
  buyerEmail: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: "pending" | "completed" | "failed" | "cancelled";
  payment: PaymentInfo;
  createdAt: string;
  paidAt: string | null;
}

export interface Download {
  orderNo: string;
  paidAt: string;
  productId: string;
  name: string;
  slug: string;
  thumbnail: string;
  sellerName: string;
  downloadCount: number;
  lastDownloadedAt: string | null;
  fileType: string;
  fileSize: number;
  version: string;
  releaseNote: string;
  isPublic: boolean;
  hasUpdate: boolean;
}

export interface Profile {
  _id: string;
  name: string;
  email: string;
  image: string;
  role: Role;
  status: "active" | "blocked";
  phone: string;
  bio: string;
  storeName: string;
  website: string;
  createdAt: string;
}

export interface SellerApplication {
  _id: string;
  storeName: string;
  storeDescription: string;
  phone: string;
  portfolioUrl: string;
  productTypes: string[];
  status: "pending" | "approved" | "rejected";
  reviewNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
  user?: { _id: string; name: string; email: string; image?: string; role: Role };
}
