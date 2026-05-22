(function() {
  'use strict';

  // ============================================================
  // GOAL DEFINITIONS — edit these to add/remove/rename goals
  // ============================================================
  const teams = [
    { id: "pmm", name: "PMM", goals: [
      { id: "pmm1", text: "Deliver 5 concept videos with iterations for Hexa Creative Sprint", owner: "Bilawal" }
    ]},
    { id: "hxs", name: "HXS", goals: [
      { id: "hxs1", text: "FTUE A/B test tasks", owner: "Maliha" },
      { id: "hxs2", text: "DTC flow updates", owner: "Maliha" },
      { id: "hxs3", text: "Summer Collection", owner: "Maliha" }
    ]},
    { id: "p42", name: "P42 — Sand Flow Build", goals: [
      { id: "p42_1", text: "500 new levels", owner: "Awais" },
      { id: "p42_2", text: "New Live Ops: BattlePass, PoolParty, Avatars", owner: "Awais" },
      { id: "p42_3", text: "Monetization: Safety Net, Starter Pack", owner: "Awais" },
      { id: "p42_4", text: "Main Menu Meta update", owner: "Awais" },
      { id: "p42_5", text: "Gameplay updates", owner: "Awais" },
      { id: "p42_6", text: "Analytics updates", owner: "Awais" }
    ]},
    { id: "pa", name: "Product Analyst", goals: [
      { id: "pa1", text: "Tier 2/3 Ad Segmentation tuning test via user tagging", owner: "Warda" },
      { id: "pa2", text: "RU test for Ad Economy 3.0 (inters > RVs focus)", owner: "Warda" },
      { id: "pa3", text: "DTC A/B test launch — both platforms, US only", owner: "Noor" },
      { id: "pa4", text: "FTUE test Tier 3, 200 users/bucket", owner: "Noor / Umer / Maha" },
      { id: "pa5", text: "Tier 1 Catalogue test — align goal with Ammar", owner: "Noor" }
    ]},
    { id: "pub", name: "Publishing — Hexa Sort June", goals: [
      { id: "mh1", text: "Social Media Plan (delivery EOW)", owner: "Mehreen" },
      { id: "mh2", text: "PMM Doc (in progress)", owner: "Mehreen" },
      { id: "mh3", text: "ASO Plan covering min 6 tests (80% done)", owner: "Mehreen" },
      { id: "mh4", text: "IAE / Mailbox update (delivery EOW)", owner: "Mehreen" },
      { id: "mh5", text: "Sand Flow Store Readiness", owner: "Publishing" },
      { id: "mh6", text: "Tap Away Proto Test (expected EOW)", owner: "Publishing" },
      { id: "mh7", text: "SKAN postback setup for Sand Flow — sync w/ Umair", owner: "Publishing" }
    ]},
    { id: "tools", name: "Tools", goals: [
      { id: "tl1", text: "UA system: add 5 new tables to Snowflake pipeline", owner: "Salman" },
      { id: "tl2", text: "Pubforce: fix Axon local DB sync + connect to reports", owner: "Salman" },
      { id: "tl3", text: "Pubforce: Axon Creative Dashboard", owner: "Salman" },
      { id: "tl4", text: "Pubforce: unified game ID across iOS & Android", owner: "Salman" },
      { id: "tl5", text: "Afnan: level-gen pipeline w/ Awais on new Proto", owner: "Afnan" }
    ]},
    { id: "ld", name: "Level Design", goals: [
      { id: "ld1", text: "P0 Sand Flow 500 levels (150 Ameena + 150 Furrukh + 200 Arslan)", owner: "Ameena / Furrukh / Arslan" },
      { id: "ld2", text: "Hexa Catalog_24.0.0 levels (ships next month)", owner: "Ameena" },
      { id: "ld3", text: "Tesla mechanic survey review", owner: "Ameena" },
      { id: "ld4", text: "Firecracker Generator art + design finalisation", owner: "Ameena" },
      { id: "ld5", text: "Existing levels A/B test via Retool (Wednesday)", owner: "Ameena" },
      { id: "ld6", text: "Catalog_21.6.1 A/B test (after Ozcan discussion)", owner: "Noor" },
      { id: "ld7", text: "Level Design Cohort'26: wrap 6 remaining assignments", owner: "Ameena" }
    ]}
  ];

  const PEOPLE = ["Bilawal","Maliha","Awais","Qasim","Warda","Noor","Umer","Maha","Ammar","Mehreen","Salman","Afnan","Ameena","Furrukh","Arslan","Babar","Usman","Saad","Saba","Chloe","Mujtaba","Marina","Umair","Other"];

  const QUIPS = [
    [0, 10, "Just chilling. Plenty of grass left."],
    [10, 25, "Sniffed the air. Something feels off."],
    [25, 40, "Glanced toward the gate. Curious now."],
    [40, 55, "Wait... is that a knife being sharpened?"],
    [55, 70, "Trying very hard to look the other way."],
    [70, 85, "Negotiating with the universe."],
    [85, 95, "One mehndi away from glory."],
    [95, 100, "Brave face. Beard combed. History awaits."],
    [100, 101, "Allahu Akbar. The deed is done."]
  ];

  const STATUS = { NOT: 0, PROG: 0.5, DONE: 1 };

  // ============================================================
  // STATE & SUPABASE CLIENT
  // ============================================================
  let state = { goals: {}, log: [] };
  let myName = "Other";
  let supabaseClient = null;
  let lastOverall = -1;
  let isOnline = false;

  const cfg = window.APP_CONFIG || {};
  const isConfigured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    cfg.SUPABASE_URL !== 'YOUR_SUPABASE_URL_HERE' &&
    cfg.SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY_HERE';
  const BOARD_ID = cfg.BOARD_ID || 'mindstorm-bakra-eid-2026';

  // ============================================================
  // UTILS
  // ============================================================
  function getMyName() {
    try { return localStorage.getItem('bk_who_v3') || 'Other'; } catch(e) { return 'Other'; }
  }
  function setMyName(n) {
    try { localStorage.setItem('bk_who_v3', n); } catch(e) {}
    myName = n;
  }
  function getStatus(id) { return state.goals[id] !== undefined ? state.goals[id].s : STATUS.NOT; }
  function getMeta(id) { return state.goals[id] || null; }
  function timeAgo(ts) {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 30) return 'just now';
    if (s < 60) return s + 's ago';
    if (s < 3600) return Math.floor(s/60) + 'm ago';
    if (s < 86400) return Math.floor(s/3600) + 'h ago';
    return Math.floor(s/86400) + 'd ago';
  }
  function pickQuip(pct) {
    for (const [lo, hi, q] of QUIPS) {
      if (pct >= lo && pct < hi) return q;
    }
    return QUIPS[QUIPS.length-1][2];
  }
  function statusLabel(s) {
    if (s === 1) return 'Done';
    if (s === 0.5) return 'In progress';
    return 'Not started';
  }
  function statusClass(s) {
    if (s === 1) return 'action-done';
    if (s === 0.5) return 'action-prog';
    return 'action-not';
  }
  function setLive(online, text) {
    isOnline = online;
    const dot = document.getElementById('live-dot');
    const txt = document.getElementById('live-text');
    if (dot) dot.classList.toggle('offline', !online);
    if (txt) txt.textContent = text;
  }

  // ============================================================
  // SUPABASE OPERATIONS
  // ============================================================
  async function loadState() {
    if (!supabaseClient) return;
    try {
      const { data, error } = await supabaseClient
        .from('tracker_state')
        .select('payload')
        .eq('board_id', BOARD_ID)
        .maybeSingle();
      if (error) throw error;
      if (data && data.payload) {
        state = data.payload;
        if (!state.goals) state.goals = {};
        if (!state.log) state.log = [];
      }
      setLive(true, 'Live · syncs in realtime');
    } catch (e) {
      console.error('Load failed:', e);
      setLive(false, 'Connection issue · retrying');
    }
  }

  async function saveState() {
    if (!supabaseClient) return;
    try {
      const { error } = await supabaseClient
        .from('tracker_state')
        .upsert({
          board_id: BOARD_ID,
          payload: state,
          updated_at: new Date().toISOString()
        }, { onConflict: 'board_id' });
      if (error) throw error;
      setLive(true, 'Live · syncs in realtime');
    } catch (e) {
      console.error('Save failed:', e);
      setLive(false, 'Save failed · check console');
    }
  }

  function subscribeRealtime() {
    if (!supabaseClient) return;
    supabaseClient
      .channel('tracker_state_changes')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'tracker_state', filter: `board_id=eq.${BOARD_ID}` },
        (payload) => {
          if (payload.new && payload.new.payload) {
            state = payload.new.payload;
            if (!state.goals) state.goals = {};
            if (!state.log) state.log = [];
            render();
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setLive(true, 'Live · syncs in realtime');
        else if (status === 'CHANNEL_ERROR') setLive(false, 'Realtime offline · using polling');
      });
  }

  // ============================================================
  // UI UPDATES
  // ============================================================
  function updateBakra(pct) {
    const startX = 40;
    const endX = 530;
    const x = startX + (endX - startX) * (pct / 100);
    const g = document.getElementById('bakra-group');
    if (g) g.setAttribute('transform', `translate(${x}, 70)`);
    const badge = document.getElementById('pct-badge');
    if (badge) badge.textContent = Math.round(pct) + '%';
    const sweat = document.getElementById('sweat');
    if (sweat) sweat.style.opacity = pct > 50 ? '' : '0';
    const quip = document.getElementById('quip');
    if (quip && Math.round(pct) !== Math.round(lastOverall)) {
      quip.style.opacity = '0';
      setTimeout(() => { quip.textContent = pickQuip(pct); quip.style.opacity = '1'; }, 200);
    }
    const banner = document.getElementById('completion-banner');
    if (banner) banner.classList.toggle('show', pct >= 100);
    lastOverall = pct;
  }

  function render() {
    const container = document.getElementById('teams');
    container.innerHTML = '';
    let totalGoals = 0, totalScore = 0, doneCount = 0, progCount = 0, notCount = 0;

    teams.forEach(team => {
      let teamScore = 0;
      const teamCount = team.goals.length;
      team.goals.forEach(g => {
        const s = getStatus(g.id);
        teamScore += s;
        totalScore += s;
        totalGoals += 1;
        if (s === STATUS.DONE) doneCount += 1;
        else if (s === STATUS.PROG) progCount += 1;
        else notCount += 1;
      });
      const teamPct = Math.round((teamScore / teamCount) * 100);

      const teamEl = document.createElement('div');
      teamEl.className = 'team';
      teamEl.innerHTML = `
        <div class="team-head">
          <div class="team-name">${team.name}</div>
          <div class="team-pct"><strong>${teamPct}%</strong> · ${teamCount} goals</div>
        </div>
        <div class="bar"><div class="bar-fill" style="width: ${teamPct}%"></div></div>
        ${team.goals.map(g => {
          const s = getStatus(g.id);
          const m = getMeta(g.id);
          const metaLine = m && m.by ? `<div class="goal-meta">Last updated by ${m.by} · ${timeAgo(m.t)}</div>` : '';
          const disabled = !isConfigured ? 'disabled' : '';
          return `
            <div class="goal">
              <div>
                <div class="goal-text">${g.text}</div>
                <div class="goal-owner">Owner: ${g.owner}</div>
                ${metaLine}
              </div>
              <div class="controls" data-goal="${g.id}">
                <button class="status-btn ${s === STATUS.NOT ? 'active-not' : ''}" data-status="0" ${disabled}>Not started</button>
                <button class="status-btn ${s === STATUS.PROG ? 'active-prog' : ''}" data-status="0.5" ${disabled}>In progress</button>
                <button class="status-btn ${s === STATUS.DONE ? 'active-done' : ''}" data-status="1" ${disabled}>Done</button>
              </div>
            </div>
          `;
        }).join('')}
      `;
      container.appendChild(teamEl);
    });

    const overall = totalGoals ? (totalScore / totalGoals) * 100 : 0;
    document.getElementById('m-overall').textContent = Math.round(overall) + '%';
    document.getElementById('m-done').textContent = doneCount + ' / ' + totalGoals;
    document.getElementById('m-prog').textContent = progCount;
    document.getElementById('m-not').textContent = notCount;
    updateBakra(overall);

    const logEl = document.getElementById('activity-rows');
    if (state.log && state.log.length) {
      logEl.innerHTML = state.log.slice(0, 8).map(l => {
        const sv = l.statusVal !== undefined ? l.statusVal : (l.status === 'Done' ? 1 : l.status === 'In progress' ? 0.5 : 0);
        return `<div class="activity-row"><span class="who">${l.by}</span> marked "${l.text}" as <span class="${statusClass(sv)}">${l.status}</span><span class="when">· ${timeAgo(l.t)}</span></div>`;
      }).join('');
    }

    container.querySelectorAll('.controls').forEach(ctrl => {
      const gid = ctrl.getAttribute('data-goal');
      ctrl.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (btn.disabled) return;
          const val = parseFloat(btn.getAttribute('data-status'));
          const goalObj = teams.flatMap(t => t.goals).find(g => g.id === gid);
          await loadState();
          state.goals[gid] = { s: val, by: myName, t: Date.now() };
          state.log = [{ by: myName, text: goalObj.text, status: statusLabel(val), statusVal: val, t: Date.now() }, ...(state.log||[])].slice(0, 30);
          await saveState();
          render();
        });
      });
    });
  }

  async function refresh() {
    await loadState();
    render();
  }

  // ============================================================
  // INIT
  // ============================================================
  async function init() {
    const sel = document.getElementById('who-select');
    sel.innerHTML = PEOPLE.map(p => `<option value="${p}">${p}</option>`).join('');
    myName = getMyName();
    sel.value = myName;
    sel.addEventListener('change', e => setMyName(e.target.value));

    document.getElementById('refresh-btn').addEventListener('click', refresh);
    document.getElementById('reset-btn').addEventListener('click', async () => {
      if (!confirm('Reset all goals to "Not started" for the entire team? This cannot be undone.')) return;
      state = { goals: {}, log: [] };
      await saveState();
      render();
    });

    if (!isConfigured) {
      document.getElementById('config-warning').style.display = 'block';
      setLive(false, 'Not configured');
      render();
      return;
    }

    try {
      supabaseClient = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    } catch (e) {
      console.error('Supabase init failed:', e);
      setLive(false, 'Init failed · check config');
      render();
      return;
    }

    await loadState();
    render();
    subscribeRealtime();

    setInterval(refresh, 30000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
