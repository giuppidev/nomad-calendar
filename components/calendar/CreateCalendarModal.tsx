"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button, Modal } from "@/components/ui";
import { validateSlug, isSlugAvailable, createCalendar } from "@/lib/pocketbase";

interface CreateCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SlugStatus = "idle" | "checking" | "available" | "taken" | "invalid";

export function CreateCalendarModal({
  isOpen,
  onClose,
}: CreateCalendarModalProps) {
  const router = useRouter();
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [slugStatus, setSlugStatus] = useState<SlugStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Debounced slug check
  useEffect(() => {
    if (!slug) {
      setSlugStatus("idle");
      setError(null);
      return;
    }

    const validation = validateSlug(slug);
    if (!validation.valid) {
      setSlugStatus("invalid");
      setError(validation.error || null);
      return;
    }

    setSlugStatus("checking");
    setError(null);

    const timeoutId = setTimeout(async () => {
      try {
        const available = await isSlugAvailable(slug);
        setSlugStatus(available ? "available" : "taken");
        if (!available) {
          setError("Questo slug è già in uso");
        }
      } catch (err) {
        setSlugStatus("invalid");
        setError("Errore durante la verifica");
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [slug]);

  const handleSlugChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      // Normalize: lowercase, replace spaces with hyphens
      const value = e.target.value.toLowerCase().replace(/\s+/g, "-");
      setSlug(value);
    },
    []
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (slugStatus !== "available") {
        return;
      }

      setIsCreating(true);
      try {
        await createCalendar(slug, name || undefined);
        router.push(`/c/${slug}`);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Errore durante la creazione"
        );
        setIsCreating(false);
      }
    },
    [slug, name, slugStatus, router]
  );

  const handleClose = useCallback(() => {
    setSlug("");
    setName("");
    setSlugStatus("idle");
    setError(null);
    onClose();
  }, [onClose]);

  const getStatusColor = () => {
    switch (slugStatus) {
      case "available":
        return "#22C55E";
      case "taken":
      case "invalid":
        return "#EF4444";
      case "checking":
        return "#F59E0B";
      default:
        return "transparent";
    }
  };

  const getStatusIcon = () => {
    switch (slugStatus) {
      case "available":
        return "✓";
      case "taken":
      case "invalid":
        return "✗";
      case "checking":
        return "...";
      default:
        return "";
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Crea nuovo calendario">
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "16px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "6px",
              fontWeight: 600,
              fontSize: "14px",
            }}
          >
            Slug (URL) *
          </label>
          <div style={{ position: "relative" }}>
            <input
              type="text"
              value={slug}
              onChange={handleSlugChange}
              placeholder="mio-calendario"
              style={{
                width: "100%",
                padding: "10px 40px 10px 12px",
                border: `2px solid ${slugStatus === "idle" ? "var(--nomad-burgundy)" : getStatusColor()}`,
                borderRadius: "6px",
                fontSize: "14px",
                boxSizing: "border-box",
              }}
              disabled={isCreating}
            />
            {slugStatus !== "idle" && (
              <span
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: getStatusColor(),
                  fontWeight: "bold",
                }}
              >
                {getStatusIcon()}
              </span>
            )}
          </div>
          {slug && (
            <p
              style={{
                fontSize: "12px",
                color: "var(--nomad-text)",
                opacity: 0.7,
                marginTop: "4px",
              }}
            >
              URL: {typeof window !== "undefined" ? window.location.origin : ""}/c/{slug}
            </p>
          )}
          {error && (
            <p style={{ fontSize: "12px", color: "#EF4444", marginTop: "4px" }}>
              {error}
            </p>
          )}
        </div>

        <div style={{ marginBottom: "24px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "6px",
              fontWeight: 600,
              fontSize: "14px",
            }}
          >
            Nome (opzionale)
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Il mio calendario viaggi"
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "2px solid var(--nomad-burgundy)",
              borderRadius: "6px",
              fontSize: "14px",
              boxSizing: "border-box",
            }}
            disabled={isCreating}
          />
        </div>

        <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
          <Button
            variant="secondary"
            onClick={handleClose}
            type="button"
            disabled={isCreating}
          >
            Annulla
          </Button>
          <Button
            variant="primary"
            type="submit"
            disabled={slugStatus !== "available" || isCreating}
          >
            {isCreating ? "Creazione..." : "Crea calendario"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
