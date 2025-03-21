export interface PromoCode {
  id: number;
  description: string;
  discount: number;
  expiryDate: Date;
  code: string;
  status: string;
  usageLimit: string;
  cancelledDate: string;
  createdDate: string;
  activatedDate: string;
  agency: string;
  usageCount: string;
}
