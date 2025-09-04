export interface BlogPostContentBlock {
  type: string;
  children: {
    text: string;
    type: string;
  }[];
}

export interface BlogPost {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  summary?: string | null;
  content: BlogPostContentBlock[];
  author: string;
  publication_date: string;
  post_status: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}