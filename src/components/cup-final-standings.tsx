import { ClubMark } from "@/components/club-mark";
import type { CategoryId } from "@/types/domain";

const FINAL_STANDINGS = [
  {
    categoryId: "infantil",
    category: "Infantil",
    rows: [
      ["Manquehue", 6, 10, 14],
      ["Barnechea", 6, 2, 11],
      ["USS", 6, -5, 6],
      ["D. Rojos", 6, -7, 2],
    ],
  },
  {
    categoryId: "pre-peque",
    category: "Pre-Peque",
    rows: [
      ["Alumni", 8, 26, 21],
      ["Manquehue", 8, 15, 19],
      ["E. Israelita", 8, 14, 16],
      ["D. Rojos", 8, 13, 14],
      ["F. Albo", 8, 0, 13],
      ["C. Club", 8, -8, 6],
      ["Barnechea", 8, -8, 6],
      ["C. Palestino", 8, -28, 5],
      ["USS", 8, -24, 3],
    ],
  },
  {
    categoryId: "mini",
    category: "Mini",
    rows: [
      ["Manquehue", 8, 25, 22],
      ["Alumni", 8, 22, 19],
      ["Barnechea", 8, 6, 13],
      ["Alumni 2", 8, 2, 12],
      ["USS", 8, 0, 11],
      ["Ultimate", 8, -9, 8],
      ["D. Rojos", 8, -11, 7],
      ["C. Palestino", 8, -11, 7],
      ["C. Club", 8, -24, 3],
    ],
  },
  {
    categoryId: "peque",
    category: "Peque",
    rows: [
      ["S. Italiano", 9, 38, 22],
      ["Alumni", 9, 22, 19],
      ["Manquehue", 9, 17, 19],
      ["E. Israelita", 9, 14, 16],
      ["C. Club", 9, 2, 15],
      ["E. Español", 9, 4, 12],
      ["Barnechea", 9, -14, 9],
      ["D. Rojos", 9, -21, 7],
      ["C. Palestino", 9, -25, 5],
      ["USS", 9, -37, 3],
    ],
  },
] as const;

export function CupFinalStandings({ category }: { category: CategoryId }) {
  const finalStanding = FINAL_STANDINGS.find((item) => item.categoryId === category);

  if (!finalStanding) return null;

  return (
    <section className="content-section cup-final-section" id="tablas-finales-2026" aria-labelledby="cup-final-standings-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow"><span /> LIFI Cup · Clausura 2026</p>
          <h2 id="cup-final-standings-title">Tabla final oficial · {finalStanding.category}</h2>
        </div>
      </div>
      <div className="cup-final-list">
        <article className="cup-final-category" key={finalStanding.categoryId}>
          <div className="cup-final-category-heading">
            <h3>{finalStanding.category}</h3>
            <span>Tabla general</span>
          </div>
          <div className="standings-wrap">
            <table className="standings-table cup-final-table">
              <caption className="sr-only">Tabla final LIFI Cup {finalStanding.category} Clausura 2026</caption>
              <thead>
                <tr><th>Pos.</th><th>Club</th><th>PJ</th><th>DG</th><th>PTS</th></tr>
              </thead>
              <tbody>
                {finalStanding.rows.map(([team, played, difference, points], index) => (
                  <tr key={team}>
                    <td data-label="Pos.">{index + 1}</td>
                    <th scope="row">
                      <span className="club-cell">
                        <span className="mark-shell"><ClubMark name={team} size={42} /></span>
                        <span>{team}</span>
                      </span>
                    </th>
                    <td data-label="PJ">{played}</td>
                    <td data-label="DG">{difference}</td>
                    <td data-label="PTS" className="points">{points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>
      <style jsx>{`
        .cup-final-section { padding-top: 54px; }
        .cup-final-list { display:grid; grid-template-columns:1fr; gap:28px; }
        .cup-final-category-heading { display:flex; align-items:baseline; justify-content:space-between; gap:16px; margin:0 0 12px; }
        .cup-final-category-heading h3 { margin:0; color:var(--navy-900); font-size:clamp(20px,2.2vw,27px); font-weight:900; letter-spacing:-.035em; text-transform:uppercase; }
        .cup-final-category-heading span { color:var(--muted); font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:.08em; }
        .cup-final-table th,.cup-final-table td { padding:15px 12px; }
        .cup-final-table tbody th { min-width:190px; }
        .cup-final-table .club-cell { cursor:default; }
        @media(max-width:700px) {
          .cup-final-category-heading { align-items:center; }
          .cup-final-table th,.cup-final-table td { padding:12px 8px; }
          .cup-final-table tbody th { min-width:150px; }
          .cup-final-table .mark-shell { width:38px; height:38px; border-radius:10px; padding:4px; }
          .cup-final-table .mark-shell :global(img) { width:30px !important; height:30px !important; }
          .cup-final-table .club-cell { gap:8px; font-size:11px; }
        }
      `}</style>
    </section>
  );
}
