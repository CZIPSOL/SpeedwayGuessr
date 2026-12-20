// ==============================================
// TYPER (beta) - klient
// Układ jak w pozostałych trybach: LEWA strona (logo, karta gracza, przyciski, powrót) i PRAWA strona (panel roboczy).
// - Typuj sezon: kolejność drużyn po całym sezonie (przeciągnij i upuść), 2 pkt za trafione miejsce
// - Typuj rundę: dokładny wynik meczów, lider każdej drużyny, pytanie TAK/NIE
// - Ranking (administratorzy widoczni, ale poza klasyfikacją), regulamin, panel administratora
// Dane, terminy i uprawnienia obsługuje serwer (functions/typer.js).
// Teraz widoczny tylko dla administratora (kafelek ma klasę admin-only).
// ==============================================
(function () {
    'use strict';

    const LEAGUE_ORDER = ['ekstraliga', 'metalkas', 'klz'];
    const LEAGUE_LABELS = { ekstraliga: 'PGE Ekstraliga', metalkas: 'Metalkas 2. Ekstraliga', klz: 'KLŻ' };
    const CONTACT_EMAIL = 'kontakt@speedwayguessr.pl';

    let state = null;
    let serverOffset = 0;
    let screen = null;
    let previousMenuDisplays = null;
    let currentView = 'home';
    let viewArg = null;
    let roundLeague = null;
    let rankData = null;          // { rows, participants, prize, myRank, at }
    const admin = { tab: 'rounds', league: 'ekstraliga', edit: null, resId: null };

    const esc = (s) => (typeof escapeHTML === 'function' ? escapeHTML(s) : String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const nowMs = () => Date.now() + serverOffset;
    const toast = (msg, type) => { if (typeof showToast === 'function') showToast(msg, type || 'normal'); };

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
    // 23:59:59 dnia poprzedzającego pierwszy mecz kolejki (zwykle czwartek)
    function dayBefore2359(ms) {
        const d = new Date(ms);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 23, 59, 59, 0).getTime();
    }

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
        return 'home';
    }
    function setTitle(text, showBack) {
        screen.querySelector('#typerTitle').innerHTML = text;
        screen.querySelector('#typerBack').style.visibility = showBack ? 'visible' : 'hidden';
    }

    const NAV = [
        { id: 'season', label: 'TYPUJ SEZON 🏆' },
        { id: 'rounds', label: 'TYPUJ RUNDĘ 🎯' },
        { id: 'ranking', label: 'RANKING 📊' },
        { id: 'rules', label: 'REGULAMIN 📜' },
        { divider: true, admin: true },
        { id: 'admin', label: 'PANEL ADMINA ⚙️', admin: true },
    ];
    function navFor(view) { return { season: 'season', rounds: 'rounds', round: 'rounds', ranking: 'ranking', rules: 'rules', admin: 'admin' }[view] || ''; }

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
            if (v === 'season' || v === 'rounds') guardedGo(v); else go(v);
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
            if (r.total !== last) { place = shown; last = r.total; }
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
        const fn = { home: viewHome, rules: viewRules, season: viewSeason, rounds: viewRounds, round: viewRound, ranking: viewRanking, admin: viewAdmin }[view];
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

    // ---------- strona główna trybu ----------
    function viewHome() {
        setTitle('TYPER – START', false);
        const c = state.config;
        const seasonOpen = nowMs() <= c.seasonDeadline && !c.seasonFinalized;
        const upcoming = state.rounds.filter((r) => !r.resultsEntered && nowMs() <= r.deadline).sort((a, b) => a.deadline - b.deadline)[0];
        const discord = state.discord && state.discord.linked
            ? `Discord: połączono${state.discord.username ? ' (' + esc(state.discord.username) + ')' : ''} ✔`
            : 'Zalecane: połącz konto Discord w profilu (łatwiejszy kontakt w sprawie nagrody).';
        body().innerHTML = `
            <div class="typer-prize">💰 Pula nagród dla TOP 3: <b>${state.prize} zł</b> · uczestników: ${state.participants}<br><small>50 os. → 100 zł, 100 os. → 200 zł (maksimum)</small></div>
            ${state.accepted ? '' : '<div class="typer-warn">Przed typowaniem zaakceptuj regulamin. <button class="typer-small" id="homeRules" type="button">Czytaj regulamin</button></div>'}
            <div class="typer-home-grid">
                <section class="typer-tile">
                    <h3>NAJBLIŻSZE TYPOWANIE</h3>
                    ${upcoming
                        ? `<div class="typer-upcoming-league">${esc(LEAGUE_LABELS[upcoming.league])}</div><div class="typer-upcoming-round">Kolejka ${upcoming.number}</div>
                           <div class="typer-hint">Do ${fmtDate(upcoming.deadline)} · pozostało ${fmtLeft(upcoming.deadline)}</div>
                           <button class="typer-save" id="homeRound" type="button">PRZEJDŹ DO TYPOWANIA</button>`
                        : '<div class="typer-empty">Brak otwartych kolejek do typowania.</div>'}
                </section>
                <section class="typer-tile">
                    <h3>TYPOWANIE SEZONU</h3>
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
        const r = body().querySelector('#homeRound'); if (r) r.addEventListener('click', () => guardedGo('round', upcoming.id));
        body().querySelector('#homeSeason').addEventListener('click', () => guardedGo('season'));
        const ru = body().querySelector('#homeRules'); if (ru) ru.addEventListener('click', () => go('rules'));
        loadRank('total').then((res) => {
            renderLeft();
            let place = 0, shown = 0, last = null; const rows = [];
            for (const row of res.rows) {
                if (!row.isAdmin) { if (shown >= 5) break; shown++; if (row.total !== last) { place = shown; last = row.total; } }
                rows.push(`<tr class="${row.isAdmin ? 'admin' : (row.isMe ? 'me' : '')}"><td>${row.isAdmin ? '–' : place}</td><td class="nick">${esc(row.nick)}${row.isAdmin ? ' <small>(admin)</small>' : ''}</td><td><b>${row.total}</b></td></tr>`);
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
        <p>1.1. Typer Speedway Guessr („Typer”) to <b>bezpłatna</b> zabawa towarzyska polegająca na przewidywaniu wyników rozgrywek żużlowych, dostępna w grze Speedway Guessr („Gra”).</p>
        <p>1.2. Organizatorem jest twórca Gry, występujący pod pseudonimem CZIPSOL („Organizator”). Kontakt: <b>${CONTACT_EMAIL}</b>.</p>
        <p>1.3. Udział w Typerze jest dobrowolny i <b>niczego nie kosztuje</b>: nie ma opłat, wpisowego, zakładów pieniężnych ani płatnych funkcji zwiększających szanse. Typer nie jest grą losową, zakładem wzajemnym ani grą hazardową; o wyniku decyduje wiedza i umiejętność przewidywania uczestnika.</p>
        <p>1.4. Typer nie jest związany z ligami, klubami ani zawodnikami, a nazwy i oznaczenia użyto wyłącznie w celach informacyjnych.</p>
        <h4>2. Warunki uczestnictwa</h4>
        <p>2.1. Aby wziąć udział, należy być <b>zalogowanym za pomocą konta Google</b>. Jedna osoba może posiadać <b>jedno</b> konto uczestnika. Zalecane jest dodatkowe połączenie konta Discord w profilu gracza, co ułatwia kontakt z laureatami.</p>
        <p>2.2. Osoba niepełnoletnia może uczestniczyć za zgodą rodzica lub opiekuna prawnego, który odbiera ewentualną nagrodę.</p>
        <p>2.3. Uczestnik akceptuje niniejszy Regulamin przed oddaniem pierwszego typu. Administratorzy Gry mogą typować, lecz nie są klasyfikowani i nie mogą wygrać nagród.</p>
        <h4>3. Typowanie sezonu</h4>
        <p>3.1. Przed sezonem uczestnik typuje <b>końcową kolejność wszystkich drużyn</b> w każdej z lig: PGE Ekstraliga, Metalkas 2. Ekstraliga oraz KLŻ (po zakończeniu fazy zasadniczej, play-offów i play-downów).</p>
        <p>3.2. Typy sezonu można składać i zmieniać do <b>${fmtDate(c.seasonDeadline)}</b>. Po tym terminie są zamknięte.</p>
        <p>3.3. Za każdą drużynę umieszczoną na <b>dokładnie tym miejscu</b>, które zajmie w końcowej tabeli, uczestnik otrzymuje <b>${sc.seasonExact} pkt</b>.</p>
        <p>3.4. Lista drużyn KLŻ (i innych lig) może ulec zmianie, np. po wycofaniu klubu. W takim przypadku typ w danej lidze staje się nieaktualny i uczestnik powinien go zaktualizować; typ nieaktualny nie przynosi punktów za nieistniejące pozycje.</p>
        <h4>4. Typowanie rund</h4>
        <p>4.1. Dla wybranych kolejek lig uczestnik typuje wszystkie mecze kolejki (zwykle 4 pary). Typy można składać i zmieniać do terminu podanego przy kolejce, zwykle do <b>23:59:59 dnia poprzedzającego pierwszy mecz</b> kolejki (najczęściej czwartek).</p>
        <p>4.2. W każdym meczu uczestnik wpisuje <b>dokładny wynik</b> (liczba punktów obu drużyn, 0-90). Po wpisaniu wyniku jednej drużyny system jednorazowo podpowiada wynik drugiej do sumy 90; uczestnik może go dowolnie zmienić.</p>
        <p>4.3. Dodatkowo uczestnik wskazuje <b>lidera każdej z drużyn</b> w danym meczu (zawodnika z największą liczbą punktów) oraz, jeśli Organizator przygotował, odpowiada na pytanie <b>TAK/NIE</b>.</p>
        <h4>5. Punktacja kolejek</h4>
        <p>5.1. Dokładny wynik meczu: <b>${sc.roundExact} pkt</b>. Trafiony zwycięzca (bez dokładnego wyniku): <b>${sc.roundWinner} pkt</b>. Trafiony remis: <b>${sc.roundDraw} pkt</b>.</p>
        <p>5.2. Trafiony lider drużyny: <b>${sc.leader} pkt</b> za każdego. W razie równej liczby punktów kilku zawodników Organizator może uznać wszystkich za liderów.</p>
        <p>5.3. Poprawna odpowiedź na pytanie TAK/NIE: <b>${sc.question} pkt</b>.</p>
        <p>5.4. Wyniki, liderów i odpowiedzi wprowadza Organizator na podstawie oficjalnych wyników i protokołów meczowych. Wprowadzone dane są ostateczne, z zastrzeżeniem korekty oczywistych błędów.</p>
        <h4>6. Ranking i terminy</h4>
        <p>6.1. Ranking ogólny to suma punktów za sezon i kolejki. Konta administratorów są widoczne w rankingu, ale nie zajmują w nim miejsc.</p>
        <p>6.2. W razie równej liczby punktów uczestnicy zajmują to samo miejsce, a nagrody za zajęte miejsca sumuje się i dzieli równo.</p>
        <p>6.3. W razie zmiany terminarza (przełożenie, odwołanie meczu, walkower) Organizator może zmienić terminy lub zasady rozliczenia danej kolejki i poinformuje o tym w Grze lub na Discordzie.</p>
        <h4>7. Nagrody</h4>
        <p>7.1. Pula nagród dla <b>trzech najlepszych uczestników</b> klasyfikacji ogólnej wynosi <b>50 zł</b>. Pula rośnie wraz z liczbą uczestników: <b>przy 50 uczestnikach 100 zł, przy 100 uczestnikach 200 zł</b> (kwota maksymalna). Uczestnikiem jest osoba, która złożyła co najmniej jeden typ.</p>
        <p>7.2. Podział puli między miejsca 1-3: 50% / 30% / 20%.</p>
        <p>7.3. Nagrody wypłacane są po zakończeniu sezonu w formie ustalonej z laureatem (np. przelew). Laureat kontaktowany jest przez Google/Discord lub e-mail i ma 14 dni na odpowiedź, po czym nagroda przechodzi na kolejną osobę klasyfikacji.</p>
        <p>7.4. Ewentualne obowiązki podatkowe wynikają z obowiązujących przepisów i są realizowane zgodnie z nimi.</p>
        <h4>8. Zasady fair play</h4>
        <p>8.1. Zabronione jest korzystanie z wielu kont, botów, skryptów i ingerowanie w działanie Gry. Organizator może wykluczyć uczestnika naruszającego Regulamin i usunąć jego typy oraz punkty.</p>
        <p>8.2. Pseudonimy nie mogą być wulgarne, obraźliwe ani naruszać praw osób trzecich.</p>
        <h4>9. Dane osobowe</h4>
        <p>9.1. Organizator przetwarza pseudonim, identyfikator konta Google oraz (opcjonalnie) nazwę konta Discord wyłącznie w celu prowadzenia Typera, rankingu i kontaktu z laureatami, zgodnie z Polityką Prywatności Gry (RODO). Nick i punkty są widoczne w rankingu.</p>
        <p>9.2. Uczestnik może żądać dostępu do danych, ich sprostowania lub usunięcia (co oznacza rezygnację z udziału) pod adresem ${CONTACT_EMAIL}.</p>
        <h4>10. Odpowiedzialność i postanowienia końcowe</h4>
        <p>10.1. Organizator dokłada starań, aby Typer działał nieprzerwanie, lecz nie odpowiada za przerwy techniczne, błędy w danych źródłowych ani czynniki niezależne od Organizatora.</p>
        <p>10.2. Reklamacje można zgłaszać na ${CONTACT_EMAIL} w ciągu 14 dni od publikacji wyników danego etapu.</p>
        <p>10.3. Regulamin może być zmieniany; zmiany wymagają ponownej akceptacji przed kolejnym typowaniem. W sprawach nieuregulowanych stosuje się prawo polskie.</p>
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

    // ---------- typowanie sezonu ----------
    function viewSeason() {
        setTitle('TYPUJ SEZON', true);
        const c = state.config;
        const leagues = LEAGUE_ORDER.filter((l) => (c.teams[l] || []).length);
        const open = nowMs() <= c.seasonDeadline && !c.seasonFinalized;
        let html = `<div class="typer-info">Sezon <b>${esc(c.seasonName)}</b>. Typujesz <b>końcową kolejność</b> drużyn po całym sezonie (zasadnicza + play-offy + play-downy). Za każdą drużynę na dokładnym miejscu: <b>${c.scoring.seasonExact} pkt</b>.<br>${open ? `Czas na typowanie: do <b>${fmtDate(c.seasonDeadline)}</b> (za ${fmtLeft(c.seasonDeadline)}).` : 'Typowanie sezonu jest zamknięte.'}</div>`;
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

    // ---------- typowanie rund ----------
    function viewRounds() {
        setTitle('TYPUJ RUNDĘ', true);
        const leagues = LEAGUE_ORDER.filter((l) => state.rounds.some((r) => r.league === l));
        if (!leagues.length) { body().innerHTML = '<div class="typer-empty">Organizator nie dodał jeszcze żadnych kolejek.</div>'; return; }
        if (!roundLeague || !leagues.includes(roundLeague)) roundLeague = leagues[0];
        const tabs = leagues.map((l) => `<button class="typer-tab${l === roundLeague ? ' active' : ''}" data-league="${l}">${esc(LEAGUE_LABELS[l])}</button>`).join('');
        const list = state.rounds.filter((r) => r.league === roundLeague).map((r) => {
            const open = nowMs() <= r.deadline;
            const picked = state.myRounds[r.id] ? Object.keys(state.myRounds[r.id]).length : 0;
            const pts = state.myRoundPoints[r.id];
            const status = r.resultsEntered ? `Wyniki${pts ? ` · ${pts.pts} pkt` : ''}` : (open ? `Otwarta (za ${fmtLeft(r.deadline)})` : 'Zamknięta');
            return `<button class="typer-round-card ${open ? 'open' : 'closed'}" data-round="${r.id}"><b>Kolejka ${r.number}</b><span>${esc(status)}</span><small>Termin: ${fmtDate(r.deadline)} · Typy: ${picked}/${r.matches.length}</small></button>`;
        }).join('');
        body().innerHTML = `<div class="typer-tabs">${tabs}</div><div class="typer-rounds">${list}</div>`;
        body().querySelectorAll('.typer-tab').forEach((b) => b.addEventListener('click', () => { roundLeague = b.dataset.league; viewRounds(); }));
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
            const result = (played || m.homeLeaders.length || m.awayLeaders.length || m.answer)
                ? `<div class="typer-actual">Wynik: <b>${played ? m.homeScore + ':' + m.awayScore : '-'}</b>${m.homeLeaders.length ? ` · lider gosp.: ${esc(m.homeLeaders.join(', '))}` : ''}${m.awayLeaders.length ? ` · lider gości: ${esc(m.awayLeaders.join(', '))}` : ''}${m.answer ? ` · odpowiedź: ${m.answer === 'yes' ? 'TAK' : 'NIE'}` : ''}</div>` : '';
            return `<div class="typer-match" data-id="${m.id}" data-auto="${pick.h !== undefined ? 'done' : ''}">
                <div class="typer-teams"><span><b>${esc(m.homeShort || m.home)}</b><small>${esc(m.home)}</small></span><i>vs</i><span><b>${esc(m.awayShort || m.away)}</b><small>${esc(m.away)}</small></span></div>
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
        body().innerHTML = `<div class="typer-info">${open ? `Typowanie do <b>${fmtDate(round.deadline)}</b> (za ${fmtLeft(round.deadline)}).` : 'Typowanie tej kolejki jest zamknięte.'} ${pts ? `<br>Twoje punkty w kolejce: <b>${pts.pts}</b>.` : ''}<br><small>Dokładny wynik ${sc.roundExact} pkt · zwycięzca ${sc.roundWinner} pkt · remis ${sc.roundDraw} pkt · lider ${sc.leader} pkt · pytanie ${sc.question} pkt. Wpisz wynik jednej drużyny, a druga uzupełni się do 90 (raz; możesz zmienić).</small></div>${cards}${scoreList}${open ? '<button class="typer-save" id="typerSaveRound">ZAPISZ TYPY KOLEJKI</button>' : ''}`;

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

    // ---------- ranking ----------
    async function viewRanking(kind) {
        kind = kind || viewArg || 'total';
        setTitle('RANKING TYPERA', true);
        const tab = (k, label) => `<button class="typer-tab${k === kind ? ' active' : ''}" data-kind="${k}">${label}</button>`;
        body().innerHTML = `<div class="typer-tabs">${tab('total', 'OGÓLNY')}${tab('season', 'SEZON')}${tab('rounds', 'KOLEJKI')}</div><div id="typerRankBody" class="typer-loading">Ładowanie...</div>`;
        body().querySelectorAll('.typer-tab').forEach((b) => b.addEventListener('click', () => { viewArg = b.dataset.kind; viewRanking(b.dataset.kind); }));
        try {
            const res = await loadRank(kind);
            renderLeft();
            const col = { total: 'total', season: 'seasonPoints', rounds: 'roundPoints' }[kind];
            // miejsca przyznajemy tylko graczom (admin jest widoczny, ale bez numeru); remisy dzielą miejsce
            let rank = 0, shown = 0, lastPts = null;
            const rows = res.rows.map((r) => {
                if (r.isAdmin) return `<tr class="admin"><td>–</td><td class="nick">${esc(r.nick)} <small>(admin)</small></td><td>${r.rounds}</td><td>${r[col]}</td></tr>`;
                shown++;
                if (r[col] !== lastPts) { rank = shown; lastPts = r[col]; }
                const medal = rank === 1 ? '🥇 ' : (rank === 2 ? '🥈 ' : (rank === 3 ? '🥉 ' : ''));
                return `<tr class="${r.isMe ? 'me' : ''}"><td>${medal}${rank}</td><td class="nick">${esc(r.nick)}</td><td>${r.rounds}</td><td><b>${r[col]}</b></td></tr>`;
            }).join('');
            const el = body().querySelector('#typerRankBody');
            if (el) el.outerHTML = `<div class="typer-prize" style="margin-bottom:10px">💰 Pula dla TOP 3: <b>${res.prize} zł</b> · uczestników: ${res.participants}</div><table class="typer-table"><thead><tr><th>#</th><th>Nick</th><th>Kolejki</th><th>Pkt</th></tr></thead><tbody>${rows || '<tr><td colspan="4">Brak wyników.</td></tr>'}</tbody></table>`;
        } catch (e) { const el = body().querySelector('#typerRankBody'); if (el) el.innerHTML = esc(errText(e)); }
    }

    // ==============================================
    // PANEL ADMINA (prostszy: 4 zakładki, składy zapamiętywane)
    // ==============================================
    const teamLines = (teams) => (teams || []).map((t) => `${t.name} | ${t.short}`).join('\n');
    function parseTeams(text) {
        return text.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
            const [name, short] = line.split('|').map((x) => x.trim());
            return { name, short: short || '' };
        });
    }
    const csv = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
    const rosterOf = (team) => ((state.config.rosters || {})[team] || []).join(', ');

    function viewAdmin() {
        setTitle('PANEL ADMINA ⚙️', true);
        const tabs = [['rounds', 'KOLEJKI'], ['results', 'WYNIKI'], ['season', 'KONIEC SEZONU'], ['settings', 'USTAWIENIA']];
        body().innerHTML = `
            <div class="typer-tabs typer-admin-tabs">${tabs.map(([k, l]) => `<button class="typer-tab${admin.tab === k ? ' active' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>
            <div id="adminContent"></div>`;
        body().querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { admin.tab = b.dataset.tab; admin.edit = null; viewAdmin(); }));
        const area = body().querySelector('#adminContent');
        ({ rounds: adminRounds, results: adminResults, season: adminSeason, settings: adminSettings }[admin.tab])(area);
    }

    // ---- zakładka KOLEJKI: lista + edytor ----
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
        if (!existing) $('edLeague').addEventListener('change', () => {
            admin.league = $('edLeague').value; admin.edit = { id: null }; viewAdmin();
        });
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
                await call('typerAdminSaveRound', { league: curLeague(), number: Number($('edNumber').value), deadline, matches: list });
                await refresh(); admin.league = curLeague(); admin.edit = null; toast('Zapisano kolejkę ✔', 'success'); viewAdmin();
            } catch (e) { toast(errText(e), 'error'); btn.disabled = false; }
        });
    }

    // ---- zakładka WYNIKI ----
    function adminResults(area) {
        if (!state.rounds.length) { area.innerHTML = '<div class="typer-empty">Najpierw dodaj kolejkę w zakładce KOLEJKI.</div>'; return; }
        if (!admin.resId || !state.rounds.some((r) => r.id === admin.resId)) {
            const pending = state.rounds.filter((r) => !r.resultsEntered && nowMs() > r.deadline)[0];
            admin.resId = (pending || state.rounds[state.rounds.length - 1]).id;
        }
        const round = state.rounds.find((r) => r.id === admin.resId);
        const opts = state.rounds.map((r) => `<option value="${r.id}" ${r.id === round.id ? 'selected' : ''}>${esc(LEAGUE_LABELS[r.league])} - kolejka ${r.number}${r.resultsEntered ? ' ✔' : ''}</option>`).join('');
        const chips = (side, riders, sel) => riders.map((n) => `<button type="button" class="typer-chip${sel.includes(n) ? ' sel' : ''}" data-side="${side}" data-name="${esc(n)}">${esc(n)}</button>`).join('');
        const cards = round.matches.map((m) => `
            <div class="typer-res" data-id="${m.id}">
                <div class="typer-resline"><span>${esc(m.homeShort || m.home)}</span><input class="r-h" type="number" min="0" max="90" value="${m.homeScore === null ? '' : m.homeScore}"><b>:</b><input class="r-a" type="number" min="0" max="90" value="${m.awayScore === null ? '' : m.awayScore}"><span>${esc(m.awayShort || m.away)}</span></div>
                ${m.homeRiders.length ? `<div class="typer-chiprow"><b>Lider ${esc(m.homeShort || m.home)}:</b>${chips('h', m.homeRiders, m.homeLeaders)}</div>` : ''}
                ${m.awayRiders.length ? `<div class="typer-chiprow"><b>Lider ${esc(m.awayShort || m.away)}:</b>${chips('a', m.awayRiders, m.awayLeaders)}</div>` : ''}
                ${m.question ? `<div class="typer-chiprow"><b>${esc(m.question)}</b><button type="button" class="typer-chip${m.answer === 'yes' ? ' sel' : ''}" data-ans="yes">TAK</button><button type="button" class="typer-chip${m.answer === 'no' ? ' sel' : ''}" data-ans="no">NIE</button></div>` : ''}
            </div>`).join('');
        area.innerHTML = `
            <label>Kolejka<select id="resSel">${opts}</select></label>
            <div class="typer-hint">Wpisz wynik, kliknij zawodników z największą liczbą punktów (przy remisie punktów możesz zaznaczyć kilku) i odpowiedź na pytanie. Zapis od razu przelicza punkty graczy.</div>
            ${cards}
            <button class="typer-save" id="resSave" type="button">ZAPISZ WYNIKI I PRZELICZ PUNKTY</button>`;
        area.querySelector('#resSel').addEventListener('change', (e) => { admin.resId = e.target.value; viewAdmin(); });
        area.querySelectorAll('.typer-chip').forEach((chip) => chip.addEventListener('click', () => {
            if (chip.dataset.ans) { const was = chip.classList.contains('sel'); chip.parentNode.querySelectorAll('[data-ans]').forEach((x) => x.classList.remove('sel')); if (!was) chip.classList.add('sel'); }
            else chip.classList.toggle('sel');
        }));
        area.querySelector('#resSave').addEventListener('click', async () => {
            const results = Array.from(area.querySelectorAll('.typer-res')).map((row) => {
                const h = row.querySelector('.r-h').value, a = row.querySelector('.r-a').value;
                const ans = row.querySelector('[data-ans].sel');
                return {
                    id: row.dataset.id, homeScore: h === '' ? null : Number(h), awayScore: a === '' ? null : Number(a),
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

    // ---- zakładka KONIEC SEZONU ----
    function adminSeason(area) {
        const c = state.config;
        const leagues = LEAGUE_ORDER.filter((l) => (c.teams[l] || []).length);
        area.innerHTML = `
            <div class="typer-info">Ułóż <b>końcowe tabele</b> lig (przeciągnij drużyny) i kliknij przycisk na dole. Punkty za typy sezonu zostaną przeliczone wszystkim graczom.${c.seasonFinalized ? '<br><b>Sezon był już zakończony</b> - ponowne zapisanie przeliczy punkty od nowa.' : ''}</div>
            ${leagues.map((l) => `<div class="typer-league"><h3>${esc(LEAGUE_LABELS[l])}</h3>${listHtml(l, (c.finalStandings && c.finalStandings[l]) || c.teams[l].map((x) => x.name), c.teams[l], false, null)}</div>`).join('') || '<div class="typer-empty">Najpierw ustaw drużyny w zakładce USTAWIENIA.</div>'}
            <button class="typer-save" id="finBtn" type="button">ZAKOŃCZ SEZON I PRZELICZ PUNKTY</button>`;
        area.querySelectorAll('.typer-sortable').forEach((ul) => makeSortable(ul));
        area.querySelector('#finBtn').addEventListener('click', async () => {
            if (!confirm('Zakończyć sezon i przeliczyć punkty za typy sezonu?')) return;
            const standings = {};
            area.querySelectorAll('.typer-sortable').forEach((ul) => { standings[ul.dataset.league] = readOrder(ul); });
            try { const r = await call('typerAdminFinalizeSeason', { standings }); await refresh(); toast(`Sezon zakończony, przeliczono graczy: ${r.scoredUsers} ✔`, 'success'); viewAdmin(); }
            catch (e) { toast(errText(e), 'error'); }
        });
    }

    // ---- zakładka USTAWIENIA ----
    function adminSettings(area) {
        const c = state.config;
        const teamsArea = (l) => `<label>${esc(LEAGUE_LABELS[l])} (jedna drużyna w wierszu: Nazwa | SKR)<textarea id="st_${l}" rows="8">${esc(teamLines(c.teams[l]))}</textarea></label>`;
        area.innerHTML = `
            <div class="typer-row"><label>Nazwa sezonu<input id="stName" value="${esc(c.seasonName)}"></label>
            <label>Termin typowania sezonu<input id="stDeadline" type="datetime-local" step="1" value="${toLocalInput(c.seasonDeadline)}"></label></div>
            <label class="typer-check"><input type="checkbox" id="stPublic" ${c.publicBeta ? 'checked' : ''}> Typer otwarty dla wszystkich graczy (poza betą)</label>
            ${LEAGUE_ORDER.map(teamsArea).join('')}
            <button class="typer-save" id="stSave" type="button">ZAPISZ USTAWIENIA</button>
            <div class="typer-row" style="margin-top:12px"><button class="typer-small" id="stStats" type="button">Pokaż statystyki</button></div>
            <pre id="stOut" class="typer-pre"></pre>`;
        const $ = (id) => area.querySelector('#' + id);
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
                $('stOut').textContent = `Uczestnicy: ${r.participants} (pula ${r.prize} zł)\nTypy sezonu: ${r.seasonPicks} (nieaktualnych po zmianie drużyn: ${r.stalePicks})\n` + Object.entries(r.roundPicks).map(([k, v]) => `${k}: ${v} typów`).join('\n');
            } catch (e) { toast(errText(e), 'error'); }
        });
    }

    window.openTyper = openTyper;
    window.closeTyper = closeTyper;
    window.__typerTest = { dayBefore2359, parseTeams, teamLines, toLocalInput, fromLocalInput };
})();
