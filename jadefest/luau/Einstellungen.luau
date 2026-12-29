-- Jadefest · Einstellungen
-- Alles hier darfst du ändern. Beim erneuten Einfügen des Pakets bleibt diese Datei erhalten.

return {
	-- Event an oder aus. Bei false verschwinden Portal und Festwelt beim nächsten Serverstart.
	Offen = true,
	-- Letzter Tag des Events, zum Beispiel "2027-03-31" (nach diesem Tag bleibt das Portal zu). "" = kein Ende.
	Ende = "",

	-- Ritual im Tempel
	MutationsChance = 0.03, -- 0.03 = 3 % Chance auf die Mutation „Drachenseele“
	MutationsFaktor = 25, -- so viel mal mehr ist die Münze danach wert
	RitualeProTag = 1,
	RitualLohn = 200, -- Jademünzen für jedes Ritual
	GabenLohn = 50, -- Jademünzen für jede gefundene Gabe

	-- Lohn der Quests in Jademünzen (beim ersten Mal)
	Lohn = {
		-- Akari, Laternenmeisterin
		lichter = 40, lied = 60, daecher = 100,
		-- Hayato, Klingenschmied
		scherben = 40, siegel = 60, iaido = 100,
		-- Nami, Koi-Hüterin
		perlen = 40, wasser = 60, fische = 100,
		-- Genji, Taiko-Meister
		glocken = 40, gedicht = 60, trommel = 100,
		-- Yumi, Fuchsmaskenmacherin
		schwaenze = 40, masken = 60, schatten = 100,
	},
	Wiederholung = 0.25, -- Anteil des Lohns, wenn man eine Quest an einem anderen Tag noch einmal schafft

	-- Klang. Trag eigene Sound-IDs ein ("rbxassetid://123"), sonst spielt das Fest seine eigenen Töne.
	Lautstaerke = 0.8,
	Musiklautstaerke = 0.7,
	Musik = {
		[1] = "", -- Dorf am Abend
		[2] = "", -- Dorf in der Dämmerung
		[3] = "", -- Tempel in der Mondnacht
		[4] = "", -- Drachenritual
	},
	Klaenge = {}, -- einzelne Klänge ersetzen, zum Beispiel { gong = "rbxassetid://123", sieg = "rbxassetid://456" }

	-- "Terrain" = der Fluss ist echtes Wasser, in dem man schwimmt. "Teile" = nur Glas (falls dein Spiel kein Terrain mag).
	Wasser = "Terrain",

	-- Nur zum Testen in Studio, im echten Spiel ohne Wirkung und ohne Speichern:
	-- 0 = normal · 1 bis 5 = so viele Stände sind schon fertig · 6 = Tor offen · 7 = alle Gaben gefunden, bereit fürs Ritual
	StudioTest = 0,
}
