export enum DbConnectionName {
  READER = 'reader',
  EDITOR = 'editor',
}

export const TABLES = {
  CART_ITEMS: 'cart_items',
  CARTS: 'carts',
  FAVORITES: 'favorites',
  IMAGE_TAGS: 'image_tags',
  IMAGES: 'images',
  PROFILES: 'profiles',
  PURCHASES: 'purchases',
  TAGS: 'tags',
  TOKENS: 'tokens',
} as const;
