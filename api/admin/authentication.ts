export async function loginAdmin(): Promise<string> {
  const email = process.env.MEDUSA_ADMIN_EMAIL;
  const password = process.env.MEDUSA_ADMIN_PASSWORD;

  const url = new URL('/auth/user/emailpass', process.env.MEDUSA_BACKEND_URL);
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(
      `Unexpected Response: url=${url} status=${response.status} body=${body}`,
    );
    throw new Error(`Admin login failed (HTTP ${response.status})`);
  }

  const { token } = await response.json();
  return token;
}
