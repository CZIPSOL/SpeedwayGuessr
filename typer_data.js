// ==============================================================
// TYPER: dane startowe (składy, listy zawodników, turnieje)
// Wpisujesz tu raz, a w panelu admina (USTAWIENIA → "Import danych z pliku") jednym kliknięciem
// wgrywasz do bazy. Potem możesz dalej poprawiać wszystko ręcznie w panelu.
// Zawodnicy numer 17 i 18 (juniorzy/rezerwowi) nie trafiają na listy typowania - wpisujemy tylko tych,
// którzy realnie walczą o podium (np. w SGP 15 stałych zawodników + dzika karta).
// ==============================================================
window.TYPER_DATA = {

    // 1) SKŁADY DRUŻYN LIGOWYCH (zawodnicy, z których gracz wybiera lidera meczu)
    //    Klucz = dokładna nazwa drużyny (tak jak w panelu), wartość = lista nazwisk.
    rosters: {
        "PRES GRUPA DEWELOPERSKA Toruń": [],
        "BETARD SPARTA WROCŁAW": [],
        "ORLEN OIL MOTOR LUBLIN": [],
        "FOGO UNIA LESZNO": [],
        "BAYERSYSTEM GKM GRUDZIĄDZ": [],
        "STELMET FALUBAZ ZIELONA GÓRA": [],
        "GEZET STAL GORZÓW": [],
        "ABRAMCZYK POLONIA BYDGOSZCZ": [],

        "KRONO-PLAST WŁÓKNIARZ CZĘSTOCHOWA": [],
        "HUNTERS PSŻ POZNAŃ": [],
        "INNPRO ROW RYBNIK": [],
        "H.SZKRZYDLEWSKA ORZEŁ ŁÓDŹ": [],
        "DAKAR DEVELOPMENT STAL RZESZÓW": [],
        "CELLFAST WILKI KROSNO": [],
        "MOOFIN MAGNUS OSTRÓW WIELKOPOLSKI": [],
        "WYBRZEŻE GDAŃSK": [],

        "POLONIA PIŁA": [],
        "TRANS MF LANDSHUT DEVILS": [],
        "START GNIEZNO": [],
        "OK KOLEJARZ OPOLE": [],
        "LVBET LOKOMOTIV DAUGAVPILS": [],
        "SPEEDWAY KRAKÓW": [],
        "ŚLĄSK ŚWIĘTOCHŁOWICE": [],
        "JANUSZ KOŁODZIEJ ACADEMY": []
        // przykład:  "BETARD SPARTA WROCŁAW": ["Janowski", "Woźniak", "Lambert", "Hampel"],
    },

    // 2) SERIE Z RUNDAMI I PODIUM SEZONU (lista zawodników biorących udział w całej serii)
    //    Listy możesz uzupełniać po kwalifikacjach (SGP, SGP2, SEC) i ponownie kliknąć import.
    series: {
        sgp:  { name: "SGP 2027",  riders: [] },
        sec:  { name: "SEC 2027",  riders: [] },
        sgp2: { name: "SGP2 2027", riders: [] }
        // przykład:  sgp: { name: "SGP 2027", riders: ["Zmarzlik", "Dudek", "Lindgren", ...] },
    },

    // 3) TURNIEJE JEDNORAZOWE (typujemy zwycięzcę, 5 pkt)
    //    Lista startowa pojawia się ok. 2 tygodnie przed turniejem - wpisz tu zawodników (bez rezerwowych bez szans).
    //    date = start turnieju (czas lokalny); typowanie zamyka się automatycznie 23:59:59 dnia wcześniej.
    tournaments: [
        // {
        //     name: "Memoriał Alfreda Smoczyka",
        //     date: "2027-06-20T17:00",
        //     riders: ["Zawodnik 1", "Zawodnik 2", "Zawodnik 3"]
        // }
    ]
};
