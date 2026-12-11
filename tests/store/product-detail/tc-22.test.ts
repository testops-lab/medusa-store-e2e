import { expect } from '@playwright/test';
import { test } from '@fixtures/list-products';
import { Size } from '@shared/enums';

test('[TC-22] 공개 상품의 상세 정보와 등록된 옵션이 표시되는지 확인한다.', async ({
  page,
  products,
}) => {
  // Given: 베이직 클래식 린넨 셔츠가 공개 상태이며 설명과 이미지가 어드민에 등록되어 있다. 사이즈 S 재고가 있다.
  const title = '베이직 클래식 린넨 셔츠';
  const product = products.find((item) => item.title === title);
  if (!product?.description?.trim() || !product.images.length) {
    throw new Error(`공개 상품 ‘${title}’의 설명과 등록 이미지가 필요합니다.`);
  }
  expect(product.variants.map(({ size }) => size)).toContain(Size.S);

  // When: 방문자로 상품 상세 페이지에 접속해 상품 정보와 사이즈 옵션을 확인한다.
  const storefront = (process.env.STOREFRONT_PATH || '/').replace(/\/$/, '');
  await page.goto(`${storefront}/products/${product.handle}`);
  const detail = page.getByTestId('product-container');

  // Then: 상품명, 설명, 이미지가 어드민에서 등록한 정보와 일치한다.
  await expect(
    detail.getByRole('heading', { name: product.title, exact: true }),
  ).toBeVisible();
  const description = detail.getByTestId('product-description');
  await expect(description).toBeVisible();
  await expect(description).toHaveText(product.description!);
  const images = detail.getByRole('img', { name: /^Product image \d+$/ });
  await expect(images).toHaveCount(product.images.length);
  for (const [index, { url }] of product.images.entries()) {
    await test.step(`등록 이미지 확인: ${url}`, async () => {
      const image = images.nth(index);
      await expect(image).toBeVisible();
      await expect(image).toHaveAttribute('src', url);
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    });
  }

  // Then: 선택 가능한 옵션에 S가 있다.
  const sizeOption = detail
    .getByTestId('product-options')
    .getByRole('button', { name: Size.S, exact: true });
  await expect(sizeOption).toBeEnabled();

  // When: 사이즈 옵션 S를 선택한다.
  await sizeOption.click();

  // Then: S가 선택된 상태로 표시되며 ‘장바구니 담기’ 버튼이 활성화된다.
  await expect(sizeOption).toContainClass('border-ui-border-interactive');
  await expect(detail.getByTestId('add-product-button')).toHaveAccessibleName(
    '장바구니 담기',
  );
  await expect(detail.getByTestId('add-product-button')).toBeEnabled();
});
