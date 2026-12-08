export interface GalleryImage {
  id: string;
  src: string;
  thumb: string;
  w: number;
  h: number;
  tags: string[];
  addedAt?: number;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  occasion?: string;
  message: string;
  submittedAt: number;
}

/** What the server stores: images added by the admin, ids of built-in photos the admin removed,
 *  and category overrides for built-in photos (id -> tags). */
export interface GalleryState {
  added: GalleryImage[];
  hidden: string[];
  tags: Record<string, string[]>;
}
