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
  message: string;
  submittedAt: number;
}

/** What the server stores: images added by the admin + ids of built-in photos the admin removed. */
export interface GalleryState {
  added: GalleryImage[];
  hidden: string[];
}
