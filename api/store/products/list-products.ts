import { storeApiClient } from '@api/store/api-client';
import { krRegionId } from '@shared/constants';

interface StoreProduct {
  id: string; // 상품 식별자
  title: string; // 상품명
  description: string | null;
  images: { url: string }[];
  handle: string; // 상품 slug
  thumbnail: string | null; // 썸네일 url
  created_at: string; // 상품등록일자
  categories: Record<string, unknown>[]; // 상품 카테고리 목록
  variants: {
    title: string; // 상품 옵션명 예) S, M, L, XL
    calculated_price: { calculated_amount: number }; // 옵션 별 판매가
    sku: string; // 상품 옵션 식별 코드 ex) basic-shirt-s
  }[];
}

export interface ProductDto {
  id: string;
  title: string;
  description: string | null;
  images: StoreProduct['images'];
  handle: string;
  thumbnail: string | null;
  createdAt: string;
  categories: StoreProduct['categories'];
  variants: { size: string; price: number; sku: string }[];
}

export async function listProducts(): Promise<ProductDto[]> {
  const url = new URL('/store/products', process.env.MEDUSA_BACKEND_URL);
  url.searchParams.set('region_id', krRegionId);
  url.searchParams.set(
    'fields',
    '+description,*images,*categories,*variants.calculated_price',
  );

  const response = await storeApiClient.request(url, { method: 'GET' });
  if (!response.ok) {
    const body = await response.text();
    console.error(
      `GET /store/products failed: url=${url} status=${response.status} body=${body}`,
    );
    throw new Error('GET /store/products failed');
  }

  const { products }: { products: StoreProduct[] } = await response.json();
  return products.map((product) => ({
    id: product.id,
    title: product.title,
    description: product.description,
    images: product.images,
    handle: product.handle,
    thumbnail: product.thumbnail,
    createdAt: product.created_at,
    categories: product.categories,
    variants: product.variants.map((variant) => ({
      size: variant.title,
      price: variant.calculated_price.calculated_amount,
      sku: variant.sku,
    })),
  }));
}
