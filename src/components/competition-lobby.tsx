"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { useSyncExternalStore } from "react";
import { LFF_LOGO_DATA_URL } from "@/config/lff-logo";

type LastCompetition = "league" | "cup" | "lff" | null;

const cards = [
  {
    id: "league" as const,
    href: "/liga",
    title: "LIFI Liga",
    kicker: "Clausura 2026",
    description: "Posiciones, nueve fechas, fixture oficial, clubes y planteles.",
    className: "league-card",
    logo: "/lifi-logo.jpeg",
    logoAlt: "Logo de LIFI Liga",
  },
  {
    id: "cup" as const,
    href: "/lifi-cup",
    title: "LIFI Cup",
    kicker: "Competencia LIFI",
    description: "Consulta el fixture, resultados y la información vigente disponible.",
    className: "cup-card",
    logo: "/lifi-cup-logo.jpeg",
    logoAlt: "Logo de LIFI Cup",
  },
  {
    id: "lff" as const,
    href: "/lff",
    title: "LFF",
    kicker: "Liga Femenina",
    description: "Fixture, posiciones, historia, equipos y galerías de la categoría Superior.",
    className: "lff-card",
    logo: LFF_LOGO_DATA_URL,
    logoAlt: "Logo de LFF",
  },
];

export function CompetitionLobby() {
  const lastCompetition = useSyncExternalStore<LastCompetition>(
    (onChange) => { window.addEventListener("storage", onChange); return () => window.removeEventListener("storage", onChange); },
    () => {
    const stored = window.localStorage.getItem("lifi:last-competition");
      return stored === "league" || stored === "cup" || stored === "lff" ? stored : null;
    },
    () => null,
  );

  return (
    <main className="competition-lobby">
      <div className="lobby-grid" aria-hidden="true" />
      <header className="lobby-topbar">
        <span className="season-pill"><Sparkles /> Temporada 2026</span>
        <Link className="lobby-staff" href="/staff"><ShieldCheck /> Acceso Staff</Link>
      </header>

      <section className="lobby-content" aria-labelledby="lobby-title">
        <div className="lobby-brand">
          <Image className="lifi-logo-round" src="/lifi-logo.jpeg" alt="Escudo de LIFI" width={116} height={116} priority />
          <div>
            <h1 id="lobby-title">LIFI</h1>
            <p>Liga de Fútbol Infantil</p>
          </div>
        </div>

        <div className="competition-cards" aria-label="Selecciona una competencia">
          {cards.map((card) => (
            <Link
              key={card.id}
              href={card.href}
              className={`competition-card ${card.className}`}
              onClick={() => window.localStorage.setItem("lifi:last-competition", card.id)}
            >
              <span className="competition-card-icon"><Image className={card.id === "lff" ? "" : "lifi-logo-round"} src={card.logo} alt={card.logoAlt} width={48} height={48} /></span>
              <span className="competition-card-copy">
                <span className="competition-kicker">{card.kicker}</span>
                <strong>{card.title}</strong>
                <small>{card.description}</small>
              </span>
              <span className="competition-arrow" aria-hidden="true"><ArrowRight /></span>
              {lastCompetition === card.id && <span className="last-visit">Última visita</span>}
            </Link>
          ))}
        </div>
        <p className="lobby-hint">Elige una competencia para ver su información oficial.</p>
        <section id="podios-2026" aria-labelledby="lobby-podios-title" style={{ margin: "48px auto 0", maxWidth: 800, textAlign: "center" }}>
          <p className="competition-kicker" style={{ color: "#f7c600", margin: "0 0 8px" }}>LIFI Liga · Temporada 2026</p>
          <h2 id="lobby-podios-title" style={{ fontSize: "clamp(1.35rem, 3vw, 2rem)", margin: "0 0 20px" }}>Podios Apertura y Clausura 2026</h2>
          <figure style={{ margin: 0 }}>
            <a href="/news/lifi-liga-podios-2026.jpeg" target="_blank" rel="noopener noreferrer" aria-label="Abrir imagen de los podios 2026 en tamaño completo">
              <Image
                src="/news/lifi-liga-podios-2026.jpeg"
                alt="Podios LIFI Liga 2026: Apertura y Clausura, categorías Pre Peque, Peque, Mini, Infantil e Intermedia."
                width={938}
                height={1071}
                sizes="(max-width: 840px) 100vw, 800px"
                style={{ display: "block", width: "100%", height: "auto", borderRadius: 12 }}
                unoptimized
              />
            </a>
          </figure>
          <Link href="/liga#podios-2026" style={{ display: "inline-block", marginTop: 18, color: "#fff", textDecoration: "underline" }}>Ver en LIFI Liga</Link>
        </section>
      </section>
    </main>
  );
}
