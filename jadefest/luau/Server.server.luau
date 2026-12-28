-- Jadefest · Server
-- Er allein entscheidet, was ein Spieler bekommt: Quests, Jademünzen, Käufe, Ritual. Der Client fragt nur an.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")
local ServerScriptService = game:GetService("ServerScriptService")
local CollectionService = game:GetService("CollectionService")
local RunService = game:GetService("RunService")

local Paket = ReplicatedStorage:WaitForChild("Jadefest")
local Anbindung = require(script.Parent:WaitForChild("Anbindung"))
Anbindung.start() -- zuerst: Das übrige Spiel soll die limitierten Münzen kennen, bevor Spielstände geladen werden
local Einstellungen = require(Paket:WaitForChild("Einstellungen"))
local Kern = Paket:WaitForChild("Kern")
local Daten = require(Kern:WaitForChild("Daten"))
local Regeln = require(Kern:WaitForChild("Regeln"))
local Speicher = require(script.Parent:WaitForChild("Speicher"))
local Wasser = require(script.Parent:WaitForChild("Wasser"))

local welt = workspace:WaitForChild("JadefestWelt", 60)
local dorf = welt and welt:WaitForChild("Dorf", 30) -- lädt für jeden Gast ganz, die übrigen Gebiete nach Entfernung
local bezug = dorf and dorf:WaitForChild("Ursprung", 30)
if not bezug then
	warn("[Jadefest] Die Festwelt „JadefestWelt“ fehlt im Workspace. Bitte das Paket noch einmal einfügen.")
	return
end
local ursprung = bezug.CFrame
local punkte = require(Paket:WaitForChild("WeltDaten")).punkte
local gaeste = {} -- [Player] = { zurueck, dran, seit, bindung }
local wuerfel = Random.new()

-- ── Ist das Fest offen? ──
local function offen()
	if Einstellungen.Offen == false then return false end
	local ende = Einstellungen.Ende
	return type(ende) ~= "string" or ende == "" or os.date("!%Y-%m-%d") <= ende
end
local portale = {}
for _, p in ipairs(CollectionService:GetTagged("JadefestPortal")) do
	table.insert(portale, { p = p, eltern = p.Parent })
end
if #portale == 0 and workspace:FindFirstChild("JadefestPortal") then
	portale[1] = { p = workspace.JadefestPortal, eltern = workspace }
end
local function zeigePortale()
	local an = offen()
	for _, q in ipairs(portale) do
		local soll = if an then q.eltern else nil
		if q.p.Parent ~= soll then q.p.Parent = soll end
	end
end

-- ── Festwelt ── Mit StreamingEnabled bekommt sie nur, wer das Fest besucht. Ohne Streaming würde sie jeder laden,
-- darum liegt sie dann im ServerStorage, bis der erste Gast kommt.
local streaming = workspace.StreamingEnabled
local function zeigeWelt()
	if welt.Parent ~= workspace then welt.Parent = workspace end
end
local function verstecke()
	if not streaming and next(gaeste) == nil and welt.Parent == workspace then welt.Parent = ServerStorage end
end
if not offen() then
	welt.Parent = ServerStorage
elseif not streaming then
	welt.Parent = ServerStorage
	if not RunService:IsStudio() then print("[Jadefest] Tipp: Mit Workspace.StreamingEnabled laden nur Besucher die Festwelt.") end
end

-- Steht der Fluss als echtes Wasser da, verschwinden die Glasflächen, die ihn im Studio zeigen
local echtesWasser = offen() and Einstellungen.Wasser ~= "Teile"
do
	local glas = dorf:FindFirstChild("Fluss")
	if echtesWasser and glas then glas:Destroy() end
	local n = 0
	for _, x in ipairs(dorf:GetDescendants()) do
		if x:IsA("BasePart") then n += 1 end
	end
	welt:SetAttribute("Teile", n) -- so viele Teile muss ein Gast geladen haben
end

-- ── Spielstand ──
local stufe = if RunService:IsStudio() then math.floor(tonumber(Einstellungen.StudioTest) or 0) else 0
local function umbau(alt)
	local s = Regeln.neuerStand()
	if type(alt) == "table" then
		for k, v in pairs(alt) do
			s[k] = v
		end
	end
	s.version, s.aktiv = 1, nil
	return s
end
local function teststand()
	local s = Regeln.neuerStand()
	s.jade = 1000
	for i, g in ipairs(Daten.GEBER) do
		if i <= stufe then
			for _, q in ipairs(g.quests) do
				s.quests[q.id] = { mal = 1, tag = 0 }
			end
			s.muenzen[g.muenze] = { nr = i, am = os.time() }
		end
	end
	s.tor = stufe >= 6
	if stufe >= 7 then
		for _, g in ipairs(Daten.GABEN) do
			s.gaben[g.id] = true
		end
	end
	return s
end
if stufe > 0 then
	Speicher.nurTest = true
	warn("[Jadefest] StudioTest = " .. stufe .. ": Du startest mit einem Teststand, gespeichert wird nichts.")
end
Speicher.start(if stufe > 0 then teststand else umbau)

local waren = Daten.WAREN
do -- echte Gegenstände für die Bilder im Laden
	local alt = Paket:FindFirstChild("Warenbilder")
	if alt then alt:Destroy() end
	local ok, bilder = pcall(Anbindung.warenbilder, waren)
	if ok then bilder.Parent = Paket end
end
local gekauft = Instance.new("BindableEvent") -- für eigene Skripte: Gekauft.Event:Connect(function(spieler, wareId, name) … end)
gekauft.Name = "Gekauft"
gekauft.Parent = script.Parent

-- ── Umgebung der Spielregeln ──
local function wurzelVon(spieler)
	local c = spieler.Character
	return c and c:FindFirstChild("HumanoidRootPart")
end
local function ort(spieler)
	local w = wurzelVon(spieler)
	if not w then return { 0, -1000, 0 } end
	local p = ursprung:PointToObjectSpace(w.Position)
	return { p.X, p.Y - 3, p.Z }
end
local function gibMuenze(spieler, stand, id)
	if Anbindung.muenze(spieler, id) then return true end
	-- Inventar gerade nicht bereit: beim nächsten Mal nachreichen
	stand.nachzug = stand.nachzug or {}
	stand.nachzug[id] = true
	return false
end
local function reicheNach(spieler, stand)
	if stufe > 0 then return end
	-- brach die Verbindung mitten in der Übergabe ab, fehlt vielleicht eine verdiente Münze
	local offenbar = {}
	for _, g in ipairs(Daten.GEBER) do
		if Regeln.geberFertig(stand, g) then table.insert(offenbar, g.muenze) end
	end
	if stand.ritual.gesamt > 0 then table.insert(offenbar, "drache") end
	for _, id in ipairs(offenbar) do
		if not stand.muenzen[id] then
			stand.muenzen[id] = { nr = Speicher.nummer(id), am = os.time() }
			gibMuenze(spieler, stand, id)
		end
	end
	if type(stand.nachzug) ~= "table" then return end
	for id in pairs(table.clone(stand.nachzug)) do
		if Anbindung.muenze(spieler, id) then stand.nachzug[id] = nil end
	end
	if next(stand.nachzug) == nil then stand.nachzug = nil end
end
local function umgebung(spieler)
	local jetzt = workspace:GetServerTimeNow()
	return {
		jetzt = jetzt,
		tag = math.floor(jetzt / 86400),
		zufall = function() return wuerfel:NextNumber() end,
		ort = ort(spieler),
		waren = waren,
		punkt = function(name) return punkte[name] or { 0, 0, 0 } end,
		-- Schnellreise: Das Ziel soll schon da sein, wenn die Türen aufgehen
		reise = function(p)
			pcall(function() spieler:RequestStreamAroundAsync(ursprung:PointToWorldSpace(Vector3.new(p[1], p[2] + 3, p[3])), 4) end)
		end,
		nummer = Speicher.nummer,
		muenze = function(id)
			gibMuenze(spieler, Speicher.stand(spieler), id)
			Speicher.bald(spieler)
		end,
		ware = function(w)
			Anbindung.gibTool(spieler, w.gegenstand)
			gekauft:Fire(spieler, w.id, w.name)
			Speicher.bald(spieler)
		end,
		besitzt = function(stand, key) return Anbindung.besitzt(spieler, stand, key) end,
		mutiere = function(stand, key)
			Anbindung.mutiere(spieler, stand, key)
			Speicher.bald(spieler)
		end,
		liste = function(stand) return Anbindung.liste(spieler, stand) end,
	}
end
-- Was der Laden zeigt; der Name des Tools bleibt auf dem Server
local auslage = {}
for i, w in ipairs(waren) do
	auslage[i] = { id = w.id, zeichen = w.zeichen, name = w.name, preis = w.preis, text = w.text, offen = w.offen }
end

-- ── Hin und zurück ──
local function nein(grund) return { ok = false, grund = grund } end
local function versetze(spieler, ziel)
	local c = spieler.Character
	local w = wurzelVon(spieler)
	if not c or not w then return false end
	local m = c:FindFirstChildOfClass("Humanoid")
	if m then m.Sit = false end
	c:PivotTo(ziel * w.CFrame:ToObjectSpace(c:GetPivot()))
	w.AssemblyLinearVelocity = Vector3.zero
	return true
end
local function festplatz()
	local p = punkte.start
	return ursprung * CFrame.new(p[1], p[2] + 3.2, p[3]) * CFrame.Angles(0, math.rad(p[4] + 180), 0)
end
local function nahPortal(spieler)
	local w = wurzelVon(spieler)
	if not w then return false end
	for _, q in ipairs(portale) do
		if q.p.Parent and (q.p:GetPivot().Position - w.Position).Magnitude < 70 then return true end
	end
	return false
end
local function vergiss(spieler)
	local g = gaeste[spieler]
	if not g then return nil end
	gaeste[spieler] = nil
	g.bindung:Disconnect()
	local s = Speicher.stand(spieler)
	if s then s.aktiv = nil end
	-- kommt er nicht gleich wieder, werden Spielstand und Festwelt für ihn freigegeben
	task.delay(120, function()
		if gaeste[spieler] == nil then
			if spieler.Parent then
				if streaming then pcall(function() dorf:RemovePersistentPlayer(spieler) end) end
				Speicher.geht(spieler)
			end
			verstecke()
		end
	end)
	return g
end
-- Schritt 1: Türen sind zu. Stand laden und die Festwelt zum Spieler schicken
local function bereite(spieler)
	if not offen() then return nein("Das Jadefest ist gerade geschlossen.") end
	if gaeste[spieler] then return { ok = true, teile = welt:GetAttribute("Teile") or 0 } end
	if not nahPortal(spieler) then return nein("Du bist zu weit vom Portal weg.") end
	zeigeWelt()
	if streaming then pcall(function() dorf:AddPersistentPlayer(spieler) end) end
	if not Anbindung.bereit(spieler) or not Speicher.lade(spieler) then return nein("Dein Spielstand ist noch nicht bereit. Versuch es gleich noch einmal.") end
	return { ok = true, teile = welt:GetAttribute("Teile") or 0 }
end
-- Schritt 2: Die Welt ist beim Spieler angekommen
local function eintreten(spieler)
	local stand = Speicher.stand(spieler)
	if not offen() or not stand then return nein("Das Portal hat sich geschlossen.") end
	if not gaeste[spieler] then
		if not nahPortal(spieler) then return nein("Du bist zu weit vom Portal weg.") end
		local w = wurzelVon(spieler)
		if not w then return nein("Deine Figur ist noch nicht da.") end
		local g = { zurueck = w.CFrame, dran = false }
		gaeste[spieler] = g
		-- nach einem Neustart der Figur geht es auf dem Fest weiter
		g.bindung = spieler.CharacterAdded:Connect(function(c)
			c:WaitForChild("HumanoidRootPart", 10)
			for _, warte in ipairs({ 0.1, 0.3, 1 }) do
				task.wait(warte)
				if gaeste[spieler] ~= g or spieler.Character ~= c then return end
				local p = ort(spieler)
				if math.abs(p[1]) > 700 or math.abs(p[3]) > 700 then versetze(spieler, festplatz()) end
			end
		end)
	end
	pcall(function() spieler:RequestStreamAroundAsync(festplatz().Position, 4) end)
	if not versetze(spieler, festplatz()) then
		vergiss(spieler)
		return nein("Deine Figur ist noch nicht da.")
	end
	reicheNach(spieler, stand)
	return { ok = true, kurz = stand.gesehen.intro == true }
end
local function heim(spieler, daten)
	local g = vergiss(spieler)
	Speicher.bald(spieler)
	-- „nur“: ein anderes Skript hat den Spieler schon woanders hingebracht
	if g and daten.nur ~= true then
		pcall(function() spieler:RequestStreamAroundAsync(g.zurueck.Position, 4) end)
		versetze(spieler, g.zurueck + Vector3.new(0, 0.5, 0))
	end
	return { ok = true }
end

-- ── Anfragen ── höchstens 8 je Sekunde (kurz auch 24), eine nach der anderen je Spieler
local eimer = {}
local function darf(spieler)
	local jetzt = os.clock()
	local e = eimer[spieler]
	if not e then
		e = { n = 24, t = jetzt }
		eimer[spieler] = e
	end
	e.n = math.min(24, e.n + (jetzt - e.t) * 8)
	e.t = jetzt
	if e.n < 1 then return false end
	e.n -= 1
	return true
end
local dran = {}
local function bearbeite(spieler, aktion, daten)
	if aktion == "bereite" then return bereite(spieler) end
	if aktion == "eintreten" then return eintreten(spieler) end
	if aktion == "heim" then return heim(spieler, daten) end
	local stand = Speicher.stand(spieler)
	if not gaeste[spieler] or not stand then return nein("Du bist gerade nicht auf dem Jadefest.") end
	local um = umgebung(spieler)
	local r = Regeln.bearbeite(stand, aktion, daten, um)
	r.stand, r.tag, r.waren = stand, um.tag, auslage
	return r
end
local anfrage = Paket:FindFirstChild("Anfrage") or Instance.new("RemoteFunction")
anfrage.Name = "Anfrage"
anfrage.OnServerInvoke = function(spieler, aktion, daten)
	if not darf(spieler) then return nein("Nicht so schnell!") end
	if type(aktion) ~= "string" or #aktion > 20 then return nein("Unbekannt.") end
	if daten == nil then daten = {} end
	if type(daten) ~= "table" then return nein("Unbekannt.") end
	local anfang = os.clock()
	while dran[spieler] do
		task.wait()
		if os.clock() - anfang > 60 or not spieler.Parent then return nein("Bitte noch einmal versuchen.") end
	end
	dran[spieler] = true
	local ok, r = pcall(bearbeite, spieler, aktion, daten)
	dran[spieler] = nil
	if ok then return r end
	warn("[Jadefest] Anfrage „" .. aktion .. "“: " .. tostring(r))
	return nein("Das hat gerade nicht geklappt.")
end
anfrage.Parent = Paket

-- ── Spieler kommen und gehen ──
local hatTools = false
for _, w in ipairs(waren) do
	if type(w.gegenstand) == "string" and w.gegenstand ~= "" then hatTools = true end
end
-- Gekaufte Tools gibt es nach dem Wiederkommen wieder
local function begruesse(spieler)
	if not hatTools or stufe > 0 then return end
	local besitz = Speicher.lies(spieler)
	if not besitz or type(besitz.waren) ~= "table" or not spieler.Parent then return end
	for _, w in ipairs(waren) do
		for _ = 1, math.min(10, tonumber(besitz.waren[w.id]) or 0) do
			Anbindung.gibTool(spieler, w.gegenstand)
		end
	end
end
Players.PlayerAdded:Connect(begruesse)
for _, s in ipairs(Players:GetPlayers()) do
	task.spawn(begruesse, s)
end
Players.PlayerRemoving:Connect(function(spieler)
	vergiss(spieler)
	eimer[spieler], dran[spieler] = nil, nil
	Speicher.geht(spieler)
end)
-- Setzt ein Admin den Spielstand zurück, beginnt auch das Jadefest von vorn
Anbindung.beiReset(function(spieler) Speicher.loesche(spieler) end)

-- ── Beginn und Ende des Events ──
zeigePortale()
if echtesWasser then
	local ok, fehler = pcall(Wasser.fuelle, ursprung)
	if not ok then warn("[Jadefest] Wasser: " .. tostring(fehler)) end
end
while task.wait(30) do
	zeigePortale()
end
