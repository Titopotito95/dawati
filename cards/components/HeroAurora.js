/**
 * The top of the website when the owner has no ads: a calm, moving scene (no cards in it) —
 * slow lights in gold, purple and blue, glass ribbons flowing across, small sparkles —
 * behind the title, with the search bar on top. Pure CSS/SVG, so it is sharp on any screen and
 * costs no download; it stands still for visitors who ask for less motion.
 */
export default function HeroAurora({ children, available, text = null }) {
  const tx = text || { store: "متجر الكروت", tag: `🇱🇾 ليبيا · ${available} كرت متوفر الآن`, title: "كل كروت الشحن والألعاب", title2: "في مكان واحد", sub: "ليبيانا، المدار، LTT، beIN، ببجي، بلايستيشن، جوجل بلاي وأكثر — والكود يصلك بسرعة." };
  const sparkles = [
    [8, 22, 0], [18, 70, 1.2], [27, 38, 2.4], [36, 82, .6], [44, 18, 3.1], [53, 60, 1.8], [61, 30, 4],
    [70, 76, 2.2], [78, 44, .3], [86, 16, 3.6], [92, 64, 1.4], [14, 50, 2.9], [66, 12, 5], [48, 88, 4.4],
  ];
  return (
    <section className="aurora" aria-label={tx.store}>
      <div className="aurora-bg" aria-hidden="true">
        <span className="aurora-blob aurora-gold" />
        <span className="aurora-blob aurora-violet" />
        <span className="aurora-blob aurora-blue" />
        <svg className="aurora-ribbons" viewBox="0 0 1200 500" preserveAspectRatio="none">
          <defs>
            <linearGradient id="rib1" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#f5b301" stopOpacity="0" />
              <stop offset=".35" stopColor="#ffd86b" stopOpacity=".85" />
              <stop offset=".7" stopColor="#c084fc" stopOpacity=".7" />
              <stop offset="1" stopColor="#60a5fa" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="rib2" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#60a5fa" stopOpacity="0" />
              <stop offset=".4" stopColor="#93c5fd" stopOpacity=".6" />
              <stop offset=".75" stopColor="#f0abfc" stopOpacity=".55" />
              <stop offset="1" stopColor="#f5b301" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g className="ribbon ribbon-a">
            <path d="M-100 330 C 200 180, 420 460, 700 300 S 1150 160, 1350 260" stroke="url(#rib1)" strokeWidth="46" fill="none" strokeLinecap="round" opacity=".22" />
            <path d="M-100 330 C 200 180, 420 460, 700 300 S 1150 160, 1350 260" stroke="url(#rib1)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M-100 346 C 200 196, 420 476, 700 316 S 1150 176, 1350 276" stroke="url(#rib1)" strokeWidth="1.2" fill="none" opacity=".7" />
          </g>
          <g className="ribbon ribbon-b">
            <path d="M-120 170 C 160 300, 460 80, 760 210 S 1100 360, 1340 150" stroke="url(#rib2)" strokeWidth="34" fill="none" strokeLinecap="round" opacity=".18" />
            <path d="M-120 170 C 160 300, 460 80, 760 210 S 1100 360, 1340 150" stroke="url(#rib2)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </g>
        </svg>
        {sparkles.map(([x, y, d], i) => (
          <i key={i} className="aurora-spark" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
        ))}
        <span className="aurora-shine" />
      </div>
      <div className="aurora-content">
        <span className="aurora-tag">{tx.tag}</span>
        <h1>{tx.title} <span>{tx.title2}</span></h1>
        <p>{tx.sub}</p>
        {children ? <div className="aurora-search">{children}</div> : null}
      </div>
    </section>
  );
}
