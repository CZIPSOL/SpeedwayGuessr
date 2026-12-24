// ==============================================
// TYPER (beta) - klient
// Układ jak w pozostałych trybach: LEWA strona (logo, karta gracza, przyciski, powrót) i PRAWA strona (panel roboczy).
//  LIGA   : typ tabeli sezonu (przeciągnij i upuść) + typy kolejek (wynik, lider, pytanie TAK/NIE)
//  ZAWODY : SGP / SEC / SGP2 (podium rundy i podium sezonu) oraz turnieje jednorazowe (zwycięzca)
//  RANKING (ogólny + kategorie), STATYSTYKI, REGULAMIN, PANEL ADMINA
// Dane, terminy i uprawnienia obsługuje serwer (functions/typer.js). Listy zawodników: typer_data.js.
// Teraz widoczny tylko dla administratora (kafelek ma klasę admin-only).
// ==============================================
(function () {
    'use strict';

    const LEAGUE_ORDER = ['ekstraliga', 'metalkas', 'klz'];
    const LEAGUE_LABELS = { ekstraliga: 'PGE Ekstraliga', metalkas: 'Metalkas 2. Ekstraliga', klz: 'KLŻ' };
    const SERIES_IDS = ['sgp', 'sec', 'sgp2'];
    const RANK_KINDS = ['total', 'matches', 'leaders', 'tables', 'sgp', 'sec', 'sgp2', 'tournaments'];
    const CONTACT_EMAIL = 'kontakt@speedwayguessr.pl';
    // UZUPEŁNIJ przed otwarciem dla wszystkich: dane Organizatora (administratora danych osobowych)
    const ORGANIZER = '[uzupełnij: imię i nazwisko lub nazwa Organizatora oraz adres do korespondencji]';

    let state = null;
    let serverOffset = 0;
    let screen = null;
    let previousMenuDisplays = null;
    let currentView = 'home';
    let viewArg = null;
    let roundLeague = null;
    let zTab = 'sgp';
    let rankData = null;          // { rows, participants, prize, myRank, at }
    const admin = { tab: 'rounds', league: 'ekstraliga', edit: null, resId: null, z: 'sgp', zEdit: null, zRes: null };

    const esc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(s) : String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const nowMs = () => Date.now() + serverOffset;
    const toast = (msg, type) => { if (typeof showToast === 'function') showToast(msg, type || 'normal'); };
    const dataFile = () => (typeof window !== 'undefined' && window.TYPER_DATA) || {};

    function call(name, data) {
        const nick = (typeof playerNickname !== 'undefined' && playerNickname) ? playerNickname : 'Gracz';
        return functions.httpsCallable(name)({ nick, ...(data || {}) }).then((r) => r.data);
    }
    const errText = (e) => (e && (e.message || e.code)) || 'Błąd';

    // ---------- daty ----------
    const pad = (n) => String(n).padStart(2, '0');
    function toLocalInput(ms) {
        if (ms === null || ms === undefined) return '';
        const d = new Date(ms);
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    }
    function fromLocalInput(v) { const ms = new Date(v).getTime(); return Number.isFinite(ms) ? ms : null; }
    function fmtDate(ms) {
        if (ms === null || ms === undefined) return '-';
        return new Date(ms).toLocaleString('pl-PL', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
    function fmtFull(ms) {
        return new Date(ms).toLocaleString('pl-PL', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    function fmtLeft(ms) {
        const diff = ms - nowMs();
        if (diff <= 0) return 'minął';
        const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000);
        return d > 0 ? `${d} d ${h} h` : (h > 0 ? `${h} h ${m} min` : `${m} min`);
    }
    // 23:59:59 dnia poprzedzającego pierwszy mecz / start zawodów (zwykle czwartek lub piątek)
    function dayBefore2359(ms) {
        const d = new Date(ms);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 23, 59, 59, 0).getTime();
    }
    const seriesName = (id) => ((state && state.config.series[id]) || {}).name || id.toUpperCase();
    const catLabel = (k) => (k === 'total' ? 'OGÓLNY' : ((state && state.config.catLabels && state.config.catLabels[k]) || k)).toUpperCase();

    // ---------- sortowanie (przeciągnij i upuść) ----------
    function renumber(ul) { ul.querySelectorAll('li').forEach((li, i) => { li.querySelector('.typer-pos').textContent = i + 1; }); }
    function makeSortable(ul) {
        let dragEl = null;
        ul.addEventListener('pointerdown', (e) => {
            const handle = e.target.closest('.typer-handle');
            if (!handle || ul.classList.contains('locked')) return;
            dragEl = handle.closest('li');
            dragEl.classList.add('dragging');
            try { ul.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
            e.preventDefault();
        });
        ul.addEventListener('pointermove', (e) => {
            if (!dragEl) return;
            const target = document.elementFromPoint(e.clientX, e.clientY);
            const over = target && target.closest ? target.closest('li') : null;
            if (over && over !== dragEl && over.parentNode === ul) {
                const rect = over.getBoundingClientRect();
                ul.insertBefore(dragEl, e.clientY > rect.top + rect.height / 2 ? over.nextSibling : over);
                renumber(ul);
            }
        });
        const end = () => { if (dragEl) { dragEl.classList.remove('dragging'); dragEl = null; renumber(ul); } };
        ul.addEventListener('pointerup', end);
        ul.addEventListener('pointercancel', end);
        ul.addEventListener('click', (e) => {            // strzałki jako alternatywa dla przeciągania
            const btn = e.target.closest('.typer-move');
            if (!btn || ul.classList.contains('locked')) return;
            const li = btn.closest('li');
            if (btn.dataset.dir === 'up' && li.previousElementSibling) ul.insertBefore(li, li.previousElementSibling);
            if (btn.dataset.dir === 'down' && li.nextElementSibling) ul.insertBefore(li.nextElementSibling, li);
            renumber(ul);
        });
    }
    // order: lista nazw drużyn, teams: lista {name, short}
    function listHtml(league, order, teams, locked, actual) {
        const shortOf = (n) => { const t = teams.find((x) => x.name === n); return t ? t.short : ''; };
        return `<ul class="typer-sortable${locked ? ' locked' : ''}" data-league="${league}">` + order.map((team, i) => {
            let extra = '';
            if (actual) {
                const hit = actual[i] === team;
                const real = actual.indexOf(team);
                extra = `<span class="typer-real ${hit ? 'ok' : 'bad'}" title="Miejsce w tabeli końcowej">${real < 0 ? '?' : real + 1}${hit ? ' ✔ +' + (state.config.scoring.seasonExact || 2) : ''}</span>`;
            }
            return `<li data-team="${esc(team)}"><span class="typer-pos">${i + 1}</span><span class="typer-short">${esc(shortOf(team))}</span><span class="typer-name">${esc(team)}</span>${extra}` +
                (locked ? '' : '<span class="typer-moves"><button class="typer-move" data-dir="up" type="button">▲</button><button class="typer-move" data-dir="down" type="button">▼</button></span><span class="typer-handle" title="Przeciągnij">⠿</span>') + '</li>';
        }).join('') + '</ul>';
    }
    const readOrder = (ul) => Array.from(ul.querySelectorAll('li')).map((li) => li.dataset.team);

    // wybór 3 różnych zawodników (podium): zaznaczony w jednym polu znika z pozostałych
    function podiumSelectsHtml(prefix, riders, withdrawn, current, locked) {
        const avail = riders.filter((r) => !(withdrawn || []).includes(r));
        return [0, 1, 2].map((i) => `<label class="typer-podium-row"><span class="typer-podium-place">${['🥇 1.', '🥈 2.', '🥉 3.'][i]}</span><select id="${prefix}${i}" ${locked ? 'disabled' : ''}>
            <option value="">- wybierz zawodnika -</option>${avail.map((r) => `<option value="${esc(r)}" ${current && current[i] === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></label>`).join('');
    }
    function wirePodiumSelects(root, prefix) {
        const sels = [0, 1, 2].map((i) => root.querySelector('#' + prefix + i)).filter(Boolean);
        const refresh = () => {
            const taken = sels.map((s) => s.value).filter(Boolean);
            sels.forEach((s) => Array.from(s.options).forEach((o) => { o.disabled = !!o.value && taken.includes(o.value) && s.value !== o.value; }));
        };
        sels.forEach((s) => s.addEventListener('change', refresh)); refresh();
        return () => sels.map((s) => s.value);
    }

    // ---------- ekran (taki sam układ jak w pozostałych trybach, wstawiony PRZED stopką) ----------
    function ensureScreen() {
        if (screen) return screen;
        screen = document.createElement('div');
        screen.id = 'typerOverlay';
        screen.className = 'desktop-menu-wrapper typer-screen';
        screen.style.display = 'none';
        screen.innerHTML = `
            <div class="desktop-left">
                <h1 class="desktop-logo" style="margin-bottom: 20px;">
                    <i style="color: #f39c12;">TYPER</i><br>
                    <span class="logo-sub">TYPUJ I WYGRYWAJ <span class="typer-beta">BETA</span></span>
                </h1>
                <div class="typer-card" id="typerCard"></div>
                <nav class="desktop-nav" id="typerNav"></nav>
                <div class="desktop-footer-links">
                    <span id="typerExit">🔙 POWRÓT DO MENU GŁÓWNEGO</span>
                </div>
            </div>
            <div class="desktop-right">
                <div class="desktop-leaderboard-panel typer-panel">
                    <div class="typer-panel-head">
                        <button class="typer-back" id="typerBack" type="button" aria-label="Wróć">←</button>
                        <h2 id="typerTitle">TYPER</h2>
                    </div>
                    <div id="typerBody" class="typer-body"></div>
                </div>
            </div>`;
        const footer = document.querySelector('footer.app-footer') || document.querySelector('footer');
        if (footer && footer.parentNode) footer.parentNode.insertBefore(screen, footer);   // tryb leży NAD stopką
        else document.body.appendChild(screen);
        screen.querySelector('#typerExit').addEventListener('click', closeTyper);
        screen.querySelector('#typerBack').addEventListener('click', () => go(backTarget()));
        return screen;
    }
    const body = () => screen.querySelector('#typerBody');
    function backTarget() {
        if (currentView === 'round') return 'rounds';
        if (currentView === 'event') return 'zawody';
        return 'home';
    }
    function setTitle(text, showBack) {
        screen.querySelector('#typerTitle').innerHTML = text;
        screen.querySelector('#typerBack').style.visibility = showBack ? 'visible' : 'hidden';
    }

    const NAV = [
        { id: 'liga', label: 'LIGA ⚽' },
        { id: 'zawody', label: 'ZAWODY 🏁' },
        { id: 'ranking', label: 'RANKING 📊' },
        { id: 'stats', label: 'STATYSTYKI 📈' },
        { id: 'rules', label: 'REGULAMIN 📜' },
        { divider: true, admin: true },
        { id: 'admin', label: 'PANEL ADMINA ⚙️', admin: true },
    ];
    function navFor(view) { return { season: 'liga', rounds: 'liga', round: 'liga', zawody: 'zawody', event: 'zawody', ranking: 'ranking', stats: 'stats', rules: 'rules', admin: 'admin' }[view] || ''; }

    function renderLeft() {
        const nick = (typeof playerNickname !== 'undefined' && playerNickname) ? esc(playerNickname) : 'GRACZ';
        const badge = (typeof getMiniClubBadge === 'function' && typeof userStats !== 'undefined' && userStats && userStats.favoriteClub) ? getMiniClubBadge(userStats.favoriteClub) : '';
        const sc = state && state.myScore;
        const place = rankData && rankData.myRank ? rankData.myRank : '-';
        screen.querySelector('#typerCard').innerHTML = `
            <span class="typer-card-nick">${nick}${badge}</span>
            <div class="typer-card-stats">
                <div><span>Punkty</span><b style="color:#00ff66">${sc ? (sc.total || 0) : 0}</b></div>
                <div><span>Miejsce</span><b>${place}</b></div>
                <div><span>Pula TOP 3</span><b style="color:#f39c12">${state ? state.prize : 50} zł</b></div>
            </div>`;
        const active = navFor(currentView);
        screen.querySelector('#typerNav').innerHTML = NAV.filter((n) => !n.admin || (state && state.isAdmin)).map((n) => n.divider
            ? '<div class="nav-divider"></div>'
            : `<div class="nav-item"><div class="nav-main${n.id === active ? ' typer-nav-active' : ''}" data-go="${n.id}"><i>${n.label}</i></div></div>`).join('');
        screen.querySelectorAll('#typerNav [data-go]').forEach((el) => el.addEventListener('click', () => {
            const v = el.dataset.go;
            if (v === 'liga') guardedGo('rounds'); else if (v === 'zawody') guardedGo('zawody'); else go(v);
        }));
    }

    async function refresh() {
        const res = await call('typerGetState');
        state = res;
        serverOffset = res.now - Date.now();
        return res;
    }

    async function loadRank(kind) {
        const res = await call('typerGetRanking', { kind: kind || 'total' });
        let place = 0, shown = 0, last = null, mine = null;
        res.rows.forEach((r) => {
            if (r.isAdmin) return;
            shown++;
            if (r.value !== last) { place = shown; last = r.value; }
            if (r.isMe) mine = place;
        });
        if ((kind || 'total') === 'total') rankData = { rows: res.rows, participants: res.participants, prize: res.prize, myRank: mine, at: Date.now() };
        return res;
    }

    async function openTyper() {
        ensureScreen();
        if (!previousMenuDisplays) {
            previousMenuDisplays = ['mainMenuContainer', 'desktopMainMenu'].map((id) => document.getElementById(id)).filter(Boolean).map((menu) => ({ menu, display: menu.style.display }));
        }
        previousMenuDisplays.forEach(({ menu }) => { menu.style.display = 'none'; });
        screen.style.display = 'flex';
        window.scrollTo(0, 0);
        setTitle('TYPER', false);
        body().innerHTML = '<div class="typer-loading">Ładowanie...</div>';
        try { await refresh(); go('home'); }
        catch (e) { body().innerHTML = `<div class="typer-error">${esc(errText(e))}</div>`; }
    }
    function closeTyper() {
        if (!screen) return;
        screen.style.display = 'none';
        (previousMenuDisplays || []).forEach(({ menu, display }) => { menu.style.display = display; });
        previousMenuDisplays = null;
        window.scrollTo(0, 0);
    }

    function go(view, arg) {
        currentView = view; viewArg = arg || null;
        renderLeft();
        const fn = { home: viewHome, rules: viewRules, season: viewSeason, rounds: viewRounds, round: viewRound, zawody: viewZawody, event: viewEvent, ranking: viewRanking, stats: viewStats, admin: viewAdmin }[view];
        if (fn) fn();
        body().scrollTop = 0;
    }

    // wejście do typowania wymaga konta Google i akceptacji regulaminu
    function guardedGo(view, arg) {
        if (!state.isAdmin && state.provider !== 'google.com') {
            currentView = view; renderLeft(); setTitle('TYPER', true);
            body().innerHTML = '<div class="typer-empty">Aby wziąć udział w Typerze, zaloguj się kontem Google (Profil → Zaloguj przez Google).</div>';
            return;
        }
        if (!state.accepted) { go('rules', { next: view, nextArg: arg }); return; }
        go(view, arg);
    }

    const participantsLine = (n, reg) => `uczestników: <b>${n}</b> (min. ${state.minRounds} typowane kolejki/zawody)${reg !== undefined ? ` · zarejestrowanych: ${reg}` : ''}`;

    // ---------- strona główna trybu ----------
    function viewHome() {
        setTitle('TYPER – START', false);
        const c = state.config;
        const seasonOpen = nowMs() <= c.seasonDeadline && !c.seasonFinalized;
        const upLeague = state.rounds.filter((r) => !r.resultsEntered && nowMs() <= r.deadline).map((r) => ({ kind: 'round', id: r.id, label: `${LEAGUE_LABELS[r.league]} · kolejka ${r.number}`, deadline: r.deadline }));
        const upEvents = state.events.filter((e) => !e.resultsEntered && nowMs() <= e.deadline).map((e) => ({ kind: 'event', id: e.id, label: e.kind === 'round' ? `${seriesName(e.series)} · ${e.name}` : e.name, deadline: e.deadline }));
        const upcoming = upLeague.concat(upEvents).sort((a, b) => a.deadline - b.deadline)[0];
        const discord = state.discord && state.discord.linked
            ? `Discord: połączono${state.discord.username ? ' (' + esc(state.discord.username) + ')' : ''} ✔`
            : 'Zalecane: połącz konto Discord w profilu (łatwiejszy kontakt w sprawie nagrody).';
        body().innerHTML = `
            <div class="typer-prize">💰 Pula nagród dla TOP 3: <b>${state.prize} zł</b><br>${participantsLine(state.participants, state.registered)}<br><small>50 os. → 100 zł, 100 os. → 200 zł (maksimum)</small></div>
            ${state.accepted ? '' : '<div class="typer-warn">Przed typowaniem zaakceptuj regulamin. <button class="typer-small" id="homeRules" type="button">Czytaj regulamin</button></div>'}
            <div class="typer-home-grid">
                <section class="typer-tile">
                    <h3>NAJBLIŻSZE TYPOWANIE</h3>
                    ${upcoming
                        ? `<div class="typer-upcoming-league">${esc(upcoming.label)}</div>
                           <div class="typer-hint">Do ${fmtDate(upcoming.deadline)} · pozostało ${fmtLeft(upcoming.deadline)}</div>
                           <button class="typer-save" id="homeNext" type="button">PRZEJDŹ DO TYPOWANIA</button>`
                        : '<div class="typer-empty">Brak otwartych kolejek i zawodów do typowania.</div>'}
                </section>
                <section class="typer-tile">
                    <h3>TABELE SEZONU (LIGA)</h3>
                    <div class="typer-upcoming-league">Sezon ${esc(c.seasonName)}</div>
                    <div class="typer-hint">${seasonOpen ? `Do ${fmtDate(c.seasonDeadline)} · pozostało ${fmtLeft(c.seasonDeadline)}` : 'Typowanie sezonu zamknięte'}</div>
                    <button class="typer-save" id="homeSeason" type="button">${seasonOpen ? 'USTAW TABELĘ' : 'ZOBACZ SWÓJ TYP'}</button>
                </section>
            </div>
            <section class="typer-tile" style="margin-top:12px">
                <h3>AKTUALNA TABELA TYPERA</h3>
                <div id="homeRank"><div class="typer-loading">Ładowanie tabeli...</div></div>
            </section>
            <div class="typer-hint" style="margin-top:12px">${discord}</div>`;
        const nx = body().querySelector('#homeNext'); if (nx) nx.addEventListener('click', () => guardedGo(upcoming.kind === 'round' ? 'round' : 'event', upcoming.id));
        body().querySelector('#homeSeason').addEventListener('click', () => guardedGo('season'));
        const ru = body().querySelector('#homeRules'); if (ru) ru.addEventListener('click', () => go('rules'));
        loadRank('total').then((res) => {
            renderLeft();
            let place = 0, shown = 0, last = null; const rows = [];
            for (const row of res.rows) {
                if (!row.isAdmin) { if (shown >= 5) break; shown++; if (row.value !== last) { place = shown; last = row.value; } }
                rows.push(`<tr class="${row.isAdmin ? 'admin' : (row.isMe ? 'me' : '')}"><td>${row.isAdmin ? '–' : place}</td><td class="nick">${esc(row.nick)}${row.isAdmin ? ' <small>(admin)</small>' : ''}</td><td><b>${row.value}</b></td></tr>`);
            }
            const el = body().querySelector('#homeRank'); if (!el) return;
            el.innerHTML = `<table class="typer-table"><thead><tr><th>#</th><th>Nick</th><th>Pkt</th></tr></thead><tbody>${rows.join('') || '<tr><td colspan="3">Brak wyników.</td></tr>'}</tbody></table><button class="typer-small" id="homeFull" type="button" style="margin-top:8px">Pełny ranking →</button>`;
            el.querySelector('#homeFull').addEventListener('click', () => go('ranking'));
        }).catch((e) => { const el = body().querySelector('#homeRank'); if (el) el.innerHTML = `<div class="typer-error">${esc(errText(e))}</div>`; });
    }

    // ---------- regulamin ----------
    function rulesHtml() {
        const c = state.config;
        const sc = c.scoring;
        return `
        <div class="typer-rules">
        <h3>REGULAMIN TYPERA SPEEDWAY GUESSR (wersja ${esc(state.rulesVersion)})</h3>
        <h4>1. Postanowienia ogólne</h4>
        <p>1.1. Typer Speedway Guessr („Typer”) to <b>bezpłatna</b> zabawa towarzyska polegająca na przewidywaniu wyników rozgrywek i zawodów żużlowych, dostępna w grze Speedway Guessr („Gra”).</p>
        <p>1.2. Organizatorem i administratorem danych osobowych jest ${esc(ORGANIZER)}, twórca Gry występujący także pod pseudonimem CZIPSOL („Organizator”). Kontakt: <b>${CONTACT_EMAIL}</b>.</p>
        <p>1.3. Udział w Typerze jest dobrowolny i <b>niczego nie kosztuje</b>: nie ma opłat, wpisowego, zakładów pieniężnych ani płatnych funkcji zwiększających szanse. Typer nie jest grą losową, zakładem wzajemnym ani grą hazardową; o wyniku decyduje wiedza i umiejętność przewidywania uczestnika.</p>
        <p>1.4. Typer nie jest związany z ligami, klubami, organizatorami zawodów ani zawodnikami, a nazwy i oznaczenia użyto wyłącznie w celach informacyjnych.</p>
        <h4>2. Warunki uczestnictwa</h4>
        <p>2.1. Aby wziąć udział, należy być <b>zalogowanym za pomocą konta Google</b>. Jedna osoba może posiadać <b>jedno</b> konto uczestnika. Zalecane jest dodatkowe połączenie konta Discord w profilu gracza, co ułatwia kontakt z laureatami.</p>
        <p>2.2. Osoba niepełnoletnia może uczestniczyć za zgodą rodzica lub opiekuna prawnego, który odbiera ewentualną nagrodę.</p>
        <p>2.3. Uczestnik akceptuje niniejszy Regulamin przed oddaniem pierwszego typu. Administratorzy Gry mogą typować, lecz nie są klasyfikowani i nie mogą wygrać nagród.</p>
        <h4>3. Liga: typowanie sezonu</h4>
        <p>3.1. Przed sezonem uczestnik typuje <b>końcową kolejność wszystkich drużyn</b> w każdej z lig: PGE Ekstraliga, Metalkas 2. Ekstraliga oraz KLŻ (po zakończeniu fazy zasadniczej, play-offów i play-downów).</p>
        <p>3.2. Typy sezonu można składać i zmieniać do <b>${fmtDate(c.seasonDeadline)}</b>. Po tym terminie są zamknięte.</p>
        <p>3.3. Za każdą drużynę umieszczoną na <b>dokładnie tym miejscu</b>, które zajmie w końcowej tabeli, uczestnik otrzymuje <b>${sc.seasonExact} pkt</b>.</p>
        <p>3.4. Lista drużyn może ulec zmianie, np. po wycofaniu klubu z rozgrywek (dotyczy zwłaszcza KLŻ). Typ w takiej lidze staje się nieaktualny; uczestnik powinien go zaktualizować do końca terminu, a typ nieaktualny nie przynosi punktów za nieistniejące pozycje.</p>
        <h4>4. Liga: typowanie kolejek</h4>
        <p>4.1. Dla wybranych kolejek lig uczestnik typuje wszystkie mecze kolejki (zwykle 4 pary). Typy można składać i zmieniać do terminu podanego przy kolejce, zwykle do <b>23:59:59 dnia poprzedzającego pierwszy mecz</b> kolejki.</p>
        <p>4.2. W każdym meczu uczestnik wpisuje <b>dokładny wynik</b> (liczba punktów obu drużyn, 0-90). Po wpisaniu wyniku jednej drużyny system jednorazowo podpowiada wynik drugiej do sumy 90; uczestnik może go dowolnie zmienić.</p>
        <p>4.3. Dodatkowo uczestnik wskazuje <b>lidera każdej z drużyn</b> w danym meczu oraz, jeśli Organizator przygotował, odpowiada na pytanie <b>TAK/NIE</b>. Liderem jest zawodnik z największą liczbą punktów zdobytych w biegach meczu, <b>bez punktów bonusowych</b>; jeśli kilku zawodników ma tyle samo punktów, liderami są wszyscy.</p>
        <h4>5. Liga: punktacja kolejek</h4>
        <p>5.1. Dokładny wynik meczu: <b>${sc.roundExact} pkt</b>. Trafiony zwycięzca (bez dokładnego wyniku): <b>${sc.roundWinner} pkt</b>. Trafiony remis: <b>${sc.roundDraw} pkt</b> łącznie; punkty za remis <b>nie sumują się</b> z punktami za dokładny wynik (np. dla 45:45 przysługuje ${sc.roundDraw} pkt, a nie ${sc.roundDraw + sc.roundExact} pkt).</p>
        <p>5.2. Trafiony lider drużyny: <b>${sc.leader} pkt</b> za każdego. Poprawna odpowiedź na pytanie TAK/NIE: <b>${sc.question} pkt</b>.</p>
        <p>5.3. Wyniki, liderów i odpowiedzi wprowadza Organizator na podstawie oficjalnych wyników i protokołów meczowych. Wprowadzone dane są ostateczne, z zastrzeżeniem korekty oczywistych błędów.</p>
        <p>5.4. <b>Przełożony mecz:</b> typy na ten mecz pozostają zablokowane od pierwotnego terminu kolejki (nie można ich zmieniać), a punkty doliczane są po rozegraniu meczu. <b>Walkower lub mecz odwołany:</b> punkty za ten mecz (wynik, lider, pytanie) nie są przyznawane.</p>
        <h4>6. Zawody indywidualne (SGP, SEC, SGP2, turnieje)</h4>
        <p>6.1. <b>Rundy serii SGP, SEC i SGP2:</b> uczestnik typuje trzech zawodników na podium rundy (1., 2. i 3. miejsce). Za zawodnika na <b>dokładnie typowanym miejscu</b> przysługuje <b>${sc.podiumRoundExact} pkt</b>, a za zawodnika, który stanął na podium, ale na innym miejscu, <b>${sc.podiumRoundOther} pkt</b>.</p>
        <p>6.2. <b>Podium sezonu</b> w tych seriach typuje się przed pierwszą rundą (termin podaje Organizator): <b>${sc.podiumSeasonExact} pkt</b> za dokładne miejsce na podium klasyfikacji generalnej i <b>${sc.podiumSeasonOther} pkt</b> za zawodnika, który znalazł się na podium na innym miejscu.</p>
        <p>6.3. <b>Turnieje jednorazowe</b> (np. memoriały): uczestnik typuje zwycięzcę, za trafienie przysługuje <b>${sc.tournamentWinner} pkt</b>.</p>
        <p>6.4. Typy zawodów można składać i zmieniać do <b>23:59:59 dnia poprzedzającego</b> zawody, chyba że Organizator poda inny termin.</p>
        <p>6.5. O wyniku zawodów decyduje klasyfikacja po ostatnim biegu; jeśli zawody mają finały lub biegi dodatkowe, podium albo zwycięzcę ustala Organizator na podstawie oficjalnych wyników.</p>
        <p>6.6. Jeśli zawodnik wycofa się lub nie wystartuje, Organizator może (a) ogłosić zmianę na Discordzie i ponownie otworzyć typowanie albo (b) uznać, że typ na tego zawodnika nie przynosi punktów. Wycofany zawodnik nie może być już wybrany.</p>
        <h4>7. Ranking i terminy</h4>
        <p>7.1. <b>Ranking ogólny</b> to suma punktów ze wszystkich rozgrywek i zawodów i tylko on decyduje o nagrodach. Rankingi kategorii (Mecze, Liderzy, Tabele sezonu, SGP, SEC, SGP2, Turnieje) mają charakter informacyjny i <b>nie mają osobnych nagród</b>. Konta administratorów są widoczne w rankingach, ale nie zajmują w nich miejsc.</p>
        <p>7.2. W razie równej liczby punktów uczestnicy zajmują to samo miejsce, a nagrody za zajęte miejsca sumuje się i dzieli równo.</p>
        <p>7.3. W razie zmiany terminarza (przełożenie, odwołanie meczu lub zawodów) Organizator może zmienić terminy lub zasady rozliczenia i poinformuje o tym w Grze lub na Discordzie.</p>
        <h4>8. Nagrody</h4>
        <p>8.1. Pula nagród dla <b>trzech najlepszych uczestników</b> rankingu ogólnego wynosi <b>50 zł</b>. Pula rośnie wraz z liczbą uczestników: <b>przy 50 uczestnikach 100 zł, przy 100 uczestnikach 200 zł</b> (kwota maksymalna). Uczestnikiem do celów puli jest osoba, która typowała w co najmniej <b>${state.minRounds} kolejkach lub zawodach</b> (nie liczą się typy tabeli sezonu).</p>
        <p>8.2. Podział puli między miejsca 1-3: 50% / 30% / 20%.</p>
        <p>8.3. Dodatkowo, po zakończeniu sezonu: miejsca 1-3 otrzymują rangę na Discordzie, ramkę profilu i odznakę w Grze, a miejsca 4-10 odznakę TOP 10 w profilu i na Discordzie.</p>
        <p>8.4. Nagrody pieniężne wypłacane są po zakończeniu sezonu w formie ustalonej z laureatem (np. przelew). Laureat kontaktowany jest przez Google/Discord lub e-mail i ma 14 dni na odpowiedź, po czym nagroda przechodzi na kolejną osobę klasyfikacji. Ewentualne obowiązki podatkowe wynikają z obowiązujących przepisów.</p>
        <h4>9. Zasady fair play</h4>
        <p>9.1. Zabronione jest korzystanie z wielu kont, botów, skryptów i ingerowanie w działanie Gry. Organizator może wykluczyć uczestnika naruszającego Regulamin i usunąć jego typy oraz punkty.</p>
        <p>9.2. Pseudonimy nie mogą być wulgarne, obraźliwe ani naruszać praw osób trzecich.</p>
        <h4>10. Dane osobowe</h4>
        <p>10.1. Administratorem danych jest ${esc(ORGANIZER)} (kontakt: ${CONTACT_EMAIL}). Organizator przetwarza pseudonim, identyfikator konta Google oraz (opcjonalnie) nazwę konta Discord wyłącznie w celu prowadzenia Typera, rankingu i kontaktu z laureatami, zgodnie z Polityką Prywatności Gry (RODO). Nick i punkty są widoczne w rankingu.</p>
        <p>10.2. Uczestnik może żądać dostępu do danych, ich sprostowania lub usunięcia (co oznacza rezygnację z udziału) pod adresem ${CONTACT_EMAIL}.</p>
        <h4>11. Odpowiedzialność i postanowienia końcowe</h4>
        <p>11.1. Organizator dokłada starań, aby Typer działał nieprzerwanie, lecz nie odpowiada za przerwy techniczne, błędy w danych źródłowych ani czynniki niezależne od Organizatora.</p>
        <p>11.2. Reklamacje można zgłaszać na ${CONTACT_EMAIL} w ciągu 14 dni od publikacji wyników danego etapu.</p>
        <p>11.3. Regulamin może być zmieniany; zmiany wymagają ponownej akceptacji przed kolejnym typowaniem. W sprawach nieuregulowanych stosuje się prawo polskie.</p>
        </div>`;
    }

    function viewRules() {
        setTitle('REGULAMIN TYPERA', true);
        const arg = viewArg || {};
        const needAccept = !state.accepted && (state.isAdmin || state.provider === 'google.com');
        const footer = state.accepted ? '<div class="typer-info">Regulamin został przez Ciebie zaakceptowany ✔</div>'
            : (needAccept
                ? '<label class="typer-check typer-accept"><input type="checkbox" id="typerAcceptChk"> Przeczytałem(-am) i akceptuję Regulamin Typera</label><button class="typer-save" id="typerAcceptBtn" disabled>AKCEPTUJĘ I PRZECHODZĘ DALEJ</button>'
                : '<div class="typer-empty">Aby wziąć udział, zaloguj się kontem Google.</div>');
        body().innerHTML = rulesHtml() + footer;
        const chk = body().querySelector('#typerAcceptChk'), btn = body().querySelector('#typerAcceptBtn');
        if (chk) chk.addEventListener('change', () => { btn.disabled = !chk.checked; });
        if (btn) btn.addEventListener('click', async () => {
            btn.disabled = true;
            try {
                await call('typerAcceptRules', { version: state.rulesVersion });
                state.accepted = true; toast('Regulamin zaakceptowany ✔', 'success');
                go(arg.next || 'home', arg.nextArg);
            } catch (e) { toast(errText(e), 'error'); btn.disabled = false; }
        });
    }

    // ---------- LIGA ----------
    function ligaTabs(active) {
        return `<div class="typer-tabs"><button class="typer-tab${active === 'rounds' ? ' active' : ''}" data-liga="rounds">KOLEJKI</button><button class="typer-tab${active === 'season' ? ' active' : ''}" data-liga="season">TABELA SEZONU</button></div>`;
    }
    const wireLiga = () => body().querySelectorAll('[data-liga]').forEach((b) => b.addEventListener('click', () => go(b.dataset.liga)));

    function viewSeason() {
        setTitle('LIGA · TABELA SEZONU', true);
        const c = state.config;
        const leagues = LEAGUE_ORDER.filter((l) => (c.teams[l] || []).length);
        const open = nowMs() <= c.seasonDeadline && !c.seasonFinalized;
        let html = ligaTabs('season') + `<div class="typer-info">Sezon <b>${esc(c.seasonName)}</b>. Typujesz <b>końcową kolejność</b> drużyn po całym sezonie (zasadnicza + play-offy + play-downy). Za każdą drużynę na dokładnym miejscu: <b>${c.scoring.seasonExact} pkt</b>.<br>${open ? `Czas na typowanie: do <b>${fmtDate(c.seasonDeadline)}</b> (za ${fmtLeft(c.seasonDeadline)}).` : 'Typowanie sezonu jest zamknięte.'}</div>`;
        if (open) html += '<div class="typer-hint">Chwyć ⠿ i przeciągnij drużynę na wybrane miejsce (lub użyj strzałek).</div>';
        leagues.forEach((l) => {
            const names = c.teams[l].map((x) => x.name);
            const mine = state.mySeason && state.mySeason[l];
            const valid = mine && mine.length === names.length && mine.every((x) => names.includes(x));
            const stale = state.mySeason && state.mySeason[l] && !valid;
            const order = valid ? mine : names;
            const actual = c.seasonFinalized && c.finalStandings ? c.finalStandings[l] : null;
            html += `<div class="typer-league"><h3>${esc(LEAGUE_LABELS[l])}${l === 'klz' ? ' <small>(lista drużyn może się zmienić)</small>' : ''}</h3>${stale ? '<div class="typer-warn">⚠️ Lista drużyn się zmieniła - zaktualizuj swój typ i zapisz.</div>' : ''}${listHtml(l, order, c.teams[l], !open, actual)}</div>`;
        });
        if (open) html += '<button class="typer-save" id="typerSaveSeason">ZAPISZ TYPY</button>';
        body().innerHTML = html;
        wireLiga();
        body().querySelectorAll('.typer-sortable').forEach((ul) => makeSortable(ul));
        const save = body().querySelector('#typerSaveSeason');
        if (save) save.addEventListener('click', async () => {
            const picks = {};
            body().querySelectorAll('.typer-sortable').forEach((ul) => { picks[ul.dataset.league] = readOrder(ul); });
            save.disabled = true;
            try { await call('typerSubmitSeason', { picks }); state.mySeason = picks; toast('Zapisano typy sezonu ✔', 'success'); }
            catch (e) { toast(errText(e), 'error'); }
            save.disabled = false;
        });
    }

    function viewRounds() {
        setTitle('LIGA · KOLEJKI', true);
        const leagues = LEAGUE_ORDER.filter((l) => state.rounds.some((r) => r.league === l));
        if (!leagues.length) { body().innerHTML = ligaTabs('rounds') + '<div class="typer-empty">Organizator nie dodał jeszcze żadnych kolejek.</div>'; wireLiga(); return; }
        if (!roundLeague || !leagues.includes(roundLeague)) roundLeague = leagues[0];
        const tabs = leagues.map((l) => `<button class="typer-tab${l === roundLeague ? ' active' : ''}" data-league="${l}">${esc(LEAGUE_LABELS[l])}</button>`).join('');
        const list = state.rounds.filter((r) => r.league === roundLeague).map((r) => {
            const open = nowMs() <= r.deadline;
            const picked = state.myRounds[r.id] ? Object.keys(state.myRounds[r.id]).length : 0;
            const pts = state.myRoundPoints[r.id];
            const status = r.resultsEntered ? `Wyniki${pts ? ` · ${pts.pts} pkt` : ''}` : (open ? `Otwarta (za ${fmtLeft(r.deadline)})` : 'Zamknięta');
            return `<button class="typer-round-card ${open ? 'open' : 'closed'}" data-round="${r.id}"><b>Kolejka ${r.number}</b><span>${esc(status)}</span><small>Termin: ${fmtDate(r.deadline)} · Typy: ${picked}/${r.matches.length}</small></button>`;
        }).join('');
        body().innerHTML = ligaTabs('rounds') + `<div class="typer-tabs">${tabs}</div><div class="typer-rounds">${list}</div>`;
        wireLiga();
        body().querySelectorAll('[data-league]').forEach((b) => b.addEventListener('click', () => { roundLeague = b.dataset.league; viewRounds(); }));
        body().querySelectorAll('[data-round]').forEach((b) => b.addEventListener('click', () => go('round', b.dataset.round)));
    }

    function partsText(pick, res) {
        if (!pick) return '<span class="typer-dim">Brak typu</span>';
        const bits = [];
        if (pick.h !== undefined) bits.push(`wynik ${pick.h}:${pick.a} ${res.score ? `<b class="ok">+${res.score}</b>` : '<span class="bad">0</span>'}`);
        if (pick.hl) bits.push(`lider gosp. ${esc(pick.hl)} ${res.leaderHome ? '<b class="ok">+1</b>' : '<span class="bad">0</span>'}`);
        if (pick.al) bits.push(`lider gości ${esc(pick.al)} ${res.leaderAway ? '<b class="ok">+1</b>' : '<span class="bad">0</span>'}`);
        if (pick.q) bits.push(`pytanie: ${pick.q === 'yes' ? 'TAK' : 'NIE'} ${res.question ? '<b class="ok">+1</b>' : '<span class="bad">0</span>'}`);
        return bits.join(' · ') + ` &nbsp;=&nbsp; <b>${res.total} pkt</b>`;
    }

    function viewRound() {
        const round = state.rounds.find((r) => r.id === viewArg);
        if (!round) { go('rounds'); return; }
        setTitle(`${esc(LEAGUE_LABELS[round.league])} · KOLEJKA ${round.number}`, true);
        const open = nowMs() <= round.deadline;
        const mine = state.myRounds[round.id] || {};
        const pts = state.myRoundPoints[round.id];
        const cards = round.matches.map((m) => {
            const pick = mine[m.id] || {};
            const played = m.homeScore !== null && m.awayScore !== null;
            const res = pts && pts.matches[m.id];
            const rosterSel = (cls, riders, val) => `<select class="${cls}" ${open ? '' : 'disabled'}><option value="">- wybierz lidera -</option>${riders.map((r) => `<option value="${esc(r)}" ${val === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>`;
            const statusNote = m.status === 'void' ? '<div class="typer-warn">Mecz nie liczy się do punktacji (walkower / odwołany).</div>' : (m.status === 'postponed' ? '<div class="typer-hint">Mecz przełożony - punkty zostaną doliczone po jego rozegraniu (typy zablokowane).</div>' : '');
            const result = (played || m.homeLeaders.length || m.awayLeaders.length || m.answer)
                ? `<div class="typer-actual">Wynik: <b>${played ? m.homeScore + ':' + m.awayScore : '-'}</b>${m.homeLeaders.length ? ` · lider gosp.: ${esc(m.homeLeaders.join(', '))}` : ''}${m.awayLeaders.length ? ` · lider gości: ${esc(m.awayLeaders.join(', '))}` : ''}${m.answer ? ` · odpowiedź: ${m.answer === 'yes' ? 'TAK' : 'NIE'}` : ''}</div>` : '';
            return `<div class="typer-match" data-id="${m.id}" data-auto="${pick.h !== undefined ? 'done' : ''}">
                <div class="typer-teams"><span><b>${esc(m.homeShort || m.home)}</b><small>${esc(m.home)}</small></span><i>vs</i><span><b>${esc(m.awayShort || m.away)}</b><small>${esc(m.away)}</small></span></div>
                ${statusNote}
                <div class="typer-scoreinputs">
                    <input class="ty-h" type="number" min="0" max="90" inputmode="numeric" list="typerScoreList" value="${pick.h !== undefined ? pick.h : ''}" ${open ? '' : 'disabled'}>
                    <b>:</b>
                    <input class="ty-a" type="number" min="0" max="90" inputmode="numeric" list="typerScoreList" value="${pick.a !== undefined ? pick.a : ''}" ${open ? '' : 'disabled'}>
                </div>
                ${m.homeRiders.length || m.awayRiders.length ? `<div class="typer-leaders"><label>Lider ${esc(m.homeShort || 'gosp.')}${rosterSel('ty-hl', m.homeRiders, pick.hl)}</label><label>Lider ${esc(m.awayShort || 'gości')}${rosterSel('ty-al', m.awayRiders, pick.al)}</label></div>` : ''}
                ${m.question ? `<div class="typer-question"><span>${esc(m.question)}</span><div class="yn">${['yes', 'no'].map((v) => `<button type="button" class="typer-pick${pick.q === v ? ' sel' : ''}" data-q="${v}" ${open ? '' : 'disabled'}>${v === 'yes' ? 'TAK' : 'NIE'}</button>`).join('')}</div></div>` : ''}
                ${result}
                ${res ? `<div class="typer-breakdown">${partsText(mine[m.id], res)}</div>` : ''}
            </div>`;
        }).join('');
        const scoreList = '<datalist id="typerScoreList">' + Array.from({ length: 51 }, (_, i) => `<option value="${i + 20}">`).join('') + '</datalist>';
        const sc = state.config.scoring;
        body().innerHTML = `<div class="typer-info">${open ? `Typowanie do <b>${fmtDate(round.deadline)}</b> (za ${fmtLeft(round.deadline)}).` : 'Typowanie tej kolejki jest zamknięte.'} ${pts ? `<br>Twoje punkty w kolejce: <b>${pts.pts}</b>.` : ''}<br><small>Dokładny wynik ${sc.roundExact} pkt · zwycięzca ${sc.roundWinner} pkt · remis ${sc.roundDraw} pkt · lider (bez bonusów) ${sc.leader} pkt · pytanie ${sc.question} pkt. Wpisz wynik jednej drużyny, a druga uzupełni się do 90 (raz; możesz zmienić).</small></div>${cards}${scoreList}${open ? '<button class="typer-save" id="typerSaveRound">ZAPISZ TYPY KOLEJKI</button>' : ''}`;

        // auto-uzupełnienie drugiej drużyny: działa tylko raz na mecz
        body().querySelectorAll('.typer-match').forEach((card) => {
            const h = card.querySelector('.ty-h'), a = card.querySelector('.ty-a');
            const fill = (src, dst) => {
                if (card.dataset.auto === 'done') return;
                const v = parseInt(src.value, 10);
                if (!Number.isInteger(v) || v < 0 || v > 90 || dst.value !== '') return;
                dst.value = String(90 - v);
                card.dataset.auto = 'done';
            };
            h.addEventListener('change', () => fill(h, a));
            a.addEventListener('change', () => fill(a, h));
            card.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
                card.querySelectorAll('[data-q]').forEach((x) => x.classList.toggle('sel', x === b));
                card.dataset.q = b.dataset.q;
            }));
            const selQ = card.querySelector('[data-q].sel'); if (selQ) card.dataset.q = selQ.dataset.q;
        });

        const save = body().querySelector('#typerSaveRound');
        if (save) save.addEventListener('click', async () => {
            const picks = {};
            let bad = false;
            body().querySelectorAll('.typer-match').forEach((card) => {
                const p = {};
                const hv = card.querySelector('.ty-h').value, av = card.querySelector('.ty-a').value;
                if (hv !== '' || av !== '') {
                    if (hv === '' || av === '') { bad = true; return; }
                    p.h = Number(hv); p.a = Number(av);
                }
                const hl = card.querySelector('.ty-hl'), al = card.querySelector('.ty-al');
                if (hl && hl.value) p.hl = hl.value;
                if (al && al.value) p.al = al.value;
                if (card.dataset.q) p.q = card.dataset.q;
                if (Object.keys(p).length) picks[card.dataset.id] = p;
            });
            if (bad) { toast('Przy każdym meczu wpisz wynik obu drużyn', 'error'); return; }
            save.disabled = true;
            try { await call('typerSubmitRound', { roundId: round.id, picks }); state.myRounds[round.id] = picks; toast('Zapisano typy kolejki ✔', 'success'); }
            catch (e) { toast(errText(e), 'error'); }
            save.disabled = false;
        });
    }

    // ---------- ZAWODY (SGP / SEC / SGP2 / turnieje) ----------
    function zawodyTabs(active) {
        const tabs = SERIES_IDS.map((id) => [id, seriesName(id)]).concat([['tournaments', 'TURNIEJE']]);
        return `<div class="typer-tabs">${tabs.map(([k, l]) => `<button class="typer-tab${k === active ? ' active' : ''}" data-z="${k}">${esc(String(l).toUpperCase())}</button>`).join('')}</div>`;
    }
    function eventCard(e) {
        const open = nowMs() <= e.deadline;
        const picked = !!state.myEvents[e.id];
        const pts = state.myEventPoints[e.id];
        const status = e.resultsEntered ? `Wynik${pts !== undefined ? ` · ${pts} pkt` : ''}` : (open ? `Otwarte (za ${fmtLeft(e.deadline)})` : 'Zamknięte');
        return `<button class="typer-round-card ${open ? 'open' : 'closed'}" data-event="${e.id}"><b>${esc(e.name)}</b><span>${esc(status)}</span><small>${e.date ? fmtDate(e.date) + ' · ' : ''}Termin typów: ${fmtDate(e.deadline)} · ${picked ? 'Twój typ zapisany ✔' : 'brak typu'}</small></button>`;
    }
    function viewZawody() {
        setTitle('ZAWODY 🏁', false);
        const sc = state.config.scoring;
        let html = zawodyTabs(zTab);
        if (zTab === 'tournaments') {
            const list = state.events.filter((e) => e.kind === 'tournament').map(eventCard).join('');
            html += `<div class="typer-info">Turnieje jednorazowe: typujesz <b>zwycięzcę</b>, za trafienie <b>${sc.tournamentWinner} pkt</b>.</div><div class="typer-rounds">${list || '<div class="typer-empty">Brak turniejów. Organizator doda je tutaj.</div>'}</div>`;
        } else {
            const s = state.config.series[zTab];
            const open = s.seasonDeadline !== null && nowMs() <= s.seasonDeadline && !s.finalized;
            const mine = state.mySeriesPodiums[zTab] || null;
            const pod = s.podium;
            const spts = pod && mine ? [0, 1, 2].reduce((t, i) => t + (mine[i] && pod[i] === mine[i] ? sc.podiumSeasonExact : (mine[i] && pod.includes(mine[i]) ? sc.podiumSeasonOther : 0)), 0) : null;
            html += `<section class="typer-tile">
                <h3>PODIUM SEZONU · ${esc(s.name)}</h3>
                <div class="typer-hint">${s.riders.length ? '' : 'Lista zawodników zostanie dodana przez Organizatora. '}${s.seasonDeadline === null ? 'Termin typowania zostanie ogłoszony.' : (open ? `Do ${fmtDate(s.seasonDeadline)} · pozostało ${fmtLeft(s.seasonDeadline)}` : 'Typowanie podium sezonu zamknięte.')} Dokładne miejsce ${sc.podiumSeasonExact} pkt, zawodnik na podium na innym miejscu ${sc.podiumSeasonOther} pkt.</div>
                ${s.riders.length ? podiumSelectsHtml('sp', s.riders, s.withdrawn, mine, !open) : ''}
                ${pod ? `<div class="typer-actual">Końcowe podium: <b>${pod.map((x, i) => ['🥇', '🥈', '🥉'][i] + ' ' + esc(x)).join('  ')}</b>${spts !== null ? ` · Twoje punkty: <b>${spts}</b>` : ''}</div>` : ''}
                ${open && s.riders.length ? '<button class="typer-save" id="saveSeriesPodium" type="button">ZAPISZ PODIUM SEZONU</button>' : ''}
            </section>
            <div class="typer-editor-title" style="margin-top:14px">RUNDY (${esc(s.name)})</div>
            <div class="typer-info"><small>Typujesz podium rundy: dokładne miejsce <b>${sc.podiumRoundExact} pkt</b>, zawodnik na podium na innym miejscu <b>${sc.podiumRoundOther} pkt</b>.</small></div>
            <div class="typer-rounds">${state.events.filter((e) => e.kind === 'round' && e.series === zTab).map(eventCard).join('') || '<div class="typer-empty">Brak rund. Organizator doda je tutaj.</div>'}</div>`;
        }
        body().innerHTML = html;
        body().querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => { zTab = b.dataset.z; viewZawody(); }));
        body().querySelectorAll('[data-event]').forEach((b) => b.addEventListener('click', () => go('event', b.dataset.event)));
        const sp = body().querySelector('#saveSeriesPodium');
        if (sp) {
            const read = wirePodiumSelects(body(), 'sp');
            sp.addEventListener('click', async () => {
                const podium = read();
                if (podium.some((x) => !x)) { toast('Wybierz trzech zawodników', 'error'); return; }
                sp.disabled = true;
                try { await call('typerSubmitSeriesPodium', { seriesId: zTab, podium }); state.mySeriesPodiums[zTab] = podium; toast('Zapisano podium sezonu ✔', 'success'); }
                catch (e) { toast(errText(e), 'error'); }
                sp.disabled = false;
            });
        }
    }

    function viewEvent() {
        const e = state.events.find((x) => x.id === viewArg);
        if (!e) { go('zawody'); return; }
        const sc = state.config.scoring;
        setTitle(esc(e.kind === 'round' ? `${seriesName(e.series)} · ${e.name}` : e.name), true);
        const open = nowMs() <= e.deadline;
        const mine = state.myEvents[e.id] || {};
        const pts = state.myEventPoints[e.id];
        const riders = e.riders;
        const stale = (e.kind === 'tournament' ? [mine.winner] : (mine.podium || [])).filter((x) => x && (e.withdrawn || []).includes(x));
        let inner;
        if (e.kind === 'tournament') {
            inner = `<label class="typer-podium-row"><span class="typer-podium-place">🏆 Zwycięzca</span><select id="evWinner" ${open ? '' : 'disabled'}><option value="">- wybierz zawodnika -</option>${riders.filter((r) => !(e.withdrawn || []).includes(r)).map((r) => `<option value="${esc(r)}" ${mine.winner === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></label>`;
        } else {
            inner = podiumSelectsHtml('ev', riders, e.withdrawn, mine.podium, !open);
        }
        const result = e.result ? (e.kind === 'tournament' ? `<div class="typer-actual">Zwycięzca: <b>🏆 ${esc(e.result.winner)}</b></div>` : `<div class="typer-actual">Podium: <b>${e.result.podium.map((x, i) => ['🥇', '🥈', '🥉'][i] + ' ' + esc(x)).join('  ')}</b></div>`) : '';
        body().innerHTML = `
            <div class="typer-info">${open ? `Typowanie do <b>${fmtDate(e.deadline)}</b> (za ${fmtLeft(e.deadline)}).` : 'Typowanie tych zawodów jest zamknięte.'}${e.date ? `<br>Zawody: ${fmtDate(e.date)}` : ''}${pts !== undefined ? `<br>Twoje punkty: <b>${pts}</b>` : ''}<br><small>${e.kind === 'tournament' ? `Trafiony zwycięzca: ${sc.tournamentWinner} pkt.` : `Dokładne miejsce na podium: ${sc.podiumRoundExact} pkt, zawodnik na podium na innym miejscu: ${sc.podiumRoundOther} pkt.`}</small></div>
            ${(e.withdrawn || []).length ? `<div class="typer-warn">Wycofani / niestartujący: ${esc(e.withdrawn.join(', '))}${stale.length ? ' - <b>Twój typ zawiera wycofanego zawodnika, zmień go</b>' : ''}.</div>` : ''}
            <section class="typer-tile">${inner}${result}</section>
            ${open ? '<button class="typer-save" id="saveEvent" type="button">ZAPISZ TYP</button>' : ''}`;
        const save = body().querySelector('#saveEvent');
        if (save) {
            const read = e.kind === 'tournament' ? null : wirePodiumSelects(body(), 'ev');
            save.addEventListener('click', async () => {
                let pick;
                if (e.kind === 'tournament') { const w = body().querySelector('#evWinner').value; if (!w) { toast('Wybierz zwycięzcę', 'error'); return; } pick = { winner: w }; }
                else { const p = read(); if (p.some((x) => !x)) { toast('Wybierz trzech zawodników', 'error'); return; } pick = { podium: p }; }
                save.disabled = true;
                try { await call('typerSubmitEvent', { eventId: e.id, pick }); state.myEvents[e.id] = pick; toast('Zapisano typ ✔', 'success'); }
                catch (err) { toast(errText(err), 'error'); }
                save.disabled = false;
            });
        }
    }

    // ---------- ranking (ogólny + kategorie bez nagród) ----------
    async function viewRanking(kind) {
        kind = kind || viewArg || 'total';
        setTitle('RANKING TYPERA', true);
        const tab = (k) => `<button class="typer-tab${k === kind ? ' active' : ''}" data-kind="${k}">${esc(catLabel(k))}</button>`;
        body().innerHTML = `<div class="typer-tabs">${RANK_KINDS.map(tab).join('')}</div><div id="typerRankBody" class="typer-loading">Ładowanie...</div>`;
        body().querySelectorAll('.typer-tab').forEach((b) => b.addEventListener('click', () => { viewArg = b.dataset.kind; viewRanking(b.dataset.kind); }));
        try {
            const res = await loadRank(kind);
            renderLeft();
            // miejsca przyznajemy tylko graczom (admin jest widoczny na szaro, bez numeru); remisy dzielą miejsce
            let rank = 0, shown = 0, lastPts = null;
            const rows = res.rows.map((r) => {
                if (r.isAdmin) return `<tr class="admin"><td>–</td><td class="nick">${esc(r.nick)} <small>(admin)</small></td><td>${r.rounds}</td><td>${r.value}</td></tr>`;
                shown++;
                if (r.value !== lastPts) { rank = shown; lastPts = r.value; }
                const medal = kind === 'total' ? (rank === 1 ? '🥇 ' : (rank === 2 ? '🥈 ' : (rank === 3 ? '🥉 ' : ''))) : '';
                return `<tr class="${r.isMe ? 'me' : ''}"><td>${medal}${rank}</td><td class="nick">${esc(r.nick)}</td><td>${r.rounds}</td><td><b>${r.value}</b></td></tr>`;
            }).join('');
            const el = body().querySelector('#typerRankBody');
            const head = kind === 'total'
                ? `<div class="typer-prize" style="margin-bottom:10px">💰 Pula dla TOP 3: <b>${res.prize} zł</b><br>${participantsLine(res.participants, res.registered)}</div>`
                : `<div class="typer-hint" style="margin-bottom:8px">Ranking kategorii <b>${esc(catLabel(kind))}</b> ma charakter informacyjny - nagrody dotyczą rankingu ogólnego.</div>`;
            if (el) el.outerHTML = `${head}<table class="typer-table"><thead><tr><th>#</th><th>Nick</th><th>Typy</th><th>Pkt</th></tr></thead><tbody>${rows || '<tr><td colspan="4">Brak wyników.</td></tr>'}</tbody></table>`;
        } catch (e) { const el = body().querySelector('#typerRankBody'); if (el) el.innerHTML = esc(errText(e)); }
    }

    // ---------- statystyki gracza ----------
    async function viewStats() {
        setTitle('MOJE STATYSTYKI 📈', true);
        body().innerHTML = '<div class="typer-loading">Ładowanie...</div>';
        try {
            const s = await call('typerGetStats');
            const p = (a, b) => (b > 0 ? Math.round((a * 100) / b) + '%' : '-');
            const tile = (label, value, sub) => `<div class="typer-stat"><span>${esc(label)}</span><b>${value}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
            const cats = Object.keys(s.catLabels).map((k) => tile(s.catLabels[k], (s.cats && s.cats[k]) || 0)).join('');
            const m = s.matches;
            const hist = s.history.slice(-12).reverse().map((h) => `<tr><td>${esc(h.label)}</td><td><b>${h.pts}</b></td></tr>`).join('');
            body().innerHTML = `
                <div class="typer-stats-grid">${tile('Punkty razem', s.total)}${tile('Typowane rundy/zawody', s.picked)}${tile('Średnia na rundę', s.average)}${tile('Najlepsza runda', s.best ? s.best.pts : '-', s.best ? esc(s.best.label) : '')}</div>
                <div class="typer-editor-title">PUNKTY WEDŁUG KATEGORII</div>
                <div class="typer-stats-grid">${cats}</div>
                <div class="typer-editor-title">SKUTECZNOŚĆ</div>
                <div class="typer-stats-grid">
                    ${tile('Dokładny wynik', p(m.exact, m.picked), `${m.exact} z ${m.picked} meczów`)}
                    ${tile('Trafiony zwycięzca', p(m.exact + m.winner + m.draw, m.picked), `${m.exact + m.winner + m.draw} z ${m.picked}`)}
                    ${tile('Liderzy', p(s.leaders.hit, s.leaders.picked), `${s.leaders.hit} z ${s.leaders.picked}`)}
                    ${tile('Pytania TAK/NIE', p(s.questions.hit, s.questions.picked), `${s.questions.hit} z ${s.questions.picked}`)}
                    ${tile('Podium: dokładne miejsca', s.podiums.exactPlaces, `${s.podiums.rounds} rozliczonych rund`)}
                    ${tile('Turnieje: trafieni zwycięzcy', `${s.tournaments.hit}/${s.tournaments.picked}`)}
                </div>
                <div class="typer-editor-title">OSTATNIE ROZLICZONE</div>
                <table class="typer-table"><thead><tr><th>Runda / zawody</th><th>Pkt</th></tr></thead><tbody>${hist || '<tr><td colspan="2">Brak rozliczonych typów.</td></tr>'}</tbody></table>`;
        } catch (e) { body().innerHTML = `<div class="typer-error">${esc(errText(e))}</div>`; }
    }

    // ==============================================
    // PANEL ADMINA
    // ==============================================
    const teamLines = (teams) => (teams || []).map((t) => `${t.name} | ${t.short}`).join('\n');
    function parseTeams(text) {
        return text.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
            const [name, short] = line.split('|').map((x) => x.trim());
            return { name, short: short || '' };
        });
    }
    const csv = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
    const lines = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);
    const rosterOf = (team) => {
        const saved = (state.config.rosters || {})[team];
        const file = (dataFile().rosters || {})[team];
        return (saved && saved.length ? saved : (file || [])).join(', ');
    };

    function viewAdmin() {
        setTitle('PANEL ADMINA ⚙️', true);
        const tabs = [['rounds', 'LIGA: KOLEJKI'], ['results', 'LIGA: WYNIKI'], ['events', 'ZAWODY'], ['season', 'KONIEC SEZONU'], ['discord', 'DISCORD'], ['settings', 'USTAWIENIA']];
        body().innerHTML = `
            <div class="typer-tabs typer-admin-tabs">${tabs.map(([k, l]) => `<button class="typer-tab${admin.tab === k ? ' active' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>
            <div id="adminContent"></div>`;
        body().querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { admin.tab = b.dataset.tab; admin.edit = null; admin.zEdit = null; admin.zRes = null; viewAdmin(); }));
        const area = body().querySelector('#adminContent');
        ({ rounds: adminRounds, results: adminResults, events: adminEvents, season: adminSeason, discord: adminDiscord, settings: adminSettings }[admin.tab])(area);
    }

    // ---- LIGA: KOLEJKI (lista + edytor) ----
    function adminRounds(area) {
        if (admin.edit) { adminRoundEditor(area); return; }
        const chips = LEAGUE_ORDER.map((l) => `<button class="typer-tab${admin.league === l ? ' active' : ''}" data-l="${l}">${esc(LEAGUE_LABELS[l])}</button>`).join('');
        const list = state.rounds.filter((r) => r.league === admin.league).map((r) => `
            <div class="typer-admin-round">
                <div><b>Kolejka ${r.number}</b><small>Termin: ${fmtDate(r.deadline)} · mecze: ${r.matches.length} · wyniki: ${r.resultsEntered ? '✔' : '—'}</small></div>
                <div class="btns"><button class="typer-small" data-act="edit" data-id="${r.id}">✏️ Edytuj</button><button class="typer-small" data-act="res" data-id="${r.id}">📝 Wyniki</button><button class="typer-small danger" data-act="del" data-id="${r.id}">🗑️</button></div>
            </div>`).join('');
        area.innerHTML = `
            <div class="typer-tabs">${chips}</div>
            <button class="typer-save" id="adminNewRound" type="button">＋ NOWA KOLEJKA (${esc(LEAGUE_LABELS[admin.league])})</button>
            <div class="typer-admin-list">${list || '<div class="typer-empty">Brak kolejek w tej lidze. Dodaj pierwszą przyciskiem powyżej.</div>'}</div>`;
        area.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { admin.league = b.dataset.l; viewAdmin(); }));
        area.querySelector('#adminNewRound').addEventListener('click', () => { admin.edit = { id: null }; viewAdmin(); });
        area.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', async () => {
            const id = b.dataset.id;
            if (b.dataset.act === 'edit') { admin.edit = { id }; viewAdmin(); }
            else if (b.dataset.act === 'res') { admin.tab = 'results'; admin.resId = id; viewAdmin(); }
            else if (confirm('Usunąć kolejkę wraz z typami graczy i punktami?')) {
                try { await call('typerAdminDeleteRound', { roundId: id }); await refresh(); toast('Usunięto kolejkę', 'success'); viewAdmin(); }
                catch (e) { toast(errText(e), 'error'); }
            }
        }));
    }

    function matchCardHtml(league, m) {
        const names = (state.config.teams[league] || []).map((t) => t.name);
        const opts = (sel) => '<option value="">- drużyna -</option>' + names.map((n) => `<option value="${esc(n)}" ${n === sel ? 'selected' : ''}>${esc(n)}</option>`).join('');
        return `<div class="typer-mrow">
            <div class="typer-mrow-head"><select class="m-home">${opts(m && m.home)}</select><span>vs</span><select class="m-away">${opts(m && m.away)}</select></div>
            <label>Skład gospodarzy<input class="m-hr" value="${esc(m ? m.homeRiders.join(', ') : '')}" placeholder="wybierz drużynę - skład uzupełni się sam"></label>
            <label>Skład gości<input class="m-ar" value="${esc(m ? m.awayRiders.join(', ') : '')}" placeholder="wybierz drużynę - skład uzupełni się sam"></label>
            <label class="typer-check"><input type="checkbox" class="m-qt" ${m && m.question ? 'checked' : ''}> Dodaj pytanie TAK/NIE</label>
            <input class="m-q" value="${esc(m ? m.question : '')}" placeholder="np. Czy XYZ zdobędzie więcej niż 5 pkt (bez bonusów)?" style="${m && m.question ? '' : 'display:none'}">
        </div>`;
    }

    function adminRoundEditor(area) {
        const existing = admin.edit.id ? state.rounds.find((r) => r.id === admin.edit.id) : null;
        const league = existing ? existing.league : admin.league;
        const nums = state.rounds.filter((r) => r.league === league).map((r) => r.number);
        const number = existing ? existing.number : (nums.length ? Math.max(...nums) + 1 : 1);
        const matches = existing ? existing.matches : [null, null, null, null];
        area.innerHTML = `
            <div class="typer-editor-title">${existing ? 'Edycja' : 'Nowa'} kolejka · ${esc(LEAGUE_LABELS[league])}</div>
            <div class="typer-row">
                ${existing ? '' : `<label>Liga<select id="edLeague">${LEAGUE_ORDER.map((l) => `<option value="${l}" ${l === league ? 'selected' : ''}>${esc(LEAGUE_LABELS[l])}</option>`).join('')}</select></label>`}
                <label>Numer kolejki<input id="edNumber" type="number" min="1" max="60" value="${number}" ${existing ? 'readonly' : ''}></label>
            </div>
            <label>1. Kiedy zaczyna się pierwszy mecz kolejki?<input id="edDate" type="datetime-local"></label>
            <label>2. Typowanie zamykamy:<input id="edDeadline" type="datetime-local" step="1" value="${existing ? toLocalInput(existing.deadline) : ''}"></label>
            <div class="typer-hint" id="edPreview">${existing ? 'Typowanie do: ' + esc(fmtFull(existing.deadline)) : 'Termin policzy się sam: 23:59:59 dnia przed pierwszym meczem.'}</div>
            <div class="typer-editor-title" style="margin-top:14px">3. Mecze kolejki</div>
            <div id="edMatches">${matches.map((m) => matchCardHtml(league, m)).join('')}</div>
            <div class="typer-row"><button type="button" class="typer-small" id="edAdd">＋ dodaj mecz</button></div>
            ${!existing && state.config.hasWebhook ? '<label class="typer-check"><input type="checkbox" id="edNotify" checked> Wyślij powiadomienie o otwarciu typowania na Discord</label>' : ''}
            <div class="typer-row"><button class="typer-save" id="edSave" type="button">ZAPISZ KOLEJKĘ</button><button class="typer-small" id="edCancel" type="button">Anuluj</button></div>`;
        const $ = (id) => area.querySelector('#' + id);
        const curLeague = () => (existing ? existing.league : $('edLeague').value);

        const updatePreview = () => { const ms = fromLocalInput($('edDeadline').value); $('edPreview').textContent = ms === null ? '' : 'Typowanie do: ' + fmtFull(ms); };
        $('edDate').addEventListener('change', () => {
            const ms = fromLocalInput($('edDate').value);
            if (ms !== null) { $('edDeadline').value = toLocalInput(dayBefore2359(ms)); updatePreview(); }
        });
        $('edDeadline').addEventListener('change', updatePreview);

        const wireCard = (card) => {
            const fill = (selCls, inCls) => {
                const inp = card.querySelector(inCls); const team = card.querySelector(selCls).value;
                if (team && (inp.value.trim() === '' || inp.dataset.auto === '1')) { inp.value = rosterOf(team); inp.dataset.auto = '1'; }
            };
            card.querySelector('.m-home').addEventListener('change', () => fill('.m-home', '.m-hr'));
            card.querySelector('.m-away').addEventListener('change', () => fill('.m-away', '.m-ar'));
            card.querySelector('.m-hr').addEventListener('input', (e) => { e.target.dataset.auto = ''; });
            card.querySelector('.m-ar').addEventListener('input', (e) => { e.target.dataset.auto = ''; });
            card.querySelector('.m-qt').addEventListener('change', (e) => { card.querySelector('.m-q').style.display = e.target.checked ? '' : 'none'; });
        };
        area.querySelectorAll('.typer-mrow').forEach(wireCard);
        if (!existing) $('edLeague').addEventListener('change', () => { admin.league = $('edLeague').value; admin.edit = { id: null }; viewAdmin(); });
        $('edAdd').addEventListener('click', () => {
            if (area.querySelectorAll('.typer-mrow').length >= 8) { toast('Maksymalnie 8 meczów w kolejce', 'error'); return; }
            $('edMatches').insertAdjacentHTML('beforeend', matchCardHtml(curLeague(), null));
            wireCard($('edMatches').lastElementChild);
        });
        $('edCancel').addEventListener('click', () => { admin.edit = null; viewAdmin(); });
        $('edSave').addEventListener('click', async () => {
            const list = Array.from(area.querySelectorAll('.typer-mrow')).map((row) => ({
                home: row.querySelector('.m-home').value, away: row.querySelector('.m-away').value,
                homeRiders: csv(row.querySelector('.m-hr').value), awayRiders: csv(row.querySelector('.m-ar').value),
                question: row.querySelector('.m-qt').checked ? row.querySelector('.m-q').value.trim() : '',
            })).filter((m) => m.home || m.away);
            if (!list.length || list.some((m) => !m.home || !m.away)) { toast('W każdym meczu wybierz gospodarza i gościa', 'error'); return; }
            const deadline = fromLocalInput($('edDeadline').value);
            if (deadline === null) { toast('Podaj datę pierwszego meczu albo termin typowania', 'error'); return; }
            const btn = $('edSave'); btn.disabled = true;
            try {
                const nt = area.querySelector('#edNotify');
                await call('typerAdminSaveRound', { league: curLeague(), number: Number($('edNumber').value), deadline, matches: list, notify: !!(nt && nt.checked) });
                await refresh(); admin.league = curLeague(); admin.edit = null; toast('Zapisano kolejkę ✔', 'success'); viewAdmin();
            } catch (e) { toast(errText(e), 'error'); btn.disabled = false; }
        });
    }

    // ---- LIGA: WYNIKI ----
    function adminResults(area) {
        if (!state.rounds.length) { area.innerHTML = '<div class="typer-empty">Najpierw dodaj kolejkę w zakładce LIGA: KOLEJKI.</div>'; return; }
        if (!admin.resId || !state.rounds.some((r) => r.id === admin.resId)) {
            const pending = state.rounds.filter((r) => !r.resultsEntered && nowMs() > r.deadline)[0];
            admin.resId = (pending || state.rounds[state.rounds.length - 1]).id;
        }
        const round = state.rounds.find((r) => r.id === admin.resId);
        const opts = state.rounds.map((r) => `<option value="${r.id}" ${r.id === round.id ? 'selected' : ''}>${esc(LEAGUE_LABELS[r.league])} - kolejka ${r.number}${r.resultsEntered ? ' ✔' : ''}</option>`).join('');
        const chips = (side, riders, sel) => riders.map((n) => `<button type="button" class="typer-chip${sel.includes(n) ? ' sel' : ''}" data-side="${side}" data-name="${esc(n)}">${esc(n)}</button>`).join('');
        const cards = round.matches.map((m) => `
            <div class="typer-res" data-id="${m.id}" data-status="${m.status || 'ok'}">
                <div class="typer-resline"><span>${esc(m.homeShort || m.home)}</span><input class="r-h" type="number" min="0" max="90" value="${m.homeScore === null ? '' : m.homeScore}"><b>:</b><input class="r-a" type="number" min="0" max="90" value="${m.awayScore === null ? '' : m.awayScore}"><span>${esc(m.awayShort || m.away)}</span></div>
                ${m.homeRiders.length ? `<div class="typer-chiprow"><b>Lider ${esc(m.homeShort || m.home)}:</b>${chips('h', m.homeRiders, m.homeLeaders)}</div>` : ''}
                ${m.awayRiders.length ? `<div class="typer-chiprow"><b>Lider ${esc(m.awayShort || m.away)}:</b>${chips('a', m.awayRiders, m.awayLeaders)}</div>` : ''}
                ${m.question ? `<div class="typer-chiprow"><b>${esc(m.question)}</b><button type="button" class="typer-chip${m.answer === 'yes' ? ' sel' : ''}" data-ans="yes">TAK</button><button type="button" class="typer-chip${m.answer === 'no' ? ' sel' : ''}" data-ans="no">NIE</button></div>` : ''}
                <div class="typer-chiprow"><button type="button" class="typer-chip warn${m.status === 'void' ? ' sel' : ''}" data-void="1">Mecz nie liczy się (walkower / odwołany)</button><button type="button" class="typer-chip warn${m.status === 'postponed' ? ' sel' : ''}" data-postponed="1">Przełożony</button></div>
            </div>`).join('');
        area.innerHTML = `
            <label>Kolejka<select id="resSel">${opts}</select></label>
            <div class="typer-hint">Wpisz wynik, kliknij zawodników z największą liczbą punktów <b>bez bonusów</b> (przy remisie punktów możesz zaznaczyć kilku) i odpowiedź na pytanie. Zapis od razu przelicza punkty graczy.</div>
            ${cards}
            <button class="typer-save" id="resSave" type="button">ZAPISZ WYNIKI I PRZELICZ PUNKTY</button>`;
        area.querySelector('#resSel').addEventListener('change', (e) => { admin.resId = e.target.value; viewAdmin(); });
        area.querySelectorAll('.typer-chip').forEach((chip) => chip.addEventListener('click', () => {
            if (chip.dataset.ans) { const was = chip.classList.contains('sel'); chip.parentNode.querySelectorAll('[data-ans]').forEach((x) => x.classList.remove('sel')); if (!was) chip.classList.add('sel'); }
            else if (chip.dataset.void || chip.dataset.postponed) { const other = chip.parentNode.querySelector(chip.dataset.void ? '[data-postponed]' : '[data-void]'); if (other) other.classList.remove('sel'); chip.classList.toggle('sel'); }
            else chip.classList.toggle('sel');
        }));
        area.querySelector('#resSave').addEventListener('click', async () => {
            const results = Array.from(area.querySelectorAll('.typer-res')).map((row) => {
                const h = row.querySelector('.r-h').value, a = row.querySelector('.r-a').value;
                const ans = row.querySelector('[data-ans].sel');
                const status = row.querySelector('[data-void].sel') ? 'void' : (row.querySelector('[data-postponed].sel') ? 'postponed' : 'ok');
                return {
                    id: row.dataset.id, homeScore: h === '' ? null : Number(h), awayScore: a === '' ? null : Number(a), status,
                    homeLeaders: Array.from(row.querySelectorAll('[data-side="h"].sel')).map((x) => x.dataset.name),
                    awayLeaders: Array.from(row.querySelectorAll('[data-side="a"].sel')).map((x) => x.dataset.name),
                    answer: ans ? ans.dataset.ans : null,
                };
            });
            const btn = area.querySelector('#resSave'); btn.disabled = true;
            try { const r = await call('typerAdminSaveResults', { roundId: round.id, results }); await refresh(); renderLeft(); toast(`Zapisano wyniki, przeliczono graczy: ${r.scoredUsers} ✔`, 'success'); viewAdmin(); }
            catch (e) { toast(errText(e), 'error'); btn.disabled = false; }
        });
    }

    // ---- ZAWODY: serie, rundy, turnieje, wyniki ----
    function adminEvents(area) {
        const kinds = SERIES_IDS.map((id) => [id, seriesName(id)]).concat([['tournaments', 'TURNIEJE']]);
        const chips = kinds.map(([k, l]) => `<button class="typer-tab${admin.z === k ? ' active' : ''}" data-zs="${k}">${esc(String(l).toUpperCase())}</button>`).join('');
        let html = `<div class="typer-tabs">${chips}</div><div id="zArea"></div>`;
        area.innerHTML = html;
        area.querySelectorAll('[data-zs]').forEach((b) => b.addEventListener('click', () => { admin.z = b.dataset.zs; admin.zEdit = null; admin.zRes = null; viewAdmin(); }));
        const zArea = area.querySelector('#zArea');
        if (admin.zEdit) { adminEventEditor(zArea); return; }
        if (admin.zRes) { adminEventResult(zArea); return; }
        const isT = admin.z === 'tournaments';
        const s = isT ? null : state.config.series[admin.z];
        const events = state.events.filter((e) => (isT ? e.kind === 'tournament' : (e.kind === 'round' && e.series === admin.z)));
        let seriesBox = '';
        if (!isT) {
            seriesBox = `<details class="typer-details" ${s.riders.length ? '' : 'open'}><summary>Lista zawodników serii i podium sezonu: ${esc(s.name)}</summary>
                <label>Nazwa serii<input id="sName" value="${esc(s.name)}"></label>
                <label>Zawodnicy (jeden w wierszu, bez rezerwowych)<textarea id="sRiders" rows="9">${esc(s.riders.join('\n'))}</textarea></label>
                <label>Termin typowania podium sezonu (przed pierwszą rundą)<input id="sDeadline" type="datetime-local" step="1" value="${toLocalInput(s.seasonDeadline)}"></label>
                <div class="typer-row"><button class="typer-small" id="sFile" type="button">⬇ Wczytaj listę z typer_data.js</button></div>
                <button class="typer-save" id="sSave" type="button">ZAPISZ SERIĘ</button></details>`;
        }
        const rows = events.map((e) => `
            <div class="typer-admin-round"><div><b>${esc(e.name)}</b><small>${e.date ? fmtDate(e.date) + ' · ' : ''}termin typów: ${fmtDate(e.deadline)} · wynik: ${e.resultsEntered ? '✔' : '—'}</small></div>
            <div class="btns"><button class="typer-small" data-ea="edit" data-id="${e.id}">✏️ Edytuj</button><button class="typer-small" data-ea="res" data-id="${e.id}">📝 Wynik</button><button class="typer-small danger" data-ea="del" data-id="${e.id}">🗑️</button></div></div>`).join('');
        zArea.innerHTML = `${seriesBox}<button class="typer-save" id="zNew" type="button">＋ ${isT ? 'NOWY TURNIEJ' : 'NOWA RUNDA ' + esc(s.name)}</button><div class="typer-admin-list">${rows || '<div class="typer-empty">Brak wpisów. Dodaj pierwszy przyciskiem powyżej.</div>'}</div>`;
        const ss = zArea.querySelector('#sSave');
        if (ss) {
            zArea.querySelector('#sFile').addEventListener('click', () => {
                const f = (dataFile().series || {})[admin.z];
                if (!f || !(f.riders || []).length) { toast('W typer_data.js nie ma jeszcze listy dla tej serii', 'error'); return; }
                zArea.querySelector('#sRiders').value = f.riders.join('\n'); if (f.name) zArea.querySelector('#sName').value = f.name;
            });
            ss.addEventListener('click', async () => {
                const dl = zArea.querySelector('#sDeadline').value;
                try { await call('typerAdminSaveSeries', { id: admin.z, name: zArea.querySelector('#sName').value, riders: lines(zArea.querySelector('#sRiders').value), seasonDeadline: dl ? fromLocalInput(dl) : null }); await refresh(); toast('Zapisano serię ✔', 'success'); viewAdmin(); }
                catch (e) { toast(errText(e), 'error'); }
            });
        }
        zArea.querySelector('#zNew').addEventListener('click', () => { admin.zEdit = { id: null }; viewAdmin(); });
        zArea.querySelectorAll('[data-ea]').forEach((b) => b.addEventListener('click', async () => {
            const id = b.dataset.id;
            if (b.dataset.ea === 'edit') { admin.zEdit = { id }; viewAdmin(); }
            else if (b.dataset.ea === 'res') { admin.zRes = id; viewAdmin(); }
            else if (confirm('Usunąć te zawody wraz z typami graczy i punktami?')) {
                try { await call('typerAdminDeleteEvent', { id }); await refresh(); toast('Usunięto', 'success'); viewAdmin(); } catch (e) { toast(errText(e), 'error'); }
            }
        }));
    }

    function adminEventEditor(area) {
        const isT = admin.z === 'tournaments';
        const existing = admin.zEdit.id ? state.events.find((e) => e.id === admin.zEdit.id) : null;
        const s = isT ? null : state.config.series[admin.z];
        const nums = state.events.filter((e) => e.kind === 'round' && e.series === admin.z).map((e) => e.number);
        const number = existing ? existing.number : (nums.length ? Math.max(...nums) + 1 : 1);
        const riders = existing ? existing.riders : (isT ? [] : s.riders);
        const fileTournaments = isT ? (dataFile().tournaments || []) : [];
        area.innerHTML = `
            <div class="typer-editor-title">${existing ? 'Edycja' : 'Nowe'}: ${isT ? 'turniej' : 'runda ' + esc(s.name)}</div>
            ${isT && !existing && fileTournaments.length ? `<label>Wczytaj z typer_data.js<select id="zeFile"><option value="">- wybierz -</option>${fileTournaments.map((t, i) => `<option value="${i}">${esc(t.name)}</option>`).join('')}</select></label>` : ''}
            <div class="typer-row">
                <label>Nazwa<input id="zeName" value="${esc(existing ? existing.name : (isT ? '' : 'Runda ' + number))}" placeholder="${isT ? 'np. Memoriał Alfreda Smoczyka' : 'np. Runda 1 - Warszawa'}"></label>
                ${isT ? '' : `<label>Numer rundy<input id="zeNumber" type="number" min="1" max="40" value="${number}" ${existing ? 'readonly' : ''}></label>`}
            </div>
            <label>1. Kiedy startują zawody?<input id="zeDate" type="datetime-local" value="${existing && existing.date ? toLocalInput(existing.date) : ''}"></label>
            <label>2. Typowanie zamykamy:<input id="zeDeadline" type="datetime-local" step="1" value="${existing ? toLocalInput(existing.deadline) : ''}"></label>
            <div class="typer-hint" id="zePreview">${existing ? 'Typowanie do: ' + esc(fmtFull(existing.deadline)) : 'Termin policzy się sam: 23:59:59 dnia przed startem.'}</div>
            <label>3. Lista startowa (jeden zawodnik w wierszu${isT ? '' : '; domyślnie lista serii, dopisz dzikie karty'})<textarea id="zeRiders" rows="10">${esc(riders.join('\n'))}</textarea></label>
            ${existing ? `<div class="typer-hint">Wycofani / niestartujący (kliknij, aby oznaczyć):</div><div class="typer-chiprow" id="zeWd">${existing.riders.map((r) => `<button type="button" class="typer-chip warn${(existing.withdrawn || []).includes(r) ? ' sel' : ''}" data-r="${esc(r)}">${esc(r)}</button>`).join('')}</div>` : ''}
            ${!existing && state.config.hasWebhook ? '<label class="typer-check"><input type="checkbox" id="zeNotify" checked> Wyślij powiadomienie o otwarciu typowania na Discord</label>' : ''}
            <div class="typer-row"><button class="typer-save" id="zeSave" type="button">ZAPISZ</button><button class="typer-small" id="zeCancel" type="button">Anuluj</button></div>`;
        const $ = (id) => area.querySelector('#' + id);
        const upd = () => { const ms = fromLocalInput($('zeDeadline').value); $('zePreview').textContent = ms === null ? '' : 'Typowanie do: ' + fmtFull(ms); };
        $('zeDate').addEventListener('change', () => { const ms = fromLocalInput($('zeDate').value); if (ms !== null) { $('zeDeadline').value = toLocalInput(dayBefore2359(ms)); upd(); } });
        $('zeDeadline').addEventListener('change', upd);
        const zf = $('zeFile'); if (zf) zf.addEventListener('change', () => {
            const t = fileTournaments[Number(zf.value)]; if (!t) return;
            $('zeName').value = t.name; $('zeRiders').value = (t.riders || []).join('\n');
            if (t.date) { const ms = new Date(t.date).getTime(); if (Number.isFinite(ms)) { $('zeDate').value = toLocalInput(ms); $('zeDeadline').value = toLocalInput(dayBefore2359(ms)); upd(); } }
        });
        const wd = $('zeWd'); if (wd) wd.addEventListener('click', (e) => { const b = e.target.closest('.typer-chip'); if (b) b.classList.toggle('sel'); });
        $('zeCancel').addEventListener('click', () => { admin.zEdit = null; viewAdmin(); });
        $('zeSave').addEventListener('click', async () => {
            const deadline = fromLocalInput($('zeDeadline').value);
            if (deadline === null) { toast('Podaj datę startu albo termin typowania', 'error'); return; }
            const date = fromLocalInput($('zeDate').value);
            const nt = area.querySelector('#zeNotify');
            const payload = { kind: isT ? 'tournament' : 'round', series: isT ? null : admin.z, number: isT ? null : Number($('zeNumber').value), name: $('zeName').value.trim(), date, deadline, riders: lines($('zeRiders').value), notify: !!(nt && nt.checked) };
            if (existing) { payload.id = existing.id; payload.withdrawn = Array.from(area.querySelectorAll('#zeWd .typer-chip.sel')).map((b) => b.dataset.r); }
            const btn = $('zeSave'); btn.disabled = true;
            try { await call('typerAdminSaveEvent', payload); await refresh(); admin.zEdit = null; toast('Zapisano ✔', 'success'); viewAdmin(); }
            catch (e) { toast(errText(e), 'error'); btn.disabled = false; }
        });
    }

    function adminEventResult(area) {
        const e = state.events.find((x) => x.id === admin.zRes);
        if (!e) { admin.zRes = null; viewAdmin(); return; }
        const avail = e.riders;
        const sel = (id, cur) => `<select id="${id}"><option value="">- wybierz -</option>${avail.map((r) => `<option value="${esc(r)}" ${cur === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>`;
        const cur = e.result || {};
        const body2 = e.kind === 'tournament'
            ? `<label>🏆 Zwycięzca turnieju${sel('erWinner', cur.winner)}</label>`
            : [0, 1, 2].map((i) => `<label>${['🥇 1.', '🥈 2.', '🥉 3.'][i]} miejsce${sel('erP' + i, (cur.podium || [])[i])}</label>`).join('');
        area.innerHTML = `
            <div class="typer-editor-title">Wynik: ${esc(e.name)}</div>
            <div class="typer-hint">Liczy się klasyfikacja po ostatnim biegu. Jeśli były finały lub biegi dodatkowe, ustaw ręcznie ${e.kind === 'tournament' ? 'zwycięzcę' : 'podium'} według oficjalnych wyników. Puste pola czyszczą wynik.</div>
            ${body2}
            <div class="typer-hint" style="margin-top:10px">Wycofani / niestartujący (typy na nich nie przynoszą punktów):</div>
            <div class="typer-chiprow" id="erWd">${e.riders.map((r) => `<button type="button" class="typer-chip warn${(e.withdrawn || []).includes(r) ? ' sel' : ''}" data-r="${esc(r)}">${esc(r)}</button>`).join('')}</div>
            <div class="typer-row"><button class="typer-save" id="erSave" type="button">ZAPISZ WYNIK I PRZELICZ PUNKTY</button><button class="typer-small" id="erCancel" type="button">Wróć</button></div>`;
        const $ = (id) => area.querySelector('#' + id);
        $('erWd').addEventListener('click', (ev) => { const b = ev.target.closest('.typer-chip'); if (b) b.classList.toggle('sel'); });
        $('erCancel').addEventListener('click', () => { admin.zRes = null; viewAdmin(); });
        $('erSave').addEventListener('click', async () => {
            const data = { id: e.id, withdrawn: Array.from(area.querySelectorAll('#erWd .typer-chip.sel')).map((b) => b.dataset.r) };
            if (e.kind === 'tournament') data.winner = $('erWinner').value;
            else { const p = [0, 1, 2].map((i) => $('erP' + i).value); if (p.some(Boolean) && p.some((x) => !x)) { toast('Wybierz całe podium (3 miejsca) albo zostaw wszystko puste', 'error'); return; } data.podium = p.filter(Boolean); }
            const btn = $('erSave'); btn.disabled = true;
            try { const r = await call('typerAdminSaveEventResult', data); await refresh(); toast(`Zapisano wynik, przeliczono graczy: ${r.scoredUsers} ✔`, 'success'); admin.zRes = null; viewAdmin(); }
            catch (err) { toast(errText(err), 'error'); btn.disabled = false; }
        });
    }

    // ---- KONIEC SEZONU (tabele lig + podium serii) ----
    function adminSeason(area) {
        const c = state.config;
        const leagues = LEAGUE_ORDER.filter((l) => (c.teams[l] || []).length);
        const seriesBlocks = SERIES_IDS.filter((id) => c.series[id].riders.length).map((id) => {
            const s = c.series[id];
            return `<div class="typer-league"><h3>${esc(s.name)} · końcowe podium sezonu${s.finalized ? ' ✔' : ''}</h3>${podiumSelectsHtml('fp' + id, s.riders, [], s.podium, false)}<button class="typer-save" data-fin="${id}" type="button">ZATWIERDŹ PODIUM ${esc(s.name)}</button></div>`;
        }).join('');
        area.innerHTML = `
            <div class="typer-info">Ułóż <b>końcowe tabele</b> lig (przeciągnij drużyny) i kliknij przycisk na dole. Punkty za typy sezonu zostaną przeliczone wszystkim graczom.${c.seasonFinalized ? '<br><b>Sezon był już zakończony</b> - ponowne zapisanie przeliczy punkty od nowa.' : ''}</div>
            ${leagues.map((l) => `<div class="typer-league"><h3>${esc(LEAGUE_LABELS[l])}</h3>${listHtml(l, (c.finalStandings && c.finalStandings[l]) || c.teams[l].map((x) => x.name), c.teams[l], false, null)}</div>`).join('') || '<div class="typer-empty">Najpierw ustaw drużyny w zakładce USTAWIENIA.</div>'}
            <button class="typer-save" id="finBtn" type="button">ZAKOŃCZ SEZON LIG I PRZELICZ PUNKTY</button>
            <div class="typer-editor-title" style="margin-top:18px">PODIUM SEZONU: SGP / SEC / SGP2</div>
            ${seriesBlocks || '<div class="typer-empty">Dodaj listy zawodników serii w zakładce ZAWODY.</div>'}`;
        area.querySelectorAll('.typer-sortable').forEach((ul) => makeSortable(ul));
        const fb = area.querySelector('#finBtn');
        if (fb) fb.addEventListener('click', async () => {
            if (!confirm('Zakończyć sezon i przeliczyć punkty za typy sezonu?')) return;
            const standings = {};
            area.querySelectorAll('.typer-sortable').forEach((ul) => { standings[ul.dataset.league] = readOrder(ul); });
            try { const r = await call('typerAdminFinalizeSeason', { standings }); await refresh(); toast(`Sezon zakończony, przeliczono graczy: ${r.scoredUsers} ✔`, 'success'); viewAdmin(); }
            catch (e) { toast(errText(e), 'error'); }
        });
        area.querySelectorAll('[data-fin]').forEach((b) => {
            const id = b.dataset.fin; const read = wirePodiumSelects(area, 'fp' + id);
            b.addEventListener('click', async () => {
                const podium = read();
                if (podium.some((x) => !x)) { toast('Wybierz trzech zawodników', 'error'); return; }
                if (!confirm('Zatwierdzić końcowe podium i przeliczyć punkty?')) return;
                try { const r = await call('typerAdminFinalizeSeries', { id, podium }); await refresh(); toast(`Podium zatwierdzone, przeliczono graczy: ${r.scoredUsers} ✔`, 'success'); viewAdmin(); }
                catch (e) { toast(errText(e), 'error'); }
            });
        });
    }

    // ---- DISCORD (webhook + podsumowania do wklejenia) ----
    function adminDiscord(area) {
        const c = state.config;
        const roundOpts = state.rounds.map((r) => `<option value="round:${r.id}">${esc(LEAGUE_LABELS[r.league])} · kolejka ${r.number}${r.resultsEntered ? ' ✔' : ''}</option>`).join('');
        const eventOpts = state.events.map((e) => `<option value="event:${e.id}">${esc(e.kind === 'round' ? seriesName(e.series) + ' · ' : '')}${esc(e.name)}${e.resultsEntered ? ' ✔' : ''}</option>`).join('');
        area.innerHTML = `
            <div class="typer-editor-title">Podsumowanie do wklejenia na Discorda</div>
            <div class="typer-hint">Wybierz rozliczoną kolejkę lub zawody (oznaczone ✔). Panel policzy procenty trafień i przygotuje JSON z dwoma embedami (PL + EN) w takim układzie, jaki wklejasz do narzędzia do wiadomości Discorda.</div>
            <label>Kolejka / zawody<select id="dcSel"><option value="">- wybierz -</option><optgroup label="Liga">${roundOpts}</optgroup><optgroup label="Zawody">${eventOpts}</optgroup></select></label>
            <div class="typer-row"><button class="typer-save" id="dcGen" type="button">GENERUJ PODSUMOWANIE</button></div>
            <textarea id="dcOut" class="typer-json" rows="12" readonly placeholder="Tu pojawi się JSON do skopiowania"></textarea>
            <div class="typer-row"><button class="typer-small" id="dcCopy" type="button">📋 Kopiuj JSON</button>${c.hasWebhook ? '<button class="typer-small" id="dcPost" type="button">📣 Wyślij na kanał Discorda</button>' : ''}</div>
            <div class="typer-editor-title" style="margin-top:18px">Powiadomienia na kanale (webhook)</div>
            <div class="typer-hint">${c.hasWebhook ? '✔ Webhook jest ustawiony: nowe kolejki/zawody mogą wysyłać powiadomienie o otwarciu typowania, a serwer sam przypomina 24 h przed zamknięciem.' : 'Webhook nie jest ustawiony. Wklej adres z Discorda (Ustawienia kanału → Integracje → Webhooki), a Typer będzie ogłaszał otwarcie typowania i przypominał 24 h przed zamknięciem.'}</div>
            <label>Adres webhooka (zapisywany tylko na serwerze, nie jest nigdzie wyświetlany)<input id="dcHook" type="password" autocomplete="off" placeholder="${c.hasWebhook ? '•••••• (wpisz nowy, aby zmienić)' : 'https://discord.com/api/webhooks/...'}"></label>
            <button class="typer-save" id="dcSave" type="button">ZAPISZ WEBHOOK</button>`;
        const $ = (id) => area.querySelector('#' + id);
        const run = async (post) => {
            const v = $('dcSel').value; if (!v) { toast('Wybierz kolejkę lub zawody', 'error'); return; }
            const [kind, ...rest] = v.split(':'); const id = rest.join(':');
            try { const r = await call('typerAdminSummary', { kind: kind === 'event' ? 'event' : 'round', id, post: !!post }); $('dcOut').value = r.json; toast(post ? (r.posted ? 'Wysłano na Discord ✔' : 'Nie udało się wysłać (sprawdź webhook)') : 'Wygenerowano ✔', post && !r.posted ? 'error' : 'success'); }
            catch (e) { toast(errText(e), 'error'); }
        };
        $('dcGen').addEventListener('click', () => run(false));
        const pb = $('dcPost'); if (pb) pb.addEventListener('click', () => run(true));
        $('dcCopy').addEventListener('click', async () => {
            const t = $('dcOut').value; if (!t) { toast('Najpierw wygeneruj podsumowanie', 'error'); return; }
            try { await navigator.clipboard.writeText(t); toast('Skopiowano JSON ✔', 'success'); } catch (e) { $('dcOut').select(); document.execCommand('copy'); toast('Skopiowano JSON ✔', 'success'); }
        });
        $('dcSave').addEventListener('click', async () => {
            const w = $('dcHook').value.trim(); if (!w) { toast('Wklej adres webhooka', 'error'); return; }
            try { await call('typerAdminSaveConfig', { webhook: w }); await refresh(); toast('Zapisano webhook ✔', 'success'); viewAdmin(); }
            catch (e) { toast(errText(e), 'error'); }
        });
    }

    // ---- USTAWIENIA + import z pliku typer_data.js ----
    function adminSettings(area) {
        const c = state.config;
        const teamsArea = (l) => `<label>${esc(LEAGUE_LABELS[l])} (jedna drużyna w wierszu: Nazwa | SKR)<textarea id="st_${l}" rows="8">${esc(teamLines(c.teams[l]))}</textarea></label>`;
        const d = dataFile();
        const nRosters = Object.keys(d.rosters || {}).filter((t) => (d.rosters[t] || []).length).length;
        const nSeries = SERIES_IDS.filter((id) => ((d.series || {})[id] || {}).riders && d.series[id].riders.length).length;
        const nTourn = (d.tournaments || []).length;
        area.innerHTML = `
            <div class="typer-editor-title">Import danych z pliku typer_data.js</div>
            <div class="typer-hint">W pliku wpisujesz składy drużyn, listy SGP/SEC/SGP2 i turnieje, a panel wgrywa je do bazy jednym kliknięciem (potem nadal możesz poprawiać ręcznie).</div>
            <div class="typer-row">
                <button class="typer-small" id="impRosters" type="button">Składy drużyn (${nRosters})</button>
                <button class="typer-small" id="impSeries" type="button">Listy SGP/SEC/SGP2 (${nSeries})</button>
                <button class="typer-small" id="impTourn" type="button">Turnieje (${nTourn})</button>
            </div>
            <div class="typer-editor-title" style="margin-top:16px">Ustawienia sezonu ligi</div>
            <div class="typer-row"><label>Nazwa sezonu<input id="stName" value="${esc(c.seasonName)}"></label>
            <label>Termin typowania tabel sezonu<input id="stDeadline" type="datetime-local" step="1" value="${toLocalInput(c.seasonDeadline)}"></label></div>
            <label class="typer-check"><input type="checkbox" id="stPublic" ${c.publicBeta ? 'checked' : ''}> Typer otwarty dla wszystkich graczy (poza betą)</label>
            ${LEAGUE_ORDER.map(teamsArea).join('')}
            <button class="typer-save" id="stSave" type="button">ZAPISZ USTAWIENIA</button>
            <div class="typer-row" style="margin-top:12px"><button class="typer-small" id="stStats" type="button">Pokaż statystyki</button></div>
            <pre id="stOut" class="typer-pre"></pre>`;
        const $ = (id) => area.querySelector('#' + id);
        $('impRosters').addEventListener('click', async () => {
            const rosters = {}; Object.keys(d.rosters || {}).forEach((t) => { if ((d.rosters[t] || []).length) rosters[t] = d.rosters[t]; });
            if (!Object.keys(rosters).length) { toast('W typer_data.js nie ma jeszcze składów', 'error'); return; }
            try { await call('typerAdminSaveConfig', { rosters }); await refresh(); toast(`Wgrano składy: ${Object.keys(rosters).length} drużyn ✔`, 'success'); } catch (e) { toast(errText(e), 'error'); }
        });
        $('impSeries').addEventListener('click', async () => {
            let n = 0;
            try {
                for (const id of SERIES_IDS) { const f = (d.series || {})[id]; if (f && (f.riders || []).length) { await call('typerAdminSaveSeries', { id, name: f.name || undefined, riders: f.riders }); n++; } }
                await refresh(); toast(n ? `Wgrano listy serii: ${n} ✔` : 'W typer_data.js nie ma jeszcze list', n ? 'success' : 'error');
            } catch (e) { toast(errText(e), 'error'); }
        });
        $('impTourn').addEventListener('click', async () => {
            let n = 0;
            try {
                for (const t of (d.tournaments || [])) {
                    const date = t.date ? new Date(t.date).getTime() : NaN;
                    if (!t.name || !Number.isFinite(date) || (t.riders || []).length < 3) continue;
                    await call('typerAdminSaveEvent', { kind: 'tournament', name: t.name, date, deadline: t.deadline ? new Date(t.deadline).getTime() : dayBefore2359(date), riders: t.riders }); n++;
                }
                await refresh(); toast(n ? `Wgrano turnieje: ${n} ✔` : 'Brak kompletnych turniejów w pliku (nazwa, data, min. 3 zawodników)', n ? 'success' : 'error');
            } catch (e) { toast(errText(e), 'error'); }
        });
        $('stSave').addEventListener('click', async () => {
            const teams = {}; LEAGUE_ORDER.forEach((l) => { teams[l] = parseTeams($('st_' + l).value); });
            const dl = fromLocalInput($('stDeadline').value);
            if (dl === null) { toast('Ustaw termin typowania sezonu', 'error'); return; }
            try { await call('typerAdminSaveConfig', { seasonName: $('stName').value, seasonDeadline: dl, teams, publicBeta: $('stPublic').checked }); await refresh(); toast('Zapisano ustawienia ✔', 'success'); viewAdmin(); }
            catch (e) { toast(errText(e), 'error'); }
        });
        $('stStats').addEventListener('click', async () => {
            try {
                const r = await call('typerAdminOverview');
                $('stOut').textContent = `Uczestnicy (min. ${r.minRounds} typowane): ${r.participants} · zarejestrowani: ${r.registered} · pula ${r.prize} zł\nTypy tabel sezonu: ${r.seasonPicks} (nieaktualnych po zmianie drużyn: ${r.stalePicks})\nWebhook Discorda: ${r.hasWebhook ? 'ustawiony' : 'brak'}\n` + Object.entries(r.roundPicks).map(([k, v]) => `${k}: ${v} typów`).join('\n');
            } catch (e) { toast(errText(e), 'error'); }
        });
    }

    window.openTyper = openTyper;
    window.closeTyper = closeTyper;
    window.__typerTest = { dayBefore2359, parseTeams, teamLines, toLocalInput, fromLocalInput };
})();
