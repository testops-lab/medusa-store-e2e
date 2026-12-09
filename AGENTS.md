### 디렉터리 역할

| 디렉터리 | 역할 |
|---|---|
| `/api` | 테스트에 필요한 데이터를 백엔드에 요청 |
| `/services` | 비즈니스 로직이 기대하는 대로 동작하는지 검증하기 위한 테스트 데이터 가공 |
| `/fixtures` | Playwright 테스트에 필요한 픽스처를 정의하고 테스트 간 데이터 재사용 지원 |
| `/shared` | 여러 영역에서 공통으로 사용하는 리소스 정의 |
| `/tests` | Playwright 테스트 정의 |


### 코드 작성 시 공통 유의사항

1. 매직 넘버를 작성하지 않는다. <br>
  예)
   ```typescript
   const sortCases = [
     {
       label: '신상품순',
       products: [
         '린넨 트레이닝 팬츠',
         '베이직 클래식 프리미엄 린넨 셔츠',
         '베이직 클래식 린넨 셔츠',
       ],
       prices: ['₩37,000', '₩36,000', '₩42,000'],
     },
     {
       label: '낮은가격순',
       products: [
         '베이직 클래식 프리미엄 린넨 셔츠',
         '린넨 트레이닝 팬츠',
         '베이직 클래식 린넨 셔츠',
       ],
       prices: ['₩36,000', '₩37,000', '₩42,000'],
     }
   ]
   const productCards = page.getByTestId('product-wrapper');

   for (const [index, { label, products, prices }] of sortCases.entries()) {
     const caseName = `${index + 1}/${sortCases.length} ${label}`;
     await test.step(caseName, async () => {
       await expect(productCards).toHaveCount(3);                 // 매직 넘버 사용하여 갯수 검증 (X)
       await expect(productCards).toHaveCount(products.length);  // 매직 넘버 사용하지 않고 갯수 검증 (O)
     });
   }
   ```
2. 변수/상수 정의와 변수/상수 사용처는 최대한 가까이 위치시킨다.
    ```typescript
    const sizeButton = page.getByRole('button', {
        name: `${size} (${filteredProducts.length})`,
        exact: true,
    });
    ... /// Lines Of Code 20
    sizeButton.click(); // 상수 정의와 사용처가 멀리 떨어져 있음 (X)
    ```
    ```typescript
    const sizeButton = page.getByRole('button', {
        name: `${size} (${filteredProducts.length})`,
        exact: true,
    });
    sizeButton.click(); // 상수 사용처 바로 위에 상수가 정의되어 있음 (O)
    ```

3. 3회 이상 반복되는 코드를 발견하면 코드 재사용성을 높이기 위해 함수로 리팩터링한다. 이 때 바로 파일에 바로 반영하지 않고 리팩터링에 의해 변경되는 파일들의 Diff 를 구분하여 보여주고 리팩터링을 진행할 지 되묻는다. 

4. 사용자가 리팩터링을 요청할 때에도 마찬가지로 파일에 바로 반영하지 않고 리팩터링에 의해 변경되는 파일들의 Diff 를 구분하여 보여주고 리팩터링을 진행할 지 되묻는다.

5. 클래스/함수/객체를 신규로 구현하기 전에 동일한 기능을 하는 클래스/함수/객체가 이미 구현되어 있는지 탐색하고, 이미 구현되어있는 클래스/함수/객체를 재사용하기 전에는 사용자에게 사전 승인을 받는다.


## 코드 리뷰 규칙

- PR 리뷰 요약과 각 코드 줄에 남기는 리뷰 댓글은 한국어로 작성한다.
- 코드 식별자, 파일 경로, 오류 메시지를 인용할 때는 원문을 유지한다.