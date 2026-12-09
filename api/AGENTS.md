### `/api` 코드 작성 시 유의사항

1. `/api/api-clients` 에 정의된 공통 클라이언트를 활용한다.
2. 백엔드로부터 상태코드 20x  아닌 응답을 받을 경우 에러 로깅을 아래 형식으로 남긴다.
    ```typescript
    const body = await response.text();
    console.error(
    `Unexpected Response: url=${url} status=${response.status} body=${body}`,
    );
    ```
