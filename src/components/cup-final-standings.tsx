const FINAL_STANDINGS = [
  {
    category: "Infantil",
    rows: [
      ["Manquehue", 6, 10, 14],
      ["Barnechea", 6, 2, 11],
      ["USS", 6, -5, 6],
      ["D. Rojos", 6, -7, 2],
    ],
  },
  {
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

export function CupFinalStandings() {
  return (
    <section className="content-section" id="tablas-finales-2026" aria-labelledby="cup-final-standings-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow"><span /> LIFI Cup · Clausura 2026</p>
          <h2 id="cup-final-standings-title">Tablas finales oficiales</h2>
        </div>
      </div>
      <div className="cup-final-grid">
        {FINAL_STANDINGS.map(({ category, rows }) => (
          <article className="cup-final-card" key={category}>
            <h3>{category}</h3>
            <div className="cup-final-table-wrap">
              <table className="cup-final-table">
                <thead><tr><th>Pos.</th><th>Equipo</th><th>PJ</th><th>DG</th><th>Pts</th></tr></thead>
                <tbody>
                  {rows.map(([team, played, difference, points], index) => (
                    <tr key={team}>
                      <td>{index + 1}</td><th scope="row">{team}</th><td>{played}</td><td>{difference}</td><td><strong>{points}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </div>
      <style jsx>{`
        .cup-final-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; }
        .cup-final-card { min-width:0; overflow:hidden; border:1px solid var(--line, #e3e5e9); border-radius:16px; background:var(--surface, #fff); }
        .cup-final-card h3 { margin:0; padding:18px 20px; border-bottom:1px solid var(--line, #e3e5e9); font-size:1.15rem; }
        .cup-final-table-wrap { overflow-x:auto; }
        .cup-final-table { width:100%; border-collapse:collapse; font-size:.92rem; white-space:nowrap; }
        .cup-final-table th,.cup-final-table td { padding:12px 10px; border-bottom:1px solid var(--line, #e3e5e9); text-align:right; }
        .cup-final-table thead th { color:var(--muted, #687080); font-size:.78rem; font-weight:700; }
        .cup-final-table th:first-child,.cup-final-table td:first-child { padding-left:16px; text-align:left; }
        .cup-final-table th:nth-child(2) { text-align:left; }
        .cup-final-table tbody tr:last-child th,.cup-final-table tbody tr:last-child td { border-bottom:0; }
        .cup-final-table tbody th { font-weight:600; }
        .cup-final-table strong { font-weight:800; }
        @media(max-width:700px) { .cup-final-grid { grid-template-columns:1fr; } }
      `}</style>
    </section>
  );
}
