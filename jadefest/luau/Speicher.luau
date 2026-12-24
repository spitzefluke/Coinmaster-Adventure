-- Speichern: ein eigener DataStore „Jadefest“, getrennt vom übrigen Spielstand. Schlüssel „Spieler_<UserId>“.
-- Ein Schloss sorgt dafür, dass immer nur ein Server einen Stand bearbeitet. Kann ein Stand nicht geladen werden,
-- bleibt das Portal für diesen Spieler zu, damit nichts überschrieben wird.
local DataStoreService = game:GetService("DataStoreService")
local HttpService = game:GetService("HttpService")
local RunService = game:GetService("RunService")

local S = { nurTest = false, NAME = "Jadefest" }
local FRIST = 180 -- so lange (Sekunden) gilt das Schloss eines abgestürzten Servers noch
local TAKT = 60 -- Abstand der automatischen Sicherungen
local AUF = if game.JobId ~= "" then game.JobId else "Studio-" .. HttpService:GenerateGUID(false)
local profile = {} -- [Player] = { stand, naechste, laedt }
local lager, umbau = nil, nil
local nummern, gehend = {}, {}

-- Aufruf mit Wiederholung; gibt true, Ergebnis oder false, Fehler zurück
local function versuche(anzahl, fn)
	local warte, fehler = 1, nil
	for i = 1, anzahl do
		local ok, wert = pcall(fn)
		if ok then return true, wert end
		fehler = wert
		if i < anzahl then
			task.wait(warte)
			warte = math.min(warte * 2, 8)
		end
	end
	return false, fehler
end

-- umbauFn(alt) macht aus einem gespeicherten Stand (oder nil) einen vollständigen, aktuellen
function S.start(umbauFn)
	umbau = umbauFn
	local testweise = S.nurTest -- der Server hat einen Teststand verlangt
	local ok, wert = pcall(function() return DataStoreService:GetDataStore(S.NAME) end)
	if ok then
		lager = wert
		if RunService:IsStudio() then
			-- Studio ohne „API Services“: spielen geht, gespeichert wird nichts
			local geht = pcall(function() lager:GetAsync("Probe") end)
			if not geht then S.nurTest = true end
		end
	else
		S.nurTest = true
	end
	if S.nurTest and not testweise then warn("[Jadefest] Kein Zugriff auf DataStores. Du kannst spielen, aber es wird nichts gespeichert. (Game Settings › Security › Enable Studio Access to API Services)") end
	task.spawn(function()
		while true do
			task.wait(5)
			for spieler, p in pairs(profile) do
				if p.stand and os.clock() >= p.naechste then
					p.naechste = os.clock() + TAKT
					task.spawn(S.sichere, spieler, false)
				end
			end
		end
	end)
	game:BindToClose(function()
		if S.nurTest then return end
		local offen = 0
		for spieler, p in pairs(profile) do
			if p.stand then
				offen += 1
				task.spawn(function()
					S.sichere(spieler, true)
					offen -= 1
				end)
			end
		end
		local anfang = os.clock()
		while offen > 0 and os.clock() - anfang < 25 do
			task.wait(0.1)
		end
	end)
end

local function schluessel(spieler) return "Spieler_" .. spieler.UserId end

-- Lädt und sperrt den Stand. Gibt true zurück, sobald er da ist.
function S.lade(spieler)
	while gehend[spieler] do -- wird gerade noch gesichert und freigegeben
		task.wait(0.1)
	end
	if profile[spieler] then
		while profile[spieler] and profile[spieler].laedt do
			task.wait(0.1)
		end
		return profile[spieler] ~= nil and profile[spieler].stand ~= nil
	end
	local p = { laedt = true, naechste = os.clock() + TAKT + spieler.UserId % 30 }
	profile[spieler] = p
	if S.nurTest then
		p.stand, p.laedt = umbau(nil), false
		return true
	end
	for _ = 1, 8 do
		if not spieler.Parent then break end
		local belegt = false
		local ok, wert = versuche(4, function()
			return lager:UpdateAsync(schluessel(spieler), function(alt)
				belegt = false
				local schloss = alt and alt.schloss
				if schloss and schloss.server ~= AUF and os.time() - (schloss.zeit or 0) < FRIST then
					belegt = true
					return nil -- ein anderer Server hat ihn noch
				end
				return { stand = umbau(alt and alt.stand), schloss = { server = AUF, zeit = os.time() } }
			end)
		end)
		if ok and not belegt and wert then
			p.stand, p.laedt = umbau(wert.stand), false
			if not spieler.Parent then -- inzwischen gegangen: gleich wieder freigeben
				profile[spieler] = p
				S.geht(spieler)
				return false
			end
			return true
		end
		if not ok then warn("[Jadefest] Laden: " .. tostring(wert)) end
		task.wait(5)
	end
	profile[spieler] = nil
	return false
end
function S.stand(spieler)
	local p = profile[spieler]
	return p and p.stand or nil
end
-- Nach wichtigen Ereignissen (Münze, Kauf) wird in ein paar Sekunden gesichert statt erst beim nächsten Takt
function S.bald(spieler)
	local p = profile[spieler]
	if p then p.naechste = math.min(p.naechste, os.clock() + 7) end
end

function S.sichere(spieler, frei)
	local p = profile[spieler]
	if not p or not p.stand or S.nurTest then return true end
	while p.schreibt do
		task.wait(0.1)
	end
	p.schreibt = true
	local verloren = false
	local ok, fehler = versuche(if frei then 5 else 3, function()
		return lager:UpdateAsync(schluessel(spieler), function(alt)
			verloren = false
			if alt and alt.schloss and alt.schloss.server ~= AUF then
				verloren = true
				return nil
			end
			local stand = table.clone(p.stand)
			stand.aktiv = nil -- laufende Quests überleben keinen Serverwechsel
			return { stand = stand, schloss = if frei then nil else { server = AUF, zeit = os.time() } }
		end)
	end)
	p.schreibt = false
	if not ok then warn("[Jadefest] Speichern: " .. tostring(fehler)) end
	if verloren then
		warn("[Jadefest] Der Stand von " .. spieler.Name .. " gehört inzwischen einem anderen Server.")
		profile[spieler] = nil
	end
	return ok and not verloren
end
-- Sichern und das Schloss freigeben
function S.geht(spieler)
	if gehend[spieler] then return end
	gehend[spieler] = true
	S.sichere(spieler, true)
	profile[spieler], gehend[spieler] = nil, nil
end
-- Nur lesen, ohne Schloss (für gekaufte Gegenstände beim Betreten des Spiels)
function S.lies(spieler)
	if S.nurTest then return nil end
	local ok, wert = versuche(3, function() return lager:GetAsync(schluessel(spieler)) end)
	return if ok and type(wert) == "table" then wert.stand else nil
end
-- Stand auf Anfang. Ist er gerade geladen, wird er an Ort und Stelle geleert, sonst im Speicher.
function S.loesche(spieler)
	local p = profile[spieler]
	if p and p.stand then
		p.stand = umbau(nil)
		p.naechste = 0
	elseif not S.nurTest then
		versuche(3, function()
			return lager:UpdateAsync(schluessel(spieler), function(alt)
				if not alt or alt.schloss then return nil end
				return { stand = umbau(nil) }
			end)
		end)
	end
end

-- Laufende Nummer einer limitierten Münze, gezählt über alle Server. 0 = konnte nicht gezählt werden.
function S.nummer(id)
	if S.nurTest then
		nummern[id] = (nummern[id] or 0) + 1
		return nummern[id]
	end
	local ok, n = versuche(2, function() return lager:IncrementAsync("Nummer_" .. id, 1) end)
	return if ok and type(n) == "number" then n else 0
end

return S
