import { loginAdmin } from './authentication';

export const adminApiClient = {
  async request(
    url: string | URL,
    options: RequestInit = {},
  ): Promise<Response> {
    const adminToken = await loginAdmin();
    const headers = new Headers(options.headers);
    headers.set('Authorization', `Bearer ${adminToken}`);

    return fetch(url, { ...options, headers });
  },
};
