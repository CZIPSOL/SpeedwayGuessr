// ==============================================
// TYPER (beta) - klient
// - Typuj sezon: kolejność drużyn po całym sezonie (przeciągnij i upuść), 2 pkt za trafione miejsce
// - Typuj rundę: dokładny wynik 4 meczów, lider każdej drużyny, pytanie TAK/NIE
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
    let overlay = null;
    let currentView = 'menu';
    let viewArg = null;
    let roundLeague = null;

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

    // ---------- ekran ----------
    function ensureOverlay() {
        if (overlay) return overlay;
        overlay = document.createElement('div');
        overlay.id = 'typerOverlay';
            overlay.className = 'typer-screen desktop-menu-wrapper';
            overlay.style.display = 'none';
        overlay.innerHTML = `
                <section class="typer-main">
                <div class="typer-header">
                    <button class="typer-back" id="typerBack" type="button" style="visibility:hidden">←</button>
                    <h2 id="typerTitle">TYPER</h2>
                        <button class="typer-close" id="typerClose" type="button" aria-label="Powrót do menu">✕</button>
                </div>
                <div id="typerBody" class="typer-body"></div>
                </section>
                <aside class="typer-sidebar">
                    <section class="typer-side-card">
                        <h2>NAJBLIŻSZE TYPOWANIE</h2>
                        <div id="typerUpcoming" class="typer-side-content"><div class="typer-loading">Ładowanie...</div></div>
                    </section>
                    <section class="typer-side-card">
                        <h2>AKTUALNA TABELA TYPERA</h2>
                        <div id="typerSidebarRankBody" class="typer-side-content"><div class="typer-loading">Ładowanie...</div></div>
                    </section>
                </aside>`;
        document.body.appendChild(overlay);
        overlay.querySelector('#typerClose').addEventListener('click', closeTyper);
        overlay.querySelector('#typerBack').addEventListener('click', () => go(currentView === 'round' ? 'rounds' : 'menu'));
        return overlay;
    }
    function setTitle(text, showBack) {
        overlay.querySelector('#typerTitle').innerHTML = text;
        overlay.querySelector('#typerBack').style.visibility = showBack ? 'visible' : 'hidden';
    }
    const body = () => overlay.querySelector('#typerBody');

    async function refresh() {
        const res = await call('typerGetState');
        state = res;
        serverOffset = res.now - Date.now();
        renderSidebar();
        return res;
    }

    async function openTyper() {
        ensureOverlay();
        if (!previousMenuDisplays) {
            const menuIds = ['mainMenuContainer', 'desktopMainMenu'];
            const menus = menuIds.map((id) => document.getElementById(id)).filter(Boolean);
            previousMenuDisplays = menus.map((menu) => ({ menu, display: menu.style.display }));
        }
        previousMenuDisplays.forEach(({ menu }) => { menu.style.display = 'none'; });
        overlay.style.display = 'grid';
        setTitle('TYPER <span class="typer-beta">BETA</span>', false);
        body().innerHTML = '<div class="typer-loading">Ładowanie...</div>';
        try { await refresh(); go('menu'); }
        catch (e) {
            const message = esc(errText(e));
            body().innerHTML = `<div class="typer-error">${message}</div>`;
            overlay.querySelector('#typerUpcoming').innerHTML = `<div class="typer-error">${message}</div>`;
            overlay.querySelector('#typerSidebarRankBody').innerHTML = `<div class="typer-error">${message}</div>`;
        }
    }
    let previousMenuDisplays = null;
    function closeTyper() {
        if (!overlay) return;
        overlay.style.display = 'none';
        (previousMenuDisplays || []).forEach(({ menu, display }) => { menu.style.display = display; });
        previousMenuDisplays = null;
    }

    async function renderSidebar() {
        const upcomingEl = overlay.querySelector('#typerUpcoming');
        const rankingEl = overlay.querySelector('#typerSidebarRankBody');
        const upcoming = state.rounds
            .filter((round) => !round.resultsEntered && nowMs() <= round.deadline)
            .sort((a, b) => a.deadline - b.deadline)[0];

        upcomingEl.innerHTML = upcoming
            ? `<div class="typer-upcoming-league">${esc(LEAGUE_LABELS[upcoming.league])}</div>
                <div class="typer-upcoming-round">Kolejka ${upcoming.number}</div>
                <div class="typer-hint">Typowanie do ${fmtDate(upcoming.deadline)}<br>Pozostało: ${fmtLeft(upcoming.deadline)}</div>
                <button class="typer-save" type="button" data-typer-round="${esc(upcoming.id)}">PRZEJDŹ DO TYPOWANIA</button>`
            : '<div class="typer-empty">Brak otwartych kolejek do typowania.</div>';

        const roundButton = upcomingEl.querySelector('[data-typer-round]');
        if (roundButton) roundButton.addEventListener('click', () => guardedGo('round', roundButton.dataset.typerRound));

        rankingEl.innerHTML = '<div class="typer-loading">Ładowanie tabeli...</div>';
        try {
            const res = await call('typerGetRanking', { kind: 'total' });
            let shown = 0, rank = 0, lastPoints = null;
            const rows = [];
            for (const row of res.rows) {
                if (!row.isAdmin) {
                    if (shown >= 5) break;
                    shown++;
                    if (row.total !== lastPoints) { rank = shown; lastPoints = row.total; }
                }
                rows.push(`<tr class="${row.isAdmin ? 'admin' : (row.isMe ? 'me' : '')}">
                    <td>${row.isAdmin ? '–' : rank}</td>
                    <td class="nick">${esc(row.nick)}${row.isAdmin ? ' <small>(admin)</small>' : ''}</td>
                    <td><b>${row.total}</b></td>
                </tr>`);
            }
            rankingEl.innerHTML = `<div class="typer-side-table-wrap"><table class="typer-table typer-side-table">
                <thead><tr><th>#</th><th>Nick</th><th>Pkt</th></tr></thead>
                <tbody>${rows.join('') || '<tr><td colspan="3">Brak wyników.</td></tr>'}</tbody>
            </table></div>`;
        } catch (e) {
            rankingEl.innerHTML = `<div class="typer-error">${esc(errText(e))}</div>`;
        }
    }

    function go(view, arg) {
        currentView = view; viewArg = arg || null;
        const fn = { menu: viewMenu, rules: viewRules, season: viewSeason, rounds: viewRounds, round: viewRound, ranking: viewRanking, admin: viewAdmin }[view];
        if (fn) fn();
    }

    // wejście do typowania wymaga konta Google i akceptacji regulaminu
    function guardedGo(view, arg) {
        if (!state.isAdmin && state.provider !== 'google.com') {
            setTitle('TYPER', true);
            body().innerHTML = '<div class="typer-empty">Aby wziąć udział w Typerze, zaloguj się kontem Google (Profil → Zaloguj przez Google).</div>';
            return;
        }
        if (!state.accepted) { go('rules', { next: view, nextArg: arg }); return; }
        go(view, arg);
    }

    // ---------- menu ----------
    function viewMenu() {
        setTitle('TYPER <span class="typer-beta">BETA</span>', false);
        const c = state.config;
        const seasonOpen = nowMs() <= c.seasonDeadline && !c.seasonFinalized;
        const openRounds = state.rounds.filter((r) => nowMs() <= r.deadline).length;
        const seasonSub = seasonOpen ? `Do ${fmtDate(c.seasonDeadline)} (za ${fmtLeft(c.seasonDeadline)})` : 'Typowanie sezonu zamknięte';
        const sc = state.myScore;
        const discord = state.discord && state.discord.linked
            ? `Discord: połączono${state.discord.username ? ' (' + esc(state.discord.username) + ')' : ''} ✔`
            : 'Zalecane: połącz konto Discord w profilu (łatwiejszy kontakt w sprawie nagrody).';
        body().innerHTML = `
            <div class="typer-prize">💰 Pula nagród dla TOP 3: <b>${state.prize} zł</b> · uczestników: ${state.participants}<br><small>50 os. → 100 zł, 100 os. → 200 zł (maksimum)</small></div>
            <div class="typer-score">${sc ? `Twoje punkty: <b>${sc.total || 0}</b> (sezon ${sc.seasonPoints || 0}, kolejki ${sc.roundPoints || 0})` : 'Nie masz jeszcze punktów'}</div>
            <button class="typer-menu-btn" data-go="season"><span class="ico">🏆</span><span><b>TYPUJ SEZON</b><small>${esc(seasonSub)}</small></span></button>
            <button class="typer-menu-btn" data-go="rounds"><span class="ico">🎯</span><span><b>TYPUJ RUNDĘ</b><small>${openRounds ? `Otwarte kolejki: ${openRounds}` : 'Brak otwartych kolejek'}</small></span></button>
            <button class="typer-menu-btn" data-go="ranking"><span class="ico">📊</span><span><b>RANKING</b><small>Klasyfikacja typerów</small></span></button>
            <button class="typer-menu-btn" data-go="rules"><span class="ico">📜</span><span><b>REGULAMIN</b><small>${state.accepted ? 'Zaakceptowany ✔' : 'Wymaga akceptacji przed typowaniem'}</small></span></button>
            ${state.isAdmin ? '<button class="typer-menu-btn admin" data-go="admin"><span class="ico">⚙️</span><span><b>PANEL ADMINA</b><small>Kolejki, wyniki, ustawienia sezonu</small></span></button>' : ''}
            <div class="typer-hint" style="margin-top:12px">${discord}</div>`;
        body().querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
            const v = b.dataset.go;
            if (v === 'season' || v === 'rounds') guardedGo(v); else go(v);
        }));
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
                go(arg.next || 'menu', arg.nextArg);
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
            const res = await call('typerGetRanking', { kind });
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
            body().querySelector('#typerRankBody').outerHTML = `<div class="typer-prize" style="margin-bottom:10px">💰 Pula dla TOP 3: <b>${res.prize} zł</b> · uczestników: ${res.participants}</div><table class="typer-table"><thead><tr><th>#</th><th>Nick</th><th>Kolejki</th><th>Pkt</th></tr></thead><tbody>${rows || '<tr><td colspan="4">Brak wyników.</td></tr>'}</tbody></table>`;
        } catch (e) { body().querySelector('#typerRankBody').innerHTML = esc(errText(e)); }
    }

    // ---------- panel administratora ----------
    const teamLines = (teams) => (teams || []).map((t) => `${t.name} | ${t.short}`).join('\n');
    function parseTeams(text) {
        return text.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
            const [name, short] = line.split('|').map((x) => x.trim());
            return { name, short: short || '' };
        });
    }
    const csv = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);

    function matchRowHtml(l, i, m) {
        const names = (state.config.teams[l] || []).map((t) => t.name);
        const opts = (sel) => '<option value="">- drużyna -</option>' + names.map((n) => `<option value="${esc(n)}" ${n === sel ? 'selected' : ''}>${esc(n)}</option>`).join('');
        return `<div class="typer-mrow" data-i="${i}">
            <div class="typer-row"><label>Gospodarz<select class="m-home">${opts(m && m.home)}</select></label><label>Gość<select class="m-away">${opts(m && m.away)}</select></label></div>
            <label>Skład gospodarzy (po przecinku)<input class="m-hr" value="${esc(m ? m.homeRiders.join(', ') : '')}" placeholder="Holder, Przedpełski, Lambert"></label>
            <label>Skład gości (po przecinku)<input class="m-ar" value="${esc(m ? m.awayRiders.join(', ') : '')}"></label>
            <label>Pytanie TAK/NIE (opcjonalnie)<input class="m-q" value="${esc(m ? m.question : '')}" placeholder="Czy zawodnik XYZ zdobędzie więcej niż 5 pkt (bez bonusów)?"></label></div>`;
    }

    function viewAdmin() {
        setTitle('PANEL ADMINA', true);
        const c = state.config;
        const teamsArea = (l) => `<label>${esc(LEAGUE_LABELS[l])} (wiersz: Nazwa | SKR)<textarea id="adminTeams_${l}" rows="8">${esc(teamLines(c.teams[l]))}</textarea></label>`;
        const roundOptions = state.rounds.map((r) => `<option value="${r.id}">${esc(LEAGUE_LABELS[r.league])} - kolejka ${r.number}</option>`).join('');
        body().innerHTML = `
            <div class="typer-prize" style="margin-bottom:10px">Uczestników: ${state.participants} · pula: ${state.prize} zł</div>
            <details class="typer-admin" open><summary>1. Ustawienia sezonu i drużyny</summary>
                <label>Nazwa sezonu<input id="adminSeasonName" value="${esc(c.seasonName)}"></label>
                <label>Termin typowania sezonu<input id="adminSeasonDeadline" type="datetime-local" step="1" value="${toLocalInput(c.seasonDeadline)}"></label>
                ${LEAGUE_ORDER.map(teamsArea).join('')}
                <label class="typer-check"><input type="checkbox" id="adminPublic" ${c.publicBeta ? 'checked' : ''}> Typer otwarty dla wszystkich graczy (poza betą)</label>
                <button class="typer-save" id="adminSaveConfig">ZAPISZ USTAWIENIA</button>
            </details>
            <details class="typer-admin"><summary>2. Dodaj / edytuj kolejkę</summary>
                <div class="typer-row"><label>Wczytaj istniejącą<select id="adminRoundSel"><option value="">- nowa -</option>${roundOptions}</select></label>
                <label>Liga<select id="adminRoundLeague">${LEAGUE_ORDER.map((l) => `<option value="${l}">${esc(LEAGUE_LABELS[l])}</option>`).join('')}</select></label>
                <label>Numer<input id="adminRoundNumber" type="number" min="1" max="60" value="1"></label></div>
                <label>Data pierwszego meczu kolejki<input id="adminRoundDate" type="datetime-local"></label>
                <label>Termin typowania (domyślnie 23:59:59 dnia poprzedzającego mecz)<input id="adminRoundDeadline" type="datetime-local" step="1"></label>
                <div id="adminMatches"></div>
                <div class="typer-row"><button type="button" class="typer-small" id="adminAddMatch">+ dodaj mecz</button></div>
                <div class="typer-row"><button class="typer-save" id="adminSaveRound">ZAPISZ KOLEJKĘ</button><button class="typer-small danger" id="adminDeleteRound">Usuń kolejkę</button></div>
            </details>
            <details class="typer-admin"><summary>3. Wyniki kolejki (wynik, liderzy, odpowiedź)</summary>
                <label>Kolejka<select id="adminResSel"><option value="">- wybierz -</option>${roundOptions}</select></label>
                <div id="adminResRows"></div>
                <button class="typer-save" id="adminSaveResults" style="display:none">ZAPISZ WYNIKI I PRZELICZ PUNKTY</button>
            </details>
            <details class="typer-admin"><summary>4. Koniec sezonu (tabele końcowe)</summary>
                <div class="typer-hint">Ułóż końcowe tabele (przeciągnij) i przelicz punkty za typy sezonu.</div>
                ${LEAGUE_ORDER.filter((l) => (c.teams[l] || []).length).map((l) => `<div class="typer-league"><h3>${esc(LEAGUE_LABELS[l])}</h3>${listHtml(l, (c.finalStandings && c.finalStandings[l]) || c.teams[l].map((x) => x.name), c.teams[l], false, null)}</div>`).join('')}
                <button class="typer-save" id="adminFinalize">ZAKOŃCZ SEZON I PRZELICZ</button>
            </details>
            <details class="typer-admin"><summary>5. Podsumowanie</summary>
                <button class="typer-small" id="adminOverview">Pokaż statystyki</button><pre id="adminOverviewOut"></pre>
            </details>`;
        const $ = (id) => body().querySelector('#' + id);
        body().querySelectorAll('.typer-sortable').forEach((ul) => makeSortable(ul));

        $('adminSaveConfig').addEventListener('click', async () => {
            const teams = {};
            LEAGUE_ORDER.forEach((l) => { teams[l] = parseTeams($('adminTeams_' + l).value); });
            const dl = fromLocalInput($('adminSeasonDeadline').value);
            if (dl === null) { toast('Ustaw termin typowania sezonu', 'error'); return; }
            try {
                await call('typerAdminSaveConfig', { seasonName: $('adminSeasonName').value, seasonDeadline: dl, teams, publicBeta: $('adminPublic').checked });
                await refresh(); toast('Zapisano ustawienia ✔', 'success'); viewAdmin();
            } catch (e) { toast(errText(e), 'error'); }
        });

        // --- kolejka ---
        let matchCount = 0;
        const renderMatches = (list) => {
            const l = $('adminRoundLeague').value;
            const rows = list && list.length ? list : [null, null, null, null];
            $('adminMatches').innerHTML = rows.map((m, i) => matchRowHtml(l, i, m)).join('');
            matchCount = rows.length;
        };
        renderMatches(null);
        $('adminRoundLeague').addEventListener('change', () => renderMatches(null));
        $('adminAddMatch').addEventListener('click', () => {
            if (matchCount >= 8) { toast('Maksymalnie 8 meczów w kolejce', 'error'); return; }
            $('adminMatches').insertAdjacentHTML('beforeend', matchRowHtml($('adminRoundLeague').value, matchCount, null)); matchCount++;
        });
        $('adminRoundDate').addEventListener('change', () => { const ms = fromLocalInput($('adminRoundDate').value); if (ms !== null) $('adminRoundDeadline').value = toLocalInput(dayBefore2359(ms)); });
        $('adminRoundSel').addEventListener('change', () => {
            const r = state.rounds.find((x) => x.id === $('adminRoundSel').value);
            if (!r) return;
            $('adminRoundLeague').value = r.league; $('adminRoundNumber').value = r.number;
            $('adminRoundDeadline').value = toLocalInput(r.deadline);
            renderMatches(r.matches);
        });
        $('adminSaveRound').addEventListener('click', async () => {
            const matches = Array.from(body().querySelectorAll('.typer-mrow')).map((row) => ({
                home: row.querySelector('.m-home').value, away: row.querySelector('.m-away').value,
                homeRiders: csv(row.querySelector('.m-hr').value), awayRiders: csv(row.querySelector('.m-ar').value), question: row.querySelector('.m-q').value.trim(),
            })).filter((m) => m.home || m.away);
            if (!matches.length || matches.some((m) => !m.home || !m.away)) { toast('Wybierz gospodarza i gościa w każdym meczu', 'error'); return; }
            const deadline = fromLocalInput($('adminRoundDeadline').value);
            if (deadline === null) { toast('Ustaw termin typowania', 'error'); return; }
            try {
                await call('typerAdminSaveRound', { league: $('adminRoundLeague').value, number: Number($('adminRoundNumber').value), deadline, matches });
                await refresh(); toast('Zapisano kolejkę ✔', 'success'); viewAdmin();
            } catch (e) { toast(errText(e), 'error'); }
        });
        $('adminDeleteRound').addEventListener('click', async () => {
            const id = $('adminRoundSel').value;
            if (!id) { toast('Wybierz kolejkę do usunięcia', 'error'); return; }
            if (!confirm('Usunąć kolejkę wraz z typami graczy i punktami?')) return;
            try { await call('typerAdminDeleteRound', { roundId: id }); await refresh(); toast('Usunięto kolejkę', 'success'); viewAdmin(); }
            catch (e) { toast(errText(e), 'error'); }
        });

        // --- wyniki ---
        $('adminResSel').addEventListener('change', () => {
            const r = state.rounds.find((x) => x.id === $('adminResSel').value);
            const rowsEl = $('adminResRows'); const saveBtn = $('adminSaveResults');
            if (!r) { rowsEl.innerHTML = ''; saveBtn.style.display = 'none'; return; }
            const checks = (cls, riders, sel) => riders.map((n) => `<label class="typer-check"><input type="checkbox" class="${cls}" value="${esc(n)}" ${sel.includes(n) ? 'checked' : ''}> ${esc(n)}</label>`).join('');
            rowsEl.innerHTML = r.matches.map((m) => `<div class="typer-res" data-id="${m.id}">
                <div class="typer-resline"><span>${esc(m.homeShort || m.home)}</span><input class="r-h" type="number" min="0" max="90" value="${m.homeScore === null ? '' : m.homeScore}"><b>:</b><input class="r-a" type="number" min="0" max="90" value="${m.awayScore === null ? '' : m.awayScore}"><span>${esc(m.awayShort || m.away)}</span></div>
                ${m.homeRiders.length ? `<div class="typer-resleaders"><b>Lider ${esc(m.homeShort || m.home)}:</b> ${checks('r-hl', m.homeRiders, m.homeLeaders)}</div>` : ''}
                ${m.awayRiders.length ? `<div class="typer-resleaders"><b>Lider ${esc(m.awayShort || m.away)}:</b> ${checks('r-al', m.awayRiders, m.awayLeaders)}</div>` : ''}
                ${m.question ? `<div class="typer-resleaders"><b>${esc(m.question)}</b> <select class="r-ans"><option value="">brak</option><option value="yes" ${m.answer === 'yes' ? 'selected' : ''}>TAK</option><option value="no" ${m.answer === 'no' ? 'selected' : ''}>NIE</option></select></div>` : ''}
                </div>`).join('');
            saveBtn.style.display = 'block';
        });
        $('adminSaveResults').addEventListener('click', async () => {
            const results = Array.from(body().querySelectorAll('.typer-res')).map((row) => {
                const h = row.querySelector('.r-h').value, a = row.querySelector('.r-a').value;
                const ans = row.querySelector('.r-ans');
                return {
                    id: row.dataset.id, homeScore: h === '' ? null : Number(h), awayScore: a === '' ? null : Number(a),
                    homeLeaders: Array.from(row.querySelectorAll('.r-hl:checked')).map((x) => x.value),
                    awayLeaders: Array.from(row.querySelectorAll('.r-al:checked')).map((x) => x.value),
                    answer: ans && ans.value ? ans.value : null,
                };
            });
            try { const r = await call('typerAdminSaveResults', { roundId: $('adminResSel').value, results }); await refresh(); toast(`Zapisano wyniki, przeliczono graczy: ${r.scoredUsers} ✔`, 'success'); }
            catch (e) { toast(errText(e), 'error'); }
        });

        // --- koniec sezonu ---
        $('adminFinalize').addEventListener('click', async () => {
            if (!confirm('Zakończyć sezon i przeliczyć punkty za typy sezonu?')) return;
            const standings = {};
            body().querySelectorAll('details:nth-of-type(4) .typer-sortable').forEach((ul) => { standings[ul.dataset.league] = readOrder(ul); });
            try { const r = await call('typerAdminFinalizeSeason', { standings }); await refresh(); toast(`Sezon zakończony, przeliczono graczy: ${r.scoredUsers} ✔`, 'success'); }
            catch (e) { toast(errText(e), 'error'); }
        });
        $('adminOverview').addEventListener('click', async () => {
            try {
                const r = await call('typerAdminOverview');
                $('adminOverviewOut').textContent = `Uczestnicy: ${r.participants} (pula ${r.prize} zł)\nTypy sezonu: ${r.seasonPicks} (nieaktualnych po zmianie drużyn: ${r.stalePicks})\n` + Object.entries(r.roundPicks).map(([k, v]) => `${k}: ${v}`).join('\n');
            } catch (e) { toast(errText(e), 'error'); }
        });
    }

    window.openTyper = openTyper;
    window.closeTyper = closeTyper;
    window.__typerTest = { dayBefore2359, parseTeams, teamLines, toLocalInput, fromLocalInput };
})();
