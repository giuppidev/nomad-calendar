import PocketBase from "pocketbase";

let pbInstance: PocketBase | null = null;

function getPocketBase(): PocketBase {
  if (pbInstance) {
    return pbInstance;
  }

  const pocketbaseUrl = process.env.NEXT_PUBLIC_POCKETBASE_URL;

  console.log("[PocketBase] Initializing client...", {
    hasUrl: !!pocketbaseUrl,
  });

  if (!pocketbaseUrl) {
    throw new Error(
      "Missing PocketBase environment variable. Please set NEXT_PUBLIC_POCKETBASE_URL in your .env.local file."
    );
  }

  pbInstance = new PocketBase(pocketbaseUrl);

  // Disable auto-cancellation for concurrent requests
  pbInstance.autoCancellation(false);

  console.log("[PocketBase] Client initialized successfully");
  return pbInstance;
}

export const pb = new Proxy({} as PocketBase, {
  get(_, prop) {
    return Reflect.get(getPocketBase(), prop);
  },
});
