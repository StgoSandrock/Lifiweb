"use client";

import type { User } from "firebase/auth";
import { AlertTriangle, CheckCircle2, LoaderCircle, LogOut, Plus, Save, ShieldCheck, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { categoriesForCompetition, clubsForCompetition } from "@/config/league";
import { SiteHeader } from "@/components/site-header";
import { useLeagueData } from "@/hooks/use-league-data";
import { deleteCupRound99, deleteMatch, isStaffUser, observeStaffUser, saveMatch, signInStaff, signOutStaff } from "@/lib/firebase/staff";
import type { CategoryId, Competition, Match } from "@/types/domain";

type Notice = { kind: "success" | "error"; message: string } | null;

function emptyMatch(competition: Competition, category: CategoryId, order: number): Match {
  return {
    id: crypto.randomUUID(),
    tournament: "clausura",
    competition,
    category,
    round: 1,
    order,
    home: "",
    away: "",
    homeScore: null,
    awayScore: null,
    homePenalties: null,
    awayPenalties: null,
    status: "scheduled",
    date: null,
    time: null,
    venue: null,
  };
}

export function StaffMatchManager() {
  const { matches, status, error: dataError } = useLeagueData();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [notice, setNotice] = useState<Notice>(null);
  const [competition, setCompetition] = useState<Competition>("league");
  const [category, setCategory] = useState<CategoryId>("pre-peque");
  const [creating, setCreating] = useState<Match | null>(null);
  const [deletingRound99, setDeletingRound99] = useState(false);

  useEffect(() => observeStaffUser(async (candidate) => {
    setUser(candidate && await isStaffUser(candidate) ? candidate : null);
    setChecking(false);
  }), []);

  const categories = categoriesForCompetition(competition);
  const clubs = clubsForCompetition(competition);
  const selectedMatches = useMemo(() => matches
    .filter((match) => match.competition === competition && match.category === category)
    .sort((a, b) => a.round - b.round || a.order - b.order), [matches, competition, category]);

  if (checking) return <main className="route-state"><LoaderCircle className="spin" /><h1>Verificando sesión Staff…</h1></main>;
  if (!user) return <StaffLogin />;

  const cupRound99Count = matches.filter((match) => match.competition === "cup" && match.round === 99).length;
  async function purgeCupRound99() {
    if (!user || deletingRound99 || status !== "live") return;
    if (!window.confirm("¿Eliminar de Firestore todos los partidos de fecha 99 de LIFI Cup, en todas sus categorías? Se conservarán las demás fechas y competiciones.")) return;
    setDeletingRound99(true);
    try {
      const { deleted, remaining } = await deleteCupRound99(user);
      setNotice({ kind: remaining ? "error" : "success", message: remaining ? `${deleted} partidos eliminados. Quedan ${remaining} registros de fecha 99; vuelve a ejecutar la limpieza.` : `${deleted} partidos de fecha 99 eliminados de Firestore. No quedan registros de esa fecha en LIFI Cup.` });
    } catch (error) {
      setNotice({ kind: "error", message: error instanceof Error ? error.message : "No fue posible completar la limpieza. Comprueba la conexión antes de reintentar." });
    } finally { setDeletingRound99(false); }
  }

  return <><SiteHeader /><main className="staff-page">
    <header className="staff-heading">
      <div><p className="eyebrow"><span /> Administración Firestore</p><h1>Partidos y fixture</h1><p>Crea, edita o elimina partidos sin modificar GitHub ni volver a desplegar la web.</p></div>
      <div className="form-actions"><Link className="secondary-button" href="/staff/legacy">Jugadores y fotos</Link><button className="secondary-button" type="button" onClick={() => signOutStaff()}><LogOut /> Cerrar sesión</button></div>
    </header>

    {notice && <div className={`notice ${notice.kind}`} role="status">{notice.kind === "success" ? <CheckCircle2 /> : <AlertTriangle />}<span>{notice.message}</span><button type="button" onClick={() => setNotice(null)} aria-label="Cerrar mensaje"><X /></button></div>}
    {dataError && <div className="notice error"><AlertTriangle /><span>Firestore no está disponible. Los cambios están bloqueados hasta recuperar la conexión.</span></div>}

    <div className="staff-toolbar">
      <div className="field"><label htmlFor="match-admin-competition">Competencia</label><select id="match-admin-competition" value={competition} onChange={(event) => { const next = event.target.value as Competition; setCompetition(next); setCategory(next === "lff" ? "superior" : "pre-peque"); setCreating(null); }}><option value="league">Liga · Clausura</option><option value="cup">LIFI Cup</option><option value="lff">LFF</option></select></div>
      <div className="field"><label htmlFor="match-admin-category">Categoría</label><select id="match-admin-category" value={category} onChange={(event) => { setCategory(event.target.value as CategoryId); setCreating(null); }}>{categories.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.birthYears}</option>)}</select></div>
      <button className="primary-button" type="button" disabled={status !== "live"} onClick={() => setCreating(emptyMatch(competition, category, selectedMatches.length + 1))}><Plus /> Crear partido</button>
      {competition === "cup" && <button className="secondary-button" type="button" disabled={status !== "live" || deletingRound99} onClick={purgeCupRound99}>{deletingRound99 ? <LoaderCircle className="spin" /> : <Trash2 />} Eliminar fecha 99 ({cupRound99Count})</button>}
      <span className={`data-status ${status}`}>{status === "live" ? "Firebase conectado" : "Datos de respaldo"}</span>
    </div>

    {creating && <section className="player-form-panel"><h2>Nuevo partido</h2><MatchForm match={creating} clubs={clubs} user={user} disabled={status !== "live"} isNew notify={setNotice} done={() => setCreating(null)} /></section>}

    <section className="player-list-panel">
      <div className="player-list-heading"><div><h2>Fixture editable</h2><p>{selectedMatches.length} partidos en esta categoría</p></div></div>
      {selectedMatches.length ? <div className="staff-player-list">{selectedMatches.map((match) => <MatchRow key={match.id} match={match} clubs={clubs} user={user} disabled={status !== "live"} notify={setNotice} />)}</div> : <div className="empty-state"><AlertTriangle /><h3>No hay partidos cargados</h3><p>Usa “Crear partido” para cargar el fixture directamente en Firestore.</p></div>}
    </section>
  </main></>;
}

function StaffLogin() {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    const data = new FormData(event.currentTarget);
    try { await signInStaff(String(data.get("email")), String(data.get("password"))); }
    catch { setMessage("No pudimos iniciar sesión. Verifica tus credenciales y el rol Staff."); }
    finally { setSubmitting(false); }
  }
  return <main className="login-page"><Link className="login-brand" href="/">LIFI<span>.</span></Link><form className="login-card" onSubmit={submit}><span className="login-icon"><ShieldCheck /></span><p className="eyebrow"><span /> Área privada</p><h1>Acceso Staff</h1><p>Usa una cuenta autorizada mediante Firebase Authentication.</p><div className="field"><label htmlFor="staff-email">Correo electrónico</label><input id="staff-email" name="email" type="email" autoComplete="username" required /></div><div className="field"><label htmlFor="staff-password">Contraseña</label><input id="staff-password" name="password" type="password" autoComplete="current-password" minLength={8} required /></div>{message && <p className="form-error" role="alert">{message}</p>}<button className="primary-button full" type="submit" disabled={submitting}>{submitting ? <><LoaderCircle className="spin" /> Verificando…</> : <>Ingresar <ShieldCheck /></>}</button></form></main>;
}

function MatchRow({ match, clubs, user, disabled, notify }: { match: Match; clubs: ReturnType<typeof clubsForCompetition>; user: User; disabled: boolean; notify: (notice: Notice) => void }) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  if (editing) return <article><MatchForm match={match} clubs={clubs} user={user} disabled={disabled} notify={notify} done={() => setEditing(false)} /></article>;
  return <article><button className="player-main" type="button" onClick={() => setEditing(true)}><span>{match.round}</span><span><strong>{match.home} vs {match.away}</strong><small>{match.date ?? "Fecha por definir"} · {match.time ?? "Hora por definir"} · {match.venue ?? "Cancha por definir"}</small></span></button><dl><div><dt>Estado</dt><dd>{match.status === "played" ? `${match.homeScore}-${match.awayScore}` : match.status}</dd></div><div><dt>Orden</dt><dd>{match.order}</dd></div></dl><button className="icon-danger" type="button" disabled={disabled || deleting} onClick={async () => { if (!window.confirm(`¿Eliminar ${match.home} vs ${match.away}?`)) return; setDeleting(true); try { await deleteMatch(match.id, user); notify({ kind: "success", message: "Partido eliminado de Firestore." }); } catch (error) { notify({ kind: "error", message: error instanceof Error ? error.message : "No fue posible eliminar el partido." }); } finally { setDeleting(false); } }} aria-label={`Eliminar ${match.home} vs ${match.away}`}><Trash2 /></button></article>;
}

function MatchForm({ match, clubs, user, disabled, notify, done, isNew = false }: { match: Match; clubs: ReturnType<typeof clubsForCompetition>; user: User; disabled: boolean; notify: (notice: Notice) => void; done: () => void; isNew?: boolean }) {
  const [draft, setDraft] = useState(match);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof Match>(key: K, value: Match[K]) => setDraft((current) => ({ ...current, [key]: value }));
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || disabled) return;
    setSaving(true);
    try {
      await saveMatch(draft, user);
      notify({ kind: "success", message: `${draft.home} vs ${draft.away} guardado en Firestore.` });
      done();
    } catch (error) {
      notify({ kind: "error", message: error instanceof Error ? error.message : "No fue posible guardar el partido." });
    } finally { setSaving(false); }
  }
  return <form className="match-editor" onSubmit={submit}><header><strong>{isNew ? "Crear partido" : draft.home || "Local"}</strong><span>vs</span><strong>{draft.away || "Visita"}</strong></header><div className="editor-grid">
    <div className="field"><label>Local</label><select required value={draft.home} onChange={(event) => set("home", event.target.value)}><option value="">Seleccionar</option>{draft.home && !clubs.some((club) => club.name === draft.home) && <option value={draft.home}>{draft.home}</option>}{clubs.map((club) => <option key={club.id} value={club.name}>{club.name}</option>)}</select></div>
    <div className="field"><label>Visita</label><select required value={draft.away} onChange={(event) => set("away", event.target.value)}><option value="">Seleccionar</option>{draft.away && !clubs.some((club) => club.name === draft.away) && <option value={draft.away}>{draft.away}</option>}{clubs.map((club) => <option key={club.id} value={club.name}>{club.name}</option>)}</select></div>
    <div className="field"><label>Jornada</label><input type="number" min="1" max="99" value={draft.round} onChange={(event) => set("round", Number(event.target.value))} /></div>
    <div className="field"><label>Orden</label><input type="number" min="0" value={draft.order} onChange={(event) => set("order", Number(event.target.value))} /></div>
    <div className="field"><label>Fecha</label><input type="date" value={draft.date ?? ""} onInput={(event) => set("date", event.currentTarget.value || null)} onChange={(event) => set("date", event.target.value || null)} /></div>
    <div className="field"><label>Hora</label><input type="time" value={draft.time ?? ""} onInput={(event) => set("time", event.currentTarget.value || null)} onChange={(event) => set("time", event.target.value || null)} /></div>
    <div className="field span-2"><label>Cancha</label><input value={draft.venue ?? ""} placeholder="Por definir" onChange={(event) => set("venue", event.target.value || null)} /></div>
    <div className="field"><label>Estado</label><select value={draft.status} onChange={(event) => { const next = event.target.value as Match["status"]; setDraft((current) => ({ ...current, status: next, homeScore: next === "played" ? current.homeScore ?? 0 : null, awayScore: next === "played" ? current.awayScore ?? 0 : null, homePenalties: next === "played" ? current.homePenalties ?? null : null, awayPenalties: next === "played" ? current.awayPenalties ?? null : null })); }}><option value="scheduled">Programado</option><option value="played">Jugado</option><option value="postponed">Postergado</option><option value="cancelled">Cancelado</option></select></div>
    <div className="score-inputs"><div className="field"><label>Goles local</label><input type="number" min="0" max="99" disabled={draft.status !== "played"} value={draft.homeScore ?? ""} onChange={(event) => set("homeScore", event.target.value === "" ? null : Number(event.target.value))} /></div><div className="field"><label>Goles visita</label><input type="number" min="0" max="99" disabled={draft.status !== "played"} value={draft.awayScore ?? ""} onChange={(event) => set("awayScore", event.target.value === "" ? null : Number(event.target.value))} /></div></div>
    <div className="score-inputs"><div className="field"><label>Penales local</label><input type="number" min="0" max="99" disabled={draft.status !== "played" || draft.homeScore !== draft.awayScore} value={draft.homePenalties ?? ""} onChange={(event) => set("homePenalties", event.target.value === "" ? null : Number(event.target.value))} /></div><div className="field"><label>Penales visita</label><input type="number" min="0" max="99" disabled={draft.status !== "played" || draft.homeScore !== draft.awayScore} value={draft.awayPenalties ?? ""} onChange={(event) => set("awayPenalties", event.target.value === "" ? null : Number(event.target.value))} /></div></div>
  </div><div className="form-actions"><button className="secondary-button" type="button" onClick={done}>Cancelar</button><button className="save-button" type="submit" disabled={disabled || saving}>{saving ? <LoaderCircle className="spin" /> : <Save />} {saving ? "Guardando…" : "Guardar"}</button></div></form>;
}
