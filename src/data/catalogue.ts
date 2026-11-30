import catalogue from '../../data/products.json';
import type { Product } from '../types';

// The same persisted catalogue backs the Express API and the client-side
// fallback used on static hosting. Keeping one source avoids different product
// IDs, prices, and stock levels depending on whether the API is available.
export const CATALOGUE_PRODUCTS = catalogue as Product[];
