export async function getSession() {
  try {
    const res = await fetch('/api/session');
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}
