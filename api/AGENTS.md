### `/api` 코드 작성 시 유의사항

1. url에 `admin/` prefix 를 갖는 요청에 대해서는 `api/admin/api-client.ts` 에 정의된 클라이언트 객체를 활용한다. 
그 외 스토어와 연관된 API 요청에 대해서는 `api/store/api-client.ts` 에 정의된 클라이언트 객체를 활용한다.
2. 백엔드로부터 상태코드 20x  아닌 응답을 받을 경우 에러 로깅을 아래 형식으로 남긴다.
    ```typescript
    const body = await response.text();
    console.error(
    `Unexpected Response: url=${url} status=${response.status} body=${body}`,
    );
    ```
