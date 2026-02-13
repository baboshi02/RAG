export const getSecretKey = async () => {
  const key = new TextEncoder().encode("Baboshi");
  const hash = await crypto.subtle.digest("SHA-256", key);
  const secret = new Uint8Array(hash);
  return secret;
};
export default getSecretKey;
