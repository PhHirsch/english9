/* Skills der Profilkarte (card.html) und der Lehrkraft-Ansicht (lehrer.html). Neues Spiel? Hier seine id beim passenden Skill
   eintragen und Link + Name unter GAMES ergänzen. re = Muster für ids, die auch ohne Eintrag zählen. of = so viele Spiele geben den vollen Bonus. */
window.SKILLS = [
  {k:"VOC", s:"VOCAB", n:"Vocabulary", de:"Vokabeln", ids:["daily", "arcade-pong"], re:/^(boss-|copy-|daily$|review$)/, of:8},
  {k:"VERBS", s:"VERBS", n:"Irregular verbs", de:"Unregelmäßige Verben", ids:["irregular", "arcade-snake", "arcade-tor"]},
  {k:"MODALS", s:"MODALS", n:"Modals", de:"Modalverben", ids:["modals"]},
  {k:"ADVERBS", s:"ADVERBS", n:"Adverbs & comparison", de:"Adverbien und Steigerung", ids:["adverbs", "comparison"]},
  {k:"RELATIVE", s:"RELATIVE", n:"Relative clauses", de:"Relativsätze", ids:["rc-treasure", "rc-carnival"]},
  {k:"PAST PR.", s:"PAST PR.", n:"Past progressive", de:"Past progressive", ids:["pp-livecam", "pp-blackout", "pp-blog"], re:/^pp-/},
  {k:"WRITING", s:"WRITING", n:"Writing & accuracy", de:"Schreiben und Fehler finden", ids:["wr-hurricane", "wr-islandpost", "wr-times", "gremlin-u2"]},
  {k:"BOSS", s:"BOSS", n:"Final bosses", de:"Endgegner", ids:["jefe-u1", "jefe-u2"]}
];
window.GAMES = {
  "arcade-snake": ["arcade.html?g=snake", "Verb-Snake"],
  "arcade-pong": ["arcade.html?g=pong", "Vocab Pong"],
  "arcade-tor": ["arcade.html?g=tor", "Penalty Kick"],
  "adverbs": ["croc-cam.html", "Croc Cam"],
  "comparison": ["best-job.html", "The Best Job in the World"],
  "modals": ["outback-camp.html", "Outback Survival Camp"],
  "rc-treasure": ["treasure.html", "The Map of Blackheart's Treasure"],
  "rc-carnival": ["carnival.html", "Who's Who at the Carnival"],
  "pp-livecam": ["livecam.html", "Kingston Live Cam"],
  "pp-blackout": ["blackout.html", "Blackout at Hollow Lane"],
  "pp-blog": ["tara-blog.html", "Tara's Blog"],
  "pp-lighthouse": ["lighthouse.html", "Lighthouse Logbook"],
  "wr-hurricane": ["hurricane.html", "Hurricane Radio"],
  "wr-islandpost": ["island-post.html", "The Island Post"],
  "wr-times": ["caribbean-times.html", "Deadline at the Caribbean Times"],
  "daily": ["boss.html?id=daily", "Boss of the Day"],
  "review": ["boss.html?id=review", "The Mistake Monster"],
  "irregular": ["irregular-rush.html", "Irregular Rush"],
  "postcard": ["postcard.html", "The Postcard Trail"],
  "adviento": ["adviento.html", "Christmas Around the World"],
  "soon": ["", "New games are coming"],
  "jefe-u1": ["jefe-final.html?u=1", "The Croc King"],
  "jefe-u2": ["jefe-final.html?u=2", "The Kraken"],
  "gremlin-u2": ["gremlin.html", "The Typo Gremlin"]
};
/* Werte: 40–99. Trefferquote (beste der letzten 3 Runden je Spiel) zählt am meisten, dazu ein Bonus für viele verschiedene Spiele.
   Gesamtwert: Durchschnitt aller Skills, noch nicht gespielte zählen 40. */
window.SKILL = (function () {
  const hit = (sk, g) => sk.ids.indexOf(g) >= 0 || (sk.re && sk.re.test(g));
  function calc(acc) {
    const list = SKILLS.map(sk => {
      const G = Object.keys(acc).filter(g => acc[g] !== null && hit(sk, g)), of = sk.of || sk.ids.length || 1;
      const o = { k: sk.k, s: sk.s, n: sk.n, de: sk.de, played: G.length, of: of, acc: null, v: null, train: null };
      const low = G.slice().sort((a, b) => acc[a] - acc[b])[0], open = sk.ids.find(g => G.indexOf(g) < 0 && GAMES[g]);
      const t = low && acc[low] < .85 && GAMES[low] ? low : open || (GAMES[low] ? low : null) || sk.ids.find(g => GAMES[g]);
      if (t) o.train = GAMES[t];
      if (G.length) { o.acc = G.reduce((a, g) => a + acc[g], 0) / G.length; const a = Math.max(0, Math.min(1, (o.acc - .4) / .6)); o.v = Math.round(40 + 40 * a + 19 * Math.min(1, G.length / of)); }
      return o;
    });
    const got = list.filter(x => x.v !== null);
    return { list: list, all: got.length ? Math.round(list.reduce((a, x) => a + (x.v === null ? 40 : x.v), 0) / list.length) : null };
  }
  /* Neue Code.gs liefert state.acc = {spiel: [jetzt, Stand Montag]}, sonst aus den Sternen schätzen */
  function fromState(s) {
    const now = {}, old = {};
    if (s.acc) Object.keys(s.acc).forEach(g => { now[g] = s.acc[g][0]; old[g] = s.acc[g][1]; });
    else Object.keys(s.stars || {}).forEach(g => { const b = g.replace(/-(hard|dificil)$/, ""); now[b] = Math.max(now[b] || 0, [0.4, 0.6, 0.8, 0.95][s.stars[g]] || .4); });
    return { now: now, old: old, dated: !!s.acc };
  }
  return { calc: calc, fromState: fromState, of: g => { const b = String(g).replace(/-(hard|dificil)$/, ""); return SKILLS.find(sk => hit(sk, b)); }, tier: v => v === null || v < 60 ? 0 : v < 80 ? 1 : 2 };
})();
