/**
 * Script per creare le collezioni PocketBase
 *
 * Uso:
 * 1. Avvia PocketBase: ./pocketbase serve
 * 2. Crea un admin account dall'UI: http://127.0.0.1:8090/_/
 * 3. Esegui: npx tsx scripts/setup-pocketbase.ts
 */

import PocketBase from "pocketbase";

const POCKETBASE_URL = process.env.NEXT_PUBLIC_POCKETBASE_URL || "http://127.0.0.1:8090";

async function setup() {
  const pb = new PocketBase(POCKETBASE_URL);

  // Chiedi credenziali admin
  const email = process.env.PB_ADMIN_EMAIL;
  const password = process.env.PB_ADMIN_PASSWORD;

  if (!email || !password) {
    console.error("❌ Imposta le variabili d'ambiente:");
    console.error("   PB_ADMIN_EMAIL=admin@example.com");
    console.error("   PB_ADMIN_PASSWORD=tuapassword");
    console.error("");
    console.error("Esempio:");
    console.error("   PB_ADMIN_EMAIL=admin@example.com PB_ADMIN_PASSWORD=password123 npx tsx scripts/setup-pocketbase.ts");
    process.exit(1);
  }

  console.log(`🔗 Connessione a PocketBase: ${POCKETBASE_URL}`);

  try {
    // Autenticazione admin (PocketBase v0.23+)
    await pb.collection("_superusers").authWithPassword(email, password);
    console.log("✅ Autenticato come admin");
  } catch (error: unknown) {
    console.error("❌ Errore autenticazione:", error);
    console.error("\n⚠️  Assicurati di aver creato un account admin su PocketBase:");
    console.error(`   ${POCKETBASE_URL}/_/`);
    process.exit(1);
  }

  // 1. Crea collezione "calendars"
  console.log("\n📁 Creazione collezione 'calendars'...");
  try {
    await pb.collections.create({
      name: "calendars",
      type: "base",
      fields: [
        {
          name: "slug",
          type: "text",
          required: true,
          min: 3,
          max: 50,
          pattern: "^[a-z0-9][a-z0-9-]*[a-z0-9]$",
        },
        {
          name: "name",
          type: "text",
          required: false,
          max: 255,
        },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_calendars_slug ON calendars (slug)"],
      listRule: "",
      viewRule: "",
      createRule: "",
      updateRule: "",
      deleteRule: "",
    });
    console.log("   ✅ Collezione 'calendars' creata");
  } catch (error: unknown) {
    if (error instanceof Error && error.message.includes("already exists")) {
      console.log("   ⚠️  Collezione 'calendars' già esistente, skip");
    } else {
      throw error;
    }
  }

  // Ottieni l'ID della collezione calendars per le relazioni
  const calendarsCollection = await pb.collections.getOne("calendars");
  const calendarsId = calendarsCollection.id;

  // 2. Crea collezione "trips"
  console.log("\n📁 Creazione collezione 'trips'...");
  try {
    await pb.collections.create({
      name: "trips",
      type: "base",
      fields: [
        {
          name: "calendar",
          type: "relation",
          required: true,
          collectionId: calendarsId,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: "name",
          type: "text",
          required: true,
          max: 255,
        },
        {
          name: "destination",
          type: "text",
          required: true,
          max: 255,
        },
        {
          name: "start_date",
          type: "date",
          required: true,
        },
        {
          name: "end_date",
          type: "date",
          required: true,
        },
        {
          name: "color",
          type: "text",
          required: false,
          max: 20,
          pattern: "^#[0-9A-Fa-f]{6}$",
        },
      ],
      listRule: "",
      viewRule: "",
      createRule: "",
      updateRule: "",
      deleteRule: "",
    });
    console.log("   ✅ Collezione 'trips' creata");
  } catch (error: unknown) {
    if (error instanceof Error && error.message.includes("already exists")) {
      console.log("   ⚠️  Collezione 'trips' già esistente, skip");
    } else {
      throw error;
    }
  }

  // 3. Crea collezione "flagged_days"
  console.log("\n📁 Creazione collezione 'flagged_days'...");
  try {
    await pb.collections.create({
      name: "flagged_days",
      type: "base",
      fields: [
        {
          name: "calendar",
          type: "relation",
          required: true,
          collectionId: calendarsId,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: "date",
          type: "date",
          required: true,
        },
        {
          name: "description",
          type: "text",
          required: false,
          max: 500,
        },
      ],
      indexes: [
        "CREATE UNIQUE INDEX idx_flagged_days_calendar_date ON flagged_days (calendar, date)",
      ],
      listRule: "",
      viewRule: "",
      createRule: "",
      updateRule: "",
      deleteRule: "",
    });
    console.log("   ✅ Collezione 'flagged_days' creata");
  } catch (error: unknown) {
    if (error instanceof Error && error.message.includes("already exists")) {
      console.log("   ⚠️  Collezione 'flagged_days' già esistente, skip");
    } else {
      throw error;
    }
  }

  console.log("\n🎉 Setup completato!");
  console.log("\nCollezioni create:");
  console.log("   • calendars (slug, name)");
  console.log("   • trips (calendar, name, destination, start_date, end_date, color)");
  console.log("   • flagged_days (calendar, date, description)");
  console.log("\nTutte le collezioni hanno accesso pubblico (senza autenticazione).");
}

setup().catch((error) => {
  console.error("❌ Errore durante il setup:", error);
  process.exit(1);
});
