import { pb } from "./client";
import type { PbCalendar } from "./types";
import { ClientResponseError } from "pocketbase";

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/;
const RESERVED_SLUGS = ["api", "admin", "app", "www", "new", "create", "c"];

export interface SlugValidation {
  valid: boolean;
  error?: string;
}

export function validateSlug(slug: string): SlugValidation {
  const normalized = slug.toLowerCase().trim();

  if (normalized.length < 3) {
    return { valid: false, error: "Lo slug deve avere almeno 3 caratteri" };
  }

  if (normalized.length > 50) {
    return { valid: false, error: "Lo slug deve avere massimo 50 caratteri" };
  }

  if (!SLUG_REGEX.test(normalized)) {
    return {
      valid: false,
      error:
        "Lo slug può contenere solo lettere minuscole, numeri e trattini",
    };
  }

  if (RESERVED_SLUGS.includes(normalized)) {
    return { valid: false, error: "Questo slug è riservato" };
  }

  return { valid: true };
}

export async function isSlugAvailable(slug: string): Promise<boolean> {
  try {
    await pb
      .collection("calendars")
      .getFirstListItem<PbCalendar>(`slug = "${slug.toLowerCase()}"`);
    return false; // Found a record, slug is taken
  } catch (error) {
    if (error instanceof ClientResponseError && error.status === 404) {
      return true; // No record found, slug is available
    }
    throw error;
  }
}

export async function createCalendar(
  slug: string,
  name?: string
): Promise<PbCalendar> {
  const validation = validateSlug(slug);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const normalizedSlug = slug.toLowerCase().trim();

  const available = await isSlugAvailable(normalizedSlug);
  if (!available) {
    throw new Error("Questo slug è già in uso");
  }

  const record = await pb.collection("calendars").create<PbCalendar>({
    slug: normalizedSlug,
    name: name || null,
  });

  return record;
}

export async function getCalendarBySlug(
  slug: string
): Promise<PbCalendar | null> {
  try {
    const record = await pb
      .collection("calendars")
      .getFirstListItem<PbCalendar>(`slug = "${slug.toLowerCase()}"`);
    return record;
  } catch (error) {
    if (error instanceof ClientResponseError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function updateCalendar(
  id: string,
  updates: { name?: string }
): Promise<PbCalendar> {
  const record = await pb
    .collection("calendars")
    .update<PbCalendar>(id, updates);
  return record;
}
