// ==============================================
// SŁOWNIK FRAZ: polski tekst (z HTML i ze skryptów) -> [EN, DE, SV, DA, RU]
// Silnik poniżej tłumaczy węzły tekstowe i atrybuty (placeholder, title, data-tip, aria-label),
// także te dodawane później przez skrypt (MutationObserver). Dla języka polskiego nic nie zmienia.
// Dopisując nową frazę wystarczy dodać wpis do PHRASES (klucz = dokładny polski tekst).
// ==============================================
const PHRASES = {
"Trwają prace konserwacyjne serwera.":[
"Server maintenance is in progress.",
"Es finden Serverwartungsarbeiten statt.",
"Underhållsarbete pågår på servern.",
"Der udføres servervedligeholdelse.",
"Ведутся технические работы на сервере."
],
"Gra jest w tym momencie wyłączona.":[
"The game is currently unavailable.",
"Das Spiel ist derzeit nicht verfügbar.",
"Spelet är för tillfället avstängt.",
"Spillet er midlertidigt utilgængeligt.",
"Игра сейчас недоступна."
],
"Zajrzyj ponownie za chwilę!":[
"Check back in a moment!",
"Schau gleich noch einmal vorbei!",
"Titta in igen om en stund!",
"Kig forbi igen om lidt!",
"Загляните чуть позже!"
],
"KLUB":[
"CLUB",
"VEREIN",
"KLUBB",
"KLUB",
"КЛУБ"
],
"ZAMKNIJ":[
"CLOSE",
"SCHLIESSEN",
"STÄNG",
"LUK",
"ЗАКРЫТЬ"
],
"Zdobywasz złoty medal Drużynowych Mistrzostw Polski!":[
"You win the gold medal at the Polish Team Championship!",
"Du gewinnst die Goldmedaille bei der Polnischen Mannschaftsmeisterschaft!",
"Du vinner guldmedaljen i det polska lag-SM!",
"Du vinder guldmedaljen ved det polske holdmesterskab!",
"Вы выигрываете золотую медаль командного чемпионата Польши!"
],
"Profil Gracza 👤":[
"Player Profile 👤",
"Spielerprofil 👤",
"Spelarprofil 👤",
"Spillerprofil 👤",
"Профиль игрока 👤"
],
"Edytuj Profil":[
"Edit Profile",
"Profil bearbeiten",
"Redigera profil",
"Rediger profil",
"Изменить профиль"
],
"GRACZ":[
"PLAYER",
"SPIELER",
"SPELARE",
"SPILLER",
"ИГРОК"
],
"WYBIERZ KLUB 🛡️":[
"CHOOSE CLUB 🛡️",
"VEREIN WÄHLEN 🛡️",
"VÄLJ KLUBB 🛡️",
"VÆLG KLUB 🛡️",
"ВЫБЕРИТЕ КЛУБ 🛡️"
],
"MOJE OSIĄGNIĘCIA":[
"MY ACHIEVEMENTS",
"MEINE ERRUNGENSCHAFTEN",
"MINA PRESTATIONER",
"MINE PRÆSTATIONER",
"МОИ ДОСТИЖЕНИЯ"
],
"Zdjęcie profilowe":[
"Profile picture",
"Profilbild",
"Profilbild",
"Profilbillede",
"Фото профиля"
],
"Max. rozmiar dostosuje się automatycznie.":[
"The size is adjusted automatically.",
"Die Größe wird automatisch angepasst.",
"Storleken anpassas automatiskt.",
"Størrelsen tilpasses automatisk.",
"Размер подстроится автоматически."
],
"Zmień pseudonim":[
"Change nickname",
"Spitznamen ändern",
"Byt smeknamn",
"Skift kaldenavn",
"Сменить ник"
],
"ZAPISZ":[
"SAVE",
"SPEICHERN",
"SPARA",
"GEM",
"СОХРАНИТЬ"
],
"Ulubiony klub":[
"Favorite club",
"Lieblingsverein",
"Favoritklubb",
"Yndlingsklub",
"Любимый клуб"
],
"Powiązane Konta":[
"Linked Accounts",
"Verknüpfte Konten",
"Länkade konton",
"Tilknyttede konti",
"Связанные аккаунты"
],
"ZALOGUJ PRZEZ GOOGLE":[
"SIGN IN WITH GOOGLE",
"MIT GOOGLE ANMELDEN",
"LOGGA IN MED GOOGLE",
"LOG IND MED GOOGLE",
"ВОЙТИ ЧЕРЕЗ GOOGLE"
],
"SPOŁECZNOŚĆ (RANGI NA SERWERZE)":[
"COMMUNITY (SERVER RANKS)",
"COMMUNITY (RÄNGE AUF DEM SERVER)",
"COMMUNITY (RANGER PÅ SERVERN)",
"FÆLLESSKAB (RANGER PÅ SERVEREN)",
"СООБЩЕСТВО (РАНГИ НА СЕРВЕРЕ)"
],
"POŁĄCZ Z DISCORDEM":[
"LINK DISCORD",
"MIT DISCORD VERKNÜPFEN",
"LÄNKA DISCORD",
"TILKNYT DISCORD",
"ПОДКЛЮЧИТЬ DISCORD"
],
"Oglądasz profil 👁️":[
"Viewing a profile 👁️",
"Du siehst ein Profil 👁️",
"Du tittar på en profil 👁️",
"Du ser en profil 👁️",
"Вы смотрите профиль 👁️"
],
"ŁADOWANIE...":[
"LOADING...",
"WIRD GELADEN...",
"LADDAR...",
"INDLÆSER...",
"ЗАГРУЗКА..."
],
"Rozegrane Ogółem":[
"Total Played",
"Gesamt gespielt",
"Totalt spelade",
"Spillet i alt",
"Всего сыграно"
],
"Wygrane Ogółem":[
"Total Wins",
"Siege gesamt",
"Totala vinster",
"Sejre i alt",
"Всего побед"
],
"ZAMKNIJ PROFIL":[
"CLOSE PROFILE",
"PROFIL SCHLIESSEN",
"STÄNG PROFIL",
"LUK PROFIL",
"ЗАКРЫТЬ ПРОФИЛЬ"
],
"ZDOBYTO 0 Z 0 OSIĄGNIĘĆ":[
"UNLOCKED 0 OF 0 ACHIEVEMENTS",
"0 VON 0 ERRUNGENSCHAFTEN FREIGESCHALTET",
"0 AV 0 PRESTATIONER UPPLÅSTA",
"0 AF 0 PRÆSTATIONER OPLÅST",
"ОТКРЫТО 0 ИЗ 0 ДОСТИЖЕНИЙ"
],
"RANKING":[
"LEADERBOARD",
"RANGLISTE",
"TOPPLISTA",
"RANGLISTE",
"РЕЙТИНГ"
],
"Włączony 🔊":[
"On 🔊",
"An 🔊",
"På 🔊",
"Til 🔊",
"Вкл 🔊"
],
"Wydarzenie Sezonowe (Podgląd Admin):":[
"Seasonal Event (Admin Preview):",
"Saisonales Event (Admin-Vorschau):",
"Säsongsevent (admin-förhandsvisning):",
"Sæsonbegivenhed (admin-forhåndsvisning):",
"Сезонное событие (просмотр для админа):"
],
"📅 Automatycznie (Bieżąca data)":[
"📅 Automatic (current date)",
"📅 Automatisch (aktuelles Datum)",
"📅 Automatiskt (dagens datum)",
"📅 Automatisk (dags dato)",
"📅 Автоматически (текущая дата)"
],
"🎃 Halloween (31 Października)":[
"🎃 Halloween (October 31)",
"🎃 Halloween (31. Oktober)",
"🎃 Halloween (31 oktober)",
"🎃 Halloween (31. oktober)",
"🎃 Хэллоуин (31 октября)"
],
"❄️ Zima i Śnieg (Grudzień - Styczeń)":[
"❄️ Winter and Snow (December - January)",
"❄️ Winter und Schnee (Dezember - Januar)",
"❄️ Vinter och snö (december - januari)",
"❄️ Vinter og sne (december - januar)",
"❄️ Зима и снег (декабрь - январь)"
],
"🐛 Zgłoś Błąd":[
"🐛 Report a Bug",
"🐛 Fehler melden",
"🐛 Rapportera fel",
"🐛 Rapportér fejl",
"🐛 Сообщить об ошибке"
],
"Kraj":[
"Country",
"Land",
"Land",
"Land",
"Страна"
],
"Wiek":[
"Age",
"Alter",
"Ålder",
"Alder",
"Возраст"
],
"Jeździ/ił w GP?":[
"Rides/rode in the GP?",
"Fährt/fuhr im GP?",
"Kör/körde i GP?",
"Kører/kørte i GP?",
"Ездит/ездил в GP?"
],
"Drużyny:":[
"Teams:",
"Teams:",
"Lag:",
"Hold:",
"Команды:"
],
"Rozwiązani zawodnicy pojawią się tutaj.":[
"Solved riders will appear here.",
"Gelöste Fahrer erscheinen hier.",
"Lösta förare visas här.",
"Løste kørere vises her.",
"Здесь появятся угаданные гонщики."
],
"PROFIL":[
"PROFILE",
"PROFIL",
"PROFIL",
"PROFIL",
"ПРОФИЛЬ"
],
"Ładowanie danych...":[
"Loading data...",
"Daten werden geladen...",
"Laddar data...",
"Indlæser data...",
"Загрузка данных..."
],
"Rozpoczynasz grę mając dokładnie":[
"You start the game with exactly",
"Du startest das Spiel mit genau",
"Du startar spelet med exakt",
"Du starter spillet med præcis",
"Вы начинаете игру ровно с"
],
". Zegar odlicza w dół bez przerwy.":[
". The clock counts down without stopping.",
". Die Uhr läuft ununterbrochen herunter.",
". Klockan räknar ner utan paus.",
". Uret tæller ned uden pause.",
". Таймер отсчитывает время без остановки."
],
"W tym trybie nie zgadujesz metodą prób i błędów. Od razu widzisz":[
"In this mode you don't guess by trial and error. You immediately see the",
"In diesem Modus rätst du nicht durch Ausprobieren. Du siehst sofort",
"I det här läget gissar du inte på måfå. Du ser direkt",
"I denne tilstand gætter du ikke ved at prøve dig frem. Du ser med det samme",
"В этом режиме нельзя гадать методом проб и ошибок. Вы сразу видите"
],
"kraj, rocznik, medale i całą karierę klubową":[
"country, birth year, medals and the entire club career",
"Land, Jahrgang, Medaillen und die gesamte Vereinslaufbahn",
"land, årskull, medaljer och hela klubbkarriären",
"land, årgang, medaljer og hele klubkarrieren",
"страну, год рождения, медали и всю клубную карьеру"
],
". Musisz natychmiast rozpoznać zawodnika i wpisać jego nazwisko.":[
". You have to recognize the rider right away and type his name.",
". Du musst den Fahrer sofort erkennen und seinen Namen eingeben.",
". Du måste genast känna igen föraren och skriva in hans namn.",
". Du skal straks genkende køreren og skrive hans navn.",
". Нужно сразу узнать гонщика и вписать его фамилию."
],
"Każdy poprawnie odgadnięty zawodnik dodaje":[
"Every correctly guessed rider adds",
"Jeder richtig erratene Fahrer fügt",
"Varje korrekt gissad förare lägger till",
"Hver korrekt gættet kører lægger",
"Каждый правильно угаданный гонщик добавляет"
],
"do Twojego licznika. Gra kończy się, gdy czas spadnie do zera.":[
"to your timer. The game ends when the time drops to zero.",
"zu deinem Zähler hinzu. Das Spiel endet, wenn die Zeit auf null fällt.",
"till din timer. Spelet slutar när tiden når noll.",
"til din tæller. Spillet slutter, når tiden når nul.",
"к вашему таймеру. Игра заканчивается, когда время доходит до нуля."
],
"TRYB ENDLESS (BEZ KOŃCA) ∞":[
"ENDLESS MODE (NO END) ∞",
"ENDLESS-MODUS (OHNE ENDE) ∞",
"ENDLESS-LÄGE (UTAN SLUT) ∞",
"ENDLESS-TILSTAND (UDEN SLUT) ∞",
"РЕЖИМ ENDLESS (БЕЗ КОНЦА) ∞"
],
"Zasady: Speedway Guessr 🎯":[
"Rules: Speedway Guessr 🎯",
"Regeln: Speedway Guessr 🎯",
"Regler: Speedway Guessr 🎯",
"Regler: Speedway Guessr 🎯",
"Правила: Speedway Guessr 🎯"
],
"Odgadnij ukrytego żużlowca krok po kroku na podstawie atrybutów!":[
"Guess the hidden speedway rider step by step based on attributes!",
"Errate den versteckten Speedway-Fahrer Schritt für Schritt anhand seiner Attribute!",
"Gissa den dolda speedwayföraren steg för steg utifrån attribut!",
"Gæt den skjulte speedwaykører trin for trin ud fra egenskaber!",
"Угадайте скрытого спидвейного гонщика шаг за шагом по его атрибутам!"
],
"10 prób":[
"10 tries",
"10 Versuche",
"10 försök",
"10 forsøg",
"10 попыток"
],
"na odgadnięcie tajemniczego żużlowca. Każda błędna próba odbiera jeden kask.":[
"to guess the mystery rider. Every wrong try takes away one helmet.",
", um den geheimen Fahrer zu erraten. Jeder falsche Versuch kostet einen Helm.",
"på dig att gissa den mystiska föraren. Varje felaktigt försök tar bort en hjälm.",
"til at gætte den mystiske kører. Hvert forkert forsøg koster en hjelm.",
"на то, чтобы угадать загадочного гонщика. Каждая неверная попытка отнимает один шлем."
],
"Kolory Atrybutów":[
"Attribute Colors",
"Attributfarben",
"Attributfärger",
"Egenskabsfarver",
"Цвета атрибутов"
],
"Zielony:":[
"Green:",
"Grün:",
"Grön:",
"Grøn:",
"Зелёный:"
],
"Żółty:":[
"Yellow:",
"Gelb:",
"Gul:",
"Gul:",
"Жёлтый:"
],
"Częściowe (np. ten sam kontynent).":[
"Partial (e.g. same continent).",
"Teilweise (z. B. derselbe Kontinent).",
"Delvis (t.ex. samma kontinent).",
"Delvist (f.eks. samme kontinent).",
"Частичное (например, тот же континент)."
],
"Czerwony:":[
"Red:",
"Rot:",
"Röd:",
"Rød:",
"Красный:"
],
"Brak zgodności.":[
"No match.",
"Keine Übereinstimmung.",
"Ingen överensstämmelse.",
"Ingen overensstemmelse.",
"Нет совпадения."
],
"Strzałki Wskazówek":[
"Hint Arrows",
"Hinweispfeile",
"Ledtrådspilar",
"Hintpile",
"Стрелки-подсказки"
],
"Przy roczniku i medalach DMP strzałki podpowiadają, czy szukany zawodnik ma":[
"For birth year and DMP medals, the arrows hint whether the sought rider has a",
"Bei Jahrgang und DMP-Medaillen zeigen die Pfeile, ob der gesuchte Fahrer einen",
"För årskull och DMP-medaljer visar pilarna om den sökta föraren har ett",
"Ved årgang og DMP-medaljer viser pilene, om den søgte kører har en",
"Для года рождения и медалей DMP стрелки подсказывают, что у искомого гонщика значение"
],
"większą":[
"higher",
"höheren",
"högre",
"højere",
"больше"
],
"mniejszą":[
"lower",
"niedrigeren",
"lägre",
"lavere",
"меньше"
],
"(⬇️) wartość.":[
"(⬇️) value.",
"(⬇️) Wert hat.",
"(⬇️) värde.",
"(⬇️) værdi.",
"(⬇️)."
],
"Kluby z Przeszłości":[
"Clubs from the Past",
"Vereine aus der Vergangenheit",
"Klubbar från förr",
"Klubber fra fortiden",
"Клубы из прошлого"
],
"Górna ścieżka kariery odkrywa kluby, w których jeździł Twój podany zawodnik oraz szukany rywal!":[
"The upper career path reveals the clubs your guessed rider and the sought rival rode for!",
"Der obere Karrierepfad zeigt die Vereine, für die dein getippter Fahrer und der gesuchte Rivale gefahren sind!",
"Den övre karriärvägen visar klubbarna som din gissade förare och den sökta rivalen har kört för!",
"Den øverste karrierevej afslører de klubber, som din gættede kører og den søgte rival har kørt for!",
"Верхняя карьерная дорожка показывает клубы, в которых выступали ваш гонщик и искомый соперник!"
],
"Zasady: More / Less ⚖️":[
"Rules: More / Less ⚖️",
"Regeln: More / Less ⚖️",
"Regler: More / Less ⚖️",
"Regler: More / Less ⚖️",
"Правила: More / Less ⚖️"
],
"Porównuj statystyki i buduj jak najwyższy wynik w formacie 14 rund!":[
"Compare stats and build the highest score possible in a 14-round format!",
"Vergleiche Statistiken und erreiche im 14-Runden-Format das beste Ergebnis!",
"Jämför statistik och bygg det högsta resultatet i formatet 14 ronder!",
"Sammenlign statistik og opbyg den højest mulige score i et format med 14 runder!",
"Сравнивайте статистику и набирайте максимальный результат в формате из 14 раундов!"
],
"1-5: Punkty zawodników • 6-10: Średnia biegowa • 11-12: Średnia frekwencja • 13-14: Procentowe zapełnienie stadionu.":[
"1-5: Rider points • 6-10: Heat average • 11-12: Average attendance • 13-14: Stadium occupancy percentage.",
"1-5: Fahrerpunkte • 6-10: Laufdurchschnitt • 11-12: Durchschnittliche Zuschauerzahl • 13-14: Stadionauslastung in Prozent.",
"1-5: Förarpoäng • 6-10: Heatsnitt • 11-12: Publiksnitt • 13-14: Arenans fyllnadsgrad i procent.",
"1-5: Kørerpoint • 6-10: Heatgennemsnit • 11-12: Tilskuergennemsnit • 13-14: Stadionets fyldningsgrad i procent.",
"1-5: Очки гонщиков • 6-10: Среднее за заезд • 11-12: Средняя посещаемость • 13-14: Заполняемость стадиона в процентах."
],
"ujawnioną wartość":[
"revealed value",
"aufgedeckten Wert",
"avslöjat värde",
"afsløret værdi",
"открытое значение"
],
". Twoim celem jest zgadnąć, czy karta po prawej ma wartość wyższą czy niższą.":[
". Your goal is to guess whether the card on the right has a higher or lower value.",
". Dein Ziel ist es zu erraten, ob die Karte rechts einen höheren oder niedrigeren Wert hat.",
". Ditt mål är att gissa om kortet till höger har ett högre eller lägre värde.",
". Dit mål er at gætte, om kortet til højre har en højere eller lavere værdi.",
". Ваша цель — угадать, выше или ниже значение у карты справа."
],
"Więcej czy Mniej?":[
"More or Less?",
"Mehr oder Weniger?",
"Mer eller mindre?",
"Mere eller mindre?",
"Больше или меньше?"
],
"WIĘCEJ":[
"MORE",
"MEHR",
"MER",
"MERE",
"БОЛЬШЕ"
],
"jeśli uważasz, że prawa karta ma wyższą statystykę, lub":[
"if you think the right card has a higher stat, or",
"wenn du denkst, dass die rechte Karte den höheren Wert hat, oder",
"om du tror att det högra kortet har högre statistik, eller",
"hvis du tror, at det højre kort har en højere statistik, eller",
"если считаете, что у правой карты показатель выше, или"
],
"MNIEJ":[
"LESS",
"WENIGER",
"MINDRE",
"MINDRE",
"МЕНЬШЕ"
],
"jeśli niższą.":[
"if lower.",
"wenn er niedriger ist.",
"om lägre.",
"hvis lavere.",
"если ниже."
],
"Gdy obie karty mają dokładnie taką samą wartość, remis jest zawsze zaliczany jako":[
"When both cards have exactly the same value, a tie always counts as a",
"Haben beide Karten exakt denselben Wert, zählt das Unentschieden immer als",
"När båda korten har exakt samma värde räknas oavgjort alltid som en",
"Når begge kort har præcis samme værdi, tæller uafgjort altid som en",
"Если у обеих карт одинаковое значение, ничья всегда засчитывается как"
],
"Płynna Seria Rund":[
"Smooth Round Streak",
"Flüssige Rundenfolge",
"Flytande rondserie",
"Flydende rundeserie",
"Плавная серия раундов"
],
"Każda poprawna odpowiedź przesuwa prawą kartę na lewą, więc grasz płynnie dalej bez resetu tempa aż do 14. rundy.":[
"Every correct answer moves the right card to the left, so you keep playing smoothly without losing pace until round 14.",
"Jede richtige Antwort schiebt die rechte Karte nach links, sodass du bis zur 14. Runde flüssig weiterspielst, ohne das Tempo zu verlieren.",
"Varje rätt svar flyttar det högra kortet till vänster, så du spelar flytande vidare utan att tappa tempo ända till rond 14.",
"Hvert rigtigt svar flytter det højre kort til venstre, så du spiller flydende videre uden at miste tempoet helt til runde 14.",
"Каждый верный ответ перемещает правую карту влево, так что вы играете без потери темпа вплоть до 14-го раунда."
],
"WIĘCEJ CZY MNIEJ?":[
"MORE OR LESS?",
"MEHR ODER WENIGER?",
"MER ELLER MINDRE?",
"MERE ELLER MINDRE?",
"БОЛЬШЕ ИЛИ МЕНЬШЕ?"
],
"STATYSTYKI ZAWODNIKÓW 🏍️":[
"RIDER STATS 🏍️",
"FAHRERSTATISTIKEN 🏍️",
"FÖRARSTATISTIK 🏍️",
"KØRERSTATISTIK 🏍️",
"СТАТИСТИКА ГОНЩИКОВ 🏍️"
],
"FREKWENCJA STADIONÓW 🏟️":[
"STADIUM ATTENDANCE 🏟️",
"STADIONBESUCHER 🏟️",
"ARENAPUBLIK 🏟️",
"STADIONTILSKUERE 🏟️",
"ПОСЕЩАЕМОСТЬ СТАДИОНОВ 🏟️"
],
"ŁADOWANIE RANGI...":[
"LOADING RANK...",
"RANG WIRD GELADEN...",
"LADDAR RANG...",
"INDLÆSER RANG...",
"ЗАГРУЗКА РАНГА..."
],
"MECZ LIGOWY ►":[
"LEAGUE MATCH ►",
"LIGASPIEL ►",
"LIGAMATCH ►",
"LIGAKAMP ►",
"МАТЧ ЛИГИ ►"
],
"MECZ LOKALNY":[
"LOCAL MATCH",
"LOKALES SPIEL",
"LOKAL MATCH",
"LOKAL KAMP",
"ЛОКАЛЬНЫЙ МАТЧ"
],
"USTAWIENIA":[
"SETTINGS",
"EINSTELLUNGEN",
"INSTÄLLNINGAR",
"INDSTILLINGER",
"НАСТРОЙКИ"
],
"USTAWIENIA POKOJU":[
"ROOM SETTINGS",
"RAUMEINSTELLUNGEN",
"RUMSINSTÄLLNINGAR",
"RUMINDSTILLINGER",
"НАСТРОЙКИ КОМНАТЫ"
],
"PODGLĄD USTAWIEŃ":[
"SETTINGS PREVIEW",
"EINSTELLUNGSVORSCHAU",
"FÖRHANDSVISA INSTÄLLNINGAR",
"FORHÅNDSVIS INDSTILLINGER",
"ПРОСМОТР НАСТРОЕК"
],
"🔴 Gracz 1":[
"🔴 Player 1",
"🔴 Spieler 1",
"🔴 Spelare 1",
"🔴 Spiller 1",
"🔴 Игрок 1"
],
"🔵 Gracz 2":[
"🔵 Player 2",
"🔵 Spieler 2",
"🔵 Spelare 2",
"🔵 Spiller 2",
"🔵 Игрок 2"
],
"USTAWIENIA PLANSZY":[
"BOARD SETTINGS",
"SPIELFELDEINSTELLUNGEN",
"BRÄDINSTÄLLNINGAR",
"BRÆTINDSTILLINGER",
"НАСТРОЙКИ ПОЛЯ"
],
"Gracz 1":[
"Player 1",
"Spieler 1",
"Spelare 1",
"Spiller 1",
"Игрок 1"
],
"Gracz 2":[
"Player 2",
"Spieler 2",
"Spelare 2",
"Spiller 2",
"Игрок 2"
],
"Historia pojedynków (H2H)":[
"Head-to-head history (H2H)",
"Direktvergleich (H2H)",
"Inbördes möten (H2H)",
"Indbyrdes opgør (H2H)",
"История личных встреч (H2H)"
],
"✖ Wyjdź":[
"✖ Exit",
"✖ Verlassen",
"✖ Avsluta",
"✖ Forlad",
"✖ Выйти"
],
"WIEK":[
"AGE",
"ALTER",
"ÅLDER",
"ALDER",
"ВОЗРАСТ"
],
"ŚREDNIA":[
"AVERAGE",
"DURCHSCHNITT",
"SNITT",
"GENNEMSNIT",
"СРЕДНЕЕ"
],
"🏆 BRAK TROFEÓW":[
"🏆 NO TROPHIES",
"🏆 KEINE TROPHÄEN",
"🏆 INGA TROFÉER",
"🏆 INGEN TROFÆER",
"🏆 НЕТ ТРОФЕЕВ"
],
"Odwieszasz kevlar na kołek. Tak zapiszesz się na kartach historii.":[
"You hang up your kevlar. This is how you write yourself into the history books.",
"Du hängst den Kevlar an den Nagel. So schreibst du dich in die Geschichtsbücher ein.",
"Du hänger upp kevlaren på hyllan. Så skriver du in dig i historieböckerna.",
"Du hænger din kevlar på hylden. Sådan skriver du dig ind i historiebøgerne.",
"Вы вешаете кевлар на гвоздь. Так вы запишетесь в историю."
],
"Pokaż moją kartę (Udostępnij)":[
"Show my card (Share)",
"Meine Karte zeigen (Teilen)",
"Visa mitt kort (Dela)",
"Vis mit kort (Del)",
"Показать мою карточку (Поделиться)"
],
"Zakończ i wróć do menu":[
"Finish and return to menu",
"Beenden und zurück zum Menü",
"Avsluta och gå till menyn",
"Afslut og vend tilbage til menuen",
"Завершить и вернуться в меню"
],
"Oś czasu":[
"Timeline",
"Zeitleiste",
"Tidslinje",
"Tidslinje",
"Хронология"
],
"Poznaj mechanikę i system rankingowy przed wejściem na tor!":[
"Learn the mechanics and the ranking system before you hit the track!",
"Lerne die Mechanik und das Ranglistensystem kennen, bevor du auf die Bahn gehst!",
"Lär dig mekaniken och rankingsystemet innan du går ut på banan!",
"Lær mekanikken og rangsystemet at kende, før du kører ud på banen!",
"Изучите механику и систему рейтинга, прежде чем выйти на трек!"
],
"Gra toczy się na planszy 3x3 na zasadach \"Kółko i Krzyżyk\". Wygrywa ten gracz, który jako pierwszy połączy":[
"The game is played on a 3x3 board following \"Tic-Tac-Toe\" rules. The player who first connects",
"Gespielt wird auf einem 3x3-Feld nach den Regeln von \"Tic-Tac-Toe\". Es gewinnt, wer als Erster",
"Spelet spelas på ett 3x3-bräde enligt \"Tic-Tac-Toe\"-reglerna. Den spelare som först kopplar ihop",
"Spillet spilles på et 3x3-bræt efter \"Tic-Tac-Toe\"-reglerne. Den spiller, der først forbinder",
"Игра проходит на поле 3x3 по правилам «Крестиков-ноликов». Побеждает тот, кто первым соединит"
],
"Kliknij w wolne pole i podaj zawodnika, który w swojej karierze":[
"Click an empty cell and name a rider who in his career",
"Klicke auf ein freies Feld und nenne einen Fahrer, der in seiner Karriere",
"Klicka på en ledig ruta och ange en förare som under sin karriär",
"Klik på et ledigt felt og angiv en kører, der i sin karriere",
"Нажмите на свободное поле и назовите гонщика, который в своей карьере"
],
"reprezentował oba krzyżujące się kluby":[
"represented both intersecting clubs",
"beide sich kreuzenden Vereine vertreten hat",
"representerat båda korsande klubbarna",
"har repræsenteret begge krydsende klubber",
"выступал за оба пересекающихся клуба"
],
". Zła odpowiedź to strata tury!":[
". A wrong answer means losing your turn!",
". Eine falsche Antwort bedeutet Zugverlust!",
". Ett felaktigt svar innebär att du förlorar din tur!",
". Et forkert svar betyder, at du mister din tur!",
". Неверный ответ — потеря хода!"
],
"Liczy się tylko polska historia ligowa. Na przemyślenie ruchu masz równe":[
"Only Polish league history counts. You have exactly",
"Es zählt nur die polnische Ligageschichte. Für deinen Zug hast du genau",
"Bara polsk ligahistoria räknas. Du har exakt",
"Kun polsk ligahistorie tæller. Du har præcis",
"Учитывается только история польских лиг. На ход у вас ровно"
],
". Jeśli licznik spadnie do zera, tracisz swoją kolejkę!":[
"to think about your move. If the timer drops to zero, you lose your turn!",
"Bedenkzeit. Fällt der Zähler auf null, verlierst du deinen Zug!",
"på dig att tänka. Om räknaren når noll förlorar du din tur!",
"til at overveje dit træk. Hvis tælleren når nul, mister du din tur!",
". Если таймер дойдёт до нуля, вы теряете очередь!"
],
"Czasami pod herbem klubu w górnym rzędzie pojawi się zielona flaga/nazwa kraju (np.":[
"Sometimes a green flag/country name appears under the club crest in the top row (e.g.",
"Manchmal erscheint unter dem Vereinswappen in der oberen Reihe eine grüne Flagge/ein Ländername (z. B.",
"Ibland visas en grön flagga/ett landsnamn under klubbmärket i översta raden (t.ex.",
"Nogle gange vises et grønt flag/landenavn under klubbens våbenskjold i øverste række (f.eks.",
"Иногда под гербом клуба в верхнем ряду появляется зелёный флаг/название страны (например,"
],
"). Zawodnik wpisany w tę kolumnę":[
"). A rider entered in this column",
"). Der in diese Spalte eingetragene Fahrer",
"). Föraren som anges i den kolumnen",
"). Køreren, der angives i den kolonne,",
"). Гонщик, указанный в этом столбце,"
],
"MUSI dodatkowo pochodzić z tego państwa!":[
"MUST also come from that country!",
"MUSS zusätzlich aus diesem Land stammen!",
"MÅSTE dessutom komma från det landet!",
"SKAL desuden komme fra det land!",
"ДОЛЖЕН дополнительно происходить из этой страны!"
],
"Wygrywaj mecze z losowymi przeciwnikami i zdobywaj punkty ELO, by awansować!":[
"Win matches against random opponents and earn ELO points to rank up!",
"Gewinne Spiele gegen zufällige Gegner und sammle ELO-Punkte, um aufzusteigen!",
"Vinn matcher mot slumpmässiga motståndare och samla ELO-poäng för att avancera!",
"Vind kampe mod tilfældige modstandere og optjen ELO-point for at rykke op!",
"Побеждайте случайных соперников и зарабатывайте очки ELO, чтобы повышать ранг!"
],
"BRĄZ (1-5)":[
"BRONZE (1-5)",
"BRONZE (1-5)",
"BRONS (1-5)",
"BRONZE (1-5)",
"БРОНЗА (1-5)"
],
"ZŁOTO (1-5)":[
"GOLD (1-5)",
"GOLD (1-5)",
"GULD (1-5)",
"GULD (1-5)",
"ЗОЛОТО (1-5)"
],
"Coś poszło nie tak? Gra się zacięła? Opisz problem, a postaram się go jak najszybciej naprawić!":[
"Something went wrong? The game froze? Describe the problem and I'll fix it as soon as I can!",
"Etwas ist schiefgelaufen? Das Spiel hängt? Beschreibe das Problem, und ich behebe es so schnell wie möglich!",
"Gick något fel? Hängde spelet sig? Beskriv problemet så fixar jag det så fort jag kan!",
"Gik noget galt? Gik spillet i stå? Beskriv problemet, så retter jeg det så hurtigt som muligt!",
"Что-то пошло не так? Игра зависла? Опишите проблему, и я исправлю её как можно скорее!"
],
"Czas na odpowiedź":[
"Time to answer",
"Zeit zum Antworten",
"Tid att svara",
"Tid til at svare",
"Время на ответ"
],
"Filtrowanie klubów":[
"Club filtering",
"Vereinsfilter",
"Klubbfilter",
"Klubfilter",
"Фильтр клубов"
],
"WG KLUBÓW":[
"BY CLUBS",
"NACH VEREINEN",
"EFTER KLUBBAR",
"EFTER KLUBBER",
"ПО КЛУБАМ"
],
"Krajowa Liga Żużlowa":[
"National Speedway League",
"Nationale Speedway-Liga",
"Nationella speedwayligan",
"Den nationale speedwayliga",
"Национальная спидвейная лига"
],
"Wymagana narodowość (Kolumny)":[
"Required nationality (Columns)",
"Erforderliche Nationalität (Spalten)",
"Krav på nationalitet (kolumner)",
"Krævet nationalitet (kolonner)",
"Требуемая национальность (столбцы)"
],
"0 = brak wymogu. Im wyższa wartość, tym więcej kolumn będzie wymagało konkretnego kraju.":[
"0 = no requirement. The higher the value, the more columns will require a specific country.",
"0 = keine Vorgabe. Je höher der Wert, desto mehr Spalten verlangen ein bestimmtes Land.",
"0 = inget krav. Ju högre värde, desto fler kolumner kräver ett visst land.",
"0 = intet krav. Jo højere værdi, desto flere kolonner kræver et bestemt land.",
"0 = без требований. Чем выше значение, тем больше столбцов потребуют конкретную страну."
],
"Wyklucz nieaktywnych (Kontekst / Ś.P.)":[
"Exclude inactive (Context / R.I.P.)",
"Inaktive ausschließen (Kontext / Verstorbene)",
"Uteslut inaktiva (sammanhang / avlidna)",
"Udeluk inaktive (kontekst / afdøde)",
"Исключить неактивных (контекст / покойных)"
],
"Zasady Specjalne":[
"Special Rules",
"Spezialregeln",
"Specialregler",
"Særlige regler",
"Особые правила"
],
"Zmieniają balans gry. Dostępne tylko w meczach Towarzyskich.":[
"They change the game balance. Available only in Friendly matches.",
"Sie verändern das Spielgleichgewicht. Nur in Freundschaftsspielen verfügbar.",
"De ändrar spelbalansen. Endast tillgängliga i vänskapsmatcher.",
"De ændrer spillets balance. Kun tilgængelige i venskabskampe.",
"Меняют баланс игры. Доступны только в товарищеских матчах."
],
"🥷 Kradzież Pól (1 na mecz)":[
"🥷 Cell Steal (1 per match)",
"🥷 Felderklau (1 pro Spiel)",
"🥷 Rutstöld (1 per match)",
"🥷 Feltstjæling (1 pr. kamp)",
"🥷 Кража полей (1 за матч)"
],
"🚫 Faza Banowania Klubów (Veto)":[
"🚫 Club Ban Phase (Veto)",
"🚫 Vereins-Bannphase (Veto)",
"🚫 Klubbspärrfas (veto)",
"🚫 Klubforbudsfase (veto)",
"🚫 Фаза бана клубов (вето)"
],
"🃏 Karta Joker (1 na mecz)":[
"🃏 Joker Card (1 per match)",
"🃏 Jokerkarte (1 pro Spiel)",
"🃏 Jokerkort (1 per match)",
"🃏 Jokerkort (1 pr. kamp)",
"🃏 Карта «Джокер» (1 за матч)"
],
"🏁 Złoty Bieg (Rozstrzyganie remisów)":[
"🏁 Golden Heat (Tie-breaker)",
"🏁 Goldener Lauf (Entscheidung bei Unentschieden)",
"🏁 Gyllene heat (avgör oavgjort)",
"🏁 Gylden heat (afgør uafgjort)",
"🏁 Золотой заезд (решает ничью)"
],
"ZAPISZ USTAWIENIA":[
"SAVE SETTINGS",
"EINSTELLUNGEN SPEICHERN",
"SPARA INSTÄLLNINGAR",
"GEM INDSTILLINGER",
"СОХРАНИТЬ НАСТРОЙКИ"
],
"Polityka Prywatności (RODO / GDPR)":[
"Privacy Policy (GDPR)",
"Datenschutzerklärung (DSGVO / GDPR)",
"Integritetspolicy (GDPR)",
"Privatlivspolitik (GDPR)",
"Политика конфиденциальности (GDPR)"
],
"jest twórca gry (CZIPSOL). W sprawach związanych z ochroną danych osobowych oraz realizacją praw użytkowników można kontaktować się poprzez formularz kontaktowy lub adres:":[
"is the creator of the game (CZIPSOL). For matters related to personal data protection and the exercise of users' rights, you can contact us via the contact form or at:",
"ist der Entwickler des Spiels (CZIPSOL). In Angelegenheiten des Datenschutzes und zur Ausübung der Nutzerrechte kann man sich über das Kontaktformular oder unter folgender Adresse melden:",
"är spelets skapare (CZIPSOL). I frågor om skydd av personuppgifter och utövande av användarnas rättigheter kan du kontakta oss via kontaktformuläret eller på adressen:",
"er spillets skaber (CZIPSOL). I sager om beskyttelse af personoplysninger og udøvelse af brugernes rettigheder kan man kontakte os via kontaktformularen eller på adressen:",
"является создатель игры (CZIPSOL). По вопросам защиты персональных данных и реализации прав пользователей можно обращаться через контактную форму или по адресу:"
],
"Dane użytkowników przetwarzane są zgodnie z Rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 (RODO / GDPR):":[
"User data is processed in accordance with Regulation (EU) 2016/679 of the European Parliament and of the Council (GDPR):",
"Nutzerdaten werden gemäß der Verordnung (EU) 2016/679 des Europäischen Parlaments und des Rates (DSGVO / GDPR) verarbeitet:",
"Användardata behandlas i enlighet med Europaparlamentets och rådets förordning (EU) 2016/679 (GDPR):",
"Brugerdata behandles i overensstemmelse med Europa-Parlamentets og Rådets forordning (EU) 2016/679 (GDPR):",
"Данные пользователей обрабатываются в соответствии с Регламентом (ЕС) 2016/679 Европейского парламента и Совета (GDPR):"
],
"Dobrowolne wprowadzenie pseudonimu (nicku), wybór ulubionego klubu lub opcjonalne logowanie przez konto Google (Firebase Authentication).":[
"Voluntarily entering a nickname, choosing a favorite club or optionally signing in with a Google account (Firebase Authentication).",
"Freiwillige Eingabe eines Spitznamens, Wahl eines Lieblingsvereins oder optionale Anmeldung über ein Google-Konto (Firebase Authentication).",
"Frivillig inmatning av smeknamn, val av favoritklubb eller valfri inloggning med Google-konto (Firebase Authentication).",
"Frivillig indtastning af kaldenavn, valg af yndlingsklub eller valgfri login med Google-konto (Firebase Authentication).",
"Добровольный ввод никнейма, выбор любимого клуба или необязательный вход через аккаунт Google (Firebase Authentication)."
],
"Zapewnienie stabilności działania platformy, obsługa tabeli wyników (leaderboard), przeciwdziałanie botom i oszustwom, diagnostyka błędów technicznych.":[
"Ensuring the stability of the platform, operating the leaderboard, preventing bots and fraud, diagnosing technical errors.",
"Sicherstellung der Stabilität der Plattform, Betrieb der Rangliste, Abwehr von Bots und Betrug, Diagnose technischer Fehler.",
"Säkerställa plattformens stabilitet, driva topplistan, motverka botar och fusk samt felsöka tekniska fel.",
"Sikring af platformens stabilitet, drift af ranglisten, forebyggelse af bots og snyd samt fejlfinding af tekniske fejl.",
"Обеспечение стабильной работы платформы, ведение таблицы лидеров, противодействие ботам и мошенничеству, диагностика технических ошибок."
],
"3. Pamięć Lokalna (LocalStorage) i Pliki Cookies":[
"3. Local Storage and Cookies",
"3. Lokaler Speicher (LocalStorage) und Cookies",
"3. Lokal lagring (LocalStorage) och cookies",
"3. Lokal lagring (LocalStorage) og cookies",
"3. Локальное хранилище (LocalStorage) и файлы cookie"
],
"Gra wykorzystuje pamięć podręczną przeglądarki (":[
"The game uses the browser's local storage (",
"Das Spiel nutzt den lokalen Speicher des Browsers (",
"Spelet använder webbläsarens lokala lagring (",
"Spillet bruger browserens lokale lager (",
"Игра использует локальное хранилище браузера ("
],
") w celach ściśle technicznych i funkcjonalnych:":[
") for strictly technical and functional purposes:",
") ausschließlich zu technischen und funktionalen Zwecken:",
") enbart för tekniska och funktionella ändamål:",
") udelukkende til tekniske og funktionelle formål:",
") исключительно в технических и функциональных целях:"
],
"Zapisywanie preferencji użytkownika (wybrany motyw jasny/ciemny, język gry, włączony/wyłączony dźwięk).":[
"Saving user preferences (selected light/dark theme, game language, sound on/off).",
"Speichern von Nutzereinstellungen (gewähltes helles/dunkles Design, Spielsprache, Ton an/aus).",
"Spara användarinställningar (valt ljust/mörkt tema, spelspråk, ljud på/av).",
"Lagring af brugerindstillinger (valgt lyst/mørkt tema, spilsprog, lyd til/fra).",
"Сохранение настроек пользователя (светлая/тёмная тема, язык игры, звук вкл/выкл)."
],
"Przechowywanie lokalnych postępów gry (odgadnięte zagadki Daily, stan serii zwycięstw, zebrane punkty EXP i monety).":[
"Storing local game progress (solved Daily puzzles, win-streak state, collected EXP points and coins).",
"Speichern des lokalen Spielfortschritts (gelöste Daily-Rätsel, Stand der Siegesserie, gesammelte EXP-Punkte und Münzen).",
"Lagring av lokala spelframsteg (lösta Daily-gåtor, status för vinstserien, samlade EXP-poäng och mynt).",
"Lagring af lokale spilfremskridt (løste Daily-gåder, status for sejrsserien, optjente EXP-point og mønter).",
"Хранение локального прогресса (разгаданные загадки Daily, серия побед, накопленные очки EXP и монеты)."
],
"nie stosuje komercyjnych plików śledzących":[
"does not use commercial tracking files",
"verwendet keine kommerziellen Tracking-Dateien",
"använder inga kommersiella spårningsfiler",
"bruger ingen kommercielle sporingsfiler",
"не использует коммерческие файлы отслеживания"
],
"ani skryptów profilowania reklamowego osób trzecich.":[
"or third-party advertising profiling scripts.",
"oder Werbe-Profiling-Skripte Dritter.",
"eller tredje parts skript för reklamprofilering.",
"eller tredjeparts scripts til reklameprofilering.",
"и сторонние рекламные скрипты профилирования."
],
"Logowanie za pośrednictwem konta Google jest w pełni opcjonalne. Przetwarzamy wówczas wyłącznie publiczny identyfikator użytkownika oraz adres e-mail za pośrednictwem infrastruktury":[
"Signing in with a Google account is entirely optional. We then process only the public user identifier and the e-mail address through the infrastructure of",
"Die Anmeldung über ein Google-Konto ist völlig optional. Dabei verarbeiten wir ausschließlich die öffentliche Nutzerkennung und die E-Mail-Adresse über die Infrastruktur von",
"Inloggning med Google-konto är helt frivillig. Vi behandlar då endast den publika användaridentifieraren och e-postadressen via infrastrukturen hos",
"Login med Google-konto er helt valgfrit. Vi behandler da kun den offentlige bruger-ID og e-mailadressen via infrastrukturen hos",
"Вход через аккаунт Google полностью необязателен. В этом случае мы обрабатываем только публичный идентификатор пользователя и адрес e-mail через инфраструктуру"
],
"wyłącznie w celu synchronizacji Twoich rekordów i rangi w rankingu ogólnym i lidze Clash.":[
"solely to synchronize your records and rank in the overall leaderboard and the Clash league.",
"ausschließlich zur Synchronisierung deiner Rekorde und deines Rangs in der Gesamtrangliste und der Clash-Liga.",
"enbart för att synkronisera dina rekord och din rang i den totala topplistan och Clash-ligan.",
"udelukkende for at synkronisere dine rekorder og din rang i den samlede rangliste og Clash-ligaen.",
"исключительно для синхронизации ваших рекордов и ранга в общем рейтинге и лиге Clash."
],
"5. Prawa Przysługujące Użytkownikowi (Prawa RODO)":[
"5. User Rights (GDPR Rights)",
"5. Rechte der Nutzer (DSGVO-Rechte)",
"5. Användarens rättigheter (GDPR-rättigheter)",
"5. Brugerens rettigheder (GDPR-rettigheder)",
"5. Права пользователя (права по GDPR)"
],
"Każdemu użytkownikowi z terenu Unii Europejskiej przysługują następujące prawa:":[
"Every user from the European Union has the following rights:",
"Jedem Nutzer aus der Europäischen Union stehen folgende Rechte zu:",
"Varje användare inom Europeiska unionen har följande rättigheter:",
"Enhver bruger fra Den Europæiske Union har følgende rettigheder:",
"Каждый пользователь из Европейского союза обладает следующими правами:"
],
"Prawo dostępu do danych (art. 15 RODO):":[
"Right of access (Art. 15 GDPR):",
"Recht auf Auskunft (Art. 15 DSGVO):",
"Rätt till tillgång (art. 15 GDPR):",
"Ret til indsigt (art. 15 GDPR):",
"Право доступа к данным (ст. 15 GDPR):"
],
"Wgląd w zgromadzone statystyki i dane konta.":[
"Access to collected statistics and account data.",
"Einsicht in die gespeicherten Statistiken und Kontodaten.",
"Insyn i insamlad statistik och kontodata.",
"Indsigt i indsamlede statistikker og kontodata.",
"Просмотр собранной статистики и данных аккаунта."
],
"Możliwość edycji swojego pseudonimu w dowolnym momencie w zakładce Profil.":[
"You can edit your nickname at any time in the Profile tab.",
"Du kannst deinen Spitznamen jederzeit im Reiter Profil ändern.",
"Du kan när som helst ändra ditt smeknamn på fliken Profil.",
"Du kan til enhver tid redigere dit kaldenavn under fanen Profil.",
"Вы можете изменить никнейм в любой момент во вкладке «Профиль»."
],
"Prawo do usunięcia danych („prawo do bycia zapomnianym”, art. 17 RODO):":[
"Right to erasure (\"right to be forgotten\", Art. 17 GDPR):",
"Recht auf Löschung („Recht auf Vergessenwerden“, Art. 17 DSGVO):",
"Rätt till radering („rätten att bli glömd“, art. 17 GDPR):",
"Ret til sletning („retten til at blive glemt“, art. 17 GDPR):",
"Право на удаление данных («право быть забытым», ст. 17 GDPR):"
],
"Wyczyszczenie pamięci gry lub zgłoszenie żądania usunięcia wyników z bazy danych.":[
"Clearing the game's storage or submitting a request to delete results from the database.",
"Löschen des Spielspeichers oder Antrag auf Entfernung der Ergebnisse aus der Datenbank.",
"Rensa spelets lagring eller begära att resultat raderas från databasen.",
"Rydning af spillets lager eller anmodning om sletning af resultater fra databasen.",
"Очистка памяти игры или запрос на удаление результатов из базы данных."
],
"Prawo złożenia skargi do właściwego organu nadzorczego (w Polsce: Prezes Urzędu Ochrony Danych Osobowych - PUODO).":[
"The right to lodge a complaint with the competent supervisory authority (in Poland: the President of the Personal Data Protection Office - PUODO).",
"Das Recht, bei der zuständigen Aufsichtsbehörde Beschwerde einzulegen (in Polen: der Präsident des Amtes für den Schutz personenbezogener Daten - PUODO).",
"Rätt att lämna in klagomål till behörig tillsynsmyndighet (i Polen: ordföranden för Dataskyddsmyndigheten - PUODO).",
"Ret til at indgive klage til den kompetente tilsynsmyndighed (i Polen: præsidenten for Datatilsynet - PUODO).",
"Право подать жалобу в компетентный надзорный орган (в Польше: Председатель Управления по защите персональных данных - PUODO)."
],
"Dane lokalne są przechowywane do momentu ich wyczyszczenia w ustawieniach przeglądarki przez użytkownika. Wyniki rankingowe przechowywane są przez czas funkcjonowania danego sezonu rankingowego.":[
"Local data is stored until the user clears it in the browser settings. Leaderboard results are kept for the duration of the given ranking season.",
"Lokale Daten werden gespeichert, bis der Nutzer sie in den Browsereinstellungen löscht. Ranglistenergebnisse werden für die Dauer der jeweiligen Ranglistensaison gespeichert.",
"Lokala data lagras tills användaren rensar dem i webbläsarens inställningar. Topplisteresultat sparas under den aktuella rankingsäsongen.",
"Lokale data opbevares, indtil brugeren rydder dem i browserindstillingerne. Ranglisteresultater opbevares i den pågældende ranglistesæsons varighed.",
"Локальные данные хранятся до тех пор, пока пользователь не очистит их в настройках браузера. Результаты рейтинга хранятся в течение соответствующего сезона."
],
"ZAMKNIJ I AKCEPTUJĘ":[
"CLOSE AND ACCEPT",
"SCHLIESSEN UND AKZEPTIEREN",
"STÄNG OCH GODKÄNN",
"LUK OG ACCEPTÉR",
"ЗАКРЫТЬ И ПРИНЯТЬ"
],
"1. Postanowienia Ogólne i Charakter Gry":[
"1. General Provisions and Nature of the Game",
"1. Allgemeine Bestimmungen und Charakter des Spiels",
"1. Allmänna bestämmelser och spelets karaktär",
"1. Generelle bestemmelser og spillets karakter",
"1. Общие положения и характер игры"
],
"jest darmową, niekomercyjną grą przeglądarkową o tematyce sportu żużlowego, stworzoną w celach rozrywkowych, edukacyjnych oraz popularyzacji wiedzy o dyscyplinie.":[
"is a free, non-commercial browser game about speedway, created for entertainment, education and to popularize knowledge about the sport.",
"ist ein kostenloses, nichtkommerzielles Browserspiel rund um den Speedwaysport, entwickelt zur Unterhaltung, Bildung und Verbreitung von Wissen über die Disziplin.",
"är ett gratis, icke-kommersiellt webbläsarspel om speedway, skapat för underhållning, utbildning och för att sprida kunskap om sporten.",
"er et gratis, ikke-kommercielt browserspil om speedway, skabt til underholdning, uddannelse og for at udbrede viden om sporten.",
"— бесплатная некоммерческая браузерная игра о спидвее, созданная в развлекательных и образовательных целях и для популяризации знаний об этом виде спорта."
],
"2. Własność Intelektualna i Użycie Znaków Towarowych":[
"2. Intellectual Property and Use of Trademarks",
"2. Geistiges Eigentum und Verwendung von Marken",
"2. Immateriella rättigheter och användning av varumärken",
"2. Intellektuel ejendomsret og brug af varemærker",
"2. Интеллектуальная собственность и использование товарных знаков"
],
"Wszystkie nazwy zawodników, klubów żużlowych, logotypy, barwy oraz powiązane znaki towarowe należą do ich prawnych właścicieli. W serwisie zostały one wykorzystane w celach informacyjnych, encyklopedycznych i identyfikacyjnych w ramach dozwolonego użytku (Nominative Fair Use) zgodnie z prawem UE i prawem autorskim.":[
"All names of riders and speedway clubs, logos, colors and related trademarks belong to their legal owners. They are used on the site for informational, encyclopedic and identification purposes under fair use (Nominative Fair Use) in accordance with EU law and copyright law.",
"Alle Namen von Fahrern und Speedwayvereinen, Logos, Farben und zugehörigen Marken gehören ihren rechtmäßigen Eigentümern. Sie werden auf der Seite zu Informations-, Nachschlage- und Identifikationszwecken im Rahmen der zulässigen Nutzung (Nominative Fair Use) gemäß EU-Recht und Urheberrecht verwendet.",
"Alla namn på förare och speedwayklubbar, logotyper, färger och tillhörande varumärken tillhör sina rättmätiga ägare. De används på webbplatsen i informations-, uppslags- och identifieringssyfte inom ramen för tillåten användning (Nominative Fair Use) enligt EU-rätt och upphovsrätt.",
"Alle navne på kørere og speedwayklubber, logoer, farver og tilhørende varemærker tilhører deres retmæssige ejere. De anvendes på siden til informations-, opslags- og identifikationsformål inden for rammerne af tilladt brug (Nominative Fair Use) i overensstemmelse med EU-retten og ophavsretten.",
"Все имена гонщиков и спидвейных клубов, логотипы, цвета и связанные товарные знаки принадлежат их законным владельцам. Они используются на сайте в информационных, энциклопедических и идентификационных целях в рамках добросовестного использования (Nominative Fair Use) в соответствии с правом ЕС и авторским правом."
],
"3. Zasady Fair Play i Rankingów":[
"3. Fair Play and Leaderboard Rules",
"3. Fair-Play- und Ranglistenregeln",
"3. Regler för fair play och topplistor",
"3. Regler for fair play og ranglister",
"3. Правила честной игры и рейтингов"
],
"W trosce o uczciwą rywalizację graczy:":[
"To keep competition between players fair:",
"Im Interesse eines fairen Wettbewerbs der Spieler:",
"För att säkra en rättvis konkurrens mellan spelarna:",
"For at sikre fair konkurrence mellem spillerne:",
"В интересах честной конкуренции игроков:"
],
"Zabrania się używania botów, automatycznych skryptów, rozszerzeń fałszujących wyniki lub prób manipulowania żądaniami do bazy danych.":[
"The use of bots, automated scripts, extensions that falsify results, or attempts to manipulate database requests is prohibited.",
"Die Verwendung von Bots, automatisierten Skripten, ergebnisfälschenden Erweiterungen oder Versuche, Datenbankanfragen zu manipulieren, ist untersagt.",
"Det är förbjudet att använda botar, automatiska skript, tillägg som förfalskar resultat eller försök att manipulera databasförfrågningar.",
"Det er forbudt at bruge bots, automatiske scripts, udvidelser der forfalsker resultater eller forsøg på at manipulere databaseanmodninger.",
"Запрещено использовать ботов, автоматические скрипты, расширения, подделывающие результаты, а также пытаться манипулировать запросами к базе данных."
],
"Zabrania się ustawiania pseudonimów o charakterze wulgarnym, obraźliwym, dyskryminującym lub naruszającym dobra osobiste innych osób.":[
"Setting nicknames that are vulgar, offensive, discriminatory or that violate the personal rights of others is prohibited.",
"Es ist untersagt, vulgäre, beleidigende, diskriminierende oder Persönlichkeitsrechte anderer verletzende Spitznamen zu verwenden.",
"Det är förbjudet att använda smeknamn som är vulgära, kränkande, diskriminerande eller som kränker andra personers personliga rättigheter.",
"Det er forbudt at bruge kaldenavne, der er vulgære, krænkende, diskriminerende eller krænker andres personlige rettigheder.",
"Запрещено использовать никнеймы вульгарного, оскорбительного, дискриминационного характера или нарушающие личные права других лиц."
],
"Administrator zastrzega sobie prawo do wyzerowania lub usunięcia podejrzanych wpisów z tabeli wyników.":[
"The administrator reserves the right to reset or remove suspicious entries from the leaderboard.",
"Der Administrator behält sich das Recht vor, verdächtige Einträge in der Rangliste zurückzusetzen oder zu entfernen.",
"Administratören förbehåller sig rätten att nollställa eller ta bort misstänkta poster i topplistan.",
"Administratoren forbeholder sig retten til at nulstille eller fjerne mistænkelige poster fra ranglisten.",
"Администратор оставляет за собой право обнулить или удалить подозрительные записи из таблицы результатов."
],
"4. Zgłoszenia Błędów i Treści (Mechanizm DSA)":[
"4. Reporting Errors and Content (DSA Mechanism)",
"4. Meldung von Fehlern und Inhalten (DSA-Mechanismus)",
"4. Rapportering av fel och innehåll (DSA-mekanism)",
"4. Indberetning af fejl og indhold (DSA-mekanisme)",
"4. Сообщения об ошибках и контенте (механизм DSA)"
],
"Zgodnie z wymogami Aktu o Usługach Cyfrowych (Digital Services Act - DSA), użytkownicy mają do dyspozycji przejrzysty mechanizm zgłaszania niepoprawnych danych, literówek w biografiach żużlowców oraz uchybień technicznych za pomocą wbudowanego modułu „Kontakt (Zgłoś błąd)”. Zgłoszenia są rozpatrywane na bieżąco.":[
"In accordance with the Digital Services Act (DSA), users have a transparent mechanism for reporting incorrect data, typos in rider biographies and technical issues via the built-in \"Contact (Report a bug)\" module. Reports are handled on an ongoing basis.",
"Gemäß den Anforderungen des Gesetzes über digitale Dienste (Digital Services Act - DSA) steht den Nutzern ein transparenter Mechanismus zur Meldung falscher Daten, Tippfehler in Fahrerbiografien und technischer Mängel über das integrierte Modul „Kontakt (Fehler melden)“ zur Verfügung. Meldungen werden laufend bearbeitet.",
"I enlighet med kraven i förordningen om digitala tjänster (Digital Services Act - DSA) har användarna tillgång till en tydlig mekanism för att rapportera felaktiga uppgifter, stavfel i förarbiografier och tekniska brister via den inbyggda modulen „Kontakt (Rapportera fel)“. Rapporter hanteras löpande.",
"I overensstemmelse med kravene i forordningen om digitale tjenester (Digital Services Act - DSA) har brugerne adgang til en gennemsigtig mekanisme til at indberette forkerte data, tastefejl i kørerbiografier og tekniske mangler via det indbyggede modul „Kontakt (Rapportér fejl)“. Indberetninger behandles løbende.",
"В соответствии с требованиями Акта о цифровых услугах (Digital Services Act - DSA) пользователям доступен прозрачный механизм сообщения о неверных данных, опечатках в биографиях гонщиков и технических недочётах через встроенный модуль «Контакт (Сообщить об ошибке)». Сообщения рассматриваются по мере поступления."
],
"5. Dostępność i Ograniczenie Odpowiedzialności":[
"5. Availability and Limitation of Liability",
"5. Verfügbarkeit und Haftungsbeschränkung",
"5. Tillgänglighet och ansvarsbegränsning",
"5. Tilgængelighed og ansvarsbegrænsning",
"5. Доступность и ограничение ответственности"
],
"Gra jest dostarczana w formie „tak jak jest” (as is). Administrator dokłada starań w celu zapewnienia stabilności i ciągłości usługi, lecz nie ponosi odpowiedzialności za ewentualne przerwy techniczne, utratę lokalnie zapisanych serii wygranych w przypadku wyczyszczenia pamięci przeglądarki użytkownika ani za czynniki niezależne od platformy.":[
"The game is provided \"as is\". The administrator makes efforts to ensure the stability and continuity of the service but is not liable for any technical interruptions, for the loss of locally saved win streaks if the user clears the browser storage, or for factors beyond the platform's control.",
"Das Spiel wird „wie besehen“ (as is) bereitgestellt. Der Administrator bemüht sich um Stabilität und Kontinuität des Dienstes, haftet jedoch nicht für etwaige technische Unterbrechungen, den Verlust lokal gespeicherter Siegesserien nach dem Löschen des Browserspeichers durch den Nutzer oder für Faktoren außerhalb des Einflussbereichs der Plattform.",
"Spelet tillhandahålls i befintligt skick (as is). Administratören strävar efter att säkerställa tjänstens stabilitet och kontinuitet men ansvarar inte för eventuella tekniska avbrott, förlust av lokalt sparade vinstserier om användaren rensar webbläsarens lagring eller för faktorer utanför plattformens kontroll.",
"Spillet leveres i den foreliggende stand (as is). Administratoren bestræber sig på at sikre tjenestens stabilitet og kontinuitet, men er ikke ansvarlig for eventuelle tekniske afbrydelser, tab af lokalt gemte sejrsserier, hvis brugeren rydder browserens lager, eller for forhold uden for platformens kontrol.",
"Игра предоставляется «как есть» (as is). Администратор стремится обеспечить стабильность и непрерывность работы сервиса, но не несёт ответственности за возможные технические перерывы, потерю локально сохранённых серий побед при очистке памяти браузера пользователем, а также за обстоятельства, не зависящие от платформы."
],
"6. Zmiany Regulaminu i Prawo Właściwe":[
"6. Changes to the Terms and Governing Law",
"6. Änderungen der Nutzungsbedingungen und anwendbares Recht",
"6. Ändringar av villkoren och tillämplig lag",
"6. Ændringer af vilkårene og gældende ret",
"6. Изменения условий и применимое право"
],
"Wszelkie zmiany w regulaminie będą publikowane na niniejszej stronie. W sprawach nieuregulowanych zastosowanie mają przepisy prawa Rzeczypospolitej Polskiej oraz właściwe dyrektywy i rozporządzenia Unii Europejskiej.":[
"Any changes to the terms will be published on this page. In matters not regulated here, the laws of the Republic of Poland and the relevant directives and regulations of the European Union apply.",
"Alle Änderungen der Nutzungsbedingungen werden auf dieser Seite veröffentlicht. In nicht geregelten Angelegenheiten gelten die Vorschriften der Republik Polen sowie die einschlägigen Richtlinien und Verordnungen der Europäischen Union.",
"Alla ändringar av villkoren publiceras på den här sidan. I frågor som inte regleras här gäller Republiken Polens lagstiftning samt tillämpliga direktiv och förordningar inom Europeiska unionen.",
"Alle ændringer af vilkårene vil blive offentliggjort på denne side. I forhold, der ikke er reguleret her, finder Republikken Polens lovgivning samt de relevante direktiver og forordninger i Den Europæiske Union anvendelse.",
"Все изменения условий будут публиковаться на этой странице. В вопросах, не урегулированных здесь, применяются нормы права Республики Польша, а также соответствующие директивы и регламенты Европейского союза."
],
"ZROZUMIAŁEM I AKCEPTUJĘ REGULAMIN":[
"I UNDERSTAND AND ACCEPT THE TERMS",
"ICH HABE VERSTANDEN UND AKZEPTIERE DIE NUTZUNGSBEDINGUNGEN",
"JAG FÖRSTÅR OCH GODKÄNNER VILLKOREN",
"JEG HAR FORSTÅET OG ACCEPTERER VILKÅRENE",
"Я ПОНЯЛ И ПРИНИМАЮ УСЛОВИЯ"
],
"WARTOŚĆ BAZOWA":[
"BASE VALUE",
"BASISWERT",
"BASVÄRDE",
"BASISVÆRDI",
"БАЗОВОЕ ЗНАЧЕНИЕ"
],
"CZY MA WIĘCEJ CZY MNIEJ?":[
"DOES IT HAVE MORE OR LESS?",
"HAT ER MEHR ODER WENIGER?",
"HAR DEN MER ELLER MINDRE?",
"HAR DEN MERE ELLER MINDRE?",
"У НЕГО БОЛЬШЕ ИЛИ МЕНЬШЕ?"
],
"Przygotuj się...":[
"Get ready...",
"Mach dich bereit...",
"Gör dig redo...",
"Gør dig klar...",
"Приготовьтесь..."
],
"Twój wynik w tej serii:":[
"Your score in this streak:",
"Dein Ergebnis in dieser Serie:",
"Ditt resultat i den här serien:",
"Dit resultat i denne serie:",
"Ваш результат в этой серии:"
],
"PUNKTÓW Z RZĘDU":[
"POINTS IN A ROW",
"PUNKTE IN FOLGE",
"POÄNG I RAD",
"POINT I TRÆK",
"ОЧКОВ ПОДРЯД"
],
"ZAGRAJ PONOWNIE 🔁":[
"PLAY AGAIN 🔁",
"NOCHMAL SPIELEN 🔁",
"SPELA IGEN 🔁",
"SPIL IGEN 🔁",
"ИГРАТЬ СНОВА 🔁"
],
"© 2026 Speedway Guessr by CZIPSOL. Wszelkie prawa zastrzeżone.":[
"© 2026 Speedway Guessr by CZIPSOL. All rights reserved.",
"© 2026 Speedway Guessr by CZIPSOL. Alle Rechte vorbehalten.",
"© 2026 Speedway Guessr by CZIPSOL. Alla rättigheter förbehållna.",
"© 2026 Speedway Guessr by CZIPSOL. Alle rettigheder forbeholdes.",
"© 2026 Speedway Guessr by CZIPSOL. Все права защищены."
],
"LOSOWANIE...":[
"DRAWING...",
"LOSZIEHUNG...",
"LOTTNING...",
"TRÆKNING...",
"ЖЕРЕБЬЁВКА..."
],
"Zaraz poznamy wynik twojej decyzji...":[
"We'll know the result of your decision in a moment...",
"Gleich erfahren wir das Ergebnis deiner Entscheidung...",
"Snart får vi veta resultatet av ditt beslut...",
"Om lidt kender vi resultatet af din beslutning...",
"Сейчас узнаем результат вашего решения..."
],
"Tabela Ligowa":[
"League Table",
"Ligatabelle",
"Ligatabell",
"Ligatabel",
"Турнирная таблица"
],
"Sezon X":[
"Season X",
"Saison X",
"Säsong X",
"Sæson X",
"Сезон X"
],
"PKT":[
"PTS",
"PKT",
"P",
"PT",
"ОЧК"
],
"MAMY MEDAL!":[
"WE HAVE A MEDAL!",
"WIR HABEN EINE MEDAILLE!",
"VI HAR EN MEDALJ!",
"VI HAR EN MEDALJE!",
"У НАС МЕДАЛЬ!"
],
"DALEJ ⏭️":[
"NEXT ⏭️",
"WEITER ⏭️",
"NÄSTA ⏭️",
"NÆSTE ⏭️",
"ДАЛЕЕ ⏭️"
],
"Komunikat":[
"Message",
"Mitteilung",
"Meddelande",
"Meddelelse",
"Сообщение"
],
"ANULUJ":[
"CANCEL",
"ABBRECHEN",
"AVBRYT",
"ANNULLER",
"ОТМЕНА"
],
"Podsumowanie":[
"Summary",
"Übersicht",
"Sammanfattning",
"Oversigt",
"Сводка"
],
"POZIOM":[
"LEVEL",
"LEVEL",
"NIVÅ",
"NIVEAU",
"УРОВЕНЬ"
],
"Akt. Seria":[
"Current Streak",
"Akt. Serie",
"Nuv. serie",
"Nuv. serie",
"Тек. серия"
],
"Najlepsza":[
"Best",
"Beste",
"Bästa",
"Bedste",
"Лучшая"
],
"WGRAJ AWATAR":[
"UPLOAD AVATAR",
"AVATAR HOCHLADEN",
"LADDA UPP AVATAR",
"UPLOAD AVATAR",
"ЗАГРУЗИТЬ АВАТАР"
],
"AUTORYZACJA GOOGLE (ZAPIS W CHMURZE)":[
"GOOGLE AUTHORIZATION (CLOUD SAVE)",
"GOOGLE-AUTORISIERUNG (SPEICHERUNG IN DER CLOUD)",
"GOOGLE-AUKTORISERING (MOLNSPARNING)",
"GOOGLE-GODKENDELSE (GEMMES I SKYEN)",
"АВТОРИЗАЦИЯ GOOGLE (СОХРАНЕНИЕ В ОБЛАКЕ)"
],
"POZIOM --":[
"LEVEL --",
"LEVEL --",
"NIVÅ --",
"NIVEAU --",
"УРОВЕНЬ --"
],
"LIGA CLASH":[
"CLASH LEAGUE",
"CLASH-LIGA",
"CLASH-LIGAN",
"CLASH-LIGAEN",
"ЛИГА CLASH"
],
"Maj 2026":[
"May 2026",
"Mai 2026",
"Maj 2026",
"Maj 2026",
"Май 2026"
],
"🎄 Kalendarz Adwentowy (1 - 24 Grudnia)":[
"🎄 Advent Calendar (December 1 - 24)",
"🎄 Adventskalender (1. - 24. Dezember)",
"🎄 Adventskalender (1–24 december)",
"🎄 Adventskalender (1.–24. december)",
"🎄 Адвент-календарь (1–24 декабря)"
],
"🐣 Wielkanoc (Pisanki)":[
"🐣 Easter (Easter Eggs)",
"🐣 Ostern (Ostereier)",
"🐣 Påsk (påskägg)",
"🐣 Påske (påskeæg)",
"🐣 Пасха (писанки)"
],
"🚫 Brak (Standardowe Menu)":[
"🚫 None (Standard Menu)",
"🚫 Keins (Standardmenü)",
"🚫 Ingen (standardmeny)",
"🚫 Ingen (standardmenu)",
"🚫 Нет (стандартное меню)"
],
"ZROZUMIANO":[
"GOT IT",
"VERSTANDEN",
"FÖRSTÅTT",
"FORSTÅET",
"ПОНЯТНО"
],
"TYDZIEN":[
"WEEKLY",
"WÖCHENTLICH",
"VECKA",
"UGE",
"НЕДЕЛЯ"
],
"MIESIAC":[
"MONTHLY",
"MONATLICH",
"MÅNAD",
"MÅNED",
"МЕСЯЦ"
],
"OGOLNY":[
"ALL-TIME",
"GESAMT",
"TOTALT",
"SAMLET",
"ВСЁ ВРЕМЯ"
],
"💡 Brak zawodnika?":[
"💡 Missing a rider?",
"💡 Fahrer fehlt?",
"💡 Saknas en förare?",
"💡 Mangler en kører?",
"💡 Нет гонщика?"
],
"WYNIK:":[
"SCORE:",
"ERGEBNIS:",
"RESULTAT:",
"RESULTAT:",
"РЕЗУЛЬТАТ:"
],
"KOGO SZUKAMY?":[
"WHO ARE WE LOOKING FOR?",
"WEN SUCHEN WIR?",
"VEM LETAR VI EFTER?",
"HVEM LEDER VI EFTER?",
"КОГО ИЩЕМ?"
],
"Status":[
"Status",
"Status",
"Status",
"Status",
"Статус"
],
"ZGADNIJ":[
"GUESS",
"RATEN",
"GISSA",
"GÆT",
"УГАДАТЬ"
],
"Gier":[
"Games",
"Spiele",
"Spel",
"Spil",
"Игры"
],
"Poz.":[
"Pos.",
"Pos.",
"Plats",
"Plads",
"Поз."
],
"Nick":[
"Nick",
"Nick",
"Nick",
"Nick",
"Ник"
],
"120 sekund":[
"120 seconds",
"120 Sekunden",
"120 sekunder",
"120 sekunder",
"120 секунд"
],
"Brak podpowiedzi krok po kroku":[
"No step-by-step hints",
"Keine schrittweisen Hinweise",
"Inga steg-för-steg-ledtrådar",
"Ingen trin-for-trin-hints",
"Нет пошаговых подсказок"
],
"+15 sekund":[
"+15 seconds",
"+15 Sekunden",
"+15 sekunder",
"+15 sekunder",
"+15 секунд"
],
"KLASYCZNY QUIZ":[
"CLASSIC QUIZ",
"KLASSISCHES QUIZ",
"KLASSISKT QUIZ",
"KLASSISK QUIZ",
"КЛАССИЧЕСКАЯ ВИКТОРИНА"
],
"10 Szans":[
"10 Chances",
"10 Chancen",
"10 chanser",
"10 chancer",
"10 шансов"
],
"Masz":[
"You have",
"Du hast",
"Du har",
"Du har",
"У вас"
],
"Idealne dopasowanie.":[
"Perfect match.",
"Perfekte Übereinstimmung.",
"Perfekt matchning.",
"Perfekt match.",
"Идеальное совпадение."
],
"(⬆️) czy":[
"(⬆️) or",
"(⬆️) oder",
"(⬆️) eller",
"(⬆️) eller",
"(⬆️) или"
],
"ZROZUMIANO, WRACAM DO GRY!":[
"GOT IT, BACK TO THE GAME!",
"VERSTANDEN, ZURÜCK ZUM SPIEL!",
"FÖRSTÅTT, TILLBAKA TILL SPELET!",
"FORSTÅET, TILBAGE TIL SPILLET!",
"ПОНЯТНО, ВОЗВРАЩАЮСЬ В ИГРУ!"
],
"Format Daily / Mix: 14 rund":[
"Daily / Mix format: 14 rounds",
"Format Daily / Mix: 14 Runden",
"Format Daily / Mix: 14 ronder",
"Format Daily / Mix: 14 runder",
"Формат Daily / Mix: 14 раундов"
],
"Dwie Karty":[
"Two Cards",
"Zwei Karten",
"Två kort",
"To kort",
"Две карты"
],
"Karta po lewej stronie ma":[
"The card on the left has a",
"Die Karte links hat einen",
"Kortet till vänster har ett",
"Kortet til venstre har en",
"У карты слева"
],
"Kliknij":[
"Click",
"Klicke auf",
"Klicka på",
"Klik på",
"Нажмите"
],
"Automatyczny Remis":[
"Automatic Tie",
"Automatisches Unentschieden",
"Automatiskt oavgjort",
"Automatisk uafgjort",
"Автоматическая ничья"
],
"sukces":[
"success",
"Erfolg",
"framgång",
"succes",
"успех"
],
"gracza!":[
"for the player!",
"für den Spieler!",
"för spelaren!",
"for spilleren!",
"игрока!"
],
"ZROZUMIANO, ZACZYNAMY!":[
"GOT IT, LET'S START!",
"VERSTANDEN, LOS GEHT'S!",
"FÖRSTÅTT, DÅ KÖR VI!",
"FORSTÅET, LAD OS STARTE!",
"ПОНЯТНО, НАЧИНАЕМ!"
],
"Najlepszy Wynik":[
"Best Score",
"Bestes Ergebnis",
"Bästa resultat",
"Bedste resultat",
"Лучший результат"
],
"Dzisiejsze Daily":[
"Today's Daily",
"Heutiges Daily",
"Dagens Daily",
"Dagens Daily",
"Сегодняшний Daily"
],
"TRENING MIX (14 RUND) ►":[
"MIX TRAINING (14 ROUNDS) ►",
"MIX-TRAINING (14 RUNDEN) ►",
"MIX-TRÄNING (14 RONDER) ►",
"MIX-TRÆNING (14 RUNDER) ►",
"ТРЕНИРОВКА MIX (14 РАУНДОВ) ►"
],
"POZ":[
"POS",
"POS",
"PLATS",
"PLADS",
"ПОЗ"
],
"WYNIK":[
"SCORE",
"ERGEBNIS",
"RESULTAT",
"RESULTAT",
"РЕЗУЛЬТАТ"
],
"Wolny agent":[
"Free agent",
"Vereinslos",
"Free agent",
"Free agent",
"Свободный агент"
],
"EMERYTURA":[
"RETIREMENT",
"RUHESTAND",
"PENSION",
"PENSION",
"ПЕНСИЯ"
],
"BIEGI":[
"HEATS",
"LÄUFE",
"HEAT",
"HEATS",
"ЗАЕЗДЫ"
],
"PUNKTY":[
"POINTS",
"PUNKTE",
"POÄNG",
"POINT",
"ОЧКИ"
],
"To koniec twojej kariery!":[
"This is the end of your career!",
"Das ist das Ende deiner Karriere!",
"Det här är slutet på din karriär!",
"Det er slutningen på din karriere!",
"Это конец вашей карьеры!"
],
"Aktualna tabela sezonu":[
"Current season table",
"Aktuelle Saisontabelle",
"Aktuell säsongstabell",
"Aktuel sæsontabel",
"Текущая таблица сезона"
],
"Trwa symulacja...":[
"Simulation in progress...",
"Simulation läuft...",
"Simulering pågår...",
"Simulering i gang...",
"Идёт симуляция..."
],
"Historia kariery":[
"Career history",
"Karriereverlauf",
"Karriärhistorik",
"Karrierehistorik",
"История карьеры"
],
"Szukanie klubu...":[
"Looking for a club...",
"Vereinssuche...",
"Söker klubb...",
"Søger klub...",
"Поиск клуба..."
],
"BIE":[
"HEA",
"LÄU",
"HEA",
"HEA",
"ЗАЕ"
],
"WYGRYWA ...":[
"WINS ...",
"GEWINNT ...",
"VINNER ...",
"VINDER ...",
"ПОБЕЖДАЕТ ..."
],
"(0/2 gotowych)":[
"(0/2 ready)",
"(0/2 bereit)",
"(0/2 redo)",
"(0/2 klar)",
"(0/2 готовы)"
],
"3 swoje pola w jednej linii":[
"3 of their cells in a line",
"3 seiner Felder in einer Linie",
"3 av sina rutor på en linje",
"3 af sine felter på en linje",
"3 своих поля в одну линию"
],
"(w pionie, poziomie lub na ukos).":[
"(vertically, horizontally or diagonally) wins.",
"(senkrecht, waagerecht oder diagonal) verbindet.",
"(lodrätt, vågrätt eller diagonalt) vinner.",
"(lodret, vandret eller diagonalt) vinder.",
"(по вертикали, горизонтали или диагонали)."
],
"2 minuty":[
"2 minutes",
"2 Minuten",
"2 minuter",
"2 minutter",
"2 минуты"
],
"[Dania]":[
"[Denmark]",
"[Dänemark]",
"[Danmark]",
"[Danmark]",
"[Дания]"
],
"Rangi Ligowe":[
"League Ranks",
"Liga-Ränge",
"Ligaranger",
"Ligaranger",
"Ранги лиги"
],
"SREBRO (1-5)":[
"SILVER (1-5)",
"SILBER (1-5)",
"SILVER (1-5)",
"SØLV (1-5)",
"СЕРЕБРО (1-5)"
],
"SZMARAGD (1-5)":[
"EMERALD (1-5)",
"SMARAGD (1-5)",
"SMARAGD (1-5)",
"SMARAGD (1-5)",
"ИЗУМРУД (1-5)"
],
"DIAMENT (1-3)":[
"DIAMOND (1-3)",
"DIAMANT (1-3)",
"DIAMANT (1-3)",
"DIAMANT (1-3)",
"АЛМАЗ (1-3)"
],
"LEGENDA":[
"LEGEND",
"LEGENDE",
"LEGEND",
"LEGENDE",
"ЛЕГЕНДА"
],
"Opis problemu *":[
"Problem description *",
"Problembeschreibung *",
"Beskrivning av problemet *",
"Beskrivelse af problemet *",
"Описание проблемы *"
],
"Plansza":[
"Board",
"Spielfeld",
"Bräde",
"Bræt",
"Поле"
],
"Kluby":[
"Clubs",
"Vereine",
"Klubbar",
"Klubber",
"Клубы"
],
"Modyfikatory":[
"Modifiers",
"Modifikatoren",
"Modifierare",
"Modifikatorer",
"Модификаторы"
],
"Rozmiar planszy":[
"Board size",
"Spielfeldgröße",
"Brädstorlek",
"Brætstørrelse",
"Размер поля"
],
"Klasyczna":[
"Classic",
"Klassisch",
"Klassisk",
"Klassisk",
"Классика"
],
"Trudna":[
"Hard",
"Schwer",
"Svår",
"Svær",
"Сложная"
],
"Szybko":[
"Fast",
"Schnell",
"Snabbt",
"Hurtigt",
"Быстро"
],
"Luz":[
"Relaxed",
"Entspannt",
"Lugnt",
"Afslappet",
"Спокойно"
],
"WG LIG":[
"BY LEAGUES",
"NACH LIGEN",
"EFTER LIGOR",
"EFTER LIGAER",
"ПО ЛИГАМ"
],
"Kluby Historyczne / Inne":[
"Historic Clubs / Other",
"Historische Vereine / Sonstige",
"Historiska klubbar / Övriga",
"Historiske klubber / Andre",
"Исторические клубы / Прочие"
],
"ZAZNACZ WSZYSTKIE":[
"SELECT ALL",
"ALLE AUSWÄHLEN",
"MARKERA ALLA",
"VÆLG ALLE",
"ВЫБРАТЬ ВСЕ"
],
"ODZNACZ WSZYSTKIE":[
"DESELECT ALL",
"ALLE ABWÄHLEN",
"AVMARKERA ALLA",
"FRAVÆLG ALLE",
"СНЯТЬ ВЫБОР"
],
"1. Administrator Danych Osobowych":[
"1. Data Controller",
"1. Verantwortlicher für die Datenverarbeitung",
"1. Personuppgiftsansvarig",
"1. Dataansvarlig",
"1. Оператор персональных данных"
],
"Administratorem danych serwisu":[
"The data controller of the website",
"Verantwortlicher für die Daten dieses Dienstes",
"Personuppgiftsansvarig för tjänsten",
"Dataansvarlig for tjenesten",
"Оператором данных сервиса"
],
"2. Podstawa Prawna i Zakres Przetwarzania (RODO / GDPR)":[
"2. Legal Basis and Scope of Processing (GDPR)",
"2. Rechtsgrundlage und Umfang der Verarbeitung (DSGVO / GDPR)",
"2. Rättslig grund och omfattning av behandlingen (GDPR)",
"2. Retsgrundlag og omfang af behandlingen (GDPR)",
"2. Правовое основание и объём обработки (GDPR)"
],
"Art. 6 ust. 1 lit. a RODO (Zgoda):":[
"Art. 6(1)(a) GDPR (Consent):",
"Art. 6 Abs. 1 lit. a DSGVO (Einwilligung):",
"Art. 6.1 a GDPR (Samtycke):",
"Art. 6, stk. 1, litra a GDPR (Samtykke):",
"Ст. 6(1)(a) GDPR (Согласие):"
],
"Art. 6 ust. 1 lit. f RODO (Prawnie uzasadniony interes):":[
"Art. 6(1)(f) GDPR (Legitimate interest):",
"Art. 6 Abs. 1 lit. f DSGVO (Berechtigtes Interesse):",
"Art. 6.1 f GDPR (Berättigat intresse):",
"Art. 6, stk. 1, litra f GDPR (Legitim interesse):",
"Ст. 6(1)(f) GDPR (Законный интерес):"
],
"Serwis":[
"The service",
"Der Dienst",
"Tjänsten",
"Tjenesten",
"Сервис"
],
"4. Logowanie przez Google & Przechowywanie w Chmurze":[
"4. Sign-in with Google & Cloud Storage",
"4. Anmeldung über Google & Speicherung in der Cloud",
"4. Inloggning med Google och molnlagring",
"4. Login med Google og lagring i skyen",
"4. Вход через Google и облачное хранение"
],
"Prawo do sprostowania (art. 16 RODO):":[
"Right to rectification (Art. 16 GDPR):",
"Recht auf Berichtigung (Art. 16 DSGVO):",
"Rätt till rättelse (art. 16 GDPR):",
"Ret til berigtigelse (art. 16 GDPR):",
"Право на исправление (ст. 16 GDPR):"
],
"Prawo do wniesienia skargi:":[
"Right to lodge a complaint:",
"Recht auf Beschwerde:",
"Rätt att lämna in klagomål:",
"Ret til at klage:",
"Право подать жалобу:"
],
"6. Okres Przechowywania Danych":[
"6. Data Retention Period",
"6. Speicherdauer",
"6. Lagringstid för data",
"6. Opbevaringsperiode",
"6. Срок хранения данных"
],
"Regulamin Serwisu (DSA & Consumer Rights)":[
"Terms of Service (DSA & Consumer Rights)",
"Nutzungsbedingungen (DSA & Verbraucherrechte)",
"Användarvillkor (DSA & konsumenträttigheter)",
"Vilkår for brug (DSA og forbrugerrettigheder)",
"Условия использования (DSA и права потребителей)"
],
"RUNDA 1 / 14":[
"ROUND 1 / 14",
"RUNDE 1 / 14",
"RONDE 1 / 14",
"RUNDE 1 / 14",
"РАУНД 1 / 14"
],
"UP NEXT • KATEGORIA 1 / 4":[
"UP NEXT • CATEGORY 1 / 4",
"ALS NÄCHSTES • KATEGORIE 1 / 4",
"NÄSTA • KATEGORI 1 / 4",
"NÆSTE • KATEGORI 1 / 4",
"ДАЛЕЕ • КАТЕГОРИЯ 1 / 4"
],
"PUNKTY W SEZONIE":[
"SEASON POINTS",
"SAISONPUNKTE",
"SÄSONGSPOÄNG",
"SÆSONPOINT",
"ОЧКИ В СЕЗОНЕ"
],
"KONIEC GRY!":[
"GAME OVER!",
"SPIEL VORBEI!",
"SPELET ÄR SLUT!",
"SPILLET ER SLUT!",
"ИГРА ОКОНЧЕНА!"
],
"MENU TRYBU 🔙":[
"MODE MENU 🔙",
"MODUS-MENÜ 🔙",
"LÄGESMENY 🔙",
"TILSTANDSMENU 🔙",
"МЕНЮ РЕЖИМА 🔙"
],
"Wpisz nick (max 12 znaków)":[
"Enter nickname (max 12 characters)",
"Spitznamen eingeben (max. 12 Zeichen)",
"Ange smeknamn (max 12 tecken)",
"Indtast kaldenavn (maks. 12 tegn)",
"Введите ник (макс. 12 символов)"
],
"Nowy nick...":[
"New nickname...",
"Neuer Spitzname...",
"Nytt smeknamn...",
"Nyt kaldenavn...",
"Новый ник..."
],
"Aktualizacje":[
"Updates",
"Updates",
"Uppdateringar",
"Opdateringer",
"Обновления"
],
"Ranking":[
"Leaderboard",
"Rangliste",
"Topplista",
"Rangliste",
"Рейтинг"
],
"Profil":[
"Profile",
"Profil",
"Profil",
"Profil",
"Профиль"
],
"Ustawienia":[
"Settings",
"Einstellungen",
"Inställningar",
"Indstillinger",
"Настройки"
],
"Powrót":[
"Back",
"Zurück",
"Tillbaka",
"Tilbage",
"Назад"
],
"Wpisz imię/nazwisko zawodnika...":[
"Enter the rider's name...",
"Name des Fahrers eingeben...",
"Ange förarens namn...",
"Indtast kørerens navn...",
"Введите имя гонщика..."
],
"Kalendarz Daily":[
"Daily Calendar",
"Daily-Kalender",
"Daily-kalender",
"Daily-kalender",
"Календарь Daily"
],
"Jak grać?":[
"How to play?",
"Wie spielt man?",
"Hur spelar man?",
"Hvordan spiller man?",
"Как играть?"
],
"KOD POKOJU...":[
"ROOM CODE...",
"RAUMCODE...",
"RUMSKOD...",
"RUMKODE...",
"КОД КОМНАТЫ..."
],
"Nick Gracza 1":[
"Player 1 nickname",
"Nick von Spieler 1",
"Spelare 1:s nick",
"Spiller 1's nick",
"Ник игрока 1"
],
"Nick Gracza 2":[
"Player 2 nickname",
"Nick von Spieler 2",
"Spelare 2:s nick",
"Spiller 2's nick",
"Ник игрока 2"
],
"Menu Główne":[
"Main Menu",
"Hauptmenü",
"Huvudmeny",
"Hovedmenu",
"Главное меню"
],
"Użyj podpowiedzi":[
"Use a hint",
"Hinweis nutzen",
"Använd ledtråd",
"Brug et hint",
"Использовать подсказку"
],
"Poddaj się":[
"Give up",
"Aufgeben",
"Ge upp",
"Giv op",
"Сдаться"
],
"Kraj pochodzenia":[
"Country of origin",
"Herkunftsland",
"Ursprungsland",
"Oprindelsesland",
"Страна происхождения"
],
"Rok urodzenia":[
"Year of birth",
"Geburtsjahr",
"Födelseår",
"Fødselsår",
"Год рождения"
],
"Czy jest/był w GP?":[
"Is/was he in the GP?",
"Ist/war er im GP?",
"Är/var han med i GP?",
"Er/var han med i GP?",
"Участвует/участвовал в GP?"
],
"Medale DMP":[
"DMP medals",
"DMP-Medaillen",
"DMP-medaljer",
"DMP-medaljer",
"Медали DMP"
],
"Historia":[
"History",
"Verlauf",
"Historik",
"Historik",
"История"
],
"Postęp treningu do następnego OVR":[
"Training progress to the next OVR",
"Trainingsfortschritt bis zum nächsten OVR",
"Träningsframsteg till nästa OVR",
"Træningsfremskridt til næste OVR",
"Прогресс тренировки до следующего OVR"
],
"Kalendarz":[
"Calendar",
"Kalender",
"Kalender",
"Kalender",
"Календарь"
],
"Imię i nazwisko zawodnika...":[
"Rider's full name...",
"Vollständiger Name des Fahrers...",
"Förarens fullständiga namn...",
"Kørerens fulde navn...",
"Имя и фамилия гонщика..."
],
"np. Zenon Plech":[
"e.g. Zenon Plech",
"z. B. Zenon Plech",
"t.ex. Zenon Plech",
"f.eks. Zenon Plech",
"напр. Zenon Plech"
],
"np. Polska":[
"e.g. Poland",
"z. B. Polen",
"t.ex. Polen",
"f.eks. Polen",
"напр. Польша"
],
"np. Stal Gorzów, Wybrzeże Gdańsk...":[
"e.g. Stal Gorzów, Wybrzeże Gdańsk...",
"z. B. Stal Gorzów, Wybrzeże Gdańsk...",
"t.ex. Stal Gorzów, Wybrzeże Gdańsk...",
"f.eks. Stal Gorzów, Wybrzeże Gdańsk...",
"напр. Stal Gorzów, Wybrzeże Gdańsk..."
],
"Co dokładnie się zepsuło? Co kliknąłeś zanim to się stało?":[
"What exactly broke? What did you click before it happened?",
"Was genau ist kaputtgegangen? Worauf hast du geklickt, bevor es passiert ist?",
"Vad gick sönder? Vad klickade du på innan det hände?",
"Hvad gik der præcist i stykker? Hvad klikkede du på, før det skete?",
"Что именно сломалось? На что вы нажимали перед этим?"
],
"Pozwala raz na mecz przejąć zajęte pole przeciwnika":[
"Lets you take over an occupied opponent's cell once per match",
"Erlaubt es, einmal pro Spiel ein besetztes Feld des Gegners zu übernehmen",
"Låter dig en gång per match ta över motståndarens upptagna ruta",
"Lader dig én gang pr. kamp overtage modstanderens optagne felt",
"Позволяет один раз за матч захватить занятое поле соперника"
],
"Każdy gracz banuje 1 klub przed startem":[
"Each player bans 1 club before the start",
"Jeder Spieler sperrt vor dem Start 1 Verein",
"Varje spelare spärrar 1 klubb före start",
"Hver spiller forbyder 1 klub før start",
"Каждый игрок банит 1 клуб перед стартом"
],
"Ignoruje warunek państwa kosztem skrócenia czasu o połowę":[
"Ignores the country condition at the cost of halving the time",
"Ignoriert die Länderbedingung auf Kosten der halbierten Zeit",
"Ignorerar landsvillkoret på bekostnad av halverad tid",
"Ignorerer landebetingelsen på bekostning af halveret tid",
"Игнорирует условие страны ценой сокращения времени вдвое"
],
"Gdy plansza się zapełni i jest remis, decyduje szybkie pole finałowe":[
"When the board fills up in a tie, a quick final cell decides",
"Ist das Feld voll und es steht unentschieden, entscheidet ein schnelles Finalfeld",
"När brädet är fullt och det är oavgjort avgör en snabb avgörande ruta",
"Når brættet er fyldt, og det står uafgjort, afgør et hurtigt finalefelt",
"Если поле заполнено и ничья, решает быстрое финальное поле"
],
"Powrót do menu":[
"Back to menu",
"Zurück zum Menü",
"Tillbaka till menyn",
"Tilbage til menuen",
"Вернуться в меню"
],
"Więcej medali":[
"More medals",
"Mehr Medaillen",
"Fler medaljer",
"Flere medaljer",
"Больше медалей"
],
"Mniej medali":[
"Fewer medals",
"Weniger Medaillen",
"Färre medaljer",
"Færre medaljer",
"Меньше медалей"
],
"LEADERBOARD (CLASH - SEZON BETA)":[
"LEADERBOARD (CLASH - BETA SEASON)",
"LEADERBOARD (CLASH - BETA-SAISON)",
"LEADERBOARD (CLASH - BETASÄSONG)",
"LEADERBOARD (CLASH - BETASÆSON)",
"LEADERBOARD (CLASH - БЕТА-СЕЗОН)"
],
"Ligi":[
"Leagues",
"Ligen",
"Ligor",
"Ligaer",
"Лиги"
],
"Podgląd ustawień pokoju. Tylko host może je edytować.":[
"Room settings preview. Only the host can edit them.",
"Vorschau der Raumeinstellungen. Nur der Host kann sie bearbeiten.",
"Förhandsvisning av rumsinställningar. Endast värden kan redigera dem.",
"Forhåndsvisning af rumindstillinger. Kun værten kan redigere dem.",
"Просмотр настроек комнаты. Редактировать их может только хост."
],
"Błąd ustawień":[
"Settings error",
"Einstellungsfehler",
"Inställningsfel",
"Indstillingsfejl",
"Ошибка настроек"
],
"Błąd":[
"Error",
"Fehler",
"Fel",
"Fejl",
"Ошибка"
],
"Błąd bezpieczeństwa":[
"Security error",
"Sicherheitsfehler",
"Säkerhetsfel",
"Sikkerhedsfejl",
"Ошибка безопасности"
],
"Błąd Sesji":[
"Session error",
"Sitzungsfehler",
"Sessionsfel",
"Sessionsfejl",
"Ошибка сессии"
],
"Błąd Systemowy":[
"System error",
"Systemfehler",
"Systemfel",
"Systemfejl",
"Системная ошибка"
],
"Błąd Przeglądarki":[
"Browser error",
"Browserfehler",
"Webbläsarfel",
"Browserfejl",
"Ошибка браузера"
],
"Błąd formularza":[
"Form error",
"Formularfehler",
"Formulärfel",
"Formularfejl",
"Ошибка формы"
],
"Błąd wyszukiwania":[
"Search error",
"Suchfehler",
"Sökfel",
"Søgefejl",
"Ошибка поиска"
],
"Błąd bazy danych":[
"Database error",
"Datenbankfehler",
"Databasfel",
"Databasefejl",
"Ошибка базы данных"
],
"Błąd bazy danych.":[
"Database error.",
"Datenbankfehler.",
"Databasfel.",
"Databasefejl.",
"Ошибка базы данных."
],
"Błąd połączenia z serwerem.":[
"Server connection error.",
"Verbindungsfehler zum Server.",
"Fel vid anslutning till servern.",
"Fejl ved forbindelse til serveren.",
"Ошибка подключения к серверу."
],
"POTWIERDŹ":[
"CONFIRM",
"BESTÄTIGEN",
"BEKRÄFTA",
"BEKRÆFT",
"ПОДТВЕРДИТЬ"
],
"Przejrzyj grę":[
"Review game",
"Spiel ansehen",
"Granska spelet",
"Gennemse spillet",
"Просмотреть игру"
],
"Ś.P.":[
"R.I.P.",
"†",
"R.I.P.",
"R.I.P.",
"†"
],
"NIE ZDĄŻYŁEŚ: ":[
"TOO LATE: ",
"ZU SPÄT: ",
"FÖR SENT: ",
"FOR SENT: ",
"НЕ УСПЕЛИ: "
],
"LEADERBOARD (TYDZIEŃ)":[
"LEADERBOARD (WEEKLY)",
"LEADERBOARD (WÖCHENTLICH)",
"LEADERBOARD (VECKA)",
"LEADERBOARD (UGE)",
"LEADERBOARD (НЕДЕЛЯ)"
],
"LEADERBOARD (MIESIĄC)":[
"LEADERBOARD (MONTHLY)",
"LEADERBOARD (MONATLICH)",
"LEADERBOARD (MÅNAD)",
"LEADERBOARD (MÅNED)",
"LEADERBOARD (МЕСЯЦ)"
],
"LEADERBOARD (OGÓLNY)":[
"LEADERBOARD (ALL-TIME)",
"LEADERBOARD (GESAMT)",
"LEADERBOARD (TOTALT)",
"LEADERBOARD (SAMLET)",
"LEADERBOARD (ВСЁ ВРЕМЯ)"
],
"Brak wyników. Zagraj pierwszy!":[
"No results. Be the first to play!",
"Keine Ergebnisse. Sei der Erste!",
"Inga resultat. Var först!",
"Ingen resultater. Vær den første!",
"Нет результатов. Будь первым!"
],
"Brak wyników. Zagraj jako pierwszy!":[
"No results. Be the first to play!",
"Keine Ergebnisse. Sei der Erste!",
"Inga resultat. Var först!",
"Ingen resultater. Vær den første!",
"Нет результатов. Будь первым!"
],
"Brak wyników":[
"No results",
"Keine Ergebnisse",
"Inga resultat",
"Ingen resultater",
"Нет результатов"
],
"Średnia biegowa w sezonie":[
"Heat average this season",
"Laufdurchschnitt der Saison",
"Heatsnitt under säsongen",
"Heatgennemsnit i sæsonen",
"Среднее за заезд в сезоне"
],
"Średnia frekwencja na meczu":[
"Average attendance per match",
"Durchschnittliche Zuschauerzahl pro Spiel",
"Publiksnitt per match",
"Tilskuergennemsnit pr. kamp",
"Средняя посещаемость матча"
],
"Średnie zapełnienie stadionu":[
"Average stadium occupancy",
"Durchschnittliche Stadionauslastung",
"Genomsnittlig arenafyllnad",
"Gennemsnitlig stadionfyldning",
"Средняя заполняемость стадиона"
],
"ZAPEŁNIENIE":[
"OCCUPANCY",
"AUSLASTUNG",
"FYLLNAD",
"FYLDNING",
"ЗАПОЛНЕННОСТЬ"
],
"Łączna liczba kibiców w sezonie":[
"Total number of fans in the season",
"Gesamtzahl der Fans in der Saison",
"Totalt antal fans under säsongen",
"Samlet antal fans i sæsonen",
"Общее число болельщиков за сезон"
],
"SUMA KIBICÓW":[
"TOTAL FANS",
"FANS GESAMT",
"TOTALT ANTAL FANS",
"FANS I ALT",
"ВСЕГО БОЛЕЛЬЩИКОВ"
],
"Średnia biegowa":[
"Heat average",
"Laufdurchschnitt",
"Heatsnitt",
"Heatgennemsnit",
"Среднее за заезд"
],
"Średnia frekwencja":[
"Average attendance",
"Durchschnittliche Zuschauer",
"Publiksnitt",
"Tilskuergennemsnit",
"Средняя посещаемость"
],
"Procent zapełnienia":[
"Occupancy %",
"Auslastung in %",
"Fyllnadsgrad %",
"Fyldningsgrad %",
"Заполняемость %"
],
"PUDŁO! ❌":[
"MISS! ❌",
"DANEBEN! ❌",
"MISS! ❌",
"FORBI! ❌",
"ПРОМАХ! ❌"
],
"KOMPLET PUNKTÓW!":[
"PERFECT SCORE!",
"VOLLE PUNKTZAHL!",
"FULLA POÄNG!",
"FULDE POINT!",
"МАКСИМУМ ОЧКОВ!"
],
"ŚWIETNY WYNIK!":[
"GREAT RESULT!",
"TOLLES ERGEBNIS!",
"BRA RESULTAT!",
"FLOT RESULTAT!",
"ОТЛИЧНЫЙ РЕЗУЛЬТАТ!"
],
"PUNKTÓW W TEJ SERII":[
"POINTS IN THIS STREAK",
"PUNKTE IN DIESER SERIE",
"POÄNG I DEN HÄR SERIEN",
"POINT I DENNE SERIE",
"ОЧКОВ В ЭТОЙ СЕРИИ"
],
"More / Less zaczyna się 24.10.":[
"More / Less starts on 24.10.",
"More / Less startet am 24.10.",
"More / Less startar 24.10.",
"More / Less starter 24.10.",
"More / Less начинается 24.10."
],
"Szukany zawodnik jest starszy (urodził się wcześniej)":[
"The sought rider is older (born earlier)",
"Der gesuchte Fahrer ist älter (früher geboren)",
"Den sökta föraren är äldre (född tidigare)",
"Den søgte kører er ældre (født tidligere)",
"Искомый гонщик старше (родился раньше)"
],
"Szukany zawodnik jest młodszy (urodził się później)":[
"The sought rider is younger (born later)",
"Der gesuchte Fahrer ist jünger (später geboren)",
"Den sökta föraren är yngre (född senare)",
"Den søgte kører er yngre (født senere)",
"Искомый гонщик моложе (родился позже)"
],
"Dokładnie ten sam rocznik!":[
"Exactly the same birth year!",
"Genau derselbe Jahrgang!",
"Exakt samma årskull!",
"Præcis samme årgang!",
"Точно тот же год рождения!"
],
"Nagminne opuszczanie okna gry (3 ostrzeżenia).":[
"Repeatedly leaving the game window (3 warnings).",
"Wiederholtes Verlassen des Spielfensters (3 Verwarnungen).",
"Upprepat lämnande av spelfönstret (3 varningar).",
"Gentagen forladelse af spilvinduet (3 advarsler).",
"Систематический выход из окна игры (3 предупреждения)."
],
"Opuścił okno gry (KARA)":[
"Left the game window (PENALTY)",
"Spielfenster verlassen (STRAFE)",
"Lämnade spelfönstret (STRAFF)",
"Forlod spilvinduet (STRAF)",
"Покинул окно игры (ШТРАФ)"
],
"Łączenie z graczem...":[
"Connecting to player...",
"Verbinde mit Spieler...",
"Ansluter till spelare...",
"Forbinder til spiller...",
"Подключение к игроку..."
],
"PORAŻKA (PODDANIE)":[
"DEFEAT (SURRENDER)",
"NIEDERLAGE (AUFGABE)",
"FÖRLUST (UPPGIVEN)",
"NEDERLAG (OPGIVET)",
"ПОРАЖЕНИЕ (СДАЧА)"
],
"PORAŻKA":[
"DEFEAT",
"NIEDERLAGE",
"FÖRLUST",
"NEDERLAG",
"ПОРАЖЕНИЕ"
],
"JESTEM GOTÓW":[
"I'M READY",
"ICH BIN BEREIT",
"JAG ÄR REDO",
"JEG ER KLAR",
"Я ГОТОВ"
],
"UTWÓRZ POKÓJ (HOST)":[
"CREATE ROOM (HOST)",
"RAUM ERSTELLEN (HOST)",
"SKAPA RUM (VÄRD)",
"OPRET RUM (VÆRT)",
"СОЗДАТЬ КОМНАТУ (ХОСТ)"
],
"Kod musi mieć 5 liter!":[
"The code must have 5 letters!",
"Der Code muss 5 Buchstaben haben!",
"Koden måste ha 5 bokstäver!",
"Koden skal have 5 bogstaver!",
"Код должен состоять из 5 букв!"
],
"Pokój jest pełny!":[
"The room is full!",
"Der Raum ist voll!",
"Rummet är fullt!",
"Rummet er fuldt!",
"Комната заполнена!"
],
"Wystąpił błąd!":[
"An error occurred!",
"Es ist ein Fehler aufgetreten!",
"Ett fel uppstod!",
"Der opstod en fejl!",
"Произошла ошибка!"
],
"Zły kraj zawodnika":[
"Wrong rider country",
"Falsches Land des Fahrers",
"Fel land för föraren",
"Forkert kørerland",
"Неверная страна гонщика"
],
"Błędna odpowiedź":[
"Wrong answer",
"Falsche Antwort",
"Fel svar",
"Forkert svar",
"Неверный ответ"
],
"ZAGRAJ REWANŻ":[
"PLAY REMATCH",
"REVANCHE SPIELEN",
"SPELA REVANSCH",
"SPIL REVANCHE",
"РЕВАНШ"
],
"Brak rozegranych meczów.":[
"No matches played yet.",
"Noch keine Spiele gespielt.",
"Inga spelade matcher än.",
"Ingen spillede kampe endnu.",
"Матчей ещё не сыграно."
],
"WYSYŁANIE...":[
"SENDING...",
"WIRD GESENDET...",
"SKICKAR...",
"SENDER...",
"ОТПРАВКА..."
],
"Anonimowy Gość":[
"Anonymous Guest",
"Anonymer Gast",
"Anonym gäst",
"Anonym gæst",
"Анонимный гость"
],
"Zgłoszenie wysłane":[
"Report sent",
"Meldung gesendet",
"Rapport skickad",
"Indberetning sendt",
"Сообщение отправлено"
],
"Brak uprawnień":[
"No permission",
"Keine Berechtigung",
"Saknar behörighet",
"Ingen tilladelse",
"Нет прав"
],
"Twoja przeglądarka nie obsługuje tej funkcji udostępniania obrazów.":[
"Your browser does not support sharing images.",
"Dein Browser unterstützt das Teilen von Bildern nicht.",
"Din webbläsare stöder inte delning av bilder.",
"Din browser understøtter ikke deling af billeder.",
"Ваш браузер не поддерживает отправку изображений."
],
"Wyjście zamknie aktualny mecz lokalny.\nCzy na pewno chcesz wyjść?":[
"Leaving will close the current local match.\nAre you sure you want to leave?",
"Wenn du gehst, wird das aktuelle lokale Spiel beendet.\nMöchtest du wirklich gehen?",
"Om du lämnar avslutas den pågående lokala matchen.\nÄr du säker på att du vill lämna?",
"Hvis du forlader, afsluttes den aktuelle lokale kamp.\nEr du sikker på, at du vil forlade?",
"Выход закроет текущий локальный матч.\nВы уверены, что хотите выйти?"
],
"Zakończyć mecz?":[
"End the match?",
"Spiel beenden?",
"Avsluta matchen?",
"Afslut kampen?",
"Завершить матч?"
],
"ZAKOŃCZ":[
"END",
"BEENDEN",
"AVSLUTA",
"AFSLUT",
"ЗАВЕРШИТЬ"
],
"Zimowe Świąteczne Tło ❄️":[
"Winter Holiday Background ❄️",
"Winterlicher Weihnachtshintergrund ❄️",
"Vintrig julbakgrund ❄️",
"Vinterlig julebaggrund ❄️",
"Зимний праздничный фон ❄️"
],
"Magiczny lodowy blask z zimowymi gwiazdami w rankingu (Event Świąt)!":[
"Magical icy glow with winter stars on the leaderboard (Holiday Event)!",
"Magischer Eisglanz mit Wintersternen in der Rangliste (Weihnachts-Event)!",
"Magisk isglans med vinterstjärnor i topplistan (julevent)!",
"Magisk isglans med vinterstjerner på ranglisten (juleevent)!",
"Волшебное ледяное сияние с зимними звёздами в рейтинге (праздничный ивент)!"
],
"Świąteczny Kask 🎄":[
"Holiday Helmet 🎄",
"Weihnachtshelm 🎄",
"Julhjälm 🎄",
"Julehjelm 🎄",
"Праздничный шлем 🎄"
],
"Lodowy kask z eventu świątecznego (Event Świąt)!":[
"Icy helmet from the holiday event (Holiday Event)!",
"Eishelm aus dem Weihnachts-Event!",
"Isig hjälm från julevent!",
"Ishjelm fra juleevent!",
"Ледяной шлем из праздничного ивента!"
],
"Halloweenowa Dynia 🎃":[
"Halloween Pumpkin 🎃",
"Halloween-Kürbis 🎃",
"Halloween-pumpa 🎃",
"Halloween-græskar 🎃",
"Хэллоуинская тыква 🎃"
],
"Dynia-lampion, pajęczyna z pająkiem i nietoperz (Event Halloween)!":[
"Jack-o'-lantern, cobweb with a spider and a bat (Halloween Event)!",
"Kürbislaterne, Spinnennetz mit Spinne und Fledermaus (Halloween-Event)!",
"Pumpalykta, spindelnät med spindel och fladdermus (Halloween-event)!",
"Græskarlygte, spindelvæv med edderkop og flagermus (Halloween-event)!",
"Тыква-фонарь, паутина с пауком и летучая мышь (ивент Хэллоуин)!"
],
"Świąteczny Wieniec 🎄":[
"Christmas Wreath 🎄",
"Weihnachtskranz 🎄",
"Julkrans 🎄",
"Julekrans 🎄",
"Рождественский венок 🎄"
],
"Wieniec jak na drzwiach: gałązki, bombki, jagody i kokarda (Event Świąt)!":[
"A door-style wreath: twigs, baubles, berries and a bow (Holiday Event)!",
"Ein Türkranz mit Zweigen, Kugeln, Beeren und Schleife (Weihnachts-Event)!",
"En dörrkrans med kvistar, kulor, bär och rosett (julevent)!",
"En dørkrans med grene, julekugler, bær og sløjfe (juleevent)!",
"Венок как на двери: веточки, шары, ягоды и бант (праздничный ивент)!"
],
"Świąteczny Pakiet Clash 🎁":[
"Holiday Clash Pack 🎁",
"Weihnachts-Clash-Paket 🎁",
"Jul-Clash-paket 🎁",
"Jule-Clash-pakke 🎁",
"Праздничный пакет Clash 🎁"
],
"Świąteczny zestaw emotek: 🎅 🎄 ⛄ 🎁 ❄️ 🦌 (Event Świąt)!":[
"Holiday emote set: 🎅 🎄 ⛄ 🎁 ❄️ 🦌 (Holiday Event)!",
"Weihnachtliches Emote-Set: 🎅 🎄 ⛄ 🎁 ❄️ 🦌 (Weihnachts-Event)!",
"Jul-emotes: 🎅 🎄 ⛄ 🎁 ❄️ 🦌 (julevent)!",
"Juleemotes: 🎅 🎄 ⛄ 🎁 ❄️ 🦌 (juleevent)!",
"Праздничный набор эмодзи: 🎅 🎄 ⛄ 🎁 ❄️ 🦌 (праздничный ивент)!"
],
"Świąteczna Wygrana 🎅":[
"Holiday Victory 🎅",
"Weihnachtlicher Sieg 🎅",
"Julseger 🎅",
"Julesejr 🎅",
"Праздничная победа 🎅"
],
"Złote gwiazdy, wirujący śnieg i dzwoneczki świąteczne (Event Świąt)!":[
"Golden stars, swirling snow and Christmas bells (Holiday Event)!",
"Goldene Sterne, wirbelnder Schnee und Weihnachtsglöckchen (Weihnachts-Event)!",
"Gyllene stjärnor, virvlande snö och julklockor (julevent)!",
"Gyldne stjerner, hvirvlende sne og julklokker (juleevent)!",
"Золотые звёзды, кружащийся снег и рождественские колокольчики (праздничный ивент)!"
],
"Polska":[
"Poland",
"Polen",
"Polen",
"Polen",
"Польша"
],
"Australia":[
"Australia",
"Australien",
"Australien",
"Australien",
"Австралия"
],
"Wielka Brytania":[
"Great Britain",
"Großbritannien",
"Storbritannien",
"Storbritannien",
"Великобритания"
],
"Rosja":[
"Russia",
"Russland",
"Ryssland",
"Rusland",
"Россия"
],
"Ukraina":[
"Ukraine",
"Ukraine",
"Ukraina",
"Ukraine",
"Украина"
],
"Norwegia":[
"Norway",
"Norwegen",
"Norge",
"Norge",
"Норвегия"
],
"Szwecja":[
"Sweden",
"Schweden",
"Sverige",
"Sverige",
"Швеция"
],
"Dania":[
"Denmark",
"Dänemark",
"Danmark",
"Danmark",
"Дания"
],
"Słowacja":[
"Slovakia",
"Slowakei",
"Slovakien",
"Slovakiet",
"Словакия"
],
"Słowenia":[
"Slovenia",
"Slowenien",
"Slovenien",
"Slovenien",
"Словения"
],
"Czechy":[
"Czechia",
"Tschechien",
"Tjeckien",
"Tjekkiet",
"Чехия"
],
"Niemcy":[
"Germany",
"Deutschland",
"Tyskland",
"Tyskland",
"Германия"
],
"Łotwa":[
"Latvia",
"Lettland",
"Lettland",
"Letland",
"Латвия"
],
"Francja":[
"France",
"Frankreich",
"Frankrike",
"Frankrig",
"Франция"
],
"Finlandia":[
"Finland",
"Finnland",
"Finland",
"Finland",
"Финляндия"
],
"Włochy":[
"Italy",
"Italien",
"Italien",
"Italien",
"Италия"
],
"Hiszpania":[
"Spain",
"Spanien",
"Spanien",
"Spanien",
"Испания"
],
"Europa":[
"Europe",
"Europa",
"Europa",
"Europa",
"Европа"
],
"Oceania":[
"Oceania",
"Ozeanien",
"Oceanien",
"Oceanien",
"Океания"
],
"Ameryka Północna":[
"North America",
"Nordamerika",
"Nordamerika",
"Nordamerika",
"Северная Америка"
],
"Aktywny":[
"Active",
"Aktiv",
"Aktiv",
"Aktiv",
"Активен"
],
"Koniec kariery":[
"Career ended",
"Karriere beendet",
"Karriären slut",
"Karriere slut",
"Карьера окончена"
],
"Brak Klubu":[
"No club",
"Kein Verein",
"Ingen klubb",
"Ingen klub",
"Нет клуба"
],
"Zawieszenie":[
"Suspension",
"Sperre",
"Avstängning",
"Suspension",
"Дисквалификация"
],
"Kontuzja":[
"Injury",
"Verletzung",
"Skada",
"Skade",
"Травма"
],
"Aresztowanie":[
"Arrest",
"Verhaftung",
"Gripande",
"Anholdelse",
"Арест"
],
"BRĄZ 1":[
"BRONZE 1",
"BRONZE 1",
"BRONS 1",
"BRONZE 1",
"БРОНЗА 1"
],
"BRĄZ 2":[
"BRONZE 2",
"BRONZE 2",
"BRONS 2",
"BRONZE 2",
"БРОНЗА 2"
],
"BRĄZ 3":[
"BRONZE 3",
"BRONZE 3",
"BRONS 3",
"BRONZE 3",
"БРОНЗА 3"
],
"BRĄZ 4":[
"BRONZE 4",
"BRONZE 4",
"BRONS 4",
"BRONZE 4",
"БРОНЗА 4"
],
"BRĄZ 5":[
"BRONZE 5",
"BRONZE 5",
"BRONS 5",
"BRONZE 5",
"БРОНЗА 5"
],
"BRĄZ":[
"BRONZE",
"BRONZE",
"BRONS",
"BRONZE",
"БРОНЗА"
],
"SREBRO 1":[
"SILVER 1",
"SILBER 1",
"SILVER 1",
"SØLV 1",
"СЕРЕБРО 1"
],
"SREBRO 2":[
"SILVER 2",
"SILBER 2",
"SILVER 2",
"SØLV 2",
"СЕРЕБРО 2"
],
"SREBRO 3":[
"SILVER 3",
"SILBER 3",
"SILVER 3",
"SØLV 3",
"СЕРЕБРО 3"
],
"SREBRO 4":[
"SILVER 4",
"SILBER 4",
"SILVER 4",
"SØLV 4",
"СЕРЕБРО 4"
],
"SREBRO 5":[
"SILVER 5",
"SILBER 5",
"SILVER 5",
"SØLV 5",
"СЕРЕБРО 5"
],
"SREBRO":[
"SILVER",
"SILBER",
"SILVER",
"SØLV",
"СЕРЕБРО"
],
"ZŁOTO 1":[
"GOLD 1",
"GOLD 1",
"GULD 1",
"GULD 1",
"ЗОЛОТО 1"
],
"ZŁOTO 2":[
"GOLD 2",
"GOLD 2",
"GULD 2",
"GULD 2",
"ЗОЛОТО 2"
],
"ZŁOTO 3":[
"GOLD 3",
"GOLD 3",
"GULD 3",
"GULD 3",
"ЗОЛОТО 3"
],
"ZŁOTO 4":[
"GOLD 4",
"GOLD 4",
"GULD 4",
"GULD 4",
"ЗОЛОТО 4"
],
"ZŁOTO 5":[
"GOLD 5",
"GOLD 5",
"GULD 5",
"GULD 5",
"ЗОЛОТО 5"
],
"ZŁOTO":[
"GOLD",
"GOLD",
"GULD",
"GULD",
"ЗОЛОТО"
],
"SZMARAGD 1":[
"EMERALD 1",
"SMARAGD 1",
"SMARAGD 1",
"SMARAGD 1",
"ИЗУМРУД 1"
],
"SZMARAGD 2":[
"EMERALD 2",
"SMARAGD 2",
"SMARAGD 2",
"SMARAGD 2",
"ИЗУМРУД 2"
],
"SZMARAGD 3":[
"EMERALD 3",
"SMARAGD 3",
"SMARAGD 3",
"SMARAGD 3",
"ИЗУМРУД 3"
],
"SZMARAGD 4":[
"EMERALD 4",
"SMARAGD 4",
"SMARAGD 4",
"SMARAGD 4",
"ИЗУМРУД 4"
],
"SZMARAGD 5":[
"EMERALD 5",
"SMARAGD 5",
"SMARAGD 5",
"SMARAGD 5",
"ИЗУМРУД 5"
],
"SZMARAGD":[
"EMERALD",
"SMARAGD",
"SMARAGD",
"SMARAGD",
"ИЗУМРУД"
],
"DIAMENT 1":[
"DIAMOND 1",
"DIAMANT 1",
"DIAMANT 1",
"DIAMANT 1",
"АЛМАЗ 1"
],
"DIAMENT 2":[
"DIAMOND 2",
"DIAMANT 2",
"DIAMANT 2",
"DIAMANT 2",
"АЛМАЗ 2"
],
"DIAMENT 3":[
"DIAMOND 3",
"DIAMANT 3",
"DIAMANT 3",
"DIAMANT 3",
"АЛМАЗ 3"
],
"DIAMENT":[
"DIAMOND",
"DIAMANT",
"DIAMANT",
"DIAMANT",
"АЛМАЗ"
],
"Punkty w sezonie (PGE Ekstraliga)":[
"Season points (PGE Ekstraliga)",
"Saisonpunkte (PGE Ekstraliga)",
"Säsongspoäng (PGE Ekstraliga)",
"Sæsonpoint (PGE Ekstraliga)",
"Очки в сезоне (PGE Ekstraliga)"
],
"Punkty w sezonie SGP":[
"SGP season points",
"SGP-Saisonpunkte",
"SGP-säsongspoäng",
"SGP-sæsonpoint",
"Очки в сезоне SGP"
],
"Punkty w SGP":[
"SGP points",
"SGP-Punkte",
"SGP-poäng",
"SGP-point",
"Очки в SGP"
],
"Punkty w sezonie":[
"Season points",
"Saisonpunkte",
"Säsongspoäng",
"Sæsonpoint",
"Очки в сезоне"
],
"1-5: Punkty w lidze • 6-10: Średnia liga • 11-14: Punkty w GP • 15-16: Średnia kibiców • 17-18: Procent zapełnienia.":[
"1-5: League points • 6-10: League average • 11-14: GP points • 15-16: Average fans • 17-18: Occupancy percentage.",
"1-5: Punkte in der Liga • 6-10: Liga-Durchschnitt • 11-14: GP-Punkte • 15-16: Zuschauerdurchschnitt • 17-18: Auslastung in Prozent.",
"1-5: Poäng i ligan • 6-10: Ligasnitt • 11-14: GP-poäng • 15-16: Publiksnitt • 17-18: Fyllnadsgrad i procent.",
"1-5: Point i ligaen • 6-10: Ligagennemsnit • 11-14: GP-point • 15-16: Tilskuergennemsnit • 17-18: Fyldningsgrad i procent.",
"1-5: Очки в лиге • 6-10: Среднее по лиге • 11-14: Очки в GP • 15-16: Средняя посещаемость • 17-18: Процент заполнения."
],
"Porównuj statystyki i buduj jak najwyższy wynik w formacie 18 rund!":[
"Compare stats and build the highest score possible in an 18-round format!",
"Vergleiche Statistiken und erreiche im 18-Runden-Format das beste Ergebnis!",
"Jämför statistik och bygg det högsta resultatet i formatet 18 ronder!",
"Sammenlign statistik og opbyg den højest mulige score i et format med 18 runder!",
"Сравнивайте статистику и набирайте максимальный результат в формате из 18 раундов!"
],
"Format od 23.11 / Mix: 18 rund":[
"Format from 23.11 / Mix: 18 rounds",
"Format ab 23.11 / Mix: 18 Runden",
"Format från 23.11 / Mix: 18 ronder",
"Format fra 23.11 / Mix: 18 runder",
"Формат с 23.11 / Mix: 18 раундов"
],
"TRENING MIX (18 RUND) ►":[
"MIX TRAINING (18 ROUNDS) ►",
"MIX-TRAINING (18 RUNDEN) ►",
"MIX-TRÄNING (18 RONDER) ►",
"MIX-TRÆNING (18 RUNDER) ►",
"ТРЕНИРОВКА MIX (18 РАУНДОВ) ►"
]
};

(function () {
    const IDX = { en: 0, de: 1, sv: 2, da: 3, ru: 4 };
    const ATTRS = ['placeholder', 'title', 'data-tip', 'aria-label'];
    const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
    const exact = new Map(), lower = new Map();
    Object.keys(PHRASES).forEach(k => { const n = norm(k); exact.set(n, PHRASES[k]); lower.set(n.toLowerCase(), PHRASES[k]); });
    const RULES = [
        { re: /^KALIBRACJA \((\d+)\/(\d+)\)$/, w: { en: 'CALIBRATION', de: 'KALIBRIERUNG', sv: 'KALIBRERING', da: 'KALIBRERING', ru: 'КАЛИБРОВКА' }, f: (w, m) => w + ' (' + m[1] + '/' + m[2] + ')' },
        { re: /^RUNDA (\d+) \/ (\d+)$/, w: { en: 'ROUND', de: 'RUNDE', sv: 'RONDE', da: 'RUNDE', ru: 'РАУНД' }, f: (w, m) => w + ' ' + m[1] + ' / ' + m[2] },
        { re: /^UP NEXT • KATEGORIA (\d+) \/ (\d+)$/, w: { en: 'UP NEXT • CATEGORY', de: 'ALS NÄCHSTES • KATEGORIE', sv: 'NÄSTA • KATEGORI', da: 'NÆSTE • KATEGORI', ru: 'ДАЛЕЕ • КАТЕГОРИЯ' }, f: (w, m) => w + ' ' + m[1] + ' / ' + m[2] }
    ];
    const cache = new Map();

    function lang() { try { return currentLang; } catch (e) { return 'pl'; } }

    function lookupOne(n, i) {
        let e = exact.get(n);
        if (e) return e[i];
        e = lower.get(n.toLowerCase());
        if (e) {
            const isUpper = n === n.toUpperCase() && n !== n.toLowerCase();
            return isUpper ? e[i].toUpperCase() : e[i];
        }
        return null;
    }

    function lookup(text, lc) {
        const i = IDX[lc];
        if (i === undefined) return null;
        const n = norm(text);
        if (!n) return null;
        const ck = lc + '|' + n;
        if (cache.has(ck)) return cache.get(ck);
        let res = lookupOne(n, i);
        if (res === null && n.indexOf('/') > 0) {            // np. "Rosja/Polska"
            const parts = n.split('/').map(p => p.trim());
            const tr = parts.map(p => lookupOne(p, i));
            if (tr.every(x => x !== null)) res = tr.join('/');
        }
        if (res === null) {
            for (const r of RULES) {
                const m = n.match(r.re);
                if (m && r.w[lc]) { res = r.f(r.w[lc], m); break; }
            }
        }
        cache.set(ck, res);
        return res;
    }

    function rebuild(src, tr) {
        let lead = (src.match(/^\s*/) || [''])[0];
        let trail = (src.match(/\s*$/) || [''])[0];
        if (/^[,.;:!?)\]]/.test(tr)) lead = '';
        if (/[(\[]$/.test(tr)) trail = '';
        return lead + tr + trail;
    }

    function processText(node) {
        const lc = lang();
        const cur = node.nodeValue;
        if (node.__sgOut !== undefined && cur === node.__sgOut) {     // tekst ustawiony wcześniej przez tłumacza
            const src = node.__sgSrc;
            const tr = lc === 'pl' ? null : lookup(src, lc);
            const out = tr === null ? src : rebuild(src, tr);
            if (out !== cur) node.nodeValue = out;
            if (tr === null) { node.__sgOut = undefined; node.__sgSrc = undefined; } else node.__sgOut = out;
            return;
        }
        if (lc === 'pl') return;
        const tr = lookup(cur, lc);
        if (tr === null) return;
        const out = rebuild(cur, tr);
        node.__sgSrc = cur;
        node.__sgOut = out;
        if (out !== cur) node.nodeValue = out;
    }

    function processAttr(el, name) {
        const lc = lang();
        const cur = el.getAttribute(name);
        if (cur === null) return;
        const store = el.__sgAttr || (el.__sgAttr = {});
        const st = store[name];
        if (st && cur === st.out) {
            const tr = lc === 'pl' ? null : lookup(st.src, lc);
            const out = tr === null ? st.src : tr;
            if (out !== cur) el.setAttribute(name, out);
            if (tr === null) delete store[name]; else st.out = out;
            return;
        }
        if (lc === 'pl') return;
        const tr = lookup(cur, lc);
        if (tr === null) return;
        store[name] = { src: cur, out: tr };
        el.setAttribute(name, tr);
    }

    const SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1 };
    function walk(root) {
        if (!root) return;
        if (root.nodeType === 3) { if (!(root.parentNode && SKIP[root.parentNode.nodeName])) processText(root); return; }
        if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
        const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: (n) => (n.parentNode && SKIP[n.parentNode.nodeName]) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
        });
        const nodes = [];
        while (tw.nextNode()) nodes.push(tw.currentNode);
        nodes.forEach(processText);
        const sel = ATTRS.map(a => '[' + a + ']').join(',');
        const els = Array.from(root.querySelectorAll(sel));
        if (root.matches && root.matches(sel)) els.push(root);
        els.forEach(el => ATTRS.forEach(a => { if (el.hasAttribute(a)) processAttr(el, a); }));
    }

    window.translateDomPhrases = function () { walk(document.body); };
    window.trPhrase = function (text) {             // dla tekstów składanych w kodzie (np. nazwy krajów)
        const lc = lang();
        if (lc === 'pl') return text;
        const tr = lookup(text, lc);
        return tr === null ? text : tr;
    };

    function start() {
        walk(document.body);
        new MutationObserver((muts) => {
            for (const m of muts) {
                if (m.type === 'childList') m.addedNodes.forEach(walk);
                else if (m.type === 'characterData') { if (m.target.parentNode && !SKIP[m.target.parentNode.nodeName]) processText(m.target); }
                else if (m.type === 'attributes') processAttr(m.target, m.attributeName);
            }
        }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
