(() => {
  const COLORS = { pink: 'Crush', purple: 'Question du jour', green: 'Merci', orange: 'Chaud', yellow: 'Courage', blue: 'Confession' };
  const REACTS = ['😂', '😮', '🥹', '🔥'];
  const KEY = 'postit-anon-v1';
  const $ = s => document.querySelector(s);

  const now = Date.now();
  const seed = () => [
    { t: "y'a une meuf sur qui je crush en classe", c: 'pink', tag: 'Crush', likes: 10, r: [2, 2, 1, 6] },
    { t: "La musique que t'écoutes en boucle en ce moment ? 🎧", c: 'purple', tag: 'Question du jour' },
    { t: 'Le mot de la fin pour ta journée ? ✍️', c: 'purple', tag: 'Question du jour' },
    { t: 'Tu dors à quelle heure en vrai ? 😴', c: 'purple', tag: 'Question du jour', poll: ['Avant 22 h', 'Vers minuit', 'Après 1 h 🎉'] },
    { t: 'Team ?', c: 'purple', tag: 'Question du jour', poll: ['Chat 🐱', 'Chien 🐶'] },
    { t: "Le truc que t'as jamais osé dire à quelqu'un ? 💛", c: 'purple', tag: 'Question du jour' },
    { t: 'Ta plus grosse honte en classe ? 😳', c: 'purple', tag: 'Question du jour' },
    { t: 'Décris ton crush en 3 mots (sans dire son prénom 👀)', c: 'purple', tag: 'Question du jour' },
    { t: 'Un compliment pour quelqu\'un qui lit ce mur ? 💛', c: 'purple', tag: 'Question du jour' },
    { t: "Le pire prof que t'aies eu (sans nom !) ? 😏", c: 'purple', tag: 'Question du jour' },
    { t: "Ce qui t'a fait sourire aujourd'hui ? 😊", c: 'purple', tag: 'Question du jour' },
    { t: 'Ton rêve le plus fou pour plus tard ? 🚀', c: 'purple', tag: 'Question du jour' },
    { t: "Une chose que tu aimerais changer à l'école ? 🏫", c: 'purple', tag: 'Question du jour' },
    { t: 'Le film ou la série que tout le monde doit voir ? 🍿', c: 'purple', tag: 'Question du jour' },
    { t: 'Dis merci à quelqu\'un ici (anonymement) 🙏', c: 'purple', tag: 'Question du jour' },
    { t: 'Exemple : « Merci à la personne qui m\'a prêté un stylo ce matin 🙏 »', c: 'green', tag: 'Exemple' },
    { t: 'Exemple : « Qui est chaud pour un foot ce soir ? ⚽ »', c: 'orange', tag: 'Exemple' },
    { t: 'Exemple : « Courage à tous pour le contrôle de demain 💪 »', c: 'yellow', tag: 'Exemple' },
    { t: "Exemple : « J'ai jamais osé dire que j'aime pas les frites 🍟 »", c: 'blue', tag: 'Exemple' },
    { t: "Exemple : « J'ai eu mon permis vélo !!! 🎉 »", c: 'green', tag: 'Exemple' },
    { t: "Exemple : « Quelqu'un connaît une bonne série ? 🍿 »", c: 'purple', tag: 'Exemple' },
    { t: 'Ton jeu vidéo préféré ? 🎮', c: 'purple', tag: 'Question du jour' },
    { t: "Exemple : « J'ai un crush sur quelqu'un de ma classe… 👀 »", c: 'pink', tag: 'Exemple' },
    { t: 'Quelle est ta pire excuse pour pas avoir fait tes devoirs ? 📚', c: 'purple', tag: 'Question du jour' },
    { t: 'Exemple : « Le prof de maths a fait une blague, j\'ai ri 😂 »', c: 'orange', tag: 'Exemple' },
    { t: "Le meilleur moment de l'année ?", c: 'purple', tag: 'Question du jour', poll: ['Les vacances 🏖️', 'Noël 🎄', 'Mon anniv 🎂'] },
    { t: "Le meilleur conseil qu'on t'a donné ? 💡", c: 'purple', tag: 'Question du jour' },
    { t: 'Tu préfères…', c: 'purple', tag: 'Question du jour', poll: ['Plus jamais de devoirs', 'Plus jamais de contrôles'] },
    { t: 'Pizza à l\'ananas 🍍', c: 'purple', tag: 'Question du jour', poll: ["Oui, j'adore 🍍", 'Jamais de la vie 🙅'] },
  ].map((n, i) => ({
    id: 's' + i, t: n.t, c: n.c, tag: n.tag, poll: n.poll ? n.poll.map(l => ({ l, v: 0 })) : null,
    likes: n.likes || 0, r: n.r || [0, 0, 0, 0], mine: [], liked: false, voted: null, cm: [],
    ts: now - i * 90000 - (i > 0 ? 3600000 * 4 : 0), rot: ((i * 37) % 7 - 3) * 0.8,
  }));

  let state; try { state = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  state = state || { notes: seed() };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  let sort = 'recent', color = 'all', q = '', openCm = null;

  const ago = ts => {
    const s = (Date.now() - ts) / 1000;
    if (s < 60) return "à l'instant";
    if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
    if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
    return `il y a ${Math.floor(s / 86400)} j`;
  };
  const info = h => { $('#infoBody').innerHTML = h; $('#info').showModal(); };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 1800); };

  function card(n, big) {
    const tv = n.poll ? n.poll.reduce((a, o) => a + o.v, 0) : 0;
    const poll = n.poll ? `<div class="poll">${n.poll.map((o, i) => {
      const pct = tv ? Math.round(o.v / tv * 100) : 0;
      return `<button data-act="vote" data-i="${i}">${n.voted !== null ? `<i class="bar" style="width:${pct}%"></i>` : ''}<span>${esc(o.l)}${n.voted !== null ? `<b>${pct}%</b>` : ''}</span></button>`;
    }).join('')}${n.voted === null ? '<small>Vote pour voir les résultats</small>' : `<small>${tv} vote${tv > 1 ? 's' : ''}</small>`}</div>` : '';
    return `<article class="note c-${n.c}" data-id="${n.id}" style="--r:${big ? 0 : n.rot}deg">
      <span class="tag">${n.c === 'pink' ? '💘' : n.tag === 'Question du jour' ? '🗨️' : '📌'} ${esc(n.tag)}</span>
      <p>${esc(n.t)}</p>${poll}
      <div class="reacts">${REACTS.map((e, i) => `<button class="${n.mine.includes(i) ? 'on' : ''}" data-act="react" data-i="${i}">${e}${n.r[i] ? `<sup>${n.r[i]}</sup>` : ''}</button>`).join('')}</div>
      <div class="foot"><span class="ago">${ago(n.ts)}</span>
        <button class="pill" data-act="cm">💬 ${n.cm.length}</button>
        <button class="pill" data-act="share">⎘</button>
        <button class="pill ${n.liked ? 'liked' : ''}" data-act="like">${n.liked ? '❤️' : '🤍'} ${n.likes}</button>
        ${n.own ? '<button class="del" data-act="del" title="Supprimer">🗑</button>' : ''}</div>
    </article>`;
  }

  function render() {
    const all = state.notes;
    $('#count').textContent = `${all.length} post-it${all.length > 1 ? 's' : ''}`;
    let list = all.filter(n => (color === 'all' || n.c === color) && (!q || n.t.toLowerCase().includes(q) || (n.poll || []).some(o => o.l.toLowerCase().includes(q))));
    const top = [...all].sort((a, b) => b.likes - a.likes)[0];
    const showPotd = top && top.likes > 0 && color === 'all' && !q;
    $('#potd').hidden = !showPotd;
    if (showPotd) { $('#potdCard').innerHTML = card(top, true); list = list.filter(n => n.id !== top.id); }
    list.sort((a, b) => sort === 'liked' ? b.likes - a.likes || b.ts - a.ts : b.ts - a.ts);
    $('#wall').innerHTML = list.map(n => card(n)).join('');
    $('#empty').hidden = list.length > 0 || showPotd;
  }

  function onClick(e) {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const el = b.closest('.note'); const n = state.notes.find(x => x.id === el.dataset.id); const i = +b.dataset.i;
    switch (b.dataset.act) {
      case 'like': n.liked = !n.liked; n.likes += n.liked ? 1 : -1; break;
      case 'react': { const k = n.mine.indexOf(i); if (k >= 0) { n.mine.splice(k, 1); n.r[i]--; } else { n.mine.push(i); n.r[i]++; } break; }
      case 'vote': if (n.voted === null) { n.voted = i; n.poll[i].v++; } break;
      case 'del': state.notes = state.notes.filter(x => x !== n); break;
      case 'share': copy(n.t); return;
      case 'cm': openCm = n.id; showComments(); return;
    }
    save(); render();
  }
  $('#wall').addEventListener('click', onClick);
  $('#potd').addEventListener('click', onClick);

  function copy(t) {
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove();
      if (ok) toast('Copié 📋'); else info('<h2>Copie le texte</h2><p>' + esc(t) + '</p>');
    };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast('Copié 📋'), fallback); else fallback();
  }

  // themes
  const setTheme = t => { document.body.dataset.theme = t; try { localStorage.setItem(KEY + '-theme', t); } catch (e) {} };
  try { setTheme(localStorage.getItem(KEY + '-theme') || 'nuit'); } catch (e) { setTheme('nuit'); }
  document.querySelector('.side-dots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { setTheme(b.dataset.theme); toast('Thème : ' + b.title); } });

  // comments
  function showComments() {
    const n = state.notes.find(x => x.id === openCm);
    $('#cList').innerHTML = n.cm.length ? n.cm.map(c => `<div class="cm">${esc(c)}</div>`).join('') : '<p>Pas encore de commentaire.</p>';
    if (!$('#comments').open) $('#comments').showModal();
  }
  $('#cForm').addEventListener('submit', e => {
    e.preventDefault();
    state.notes.find(x => x.id === openCm).cm.push($('#cInput').value.trim());
    $('#cInput').value = ''; save(); showComments(); render();
  });

  // filters
  $('#search').addEventListener('input', e => { q = e.target.value.toLowerCase().trim(); render(); });
  $('#sort').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; sort = b.dataset.sort;
    document.querySelectorAll('#sort button').forEach(x => x.classList.toggle('on', x === b)); render();
  });
  const cf = $('#colorFilter');
  cf.innerHTML = '<button class="all on" data-c="all" title="Toutes"></button>' + Object.keys(COLORS).map(c => `<button data-c="${c}" style="background:var(--${c})" title="${COLORS[c]}"></button>`).join('');
  cf.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; color = b.dataset.c;
    cf.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); render();
  });

  // composer
  let newColor = 'yellow', newTag = 'Confession';
  const types = $('#types');
  types.innerHTML = Object.entries(COLORS).map(([c, l]) => `<button type="button" data-c="${c}" class="${c === newColor ? 'on' : ''}">${l}</button>`).join('');
  types.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; newColor = b.dataset.c; newTag = COLORS[newColor];
    types.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  });
  $('#colorPick').remove();
  $('#addBtn').onclick = () => { $('#form').reset(); $('#pollOpts').hidden = true; $('#chars').textContent = '0/160'; $('#composer').showModal(); };
  $('#cancel').onclick = () => $('#composer').close();
  $('#text').addEventListener('input', e => $('#chars').textContent = `${e.target.value.length}/160`);
  $('#pollCheck').addEventListener('change', e => $('#pollOpts').hidden = !e.target.checked);
  $('#form').addEventListener('submit', () => {
    const t = $('#text').value.trim(); if (!t) return;
    let poll = null;
    if ($('#pollCheck').checked) {
      const o = [...document.querySelectorAll('.opt')].map(x => x.value.trim()).filter(Boolean);
      if (o.length >= 2) poll = o.map(l => ({ l, v: 0 }));
    }
    state.notes.unshift({ id: 'n' + Date.now(), t, c: newColor, tag: newTag, poll, likes: 0, r: [0, 0, 0, 0], mine: [], liked: false, voted: null, cm: [], ts: Date.now(), rot: Math.random() * 5 - 2.5, own: true });
    save(); render(); toast('Post-it collé ! 📌');
  });

  // dice
  $('#diceBtn').onclick = () => {
    color = 'all'; q = ''; $('#search').value = ''; render();
    const els = [...document.querySelectorAll('.wall .note')]; if (!els.length) return;
    const el = els[Math.floor(Math.random() * els.length)];
    el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 1300);
  };

  // info
  $('#rulesBtn').onclick = () => info('<h2>📜 Règles du mur</h2><ul><li>Reste bienveillant·e 💛</li><li>Pas d\'insultes, ni de harcèlement</li><li>Ne cite jamais le nom de quelqu\'un</li><li>Pas d\'infos privées (numéro, adresse…)</li></ul>');
  $('#howBtn').onclick = () => info('<h2>❓ Comment ça marche</h2><ul><li>Appuie sur <b>+</b> pour écrire un post-it</li><li>Personne ne sait qui l\'a écrit : aucun compte, aucun nom</li><li>Réagis avec les emojis, ❤️ et commente</li><li>Le post-it le plus aimé devient le <b>Post-it du jour</b></li><li>🎲 te fait tomber sur un post-it au hasard</li></ul>');

  // snow
  const snow = $('#snow');
  for (let i = 0; i < 22; i++) {
    const f = document.createElement('i'); f.textContent = '❄';
    f.style.cssText = `left:${Math.random() * 100}%;font-size:${8 + Math.random() * 10}px;animation-duration:${9 + Math.random() * 12}s;animation-delay:${-Math.random() * 20}s`;
    snow.appendChild(f);
  }

  setInterval(render, 60000);
  render();
})();
