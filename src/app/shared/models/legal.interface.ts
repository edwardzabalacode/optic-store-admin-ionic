export interface LegalContent {
  id: number;
  documentId: string;
  title: string;
  last_updated: string;
  content: {
    type: string;
    children: {
      text: string;
      type: string;
    }[];
  }[];
  slug: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

export interface CookiePolicy extends LegalContent {}
export interface PrivacyNotice extends LegalContent {}
export interface TermsCondition extends LegalContent {} 