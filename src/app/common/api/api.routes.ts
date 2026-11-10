export const apiRoutes = {
  DOCS: { BASE: 'docs' },
  SETUP: {
    BASE: 'setup',
    ENABLED: 'enabled',
    VERIFY_EMAIL: 'verify-email',
    CONFIRM_EMAIL: 'confirm-email',
    STATUS: 'status',
    INITIAL_ADMIN: 'initial-admin',
  },
  AUTH: {
    BASE: 'auth',
    REGISTER: 'register',
    LOGIN: 'login',
    REFRESH: 'refresh',
    ME: 'me',
    LOGOUT: 'logout',
    VERIFY_EMAIL: 'verify-email',
    CONFIRM_EMAIL: 'confirm-email',
    FORGOT_PASSWORD: 'forgot-password',
    RESET_PASSWORD: 'reset-password',
    TWO_FA_ENABLE: '2fa/enable',
    TWO_FA_VERIFY: '2fa/verify',
    TWO_FA_DISABLE: '2fa/disable',
  },
  PROFILES: {
    BASE: 'profiles', // get all (admin only, creating is in auth/register), get by email with query
    ID: ':id', // get by id (self & admin only), update, soft delete
    ROLE: ':id/role',
    RESTORE: ':id/restore',
    PURGE: ':id/purge', // hard delete (admin only)
  },
  IMAGES: {
    BASE: 'images', // get all (thumb, gallery, public links), create new, implement filters by query params (tags, favorites, etc.) + pagination
    ID: ':id', // get by id (thumb, gallery, public links), update, delete
    DOWNLOAD: ':id/download', // download by id (source), after purchasing only (duplicate in PURCHASES)
  },
  TAGS: {
    BASE: 'tags', // get all, create new (admin only)
    ID: ':id', // get by id, update, delete (all admin only)
    NAME: 'name/:name', // get by name, update, delete (all admin only)
  },
  FAVORITES: {
    BASE: 'favorites',
    IMAGE: ':imageId', // get the profile list (admin only), add/remove by image id (auth only)
  },
  PURCHASES: {
    BASE: 'purchases',
    ID: ':id',
    DOWNLOAD: ':imageId/download',
    CHECKOUT: 'checkout', //??
  },
  CART: {
    BASE: 'cart',
    IMAGE: ':imageId', // get the profile list (admin only), add/remove by image id (auth only)
  },
} as const;
