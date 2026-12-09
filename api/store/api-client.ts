export const storeApiClient = {
  async request(
    url: string | URL,
    options: RequestInit = {},
  ): Promise<Response> {
    const headers = new Headers(options.headers);
    headers.set('x-medusa-locale', 'kr-KR');
    headers.set(
      'x-publishable-api-key',
      process.env.MEDUSA_PUBLISHABLE_API_KEY || '',
    );

    return fetch(url, { ...options, headers });
  },
};
