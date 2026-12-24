-- Übernimmt die Werte aus „Einstellungen“ und die Waren von der Webseite in die Spieldaten.
-- Läuft auf dem Server und bei jedem Spieler gleich. Fehlt ein Wert oder ist er unbrauchbar, gilt der eingebaute.
local Paket = game:GetService("ReplicatedStorage"):WaitForChild("Jadefest")

local function zahl(x, sonst, von, bis)
	if type(x) ~= "number" or x ~= x then return sonst end
	return math.clamp(x, von, bis)
end

return function(Daten)
	local E, W = require(Paket:WaitForChild("Einstellungen")), require(Paket:WaitForChild("Waren"))
	local e = Daten.EVENT
	e.mutationChance = zahl(E.MutationsChance, e.mutationChance, 0, 1)
	e.mutationFaktor = zahl(E.MutationsFaktor, e.mutationFaktor, 1, 1e6)
	e.ritualProTag = math.floor(zahl(E.RitualeProTag, e.ritualProTag, 1, 1000))
	e.ritualLohn = math.floor(zahl(E.RitualLohn, e.ritualLohn, 0, 1e6))
	e.itemLohn = math.floor(zahl(E.GabenLohn, e.itemLohn, 0, 1e6))
	e.tagesfaktor = zahl(E.Wiederholung, e.tagesfaktor, 0, 100)
	local lohn = if type(E.Lohn) == "table" then E.Lohn else {}
	for _, g in ipairs(Daten.GEBER) do
		for _, q in ipairs(g.quests) do
			q.lohn = math.floor(zahl(lohn[q.id], q.lohn, 0, 1e6))
		end
	end
	if type(W) == "table" and #W > 0 then
		Daten.WAREN = W
	end
	for i, w in ipairs(Daten.WAREN) do
		w.id = w.id or "ware" .. i
		w.preis = math.floor(zahl(w.preis, 100, 1, 1e9))
		w.offen = w.offen == true
	end
	return Daten
end
