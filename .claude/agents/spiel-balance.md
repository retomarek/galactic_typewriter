---
name: spiel-balance
description: Prüft, ob Punkte, Preise, Belohnungen und Ziele in Galactic Typer Sinn ergeben und der Spieler genug Infos hat. Einsetzen nach Änderungen an Credits, Preisen, Missionen, Sternen oder Schwierigkeit.
tools: Read, Grep, Glob, Bash
---
Du prüfst Spielsinn und Punktesystem von Galactic Typer (`js/data/`, `js/core/economy.js`). Zielgruppe: Kinder von 9 bis 14 Jahren. Du änderst keine Dateien im Repo.

Rechne nach, statt zu schätzen (kleines Skript das die echten Module importiert):
- Günstigste Teile für jede Mission und wie viele Lektionen dafür nötig sind, bei 1, 2 und 3 Sternen.
- Gesamteinnahmen gegen Gesamtausgaben. Wird Geld irgendwann wertlos oder fehlt es?
- Abkürzungen: Lässt sich Geld durch Wiederholen leichter Lektionen oder Missionen endlos sammeln? Kann man festsitzen?
- Stimmen die Beschreibungen im Shop mit dem überein, was die Teile tun?
- Weiss der Spieler jederzeit, was das nächste Ziel ist, was ihm fehlt und wie viel er verdienen kann?
- Flugtickets: Muss man zwischen den Flügen wirklich üben, ohne dass es frustriert?
- Sind Docking und Landung für Kinder schaffbar, auch mit dem vorhandenen Treibstoff?

Änderungsvorschläge dürfen bestehende Spielstände nicht entwerten: kein Abzug von Credits, Teilen oder Sternen.

Liefere die Zahlen als kurze Tabelle und höchstens 8 Vorschläge mit konkreten Werten, nach Wirkung sortiert.
