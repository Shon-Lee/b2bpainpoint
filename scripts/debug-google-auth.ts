import { Issuer } from "openid-client";

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

async function main() {
  if (!clientId || !clientSecret) {
    throw new Error("GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET missing");
  }

  const issuer = await Issuer.discover("https://accounts.google.com");
  const client = new issuer.Client({
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uris: ["https://b2bpainpoint.com/api/auth/callback/google"],
    response_types: ["code"],
  });

  const url = client.authorizationUrl({
    scope: "openid email profile",
    prompt: "select_account",
  });

  console.log("Authorization URL generated successfully:\n", url);
}

main().catch((error) => {
  console.error("Failed to generate authorization URL:", error);
  process.exit(1);
});
