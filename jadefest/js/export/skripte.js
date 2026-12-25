// Automatisch erzeugt von werkzeug/baue-skripte.mjs. Nicht von Hand ändern.
export const SKRIPTE = {

'Autostart': `-- Falls der Befehl in der Command Bar vergessen wurde: Das Paket baut sich beim Start des Spiels selbst ein.
-- Dauerhaft (und schneller) ist   require(workspace.Jadefest.Installieren)()   in der Command Bar.
local ordner = script.Parent
if not ordner:FindFirstChild("Welt") then return end
if not require(ordner:WaitForChild("Installieren"))(true) then return end
print("[Jadefest] Für dieses Spiel eingebaut. Führ einmal  require(workspace.Jadefest.Installieren)()  in der Command Bar aus, dann ist es fest drin.")
`,

'Gemeinsam/Client': `-- Jadefest · Client
-- Bringt den Spieler durchs Portal: Türen zu, Festwelt laden, Fest beginnen, und irgendwann wieder nach Hause.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ProximityPromptService = game:GetService("ProximityPromptService")
local CollectionService = game:GetService("CollectionService")
local RunService = game:GetService("RunService")

local spieler = Players.LocalPlayer
local Paket = ReplicatedStorage:WaitForChild("Jadefest")
local Haken = require(Paket:WaitForChild("Muenzhaken"))
task.spawn(Haken.start) -- Inventar und Münzanzeige des übrigen Spiels lernen die limitierten Münzen kennen
local Weltliste = require(Paket:WaitForChild("Weltliste"))
local Kern = Paket:WaitForChild("Kern")
local anfrage = Paket:WaitForChild("Anfrage")

local function frage(aktion, daten)
	local ok, r = pcall(function() return anfrage:InvokeServer(aktion, daten) end)
	if ok and type(r) == "table" then return r end
	return { ok = false, grund = "Der Server antwortet gerade nicht." }
end
local function wurzel()
	local c = spieler.Character
	return c and c:FindFirstChild("HumanoidRootPart")
end

-- Bilder, die nicht im Paket liegen: Münzen aus dem übrigen Spiel („muenze:12“) und echte Waren („ware:3“)
local function fremd(name)
	local nr = string.match(name, "^muenze:(%d+)$")
	if nr then return Haken.bild(nr) end
	if string.sub(name, 1, 5) ~= "ware:" then return nil end
	local bilder = Paket:FindFirstChild("Warenbilder")
	local m = bilder and bilder:FindFirstChild(name)
	if not m then return nil end
	m = m:Clone()
	local lage, mass = m:GetBoundingBox()
	local k = 3.4 / math.max(mass.X, mass.Y, mass.Z, 0.1)
	local mitte = lage:Inverse()
	for _, x in ipairs(m:GetDescendants()) do
		if x:IsA("BasePart") then
			local c = mitte * x.CFrame
			x.Size *= k
			x.CFrame = CFrame.new(0, 1.7, 0) * (c.Rotation + c.Position * k)
		elseif x:IsA("SpecialMesh") and x.MeshType == Enum.MeshType.FileMesh then
			x.Scale *= k
		end
	end
	return m
end

-- Wartet, bis die Festwelt vollständig auf diesem Gerät ist, und meldet den Fortschritt
local function warteAufWelt(teile, melde)
	local anfang = os.clock()
	local welt = workspace:WaitForChild("JadefestWelt", 20)
	if not welt then return nil end
	local dorf = welt:WaitForChild("Dorf", 20) -- die übrigen Gebiete kommen erst, wenn man in ihre Nähe läuft
	local bezug = dorf and dorf:WaitForChild("Ursprung", 20)
	if not bezug then return nil end
	local zuletzt, still = 0, os.clock()
	while true do
		local n = 0
		for _, x in ipairs(dorf:GetDescendants()) do
			if x:IsA("BasePart") then n += 1 end
		end
		if n >= teile then break end
		if n ~= zuletzt then
			zuletzt, still = n, os.clock()
		end
		local a = n / math.max(1, teile)
		melde(a)
		-- kommt nichts mehr nach oder dauert es sehr lange, geht es mit dem los, was da ist
		if a > 0.9 and os.clock() - still > 4 or os.clock() - anfang > 60 then break end
		task.wait(0.35)
	end
	melde(1)
	return welt, bezug.CFrame
end

local dran = false
local function besuche()
	local kern = Kern:Clone()
	kern.Name = "Sitzung"
	kern.Parent = script
	local P, K, Ablauf, Modell = require(kern.Plattform), require(kern.Kopf), require(kern.Ablauf), require(kern.Modell)
	Modell.fremd = fremd
	local fertig = false
	local function schluss()
		if fertig then return end
		fertig = true
		pcall(P.verlasse)
		K.tueren(false)
		P.beende()
		Weltliste.vergiss()
		kern:Destroy()
	end
	P.beginne(frage)
	local ok, fehler = xpcall(function()
		K.tueren(true)
		K.tuerText("Das Portal öffnet sich …")
		local r = frage("bereite")
		local welt, ursprung
		if r.ok then
			welt, ursprung = warteAufWelt(r.teile, function(a) K.tuerText(\`Das Fest wird aufgebaut … {math.floor(a * 100)} %\`) end)
			if welt then
				Weltliste.lies(welt, ursprung, task.wait)
				r = frage("eintreten")
			else
				r = { ok = false, grund = "Die Festwelt lädt gerade nicht. Versuch es gleich noch einmal." }
				frage("heim")
			end
		end
		if not r.ok then
			K.tuerText(r.grund)
			task.wait(2.6)
			schluss()
			return
		end
		-- kurz warten, bis die Figur auch auf diesem Gerät angekommen ist
		local anfang = os.clock()
		while os.clock() - anfang < 4 do
			local w = wurzel()
			if w and (w.Position - ursprung.Position).Magnitude < 700 then break end
			task.wait()
		end
		local heim = false
		P.setzeHeimweg(function() heim = true end)
		P.betrete(welt, ursprung)
		P.lauf(function() Ablauf.start(r.kurz) end)
		-- Der Besuch läuft, bis der Spieler heimgeht oder ihn ein anderes Skript wegbringt
		local fort = 0
		while not heim do
			task.wait(0.25)
			local w = wurzel()
			if w and (w.Position - ursprung.Position).Magnitude > 1500 then
				fort += 0.25
			else
				fort = 0
			end
			if fort > 1.2 then break end
		end
		K.tueren(true)
		frage("heim", { nur = not heim })
		schluss()
	end, debug.traceback)
	if not ok then
		warn("[Jadefest] Besuch: " .. tostring(fehler))
		frage("heim")
		pcall(schluss)
	end
end

-- ── Jadewirbel im Portal ── drei Arme drehen sich, solange jemand in der Nähe ist
local MITTE = CFrame.new(0, 5.65, 0) -- Achse des Wirbels über dem Boden des Portals
local NAH = 160
local lagen = setmetatable({}, { __mode = "k" }) -- [Teil] = Ruhelage zur Achse
local wirbel, stuecke, orte = {}, {}, {}
local function sucheWirbel()
	table.clear(wirbel)
	local auge = workspace.CurrentCamera.CFrame.Position
	for _, portal in ipairs(CollectionService:GetTagged("JadefestPortal")) do
		local mitte, ordner = portal:FindFirstChild("Mitte"), portal:FindFirstChild("Wirbel")
		if mitte and ordner and portal:IsDescendantOf(workspace) and (mitte.Position - auge).Magnitude < NAH then
			for _, arm in ipairs(ordner:GetChildren()) do
				local teile = {}
				for _, x in ipairs(arm:GetChildren()) do
					if x:IsA("BasePart") then
						lagen[x] = lagen[x] or (mitte.CFrame * MITTE):ToObjectSpace(x.CFrame)
						table.insert(teile, x)
					end
				end
				table.insert(wirbel, { mitte = mitte, tempo = arm:GetAttribute("Tempo") or 50, teile = teile })
			end
		end
	end
end
local seit = 1
RunService.Heartbeat:Connect(function(dt)
	seit += dt
	if seit >= 1 then
		seit = 0
		sucheWirbel()
	end
	if #wirbel == 0 then return end
	local t, n = os.clock(), 0
	for _, w in ipairs(wirbel) do
		local achse = w.mitte.CFrame * MITTE * CFrame.Angles(0, 0, math.rad(t * w.tempo % 360))
		for _, x in ipairs(w.teile) do
			n += 1
			stuecke[n], orte[n] = x, achse * lagen[x]
		end
	end
	for i = #stuecke, n + 1, -1 do
		stuecke[i], orte[i] = nil, nil
	end
	workspace:BulkMoveTo(stuecke, orte, Enum.BulkMoveMode.FireCFrameChanged)
end)

ProximityPromptService.PromptTriggered:Connect(function(prompt)
	if prompt.Name ~= "JadefestEintritt" or dran then return end
	dran = true
	local ok, fehler = xpcall(besuche, debug.traceback)
	if not ok then warn("[Jadefest] " .. tostring(fehler)) end
	dran = false
end)
`,

'Gemeinsam/Effekte': `-- Partikel-Stöße mit den Eigenschaften des ParticleEmitters und die Bilder dazu (liegen Roblox bei).
return {
	EFFEKTE = {
		gold = { Texture = "schein", Lifetime = { 0.6, 1.3 }, Speed = { 5, 13 }, SpreadAngle = { 180, 180 }, Size = { { 0, 0.55 }, { 1, 0 } }, Color = { { 0, "#fff6d0" }, { 1, "#ffb03a" } }, Drag = 3, Acceleration = { 0, -5, 0 } },
		jade = { Texture = "schein", Lifetime = { 0.7, 1.5 }, Speed = { 4, 12 }, SpreadAngle = { 180, 180 }, Size = { { 0, 0.6 }, { 1, 0 } }, Color = { { 0, "#eafff6" }, { 1, "#38f0a8" } }, Drag = 3, Acceleration = { 0, 3, 0 } },
		stern = { Texture = "funke", Lifetime = { 0.4, 0.8 }, Speed = { 0.5, 3 }, SpreadAngle = { 180, 180 }, Size = { { 0, 0 }, { 0.35, 1.5 }, { 1, 0 } }, Color = "#ffffff", RotSpeed = { -90, 90 }, flaeche = { 1.6, 1.6, 1.6 } },
		glanz = { Texture = "funke", Lifetime = { 0.55, 0.55 }, Speed = 0, SpreadAngle = { 0, 0 }, Size = { { 0, 0 }, { 0.4, 4.2 }, { 1, 0 } }, Color = "#e8f6ff", RotSpeed = 80, flaeche = { 0.1, 0.1, 0.1 }, ZOffset = 1 },
		ring = { Texture = "ring", Lifetime = { 0.7, 0.7 }, Speed = 0, SpreadAngle = { 0, 0 }, Size = { { 0, 0.6 }, { 1, 13 } }, Color = "#fff0c0", Transparency = { { 0, 0.15 }, { 1, 1 } }, Rotation = { 0, 360 }, flaeche = { 0.1, 0.1, 0.1 } },
		welle = { Texture = "ring", Lifetime = { 1.4, 1.4 }, Speed = 0, SpreadAngle = { 0, 0 }, Size = { { 0, 2 }, { 1, 46 } }, Color = "#a4ffd8", Transparency = { { 0, 0.1 }, { 0.6, 0.5 }, { 1, 1 } }, Rotation = { 0, 360 }, flaeche = { 0.1, 0.1, 0.1 } },
		staub = { Texture = "rauch", LightEmission = 0, Lifetime = { 0.35, 0.7 }, Speed = { 1, 3 }, SpreadAngle = { 80, 80 }, Size = { { 0, 0.5 }, { 1, 1.7 } }, Color = "#d8c2a0", Transparency = { { 0, 0.55 }, { 1, 1 } }, RotSpeed = { -60, 60 }, flaeche = { 1.4, 0.1, 1.4 } },
		rauch = { Texture = "rauch", LightEmission = 0.1, Lifetime = { 0.8, 1.6 }, Speed = { 2, 6 }, SpreadAngle = { 180, 180 }, Size = { { 0, 1.4 }, { 1, 4.4 } }, Color = "#efe6ff", Transparency = { { 0, 0.4 }, { 1, 1 } }, Drag = 3, RotSpeed = { -70, 70 }, flaeche = { 1, 1, 1 } },
		weihrauch = { Texture = "rauch", LightEmission = 0.7, Lifetime = { 2.2, 3.4 }, Speed = { 0.5, 1.6 }, SpreadAngle = { 35, 35 }, Size = { { 0, 0.7 }, { 0.4, 2.2 }, { 1, 3.6 } }, Color = { { 0, "#fff0c8" }, { 1, "#e0a868" } }, Transparency = { { 0, 0.35 }, { 1, 1 } }, RotSpeed = { -50, 50 }, wirbel = 2, flaeche = { 0.6, 0.4, 0.6 } },
		wasser = { Texture = "schein", Lifetime = { 0.4, 0.8 }, Speed = { 5, 11 }, SpreadAngle = { 45, 45 }, Size = { { 0, 0.45 }, { 1, 0.1 } }, Color = { { 0, "#f2ffff" }, { 1, "#6fd8e8" } }, Acceleration = { 0, -28, 0 }, flaeche = { 1, 0.1, 1 } },
		blasen = { Texture = "ring", Lifetime = { 0.6, 1.2 }, Speed = { 1, 2.4 }, SpreadAngle = { 16, 16 }, Size = { { 0, 0.16 }, { 1, 0.5 } }, Color = "#dffcff", Transparency = { { 0, 0.2 }, { 1, 1 } }, flaeche = { 1, 0.1, 1 } },
		bluete = { Texture = "bluete", LightEmission = 0, Lifetime = { 1.4, 2.8 }, Speed = { 6, 15 }, SpreadAngle = { 180, 180 }, Size = { { 0, 0.6 }, { 0.8, 0.5 }, { 1, 0 } }, Color = { { 0, "#ffe6f0" }, { 1, "#ff9cc4" } }, Drag = 2.4, Acceleration = { 0, -5, 0 }, RotSpeed = { -220, 220 }, wirbel = 5 },
		fuchs = { Texture = "feuer", Lifetime = { 0.5, 1.1 }, Speed = { 3, 8 }, SpreadAngle = { 180, 180 }, Size = { { 0, 1.5 }, { 1, 0 } }, Color = { { 0, "#f0deff" }, { 0.4, "#a868ff" }, { 1, "#3a1478" } }, Transparency = { { 0, 0.2 }, { 1, 1 } }, Drag = 2, Acceleration = { 0, 6, 0 }, RotSpeed = { -120, 120 } },
		feuer = { Texture = "feuer", Lifetime = { 0.4, 0.9 }, Speed = { 3, 8 }, SpreadAngle = { 40, 40 }, Size = { { 0, 1.6 }, { 1, 0 } }, Color = { { 0, "#fff0b0" }, { 0.4, "#ff8a2a" }, { 1, "#c41e10" } }, Transparency = { { 0, 0.2 }, { 1, 1 } }, Acceleration = { 0, 6, 0 }, RotSpeed = { -120, 120 }, flaeche = { 1, 0.4, 1 } },
		strich = { Texture = "strich", Lifetime = { 0.35, 0.7 }, Speed = { 14, 30 }, SpreadAngle = { 180, 180 }, Size = { { 0, 1.6 }, { 1, 0 } }, Color = "#ffffff", Drag = 5, Rotation = { 0, 360 }, flaeche = { 0.4, 0.4, 0.4 } },
		aufstieg = { Texture = "schein", Lifetime = { 1.2, 2.4 }, Speed = { 5, 14 }, SpreadAngle = { 8, 8 }, Size = { { 0, 0.7 }, { 1, 0 } }, Color = { { 0, "#ffffff" }, { 1, "#38f0a8" } }, Transparency = { { 0, 0 }, { 1, 1 } }, Acceleration = { 0, 4, 0 }, flaeche = { 12, 0.2, 12 }, rund = true },
		schnitt = { Texture = "flocke", LightEmission = 0, Lifetime = { 0.6, 1.2 }, Speed = { 6, 14 }, SpreadAngle = { 50, 50 }, Size = { { 0, 0.3 }, { 1, 0.2 } }, Color = "#e6cf8a", Acceleration = { 0, -40, 0 }, RotSpeed = { -300, 300 }, flaeche = { 1.2, 0.2, 1.2 } },
	},
	TEXTUREN = {
		schein = "rbxasset://textures/particles/forcefield_glow_main.dds",
		funke = "rbxasset://textures/particles/sparkles_main.dds",
		rauch = "rbxasset://textures/particles/smoke_main.dds",
		feuer = "rbxasset://textures/particles/fire_main.dds",
		bluete = "rbxasset://textures/particles/sparkles_main.dds",
		ring = "rbxasset://textures/particles/explosion01_shockwave_main.dds",
		strich = "rbxasset://textures/particles/fire_sparks_main.dds",
		flocke = "rbxasset://textures/particles/explosion01_core_main.dds",
	},
}
`,

'Gemeinsam/Einstellungen': `-- Jadefest · Einstellungen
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
`,

'Gemeinsam/Kern/Abenteuer': `-- Drei Quests der Hüter: Irrlichtjagd im Bambuswald, Geysire am Quellenberg, Duell im Burghof
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local K = require(script.Parent.Kopf)
local A = require(script.Parent.Aufgabe)
local Z = require(script.Parent.Ziele)
local Laufen = require(script.Parent.Laufen)
local R = require(script.Parent.Regeln)
local M_Sitzung = require(script.Parent.Sitzung)
local S, sperre = M_Sitzung.S, M_Sitzung.sperre

local RAD = 0.0174533
-- ── Kohaku: Irrlichtjagd ── hinterher sprinten; teilt sich das Licht, ist nur das mit dem Goldstaub echt
local function jagd(k)
	local n = #D.WALDPFAD
	local o = H.reihe(n, function(i)
		local p = P.ort("jagd", i)
		return { p[1], p[2] + 3.2, p[3] }
	end)
	local start = { o[1][1], o[1][2] - 3.2, o[1][3] }
	local TEIL = { 5, 10, n - 1 }
	sperre(true)
	K.tueren(true, "竹")
	P.versetze(start, 168)
	P.kameraHinter(168)
	A.rest(k, function() P.musik(R.lied(S.stand)) end)
	local w = A.ding(k, "irrlicht", o[2])
	task.wait(0.2)
	K.tueren(false)
	k.ziel = 3
	k.zeit = k.q.zeit
	k.dauer = k.q.zeit
	K.questAnzeige()
	K.zaehle("#7dffb0")
	sperre(false)
	P.ton("wirbel")
	P.musik(4)
	-- Das Irrlicht läuft s Studs die Strecke entlang und wartet, wenn der Spieler zu weit weg ist
	local lang = { 0 }
	for i = 1, n - 1 do
		table.insert(lang, lang[i] + H.abstand(o[i + 1], o[i]))
	end
	local function ort(s)
		local i = 1
		while i < n - 1 and lang[i + 1] < s do
			i += 1
		end
		local e = H.klemme((s - lang[i]) / (lang[i + 1] - lang[i]), 0, 1)
		return { H.zwischen(o[i][1], o[i + 1][1], e), H.zwischen(o[i][2], o[i + 1][2], e), H.zwischen(o[i][3], o[i + 1][3], e) }
	end
	local s = lang[2] * 0.5
	local naechster = 1
	local staub = 0
	local sek = 0
	local t = 0
	local anzeige = 0
	local function uhr(dt)
		k.zeit -= dt
		anzeige -= dt
		if anzeige <= 0 then
			anzeige = 0.1
			K.questWerte()
		end
		if k.zeit < 6 and math.ceil(k.zeit) ~= sek then
			sek = math.ceil(k.zeit)
			P.ton("uhrtick")
		end
		if k.zeit <= 0 then
			A.beende(k, false, "Das Irrlicht ist im Nebel verschwunden. Du hast es " .. k.zahl .. "-mal gefangen.")
		end
	end
	for runde = 0, 2 do
		local halt = lang[TEIL[runde + 1] + 1]
		local p = ort(s)
		while not k.ende do
			-- laufen
			local dt = task.wait(0)
			t += dt
			uhr(dt)
			local ich = P.ich()
			p = ort(s)
			local ab = H.flach(ich, p)
			local v = if ab > 52 then 6 else if ab > 30 then 20 else if ab < 12 then 44 else 31
			s = math.min(halt, s + v * dt)
			p = ort(s)
			P.dingSetze(w, { p[1] + math.sin(t * 5) * 0.8, p[2] + math.sin(t * 7) * 0.7, p[3] + math.cos(t * 4.3) * 0.8 }, 0, t * 90, 0)
			staub -= dt
			if staub <= 0 then
				staub = 0.06
				P.puff(p, "jade", 2, "#7dffb0")
				if math.random() < 0.25 then
					P.puff(p, "gold", 1)
				end
			end
			if naechster < n and H.flach(ich, o[naechster + 1]) < 17 then
				naechster += 1
				k.zeit = math.min(k.q.zeit + 6, k.zeit + k.q.plus)
				k.dauer = math.max(k.dauer, k.zeit)
				P.ton("glitzer")
				P.puff({ ich[1], ich[2] + 2, ich[3] }, "jade", 10)
			end
			if s >= halt and ab < 21 then
				break
			end
		end
		if k.ende then
			return
		end
		naechster = math.max(naechster, TEIL[runde + 1] + 1)
		-- teilen: drei Lichter kreisen, eins ist echt
		local m = o[TEIL[runde + 1] + 1]
		local echt = math.floor(math.random() * 3)
		local l = {}
		P.dingZeige(w, false)
		P.ton("entdeckt")
		P.puff(m, "welle", 1, "#7dffb0")
		P.puff(m, "jade", 40)
		K.hinweis("Es teilt sich! Fang das Licht mit dem Goldstaub.", "#ffd27a")
		for i = 0, 2 do
			table.insert(l, { d = A.ding(k, "irrlicht", m), an = true, p = m, a = i * 2.0944 })
		end
		local auf = 0
		local dreh = 1
		local wechsel = 1.4
		local gefangen = false
		local starr = 0
		while not k.ende and not gefangen do
			local dt = task.wait(0)
			t += dt
			auf = math.min(1, auf + dt * 1.4)
			starr -= dt
			uhr(dt)
			wechsel -= dt
			if wechsel <= 0 then
				wechsel = 1.1 + math.random() * 1.3
				dreh = -dreh
			end
			staub -= dt
			local puffen = staub <= 0
			if puffen then
				staub = 0.11
			end
			local ich = P.ich()
			H.jedes(l, function(x, i)
				if not x.an then
					return
				end
				x.a += dt * dreh * (1.7 + runde * 0.45 + i * 0.13)
				local r = (6.6 + math.sin(t * 1.7 + i * 2) * 2.2) * auf
				x.p = { m[1] + math.cos(x.a) * r, m[2] + math.sin(t * 4 + i) * 0.5 - 0.4, m[3] + math.sin(x.a) * r }
				P.dingSetze(x.d, x.p, 0, t * 120, 0)
				if puffen then
					P.puff(x.p, if i == echt then "gold" else "jade", if i == echt then 3 else 2, if i == echt then nil else "#7dffb0")
				end
				if auf >= 1 and starr <= 0 and not gefangen and not k.ende and H.abstand({ ich[1], ich[2] + 2.6, ich[3] }, x.p) < 3.6 then
					if i == echt then
						gefangen = true
						k.zahl += 1
						k.zeit = math.min(k.q.zeit + 8, k.zeit + 5)
						P.ton("fund", { stufe = k.zahl * 2 })
						P.puff(x.p, "gold", 50)
						P.puff(x.p, "stern", 10)
						P.puff(x.p, "ring", 1, "#7dffb0")
						K.blitz("#7dffb0", 0.2, 0.3)
						K.questWerte()
					else
						x.an = false
						starr = 0.7
						P.dingZeige(x.d, false)
						k.zeit -= k.q.strafe
						P.ton("falsch")
						P.puff(x.p, "rauch", 18)
						K.blitz("#6a7090", 0.3, 0.4)
						P.wackel(0.25, 0.25)
						K.hinweis("Nur ein Trugbild! " .. k.q.strafe .. " Sekunden weg.", "#ff6a4e")
						K.questWerte()
					end
				end
			end)
		end
		for _, x in ipairs(l) do
			P.dingZeige(x.d, false)
		end
		if k.ende then
			return
		end
		if runde < 2 then
			K.hinweis(if runde == 0 then "Gefangen! Es rutscht dir durch die Finger, hinterher!" else "Noch ein letztes Mal!", "#7dffb0")
			P.dingZeige(w, true)
			s = math.min(lang[n], halt + 16)
		end
	end
	A.warte(k, 0.4)
	A.beende(k, true)
end
-- ── Haruko: Tanz der Geysire ── auf dem Ring stehen, hochfliegen, in der Luft zur Felssäule lenken
local function lilien(k)
	local n = k.q.ziel
	local o = H.reihe(n, function(i) return P.ort("lilien", i) end)
	local q = H.reihe(n, function(i) return P.punkt("geysir:" .. i + 1) end)
	local da = H.reihe(n, function() return false end)
	local d = H.abbild(o, function(p) return A.ding(k, "dampflilie", p, 0, 1.15) end)
	local ring = H.abbild(q, function(p) return A.ding(k, "geysirring", { p[1], p[2] + 0.25, p[3] }) end)
	local G = H.reihe(n, function(i) return { t = i * 0.8, stufe = 0, saeule = nil, flog = false } end)
	K.hinweis("Stell dich auf einen leuchtenden Ring und warte auf den Ausbruch.", "#ffb07a")
	A.hilfe(k, o, da)
	local tipp = false
	A.bild(k, function(dt)
		local ich = P.ich()
		for i = 0, n - 1 do
			local g = G[i + 1]
			local p = q[i + 1]
			local ab = H.flach(ich, p)
			g.t += dt
			if da[i + 1] then
				if g.stufe ~= 9 then
					g.stufe = 9
					P.dingFarbe(ring[i + 1], "#6a7a8a")
					P.dingWeg(g.saeule)
					g.saeule = nil
				end
				continue
			end
			-- Ablauf: ruhig, brodelt, Ausbruch
			if g.stufe == 0 and g.t > 2.2 then
				g.stufe = 1
				P.dingFarbe(ring[i + 1], "#ffb04a")
				if ab < 40 then
					P.ton("beben", { leise = true })
				end
			elseif g.stufe == 1 then
				if ab < 70 and math.random() < dt * 14 then
					P.puff({ p[1], p[2] + 0.4, p[3] }, "blasen", 3)
				end
				if ab < 5 and math.random() < dt * 10 then
					P.wackel(0.06, 0.1)
				end
				if g.t > 4 then
					g.stufe = 2
					g.flog = false
					P.dingFarbe(ring[i + 1], "#ff5a3a")
					if ab < 160 then
						g.saeule = P.ding("dampfsaeule", p)
						P.puff({ p[1], p[2] + 1, p[3] }, "wasser", 40)
						P.puff({ p[1], p[2] + 0.4, p[3] }, "ring", 1, "#dff8ff")
						if ab < 60 then
							P.ton("platsch")
						end
					end
				end
			elseif g.stufe == 2 then
				if not g.flog and ab < 3.9 and ich[2] < p[2] + 6 then
					g.flog = true
					local hoehe = math.max(16, o[i + 1][2] - ich[2] + 5.5 + math.max(0, H.flach(p, o[i + 1]) - 9) * 1.6)
					P.stoss({ 0, math.sqrt(2 * 196.2 * hoehe), 0 })
					P.ton("wirbel")
					P.wackel(0.3, 0.4)
					P.puff({ ich[1], ich[2] + 1, ich[3] }, "strich", 14)
					if not tipp then
						tipp = true
						K.hinweis("Lenk in der Luft zur Felssäule!", "#ffd27a")
					end
				end
				if g.t > 5.1 then
					g.t = 0
					g.stufe = 0
					P.dingFarbe(ring[i + 1], "#9fe8ff")
					P.dingWeg(g.saeule)
					g.saeule = nil
				end
			end
			if H.abstand({ ich[1], ich[2] + 2.4, ich[3] }, o[i + 1]) < 4.4 then
				da[i + 1] = true
				P.dingWeg(d[i + 1])
				A.fund(k, i, { o[i + 1][1], o[i + 1][2] + 1, o[i + 1][3] }, "#ffb07a")
				if k.zahl == n - 1 then
					K.hinweis("Nur noch eine Lilie!", "#ffd27a")
				end
			end
		end
	end)
	A.rest(k, function()
		for _, g in ipairs(G) do
			P.dingWeg(g.saeule)
		end
	end)
	while not k.ende do
		if k.zahl >= n then
			task.wait(0.35)
			if k.zahl >= n then
				A.beende(k, true)
			end
		end
		task.wait(0)
	end
end
-- ── Takemori: Duell mit der Geisterrüstung ── ausweichen, springen, zuschlagen, wenn sie kniet
local function duell(k)
	local M = P.punkt("arena")
	local WEIT = 21
	local b = { p = { M[1], M[2], M[3] - 9 }, ry = 0, hoehe = 0, arm = -40, neig = 0, schlaf = false, hell = 0 }
	local z = { schutz = 0, schlag = 0, ziel = nil, stufe = 0 }
	local GR = 1.55
	sperre(true)
	K.tueren(true, "将")
	P.versetze({ M[1], M[2], M[3] + 13 }, 180)
	P.kameraHinter(180)
	A.ohneSprint(k)
	Laufen.tempo(22)
	P.halte("katana")
	local boss = A.ding(k, "geisterruestung", b.p, 0, GR)
	P.licht(15, 1.1)
	P.musik(4)
	A.rest(k, function()
		Laufen.tempo(18)
		P.halte(nil)
		P.licht(15, 0.75)
		P.musik(R.lied(S.stand))
		if z.ziel then
			Z.zielWeg(z.ziel)
		end
	end)
	task.wait(0.2)
	K.tueren(false)
	k.leben = k.q.leben
	k.lebenMax = k.q.leben
	k.ziel = k.q.treffer
	K.questAnzeige()
	P.ton("bruell", { hoehe = 0.7 })
	P.wackel(0.4, 0.8)
	P.puff({ b.p[1], b.p[2] + 4, b.p[3] }, "welle", 1, "#5ab8ff")
	K.zaehle("#ff5a4a")
	sperre(false)
	local function drauf()
		local i = P.ich()
		return { i[1], i[2], i[3] }
	end
	local function phase() return if k.zahl >= 6 then 2 else if k.zahl >= 3 then 1 else 0 end
	-- Figur bewegen: schweben, zum Spieler drehen, Arm und Oberkörper
	A.bild(k, function(dt)
		local i = P.ich()
		z.schutz -= dt
		z.schlag -= dt
		b.hell = math.max(0, b.hell - dt * 3)
		if not b.schlaf then
			local w = math.atan2(i[1] - b.p[1], i[3] - b.p[3]) / RAD
			local d = H.rest(w - b.ry + 180, 360) - 180
			b.ry += d * math.min(1, dt * 5)
		end
		local schweb = if b.schlaf then 0 else 0.5 + math.sin(P.jetzt() * 2.2) * 0.3
		P.dingSetze(boss, { b.p[1], b.p[2] + schweb + b.hoehe - b.neig * 0.02, b.p[3] }, b.neig, b.ry, 0)
		P.dingGruppe(boss, "geist:armR", { 0, 0, 0, b.arm + 40, 0, 0 })
		P.dingSkala(boss, GR * (1 + b.hell * 0.08))
		if H.flach(i, M) > WEIT + 5 then
			local a = math.atan2(M[1] - i[1], M[3] - i[3])
			P.versetze({ M[1] - math.sin(a) * (WEIT - 3), M[2] + 0.4, M[3] - math.cos(a) * (WEIT - 3) }, a / RAD)
			K.hinweis("Der Kreis hält dich fest.", "#5ab8ff")
			P.ton("hauch")
		end
	end)
	local function getroffen(von)
		-- Treffer am Spieler
		if z.schutz > 0 or k.ende then
			return
		end
		z.schutz = 1.3
		k.leben -= 1
		K.questWerte()
		P.ton("falsch")
		P.wackel(0.5, 0.4)
		K.blitz("#d8352a", 0.45, 0.5)
		local i = P.ich()
		local a = math.atan2(i[1] - von[1], i[3] - von[3])
		P.puff({ i[1], i[2] + 2.5, i[3] }, "feuer", 16)
		P.stoss({ math.sin(a) * 26, 34, math.cos(a) * 26 })
		if k.leben <= 0 then
			A.beende(k, false, "Die Rüstung hat dich bezwungen. Achte auf das rote Licht!")
		end
	end
	local function arm(nach, dauer)
		local von = b.arm
		P.animiere(dauer, function(t) b.arm = H.zwischen(von, nach, H.glatt(t / dauer)) end)
	end
	local function einschlag(p, r)
		P.puff({ p[1], p[2] + 0.6, p[3] }, "feuer", 16)
		P.puff({ p[1], p[2] + 0.4, p[3] }, "staub", 14)
		P.puff({ p[1], p[2] + 0.5, p[3] }, "ring", 1, "#ff6a4a")
		P.ton("don")
		P.wackel(0.2, 0.2)
		local i = P.ich()
		if H.flach(i, p) < r and i[2] < p[2] + 5 then
			getroffen(p)
		end
	end
	-- Rote Kreise: erst wachsen sie, dann schlägt es ein
	local function kreis(p, r, dauer)
		local w = P.ding("warnkreis", { p[1], M[2] + 0.2, p[3] }, 0, 0.1)
		local f = P.ding("warnkreis", { p[1], M[2] + 0.14, p[3] }, 0, r)
		local c = { p[1], M[2], p[3] }
		local da = true
		local function weg()
			if not da then
				return
			end
			da = false
			P.dingWeg(w)
			P.dingWeg(f)
		end
		A.rest(k, weg)
		P.animiere(dauer, function(t)
			if da then
				P.dingSkala(w, math.max(0.1, r * t / dauer))
			end
		end, function()
			if not da then
				return
			end
			weg()
			if not k.ende then
				einschlag(c, r)
			end
		end)
	end
	local function drin(x, y)
		local l = H.hypot(x - M[1], y - M[3])
		local f = if l > WEIT - 2 then (WEIT - 2) / l else 1
		return { M[1] + (x - M[1]) * f, M[2], M[3] + (y - M[3]) * f }
	end
	local function ringwelle(tempo)
		-- läuft nach außen; wer nicht springt, wird getroffen
		local c = { b.p[1], M[2] + 0.3, b.p[3] }
		local w = P.ding("stosswelle", c, 0, 1)
		local r = 1
		local traf = false
		local weg = false
		A.rest(k, function()
			if not weg then
				P.dingWeg(w)
			end
		end)
		local dauer = 40 / tempo
		P.ton("beben")
		P.wackel(0.45, 0.4)
		P.puff({ c[1], c[2] + 0.4, c[3] }, "staub", 24)
		P.puff({ c[1], c[2] + 1, c[3] }, "strich", 20, "#8fd8ff")
		P.animiere(dauer, function(t)
			if weg then
				return
			end
			r = 1 + t * tempo
			P.dingSkala(w, r)
			local i = P.ich()
			local ab = H.flach(i, c)
			if not traf and not k.ende and math.abs(ab - r) < 1.3 and i[2] < M[2] + 1.7 then
				traf = true
				getroffen(c)
			end
		end, function()
			weg = true
			P.dingWeg(w)
		end)
	end
	local function flug(nach, dauer, hoch)
		local von = b.p
		local t = 0
		while t < dauer and not k.ende do
			t += task.wait(0)
			local e = math.min(1, t / dauer)
			local g = H.glatt(e)
			b.p = { H.zwischen(von[1], nach[1], g), M[2], H.zwischen(von[3], nach[3], g) }
			b.hoehe = math.sin(e * 3.1416) * hoch
		end
		b.hoehe = 0
	end
	local T = { 1.05, 0.88, 0.74 }
	local function hieb()
		arm(-150, 0.3)
		local i = drauf()
		kreis(drin(i[1], i[3]), 5.4, T[phase() + 1])
		A.warte(k, T[phase() + 1] - 0.16)
		arm(10, 0.14)
		P.ton("schwert")
		A.warte(k, 0.55)
		arm(-40, 0.3)
	end
	local function welle()
		local i = drauf()
		local a = math.atan2(b.p[1] - i[1], b.p[3] - i[3])
		local nach = drin(i[1] + math.sin(a) * 7, i[3] + math.cos(a) * 7)
		arm(-160, 0.4)
		P.ton("hauch")
		flug(nach, 0.85, 9)
		arm(20, 0.1)
		local mal = phase() + 1
		for j = 0, mal - 1 do
			if k.ende then
				return
			end
			ringwelle(19 + phase() * 2)
			A.warte(k, 0.78)
		end
		arm(-40, 0.3)
		A.warte(k, 0.5)
	end
	local function regen()
		arm(-170, 0.4)
		P.ton("wirbel")
		P.puff({ b.p[1], b.p[2] + 8, b.p[3] }, "strich", 24, "#ff6a4a")
		local mal = 5 + phase() * 2
		for j = 0, mal - 1 do
			if k.ende then
				return
			end
			local i = drauf()
			local nah = j % 2 == 0
			local w = math.random() * 6.2832
			local r = if nah then 0 else 4 + math.random() * 8
			kreis(drin(i[1] + math.cos(w) * r, i[3] + math.sin(w) * r), 4.1, T[phase() + 1] + 0.1)
			A.warte(k, 0.36 - phase() * 0.04)
		end
		A.warte(k, T[phase() + 1] + 0.2)
		arm(-40, 0.3)
	end
	local function sturm()
		-- rast in gerader Linie durch den Kreis
		local i = drauf()
		local a = math.atan2(i[1] - b.p[1], i[3] - b.p[3])
		local sx = math.sin(a)
		local sz = math.cos(a)
		local von = b.p
		local nach = drin(von[1] + sx * 40, von[3] + sz * 40)
		local w = P.ding("warnbahn", { von[1] + sx * 21, M[2] + 0.1, von[3] + sz * 21 }, a / RAD)
		local da = true
		A.rest(k, function()
			if da then
				P.dingWeg(w)
			end
		end)
		b.schlaf = true
		b.ry = a / RAD
		arm(-120, 0.3)
		P.ton("hauch")
		A.warte(k, T[phase() + 1] - 0.05)
		da = false
		P.dingWeg(w)
		if k.ende then
			return
		end
		P.ton("schwert")
		arm(0, 0.1)
		local t = 0
		local traf = false
		while t < 0.34 and not k.ende do
			t += task.wait(0)
			local e = math.min(1, t / 0.34)
			b.p = { H.zwischen(von[1], nach[1], e), M[2], H.zwischen(von[3], nach[3], e) }
			P.puff({ b.p[1], b.p[2] + 3, b.p[3] }, "strich", 4, "#5ab8ff")
			local p = P.ich()
			local dx = p[1] - von[1]
			local dz = p[3] - von[3]
			local quer = math.abs(dx * sz - dz * sx)
			if not traf and quer < 3.4 and H.flach(p, b.p) < 6 and p[2] < M[2] + 6 then
				traf = true
				getroffen({ b.p[1] - sx * 3, b.p[2], b.p[3] - sz * 3 })
			end
		end
		b.schlaf = false
		arm(-40, 0.3)
		A.warte(k, 0.55)
	end
	local function knien()
		b.schlaf = true
		local dauer = ({ 4.2, 3.7, 3.3 })[phase() + 1]
		local t = 0
		local mal = 0
		P.ton("klack")
		P.dingFarbe(boss, "#ffe08a")
		P.puff({ b.p[1], b.p[2] + 5, b.p[3] }, "rauch", 16)
		local r = A.ding(k, "zielkreis", { b.p[1], M[2] + 0.15, b.p[3] }, 0, 1.5)
		P.dingFarbe(r, "#8dffcb")
		K.hinweis("Sie kniet! Lauf hin und schlag zu!", "#8dffcb")
		z.ziel = Z.ziel({ b.p[1], b.p[2] + 1, b.p[3] }, 9, "Zuschlagen", function()
			if z.schlag > 0 or k.ende or mal >= 2 then
				return
			end
			z.schlag = 0.55
			mal += 1
			k.zahl += 1
			b.hell = 1
			P.geste("schlag")
			P.ton("schwert")
			P.puff({ b.p[1], b.p[2] + 4, b.p[3] }, "strich", 26)
			P.puff({ b.p[1], b.p[2] + 4, b.p[3] }, "gold", 30)
			P.puff({ b.p[1], b.p[2] + 4, b.p[3] }, "ring", 1, "#8dffcb")
			P.wackel(0.35, 0.3)
			K.blitz("#ffffff", 0.25, 0.2)
			K.questWerte()
			if k.zahl == k.ziel - 1 then
				K.hinweis("Nur noch ein Treffer!", "#ffd27a")
			end
		end)
		while t < dauer and not k.ende and mal < 2 and k.zahl < k.ziel do
			t += task.wait(0)
			b.neig = 26 * math.min(1, t * 5)
			b.hoehe = -1.5 * math.min(1, t * 5)
		end
		if z.ziel then
			Z.zielWeg(z.ziel)
		end
		z.ziel = nil
		P.dingWeg(r)
		A.warte(k, 0.3)
		b.neig = 0
		b.hoehe = 0
		b.schlaf = false
		P.dingFarbe(boss, "#5ab8ff")
		if k.zahl < k.ziel and not k.ende then
			P.ton("bruell", { hoehe = 0.8 })
			P.licht(15, 1.1 + phase() * 0.4)
			local c = b.p
			local i = P.ich()
			if H.flach(i, c) < 9 then
				local a = math.atan2(i[1] - c[1], i[3] - c[3])
				P.stoss({ math.sin(a) * 34, 30, math.cos(a) * 34 })
			end
			P.puff({ c[1], c[2] + 3, c[3] }, "welle", 1, "#5ab8ff")
			A.warte(k, 0.8)
		end
	end
	local folge = { hieb, welle, sturm, regen }
	local nr = 0
	A.warte(k, 0.5)
	while not k.ende and k.zahl < k.ziel do
		local mal = 2 + phase()
		for j = 0, mal - 1 do
			if k.ende then
				break
			end
			local f = folge[nr % 4 + 1]
			nr += 1
			f()
			A.warte(k, 0.35 - phase() * 0.1)
		end
		if not k.ende then
			knien()
		end
	end
	if k.ende then
		return
	end -- Sieg: Die Rüstung verneigt sich und löst sich auf
	b.schlaf = true
	P.ton("gong")
	P.animiere(0.8, function(t) b.neig = 34 * H.glatt(t / 0.8) end)
	A.warte(k, 1.1)
	for i = 0, 5 do
		P.puff({ b.p[1], b.p[2] + 1 + i, b.p[3] }, "jade", 16, "#8fd8ff")
		P.puff({ b.p[1], b.p[2] + 1 + i, b.p[3] }, "gold", 10)
		task.wait(0.1)
	end
	P.dingZeige(boss, false)
	P.puff({ b.p[1], b.p[2] + 4, b.p[3] }, "welle", 1, "#8fd8ff")
	A.beende(k, true)
end

return {
	jagd = jagd,
	lilien = lilien,
	duell = duell,
}
`,

'Gemeinsam/Kern/Abgleich': `-- Übernimmt die Werte aus „Einstellungen“ und die Waren von der Webseite in die Spieldaten.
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
`,

'Gemeinsam/Kern/Ablauf': `-- Der rote Faden: Ankunft, Gespräche, Quests, Fortschritt, Licht, Tor
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local R = require(script.Parent.Regeln)
local B = require(script.Parent.Teile)
local K = require(script.Parent.Kopf)
local Z = require(script.Parent.Ziele)
local A = require(script.Parent.Aufgabe)
local F = require(script.Parent.Fenster)
local E = require(script.Parent.Enthuellung)
local G = require(script.Parent.Gespraech)
local T = require(script.Parent.Tempel)
local Suchen = require(script.Parent.Suchen)
local Raetsel = require(script.Parent.Raetsel)
local Proben = require(script.Parent.Proben)
local Abenteuer = require(script.Parent.Abenteuer)
local Laufen = require(script.Parent.Laufen)
local Kompass = require(script.Parent.Kompass)
local Gebiete = require(script.Parent.Gebiete)
local Karte = require(script.Parent.Karte)
local M_Sitzung = require(script.Parent.Sitzung)
local S, frage, sperre, frei, beiAenderung = M_Sitzung.S, M_Sitzung.frage, M_Sitzung.sperre, M_Sitzung.frei, M_Sitzung.beiAenderung

local wegEnde, geschafft, merke, start
local C = B.C
local V = B.V
local RAD = 0.0174533
local L = { stufe = 0, koepfe = {}, schilder = {}, weg = nil, heim = false }
local SPIELE = {
	lichter = Suchen.lichter,
	scherben = Suchen.scherben,
	perlen = Suchen.perlen,
	glocken = Suchen.glocken,
	schwaenze = Suchen.schwaenze,
	lied = Raetsel.lied,
	siegel = Raetsel.siegel,
	wasser = Raetsel.wasser,
	gedicht = Raetsel.gedicht,
	masken = Raetsel.masken,
	daecher = Proben.daecher,
	iaido = Proben.iaido,
	fische = Proben.fische,
	trommel = Proben.trommel,
	schatten = Proben.schatten,
	jagd = Abenteuer.jagd,
	lilien = Abenteuer.lilien,
	duell = Abenteuer.duell,
}
local FERN = { lied = "lied", iaido = "hof", gedicht = "glocken" } -- Quests, die nicht am Stand stattfinden
-- ── Licht und Stimmung folgen den fertigen Ständen ──
local function zielstufe() return if S.stand.tor then 6 else R.fertigeGeber(S.stand) end
local function lichter()
	H.jedes(D.GEBER, function(g, i)
		local an = R.geberFertig(S.stand, g)
		P.licht(i + 1, if an then 1 else 0.22)
		P.licht(24 + i, if S.stand.tor then 1 else if an then 0.8 else 0.1)
	end)
	P.licht(30, 0.25 + 0.75 * math.min(1, zielstufe() / 5))
	for i = 0, 4 do
		P.licht(8 + i, 0.5)
	end
	P.licht(15, 0.75)
end
local function stimmungWechseln(dauer)
	local von = L.stufe
	local z = zielstufe()
	if z == von then
		return
	end
	L.stufe = z
	P.musik(if z >= 6 then 3 else if z >= 3 then 2 else 1)
	P.animiere(dauer, function(t) P.stimmung(H.zwischen(von, z, H.glatt(t / dauer))) end)
end
-- ── Namensschilder und Blicke ──
local function schild(p, i)
	local q = P.punkt(p.id)
	local k = P.schwebe({ q[1], q[2] + (if p.id == "laden" then 7.4 else 7.2), q[3] }, 220, 104, 62)
	H.setzeFeld(L.schilder, p.id, k)
	local kopf = if p.id == "laden" then "ponta:kopf" else p.id .. ":kopf"
	table.insert(L.koepfe, {
		p = q,
		name = kopf,
		arm = if p.id == "laden" then "ponta:armR" else p.id .. ":armR",
		ry = 0,
		rx = 0,
		wink = 0,
		nah = false,
		n = i,
	})
end
local function schilderZeichnen()
	local function zeichne(p, marke, hex, voll)
		local k = L.schilder[p.id]
		if not k then
			return
		end
		P.leere(k)
		B.text(p.name, 27, { Size = P.ud(1, 0, 0, 30), Position = P.ud(0, 0, 1, -50), Font = "titel", TextColor3 = C.goldH, Parent = k }, { B.strich(C.lack0, 3) })
		B.text(p.titel, 15, { Size = P.ud(1, 0, 0, 18), Position = P.ud(0, 0, 1, -20), Font = "dick", Parent = k }, { B.strich(C.lack0, 2) })
		if marke ~= "" then
			local m = B.rahmen({ Size = P.o(44, 44), Position = P.ud(0.5, 0, 0, 24), AnchorPoint = P.v2(0.5, 0.5), Parent = k }, {
				P.E("Frame", {
					Size = P.o(34, 34),
					Position = P.ud(0.5, 0, 0.5, 0),
					AnchorPoint = P.v2(0.5, 0.5),
					Rotation = 45,
					BackgroundColor3 = C.weiss,
					BorderSizePixel = 0,
				}, { B.ecke(7), B.verlauf(if voll then V.jade else V.goldRuhig, 45), B.strich(C.lack0, 2.5) }),
				B.text(marke, 27, { Size = P.ud(1, 0, 1, -2), Font = if marke == "!" then "dick" else "kanji", TextColor3 = C.lack0, ZIndex = 3 }),
			})
			if hex == "" then
				P.weg(m)
			end
		end
	end
	for _, g in ipairs(D.ALLE) do
		zeichne(g, if R.geberFertig(S.stand, g) then "達" else "!", g.farbe, R.geberFertig(S.stand, g))
	end
	zeichne(D.HAENDLER, "翡", "#38c793", true)
	zeichne(D.MIKO, if S.stand.tor then "龍" else "", "#38f0a8", true)
end
-- Figuren schauen den Spieler an und winken zur Begrüßung
local function blicke()
	P.jedesBild(function(dt)
		local ich = P.ich()
		local f = math.min(1, dt * 5)
		for _, k in ipairs(L.koepfe) do
			local dx = ich[1] - k.p[1]
			local dz = ich[3] - k.p[3]
			local ab = H.hypot(dx, dz)
			if ab > 60 then
				continue
			end
			local ry = 0
			local rx = 0
			if ab < 17 then
				ry = H.klemme(H.rest(math.atan2(dx, dz) / RAD - k.p[4] + 180, 360) - 180, -62, 62)
				rx = H.klemme(-(ich[2] - k.p[2]) * 3, -16, 12)
				if not k.nah then
					k.nah = true
					k.wink = 1.7
				end
			elseif ab > 30 then
				k.nah = false
			end
			k.ry += (ry - k.ry) * f
			k.rx += (rx - k.rx) * f
			P.gruppe(k.name, { 0, 0, 0, k.rx, k.ry, 0 })
			if k.wink > 0 then
				k.wink -= dt
				local e = math.sin(math.min(1, k.wink / 1.7) * 3.14)
				if k.wink <= 0 then
					P.gruppe(k.arm, nil)
				else
					P.gruppe(k.arm, { 0, 0, 0, -140 * e, 0, -14 + math.sin(k.wink * 13) * 20 * e })
				end
			end
		end
	end)
end
-- ── Wegweiser ── Lichtsäule am Ziel und Entfernung am unteren Rand
local function leite(p, text, hex)
	if hex == nil then hex = "#ffd27a" end
	wegEnde()
	Kompass.ziel(p, hex)
	local d = P.ding("lichtsaeule", { p[1], p[2], p[3] })
	P.dingFarbe(d, hex)
	local g = P.gui("Weg", 7)
	local t = P.E("Frame", {
		AutomaticSize = "X",
		Size = P.o(0, 40),
		Position = P.ud(0.5, 0, 1, if P.schirm().art == "hoch" then -250 else -112),
		AnchorPoint = P.v2(0.5, 1),
		BackgroundColor3 = C.weiss,
		BorderSizePixel = 0,
		Parent = g,
	}, {
		B.ecke(20),
		B.verlauf(V.lack, 90),
		B.strich(P.farbe(hex), 1.5, 0.3),
		B.rand(16, 0, 16, 0),
		B.liste(8, { quer = true, y = "Center" }),
	})
	B.raute(11, P.farbe(hex), { LayoutOrder = 1, Parent = t })
	local s = B.text(text, 19, { AutomaticSize = "X", Size = P.o(0, 40), Font = "dick", LayoutOrder = 2, Parent = t })
	local w = { d = d, g = g, bild = nil }
	local n = 0
	w.bild = P.jedesBild(function(dt)
		n -= dt
		if n > 0 then
			return
		end
		n = 0.2
		local ab = H.flach(P.ich(), p)
		s.Text = text .. " · " .. math.floor(ab) .. " Studs"
		g.Visible = frei()
		if ab < 9 then
			wegEnde()
		end
	end)
	L.weg = w
end
function wegEnde()
	local w = L.weg
	if not w then
		return
	end
	L.weg = nil
	Kompass.ziel(nil)
	P.trenne(w.bild)
	P.dingWeg(w.d)
	P.weg(w.g)
end
-- ── Quest spielen ──
-- Tafel mit zwei Knöpfen; liefert true, wenn der erste gedrückt wurde
local function entscheide(titel, kanji, text, ja, nein)
	local w = -1
	local g = P.gui("Ergebnis", 32)
	P.fange(g)
	sperre(true)
	local a = P.schirm()
	local hoch = a.art == "hoch"
	local b = if hoch then 372 else 600
	local h = if hoch then 300 else 280
	local s = math.min(a.b * 0.95 / b, a.h * 0.8 / h, 1.15)
	local sk = B.skaliert(s * 0.8)
	local t = B.tafel(b, h, { Position = P.ud(0.5, 0, 0.5, 0), AnchorPoint = P.v2(0.5, 0.5), Parent = g }, {
		sk,
		B.titelschild(titel, kanji, math.min(b - 30, 520)),
		B.text(text, if hoch then 21 else 24, { Size = P.ud(1, -60, 0, 110), Position = P.o(30, 54), TextWrapped = true }),
	})
	local r = B.rahmen({ Size = P.ud(1, 0, 0, 62), Position = P.ud(0, 0, 1, -92), Parent = t }, { B.liste(14, { quer = true, x = "Center" }) })
	B.knopf(ja, if hoch then 180 else 220, 60, "jade", function() w = 1 end, { LayoutOrder = 1, Parent = r })
	B.knopf(nein, if hoch then 150 else 190, 60, "dunkel", function() w = 0 end, { LayoutOrder = 2, Parent = r })
	P.tween(sk, { Scale = s }, 0.3, "Back")
	local ta = P.aufTaste(function(n, an)
		if an and (n == "E" or n == "Ja") then
			w = 1
		end
		if an and n == "Weg" then
			w = 0
		end
	end)
	while w < 0 do
		task.wait(0)
	end
	P.tasteWeg(ta)
	P.weg(g)
	sperre(false)
	return w == 1
end
local function spiele(g, q)
	if S.quest then
		S.quest.abbruch()
		while S.quest do
			task.wait(0)
		end
	end
	wegEnde()
	local fern = FERN[q.id]
	if fern then
		local p = P.punkt(fern)
		local k = A.neu(g, q, 0)
		S.quest = k
		K.questAnzeige()
		local z = A.ding(k, "zielkreis", p)
		local l = A.ding(k, "lichtsaeule", p)
		P.dingFarbe(z, g.farbe)
		P.dingFarbe(l, g.farbe)
		while not k.ende and not (frei() and H.flach(P.ich(), p) < 4.4) do
			task.wait(0)
		end
		A.raeume(k)
		S.quest = nil
		K.questAnzeige()
		if k.ende then
			return
		end
	end
	local nochmal = true
	while nochmal do
		nochmal = false
		local r = frage("starte", { id = q.id })
		if not r.ok then
			K.hinweis(r.grund, "#ff6a4e")
			P.ton("falsch")
			return
		end
		local k = A.neu(g, q, r.saat)
		if q.art == "suche" then
			k.ziel = q.ziel
		end
		S.quest = k
		K.questAnzeige()
		if q.art == "suche" then
			P.lauf(function() K.banner(q.titel, q.kurz, K.ARTEN[q.art].zeichen, K.ARTEN[q.art].farbe, 1.3) end)
		end
		local spiel = SPIELE[q.id]
		spiel(k)
		if not k.ende then
			A.beende(k, false, "Abgebrochen.")
		end
		A.raeume(k)
		S.quest = nil
		K.questAnzeige()
		if k.ok then
			local e = frage("fertig", { id = q.id, werte = k.werte, guete = A.guete(k) })
			if not e.ok then
				K.hinweis(e.grund, "#ff6a4e")
				P.ton("falsch")
			else
				geschafft(g, q, e)
			end
		else
			frage("abbruch")
			if k.grund == "Quest abgebrochen." then
				K.hinweis(k.grund)
				P.ton("zu")
			else
				P.ton("falsch")
				nochmal = entscheide("Noch nicht geschafft", "試", k.grund, "Noch einmal", "Später")
			end
		end
	end
end
function geschafft(g, q, r)
	E.questFertig(g, q, r)
	if not r.muenze then
		schilderZeichnen()
		if g.muenze == nil and r.erst then
			G.auf(g)
			G.sage(g.fertig, true)
			G.zu()
		end
		return
	end
	local vor = P.punkt(g.id .. ":vor") -- zurück an den Stand
	if H.flach(P.ich(), vor) > 14 then
		sperre(true)
		K.tueren(true, g.kanji)
		P.versetze(vor, vor[4])
		task.wait(0.2)
		K.tueren(false)
		sperre(false)
	end
	G.auf(g)
	G.sage(g.fertig, true)
	G.zu()
	E.neueMuenze(r.muenze)
	schilderZeichnen()
	local n = R.fertigeGeber(S.stand)
	lichter()
	stimmungWechseln(4)
	P.ton("laternen")
	K.banner("Siegel " .. n .. " von 5", if n < 5 then "Es wird dunkler. Am Tor leuchtet ein neues Siegel." else "Alle Siegel leuchten. Das Tor zum Tempel wartet auf dich!", g.kanji, g.farbe, 1.9)
	if n >= 5 then
		leite(P.punkt("siegeltor"), "Zum Siegeltor", "#38f0a8")
	end
end
-- ── Gespräche ──
local function erst(id) return S.stand.gesehen[id] == nil end
local function sprich(g)
	G.auf(g)
	local da = R.geberFertig(S.stand, g)
	local neu = erst(g.id)
	if neu then
		P.lauf(function() merke(g.id) end)
	end
	G.sage(if da then g.ende else if neu then g.gruss else g.wieder)
	local start = nil
	while not start do
		local w = G.waehle({ { text = "Tschüss", art = "dunkel" } }, true)
		if w >= 10 then
			break
		end
		local q = g.quests[w + 1]
		G.sage(q.text)
		local a = G.waehle({ { text = "Annehmen", art = "jade" }, { text = "Zurück", art = "dunkel" } })
		if a == 10 then
			start = q
		else
			G.sage("Kein Problem. Such dir etwas anderes aus.")
		end
	end
	G.zu()
	if start then
		spiele(g, start)
	end
end
function merke(id)
	frage("gesehen", { id = id })
end
local function handel()
	local h = D.HAENDLER
	if erst("laden") then
		P.lauf(function() merke("laden") end)
		G.auf(h)
		G.sage(h.gruss)
		G.waehle({ { text = "Zeig her!", art = "jade" } })
		G.zu()
	end
	F.laden()
end
local function priesterin()
	local m = D.MIKO
	local voll = R.gabenZahl(S.stand) >= 5
	local frei1 = R.ritualFrei(S.stand, S.tag)
	local neu = erst("miko")
	G.auf(m)
	if neu then
		P.lauf(function() merke("miko") end)
	end
	G.sage(if not frei1 then m.ende else if voll then m.bereit else if neu then m.gruss else m.wieder)
	local w = 0
	if voll and frei1 then
		w = G.waehle({ { text = "Zum Ritual", art = "jade" }, { text = "Später", art = "dunkel" } })
	else
		local f = H.nur(D.GABEN, function(g) return S.stand.gaben[g.id] == nil end)
		w = G.waehle(if #f > 0 then { { text = "Gib mir einen Tipp", art = "gold" }, { text = "Danke", art = "dunkel" } } else { { text = "Danke", art = "dunkel" } })
		if w == 10 and #f > 0 then
			local g = f[1]
			G.sage(g.name .. ": " .. g.kurz, true)
			T.zeige(g)
		end
		w = 0
	end
	G.zu()
	if w == 10 and voll then
		T.ritual()
	end
end
-- ── Ankunft ── Flug durch das Dorf, danach steht der Spieler am Tor
local function ankunft()
	sperre(true)
	P.namenAn(false)
	P.zeigeIch(false)
	local hoch = P.schirm().art == "hoch"
	local z = { weg = false }
	local g = P.gui("Titel", 44)
	P.fange(g)
	local kn = P.E("TextButton", {
		Name = "Weiter",
		Text = "",
		Size = P.ud(1, 0, 1, 0),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		AutoButtonColor = false,
		Parent = g,
	})
	P.klick(kn, function() z.weg = true end)
	local ta = P.aufTaste(function(n, an)
		if an and (n == "E" or n == "Leer" or n == "Ja" or n == "Weg") then
			z.weg = true
		end
	end)
	local function warte(s)
		local t = P.jetzt()
		while not z.weg and P.jetzt() - t < s do
			task.wait(0)
		end
	end
	P.kameraFahrt({ 0, 34, 214 }, { 0, 14, 90 }, 0, "Linear", 58)
	task.wait(0.2)
	P.musik(1)
	K.tueren(false)
	P.kameraFahrt({ 0, 17, 118 }, { 0, 15, 10 }, 4.6, "Sine", 60)
	warte(1.1)
	local a = P.schirm()
	local s = if hoch then a.b / 400 else H.klemme(math.min(a.h / 700, a.b / 1100), 0.55, 1.35)
	local l = P.E("CanvasGroup", {
		Size = P.o(if hoch then 390 else 1000, 470),
		Position = P.ud(0.5, 0, 0.42, 0),
		AnchorPoint = P.v2(0.5, 0.5),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		GroupTransparency = 1,
		Parent = g,
	}, {
		B.skaliert(s),
		B.schein(if hoch then 330 else 420, C.rot, 0.1, { Position = P.ud(0.5, 0, 0, 210) }),
		B.text(D.EVENT.kanji, if hoch then 104 else 150, { Size = P.ud(1, 0, 0, 170), Position = P.o(0, 120), Font = "kanji", TextColor3 = C.papier }, { B.strich(C.rotD, 4) }),
		B.goldtext(D.EVENT.name, if hoch then 76 else 116, { Size = P.ud(1, 0, 0, 120), Position = P.o(0, 282) }),
		B.trenner(if hoch then 300 else 460, { Position = P.ud(0.5, 0, 0, 402), AnchorPoint = P.v2(0.5, 0) }),
		B.text(D.EVENT.untertitel, if hoch then 23 else 31, { Size = P.ud(1, 0, 0, 36), Position = P.o(0, 418) }, { B.strich(C.lack0, 2.5) }),
	})
	P.tween(l, { GroupTransparency = 0 }, 0.9)
	P.ton("gong")
	warte(3.3)
	P.tween(l, { GroupTransparency = 1 }, 0.5)
	if not z.weg then
		P.kameraFahrt({ -22, 30, 34 }, { 0, 26, -80 }, 3.6, "Sine", 60)
		warte(2.9)
	end
	if not z.weg then
		P.kameraFahrt({ 0, 40, -20 }, { 0, 56, -200 }, 3.6, "Sine", 56)
		warte(3.5)
	end
	P.tasteWeg(ta)
	P.weg(g)
	local st = P.punkt("start")
	P.versetze(st, st[4])
	P.zeigeIch(true)
	P.kameraHinter(st[4])
	P.kameraFrei(if z.weg then 0.5 else 1.6)
	task.wait(if z.weg then 0.5 else 1.5)
	P.namenAn(true)
	sperre(false)
	if erst("intro") then
		P.lauf(function() merke("intro") end)
	end
end
local function tippZeigen()
	if S.stand.tor or S.quest then
		return
	end
	local o = H.finde(D.GEBER, function(g) return not R.geberFertig(S.stand, g) end)
	if R.fertigeGeber(S.stand) >= 5 then
		leite(P.punkt("siegeltor"), "Zum Siegeltor", "#38f0a8")
	elseif o then
		leite(P.punkt(o.id .. ":vor"), "Zu " .. o.name, o.farbe)
	end
end
-- ── Schnellreise ── hinter den Türen; der Server prüft, ob der Ort schon entdeckt ist
local function reise(o)
	if S.quest then
		K.hinweis("Beende zuerst deine Quest.", "#ff6a4e")
		P.ton("falsch")
		return
	end
	if not frei() then
		return
	end
	sperre(true)
	wegEnde()
	K.tueren(true, o.kanji)
	local r = frage("reise", { id = o.id })
	if r.ok then
		local p = P.punkt(o.punkt)
		P.versetze(p, p[4])
		P.kameraHinter(p[4])
		task.wait(0.35)
	end
	K.tueren(false)
	sperre(false)
	if r.ok then
		local i = P.ich()
		P.puff({ i[1], i[2] + 1, i[3] }, "ring", 1, o.farbe)
		P.puff({ i[1], i[2] + 2, i[3] }, "gold", 24, o.farbe)
		K.hinweis("Willkommen: " .. o.name, o.farbe)
	else
		K.hinweis(r.grund, "#ff6a4e")
		P.ton("falsch")
	end
end
-- Heimweg: nur in Roblox, dort bringt er zurück zum Portal
local function heimfrage()
	if L.heim or not frei() then
		return
	end
	L.heim = true
	local ja = entscheide("Zurück nach Hause?", "帰", "Alles, was du geschafft hast, bleibt gespeichert. Eine laufende Quest bricht ab.", "Nach Hause", "Hierbleiben")
	L.heim = false
	local weg = P.heimweg()
	if ja and weg then
		weg()
	end
end
function start(kurz)
	if kurz == nil then kurz = false end
	if P.heimweg() then
		K.oeffne.heim = function() P.lauf(function() heimfrage() end) end
	end
	frage("stand")
	Kompass.bau()
	K.oeffne.karte = function() Karte.auf() end
	K.bau()
	Laufen.bau()
	Karte.los.reise = function(o) P.lauf(function() reise(o) end) end
	Karte.los.leite = function(o)
		if o.tor == true and not S.stand.tor then
			leite(P.punkt("siegeltor"), "Zum Siegeltor", o.farbe)
		else
			leite(P.punkt(o.punkt), if R.erreichbar(S.stand, o) then "Weg: " .. o.name else "Zum unbekannten Ort", o.farbe)
		end
	end
	K.U.zahl = S.stand.jade
	K.frisch()
	if P.lebt(K.U.jade) then
		K.U.jade.Text = H.tausender(S.stand.jade)
	end
	Z.start()
	K.oeffne.buch = function() F.questbuch() end
	K.oeffne.sammlung = function() F.sammlung() end
	F.hin.leite = function(g, q)
		if S.quest then
			S.quest.abbruch()
		end
		leite(P.punkt(g.id .. ":vor"), "Zu " .. g.name .. ": " .. q.titel, g.farbe)
	end
	P.aufTaste(function(n, an)
		if an and frei() then
			if n == "J" then
				F.questbuch()
			elseif n == "M" then
				F.sammlung()
			elseif n == "K" then
				Karte.auf()
			elseif n == "H" and K.oeffne.heim then
				K.oeffne.heim()
			end
		end
	end)
	H.jedes(D.ALLE, function(g, i)
		schild(g, if i < 5 then i else i + 2)
		local p = P.punkt(g.id .. ":vor")
		Z.ziel({ p[1], p[2] + 1, p[3] }, 9, "Mit " .. g.name .. " sprechen", function() P.lauf(function() sprich(g) end) end)
	end)
	schild(D.HAENDLER, 5)
	schild(D.MIKO, 6)
	local la = P.punkt("laden:vor")
	Z.ziel({ la[1], la[2] + 1, la[3] }, 9, "Jade-Laden öffnen", function() P.lauf(function() handel() end) end)
	local mi = P.punkt("miko:vor")
	Z.ziel({ mi[1], mi[2] + 1, mi[3] }, 8, "Mit Sayo sprechen", function() P.lauf(function() priesterin() end) end)
	if K.oeffne.heim then
		local t = P.punkt("tor")
		Z.ziel({ t[1], t[2] + 1, t[3] }, 11, "Zurück nach Hause", function() P.lauf(function() heimfrage() end) end)
	end
	local to = P.punkt("siegeltor")
	Z.ziel({ to[1], to[2], to[3] }, 13, "Siegel einsetzen", function()
		if R.fertigeGeber(S.stand) < 5 then
			K.hinweis("Dir fehlen noch " .. 5 - R.fertigeGeber(S.stand) .. " Siegel. Hilf den Meistern an den Ständen!", "#ffd27a")
			P.ton("falsch")
		else
			wegEnde()
			P.lauf(function() T.torZeremonie(function()
				schilderZeichnen()
				stimmungWechseln(3)
				leite(P.punkt("miko:vor"), "Zu Sayo, der Priesterin", "#8dffcb")
			end) end)
		end
	end, function() return not S.stand.tor end)
	L.stufe = zielstufe()
	P.stimmung(L.stufe)
	lichter()
	if S.stand.tor then
		T.torOffen()
	end
	T.bau()
	Gebiete.bau()
	schilderZeichnen()
	blicke()
	P.beiSturz(function()
		K.hinweis("Die Wolken haben dich zurückgetragen.", "#cfe8ff")
		P.ton("hauch")
	end)
	if kurz then
		local st = P.punkt("start")
		P.versetze(st, st[4])
		P.kameraFrei(0)
		P.musik(if L.stufe >= 6 then 3 else if L.stufe >= 3 then 2 else 1)
		K.tueren(false)
		sperre(true)
		sperre(false)
	else
		ankunft()
	end
	if not S.quest then
		tippZeigen()
	end
end
-- Nach einem Sprung im Vorschau-Menü alles an den neuen Stand anpassen
local function angleichen()
	L.stufe = zielstufe()
	P.stimmung(L.stufe)
	lichter()
	schilderZeichnen()
	K.frisch()
	P.musik(if L.stufe >= 6 then 3 else if L.stufe >= 3 then 2 else 1)
	if S.stand.tor then
		T.torOffen()
	end
	wegEnde()
end

return {
	leite = leite,
	wegEnde = wegEnde,
	spiele = spiele,
	geschafft = geschafft,
	sprich = sprich,
	start = start,
	angleichen = angleichen,
}
`,

'Gemeinsam/Kern/Aufgabe': `-- Gerüst für eine laufende Quest: merkt sich alles, was am Ende wieder verschwinden muss
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local B = require(script.Parent.Teile)
local K = require(script.Parent.Kopf)
local Laufen = require(script.Parent.Laufen)
local M_Sitzung = require(script.Parent.Sitzung)
local frage = M_Sitzung.frage

local beende, melde
local function neu(g, q, saat)
	local k = {
		g = g,
		q = q,
		id = q.id,
		saat = saat,
		ende = false,
		ok = false,
		grund = "",
		werte = nil,
		reste = {},
		text = q.kurz,
		zahl = 0,
		seit = P.jetzt(),
	}
	k.abbruch = function() beende(k, false, "Quest abgebrochen.") end
	return k
end
function beende(k, ok, grund)
	if grund == nil then grund = "" end
	if k.ende then
		return
	end
	k.ende = true
	k.ok = ok
	k.grund = grund
end
local function rest(k, fn)
	table.insert(k.reste, fn)
end
local function raeume(k)
	local l = k.reste
	k.reste = {}
	for _, f in ipairs(l) do
		f()
	end
end
local function ding(k, name, p, ry, s)
	if ry == nil then ry = 0 end
	if s == nil then s = 1 end
	local d = P.ding(name, p, ry, s)
	table.insert(k.reste, function() P.dingWeg(d) end)
	return d
end
local function bild(k, fn)
	local h = P.jedesBild(function(dt)
		if not k.ende then
			fn(dt)
		end
	end)
	table.insert(k.reste, function() P.trenne(h) end)
end
local function taste(k, fn)
	local h = P.aufTaste(function(n, an)
		if not k.ende then
			fn(n, an)
		end
	end)
	table.insert(k.reste, function() P.tasteWeg(h) end)
end
local function gui(k, name, ebene)
	if ebene == nil then ebene = 8 end
	local g = P.gui(name, ebene)
	table.insert(k.reste, function() P.weg(g) end)
	return g
end
local function warte(k, s)
	local t = P.jetzt()
	while not k.ende and P.jetzt() - t < s do
		task.wait(0)
	end
end
-- Fund beim Server melden; zählt erst, wenn er ihn bestätigt
local function fund(k, nr, p, hex)
	P.puff(p, "gold", 22, nil)
	P.puff(p, "ring", 1, hex)
	P.puff(p, "stern", 6)
	P.ton("fund", { stufe = k.zahl })
	k.zahl += 1
	k.letzter = P.jetzt()
	K.questWerte()
	P.lauf(function() melde(k, nr) end)
end
function melde(k, nr)
	local r = frage("fund", { id = k.id, nr = nr })
	if not r.ok then
		k.zahl -= 1
		K.questWerte()
		K.hinweis(r.grund, "#ff6a4e")
	end
end
-- Runder Knopf unten rechts (Schleichen, Geisterblick …). an(true/false) schaltet um; liefert { setze }
local function schalter(k, zeichen, name, taste_, hex, fn)
	local g = gui(k, "Schalter", 9)
	local z = { an = false }
	local bau = nil
	local function zeichne()
		P.leere(g)
		local a = P.schirm()
		local s = if a.art == "gross" then 1 else 0.86
		local sk = B.skaliert(s)
		local d = 84
		local f = P.farbe(hex)
		local t = P.E("TextButton", {
			Name = name,
			Text = "",
			Size = P.o(d, d),
			Position = if a.touch then P.ud(1, -24, 1, -142 * s) else P.ud(1, -52, 1, -58),
			AnchorPoint = P.v2(1, 1),
			BackgroundColor3 = B.C.weiss,
			BorderSizePixel = 0,
			AutoButtonColor = false,
			Parent = g,
		}, {
			B.kreis(),
			B.verlauf(if z.an then P.verlauf({ { 0, H.mischfarbe(hex, "#ffffff", 0.3) }, { 1, H.mischfarbe(hex, "#0b0710", 0.45) } }) else B.V.lack, 90),
			B.strich(if z.an then B.C.weiss else f, 3, 0, if z.an then B.V.gold else nil),
			B.text(zeichen, 50, { Size = P.ud(1, 0, 1, -4), Font = "kanji", TextColor3 = if z.an then B.C.weiss else f }),
			sk,
		})
		B.text(if a.touch then name else name .. " [" .. taste_ .. "]", if a.touch then 20 else 17, { Size = P.o(170, 22), Position = P.ud(0.5, 0, 1, 5), AnchorPoint = P.v2(0.5, 0), Font = "dick", Parent = t }, { B.strich(B.C.lack0, 2) })
		P.klick(t, function() z.um() end)
	end
	z.setze = function(an)
		if z.an ~= an then
			z.an = an
			fn(an)
			zeichne()
		end
	end
	z.um = function()
		if not k.ende then
			z.setze(not z.an)
		end
	end
	bau = P.beiGroesse(zeichne)
	rest(k, function() P.ohneGroesse(bau) end)
	taste(k, function(n, an)
		if an and n == taste_ then
			z.um()
		end
	end)
	return z
end
-- Bei manchen Quests zählt das gewohnte Tempo
local function ohneSprint(k)
	Laufen.verbiete(true)
	rest(k, function() Laufen.verbiete(false) end)
end
-- Drei Sterne nach verlorenen Leben: keins, eins, mehr
local function guete(k)
	if k.guete ~= nil then
		return k.guete
	end
	if k.leben == nil then
		return 1
	end
	local weg = k.lebenMax - k.leben
	return if weg <= 0 then 3 else if weg == 1 then 2 else 1
end
-- Leises Gehen für Glühwürmchen und Oni
local function schleichen(k)
	ohneSprint(k)
	rest(k, function() Laufen.tempo(18) end)
	return schalter(k, "忍", "Schleichen", "Umschalt", "#8dffcb", function(an)
		Laufen.tempo(if an then 8 else 18)
		P.ton(if an then "leise" else "klick")
	end)
end
-- Lichtsäule als Hilfe, wenn lange nichts gefunden wurde
local function hilfe(k, orte, da)
	local s = nil
	local bis = 0
	k.letzter = P.jetzt()
	bild(k, function()
		local t = P.jetzt()
		if s and t > bis then
			P.dingWeg(s)
			s = nil
			k.letzter = t
		end
		if not s and t - k.letzter > 45 then
			local i = P.ich()
			local b = nil
			local m = 1e9
			H.jedes(orte, function(o, n)
				local d = H.flach(i, o)
				if not da[n + 1] and d < m then
					m = d
					b = o
				end
			end)
			if b then
				s = P.ding("lichtsaeule", { b[1], b[2] - 2, b[3] }, 0, 1)
				bis = t + 7
				K.hinweis("Ein Lichtstrahl zeigt dir den Weg.", "#ffd27a")
				P.ton("glitzer")
			end
		end
	end)
	rest(k, function() P.dingWeg(s) end)
end
-- Kopfzeile für Prüfungen mit fester Kamera: Zähler, Zeit, Leben, Schließkreuz
local function leiste(k, g)
	local z = { an = nil }
	local function bau()
		if z.an then
			P.weg(z.an)
		end
		local a = P.schirm()
		local s = if a.art == "hoch" then 0.82 else if a.art == "quer" then 0.8 else 1
		local C = B.C
		local l = B.rahmen({
			Name = "Leiste",
			Size = P.ud(1, 0, 0, 70),
			Position = P.ud(0, 0, 0, if a.art == "hoch" then 12 + a.oben else 12),
			Parent = g,
		})
		z.an = l
		local m = P.E("Frame", {
			AutomaticSize = "X",
			Size = P.o(0, 56),
			Position = P.ud(0.5, if a.art == "hoch" then -26 else 0, 0, 0),
			AnchorPoint = P.v2(0.5, 0),
			BackgroundColor3 = C.weiss,
			BorderSizePixel = 0,
			Parent = l,
		}, {
			B.ecke(28),
			B.verlauf(B.V.lack, 90),
			B.strich(C.weiss, 2.5, 0, B.V.gold),
			B.rand(20, 0, 20, 0),
			B.liste(18, { quer = true, y = "Center" }),
			B.skaliert(s),
		})
		B.stempel(k.g.kanji, k.g.farbe, 40, true, { LayoutOrder = 1, Parent = m })
		z.zahl = if k.ziel == nil then nil else B.text("", 28, { AutomaticSize = "X", Size = P.o(0, 56), Font = "dick", TextColor3 = C.goldH, LayoutOrder = 2, Parent = m })
		z.uhr = if k.zeit == nil then nil else B.text("", 28, { Size = P.o(70, 56), Font = "dick", LayoutOrder = 3, Parent = m })
		z.leben = if k.leben == nil then nil else B.rahmen({ AutomaticSize = "X", Size = P.o(0, 30), LayoutOrder = 4, Parent = m }, { B.liste(7, { quer = true, y = "Center" }) })
		z.lz = -1
		B.kreuz(k.abbruch, { Position = P.ud(1, -40, 0, 28), Parent = l })
		z.neu()
	end
	z.neu = function()
		if z.zahl then
			z.zahl.Text = k.zahl .. " / " .. k.ziel
		end
		if z.uhr then
			z.uhr.Text = H.uhr(k.zeit)
			z.uhr.TextColor3 = if k.zeit < 8 then B.C.rot else B.C.papier
		end
		if z.leben and z.lz ~= k.leben then
			z.lz = k.leben
			P.leere(z.leben)
			for i = 0, k.lebenMax - 1 do
				B.rahmen({ Size = P.o(22, 22), LayoutOrder = i, Parent = z.leben }, { B.raute(14, if i < k.leben then B.C.weiss else B.C.lack3, { Position = P.o(11, 11) }, if i < k.leben then B.V.rot else nil) })
			end
		end
	end
	local h = P.beiGroesse(bau)
	rest(k, function() P.ohneGroesse(h) end)
	return z
end

return {
	neu = neu,
	beende = beende,
	rest = rest,
	raeume = raeume,
	ding = ding,
	bild = bild,
	taste = taste,
	gui = gui,
	warte = warte,
	fund = fund,
	schalter = schalter,
	ohneSprint = ohneSprint,
	guete = guete,
	schleichen = schleichen,
	hilfe = hilfe,
	leiste = leiste,
}
`,

'Gemeinsam/Kern/Bewegung': `-- Bewegungen für Gruppen: liefert die Lage relativ zum Drehpunkt.
-- Zwilling von js/bewegung.js: dieselben Formeln, damit Vorschau und Spiel gleich aussehen.
local sin, cos, rad, pi = math.sin, math.cos, math.rad, math.pi
local neu, winkel = CFrame.new, CFrame.Angles

local function cf(x, y, z, rx, ry, rz) return neu(x, y, z) * winkel(rad(rx), rad(ry), rad(rz)) end
local function glatt(t) return t * t * (3 - 2 * t) end

local B = {}

-- Pendeln um X und Z (Laternen, Tücher, Glocken)
function B.schwingen(w, t)
	local v, ph, ax = w.v or 1, w.ph or 0, w.ax or 0
	return winkel(
		rad((w.x0 or 0) + ax * sin(t * v + ph) + ax * 0.35 * sin(t * v * 2.3 + ph * 1.7)),
		rad((w.y0 or 0) + (w.ay or 0) * sin(t * v * 0.8 + ph * 2.1)),
		rad((w.z0 or 0) + (w.az or 0) * sin(t * v * 0.87 + ph * 1.3))
	)
end
-- Drehen um eine Achse, Grad je Sekunde
function B.drehen(w, t)
	local g = rad((t * (w.v or 30) + (w.ph or 0)) % 360)
	if w.achse == "x" then return winkel(g, 0, 0) end
	if w.achse == "z" then return winkel(0, 0, g) end
	return winkel(0, g, 0)
end
-- Schweben mit langsamer Drehung
function B.schweben(w, t)
	local v, ph = w.v or 1.4, w.ph or 0
	return cf(0, (w.h or 0.3) * sin(t * v + ph), 0, 0, if w.dreh then t * w.dreh + ph * 57 else 0, (w.kipp or 0) * sin(t * v * 0.7 + ph))
end
-- Kreisbahn: rx/rz Halbachsen, Blick in Fahrtrichtung; steil kippt die Bahn
function B.kreis(w, t)
	local v, h, k = w.v or 0.3, w.h or 0, w.steil or 0
	local rx = w.rx or 5
	local rz = w.rz or rx
	local a = (w.ph or 0) + t * v
	local s = if v < 0 then -1 else 1
	local dx, dz = -rx * sin(a) * s, rz * cos(a) * s
	local c = cf(rx * cos(a), h * sin(a * 2 + 1) + k * sin(a), rz * sin(a), 0, math.deg(math.atan2(-dx, -dz)), if k ~= 0 then 0 else (w.neig or 0) * s)
	if k == 0 then return c end
	local dy = (2 * h * cos(a * 2 + 1) + k * cos(a)) * s
	return c * winkel(math.atan2(dy, math.sqrt(dx * dx + dz * dz)), 0, rad((w.neig or 0) * s))
end
-- Wasserwippe (Shishi-odoshi): füllt sich langsam, kippt schnell
function B.wippe(w, t)
	local dauer, von, bis = w.dauer or 7, w.von or -14, w.bis or 26
	local p = ((t + (w.ph or 0)) % dauer) / dauer
	local k = if p < 0.78 then 0 elseif p < 0.83 then glatt((p - 0.78) / 0.05) elseif p < 0.9 then 1 else 1 - glatt((p - 0.9) / 0.1)
	return winkel(rad(von + (bis - von) * k), 0, 0)
end
-- Glied einer wehenden Fahne: Welle läuft durch
function B.fahne(w, t)
	local v, i, ph = w.v or 3, w.i or 0, w.ph or 0
	return winkel(rad((w.ax or 6) * sin(t * v * 0.7 - i * 0.8 + ph)), rad((w.ay or 14) * sin(t * v - i * 0.95 + ph)), 0)
end
-- Hammerschlag, Trommelschlag: holt aus und schlägt
function B.schlag(w, t)
	local p = (t * (w.v or 1) + (w.ph or 0)) % 1
	local k = if p < 0.55 then glatt(p / 0.55) elseif p < 0.68 then 1 - glatt((p - 0.55) / 0.13) else 0
	local von, bis = w.von or 0, w.bis or 90
	return winkel(rad(von + (bis - von) * k), 0, rad(w.z0 or 0))
end
-- Aufsteigen und wieder von unten beginnen (Himmelslaternen, Blasen)
function B.steigen(w, t)
	local h, ph = w.h or 60, w.ph or 0
	local p = ((t * (w.v or 1)) / h + ph) % 1
	return cf((w.dx or 3) * sin(p * 9 + ph * 20), p * h, (w.dz or 3) * cos(p * 7 + ph * 31), 0, p * 140, 4 * sin(t + ph * 9))
end
-- Vor und zurück auf einer Strecke (Boote, Händler): dreht am Ende um
function B.pendeln(w, t)
	local p = (t / (w.dauer or 12) + (w.ph or 0)) % 1
	local q = if p < 0.5 then p * 2 else p * 2 - 1
	local weg = glatt(math.min(1, q / 0.92))
	local u = if p < 0.5 then weg else 1 - weg
	local k = glatt(math.max(0, (q - 0.92) / 0.08))
	return cf((w.x or 0) * u, 0, (w.z or 0) * u, 0, ((if p < 0.5 then 0 else 180) + 180 * k) % 360, 0)
end
-- steht still, wird vom Spiel gesetzt (Tore, Siegel, Mond …)
local RUHE = CFrame.identity
function B.frei() return RUHE end

return { arten = B, cf = cf, pi = pi, bewege = function(art, w, t) return (B[art] or B.frei)(w, t) end }
`,

'Gemeinsam/Kern/Daten': `-- Alle Inhalte des Jadefests an einer Stelle: Texte, Belohnungen, Orte, Rätsel, Münzen, Laden.
-- Die Vorschau liest diese Datei direkt, das Roblox-Paket bekommt daraus das Modul "Daten".
local H = require(script.Parent.Hilfen)

local EVENT = {
	name = "Jadefest",
	untertitel = "Das Dorf über den Wolken",
	kanji = "翡翠祭",
	tagesfaktor = 0.25,
	mutationChance = 0.03,
	mutationFaktor = 25,
	ritualProTag = 1,
	ritualLohn = 200,
	itemLohn = 50,
	entdeckerLohn = 25,
}
-- Lohn beim Wiederholen einer fertigen Quest (einmal am Tag)
-- Chance auf die Mutation beim Ritual
-- Wert-Faktor der Mutation Drachenseele
-- so oft darf man das Ritual am Tag machen
-- Jademünzen für jedes Ritual
-- Jademünzen für jede gefundene Gabe
-- Jademünzen für jeden neu entdeckten Ort der Schnellreise
-- Reihenfolge = Reihenfolge der Siegel am Tor
local GEBER = {
	{
		id = "akari",
		name = "Akari",
		titel = "Laternenmeisterin",
		kanji = "灯",
		farbe = "#ff8a3a",
		muenze = "licht",
		gruss = "Da bist du ja! Das Jadefest beginnt, aber meine Laternen wollen heute nicht brennen. Hilfst du mir?",
		wieder = "Hörst du, wie die Laternen summen? Es gibt noch etwas zu tun.",
		fertig = "So hell war das Dorf noch nie! Hier, das Ewige Licht. Diese Münze gibt es nur auf diesem Fest.",
		ende = "Deinetwegen leuchtet heute Nacht jede Gasse. Danke!",
		quests = {
			{
				id = "lichter",
				art = "suche",
				titel = "Verirrte Lichter",
				lohn = 40,
				sterne = { 150, 260 },
				ziel = 8,
				einheit = "Glühwürmchen",
				text = "Acht Glühwürmchen sind aus meiner großen Laterne entwischt. Geh langsam auf sie zu. Wer rennt, verscheucht sie!",
				kurz = "Fang acht Glühwürmchen. Renne nicht, sonst fliehen sie.",
			},
			{
				id = "lied",
				art = "raetsel",
				titel = "Das Lied der Laternen",
				lohn = 60,
				ort = "lied",
				runden = 5,
				start = 3,
				leben = 3,
				text = "Im Laternengarten singen fünf Steinlaternen. Hör genau hin und spiel ihr Lied nach. Jede Runde wird es länger.",
				kurz = "Geh in den Laternengarten und spiel das Lied nach.",
			},
			{
				id = "daecher",
				art = "pruefung",
				titel = "Lauf über die Dächer",
				lohn = 100,
				sterne = { 95, 170 },
				ziel = 10,
				einheit = "Dachlaternen",
				zeit = 24,
				plus = 6,
				text = "Zehn Dachlaternen müssen brennen, bevor deine Glut verlischt. Jede Laterne schenkt dir neue Zeit. Die schwebenden Laternen tragen dich!",
				kurz = "Entzünde alle Dachlaternen, bevor die Glut verlischt.",
			},
		},
	},
	{
		id = "hayato",
		name = "Hayato",
		titel = "Klingenschmied",
		kanji = "刀",
		farbe = "#c9d8ea",
		muenze = "klinge",
		gruss = "Hm. Du hast ruhige Hände. Genau die brauche ich heute.",
		wieder = "Stahl wartet nicht. Bist du bereit?",
		fertig = "Ein sauberer Schnitt. Die Klinge im Mondlicht gehört jetzt dir.",
		ende = "Meine Schmiede steht dir immer offen.",
		quests = {
			{
				id = "scherben",
				art = "suche",
				titel = "Die zerbrochene Klinge",
				lohn = 40,
				sterne = { 130, 230 },
				ziel = 6,
				einheit = "Splitter",
				text = "Meine beste Klinge ist zerbrochen. Sechs Splitter liegen im Dorf verstreut. Sie blitzen nur alle paar Sekunden auf. Augen auf!",
				kurz = "Finde sechs Splitter. Achte auf das kurze Blitzen.",
			},
			{
				id = "siegel",
				art = "raetsel",
				titel = "Siegel der Klans",
				lohn = 60,
				sterne = { 45, 100 },
				ort = "hayato:vor",
				ringe = 4,
				stufen = 8,
				mischen = 11,
				zuege = 30,
				text = "Die Truhe des Klans hat vier Ringe. Drehst du einen, dreht sich der nächste mit. Bring alle Goldmarken nach oben.",
				kurz = "Öffne die Klantruhe an Hayatos Stand.",
			},
			{
				id = "iaido",
				art = "pruefung",
				titel = "Iaidō: ein Schlag",
				lohn = 100,
				ort = "hof",
				leben = 3,
				fenster = { 620, 580, 540, 500, 460, 420, 390, 360 },
				finten = { 0, 0, 1, 1, 2, 1, 2, 3 },
				text = "Ein Schlag, kein zweiter. Zieh erst, wenn das Zeichen 斬 erscheint. Lass dich von falschen Zeichen nicht täuschen.",
				kurz = "Geh auf den Übungshof und zieh im richtigen Augenblick.",
			},
		},
	},
	{
		id = "nami",
		name = "Nami",
		titel = "Koi-Hüterin",
		kanji = "鯉",
		farbe = "#4ad0dc",
		muenze = "koi",
		gruss = "Psst, die Kois schlafen noch. Der Fluss hat mir schon von dir erzählt.",
		wieder = "Das Wasser ist heute unruhig. Magst du mir helfen?",
		fertig = "Ein Koi ist das Himmelstor hinaufgeschwommen. Er lebt jetzt in deiner Münze.",
		ende = "Der Fluss kennt deinen Namen. Komm bald wieder!",
		quests = {
			{
				id = "perlen",
				art = "suche",
				titel = "Perlen der Flussgeister",
				lohn = 40,
				sterne = { 140, 240 },
				ziel = 7,
				einheit = "Perlen",
				text = "Die Flussgeister haben sieben Perlen verloren. Sieh im Fluss, an den Ufern und in den Teichen nach. Blasen verraten sie.",
				kurz = "Suche sieben Perlen im Wasser. Folge den Blasen.",
			},
			{
				id = "wasser",
				art = "raetsel",
				titel = "Der Lauf des Wassers",
				lohn = 60,
				sterne = { 45, 75 },
				ort = "nami:vor",
				feld = 5,
				zeit = 100,
				text = "Der Drachenbrunnen ist trocken. Dreh die Bambusrohre, bis das Wasser von der Quelle bis zum Brunnen fließt.",
				kurz = "Leite das Wasser an Namis Stand zum Brunnen.",
			},
			{
				id = "fische",
				art = "pruefung",
				titel = "Goldfische schöpfen",
				lohn = 100,
				ort = "nami:vor",
				ziel = 10,
				einheit = "Goldfische",
				zeit = 45,
				schoepfer = 3,
				text = "Halte den Papierschöpfer nur kurz ins Wasser, sonst reißt er. Und Finger weg von den schwarzen Kois!",
				kurz = "Schöpfe an Namis Stand zehn Goldfische in 45 Sekunden.",
			},
		},
	},
	{
		id = "genji",
		name = "Genji",
		titel = "Taiko-Meister",
		kanji = "鼓",
		farbe = "#ff4a34",
		muenze = "trommel",
		gruss = "HA! Spürst du das? Das ist das Herz des Festes. Bum. Bum. Bum!",
		wieder = "Na los, das Fell ist noch warm!",
		fertig = "Das war echter Donner! Die Donnertrommel schlägt ab heute für dich.",
		ende = "Wenn du trommelst, tanzt sogar der Berg.",
		quests = {
			{
				id = "glocken",
				art = "suche",
				titel = "Geisterglocken",
				lohn = 40,
				sterne = { 150, 270 },
				ziel = 6,
				einheit = "Glocken",
				text = "Sechs Geisterglocken hängen im Dorf. Du kannst sie erst sehen, wenn du davorstehst. Hör hin: Je näher du bist, desto schneller klingen sie.",
				kurz = "Finde sechs Glocken nur mit dem Gehör. Kalt, warm, heiß!",
			},
			{
				id = "gedicht",
				art = "raetsel",
				titel = "Fünf Glocken",
				lohn = 60,
				sterne = { 60, 130 },
				ort = "glocken",
				versuche = 3,
				text = "Im Glockenhof hängen fünf Glocken. Das alte Gedicht verrät, in welcher Reihenfolge sie läuten wollen.",
				kurz = "Läute im Glockenhof die Glocken in der richtigen Reihenfolge.",
			},
			{
				id = "trommel",
				art = "pruefung",
				titel = "Herzschlag der Trommel",
				lohn = 100,
				ort = "genji:vor",
				bpm = 116,
				punkte = 80,
				text = "Jetzt du! Rot ist Don, die Mitte. Blau ist Ka, der Rand. Bleib im Takt, dann bebt der ganze Platz.",
				kurz = "Spiel an Genjis Bühne das Festlied. Du brauchst 80 von 100.",
			},
		},
	},
	{
		id = "yumi",
		name = "Yumi",
		titel = "Maskenmacherin",
		kanji = "狐",
		farbe = "#b07cff",
		muenze = "fuchs",
		gruss = "Hihi. Bist du sicher, dass ich ein Mensch bin? Such dir ruhig eine Maske aus.",
		wieder = "Manche Wege sieht man erst, wenn man die Augen schließt.",
		fertig = "Du siehst, was andere übersehen. Dafür bekommst du die Neunschwänzige.",
		ende = "Verrat niemandem, was du heute gesehen hast. Hihi!",
		quests = {
			{
				id = "schwaenze",
				art = "suche",
				titel = "Neun Schweife",
				lohn = 40,
				sterne = { 190, 320 },
				ziel = 9,
				einheit = "Fuchsfeuer",
				energie = 100,
				verbrauch = 11,
				erholung = 9,
				text = "Meine neun Schweife haben sich als Fuchsfeuer versteckt. Nur im Geisterblick kannst du sie sehen. Er hält aber nicht ewig.",
				kurz = "Finde neun Fuchsfeuer im Geisterblick.",
			},
			{
				id = "masken",
				art = "raetsel",
				titel = "Wer lügt?",
				lohn = 60,
				sterne = { 60, 130 },
				ort = "yumi:vor",
				runden = 4,
				leben = 2,
				text = "Eine meiner Masken versteckt den Fuchsstein. Aber Vorsicht, manche Masken lügen. Hör zu und denk nach!",
				kurz = "Finde an Yumis Stand heraus, welche Maske den Fuchsstein hat.",
			},
			{
				id = "schatten",
				art = "pruefung",
				titel = "Schattenpfad",
				lohn = 100,
				ort = "hain:start",
				leben = 3,
				text = "Fünf Oni bewachen den Weg zum Fuchsschrein. Schleich durch den Bambushain. Ihr Licht darf dich nicht treffen. In Büschen bist du sicher.",
				kurz = "Schleich durch den Bambushain bis zum Fuchsschrein.",
			},
		},
	},
}

local HAENDLER = {
	id = "laden",
	name = "Ponta",
	titel = "Jade-Laden",
	kanji = "翡",
	farbe = "#38c793",
	gruss = "Willkommen im Jade-Laden! Noch ist alles gut verpackt. Aber deine Jademünzen nehme ich schon gern. Hehe!",
}
local MIKO = {
	id = "miko",
	name = "Sayo",
	titel = "Tempelpriesterin",
	kanji = "巫",
	farbe = "#8dffcb",
	gruss = "Du trägst alle fünf Siegel. Der Drache unter dem Tempel wird wach. Bring fünf Gaben in den Kreis, dann zeigt er sich dir.",
	wieder = "Der Kreis wartet. Fehlt dir noch eine Gabe?",
	bereit = "Alle fünf Gaben sind da. Tritt in den Kreis und beginne das Ritual.",
	ende = "Der Drache schläft wieder. Morgen darfst du ihn erneut rufen.",
}
-- ── Tempel: fünf Gaben für das Ritual ──
local GABEN = {
	{
		id = "spiegel",
		name = "Mondspiegel",
		kanji = "鏡",
		farbe = "#cfe8ff",
		ort = "spiegelhof",
		kurz = "Lenke im Spiegelhof den Mondstrahl auf den Kristall.",
		text = "Dreh die vier Spiegel, bis der Mondstrahl den Kristall trifft.",
	},
	{
		id = "schuppe",
		name = "Drachenschuppe",
		kanji = "鱗",
		farbe = "#38c793",
		ort = "nest",
		kurz = "Klettere über die Laternen bis ins Nest über dem großen Kirschbaum.",
		text = "Ganz oben im Nest liegt eine Schuppe des Drachen.",
	},
	{
		id = "rauch",
		name = "Ewiger Weihrauch",
		kanji = "香",
		farbe = "#e0a868",
		ort = "tempelglocke",
		kurz = "Schlag die Tempelglocke und folge dem Rauch, solange sie klingt.",
		text = "Der Rauch zeigt den Weg nur, solange die Glocke klingt. Lauf!",
	},
	{
		id = "quelle",
		name = "Mondwasser",
		kanji = "水",
		farbe = "#4fd0c0",
		ort = "quelle",
		kurz = "Trag Wasser von der Mondquelle zum Kreis. Renn nicht, spring nicht.",
		text = "Bring die Schale mindestens halb voll zum Ritualkreis.",
		mindest = 50,
	},
	{
		id = "perle",
		name = "Jadeperle",
		kanji = "珠",
		farbe = "#a4ffd8",
		ort = "stele",
		kurz = "Dreh die vier Wächter in ihre Himmelsrichtung.",
		text = "Der Drache grüßt die Sonne, wenn sie aufgeht.\\nDer Tiger schaut ihr nach, wenn sie versinkt.\\nDer Phönix sucht die Wärme des Mittags.\\nDie Schildkröte bewacht den Berg im Norden.",
	},
}
-- Lösung der Wächter in Vierteldrehungen: 0 Süden (+Z), 1 Osten (+X), 2 Norden (-Z), 3 Westen (-X)
local WAECHTERLOESUNG = { 1, 3, 0, 2 }
local WAECHTERSTART = { 3, 2, 1, 0 }
-- Spiegelhof: Mitte [x, y, z], alles andere als Abstand davon [x, z]. Der Mondstrahl startet an der Quelle nach Osten.
local SPIEGEL = {
	mitte = { 48, 40.35, -168 },
	hoehe = 3.2,
	quelle = { -11, -9 },
	richtung = { 1, 0 },
	ziel = { 11, 9.4 },
	kristall = 1.5,
	spiegel = { { -1, -9 }, { -1, 1 }, { -9.4, 1 }, { -9.4, 9.4 } },
	stein = { { 4.6, -4.4, 2.3 }, { 5.6, 3.2, 2 } },
	start = { 3, 6, 0, 5 },
}
-- ── Limitierte Münzen ── (nr = CoinId in Roblox; hoch genug, damit nichts mit den normalen Münzen zusammenstößt)
-- platz: so viel Raum braucht die Münze mit ihrem Schmuck (1 = ohne)
local MUENZEN = {
	{
		id = "licht",
		nr = 9001,
		name = "Ewiges Licht",
		von = "akari",
		platz = 1.08,
		wert = 25000,
		farbe = "#ff9a3a",
		farbe2 = "#ffe2ae",
		text = "Eine Flamme, die seit dem ersten Jadefest nie erloschen ist.",
	},
	{
		id = "klinge",
		nr = 9002,
		name = "Klinge im Mondlicht",
		von = "hayato",
		platz = 1.0,
		wert = 25000,
		farbe = "#9fc4ff",
		farbe2 = "#eef5ff",
		text = "Sieben Nächte gefaltet, eine Nacht im Mondlicht gekühlt.",
	},
	{
		id = "koi",
		nr = 9003,
		name = "Koi des Himmelstors",
		von = "nami",
		platz = 1.05,
		wert = 25000,
		farbe = "#3fd6e0",
		farbe2 = "#ffb59a",
		text = "Wer den Wasserfall bezwingt, wird zum Drachen.",
	},
	{
		id = "trommel",
		nr = 9004,
		name = "Donnertrommel",
		von = "genji",
		platz = 1.32,
		wert = 25000,
		farbe = "#ff4a34",
		farbe2 = "#ffd27a",
		text = "Halt sie ans Ohr, dann hörst du das Gewitter.",
	},
	{
		id = "fuchs",
		nr = 9005,
		name = "Die Neunschwänzige",
		von = "yumi",
		platz = 1.34,
		wert = 25000,
		farbe = "#b07cff",
		farbe2 = "#ffd6ec",
		text = "Für jedes Geheimnis, das du bewahrst, wächst ihr ein Schweif.",
	},
	{
		id = "drache",
		nr = 9006,
		name = "Ryūjin, Herz des Jadedrachen",
		von = "tempel",
		platz = 1.42,
		geheim = true,
		wert = 250000,
		farbe = "#38f0a8",
		farbe2 = "#ffd27a",
		text = "Nur wer alle fünf Meister überzeugt, darf dem Drachen in die Augen sehen.",
	},
}
local MUTATION = {
	id = "drachenseele",
	name = "Drachenseele",
	kanji = "龍",
	farbe = "#38f0a8",
	farbe2 = "#ffd27a",
	text = "Ein Jadedrache kreist um die Münze und bewacht sie für immer.",
}
-- ── Jade-Laden: Waren sind noch verhüllt. Name, Preis und Text trägst du hier (oder auf der Seite) ein ──
local WAREN = {
	{ id = "ware1", zeichen = "壱", name = "Verhüllte Ware 1", preis = 150, text = "Wird noch enthüllt.", offen = false },
	{ id = "ware2", zeichen = "弐", name = "Verhüllte Ware 2", preis = 250, text = "Wird noch enthüllt.", offen = false },
	{ id = "ware3", zeichen = "参", name = "Verhüllte Ware 3", preis = 350, text = "Wird noch enthüllt.", offen = false },
	{ id = "ware4", zeichen = "四", name = "Verhüllte Ware 4", preis = 500, text = "Wird noch enthüllt.", offen = false },
	{ id = "ware5", zeichen = "五", name = "Verhüllte Ware 5", preis = 700, text = "Wird noch enthüllt.", offen = false },
	{ id = "ware6", zeichen = "六", name = "Verhüllte Ware 6", preis = 900, text = "Wird noch enthüllt.", offen = false },
	{ id = "ware7", zeichen = "七", name = "Verhüllte Ware 7", preis = 1200, text = "Wird noch enthüllt.", offen = false },
	{ id = "ware8", zeichen = "八", name = "Verhüllte Ware 8", preis = 2000, text = "Wird noch enthüllt.", offen = false },
}
-- ── Neue Gebiete ─────────────────────────────────────────────────────────────
-- Jagdstrecke durch den Bambuswald (von der Lichtung durch den Norden und den Süden zurück zum Schrein)
local WALDPFAD = {
	{ -326, 6 },
	{ -318, -36 },
	{ -338, -72 },
	{ -300, -96 },
	{ -262, -70 },
	{ -240, -34 },
	{ -256, -8 },
	{ -252, 24 },
	{ -280, 44 },
	{ -290, 82 },
	{ -328, 104 },
	{ -366, 78 },
	{ -364, 38 },
	{ -352, -4 },
	{ -376, 1 },
}
-- Geysire am Quellenberg: [x, z, Säule x, Säule z, Höhe des Bodens]
local GEYSIRE = {
	{ 166, 247, 157, 240, 14 },
	{ 180, 320, 187, 329, 14 },
	{ 256, 208, 258, 193, 14 },
	{ 311, 281, 314, 292, 14 },
	{ 292, 257, 297, 267, 30 },
	{ 206, 314, 199, 322, 30 },
	{ 230, 334, 241, 334, 30 },
	{ 276, 292, 283, 300, 48 },
}
-- Drei Hüter mit je einer Quest. Sie sind freiwillig: Für den Tempel zählen nur die fünf Stände im Dorf.
local HUETER = {
	{
		id = "kohaku",
		name = "Kohaku",
		titel = "Fuchspriester",
		kanji = "竹",
		farbe = "#7dffb0",
		gebiet = "wald",
		gruss = "Du hast den Weg durch die tausend Tore gefunden? Dann bist du schneller, als du aussiehst.",
		wieder = "Hör genau hin. Im Nebel kichert schon wieder jemand.",
		fertig = "Gefangen! Das ist seit hundert Jahren niemandem gelungen.",
		ende = "Das Irrlicht fragt ständig nach dir. Lust auf ein Wettrennen?",
		quests = { {
				id = "jagd",
				art = "pruefung",
				titel = "Irrlichtjagd",
				lohn = 120,
				zeit = 18,
				plus = 2.6,
				strafe = 3,
				ziel = 3,
				sterne = { 38, 50 },
				text = "Ein Irrlicht tanzt durch meinen Wald und lacht mich aus. Jag es! Teilt es sich, dann fass nur das Licht an, das Goldstaub verliert. Lauf, so schnell du kannst!",
				kurz = "Jag das Irrlicht. Nur das mit dem Goldstaub ist echt.",
			} },
	},
	{
		id = "haruko",
		name = "Haruko",
		titel = "Wirtin der Quellen",
		kanji = "湯",
		farbe = "#ffb07a",
		gebiet = "berg",
		gruss = "Willkommen am Quellenberg! Oh, du kommst genau richtig. Heute blühen die Dampflilien.",
		wieder = "Der Berg brodelt. Hast du festen Stand?",
		fertig = "Acht Lilien, und du bist nicht einmal nass geworden! Na ja, fast.",
		ende = "Setz dich ans Becken und ruh dich aus. Das hast du dir verdient.",
		quests = { {
				id = "lilien",
				art = "suche",
				titel = "Tanz der Geysire",
				lohn = 120,
				ziel = 8,
				einheit = "Dampflilien",
				sterne = { 170, 270 },
				text = "Dampflilien wachsen nur oben auf den Felssäulen. Da kommt keiner hoch, außer der Berg hilft mit. Stell dich auf einen Geysir. Wenn er ausbricht, fliegst du!",
				kurz = "Flieg mit den Geysiren hoch und pflück acht Dampflilien.",
			} },
	},
	{
		id = "shogun",
		name = "Takemori",
		titel = "Shogun",
		kanji = "将",
		farbe = "#ff5a4a",
		gebiet = "burg",
		gruss = "Wer meine Burg betritt, hat Mut. Oder keinen Verstand. Finden wir es heraus.",
		wieder = "Meine Rüstung wird unruhig. Sie will wieder kämpfen.",
		fertig = "Sie hat sich vor dir verbeugt. Das hat sie noch nie getan.",
		ende = "Du kämpfst wie ein Sturm. Meine Tore stehen dir offen.",
		quests = { {
				id = "duell",
				art = "pruefung",
				titel = "Die Geisterrüstung",
				lohn = 150,
				leben = 5,
				treffer = 8,
				text = "Im Burghof wartet die Rüstung meiner Ahnen. In ihr wohnt ein Geist. Weich den roten Kreisen aus, spring über die Wellen und schlag zu, wenn sie kniet.",
				kurz = "Weich aus und schlag zu, sobald die Rüstung kniet.",
			} },
	},
}
-- Gebiete der Welt: kreise = [x, z, Halbmesser]; luft und blatt färben Nebel und fallende Blätter
local GEBIETE = {
	{
		id = "wald",
		name = "Bambuswald",
		kanji = "竹",
		unter = "Tausend Tore, ein Schrein und viel zu viele Irrlichter",
		farbe = "#7dffb0",
		kreise = { { -325, 0, 110 }, { -262, -10, 68 }, { -390, -10, 64 }, { -320, 72, 64 }, { -310, -72, 64 } },
		luft = "#5fa88c",
		dicht = 1,
		blatt = { "#d8f59a", "#7cc85a" },
		voll = 1,
	},
	{
		id = "berg",
		name = "Quellenberg",
		kanji = "湯",
		unter = "Heißer Dampf, rote Ahorne und die beste Aussicht",
		farbe = "#ffb07a",
		kreise = { { 225, 265, 120 }, { 180, 204, 46 }, { 290, 330, 72 } },
		luft = "#ffc8a4",
		dicht = 0.5,
		blatt = { "#ffb04a", "#e0452e" },
		voll = 1,
	},
	{
		id = "burg",
		name = "Burg des Shoguns",
		kanji = "城",
		unter = "Hinter diesen Mauern zählt nur Mut",
		farbe = "#ff5a4a",
		kreise = { { 325, -5, 118 }, { 226, 0, 40 }, { 318, 104, 40 } },
		luft = "#b08cc0",
		dicht = 0.3,
		blatt = { "#ffd0a0", "#ff6a3a" },
		voll = 0.7,
	},
}
-- Schnellreise: Orte, die man einmal zu Fuß gefunden hat. punkt = benannter Ort der Welt
local REISE = {
	{
		id = "dorf",
		name = "Festplatz",
		kanji = "祭",
		farbe = "#ff8a3a",
		punkt = "reise:dorf",
		text = "Das Herz des Dorfes mit allen fünf Ständen und dem Jade-Laden.",
		immer = true,
	},
	{
		id = "tempel",
		name = "Jadetempel",
		kanji = "龍",
		farbe = "#38f0a8",
		punkt = "miko:vor",
		text = "Hier wartet Sayo mit dem Ritual. Das Tor öffnet sich nur mit allen fünf Siegeln.",
		tor = true,
	},
	{
		id = "wald",
		name = "Fuchsschrein",
		kanji = "竹",
		farbe = "#7dffb0",
		punkt = "reise:wald",
		text = "Tief im Bambuswald hütet Kohaku den Schrein der neun Schweife.",
	},
	{
		id = "berg",
		name = "Badehaus",
		kanji = "湯",
		farbe = "#ffb07a",
		punkt = "reise:berg",
		text = "Harukos Badehaus am Fuß des Quellenbergs. Gleich daneben brodeln die Geysire.",
	},
	{
		id = "gipfel",
		name = "Gipfeltorii",
		kanji = "峰",
		farbe = "#cfe8ff",
		punkt = "gipfel",
		text = "Der höchste Punkt der Welt. Von hier siehst du das ganze Fest.",
		land = "berg",
	},
	{
		id = "burg",
		name = "Burghof",
		kanji = "城",
		farbe = "#ff5a4a",
		punkt = "reise:burg",
		text = "Der Hof des Shoguns mit Kampfplatz, Garten und Thronsaal.",
	},
	{
		id = "ausblick",
		name = "Burgdach",
		kanji = "天",
		farbe = "#ffd27a",
		punkt = "ausblick",
		text = "Ganz oben auf der Burg. Wer hier steht, ist jede Treppe hochgelaufen.",
		land = "burg",
	},
}
-- Weltkarte: Flächen von unten nach oben [Mitte x, Mitte z, Breite, Tiefe, Ecken 0–1, Farbe]
local KARTE = {
	x = -482,
	z = -316,
	b = 944,
	t = 726,
	flaechen = {
		{ 0, -215, 184, 158, 0.24, "#4b8f78" },
		{ 0, -215, 150, 126, 0.2, "#d9c79a" },
		{ 0, -108, 170, 60, 0.6, "#4b8f78" },
		{ -4, 28, 300, 230, 0.62, "#5f9a5a" },
		{ 0, 116, 232, 96, 0.7, "#5f9a5a" },
		{ 4, 176, 90, 74, 0.7, "#5f9a5a" },
		{ 0, 14, 86, 86, 1, "#d8bd8e" },
		{ -325, 0, 196, 230, 0.9, "#2f7a58" },
		{ -256, 0, 120, 150, 1, "#2f7a58" },
		{ -392, 0, 124, 130, 1, "#2f7a58" },
		{ -326, 6, 36, 36, 1, "#8fc48a" },
		{ -300, -58, 34, 34, 1, "#4ab0c8" },
		{ 325, -5, 238, 214, 0.5, "#6f8a5c" },
		{ 226, 0, 80, 70, 1, "#6f8a5c" },
		{ 318, 104, 84, 76, 1, "#6f8a5c" },
		{ 325, -5, 156, 132, 0.06, "#cfc6bc" },
		{ 367, -31, 46, 44, 0.1, "#4a4058" },
		{ 301, -2, 42, 42, 1, "#e08a5a" },
		{ 225, 265, 236, 236, 1, "#a87a5a" },
		{ 290, 330, 140, 140, 1, "#a87a5a" },
		{ 178, 204, 96, 96, 1, "#a87a5a" },
		{ 240, 278, 130, 130, 1, "#bf8e68" },
		{ 246, 286, 84, 84, 1, "#d8ae88" },
		{ 250, 290, 44, 44, 1, "#fff6ee" },
	},
	wege = {
		{ 0, 180, 0, 58, 9, "#d8bd8e" },
		{ 0, -28, 0, -140, 9, "#d8bd8e" },
		{ -42, 10, -150, -24, 7, "#d8bd8e" },
		{ -150, -26, -198, -26, 6, "#d8463a" },
		{ -198, -26, -326, 6, 6, "#cfd8a8" },
		{ -326, 6, -398, 2, 6, "#cfd8a8" },
		{ 42, 10, 155, 2, 7, "#d8bd8e" },
		{ 155, 2, 188, 2, 6, "#d8463a" },
		{ 188, 2, 280, 0, 6, "#d8bd8e" },
		{ 120, 118, 147, 143, 7, "#d8bd8e" },
		{ 147, 143, 160, 174, 6, "#d8463a" },
		{ 160, 174, 222, 204, 6, "#f0d8b4" },
		{ 317, 98, 314, 141, 5, "#d8bd8e" },
		{ 314, 141, 275, 189, 5, "#8a5a3a" },
	},
	fluss = { { -150, 74 }, { -96, 92 }, { -40, 101 }, { 0, 102 }, { 52, 98 }, { 104, 88 }, { 150, 96 } },
}
-- Wege und Brücken [von x, von z, bis x, bis z, Breite, Farbe]
-- ── Orte ── [x, z, Höhe über dem Boden, optional: Suche von dieser Höhe abwärts]. y wird beim Bauen gemessen.
local ORTE = {
	lichter = {
		{ -26, 148, 3 },
		{ 20, 84, 3 },
		{ -58, -38, 3 },
		{ 24, -54, 3 },
		{ 49, -41, 3 },
		{ 116, 44, 3 },
		{ -82, 50, 3 },
		{ 9, 6, 3 },
	},
	scherben = {
		{ -47, -16, 0.9 },
		{ -12, 87, 0.9 },
		{ 98, 27, 0.9 },
		{ -116, -22, 0.9 },
		{ -22, 73, 1, 20 },
		{ -12, 184, 0.9, 12 },
	},
	perlen = {
		{ -112, 78, 0.8 },
		{ 4, 103, 0.8, 0 },
		{ 118, 97, 0.8 },
		{ 109, 34, 0.8 },
		{ -58, -79, 0.7 },
		{ -103, 112, 0.9 },
		{ 62, 101, 0.8 },
	},
	glocken = { { 86, 68, 5 }, { -92, 70, 5 }, { 30, -55, 5 }, { -34, 79, 5 }, { 30, 160, 5 }, { 58, -33, 5 } },
	schwaenze = {
		{ 23, 73, 2.4, 20 },
		{ 12, 180, 2.4, 12 },
		{ 72, -8, 2.4 },
		{ 96, 53, 2.4 },
		{ -107, 15, 2.4 },
		{ -37, -48, 2.4 },
		{ -72, 74, 2.4 },
		{ 60, 126, 2.4 },
		{ -40, 42, 2.4 },
	},
	daecherstart = { { -43.2, 21.4, 0 } },
	daecher = {
		{ -66, 27, 0, 20 },
		{ -55, 49.4, 0, 14 },
		{ -43, 63, 0, 20 },
		{ -22, 73, 0, 20 },
		{ 0, 71.4, 0, 14 },
		{ 23, 73, 0, 20 },
		{ 43, 63, 0, 26 },
		{ 63, 46, 0, 20 },
		{ 75.2, 57.6, 0, 23 },
		{ 80, 62, 0, 27 },
	},
	jagd = H.abbild(WALDPFAD, function(q) return { q[1], q[2], 0, 9 } end),
	lilien = H.abbild(GEYSIRE, function(q) return { q[3], q[4], 1.1, q[5] + 24 } end),
	geysire = H.abbild(GEYSIRE, function(q) return { q[1], q[2], 0.5, q[5] + 6 } end),
}
-- ── Oni-Wachen im Bambushain: Weg hin und zurück, Tempo in Studs/s, Pause am Ende; blick = nur drehen ──
local ONI = {
	weite = 17,
	winkel = 27,
	tempo = 5,
	wachen = {
		{ weg = { { -97, 11 }, { -103, 31 } }, tempo = 5.5, pause = 1.6 },
		{ weg = { { -107, 34 }, { -121, 37 } }, tempo = 5, pause = 1.4 },
		{ weg = { { -134, 20 } }, blick = { 70, 170, 250, 350 }, pause = 1.7 },
		{ weg = { { -119, 8 }, { -114, -12 } }, tempo = 6, pause = 1.2 },
		{ weg = { { -117, -13 }, { -132, -18 } }, tempo = 6.5, pause = 1.2 },
	},
	verstecke = { { -99.4, 23.2 }, { -110.4, 33.2 }, { -128.4, 30.2 }, { -124.4, 16.2 }, { -111.4, -0.8 }, { -122.4, -11.8 } },
	rast = { { -80, 6 }, { -105, 32.5 }, { -134, 24 }, { -116, -8 } },
}
-- ── Fünf Glocken: Kranich, Tiger, Drache, Schildkröte, Fuchs ── loesung = Reihenfolge der Glocken (1–5)
local GLOCKEN = {
	{ name = "Kranich", kanji = "鶴", ton = 587.33 },
	{ name = "Tiger", kanji = "虎", ton = 440 },
	{ name = "Drache", kanji = "龍", ton = 293.66 },
	{ name = "Schildkröte", kanji = "亀", ton = 493.88 },
	{ name = "Fuchs", kanji = "狐", ton = 659.25 },
}
local GEDICHTE = {
	{
		zeilen = {
			"Der Drache schweigt, bis alle anderen klangen.",
			"Gleich nach dem Kranich spricht die Schildkröte.",
			"Der Fuchs ruft früher als der Tiger,",
			"doch niemals als der Erste.",
		},
		loesung = { 1, 4, 5, 2, 3 },
	},
	{
		zeilen = {
			"Genau in der Mitte steht der Kranich.",
			"Gleich nach ihm brüllt der Tiger.",
			"Drache und Schildkröte fangen niemals an,",
			"doch der Drache ist früher da als sie.",
		},
		loesung = { 5, 3, 1, 2, 4 },
	},
	{
		zeilen = {
			"Als Letzter fliegt der Kranich davon.",
			"Der Fuchs schleicht direkt zwischen Tiger und Drache.",
			"Die Schildkröte hat den Drachen längst gehört,",
			"und der Tiger war noch vor dem Drachen wach.",
		},
		loesung = { 2, 5, 3, 4, 1 },
	},
	{
		zeilen = {
			"Die Schildkröte ist weder Erste noch Letzte.",
			"Direkt vor ihr ruft der Fuchs, direkt nach ihr der Drache.",
			"Der Tiger will nicht neben dem Drachen stehen.",
			"Der Kranich lässt allen den Vortritt.",
		},
		loesung = { 2, 5, 4, 3, 1 },
	},
}
-- ── Siegel der Klans: Knopf k dreht Ring k um +1 und den gekoppelten Ring um den zweiten Wert ──
local KLANRINGE = { kopplung = { { 1, -1 }, { 2, 1 }, { 3, -1 }, { 0, 1 } }, zeichen = { "龍", "虎", "鶴", "亀" } }
-- ── Wer lügt? ── Masken und Satzbausteine; {a}/{b} = andere Masken. Rätsel werden gewürfelt und auf genau eine Lösung geprüft.
local MASKEN = {
	namen = { "Rot", "Weiß", "Schwarz", "Gold", "Blau" },
	farben = { "#c4261d", "#f6f0e6", "#2a2630", "#e8b64a", "#3f7fd0" },
	saetze = {
		ich = "Ich habe den Fuchsstein.",
		ichnicht = "Ich habe den Fuchsstein nicht.",
		er = "{a} hat den Fuchsstein.",
		ernicht = "{a} hat den Fuchsstein nicht.",
		oder = "{a} oder {b} hat den Fuchsstein.",
		luegt = "{a} lügt.",
		wahr = "{a} sagt die Wahrheit.",
	},
	runden = {
		{ masken = 3, wahr = 1, arten = { "ich", "ichnicht", "er", "ernicht" } },
		{ masken = 3, wahr = 2, arten = { "ichnicht", "er", "luegt", "ernicht" } },
		{ masken = 4, wahr = 1, arten = { "ichnicht", "er", "oder", "ernicht", "luegt" } },
		{ masken = 4, wahr = 2, arten = { "er", "oder", "luegt", "wahr", "ernicht" } },
	},
}
-- ── Festlied: jede Zeile ein Takt aus 16 Schritten. D = Don (Mitte), K = Ka (Rand) ──
local FESTLIED = {
	"D.......D.......",
	"D.......D...D...",
	"D...K...D...K...",
	"D...K...D.D.K...",
	"D...K...D.D.K...",
	"D.D.K...D.D.K...",
	"D...D.D.K...K...",
	"D.D.D.D.K...D...",
	"K...D...K...D.D.",
	"K.K.D...K.K.D...",
	"D..D..D.K...K...",
	"D..D..D.K.K.D...",
	"D.K.D.K.D...K...",
	"D.K.D.K.D.D.K...",
	"D..D..D.K.K.K...",
	"D.D.D.D.D...K...",
	"D.D.K.D.D.D.K...",
	"K.D.K.D.K.K.D...",
	"D..D..D.D..D..K.",
	"D...K...D.D.D...",
}
local TOENE = { 293.66, 349.23, 392, 440, 523.25 } -- Klanglaternen (Moll-Pentatonik)
local LATERNENFARBEN = { "#ff5a4a", "#ffb03a", "#5fe08a", "#4ab8ff", "#c07cff" }
local RAUCHWEGE = {
	{ { -50, -154 }, { -33, -172 }, { -40, -186 }, { -34, -204 }, { -36, -236 }, { -22, -256 }, { 28, -262 } },
	{ { -50, -154 }, { -64, -170 }, { -64, -192 }, { -73, -214 }, { -66, -246 } },
	{ { -50, -154 }, { -30, -168 }, { -22, -186 }, { 20, -186 }, { 34, -178 }, { 54, -190 }, { 68, -208 } },
}
-- Tempelglocke → Versteck
local ALLE = H.kette(GEBER, HUETER)
local function quest(id)
	for _, g in ipairs(ALLE) do
		for _, q in ipairs(g.quests) do
			if q.id == id then
				return { g = g, q = q }
			end
		end
	end
	return nil
end

return require(script.Parent.Abgleich)({
	EVENT = EVENT,
	GEBER = GEBER,
	HAENDLER = HAENDLER,
	MIKO = MIKO,
	GABEN = GABEN,
	WAECHTERLOESUNG = WAECHTERLOESUNG,
	WAECHTERSTART = WAECHTERSTART,
	SPIEGEL = SPIEGEL,
	MUENZEN = MUENZEN,
	MUTATION = MUTATION,
	WAREN = WAREN,
	WALDPFAD = WALDPFAD,
	GEYSIRE = GEYSIRE,
	HUETER = HUETER,
	GEBIETE = GEBIETE,
	REISE = REISE,
	KARTE = KARTE,
	ORTE = ORTE,
	ONI = ONI,
	GLOCKEN = GLOCKEN,
	GEDICHTE = GEDICHTE,
	KLANRINGE = KLANRINGE,
	MASKEN = MASKEN,
	FESTLIED = FESTLIED,
	TOENE = TOENE,
	LATERNENFARBEN = LATERNENFARBEN,
	RAUCHWEGE = RAUCHWEGE,
	ALLE = ALLE,
	quest = quest,
})
`,

'Gemeinsam/Kern/Denken': `-- Rechenkern der Rätsel. Aus einer Zahl (Saat) entsteht auf dem Server und auf dem Gerät dasselbe Rätsel.
-- So kann der Server jede Lösung nachrechnen, statt dem Gerät zu glauben.
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)

local wasserLauf
-- Zufallsreihe mit festem Start: rechnet in JavaScript und Luau gleich
local function zufallsreihe(saat)
	local s = saat % 2147483646 + 1
	return function()
		s = s * 16807 % 2147483647
		return s / 2147483647
	end
end
-- ── Das Lied der Laternen ── Töne 0–4, nie drei gleiche hintereinander
local function liedFolge(saat, n)
	local z = zufallsreihe(saat)
	local r = {}
	for i = 0, n - 1 do
		local t = math.floor(z() * 5)
		if i > 1 and r[i] == t and r[i - 1] == t then
			t = (t + 1 + math.floor(z() * 4)) % 5
		end
		table.insert(r, t)
	end
	return r
end
-- ── Siegel der Klans ── vier Ringe mit acht Stellungen, 0 = Goldmarke oben
local STUFEN = 8
local function siegelZug(ringe, k)
	local q = D.KLANRINGE.kopplung[k + 1]
	local r = H.kette(ringe)
	r[k + 1] = H.rest(r[k + 1] + 1, STUFEN)
	r[q[1] + 1] = H.rest(r[q[1] + 1] + q[2], STUFEN)
	return r
end
local function siegelStart(saat)
	local z = zufallsreihe(saat)
	local r = { 0, 0, 0, 0 }
	for k = 0, 3 do
		local n = 2 + math.floor(z() * 3)
		local q = D.KLANRINGE.kopplung[k + 1]
		for i = 0, n - 1 do
			r = H.kette(r)
			r[k + 1] = H.rest(r[k + 1] - 1, STUFEN)
			r[q[1] + 1] = H.rest(r[q[1] + 1] - q[2], STUFEN)
		end
	end
	return if H.alle(r, function(x) return x == 0 end) then { 7, 6, 0, 0 } else r
end
local function siegelOffen(r) return H.alle(r, function(x) return x == 0 end) end
-- ── Der Lauf des Wassers ── Rohre mit Öffnungen oben, rechts, unten, links
local ROHR = { I = { true, false, true, false }, L = { true, true, false, false }, T = { true, true, true, false } }
local N = 5
local RX = { 0, 1, 0, -1 }
local RY = { -1, 0, 1, 0 }
local function offen(z, richtung) return ROHR[z.art][H.rest(richtung - z.dreh, 4) + 1] end
local function wasserFeld(saat)
	local z = zufallsreihe(saat)
	local besucht = H.reihe(N * N, function() return false end)
	local weg = nil
	-- Weg von der Quelle (oben links) zum Brunnen (unten rechts), mindestens 13 Felder lang
	local function suche(x, y, pfad)
		if weg then
			return
		end
		local i = y * N + x
		besucht[i + 1] = true
		table.insert(pfad, i)
		if x == N - 1 and y == N - 1 then
			if #pfad >= 13 then
				weg = H.kette(pfad)
			end
		else
			local o = { 0, 1, 2, 3 }
			for k = 3, 1, -1 do
				local j = math.floor(z() * (k + 1))
				o[k + 1], o[j + 1] = o[j + 1], o[k + 1]
			end
			for _, r in ipairs(o) do
				local a = x + RX[r + 1]
				local b = y + RY[r + 1]
				if a >= 0 and b >= 0 and a < N and b < N and not besucht[b * N + a + 1] then
					suche(a, b, pfad)
				end
			end
		end
		table.remove(pfad)
		besucht[i + 1] = false
	end
	suche(0, 0, {})
	local arten = H.reihe(N * N, function()
		local w = z()
		return if w < 0.4 then "L" else if w < 0.75 then "I" else "T"
	end)
	H.jedes(weg, function(i, n)
		local x = i % N
		local y = math.floor(i / N)
		local rein = 3
		local raus = 1
		for r = 0, 3 do
			local j = (y + RY[r + 1]) * N + x + RX[r + 1]
			if n > 0 and weg[n] == j then
				rein = r
			end
			if n < #weg - 1 and weg[n + 2] == j then
				raus = r
			end
		end
		arten[i + 1] = if H.rest(rein - raus, 4) == 2 then "I" else "L"
	end)
	local zellen = H.abbild(arten, function(art) return { art = art, dreh = math.floor(z() * 4) } end)
	if wasserLauf(zellen).ziel then
		zellen[1].dreh = H.rest(zellen[1].dreh + 1, 4)
	end -- nie schon gelöst
	return zellen
end
-- Wohin fließt das Wasser? voll[i] = Schritt ab der Quelle (oder -1)
function wasserLauf(zellen)
	local voll = H.reihe(N * N, function() return -1 end)
	local ziel = false
	if not offen(zellen[1], 3) then
		return { voll = voll, ziel = ziel }
	end
	voll[1] = 0
	local l = { 0 }
	local k = 0
	while k < #l do
		local i = l[k + 1]
		local x = i % N
		local y = math.floor(i / N)
		k += 1
		for r = 0, 3 do
			if offen(zellen[i + 1], r) then
				local a = x + RX[r + 1]
				local b = y + RY[r + 1]
				if i == N * N - 1 and r == 1 then
					ziel = true
				end
				if a >= 0 and b >= 0 and a < N and b < N then
					local j = b * N + a
					if voll[j + 1] < 0 and offen(zellen[j + 1], H.rest(r + 2, 4)) then
						voll[j + 1] = voll[i + 1] + 1
						table.insert(l, j)
					end
				end
			end
		end
	end
	return { voll = voll, ziel = ziel }
end
-- ── Wer lügt? ── satz = { art, a, b }; genau „wahr“ Masken sagen die Wahrheit
local function stimmt(satz, i, p, t)
	if satz.art == "ich" then
		return p == i
	end
	if satz.art == "ichnicht" then
		return p ~= i
	end
	if satz.art == "er" then
		return p == satz.a
	end
	if satz.art == "ernicht" then
		return p ~= satz.a
	end
	if satz.art == "oder" then
		return p == satz.a or p == satz.b
	end
	if satz.art == "luegt" then
		return not t[satz.a + 1]
	end
	return t[satz.a + 1]
end
local function moeglich(saetze, wahr, p)
	local n = #saetze
	for m = 0, 2 ^ n - 1 do
		local t = H.reihe(n, function(i) return math.floor(m / 2 ^ i) % 2 == 1 end)
		local zahl = 0
		for _, x in ipairs(t) do
			if x then
				zahl += 1
			end
		end
		if zahl == wahr and H.alle(saetze, function(s, i) return stimmt(s, i, p, t) == t[i + 1] end) then
			return true
		end
	end
	return false
end
local function maskenRaetsel(saat, runde)
	local z = zufallsreihe(saat * 7 + runde * 131 + 5)
	local R = D.MASKEN.runden[runde + 1]
	local n = R.masken
	for v = 0, 899 do
		local saetze = H.reihe(n, function(i)
			local art = R.arten[math.floor(z() * #R.arten) + 1]
			local a = math.floor(z() * (n - 1))
			if a >= i then
				a += 1
			end
			local b = math.floor(z() * n)
			while b == a or b == i do
				b = (b + 1) % n
			end
			return { art = art, a = a, b = b }
		end)
		local doppelt = false
		for i = 0, n - 1 do
			for j = 0, i - 1 do
				local x = saetze[i + 1]
				local y = saetze[j + 1]
				if x.art == y.art and (x.a == y.a or x.art == "ich" or x.art == "ichnicht") then
					doppelt = true
				end
			end
		end
		if not doppelt then
			local l = {}
			for p = 0, n - 1 do
				if moeglich(saetze, R.wahr, p) then
					table.insert(l, p)
				end
			end
			if #l == 1 then
				return { saetze = saetze, wahr = R.wahr, loesung = l[1] }
			end
		end
	end
	return {
		saetze = H.reihe(n, function(i) return { art = if i == 0 then "ich" else "er", a = if i == 0 then 1 else 0, b = 2 } end),
		wahr = n,
		loesung = 0,
	}
end
local function maskenSatz(s)
	local N1 = D.MASKEN.namen[s.a + 1]
	local N2 = D.MASKEN.namen[s.b + 1]
	if s.art == "ich" then
		return "Ich habe den Fuchsstein."
	end
	if s.art == "ichnicht" then
		return "Ich habe den Fuchsstein nicht."
	end
	if s.art == "er" then
		return N1 .. " hat den Fuchsstein."
	end
	if s.art == "ernicht" then
		return N1 .. " hat den Fuchsstein nicht."
	end
	if s.art == "oder" then
		return N1 .. " oder " .. N2 .. " hat den Fuchsstein."
	end
	if s.art == "luegt" then
		return N1 .. " lügt."
	end
	return N1 .. " sagt die Wahrheit."
end
-- ── Fünf Glocken ──
local function gedicht(saat) return D.GEDICHTE[math.floor(zufallsreihe(saat)() * #D.GEDICHTE) + 1] end

return {
	zufallsreihe = zufallsreihe,
	liedFolge = liedFolge,
	STUFEN = STUFEN,
	siegelZug = siegelZug,
	siegelStart = siegelStart,
	siegelOffen = siegelOffen,
	ROHR = ROHR,
	N = N,
	offen = offen,
	wasserFeld = wasserFeld,
	wasserLauf = wasserLauf,
	maskenRaetsel = maskenRaetsel,
	maskenSatz = maskenSatz,
	gedicht = gedicht,
}
`,

'Gemeinsam/Kern/Eingabe': `-- Tasten und Gamepad. Die Spiellogik kennt nur Namen: „E“, „Leer“, „Ja“, „Weg“, „W“, „1“ …
local UserInputService = game:GetService("UserInputService")
local GuiService = game:GetService("GuiService")
local T = require(script.Parent.Takt)

local E = {}
local hoerer = {}
local TASTE = {
	Space = "Leer", LeftShift = "Umschalt", RightShift = "Umschalt", Return = "Ja", KeypadEnter = "Ja",
	Escape = "Weg", Backspace = "Weg", X = "Weg", -- Escape gehört in Roblox dem Menü, darum gehen auch X und Rücktaste
	One = "1", Two = "2", Three = "3", Four = "4", Five = "5", Six = "6", Seven = "7", Eight = "8", Nine = "9", Zero = "0",
	KeypadOne = "1", KeypadTwo = "2", KeypadThree = "3", KeypadFour = "4", KeypadFive = "5",
	-- Gamepad
	ButtonX = "E", ButtonB = "Weg", ButtonA = "Leer", ButtonY = "J", ButtonL1 = "F", ButtonR1 = "K", ButtonL2 = "Umschalt",
	DPadUp = "W", DPadDown = "S", DPadLeft = "A", DPadRight = "D",
}
local function melde(name, an)
	for _, h in ipairs(table.clone(hoerer)) do
		if h.an then
			local ok, fehler = xpcall(h.fn, debug.traceback, name, an)
			if not ok then warn("[Jadefest] Taste: " .. tostring(fehler)) end
		end
	end
end
local function nimm(e, an)
	local art = e.UserInputType
	if art ~= Enum.UserInputType.Keyboard and not string.find(art.Name, "Gamepad", 1, true) then return end
	if UserInputService:GetFocusedTextBox() then return end
	local k = e.KeyCode.Name
	-- Mit dem Gamepad drückt A den ausgewählten Knopf, dann ist es keine Taste
	if k == "ButtonA" and GuiService.SelectedObject then return end
	melde(TASTE[k] or k, an)
end
function E.start()
	T.rest(UserInputService.InputBegan:Connect(function(e) nimm(e, true) end))
	T.rest(UserInputService.InputEnded:Connect(function(e) nimm(e, false) end))
end
function E.auf(fn)
	local h = { fn = fn, an = true }
	table.insert(hoerer, h)
	return h
end
function E.weg(h)
	if not h then return end
	h.an = false
	local i = table.find(hoerer, h)
	if i then table.remove(hoerer, i) end
end
-- Mit dem Gamepad: ersten Knopf auswählen, sobald ein Fenster offen ist
function E.gamepad()
	return UserInputService.GamepadEnabled and string.find(UserInputService:GetLastInputType().Name, "Gamepad", 1, true) ~= nil
end
function E.waehle(gui)
	if not E.gamepad() then return end
	local s = GuiService.SelectedObject
	if s and s:IsDescendantOf(gui) then return end
	GuiService:Select(gui)
end
function E.ende()
	table.clear(hoerer)
	GuiService.SelectedObject = nil
end

return E
`,

'Gemeinsam/Kern/Enthuellung': `-- Große Momente: Quest geschafft, neue limitierte Münze, Mutation
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local B = require(script.Parent.Teile)
local K = require(script.Parent.Kopf)
local M_Sitzung = require(script.Parent.Sitzung)
local muenzDaten, sperre = M_Sitzung.muenze, M_Sitzung.sperre

local C = B.C
local V = B.V
local M = P.BUEHNE
local function ort(x, y, z) return { M[1] + x, M[2] + y, M[3] + z } end
-- Jademünzen fliegen von der Mitte zur Anzeige oben links
local function jadeRegen(n)
	local a = P.schirm()
	local g = P.gui("Jaderegen", 45)
	local z = math.min(18, 5 + math.floor(n / 12))
	local s = K.U.s
	local zx = 30 * s
	local zy = 36 * s
	for i = 0, z - 1 do
		local w = math.random() * 6.28
		local r = 60 + math.random() * 120
		local d = 26 + math.random() * 16
		local x = a.b / 2 + math.cos(w) * r
		local y = a.h * 0.46 + math.sin(w) * r * 0.6
		local j = B.jade(d, { Position = P.o(a.b / 2, a.h * 0.46), AnchorPoint = P.v2(0.5, 0.5), Parent = g })
		P.tween(j, { Position = P.o(x, y), Rotation = math.random() * 90 - 45 }, 0.38, "Quart")
		P.spaeter(0.42 + i * 0.045, function()
			P.tween(j, { Position = P.o(zx, zy), Size = P.o(d * 0.7, d * 0.7) }, 0.46, "Quad", "In")
			P.spaeter(0.46, function()
				P.weg(j)
				P.ton("jade", { stufe = i })
			end)
		end)
	end
	local t = B.goldtext("+" .. n, 54, { Size = P.o(300, 60), Position = P.ud(0.5, 0, 0.68, 0), AnchorPoint = P.v2(0.5, 0.5), ZIndex = 4, Parent = g })
	P.tween(t, { Position = P.ud(0.5, 0, 0.68, -46) }, 1.1, "Quart")
	P.spaeter(0.8, function() P.tween(t, { TextTransparency = 1 }, 0.4) end)
	P.spaeter(1.6 + z * 0.05, function() P.weg(g) end)
end
-- Drei Sterne schlagen nacheinander ein
local function sterneZeigen(n, rekord)
	local a = P.schirm()
	local hoch = a.art == "hoch"
	local s = if hoch then a.b / 420 else H.klemme(math.min(a.h / 640, a.b / 900), 0.55, 1.3)
	local g = P.gui("Sterne", 46)
	local l = B.rahmen({
		Size = P.o(330, 130),
		Position = P.ud(0.5, 0, 0.42, -(if hoch then 150 else 158) * s),
		AnchorPoint = P.v2(0.5, 0.5),
		Parent = g,
	}, { B.skaliert(s) })
	for i = 0, 2 do
		B.text("★", 84, {
			Size = P.o(100, 100),
			Position = P.o(15 + i * 100, if i == 1 then 0 else 16),
			TextColor3 = C.lack3,
			TextTransparency = 0.25,
			Font = "dick",
			Parent = l,
		}, { B.strich(C.lack0, 3) })
	end
	task.wait(0.45)
	for i = 0, n - 1 do
		local sk = B.skaliert(2.6)
		B.text("★", 88, {
			Size = P.o(100, 100),
			Position = P.o(15 + i * 100, if i == 1 then 0 else 16),
			TextColor3 = P.farbe("#ffd24a"),
			Font = "dick",
			ZIndex = 3,
			Parent = l,
		}, { B.strich(C.goldD, 4), sk })
		P.tween(sk, { Scale = 1 }, 0.17, "Quad", "In")
		task.wait(0.16)
		P.ton("siegel", { stufe = i + 1 })
		P.wackel(0.12 + i * 0.06, 0.2)
		local sch = B.schein(150, C.gold, 0.12, { Position = P.o(65 + i * 100, if i == 1 then 50 else 66), ZIndex = 2, Parent = l })
		P.spaeter(0.25, function() P.weg(sch) end)
		task.wait(0.16)
	end
	if rekord and n == 3 then
		P.ton("glitzer")
		K.blitz("#ffe9ae", 0.25, 0.4)
	end
	task.wait(1.5)
	local w = P.kind(l, "UIScale")
	P.tween(w, { Scale = 0.01 }, 0.25, "Back", "In")
	task.wait(0.26)
	P.weg(g)
end
local function questFertig(g, q, r)
	P.ton("sieg")
	P.geste("jubel")
	K.hinweiseWeg()
	local i = P.ich()
	P.puff({ i[1], i[2] + 3, i[3] }, "gold", 46)
	P.puff({ i[1], i[2] + 3, i[3] }, "bluete", 26)
	P.puff({ i[1], i[2] + 1, i[3] }, "ring", 1, g.farbe)
	if r.lohn > 0 then
		P.spaeter(0.7, function() jadeRegen(r.lohn) end)
	end
	P.lauf(function() sterneZeigen(r.sterne, r.rekord) end)
	K.banner("Quest geschafft!", if r.lohn > 0 then q.titel else q.titel .. " · heute schon belohnt", "達", g.farbe, 2)
end
-- Bildausschnitt der Bühne je nach Bildschirm: Kamera, Ziel, Öffnung
local function sicht(art, nah)
	if art == "hoch" then
		return { ort(0, 0.6, 25 - nah), ort(0, -2.3, 0), 44 }
	end
	if art == "quer" then
		return { ort(3.9, 0.9, 15.5 - nah), ort(3.9, 0.1, 0), 42 }
	end
	return { ort(0, 0.7, 18.6 - nah), ort(0, -2.05, 0), 42 }
end
local function kamera(nah, dauer, stil)
	if stil == nil then stil = "Sine" end
	local k = sicht(P.schirm().art, nah)
	P.kameraFahrt(k[1], k[2], dauer, stil, k[3])
end
local function schrift(g, titel, name, text, chips, hex)
	local a = P.schirm()
	local hoch = a.art == "hoch"
	local quer = a.art == "quer"
	local s = if hoch then H.klemme(a.b / 390, 0.8, 1.25) else if quer then H.klemme(a.h / 400, 0.7, 1.1) else H.klemme(math.min(a.h / 720, a.b / 1100), 0.7, 1.2)
	local b = if hoch then 372 else if quer then 430 else 900
	local l = P.E("CanvasGroup", {
		Size = P.o(b, if hoch then 330 else 280),
		AnchorPoint = if hoch or not quer then P.v2(0.5, 1) else P.v2(1, 0.5),
		Position = if hoch then P.ud(0.5, 0, 1, -104 * s) else if quer then P.ud(1, -14, 0.5, -34 * s) else P.ud(0.5, 0, 1, -92 * s),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		GroupTransparency = 1,
		Parent = g,
	}, { B.liste(if hoch then 7 else 6, { x = "Center", y = if quer then "Center" else "Bottom" }), B.skaliert(s) })
	B.text(titel, 21, {
		Size = P.ud(1, 0, 0, 26),
		LayoutOrder = 1,
		Font = "dick",
		TextColor3 = P.farbe(H.mischfarbe(hex, "#ffffff", 0.4)),
		Parent = l,
	}, { B.strich(C.lack0, 2) })
	B.goldtext(name, if hoch then 42 else if quer then 40 else 64, {
		Size = P.ud(1, 0, 0, if hoch then 48 else if quer then 46 else 74),
		AutomaticSize = "Y",
		TextWrapped = true,
		LayoutOrder = 2,
		Parent = l,
	})
	B.trenner(math.min(b, 420), { LayoutOrder = 3, Parent = l })
	B.text(text, if hoch or quer then 18 else 22, { Size = P.o(math.min(b - 10, 640), 26), AutomaticSize = "Y", TextWrapped = true, LayoutOrder = 4, Parent = l }, { B.strich(C.lack0, 2) })
	local r = B.rahmen({ Size = P.ud(1, 0, 0, 40), LayoutOrder = 5, Parent = l }, { B.liste(10, { quer = true, x = "Center", y = "Center" }) })
	H.jedes(chips, function(c, i)
		P.E("Frame", {
			AutomaticSize = "X",
			Size = P.o(0, 34),
			BackgroundColor3 = C.weiss,
			BorderSizePixel = 0,
			LayoutOrder = i,
			Parent = r,
		}, {
			B.ecke(17),
			B.verlauf(V.lack, 90),
			B.strich(C.weiss, 1.5, 0, V.gold),
			B.rand(14, 0, 14, 0),
			B.liste(0, { quer = true, y = "Center" }),
			B.text(c, 17, { AutomaticSize = "X", Size = P.o(0, 34), Font = "dick", TextColor3 = C.goldH }),
		})
	end)
	P.tween(l, { GroupTransparency = 0 }, 0.5)
	return l
end
local function knopfWarten(g, text)
	local klar = false
	local a = P.schirm()
	local s = if a.art == "gross" then 1 else 0.86
	local k = B.knopf(text, 260, 62, "gold", function() klar = true end, {
		Position = if a.art == "quer" then P.ud(1, -229 * H.klemme(a.h / 400, 0.7, 1.1), 1, -14) else P.ud(0.5, 0, 1, -20),
		AnchorPoint = P.v2(0.5, 1),
		Parent = B.rahmen({ Size = P.ud(1, 0, 1, 0), Parent = g }),
	})
	if s < 1 then
		k.Size = P.o(220, 54)
	end
	local h = P.aufTaste(function(n, an)
		if an and (n == "E" or n == "Ja" or n == "Leer") then
			klar = true
		end
	end)
	while not klar do
		task.wait(0)
	end
	P.tasteWeg(h)
	P.ton("klick")
end
-- Bühne betreten und verlassen (hinter den Schiebetüren)
local function buehneAuf(hex)
	sperre(true)
	K.tueren(true)
	P.zeigeIch(false)
	P.buehne(true)
	local b = P.ding("buehnenbild", M, 0, 1)
	P.dingFarbe(b, hex)
	return b
end
local function buehneZu(b)
	K.tueren(true)
	P.dingWeg(b)
	P.buehne(false)
	P.zeigeIch(true)
	P.kameraFrei(0)
	task.wait(0.15)
	K.tueren(false)
	sperre(false)
end
-- Münze steigt aus dem Licht, dreht sich aus und bleibt pendelnd stehen
local function auftritt(name, platz)
	if platz == nil then platz = 1 end
	local d = P.ding(name, ort(0, 0, 0), 0, 0.01)
	local z = { t = 0, s = 0.01, weg = false }
	local h = P.jedesBild(function(dt)
		z.t += dt
		local e = math.min(1, z.t / 1.5)
		local q = 1 - (1 - e) ^ 4
		local s = 1.7 / math.min(platz, 1.48) * (if e < 1 then q * (1 + 0.16 * math.sin(e * 3.1416)) else 1)
		P.dingSkala(d, s)
		P.dingSetze(d, ort(0, math.sin(z.t * 1.3) * 0.16 - (1 - q) * 3.4, 0), 0, (1 - q) * 1260 + math.sin(z.t * 0.8) * 26 * math.min(1, z.t / 3), 0)
	end)
	z.d = d
	z.ende = function()
		P.trenne(h)
		P.dingWeg(d)
	end
	return z
end
local function feuerwerk(hex)
	P.puff(ort(0, 0, 0.5), "strich", 40, hex)
	P.puff(ort(0, 0, 0), "gold", 80)
	P.puff(ort(0, 0, 0), "welle", 1, hex)
	P.puff(ort(0, 0, 0.8), "stern", 16)
	P.puff(ort(0, -4, 0), "aufstieg", 60, hex)
	K.blitz("#fff6da", 0.85, 0.7)
	P.wackel(0.35, 0.5)
end
local function dreiNullen(n) return if n > 0 then "Nr. " .. H.nummer(n) else "Limitiert" end
-- Neue limitierte Münze { id, nr }; bleibt auf der Bühne, wenn weiter = true
local function neueMuenze(m, geheim)
	if geheim == nil then geheim = false end
	local d = muenzDaten(m.id)
	local b = buehneAuf(d.farbe)
	kamera(-3, 0)
	task.wait(0.1)
	K.tueren(false)
	kamera(0, 2.6)
	P.ton("wirbel")
	for i = 0, 5 do
		P.puff(ort(0, -4, 0), "aufstieg", 14 + i * 6, d.farbe)
		if geheim then
			P.wackel(0.08 + i * 0.05, 0.3)
		end
		task.wait(0.24)
	end
	local z = auftritt("muenze:" .. m.id, d.platz)
	feuerwerk(d.farbe)
	P.ton(if geheim then "bruell" else "gong")
	task.wait(0.25)
	P.ton("fanfare")
	task.wait(1)
	local g = P.gui("Enthuellung", 50)
	schrift(g, if geheim then "Geheime limitierte Münze" else "Limitierte Münze", d.name, d.text, { dreiNullen(m.nr), "Wert " .. H.tausender(d.wert), if geheim then "Nur im Ritual" else "Nur beim Jadefest" }, d.farbe)
	local f = P.jedesBild(function(dt)
		if math.random() < dt * 3 then
			P.puff(ort(math.random() * 6 - 3, math.random() * 5 - 2.5, 1), "stern", 1)
		end
	end)
	task.wait(0.5)
	knopfWarten(g, "In die Sammlung")
	P.trenne(f)
	P.weg(g)
	P.puff(ort(0, 0, 0), "gold", 40)
	buehneZu(b)
	z.ende()
end
-- Ergebnis des Rituals für die gewählte Münze. w = { bild, name, wert, farbe }
local function mutationZeigen(w, mutiert)
	local mu = D.MUTATION
	local b = buehneAuf(mu.farbe)
	kamera(-2, 0)
	local md = H.finde(D.MUENZEN, function(x) return x.id == w.bild end)
	local pl = if md then md.platz else 1
	local z = auftritt("muenze:" .. w.bild, pl)
	task.wait(0.1)
	K.tueren(false)
	kamera(1, 3)
	task.wait(1.1)
	P.ton("wirbel")
	-- Spannung: Herzschlag wird schneller, Licht bricht aus der Münze, dann ein Moment Stille
	for i = 0, 11 do
		P.ton(if i % 2 == 0 then "don" else "klack")
		P.puff(ort(0, -3.6, 0), "aufstieg", 10 + i * 5, mu.farbe)
		P.puff(ort(0, 0, 0.6), "jade", 6 + i * 3)
		if i > 3 then
			P.puff(ort(0, 0, 0.8), "strich", i, if i % 2 == 0 then "#ffffff" else mu.farbe)
		end
		if i % 4 == 3 then
			K.blitz(mu.farbe, 0.12 + i * 0.02, 0.3)
			P.puff(ort(0, 0, 0), "ring", 1, mu.farbe)
		end
		P.wackel(0.04 + i * 0.03, 0.25)
		if i == 4 then
			kamera(3.4, 2.2)
		end
		task.wait(math.max(0.13, 0.42 - i * 0.028))
	end
	P.ton("hauch")
	kamera(5, 0.8, "Quad")
	task.wait(0.95)
	local g = P.gui("Enthuellung", 50)
	if mutiert then
		kamera(1, 0.5, "Quad")
		P.ton("donner")
		K.blitz("#8dffcb", 1, 0.9)
		task.wait(0.08)
		z.ende()
		z = auftritt("muenze:" .. w.bild .. ":" .. mu.id, 1.48)
		feuerwerk(mu.farbe)
		P.ton("bruell")
		task.wait(0.3)
		P.ton("fanfare")
		task.wait(1.1)
		schrift(g, mu.name .. " · Mutation", w.name, mu.text, { "×" .. D.EVENT.mutationFaktor, "Wert " .. H.tausender(w.wert * D.EVENT.mutationFaktor), "Mythisch" }, mu.farbe)
	else
		kamera(1, 1.4)
		P.puff(ort(0, 0, 0.6), "jade", 40)
		P.puff(ort(0, 0, 0), "welle", 1, mu.farbe)
		K.blitz("#8dffcb", 0.4, 0.8)
		task.wait(0.5)
		schrift(g, "Der Drache hat deine Münze berührt", w.name, "Diesmal ist seine Seele weitergezogen. Beim nächsten Ritual kann sie bleiben.", { "Chance " .. H.txt(math.round(D.EVENT.mutationChance * 100)) .. " %", "Wert " .. H.tausender(w.wert) }, mu.farbe)
	end
	task.wait(0.5)
	knopfWarten(g, "Weiter")
	P.weg(g)
	buehneZu(b)
	z.ende()
end

return {
	ort = ort,
	jadeRegen = jadeRegen,
	sterneZeigen = sterneZeigen,
	questFertig = questFertig,
	sicht = sicht,
	buehneAuf = buehneAuf,
	buehneZu = buehneZu,
	neueMuenze = neueMuenze,
	mutationZeigen = mutationZeigen,
}
`,

'Gemeinsam/Kern/Fenster': `-- Fenster: Questbuch, Jade-Laden, Sammlung und Münzwahl für das Ritual
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local R = require(script.Parent.Regeln)
local B = require(script.Parent.Teile)
local K = require(script.Parent.Kopf)
local M_Sitzung = require(script.Parent.Sitzung)
local S, frage, sperre, beiAenderung = M_Sitzung.S, M_Sitzung.frage, M_Sitzung.sperre, M_Sitzung.beiAenderung

local setzeWahl
local C = B.C
local V = B.V
local F = { offen = nil, wahl = {}, neuAuf = false, folge = 0 }
local hin = { leite = nil } -- setzt ablauf.js: führt den Spieler zu einer Quest
-- ── Rahmen für alle Fenster ── masse = { gross: [b, h], quer: [b, h], hoch: [b, h] }; bau(tafel, art) füllt es
local function zu()
	local f = F.offen
	if not f then
		return
	end
	F.offen = nil
	P.tasteWeg(f.taste)
	P.ohneGroesse(f.groesse)
	P.ton("zu")
	P.tween(f.sk, { Scale = f.sk.Scale * 0.88 }, 0.15, "Quad", "In")
	if not P.ruhig() then
		P.tween(f.tafel, { Position = P.ud(0.5, 0, 0.5, 60 * f.s) }, 0.15, "Quad", "In")
	end
	P.tween(f.grund, { BackgroundTransparency = 1 }, 0.16)
	P.spaeter(0.15, function() P.weg(f.gui) end)
	sperre(false)
	if f.ende then
		f.ende()
	end
end
-- Beim Öffnen springen die Teile nacheinander herein. n = Reihenfolge; sk = eigener UIScale des Teils, falls es einen hat
local function frischAuf() return F.neuAuf end
local function einblenden(k, n, sk)
	if not F.neuAuf or P.ruhig() then
		return
	end
	local s = sk
	if s == nil then
		s = P.kind(k, "UIScale")
		if not s then
			s = B.skaliert(1)
			s.Parent = k
		end
	end
	local ziel = s.Scale
	s.Scale = ziel * 0.72
	k.Visible = false
	P.spaeter(0.1 + n * 0.045, function()
		if P.lebt(k) then
			k.Visible = true
			P.tween(s, { Scale = ziel }, 0.32, "Back")
		end
	end)
end
local function glanz(t, b, h)
	-- goldener Lichtstreif wandert einmal über die Tafel
	local g = P.E("CanvasGroup", { Name = "Glanz", Size = P.ud(1, 0, 1, 0), BackgroundTransparency = 1, BorderSizePixel = 0, ZIndex = 20, Parent = t }, { B.ecke(22) })
	local s = P.E("Frame", {
		Size = P.o(150, h * 1.7),
		Position = P.o(-240, h / 2),
		AnchorPoint = P.v2(0.5, 0.5),
		Rotation = 20,
		BackgroundColor3 = C.goldH,
		BorderSizePixel = 0,
		Parent = g,
	}, { B.verlauf(P.verlauf({ { 0, "#fff3cf" }, { 1, "#ffd27a" } }), 0, P.zfolge({ { 0, 1 }, { 0.5, 0.72 }, { 1, 1 } })) })
	P.spaeter(0.16, function()
		if P.lebt(s) then
			P.tween(s, { Position = P.o(b + 260, h / 2) }, 0.75, "Sine")
		end
	end)
	P.spaeter(1, function() P.weg(g) end)
end
local function auf(titel, kanji, masse, bau, ende)
	if F.offen then
		zu()
	end
	sperre(true)
	P.ton("auf")
	local g = P.gui("Fenster", 30)
	P.fange(g)
	local f = { gui = g, ende = ende, sk = nil, tafel = nil, neu = nil }
	F.neuAuf = true
	f.grund = P.E("TextButton", {
		Name = "Grund",
		Text = "",
		Size = P.ud(1, 0, 1, 0),
		BackgroundColor3 = C.lack0,
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		AutoButtonColor = false,
		Parent = g,
	})
	P.klick(f.grund, zu)
	P.tween(f.grund, { BackgroundTransparency = 0.3 }, 0.25)
	f.neu = function()
		local a = P.schirm()
		local m = if a.art == "hoch" then masse.hoch else if a.art == "quer" then masse.quer else masse.gross
		local s = math.min(a.b * (if a.art == "gross" then 0.92 else 0.965) / m[1], (a.h - 14) / (m[2] + 46), 1.3)
		if f.tafel then
			P.weg(f.tafel)
		end
		f.sk = B.skaliert(s)
		f.s = s
		local t = B.tafel(m[1], m[2], { Position = P.ud(0.5, 0, 0.5, 14 * s), AnchorPoint = P.v2(0.5, 0.5), Parent = g }, { f.sk })
		local ts = B.titelschild(titel, kanji, math.min(m[1] - 88, 560), if a.art == "hoch" then { Position = P.ud(0.5, -18, 0, -30) } else {})
		ts.Parent = t
		f.m = m
		f.schild = ts
		P.fange(t)
		B.kreuz(zu, {
			Position = if a.art == "hoch" then P.ud(1, -24, 0, 0) else P.ud(1, -6, 0, 4),
			Size = if a.art == "quer" then P.o(58, 58) else P.o(48, 48),
			ZIndex = 12,
			Parent = t,
		})
		f.tafel = t
		f.art = a.art
		bau(t, a.art)
	end
	F.offen = f
	local erst = true
	f.groesse = P.beiGroesse(function()
		f.neu()
		if erst then
			erst = false
			local z = f.s
			local t = f.tafel
			F.neuAuf = false
			f.sk.Scale = z * 0.8
			P.tween(f.sk, { Scale = z }, 0.34, "Back")
			if not P.ruhig() then
				t.Position = P.ud(0.5, 0, 0.5, 74 * z)
				t.Rotation = -2.5
				P.tween(t, { Position = P.ud(0.5, 0, 0.5, 14 * z), Rotation = 0 }, 0.38, "Back")
				local o = f.schild.Position
				local sk = B.skaliert(0.3)
				sk.Parent = f.schild
				f.schild.Visible = false
				P.spaeter(0.14, function()
					if P.lebt(f.schild) then
						f.schild.Visible = true
						P.tween(sk, { Scale = 1 }, 0.42, "Back")
					end
				end)
				glanz(t, f.m[1], f.m[2])
			end
		end
	end)
	f.taste = P.aufTaste(function(n, an)
		if not an then
			return
		end
		if n == "Weg" or f.kuerzel and n == f.kuerzel then
			zu()
		end
	end)
	return f
end
local function frisch()
	if F.offen then
		F.offen.neu()
	end
end
beiAenderung(function()
	if F.offen and F.offen.beiAenderung then
		frisch()
	end
end)
-- ── Questbuch ──
local function questKarte(g, q, b, h, art)
	local hoch = art == "hoch"
	local quer = art == "quer"
	local st = S.stand.quests[q.id]
	local da = st ~= nil
	local zuK = R.gesperrt(S.stand, g, q)
	local a = K.ARTEN[q.art]
	local lohn = R.lohnFuer(S.stand, q, S.tag)
	local laeuft = S.quest ~= nil and S.quest.id == q.id
	local x0 = if hoch then 64 else 80
	local rechts = if zuK then 120 else if hoch then 0 else if quer then 296 else 206
	local kx = if quer then 21 else 17
	local k = B.karte(b, h, {}, {
		B.marke(if zuK then "封" else a.zeichen, if hoch then 42 else 54, if zuK then "#7a6a88" else a.farbe, { Position = P.o(12, 12) }),
		B.text(q.titel, if hoch then 24 else 27, {
			Size = P.ud(1, -x0 - (if hoch and da then 82 else rechts) - 8, 0, 30),
			Position = P.o(x0, 9),
			Font = "titel",
			TextColor3 = if zuK then C.grau else C.goldH,
			TextXAlignment = "Left",
		}),
		B.text(if zuK then "Schaff zuerst Suche und Rätsel, dann kommt die Prüfung." else q.kurz, kx, {
			Size = P.ud(1, -x0 - (if zuK and hoch then 0 else rechts) - 8, 0, kx * 2.5),
			Position = P.o(x0, if hoch then 39 else 41),
			TextWrapped = true,
			TextXAlignment = "Left",
			TextYAlignment = "Top",
			TextColor3 = C.grau,
		}),
	})
	local p = B.preis(if da and lohn == 0 then q.lohn else lohn, if hoch then 20 else 23, { Parent = k }, if da then C.grau else C.goldH)
	if hoch then
		p.Position = P.ud(0, if da then 64 else 14, 1, -41)
		if da then
			B.erledigt(40, { Position = P.ud(0, 14, 1, -49), Parent = k })
		end
	elseif quer then
		p.Position = P.ud(1, if zuK then -110 else -280, 0.5, -15)
		if da then
			B.erledigt(44, { Position = P.ud(1, -206, 0.5, -22), Parent = k })
		end
	else
		p.Position = P.ud(1, if zuK then -110 else if da then -190 else -146, 0, 14)
		if da then
			B.erledigt(46, { Position = P.ud(1, -62, 0, 8), Parent = k })
		end
	end
	if da then
		B.sterne(if st.st == nil then 1 else st.st, if hoch then 22 else 21, { Position = if hoch then P.ud(1, -84, 0, 12) else if quer then P.ud(1, -280, 0.5, 17) else P.o(x0, 91), Parent = k })
	end
	if not zuK then
		B.knopf(if laeuft then "Läuft gerade" else "Hinführen", if hoch then 160 else if quer then 144 else 176, if hoch then 46 else if quer then 58 else 46, if laeuft then "dunkel" else if da then "dunkel" else "jade", function()
			if not laeuft then
				zu()
				if hin.leite then
					hin.leite(g, q)
				end
			end
		end, {
			Position = if hoch then P.ud(1, -12, 1, -10) else if quer then P.ud(1, -12, 0.5, 0) else P.ud(1, -12, 1, -14),
			AnchorPoint = if quer then P.v2(1, 0.5) else P.v2(1, 1),
			Parent = k,
			_gross = if hoch then 19 else 21,
		})
	end
	return k
end
local GEBIETE = {
	id = "gebiete",
	name = "Gebiete",
	titel = "Drei Hüter in den neuen Ländern",
	kanji = "地",
	farbe = "#7dd6ff",
	quests = H.abbild(D.HUETER, function(g) return g.quests[1] end),
}
local function questbuch(id)
	if id then
		F.wahl.geber = id
	end
	if F.wahl.geber == nil then
		local o = H.finde(D.GEBER, function(g) return not R.geberFertig(S.stand, g) end)
		F.wahl.geber = if o then o.id else "gebiete"
	end
	local f = auf("Questbuch", "巻", { gross = { 980, 570 }, quer = { 900, 440 }, hoch = { 390, 720 } }, function(t, art)
		local hoch = art == "hoch"
		local quer = art == "quer"
		local land = F.wahl.geber == "gebiete" or H.eins(D.HUETER, function(x) return x.id == F.wahl.geber end)
		local g = if land then GEBIETE else H.finde(D.GEBER, function(x) return x.id == F.wahl.geber end)
		local m = if land then nil else H.finde(D.MUENZEN, function(x) return x.id == g.muenze end)
		local da = m ~= nil and S.stand.muenzen[m.id] ~= nil
		local links = B.rahmen({
			Size = if hoch then P.o(350, 74) else P.ud(0, 226, 1, -74),
			Position = P.o(if hoch then 20 else 26, 46),
			Parent = t,
		}, { B.liste(if hoch then 5 else if quer then 5 else 7, { quer = hoch, x = if hoch then "Center" else "Left" }) })
		H.jedes(H.kette(D.GEBER, { GEBIETE }), function(x, i)
			local an = x.id == g.id
			local sk = B.skaliert(1)
			local d = if hoch then 44 else if quer then 44 else 54
			local st = if x.muenze == nil then H.alle(x.quests, function(q) return S.stand.quests[q.id] ~= nil end) else S.stand.muenzen[x.muenze] ~= nil
			local h = if hoch then 74 else if quer then 56 else 71
			local k = P.E("TextButton", {
				Name = x.id,
				Text = "",
				Size = P.o(if hoch then 54 else 226, h),
				BackgroundColor3 = C.weiss,
				BackgroundTransparency = if an then 0 else 0.4,
				BorderSizePixel = 0,
				AutoButtonColor = false,
				LayoutOrder = i,
				Parent = links,
			}, {
				B.ecke(14),
				B.verlauf(if an then P.verlauf({ { 0, H.mischfarbe(x.farbe, "#160e1f", 0.55) }, { 1, "#1b1127" } }) else V.dunkel, 90),
				B.strich(if an then C.weiss else C.lack3, if an then 2.5 else 1.5, 0, if an then V.gold else nil),
				B.stempel(x.kanji, x.farbe, d, st, { Position = if hoch then P.o(6, 5) else P.o(12, (h - d) / 2) }),
				sk,
			})
			if not hoch then
				B.text(x.name, 25, {
					Size = P.o(130, 28),
					Position = P.o(d + 24, h / 2 - 25),
					Font = "titel",
					TextColor3 = if an then C.goldH else C.papier,
					TextXAlignment = "Left",
					Parent = k,
				})
			end
			H.jedes(x.quests, function(q, j)
				B.raute(if hoch then 7 else 10, if S.stand.quests[q.id] ~= nil then P.farbe(x.farbe) else C.lack3, { Position = if hoch then P.o(15 + j * 12, 62) else P.o(d + 31 + j * 19, h / 2 + 15), Parent = k })
			end)
			B.gefuehl(k, sk)
			einblenden(k, i, sk)
			P.klick(k, function()
				F.wahl.geber = x.id
				frisch()
			end)
		end)
		local b = if hoch then 350 else if quer then 610 else 690
		local x = if hoch then 20 else if quer then 266 else 264
		local y0 = if hoch then 132 else 40
		local kopf = B.rahmen({ Size = P.o(b, if hoch then 96 else if quer then 66 else 104), Position = P.o(x, y0), Parent = t })
		B.text(g.name, 34, {
			Size = P.o(300, 38),
			Position = P.o(6, if quer then 6 else 14),
			Font = "titel",
			TextColor3 = C.goldH,
			TextXAlignment = "Left",
			Parent = kopf,
		})
		B.text(g.titel, if quer then 21 else 18, {
			Size = P.o(300, 24),
			Position = P.o(6, if quer then 40 else 52),
			TextColor3 = C.grau,
			TextXAlignment = "Left",
			Parent = kopf,
		})
		local su = R.sterneSumme(S.stand)
		local d = if hoch then 88 else if quer then 64 else 100
		if land then
			local sr = B.rahmen({
				Size = P.o(if quer then 250 else 170, if quer then 40 else 70),
				Position = P.ud(1, if quer then -256 else -174, 0, if quer then 10 else 12),
				Parent = kopf,
			})
			B.text("★ " .. su .. " / " .. R.sterneMax(), if quer then 28 else 30, { Size = P.ud(1, 0, 0, 36), Font = "dick", TextColor3 = C.goldH, TextXAlignment = "Right", Parent = sr })
			if not quer then
				B.text("Sterne gesammelt", 17, { Size = P.ud(1, 0, 0, 22), Position = P.o(0, 38), TextColor3 = C.grau, TextXAlignment = "Right", Parent = sr })
			end
		else
			local mb = P.E("Frame", {
				Size = P.o(d, d),
				Position = P.ud(1, -d - 4, 0, 2),
				BackgroundColor3 = C.weiss,
				BorderSizePixel = 0,
				Parent = kopf,
			}, { B.kreis(), B.verlauf(V.lack, 90), B.strich(if da then C.weiss else C.lack3, 2, 0, if da then V.gold else nil) })
			P.modellbild(mb, "muenze:" .. m.id, { weit = 11.2 * m.platz, dunkel = not da })
			if not da then
				B.text("?", d * 0.5, { Size = P.ud(1, 0, 1, 0), Font = "dick", TextColor3 = C.goldH, ZIndex = 3, Parent = mb }, { B.strich(C.lack0, 3) })
			end
			if not quer then
				B.text(if da then m.name else "Schaff alle drei Quests für diese Münze.", 17, {
					Size = P.o(if hoch then 146 else 250, if hoch then 64 else 44),
					Position = P.ud(1, -d - 14, 0, d / 2 + 2),
					AnchorPoint = P.v2(1, 0.5),
					TextWrapped = true,
					TextXAlignment = "Right",
					TextColor3 = if da then C.goldH else C.grau,
					Parent = kopf,
				})
			end
		end
		local ho = if hoch then 142 else if quer then 94 else 124
		local l = B.rahmen({ Size = P.o(b, 3 * ho + 24), Position = P.o(x, y0 + (if hoch then 104 else if quer then 72 else 110)), Parent = t }, { B.liste(if quer then 8 else 11) })
		H.jedes(g.quests, function(q, i)
			local k = questKarte(if land then D.HUETER[i + 1] else g, q, b, ho, art)
			k.LayoutOrder = i
			k.Parent = l
			einblenden(k, 2 + i * 2)
		end)
	end)
	f.beiAenderung = true
	f.kuerzel = "J"
end

local function platz(bild)
	local m = H.finde(D.MUENZEN, function(x) return x.id == bild end)
	return if m then m.platz else 1
end
-- ── Raster links, große Ansicht rechts (Laden, Sammlung, Münzwahl) ──
-- e = { bild, name, text, zeile, dunkel, marke, hex, chips[], knopf, art, fn, preis }
local function galerie(name, titel, kanji, liste, spalten, extra)
	local f = auf(titel, kanji, { gross = { 1000, 580 }, quer = { 900, 430 }, hoch = { 390, 740 } }, function(t, art)
		local l = liste()
		local hoch = art == "hoch"
		local quer = art == "quer"
		local nr = H.oder(F.wahl[name], 0)
		if nr >= #l then
			nr = 0
		end
		local e = l[nr + 1]
		local sp = if hoch then 3 else spalten
		local lu = if hoch then 9 else 12
		local breite = if hoch then 350 else if quer then 520 else 600
		local kb = math.floor((breite - 14 - lu * (sp - 1)) / sp)
		local kh = if hoch then 124 else if quer then 157 else math.min(236, if #l > sp then 228 else 236)
		local g = P.E("ScrollingFrame", {
			Name = "Raster",
			Size = P.o(breite, if hoch then 268 else if quer then 340 else 478),
			Position = if hoch then P.o(20, 452) else P.o(28, 62),
			BackgroundTransparency = 1,
			BorderSizePixel = 0,
			ScrollBarThickness = 6,
			ScrollBarImageColor3 = C.gold,
			CanvasSize = P.o(0, 0),
			AutomaticCanvasSize = "Y",
			ScrollingDirection = "Y",
			Parent = t,
		}, { B.raster(kb, kh, lu), B.rand(4, 4, 4, 4) })
		H.jedes(l, function(x, i)
			local an = i == nr
			local sk = B.skaliert(1)
			local bild = math.min(kb - 16, kh - (if hoch then if x.preis == nil then 50 else 36 else 58))
			local k = P.E("TextButton", {
				Name = "Platz " .. i + 1,
				Text = "",
				BackgroundColor3 = C.weiss,
				BorderSizePixel = 0,
				AutoButtonColor = false,
				LayoutOrder = i,
				Parent = g,
			}, {
				B.ecke(14),
				B.verlauf(P.verlauf({ { 0, if an then H.mischfarbe(x.hex, "#1b1127", 0.55) else "#37234a" }, { 1, "#1b1127" } }), 90),
				B.strich(if an then C.weiss else C.gold, if an then 2.5 else 1.5, if an then 0 else 0.6, if an then V.gold else nil),
				sk,
			})
			local m = B.rahmen({ Size = P.o(bild, bild), Position = P.ud(0.5, 0, 0, 6), AnchorPoint = P.v2(0.5, 0), Parent = k })
			B.schein(bild * 0.92, P.farbe(x.hex), 0.045, { Position = P.ud(0.5, 0, 0.5, 0), Parent = m })
			P.modellbild(m, x.bild, { weit = x.weit, y = x.hoehe, rx = x.rx, dunkel = x.dunkel })
			if x.dunkel then
				B.text("?", bild * 0.5, { Size = P.ud(1, 0, 1, 0), Font = "dick", TextColor3 = C.goldH, ZIndex = 3, Parent = m }, { B.strich(C.lack0, 3) })
			end
			if x.preis ~= nil then
				B.preis(x.preis, if hoch then 17 else 21, { Position = P.ud(0.5, 0, 1, if hoch then -28 else -38), AnchorPoint = P.v2(0.5, 0), _mittig = true, Parent = k })
				if art == "gross" then
					B.text(x.name, 18, {
						Size = P.ud(1, -12, 0, 46),
						Position = P.o(6, bild + 8),
						TextWrapped = true,
						LineHeight = 0.95,
						Font = "dick",
						TextColor3 = if an then C.goldH else C.papier,
						Parent = k,
					})
				end
			else
				B.text(if x.dunkel then "???" else x.name, if hoch then 17 else if quer then 20 else 18, {
					Size = P.ud(1, -4, 0, 44),
					Position = P.ud(0, 2, 1, if hoch then -46 else -48),
					TextWrapped = true,
					LineHeight = 0.95,
					Font = "dick",
					TextColor3 = if an then C.goldH else C.papier,
					Parent = k,
				})
			end
			if x.marke then
				B.marke(x.marke, if hoch then 26 else 32, x.hex, { Position = P.o(6, 6), ZIndex = 4, Parent = k })
			end
			B.gefuehl(k, sk)
			einblenden(k, i, sk)
			P.klick(k, function() setzeWahl(name, i) end)
		end)
		-- große Ansicht
		local b = if hoch then 350 else if quer then 310 else 326
		local r = B.karte(b, if hoch then 396 else if quer then 340 else 478, { Position = if hoch then P.o(20, 46) else P.ud(1, -b - 24, 0, 62), Parent = t })
		local d = if hoch then if e and e.knopf then 184 else 210 else if quer then 116 else 232
		if not e then
			return
		end
		local m = B.rahmen({ Size = P.o(d, d), Position = P.ud(0.5, 0, 0, if hoch then 6 else 8), AnchorPoint = P.v2(0.5, 0), Parent = r })
		B.schein(d * 1.12, P.farbe(e.hex), 0.06, { Position = P.ud(0.5, 0, 0.5, 0), Parent = m })
		P.modellbild(m, e.bild, { weit = e.weit * 0.92, y = e.hoehe, rx = e.rx, dreh = 34, dunkel = e.dunkel })
		if e.dunkel then
			B.text("?", d * 0.5, { Size = P.ud(1, 0, 1, 0), Font = "dick", TextColor3 = C.goldH, ZIndex = 3, Parent = m }, { B.strich(C.lack0, 3) })
		end
		local u = B.rahmen({ Size = P.ud(1, -24, 0, 0), AutomaticSize = "Y", Position = P.o(12, d + (if quer then 10 else 14)), Parent = r }, { B.liste(if quer then 4 else 7, { x = "Center" }) })
		B.text(if e.dunkel then "Noch unbekannt" else e.name, if quer then 27 else 29, {
			Size = P.ud(1, 0, 0, 28),
			AutomaticSize = "Y",
			TextWrapped = true,
			Font = "titel",
			TextColor3 = C.goldH,
			LayoutOrder = 1,
			Parent = u,
		})
		B.text(e.text, if quer then 21 else 18, {
			Size = P.ud(1, 0, 0, 20),
			AutomaticSize = "Y",
			TextWrapped = true,
			TextColor3 = C.grau,
			LayoutOrder = 2,
			Parent = u,
		})
		if e.chips then
			local z = B.rahmen({ Size = P.ud(1, 0, 0, 30), LayoutOrder = 3, Parent = u }, { B.liste(7, { quer = true, x = "Center", y = "Center" }) })
			H.jedes(e.chips, function(c, i)
				P.E("Frame", {
					AutomaticSize = "X",
					Size = P.o(0, 28),
					BackgroundColor3 = C.lack0,
					BorderSizePixel = 0,
					LayoutOrder = i,
					Parent = z,
				}, {
					B.ecke(14),
					B.strich(C.gold, 1.2, 0.3),
					B.rand(10, 0, 10, 0),
					B.liste(0, { quer = true, y = "Center" }),
					B.text(c, if quer then 20 else 17, { AutomaticSize = "X", Size = P.o(0, 28), Font = "dick", TextColor3 = C.goldH }),
				})
			end)
		end
		if e.knopf then
			B.knopf(e.knopf, b - 40, 58, e.art, function() e.fn(e) end, { Position = P.ud(0.5, 0, 1, -12), AnchorPoint = P.v2(0.5, 1), ZIndex = 4, Parent = r })
		end
		if extra then
			extra(t, art)
		end
	end)
	return f
end
function setzeWahl(name, i)
	H.setzeFeld(F.wahl, name, i)
	frisch()
end
-- ── Jade-Laden ──
local function kaufe(e)
	local r = frage("kauf", { id = e.id })
	if r.ok then
		P.ton("kauf")
		K.hinweis(e.name .. " gekauft!", "#38f0a8")
	else
		P.ton("falsch")
		K.hinweis(r.grund, "#ff6a4e")
	end
end
local function laden()
	F.wahl.laden = 0
	local f = galerie("laden", "Jade-Laden", "翡", function()
		return H.abbild(S.waren, function(w, i)
			local n = S.stand.waren[w.id]
			local genug = S.stand.jade >= w.preis
			return {
				id = w.id,
				bild = "ware:" .. i + 1,
				weit = 10.8,
				hoehe = 1.5,
				rx = 12,
				name = w.name,
				text = w.text,
				preis = w.preis,
				hex = "#38c793",
				marke = w.zeichen,
				chips = if n == nil then nil else { "Schon " .. n .. "× gekauft" },
				knopf = if not w.offen then "Noch verhüllt" else if genug then "Kaufen · " .. H.tausender(w.preis) else "Dir fehlen " .. H.tausender(w.preis - S.stand.jade),
				art = if w.offen and genug then "jade" else "dunkel",
				fn = function(e) P.lauf(function() kaufe(e) end) end,
			}
		end)
	end, 4, function(t, art)
		local p = P.E("Frame", {
			AutomaticSize = "X",
			Size = P.o(0, 42),
			Position = if art == "hoch" then P.o(28, 54) else P.ud(1, -40, 0, 68),
			AnchorPoint = if art == "hoch" then P.v2(0, 0) else P.v2(1, 0),
			BackgroundColor3 = C.weiss,
			BorderSizePixel = 0,
			ZIndex = 6,
			Parent = t,
		}, {
			B.ecke(21),
			B.verlauf(V.lack, 90),
			B.strich(C.weiss, 2, 0, V.gold),
			B.rand(8, 0, 16, 0),
			B.liste(0, { quer = true, y = "Center" }),
		})
		B.preis(S.stand.jade, 22, { Parent = p })
	end)
	f.beiAenderung = true
end
-- ── Sammlung der limitierten Münzen ──
local function sammlung(id)
	if id then
		F.wahl.sammlung = H.findeNr(D.MUENZEN, function(m) return m.id == id end)
	end
	galerie("sammlung", "Sammlung", "貨", function()
		return H.abbild(D.MUENZEN, function(m)
			local h = S.stand.muenzen[m.id]
			local da = h ~= nil
			local g = H.finde(D.GEBER, function(x) return x.id == m.von end)
			local mu = da and h.mut == true
			return {
				bild = if mu then "muenze:" .. m.id .. ":" .. D.MUTATION.id else "muenze:" .. m.id,
				weit = 11.2 * (if mu then 1.55 else m.platz),
				hoehe = 0,
				rx = 0,
				name = m.name,
				dunkel = not da,
				hex = m.farbe,
				marke = if g then g.kanji else "龍",
				text = if da then m.text else if g then "Schaff alle drei Quests von " .. g.name .. "." else "Niemand weiß, was unter dem Tempel schläft.",
				chips = if da then {
					if h.nr > 0 then "Nr. " .. H.nummer(h.nr) else "Limitiert",
					"Wert " .. H.tausender(if mu then m.wert * D.EVENT.mutationFaktor else m.wert),
				} else nil,
			}
		end)
	end, 3).kuerzel = "M"
end
-- ── Welche Münze soll der Drache segnen? ── fn(eintrag) nach der Wahl, nichts() beim Schließen
local function muenzwahl(liste, fn, nichts)
	local gewaehlt = false
	F.wahl.ritual = 0
	local f = galerie("ritual", "Wähle eine Münze", "龍", function()
		return H.abbild(liste, function(m)
			return {
				key = m.key,
				roh = m,
				bild = if m.mutation then "muenze:" .. m.bild .. ":" .. D.MUTATION.id else "muenze:" .. m.bild,
				weit = 11.2 * (if m.mutation then 1.55 else platz(m.bild)),
				hoehe = 0,
				rx = 0,
				name = m.name,
				hex = m.farbe,
				text = if m.mutation then "Diese Münze trägt die Drachenseele schon." else "Mit der Drachenseele ist sie " .. D.EVENT.mutationFaktor .. "-mal so viel wert. Die Chance liegt bei " .. math.round(D.EVENT.mutationChance * 100) .. " %.",
				chips = { "Wert " .. H.tausender(m.wert) },
				knopf = if m.mutation then nil else "Diese Münze",
				art = "jade",
				fn = function()
					gewaehlt = true
					zu()
					fn(m)
				end,
			}
		end)
	end, 3)
	f.ende = function()
		if not gewaehlt then
			nichts()
		end
	end
end

return {
	hin = hin,
	zu = zu,
	frischAuf = frischAuf,
	einblenden = einblenden,
	auf = auf,
	frisch = frisch,
	questbuch = questbuch,
	laden = laden,
	sammlung = sammlung,
	muenzwahl = muenzwahl,
}
`,

'Gemeinsam/Kern/Figur': `-- Die Spielfigur im Fest: Ort, Tempo, Haltungen, Gegenstand in der Hand, Rettung nach einem Sturz.
-- Alle Orte sind Koordinaten des Jadefests { x, y, z }, gemessen an den Füßen. Winkel in Grad.
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local GuiService = game:GetService("GuiService")
local T = require(script.Parent.Takt)
local Modell = require(script.Parent.Modell)
local Kamera = require(script.Parent.Kamera)

local F = { gestuerzt = nil, puff = nil }
local spieler = Players.LocalPlayer
local ursprung, welt
local strahl = RaycastParams.new()
local figur, mensch, wurzel -- Character, Humanoid, HumanoidRootPart
local gelenke, teile, bindung = {}, {}, {}
local vorher = nil
local frei, traegt, sichtbar = false, false, true
local tempoMax, sprung = 18, 50
local steuer, steuerAn = nil, nil
local hand, geste = nil, nil
local sicher, sicherT = { 0, 1, 149 }, 0
local letzter, letzterBlick = { 0, 1, 149 }, 180
local armK = 0
local TIEFE = -26 -- darunter ist man in die Wolken gefallen
local WEIT = 900 -- weiter weg ist man nicht gefallen, sondern anderswo (Heimweg, Teleport eines anderen Skripts)

-- ── Boden und Sicht ── nur feste Teile der Festwelt zählen
local function treffer(von, weg)
	return workspace:Raycast(von, weg, strahl)
end
function F.boden(x, z, von, bis)
	von, bis = von or 60, bis or -14
	local r = treffer(ursprung * Vector3.new(x, von, z), ursprung:VectorToWorldSpace(Vector3.new(0, bis - von, 0)))
	return if r then ursprung:PointToObjectSpace(r.Position).Y else nil
end
local function duenn(t)
	local s = t.Size
	return s.X + s.Y + s.Z - math.max(s.X, s.Y, s.Z) - math.min(s.X, s.Y, s.Z) < 1.7
end
-- freie Sicht zwischen zwei Punkten der Welt; Seile, Pfosten und Zweige stören nicht
function F.sichtWelt(a, b)
	local d = b - a
	local l = d.Magnitude
	if l < 0.4 then return true end
	d = d / l
	local von = a
	for _ = 1, 5 do
		local rest = l - (von - a).Magnitude - 0.3
		if rest <= 0 then return true end
		local r = treffer(von, d * rest)
		if not r then return true end
		if not duenn(r.Instance) then return false end
		von = r.Position + d * 0.6
	end
	return true
end
function F.sicht(a, b)
	return F.sichtWelt(ursprung * Vector3.new(a[1], a[2], a[3]), ursprung * Vector3.new(b[1], b[2], b[3]))
end

-- ── Figur finden ──
local function fussHoehe()
	return wurzel.Size.Y / 2 + (if mensch.RigType == Enum.HumanoidRigType.R6 then 2 else mensch.HipHeight)
end
local NAMEN = { RightShoulder = "armR", LeftShoulder = "armL", Waist = "rumpf", RootJoint = "rumpf6", RightHip = "beinR", LeftHip = "beinL", RightElbow = "gerade", LeftElbow = "gerade" }
local function gelenk(x)
	local motor = x:IsA("Motor6D")
	if not motor and not x:IsA("AnimationConstraint") then return end
	local rolle = NAMEN[(string.gsub(x.Name, " ", ""))]
	if not rolle then return end
	local c0, c1
	if motor then
		c0, c1 = x.C0, x.C1
	elseif x.Attachment0 and x.Attachment1 then
		c0, c1 = x.Attachment0.CFrame, x.Attachment1.CFrame
	else
		return
	end
	table.insert(gelenke, { g = x, rolle = rolle, vor = c0.Rotation:Inverse(), nach = c1.Rotation })
end
local function nimmTeil(x)
	if x:IsA("BasePart") or x:IsA("Decal") then
		table.insert(teile, x)
	else
		gelenk(x)
	end
end
local function binde(c)
	if T.zu or c == figur then return end
	local m = c:WaitForChild("Humanoid", 10)
	local w = c:WaitForChild("HumanoidRootPart", 10)
	if not m or not w or T.zu then return end
	for _, v in ipairs(bindung) do
		v:Disconnect()
	end
	table.clear(bindung)
	table.clear(gelenke)
	table.clear(teile)
	figur, mensch, wurzel = c, m, w
	vorher = { WalkSpeed = m.WalkSpeed, JumpPower = m.JumpPower, JumpHeight = m.JumpHeight, CameraOffset = m.CameraOffset }
	for _, x in ipairs(c:GetDescendants()) do
		nimmTeil(x)
	end
	table.insert(bindung, c.DescendantAdded:Connect(nimmTeil))
	table.insert(bindung, m.StateChanged:Connect(function(_, neu)
		if not F.puff or Kamera.laeuft() then return end
		local p = F.ich()
		if neu == Enum.HumanoidStateType.Landed then
			F.puff({ p[1], p[2] + 0.1, p[3] }, "staub", 7)
		elseif neu == Enum.HumanoidStateType.Swimming then
			F.puff({ p[1], -1.4, p[3] }, "wasser", 26)
		end
	end))
	m:UnequipTools()
end
function F.start(u, w)
	ursprung, welt = u, w
	strahl.FilterType = Enum.RaycastFilterType.Include
	strahl.FilterDescendantsInstances = { w }
	strahl.RespectCanCollide = true
	strahl.IgnoreWater = true
	vorher = nil
	T.rest(spieler.CharacterAdded:Connect(function(c) task.spawn(binde, c) end))
	if spieler.Character then binde(spieler.Character) end
	-- Steuerung der Roblox-Spielerskripte
	T.lauf(function()
		local ok, modul = pcall(function()
			return require(spieler:WaitForChild("PlayerScripts"):WaitForChild("PlayerModule", 5))
		end)
		if ok and type(modul) == "table" and modul.GetControls then
			steuer = modul:GetControls()
			steuerAn = nil
		end
	end)
	T.rest(RunService.Stepped:Connect(F.haltung))
end

-- ── Ort ──
function F.kopf()
	if wurzel and wurzel.Parent then return wurzel.Position + Vector3.new(0, 1.5, 0) end
	return ursprung * Vector3.new(letzter[1], letzter[2] + 4.1, letzter[3])
end
function F.ich()
	if wurzel and wurzel.Parent then
		local p = ursprung:PointToObjectSpace(wurzel.Position - Vector3.new(0, fussHoehe(), 0))
		letzter = { p.X, p.Y, p.Z }
	end
	return { letzter[1], letzter[2], letzter[3] }
end
function F.blick()
	if wurzel and wurzel.Parent then
		local l = ursprung:VectorToObjectSpace(wurzel.CFrame.LookVector)
		letzterBlick = math.deg(math.atan2(l.X, l.Z))
	end
	return letzterBlick
end
function F.tempo()
	if not wurzel or not wurzel.Parent then return 0 end
	local v = wurzel.AssemblyLinearVelocity
	return math.sqrt(v.X * v.X + v.Z * v.Z)
end
function F.amBoden()
	if not mensch then return true end
	return mensch.FloorMaterial ~= Enum.Material.Air or mensch:GetState() == Enum.HumanoidStateType.Swimming
end
local function stelle(p, ry)
	letzter, letzterBlick = { p[1], p[2], p[3] }, ry
	sicher, sicherT = { p[1], p[2], p[3] }, 0
	if not wurzel or not wurzel.Parent then return end
	if mensch.Sit then mensch.Sit = false end
	local neu = ursprung * CFrame.new(p[1], p[2] + fussHoehe() + 0.05, p[3]) * CFrame.Angles(0, math.rad(ry + 180), 0)
	figur:PivotTo(neu * wurzel.CFrame:ToObjectSpace(figur:GetPivot()))
	wurzel.AssemblyLinearVelocity = Vector3.zero
	wurzel.AssemblyAngularVelocity = Vector3.zero
end
function F.versetze(p, ry)
	ry = ry or 0
	local y = F.boden(p[1], p[3], p[2] + 3, p[2] - 12) or p[2]
	stelle({ p[1], y, p[3] }, ry)
	Kamera.hinter(ry, nil)
end

-- Stoß durch die Luft (Geysir, Treffer): Geschwindigkeit { x, y, z }, passend zur Schwerkraft der Place
function F.stoss(v)
	if not wurzel or not wurzel.Parent then return end
	mensch:ChangeState(Enum.HumanoidStateType.Freefall)
	local k = math.sqrt(workspace.Gravity / 196.2)
	wurzel.AssemblyLinearVelocity = ursprung:VectorToWorldSpace(Vector3.new(v[1], v[2] * k, v[3]))
end

-- ── Steuerung ──
function F.steuerung(an) frei = an end
function F.gehen(t, s)
	tempoMax, sprung = t, s or 50
end
local function steuere()
	local an = frei and not Kamera.laeuft()
	if steuer and steuerAn ~= an then
		steuerAn = an
		pcall(function()
			if an then steuer:Enable(true) else steuer:Disable() end
		end)
		pcall(function() GuiService.TouchControlsEnabled = an end)
	end
	-- ohne die Roblox-Spielerskripte hält Tempo 0 die Figur an
	local t = if an or steuer then tempoMax else 0
	if mensch.WalkSpeed ~= t then mensch.WalkSpeed = t end
	local s = if an then sprung else 0
	if mensch.UseJumpPower then
		local k = s * math.sqrt(workspace.Gravity / 196.2)
		if math.abs(mensch.JumpPower - k) > 0.01 then mensch.JumpPower = k end
	else
		local h = 7.2 * (s / 50) * (s / 50)
		if math.abs(mensch.JumpHeight - h) > 0.01 then mensch.JumpHeight = h end
	end
	if mensch.CameraOffset ~= Vector3.zero then mensch.CameraOffset = Vector3.zero end
end

-- ── Haltungen ── überschreiben nach der Animation die Gelenke; Winkel wie in der Vorschau
local function dreh(rx, ry, rz) return CFrame.Angles(math.rad(-rx), math.rad(-ry), math.rad(rz)) end
function F.geste(art) geste = { art = art, d = 1.4, t = 0 } end
function F.traegt(an) traegt = an end
local sin = math.sin
function F.haltung(_, dt)
	if not mensch or not mensch.Parent then return end
	local armR, armL, rumpf
	local k = 0
	if geste then
		geste.t += dt
		if geste.t > geste.d then geste = nil end
	end
	local g = geste
	if traegt or hand then
		armK = math.min(1, armK + dt * 7)
	else
		armK = math.max(0, armK - dt * 7)
	end
	if hand then
		armR, armL, k = dreh(-58, 0, -10), dreh(-52, 0, 16), armK
	elseif traegt then
		armR, armL, k = dreh(-72, 0, -12), dreh(-72, 0, 12), armK
	end
	local kR, kL, kU = k, k, 0
	if g then
		local w = sin(math.min(1, g.t / g.d) * math.pi)
		local e = math.min(1, w * 3)
		if g.art == "winken" then
			armR, kR = dreh(-160 * w, 0, 12 + sin(g.t * 13) * 18 * w), math.max(kR, e)
		elseif g.art == "jubel" then
			armL, kL = dreh(-165 * w, 0, -14 - sin(g.t * 11) * 8), math.max(kL, e)
			armR, kR = dreh(-165 * w, 0, 14 + sin(g.t * 11) * 8), math.max(kR, e)
		elseif g.art == "verbeugen" then
			rumpf, kU = 44 * w, 1
		elseif g.art == "schlag" then
			local t = g.t / g.d
			local a = if t < 0.5 then -172 + math.min(1, t * 6) * 158 else -14 - (t - 0.5) * 2 * 44
			armR, armL, kR, kL = dreh(a, 0, -8), dreh(a + 6, 0, 14), 1, 1
			rumpf, kU = 14 * w, 1
		end
	end
	if not armR and not armL and not rumpf then return end
	for _, q in ipairs(gelenke) do
		local soll, kk = nil, 0
		if q.rolle == "armR" and armR then
			soll, kk = armR, kR
		elseif q.rolle == "armL" and armL then
			soll, kk = armL, kL
		elseif q.rolle == "gerade" and armR and armL then
			soll, kk = CFrame.identity, math.min(kR, kL) * 0.8
		elseif rumpf and (q.rolle == "rumpf" or q.rolle == "rumpf6") then
			soll, kk = dreh(rumpf, 0, 0), kU
		elseif rumpf and mensch.RigType == Enum.HumanoidRigType.R6 and (q.rolle == "beinR" or q.rolle == "beinL") then
			soll, kk = dreh(-rumpf, 0, 0), kU -- R6 hat keine Taille, die Beine bleiben gerade
		end
		if soll and kk > 0.01 then q.g.Transform = q.g.Transform:Lerp(q.vor * soll * q.nach, kk) end
	end
end

-- ── Gegenstand in der rechten Hand ──
function F.halte(name)
	if hand then
		Modell.weg(hand)
		hand = nil
	end
	if name then hand = Modell.neu(name, { 0, -400, 0 }, { 0, 0, 0 }, 1) end
end
local function handLage()
	local h = figur:FindFirstChild("RightHand") or figur:FindFirstChild("Right Arm")
	if not h or not h:IsA("BasePart") then return nil end
	local a = h:FindFirstChild("RightGripAttachment")
	local p = if a then a.Position else Vector3.new(0, -h.Size.Y / 2, 0)
	return h.CFrame * CFrame.new(p) * CFrame.Angles(0, math.pi, 0)
end

-- ── Sichtbarkeit ── eigene Figur ausblenden, in Szenen auch andere Spieler vor der Kamera
local warWeg, andere, andereT = false, {}, 0
function F.zeige(an) sichtbar = an end
local function zeigeTeile(liste, an)
	for _, x in ipairs(liste) do
		x.LocalTransparencyModifier = if an then 0 else 1
	end
end
local function mitspieler(dt)
	andereT -= dt
	if andereT > 0 then return end
	andereT = 0.15
	local szene = Kamera.laeuft()
	local a, b = Kamera.ort(), Kamera.ziel()
	for _, s in ipairs(Players:GetPlayers()) do
		local c = s ~= spieler and s.Character
		local w = c and c:FindFirstChild("HumanoidRootPart")
		if c and w then
			local weg = szene and ((w.Position - a).Magnitude < 34 or (w.Position - b).Magnitude < 34)
			if weg or andere[c] then
				local l = {}
				for _, x in ipairs(c:GetDescendants()) do
					if x:IsA("BasePart") or x:IsA("Decal") then table.insert(l, x) end
				end
				zeigeTeile(l, not weg)
			end
			andere[c] = weg or nil
		end
	end
end

-- Je Bild, nach der Roblox-Kamera
function F.schritt(dt, buehne)
	if not mensch or not wurzel or not wurzel.Parent then return end
	steuere()
	local p = F.ich()
	if p[2] < TIEFE and math.abs(p[1]) < WEIT and math.abs(p[3]) < WEIT then
		stelle(sicher, F.blick())
		if F.gestuerzt then F.gestuerzt() end
	else
		sicherT += dt
		if sicherT > 0.25 then
			sicherT = 0
			if mensch.FloorMaterial ~= Enum.Material.Air and mensch.FloorMaterial ~= Enum.Material.Water then
				local r = treffer(wurzel.Position, Vector3.new(0, -fussHoehe() - 1.5, 0))
				if r and not r.Instance:GetAttribute("G") then sicher = p end
			end
		end
	end
	local weg = not sichtbar or buehne
	if weg then
		zeigeTeile(teile, false)
	elseif warWeg then
		zeigeTeile(teile, true)
	end
	warWeg = weg
	if hand then
		local l = handLage()
		if l then Modell.setzeWelt(hand, l) end
		if hand.an == weg then
			hand.an = not weg
			Modell.sicht(hand)
		end
	end
	mitspieler(dt)
end
function F.ende()
	F.halte(nil)
	for _, v in ipairs(bindung) do
		v:Disconnect()
	end
	table.clear(bindung)
	zeigeTeile(teile, true)
	for c in pairs(andere) do
		for _, x in ipairs(c:GetDescendants()) do
			if x:IsA("BasePart") or x:IsA("Decal") then x.LocalTransparencyModifier = 0 end
		end
	end
	table.clear(andere)
	if steuer then pcall(function() steuer:Enable(true) end) end
	pcall(function() GuiService.TouchControlsEnabled = true end)
	if mensch and vorher then
		for name, wert in pairs(vorher) do
			mensch[name] = wert
		end
	end
	figur, mensch, wurzel = nil, nil, nil
end

return F
`,

'Gemeinsam/Kern/Fremdes': `-- Während des Besuchs treten die Anzeigen des übrigen Spiels zurück: Fenster, Rucksack, Musik, Wetter um die Kamera.
-- Alles wird nur auf dem Gerät des Spielers und nur vorübergehend geändert. F.ende() stellt es wieder her.
local Players = game:GetService("Players")
local StarterGui = game:GetService("StarterGui")
local SoundService = game:GetService("SoundService")
local ProximityPromptService = game:GetService("ProximityPromptService")
local T = require(script.Parent.Takt)

local F = {}
local spieler = Players.LocalPlayer
local fenster, leisten, klaenge, wetter = {}, {}, {}, {}
local stille, prompts, sprung = nil, nil, nil
local BLEIBT = { Jadefest = true, JadefestRand = true, TouchGui = true, BubbleChat = true, Chat = true, Freecam = true }

-- ── Fenster ──
local function fensterZu(x)
	if not x:IsA("ScreenGui") or BLEIBT[x.Name] or fenster[x] then return end
	if x.Enabled then x.Enabled = false end
	-- öffnet das Spiel zwischendurch ein Fenster, wartet es bis zur Heimkehr
	fenster[x] = { war = true, c = nil }
	fenster[x].c = x:GetPropertyChangedSignal("Enabled"):Connect(function()
		if x.Enabled and fenster[x] then x.Enabled = false end
	end)
end
local function fensterMerken(x)
	if not x:IsA("ScreenGui") or BLEIBT[x.Name] then return end
	if x.Enabled then fensterZu(x) end
end

-- ── Klang ── Musik ohne Ort läuft überall; sie bekommt so lange eine stumme Gruppe
local function leise(x)
	if not x:IsA("Sound") or klaenge[x] ~= nil then return end
	if x.SoundGroup and x.SoundGroup.Name == "JadefestKlang" then return end
	if x:IsDescendantOf(stille) then return end
	local e = x.Parent
	if e and (e:IsA("BasePart") or e:IsA("Attachment")) then return end -- hört man nur in der Nähe
	if not x.Looped then return end
	klaenge[x] = x.SoundGroup or false
	x.SoundGroup = stille
end
local function klangSuche()
	for _, x in ipairs(SoundService:GetDescendants()) do
		if x:IsA("Sound") and not x:FindFirstAncestor("JadefestKlang") then leise(x) end
	end
	for _, x in ipairs(workspace:GetChildren()) do
		leise(x)
	end
	for _, x in ipairs(spieler.PlayerGui:GetDescendants()) do
		leise(x)
	end
end

-- ── Wetter ── Teile direkt in der Workspace, die mit der Kamera wandern (Regen, Blutmond, Blitze)
local function wetterWeg()
	for _, x in ipairs(workspace:GetChildren()) do
		if x:IsA("BasePart") and not x:IsA("Terrain") and not wetter[x] then
			local nah = (x.Position - F.mitte).Magnitude < 2600
			if nah then
				local l = {}
				x.LocalTransparencyModifier = 1
				for _, y in ipairs(x:GetDescendants()) do
					if y:IsA("ParticleEmitter") or y:IsA("Light") or y:IsA("Beam") or y:IsA("Trail") then
						if y.Enabled then
							y.Enabled = false
							table.insert(l, y)
						end
					elseif y:IsA("BasePart") then
						y.LocalTransparencyModifier = 1
					end
				end
				wetter[x] = l
			end
		end
	end
end

function F.start(mitte)
	F.mitte = mitte
	local gui = spieler:WaitForChild("PlayerGui")
	for _, x in ipairs(gui:GetChildren()) do
		fensterMerken(x)
	end
	T.rest(gui.ChildAdded:Connect(fensterMerken))
	for _, art in ipairs({ Enum.CoreGuiType.Backpack, Enum.CoreGuiType.PlayerList, Enum.CoreGuiType.EmotesMenu, Enum.CoreGuiType.Health }) do
		pcall(function()
			leisten[art] = StarterGui:GetCoreGuiEnabled(art)
			StarterGui:SetCoreGuiEnabled(art, false)
		end)
	end
	prompts = ProximityPromptService.Enabled
	ProximityPromptService.Enabled = false
	-- „Animationen überspringen“ schaltet im übrigen Spiel Kamera-Effekte ab, die hier stören würden (nur auf diesem Gerät)
	sprung = spieler:GetAttribute("Set_skipAnimations")
	if sprung ~= nil then spieler:SetAttribute("Set_skipAnimations", true) end
	stille = Instance.new("SoundGroup")
	stille.Name = "JadefestStille"
	stille.Volume = 0
	stille.Parent = SoundService
	klangSuche()
	wetterWeg()
end
-- alle zwei Sekunden nachsehen, ob Neues dazugekommen ist
local seit = 0
function F.schritt(dt)
	seit += dt
	if seit < 2 then return end
	seit = 0
	klangSuche()
	wetterWeg()
end
-- Hat der Spieler im übrigen Spiel ruhige Animationen gewählt?
function F.ruhig() return sprung == true end

function F.ende()
	for x, q in pairs(fenster) do
		q.c:Disconnect()
		fenster[x] = nil
		x.Enabled = true
	end
	for art, an in pairs(leisten) do
		pcall(function() StarterGui:SetCoreGuiEnabled(art, an) end)
	end
	if prompts ~= nil then ProximityPromptService.Enabled = prompts end
	if sprung ~= nil then spieler:SetAttribute("Set_skipAnimations", sprung) end
	for x, g in pairs(klaenge) do
		x.SoundGroup = g or nil
	end
	if stille then stille:Destroy() end
	for x, l in pairs(wetter) do
		if x.Parent then
			x.LocalTransparencyModifier = 0
			for _, y in ipairs(x:GetDescendants()) do
				if y:IsA("BasePart") then y.LocalTransparencyModifier = 0 end
			end
			for _, y in ipairs(l) do
				y.Enabled = true
			end
		end
	end
	table.clear(fenster)
	table.clear(leisten)
	table.clear(klaenge)
	table.clear(wetter)
end

return F
`,

'Gemeinsam/Kern/Funken': `-- Partikel-Stöße, Kirschblüten im Wind und Lichtstrahlen. Es braucht keine hochgeladenen Bilder,
-- alle Texturen liegen Roblox bei.
local Paket = game:GetService("ReplicatedStorage"):WaitForChild("Jadefest")
local Modell = require(script.Parent.Modell)
local Bewegung = require(script.Parent.Bewegung)
local Daten = require(Paket:WaitForChild("Effekte"))
local EFFEKTE, TEXTUREN = Daten.EFFEKTE, Daten.TEXTUREN

local F = { dichte = 1 }
local ordner, ursprung
local vorrat = {} -- [art] = Liste freier Strahler

function F.start(o, u)
	ordner, ursprung = o, u
end

-- ── Werte aus der Beschreibung übersetzen ── Zahl, Paar oder Folge
local function bereich(w)
	if type(w) == "table" then return NumberRange.new(w[1], w[2]) end
	return NumberRange.new(w)
end
local function folge(w)
	if type(w) == "number" then return NumberSequence.new(w) end
	local k = {}
	for i, q in ipairs(w) do
		k[i] = NumberSequenceKeypoint.new(q[1], q[2])
	end
	return NumberSequence.new(k)
end
local function farben(w)
	if type(w) == "string" then return ColorSequence.new(Color3.fromHex(w)) end
	local k = {}
	for i, q in ipairs(w) do
		k[i] = ColorSequenceKeypoint.new(q[1], Color3.fromHex(q[2]))
	end
	return ColorSequence.new(k)
end
local function strahler(art)
	local w = EFFEKTE[art]
	if not w then error("Effekt fehlt: " .. tostring(art)) end
	local g = w.flaeche or { 0.5, 0.5, 0.5 }
	local t = Instance.new("Part")
	t.Name = "Funken"
	t.Anchored, t.CanCollide, t.CanQuery, t.CanTouch, t.CastShadow = true, false, false, false, false
	t.Transparency = 1
	t.Size = Vector3.new(math.max(0.05, g[1]), math.max(0.05, g[2]), math.max(0.05, g[3]))
	local e = Instance.new("ParticleEmitter")
	e.Enabled = false
	e.Rate = 0
	e.Texture = TEXTUREN[w.Texture or "schein"]
	e.LightEmission = w.LightEmission or 1
	e.LightInfluence = if (w.LightEmission or 1) > 0.5 then 0 else 1
	e.Lifetime = bereich(w.Lifetime or 1.5)
	e.Speed = bereich(w.Speed or 2)
	e.Rotation = bereich(w.Rotation or { 0, 360 })
	e.RotSpeed = bereich(w.RotSpeed or 0)
	e.SpreadAngle = if w.SpreadAngle then Vector2.new(w.SpreadAngle[1], w.SpreadAngle[2]) else Vector2.zero
	e.Size = folge(w.Size or 1)
	e.Transparency = folge(w.Transparency or 0)
	e.Color = farben(w.Color or "#ffffff")
	e.Drag = w.Drag or 0
	e.Acceleration = if w.Acceleration then Vector3.new(w.Acceleration[1], w.Acceleration[2], w.Acceleration[3]) else Vector3.zero
	e.ZOffset = w.ZOffset or 0
	e.EmissionDirection = Enum.NormalId.Top
	if w.rund then e.Shape = Enum.ParticleEmitterShape.Disc end
	e.Parent = t
	t.Parent = ordner
	return { t = t, e = e, farbe = e.Color, dauer = e.Lifetime.Max, bis = 0 }
end
-- Stoß an einem Ort der Festwelt: n Teilchen, hex überschreibt die Farbe
function F.puff(p, art, n, hex, jetzt)
	local l = vorrat[art]
	if not l then
		l = {}
		vorrat[art] = l
	end
	local frei, alt = nil, nil
	for _, q in ipairs(l) do
		if q.bis <= jetzt then
			frei = q
			break
		end
		if not alt or q.bis < alt.bis then alt = q end
	end
	if not frei then
		if #l < 14 then
			frei = strahler(art)
			table.insert(l, frei)
		else
			frei = alt
		end
	end
	frei.bis = jetzt + frei.dauer
	frei.t.CFrame = ursprung * CFrame.new(p[1], p[2], p[3])
	frei.e.Color = if hex then farben(hex) else frei.farbe
	frei.e:Emit(math.max(1, math.ceil((n or 12) * F.dichte)))
end

-- ── Kirschblüten ── kleine Blätter, die um die Kamera wehen und in einem Würfel im Kreis laufen
local blaetter, R = nil, 34
local hell, dunkel = Color3.fromHex("#ffe3ee"), Color3.fromHex("#ffaccb")
function F.blueten(zahl)
	blaetter = { teil = {}, lage = {}, s = {} }
	for i = 1, zahl do
		local t = Instance.new("Part")
		t.Name = "Bluete"
		t.Anchored, t.CanCollide, t.CanQuery, t.CanTouch, t.CastShadow = true, false, false, false, false
		t.Material = Enum.Material.SmoothPlastic
		local g = 0.2 + math.random() * 0.16
		t.Size = Vector3.new(g, 0.05, g * 1.35)
		t.Color = hell:Lerp(dunkel, math.random())
		t.Parent = ordner
		blaetter.teil[i] = t
		blaetter.lage[i] = CFrame.identity
		blaetter.s[i] = { math.random(), math.random(), math.random(), 0.7 + math.random() * 0.5 }
	end
end
-- Blätter umfärben (zwei Hex-Farben oder nil für Kirschblüten); je Bild nur ein paar, damit es weich wirkt
local zwei, reihum = { hell, dunkel }, nil
function F.blaetter(a, b)
	zwei = if a then { Color3.fromHex(a), Color3.fromHex(b) } else { hell, dunkel }
	reihum = 1
end
function F.bluetenAn(an)
	if not blaetter or blaetter.aus == not an then return end
	blaetter.aus = not an
	for _, t in ipairs(blaetter.teil) do
		t.LocalTransparencyModifier = if an then 0 else 1
	end
end
local sin, cos = math.sin, math.cos
function F.schritt(zeit, kamera)
	if not blaetter or blaetter.aus then return end
	if reihum then
		for _ = 1, 2 do
			local t = blaetter.teil[reihum]
			if not t then
				reihum = nil
				break
			end
			t.Color = zwei[1]:Lerp(zwei[2], math.random())
			reihum += 1
		end
	end
	local w = 2 * R
	local kx, ky, kz = kamera.X, kamera.Y, kamera.Z
	for i, s in ipairs(blaetter.s) do
		local t = zeit * s[4]
		local a, b, c = s[1], s[2], s[3]
		local x = (a * w + t * 2.3 + sin(t * 0.9 + a * 40) * 2.2 - kx + R) % w - R
		local y = (b * w - t * 1.9 - ky + R) % w - R
		local z = (c * w + t * 0.7 + cos(t * 0.7 + c * 40) * 2.2 - kz + R) % w - R
		blaetter.lage[i] = CFrame.new(kx + x, ky + y, kz + z) * CFrame.Angles(t * 2.2 + a * 50, t * 1.6 + b * 50, 0)
	end
	workspace:BulkMoveTo(blaetter.teil, blaetter.lage, Enum.BulkMoveMode.FireCFrameChanged)
end

-- ── Lichtstrahl zwischen zwei Punkten ── heller Kern, weicher Mantel, Licht am Ende
function F.strahl(hex, dicke)
	local d = dicke or 0.3
	local c = Color3.fromHex(hex)
	local s = { teile = {} }
	for i, w in ipairs({ { d, 0 }, { d * 2.8, 0.74 } }) do
		local t = Instance.new("Part")
		t.Name = "Strahl"
		t.Shape = Enum.PartType.Cylinder
		t.Anchored, t.CanCollide, t.CanQuery, t.CanTouch, t.CastShadow = true, false, false, false, false
		t.Material = Enum.Material.Neon
		t.Color = c
		t.Transparency = w[2]
		t.Size = Vector3.new(1, w[1], w[1])
		s.teile[i] = { t = t, d = w[1] }
	end
	local h = Instance.new("Part")
	h.Name = "Strahlende"
	h.Anchored, h.CanCollide, h.CanQuery, h.CanTouch, h.CastShadow = true, false, false, false, false
	h.Transparency = 1
	h.Size = Vector3.new(0.2, 0.2, 0.2)
	local l = Instance.new("PointLight")
	l.Color, l.Range, l.Brightness = c, 9, 0.8
	l.Parent = h
	s.ende = h
	return s
end
function F.strahlSetze(s, a, b)
	if not s or s.weg then return end
	local an = a ~= nil and b ~= nil
	if an then
		local von = ursprung * Vector3.new(a[1], a[2], a[3])
		local bis = ursprung * Vector3.new(b[1], b[2], b[3])
		local l = (bis - von).Magnitude
		an = l > 0.01
		if an then
			-- Zylinder liegen in Roblox entlang der X-Achse
			local c = CFrame.lookAt((von + bis) / 2, bis) * CFrame.Angles(0, math.pi / 2, 0)
			for _, q in ipairs(s.teile) do
				q.t.Size = Vector3.new(l, q.d, q.d)
				q.t.CFrame = c
			end
			s.ende.CFrame = CFrame.new(bis)
		end
	end
	if s.an ~= an then
		s.an = an
		for _, q in ipairs(s.teile) do
			q.t.Parent = if an then ordner else nil
		end
		s.ende.Parent = if an then ordner else nil
	end
end
function F.strahlWeg(s)
	if not s or s.weg then return end
	s.weg = true
	for _, q in ipairs(s.teile) do
		q.t:Destroy()
	end
	s.ende:Destroy()
end
F.cf = Bewegung.cf
F.modell = Modell

return F
`,

'Gemeinsam/Kern/Gebiete': `-- Gebiete der Welt: Nebel und Blätter wechseln, der Name erscheint, und besondere Orte lassen sich entdecken
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local E = require(script.Parent.Enthuellung)
local K = require(script.Parent.Kopf)
local M_Sitzung = require(script.Parent.Sitzung)
local S, frage, frei = M_Sitzung.S, M_Sitzung.frage, M_Sitzung.frei

local G = { jetzt = nil, gezeigt = nil, seit = 0, ruhe = 0, fragt = false }
-- Wie tief steckt man im Gebiet? Ab 0 ist man drin
local function tiefe(g, x, z)
	local m = -1e9
	for _, k in ipairs(g.kreise) do
		m = math.max(m, k[3] - H.hypot(x - k[1], z - k[2]))
	end
	return m
end
local function gebietBei(p)
	local b = nil
	local m = 0
	for _, g in ipairs(D.GEBIETE) do
		local t = tiefe(g, p[1], p[3]) + (if G.jetzt == g then 12 else 0)
		if t > m then
			m = t
			b = g
		end
	end
	return b
end

local function entdeckt(o)
	local r = frage("entdecke", { id = o.id })
	G.fragt = false
	if not r.ok or r.lohn == 0 then
		return
	end
	P.ton("fanfare")
	local i = P.ich()
	P.puff({ i[1], i[2] + 3, i[3] }, "gold", 40)
	P.puff({ i[1], i[2] + 1, i[3] }, "ring", 1, o.farbe)
	P.spaeter(0.6, function() E.jadeRegen(r.lohn) end)
	K.banner(o.name, "Neuer Ort entdeckt! Du kannst jetzt über die Karte hierher reisen.", o.kanji, o.farbe, 1.7)
end
local function schritt()
	local p = P.ich()
	local g = gebietBei(p)
	if g ~= G.jetzt then
		G.jetzt = g
		G.seit = P.jetzt()
		P.gebiet(g)
	end
	if S.quest or not frei() then
		G.ruhe = P.jetzt() + 3.4
	end -- Quest und Fenster gehen vor
	if G.fragt or P.jetzt() < G.ruhe then
		return
	end
	if not S.quest then
		for _, o in ipairs(D.REISE) do
			if not o.immer and not o.tor and S.stand.orte[o.id] ~= true then
				local q = P.punkt(o.punkt)
				if H.flach(p, q) < 24 and math.abs(p[2] - q[2]) < 9 then
					G.fragt = true
					G.gezeigt = G.jetzt
					P.lauf(function() entdeckt(o) end)
					return
				end
			end
		end
	end
	if G.jetzt ~= G.gezeigt and P.jetzt() - G.seit > 1.2 then
		G.gezeigt = G.jetzt
		if G.jetzt and not S.quest then
			P.ton("hauch")
			P.lauf(function() K.banner(G.jetzt.name, G.jetzt.unter, G.jetzt.kanji, G.jetzt.farbe, 1.4) end)
		end
	end
end
local function bau()
	local t = 0
	P.jedesBild(function(dt)
		t -= dt
		if t <= 0 then
			t = 0.25
			schritt()
		end
	end)
end

return {
	gebietBei = gebietBei,
	bau = bau,
}
`,

'Gemeinsam/Kern/Gespraech': `-- Gespräch: Kamera auf die Figur, der Text läuft Buchstabe für Buchstabe, Antworten sind Knöpfe
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local R = require(script.Parent.Regeln)
local B = require(script.Parent.Teile)
local K = require(script.Parent.Kopf)
local M_Sitzung = require(script.Parent.Sitzung)
local S, sperre = M_Sitzung.S, M_Sitzung.sperre

local antwortenZeichnen, kartenZeichnen, ganz
local C = B.C
local V = B.V
local G = {
	gui = nil,
	person = nil,
	satz = "",
	gezeigt = 0,
	wahl = nil,
	antworten = nil,
	karten = false,
	taste = nil,
	groesse = nil,
	text = nil,
}
local STIMME = {
	akari = 1.25,
	hayato = 0.7,
	nami = 1.4,
	genji = 0.55,
	yumi = 1.1,
	laden = 0.85,
	miko = 1.2,
	kohaku = 1.05,
	haruko = 1.15,
	shogun = 0.5,
}

local function kamera(p, dauer)
	local q = P.punkt(p.id)
	local a = q[4] * 0.0174533
	local vx = math.sin(a)
	local vz = math.cos(a)
	local rx = vz
	local rz = -vx
	local art = P.schirm().art
	local w = if art == "hoch" then 11.5 else 9.4
	local s = if art == "hoch" then 0 else if art == "quer" then 2.4 else 2.1
	local h = if art == "hoch" then 1.5 else 3.5
	P.kameraFahrt({ q[1] + vx * w + rx * s * 1.4, q[2] + 5.1, q[3] + vz * w + rz * s * 1.4 }, { q[1] + rx * s, q[2] + h, q[3] + rz * s }, dauer, "Quad", if art == "hoch" then 50 else 44)
end
-- Zeichnet das ganze Gespräch neu (auch nach dem Drehen des Handys)
local function zeichne()
	P.leere(G.gui) -- Handy quer mit Quests: links der Text, rechts die Karten
	local p = G.person
	local a = P.schirm()
	local hoch = a.art == "hoch"
	local quer = a.art == "quer"
	local s = if hoch then H.klemme(a.b / 390, 0.8, 1.35) else if quer then H.klemme(math.min(a.h / 400, a.b / 820), 0.7, 1.15) else H.klemme(math.min(a.h / 720, a.b / 1080), 0.7, 1.3)
	local b = if hoch then 374 else if quer then 780 else 940
	local seit = quer and G.karten
	local h = if hoch then 226 else if seit then 190 else if quer then 160 else 178
	local tb = if seit then 366 else b
	local l = B.rahmen({
		Size = P.o(b, 640),
		Position = P.ud(0.5, 0, 1, if hoch then -10 * s else -18 * s),
		AnchorPoint = P.v2(0.5, 1),
		Parent = G.gui,
	}, { B.skaliert(s) })
	local t = P.E("TextButton", {
		Name = "Sprechblase",
		Text = "",
		Size = P.o(tb, h),
		Position = P.ud(0, 0, 1, -h),
		BackgroundColor3 = C.weiss,
		BorderSizePixel = 0,
		AutoButtonColor = false,
		Parent = l,
	}, {
		B.ecke(20),
		B.verlauf(V.lack, 90),
		B.strich(C.weiss, 3, 0, V.gold, 30),
		P.E("CanvasGroup", { Name = "Muster", Size = P.ud(1, 0, 1, 0), BackgroundTransparency = 1, BorderSizePixel = 0, ZIndex = 0 }, { B.ecke(20), B.wellen(tb, 60, 60, C.gold, 0.9, { Position = P.ud(0, 0, 1, -56) }) }),
	})
	P.klick(t, ganz)
	local nb = if hoch then 262 else 300
	P.E("Frame", {
		Name = "Name",
		Size = P.o(nb, 48),
		Position = P.o(26, -28),
		BackgroundColor3 = C.weiss,
		BorderSizePixel = 0,
		ZIndex = 4,
		Parent = t,
	}, {
		B.ecke(12),
		B.verlauf(V.lackRot, 90),
		B.strich(C.weiss, 2.5, 0, V.gold),
		B.stempel(p.kanji, p.farbe, 54, true, { Position = P.o(-14, -3) }),
		B.text(p.name, 29, { Size = P.o(120, 48), Position = P.o(50, -1), Font = "titel", TextColor3 = C.goldH, TextXAlignment = "Left" }),
		B.text(p.titel, 16, { Size = P.ud(1, -16, 1, 0), Position = P.o(0, 1), TextColor3 = P.farbe("#ffd9c4"), TextXAlignment = "Right" }),
	})
	G.text = B.text(G.satz, if hoch then 21 else if quer then 22 else 27, {
		Name = "Text",
		Size = P.ud(1, -52, 1, if hoch then -84 else if quer then -40 else -46),
		Position = P.o(26, if hoch then 28 else 30),
		TextWrapped = true,
		TextXAlignment = "Left",
		TextYAlignment = "Top",
		LineHeight = 1.12,
		MaxVisibleGraphemes = G.gezeigt,
		ZIndex = 3,
		Parent = t,
	})
	if G.antworten then
		antwortenZeichnen(l, t, b, h, hoch, seit)
	else
		local w = B.text("▼", 18, { Size = P.o(30, 24), Position = P.ud(1, -46, 1, -30), TextColor3 = C.gold, ZIndex = 4, Parent = t })
		G.pfeil = w
		w.Visible = G.gezeigt < 0
	end
	if G.karten then
		kartenZeichnen(l, b, h, hoch, quer)
	end
end
function antwortenZeichnen(l, t, b, h, hoch, seit)
	local n = #G.antworten
	local bb = if hoch then math.min(170, (b - 34 - (n - 1) * 8) / n) else 190
	local r = B.rahmen({
		Size = P.o(if seit then 400 else b - 34, 54),
		Position = if seit then P.ud(1, -406, 1, -55) else if hoch then P.ud(0, 17, 1, -64) else P.ud(0, 17, 0, -60),
		ZIndex = 5,
		Parent = if seit then l else t,
	}, { B.liste(10, { quer = true, x = if hoch or seit then "Center" else "Right", y = "Center" }) })
	H.jedes(G.antworten, function(x, i)
		local k = B.knopf(x.text, bb, 52, x.art, function() G.wahl = 10 + i end, { LayoutOrder = i, Parent = r, _gross = if hoch then 19 else 22 })
		k.ZIndex = 6
	end)
end
function kartenZeichnen(l, b, h, hoch, quer)
	local kb = if hoch then 350 else 400
	local kh = if hoch then 78 else if quer then 72 else 92
	local r = B.rahmen({
		Size = P.o(kb, kh * 3 + 24),
		Position = if hoch then P.ud(0.5, 0, 1, -h - 46) else P.ud(1, -6, 1, if quer then -66 else -h - 84),
		AnchorPoint = if hoch then P.v2(0.5, 1) else P.v2(1, 1),
		Parent = l,
	}, { B.liste(12, { y = "Bottom" }) })
	local g = G.person
	H.jedes(g.quests, function(q, i)
		local da = S.stand.quests[q.id] ~= nil
		local zuK = R.gesperrt(S.stand, g, q)
		local a = K.ARTEN[q.art]
		local lohn = R.lohnFuer(S.stand, q, S.tag)
		local sk = B.skaliert(0.6)
		local d = kh - 26
		local k = P.E("TextButton", {
			Name = q.id,
			Text = "",
			Size = P.o(kb, kh),
			BackgroundColor3 = C.weiss,
			BorderSizePixel = 0,
			AutoButtonColor = false,
			LayoutOrder = i,
			Parent = r,
		}, {
			B.ecke(16),
			B.verlauf(P.verlauf({ { 0, "#3d2852" }, { 1, "#1b1127" } }), 90),
			B.strich(if zuK then C.lack3 else C.weiss, 2.2, 0, if zuK then nil else V.gold),
			B.marke(if zuK then "封" else a.zeichen, d, if zuK then "#7a6a88" else a.farbe, { Position = P.o(13, 13) }),
			B.text(q.titel, 25, {
				Size = P.ud(1, -d - 100, 0, 30),
				Position = P.o(d + 28, kh / 2 - 31),
				Font = "titel",
				TextColor3 = if zuK then C.grau else C.goldH,
				TextXAlignment = "Left",
			}),
			B.text(if zuK then "Erst Suche und Rätsel schaffen" else a.name, 17, {
				Size = P.ud(1, -d - 100, 0, 22),
				Position = P.o(d + 28, kh / 2 + 4),
				TextColor3 = if zuK then C.grau else P.farbe(H.mischfarbe(a.farbe, "#ffffff", 0.35)),
				TextXAlignment = "Left",
			}),
			if da then B.sterne(R.sterneVon(S.stand, q), 17, { Position = P.o(d + 28 + 96, kh / 2 + 5) }) else false,
			if da then B.erledigt(d - 6, { Position = P.ud(1, -d - 6, 0.5, -(d - 6) / 2) }) else B.preis(lohn, 21, { Position = P.ud(1, -14, 0.5, -14), AnchorPoint = P.v2(1, 0) }),
			sk,
		})
		P.tween(sk, { Scale = 1 }, 0.3 + i * 0.08, "Back")
		B.gefuehl(k, sk)
		P.klick(k, function()
			if zuK then
				P.ton("falsch")
				K.hinweis("Schaff zuerst die Suche und das Rätsel.", "#ff6a4e")
			else
				G.wahl = i
			end
		end)
	end)
end
-- Tippen zeigt den ganzen Satz sofort
function ganz()
	if G.gezeigt >= 0 then
		G.gezeigt = -1
		if P.lebt(G.text) then
			G.text.MaxVisibleGraphemes = -1
		end
	elseif not G.antworten and not G.karten then
		G.wahl = 0
	end
end

local function auf(person)
	G.person = person
	G.satz = ""
	G.gezeigt = 0
	G.antworten = nil
	G.karten = false
	G.wahl = nil
	sperre(true)
	P.zeigeIch(false)
	P.namenAn(false)
	kamera(person, 0.7)
	G.gui = P.gui("Gespraech", 20)
	G.groesse = P.beiGroesse(function()
		zeichne()
		kamera(person, 0.3)
	end)
	G.taste = P.aufTaste(function(n, an)
		if not an then
			return
		end
		if n == "E" or n == "Leer" or n == "Ja" then
			if G.gezeigt >= 0 or not G.antworten and not G.karten then
				ganz()
			elseif G.antworten and not G.karten then
				G.wahl = 10
			end
		elseif n == "Weg" and G.antworten then
			G.wahl = 9 + #G.antworten
		end
	end)
	task.wait(0.35)
end
local function zu()
	P.tasteWeg(G.taste)
	P.ohneGroesse(G.groesse)
	P.weg(G.gui)
	G.gui = nil
	P.zeigeIch(true)
	P.namenAn(true)
	P.kameraFrei(0.6)
	task.wait(0.3)
	sperre(false)
end
-- Satz tippen; warte = danach auf ein Antippen warten
local function sage(satz, warten)
	if warten == nil then warten = false end
	G.satz = satz
	G.gezeigt = 0
	G.antworten = nil
	G.karten = false
	G.wahl = nil
	zeichne()
	local z = H.zeichen(satz)
	local n = #z
	local t = 0
	local letzter = 0
	local hoehe = H.oder(STIMME[G.person.id], 1)
	while G.gezeigt >= 0 do
		t += task.wait(0)
		local i = math.floor(t * 46)
		if i >= n then
			G.gezeigt = -1
			break
		end
		if i ~= G.gezeigt and G.gezeigt >= 0 then
			G.gezeigt = i
			G.text.MaxVisibleGraphemes = i
			if i - letzter >= 3 and z[i + 1] ~= " " then
				letzter = i
				P.ton("rede", { hoehe = hoehe })
			end
		end
	end
	G.text.MaxVisibleGraphemes = -1
	if G.pfeil and P.lebt(G.pfeil) then
		G.pfeil.Visible = true
	end
	if warten then
		G.wahl = nil
		while G.wahl == nil do
			task.wait(0)
		end
		P.ton("klick")
	end
end
-- antworten = [{ text, art }]; mitKarten zeigt die drei Quests des Gebers. Ergebnis: Quests zählen ab 0, Antworten ab 10
local function waehle(antworten, mitKarten)
	if mitKarten == nil then mitKarten = false end
	G.wahl = nil
	G.antworten = antworten
	G.karten = mitKarten
	zeichne()
	while G.wahl == nil do
		task.wait(0)
	end
	local w = G.wahl
	G.wahl = nil
	G.antworten = nil
	G.karten = false
	return w
end

return {
	auf = auf,
	zu = zu,
	sage = sage,
	waehle = waehle,
}
`,

'Gemeinsam/Kern/Hilfen': `-- Kleine Helfer für die übersetzte Spiellogik. Listen zählen in Luau ab 1, die Nummern in den Rückruf-Funktionen
-- (jedes, abbild …) zählen wie im Original ab 0.
local H = {}

-- ── Zahlen ──
function H.klemme(x, a, b)
	if x < a then return a end
	if x > b then return b end
	return x
end
function H.zwischen(a, b, t) return a + (b - a) * t end
function H.glatt(t)
	local x = H.klemme(t, 0, 1)
	return x * x * (3 - 2 * x)
end
function H.hypot(x, y, z)
	z = z or 0
	return math.sqrt(x * x + y * y + z * z)
end
function H.abstand(a, b) return H.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]) end
function H.flach(a, b) return H.hypot(a[1] - b[1], a[3] - b[3]) end
function H.rest(a, b) return ((a % b) + b) % b end

-- ── Zufall ──
function H.wuerfel(a, b) return a + math.floor(math.random() * (b - a + 1)) end
function H.einer(l) return l[1 + math.floor(math.random() * #l)] end
function H.gemischt(l)
	local r = table.clone(l)
	for i = #r, 2, -1 do
		local j = 1 + math.floor(math.random() * i)
		r[i], r[j] = r[j], r[i]
	end
	return r
end

-- ── Listen ──
function H.reihe(n, fn)
	local r = table.create(n)
	for i = 0, n - 1 do
		r[i + 1] = fn(i)
	end
	return r
end
function H.jedes(l, fn)
	for i, v in ipairs(l) do
		fn(v, i - 1)
	end
end
function H.abbild(l, fn)
	local r = table.create(#l)
	for i, v in ipairs(l) do
		r[i] = fn(v, i - 1)
	end
	return r
end
function H.nur(l, fn)
	local r = {}
	for i, v in ipairs(l) do
		if fn(v, i - 1) then table.insert(r, v) end
	end
	return r
end
function H.eins(l, fn)
	for i, v in ipairs(l) do
		if fn(v, i - 1) then return true end
	end
	return false
end
function H.alle(l, fn)
	for i, v in ipairs(l) do
		if not fn(v, i - 1) then return false end
	end
	return true
end
function H.finde(l, fn)
	for i, v in ipairs(l) do
		if fn(v, i - 1) then return v end
	end
	return nil
end
function H.findeNr(l, fn)
	for i, v in ipairs(l) do
		if fn(v, i - 1) then return i - 1 end
	end
	return -1
end
function H.stelle(l, x)
	for i, v in ipairs(l) do
		if v == x then return i - 1 end
	end
	return -1
end
function H.hat(l, x) return H.stelle(l, x) >= 0 end
-- Teil einer Liste oder eines Textes: von (ab 0) bis (ohne), negative Werte zählen von hinten
function H.teil(l, von, bis)
	local text = type(l) == "string"
	local q = if text then H.zeichen(l) else l
	local n = #q
	local a = if von == nil then 0 elseif von < 0 then math.max(0, n + von) else von
	local b = if bis == nil then n elseif bis < 0 then n + bis else math.min(n, bis)
	local r = {}
	for i = a + 1, b do
		table.insert(r, q[i])
	end
	return if text then table.concat(r) else r
end
function H.kette(...)
	local r = {}
	for i = 1, select("#", ...) do
		local l = select(i, ...)
		if l then
			for _, v in ipairs(l) do
				table.insert(r, v)
			end
		end
	end
	return r
end
function H.falte(l, fn, start)
	local r = start
	for i, v in ipairs(l) do
		r = fn(r, v, i - 1)
	end
	return r
end
function H.umgedreht(l)
	local n = #l
	for i = 1, math.floor(n / 2) do
		l[i], l[n + 1 - i] = l[n + 1 - i], l[i]
	end
	return l
end
-- Sortiert die Liste selbst; fn(a, b) liefert eine Zahl wie in JavaScript. Gleiche Werte behalten ihre Reihenfolge.
function H.sortiere(l, fn)
	for i = 2, #l do
		local v, j = l[i], i - 1
		while j >= 1 and fn(l[j], v) > 0 do
			l[j + 1] = l[j]
			j = j - 1
		end
		l[j + 1] = v
	end
	return l
end
-- Nimmt n Einträge ab Stelle i (ab 0) heraus und setzt neue ein
function H.raus(l, i, n, ...)
	local weg = {}
	for _ = 1, n or #l - i do
		if l[i + 1] == nil then break end
		table.insert(weg, table.remove(l, i + 1))
	end
	for k = 1, select("#", ...) do
		table.insert(l, i + k, (select(k, ...)))
	end
	return weg
end

-- ── Tabellen ──
function H.mische(...)
	local r = {}
	for i = 1, select("#", ...) do
		local t = select(i, ...)
		if t then
			for k, v in pairs(t) do
				r[k] = v
			end
		end
	end
	return r
end
function H.hinein(ziel, ...)
	for i = 1, select("#", ...) do
		for k, v in pairs((select(i, ...))) do
			ziel[k] = v
		end
	end
	return ziel
end
function H.kopie(o) return H.mische(o) end
function H.schluessel(o)
	local r = {}
	for k in pairs(o) do
		table.insert(r, k)
	end
	return r
end
function H.zaehle(o)
	local n = 0
	for _ in pairs(o) do
		n = n + 1
	end
	return n
end
function H.oder(a, b)
	if a == nil then return b end
	return a
end
function H.feld(o, k) return o[k] end
function H.setzeFeld(o, k, v) o[k] = v end

-- ── Text ──
function H.txt(x) return tostring(x) end
function H.zeichen(s)
	local r = {}
	for _, c in utf8.codes(s) do
		table.insert(r, utf8.char(c))
	end
	return r
end
-- 12345 → „12.345“
function H.tausender(n)
	local s = string.format("%d", math.floor(n))
	local r = ""
	for i = 1, #s do
		if i > 1 and (#s - i + 1) % 3 == 0 then r = r .. "." end
		r = r .. string.sub(s, i, i)
	end
	return r
end
function H.nummer(n, stellen) return string.format("%0" .. (stellen or 4) .. "d", n) end
function H.uhr(s)
	local t = math.max(0, math.ceil(s))
	return string.format("%d:%02d", math.floor(t / 60), t % 60)
end
-- Mischung zweier Farben als „#rrggbb“: t = 0 ist a, t = 1 ist b
function H.mischfarbe(a, b, t)
	local r = "#"
	for i = 2, 6, 2 do
		local x, y = tonumber(string.sub(a, i, i + 1), 16), tonumber(string.sub(b, i, i + 1), 16)
		r = r .. string.format("%02x", math.floor(x + (y - x) * t + 0.5))
	end
	return r
end

return H
`,

'Gemeinsam/Kern/Kamera': `-- Kamera: Beim Laufen bleibt es bei der normalen Roblox-Kamera. Für Kamerafahrten übernimmt dieses Modul,
-- danach blendet es weich zurück. Dazu das Wackeln und das Umrechnen auf den Bildschirm.
local TweenService = game:GetService("TweenService")
local Players = game:GetService("Players")
local T = require(script.Parent.Takt)

local K = {}
local spieler = Players.LocalPlayer
local FOV_FOLGE, FOV_FAHRT, FOV_HOCH = 70, 62, 74
local ursprung, kopf
local eile, eileK = false, 0 -- weiter Blick beim Sprinten: gewünscht, Anteil 0–1
local fahrt = nil -- laufende Kamerafahrt
local folge = nil -- Lage, die die Roblox-Kamera gerade hätte
local verbogen = false -- haben wir die Lage im letzten Bild verändert?
local gier, neig = 180, 14 -- Blickwinkel der Folgekamera in Grad (Drehung, Neigung)
local wackS, wackT, zeit = 0, 0, 0
local sollFov = nil
local ort, ziel, fov = Vector3.zero, Vector3.new(0, 0, -1), FOV_FOLGE
local vorher = {}

local function kamera() return workspace.CurrentCamera end
local function hochkant()
	local g = kamera().ViewportSize
	return g.Y > g.X
end
-- Richtung vom Kopf zur Kamera
local function richtung()
	local a, b = math.rad(gier), math.rad(neig)
	return ursprung:VectorToWorldSpace(Vector3.new(math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b)))
end
local function folgeLage()
	local k = kopf()
	return CFrame.lookAt(k + richtung() * 15, k)
end
local function merkeWinkel(c)
	local d = -ursprung:VectorToObjectSpace(c.LookVector)
	neig = math.deg(math.asin(math.clamp(d.Y, -1, 1)))
	if math.abs(d.X) + math.abs(d.Z) > 0.001 then gier = math.deg(math.atan2(d.X, d.Z)) end
end
local function setzeFov(f)
	sollFov = f
	fov = f
	local c = kamera()
	if math.abs(c.FieldOfView - f) > 0.01 then c.FieldOfView = f end
end
local function ansehen(p, z)
	local d = z - p
	if d.Magnitude < 0.001 then z = p + Vector3.new(0, 0, -1) end
	-- senkrecht nach unten braucht eine andere Oberkante
	local oben = if math.abs(d.X) + math.abs(d.Z) < 0.01 then ursprung:VectorToWorldSpace(Vector3.new(0, 0, -1)) else Vector3.yAxis
	return CFrame.lookAt(p, z, oben)
end

-- kopfFn liefert den Punkt, um den die Kamera kreist (Weltkoordinaten)
function K.start(u, kopfFn)
	ursprung, kopf = u, kopfFn
	local c = kamera()
	vorher.fov, vorher.typ = c.FieldOfView, c.CameraType
	vorher.min, vorher.max, vorher.modus = spieler.CameraMinZoomDistance, spieler.CameraMaxZoomDistance, spieler.CameraMode
	spieler.CameraMode = Enum.CameraMode.Classic
	K.abstand(15)
	T.rest(c:GetPropertyChangedSignal("FieldOfView"):Connect(function()
		-- andere Skripte (Sprint, Landung) dürfen eine Kamerafahrt nicht verzerren
		if sollFov and math.abs(c.FieldOfView - sollFov) > 0.05 then c.FieldOfView = sollFov end
	end))
end
-- Abstand der Folgekamera einmal setzen, danach darf der Spieler wieder zoomen
function K.abstand(d)
	spieler.CameraMaxZoomDistance = d
	spieler.CameraMinZoomDistance = d
	T.spaeter(0.3, function()
		spieler.CameraMinZoomDistance = 5
		spieler.CameraMaxZoomDistance = 30
	end)
end
function K.ende()
	fahrt, sollFov, eile, eileK = nil, nil, false, 0
	local c = kamera()
	c.CameraType = Enum.CameraType.Custom
	c.FieldOfView = vorher.fov or 70
	spieler.CameraMinZoomDistance = 0.5
	spieler.CameraMaxZoomDistance = math.max(vorher.max or 128, vorher.min or 0.5)
	spieler.CameraMinZoomDistance = vorher.min or 0.5
	if vorher.modus then spieler.CameraMode = vorher.modus end
end

function K.laeuft() return fahrt ~= nil end
function K.eile(an) eile = an end
function K.ort() return ort end
function K.ziel() return ziel end
function K.nah() return not fahrt and (ort - kopf()).Magnitude < 2.6 end

-- ── Kamerafahrt ── p und z in Koordinaten des Jadefests
function K.fahre(p, z, dauer, stil, f, wie)
	if not fahrt and folge then merkeWinkel(folge) end
	fahrt = {
		von = { p = ort, z = ziel, f = fov },
		p = ursprung * Vector3.new(p[1], p[2], p[3]),
		z = ursprung * Vector3.new(z[1], z[2], z[3]),
		f = f or 0,
		t = 0,
		dauer = dauer or 1,
		stil = Enum.EasingStyle[stil or "Sine"],
		wie = Enum.EasingDirection[wie or "InOut"],
	}
	kamera().CameraType = Enum.CameraType.Scriptable
end
-- Zurück zur Folgekamera, sofort oder mit Blende
function K.frei(dauer)
	if not fahrt then return end
	local c = kamera()
	c.CameraType = Enum.CameraType.Custom
	folge = folgeLage()
	c.CFrame = folge
	verbogen = false
	if not dauer or dauer <= 0 then
		fahrt = nil
		sollFov = nil
		fov = FOV_FOLGE
		c.FieldOfView = FOV_FOLGE
		return
	end
	fahrt = { von = { p = ort, z = ziel, f = fov }, zurueck = true, t = 0, dauer = dauer, stil = Enum.EasingStyle.Sine, wie = Enum.EasingDirection.InOut }
	verbogen = true
end
-- Kamera hinter die Figur drehen; neigung nil lässt die Neigung, wie sie ist
function K.hinter(ry, neigung)
	gier = ry + 180
	if neigung then neig = neigung end
	folge = folgeLage()
	if not fahrt then
		kamera().CFrame = folge
	elseif fahrt.zurueck then
		verbogen = true
	end
end
function K.wackel(kraft, dauer)
	wackS, wackT = kraft, dauer or 0.4
end

-- Vor der Roblox-Kamera: ihr die eigene Lage zurückgeben, damit sie von dort weiterrechnet
function K.vor()
	if verbogen and folge and kamera().CameraType == Enum.CameraType.Custom then kamera().CFrame = folge end
	verbogen = false
end
-- Nach der Roblox-Kamera
function K.schritt(dt)
	zeit += dt
	local c = kamera()
	local lage
	local n = fahrt
	if not n or n.zurueck then
		if c.CameraType ~= Enum.CameraType.Custom then c.CameraType = Enum.CameraType.Custom end
		folge = c.CFrame
		merkeWinkel(folge)
		lage = folge
		ort = folge.Position
		ziel = ort + folge.LookVector * math.max(1, (c.Focus.Position - ort).Magnitude)
	end
	if n then
		eileK = 0
		n.t += dt
		local t = if n.dauer > 0 then math.min(1, n.t / n.dauer) else 1
		local e = TweenService:GetValue(t, n.stil, n.wie)
		if n.zurueck then
			ort = n.von.p:Lerp(ort, e)
			ziel = n.von.z:Lerp(ziel, e)
			setzeFov(n.von.f + (FOV_FOLGE - n.von.f) * e)
			if t >= 1 then
				fahrt, sollFov = nil, nil
			end
			verbogen = true
		else
			if c.CameraType ~= Enum.CameraType.Scriptable then c.CameraType = Enum.CameraType.Scriptable end
			ort = n.von.p:Lerp(n.p, e)
			ziel = n.von.z:Lerp(n.z, e)
			local h = hochkant()
			local f = if n.f > 0 then n.f * (if h then 1.25 else 1) elseif h then FOV_HOCH else FOV_FAHRT
			setzeFov(n.von.f + (math.min(110, f) - n.von.f) * e)
		end
		lage = ansehen(ort, ziel)
	elseif eile or eileK > 0 then
		eileK += ((if eile then 1 else 0) - eileK) * (1 - math.exp(-dt * 6))
		if not eile and eileK < 0.01 then eileK = 0 end
		setzeFov(FOV_FOLGE + 9 * eileK)
		if eileK == 0 then sollFov = nil end
	else
		fov = c.FieldOfView
	end
	if wackT > 0 then
		wackT -= dt
		local s, t = wackS * math.clamp(wackT * 2.4, 0, 1), zeit * 34
		lage = lage + Vector3.new(math.sin(t), math.sin(t * 1.31 + 2), math.sin(t * 0.83 + 4)) * s
		verbogen = true
	end
	if n or verbogen then
		c.CFrame = lage
		c.Focus = CFrame.new(ziel)
	end
end

return K
`,

'Gemeinsam/Kern/Karte': `-- Weltkarte: alle Gebiete auf einen Blick, Wegweiser und Schnellreise zu entdeckten Orten
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local R = require(script.Parent.Regeln)
local B = require(script.Parent.Teile)
local F = require(script.Parent.Fenster)
local M_Sitzung = require(script.Parent.Sitzung)
local S = M_Sitzung.S

local C = B.C
local V = B.V
local W = D.KARTE
local MITTE = P.v2(0.5, 0.5)
local Z = { wahl = "dorf", pfeil = nil }
local los = { reise = nil, leite = nil } -- setzt ablauf.js
local VERSATZ = { gipfel = { 34, 26 }, berg = { -30, -14 }, ausblick = { 14, -16 }, burg = { -14, 10 } } -- damit sich die Knöpfe nicht berühren

local function offen(o) return R.erreichbar(S.stand, o) end
local function entdeckte()
	local n = 0
	for _, o in ipairs(D.REISE) do
		if offen(o) then
			n += 1
		end
	end
	return n
end

local function zeichneLand(k, m)
	local function x(v) return (v - W.x) * m end
	local function y(v) return (v - W.z) * m end
	local function flaeche(f, dy, hex, z)
		P.E("Frame", {
			Size = P.o(f[3] * m, f[4] * m),
			Position = P.o(x(f[1]), y(f[2]) + dy),
			AnchorPoint = MITTE,
			BackgroundColor3 = P.farbe(hex),
			BorderSizePixel = 0,
			ZIndex = z,
			Parent = k,
		}, { B.ecke(f[5] * math.min(f[3], f[4]) * m / 2) })
	end
	local function linie(a, b, breit, hex, z)
		local dx = x(b[1]) - x(a[1])
		local dy = y(b[2]) - y(a[2])
		local l = H.hypot(dx, dy)
		P.E("Frame", {
			Size = P.o(l + breit * m, breit * m),
			Position = P.o((x(a[1]) + x(b[1])) / 2, (y(a[2]) + y(b[2])) / 2),
			AnchorPoint = MITTE,
			Rotation = math.atan2(dy, dx) * 57.29578,
			BackgroundColor3 = P.farbe(hex),
			BorderSizePixel = 0,
			ZIndex = z,
			Parent = k,
		}, { B.kreis() })
	end
	-- Wolkenmeer, Inselränder, Land, Fluss, Wege
	H.jedes({
		{ 40, 30, 190, 60 },
		{ 470, 26, 230, 64 },
		{ 150, 640, 260, 70 },
		{ 820, 520, 220, 60 },
		{ 860, 90, 200, 54 },
		{ 60, 500, 200, 60 },
		{ 430, 690, 300, 60 },
		{ 270, 120, 120, 40 },
		{ 660, 160, 130, 40 },
	}, function(w)
		P.E("Frame", {
			Size = P.o(w[3] * m, w[4] * m),
			Position = P.o(w[1] * m, w[2] * m),
			AnchorPoint = MITTE,
			BackgroundColor3 = P.farbe("#dfe6ff"),
			BackgroundTransparency = 0.82,
			BorderSizePixel = 0,
			Parent = k,
		}, { B.kreis() })
	end)
	for _, f in ipairs(W.flaechen) do
		flaeche(f, 11 * m, "#1c1a30", 2)
	end
	for _, f in ipairs(W.flaechen) do
		flaeche(f, 5 * m, H.mischfarbe(f[6], "#2a1c30", 0.55), 3)
	end
	for _, f in ipairs(W.flaechen) do
		flaeche(f, 0, f[6], 4)
	end
	for i = 1, #W.fluss - 1 do
		linie(W.fluss[i], W.fluss[i + 1], 17, "#4ab0d8", 5)
	end
	for _, w in ipairs(W.wege) do
		linie({ w[1], w[2] }, { w[3], w[4] }, w[5], w[6], 6)
	end
end
local function nebel(k, m, g)
	-- noch unentdecktes Gebiet liegt unter Wolken
	H.jedes(g.kreise, function(q, i)
		P.E("Frame", {
			Size = P.o(q[3] * 2.1 * m, q[3] * 1.75 * m),
			Position = P.o((q[1] - W.x) * m, (q[2] - W.z) * m),
			AnchorPoint = MITTE,
			BackgroundColor3 = P.farbe(if i % 2 == 0 then "#c9d2ee" else "#dfe6fa"),
			BackgroundTransparency = 0.1,
			BorderSizePixel = 0,
			ZIndex = 7,
			Parent = k,
		}, { B.kreis() })
	end)
	H.jedes(g.kreise, function(q, i)
		P.E("Frame", {
			Size = P.o(q[3] * 1.3 * m, q[3] * 0.8 * m),
			Position = P.o((q[1] - W.x + (if i % 2 == 0 then -14 else 12)) * m, (q[2] - W.z - 12) * m),
			AnchorPoint = MITTE,
			BackgroundColor3 = P.farbe("#f4f7ff"),
			BackgroundTransparency = 0.25,
			BorderSizePixel = 0,
			ZIndex = 8,
			Parent = k,
		}, { B.kreis() })
	end)
end
local function pin(k, m, o, d, neu)
	local v = H.oder(VERSATZ[o.id], { 0, 0 })
	local p = P.punkt(o.punkt)
	local an = offen(o)
	local wahl = Z.wahl == o.id
	local sk = B.skaliert(1)
	local x = (p[1] - W.x + v[1]) * m
	local y = (p[3] - W.z + v[2]) * m
	local b = P.E("TextButton", {
		Name = o.id,
		Text = "",
		Size = P.o(d, d),
		Position = P.o(x, y),
		AnchorPoint = MITTE,
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		AutoButtonColor = false,
		ZIndex = if wahl then 14 else 12,
		Parent = k,
	}, { sk })
	if wahl then
		local r = P.E("Frame", {
			Size = P.ud(1, 12, 1, 12),
			Position = P.ud(0.5, 0, 0.5, 0),
			AnchorPoint = MITTE,
			BackgroundColor3 = P.farbe(o.farbe),
			BackgroundTransparency = 0.55,
			BorderSizePixel = 0,
			Parent = b,
		}, { B.kreis(), B.strich(C.goldH, 2) })
		P.tween(r, { Size = P.ud(1, 20, 1, 20), BackgroundTransparency = 0.8 }, 0.5, "Quad")
	end
	if an then
		B.stempel(o.kanji, o.farbe, d, true, { Parent = b })
	else
		P.E("Frame", { Size = P.ud(1, -6, 1, -6), Position = P.o(3, 3), BackgroundColor3 = C.weiss, BorderSizePixel = 0, Parent = b }, {
			B.kreis(),
			B.verlauf(V.lack, 90),
			B.strich(P.farbe("#aab4d8"), 2),
			B.text("?", d * 0.55, { Size = P.ud(1, 0, 1, -2), Font = "dick", TextColor3 = P.farbe("#dfe6fa") }),
		})
	end
	B.gefuehl(b, sk)
	P.klick(b, function()
		if Z.wahl ~= o.id then
			Z.wahl = o.id
			neu()
		end
	end)
	if F.frischAuf() then
		sk.Scale = 0.01
		P.spaeter(0.3 + math.random() * 0.25, function()
			if P.lebt(b) then
				P.tween(sk, { Scale = 1 }, 0.4, "Back")
			end
		end)
	end
end
local function ortstext(o)
	if offen(o) then
		return o.text
	end
	if o.tor == true then
		return "Das Siegeltor ist noch zu. Hilf den fünf Meistern im Dorf, dann öffnet es sich."
	end
	return "Hier warst du noch nicht. Geh zu Fuß hin, dann kannst du jederzeit herreisen. Für die Entdeckung gibt es " .. D.EVENT.entdeckerLohn .. " Jademünzen."
end
local function blatt(t, art, neu)
	local hoch = art == "hoch"
	local quer = art == "quer"
	local b = if hoch then 350 else if quer then 372 else 296
	local h = if hoch then 300 else if quer then 354 else 492
	local o = H.finde(D.REISE, function(x) return x.id == Z.wahl end)
	local an = offen(o)
	local g = H.finde(D.HUETER, function(x) return x.gebiet == o.id end)
	local r = B.karte(b, h, { Position = if hoch then P.o(20, 328) else P.ud(1, -b - 24, 0, if quer then 56 else 70), Parent = t })
	local d = if hoch then 70 else if quer then 62 else 104
	if art == "gross" then
		B.schein(150, P.farbe(o.farbe), 0.07, { Position = P.ud(0.5, 0, 0, 74), Parent = r })
		B.stempel(if an then o.kanji else "？", if an then o.farbe else "#6a7090", d, true, { Position = P.ud(0.5, -d / 2, 0, 20), Parent = r })
	else
		B.stempel(if an then o.kanji else "？", if an then o.farbe else "#6a7090", d, true, { Position = P.o(16, 14), Parent = r })
	end
	local name = if an or o.tor == true then o.name else "Unbekannter Ort"
	if art == "gross" then
		B.text(name, 32, { Size = P.ud(1, -20, 0, 38), Position = P.o(10, 134), Font = "titel", TextColor3 = C.goldH, Parent = r })
	else
		B.text(name, 32, {
			Size = P.ud(1, -d - 44, 0, 38),
			Position = P.o(d + 30, 16),
			Font = "titel",
			TextColor3 = C.goldH,
			TextXAlignment = "Left",
			Parent = r,
		})
	end
	local zeile = if an then "Entdeckt" else if o.tor == true then "Verschlossen" else "Noch nicht entdeckt"
	B.text(zeile, if quer then 20 else 17, {
		Size = if art == "gross" then P.ud(1, -20, 0, 22) else P.ud(1, -d - 44, 0, 22),
		Position = if art == "gross" then P.o(10, 172) else P.o(d + 30, 54),
		TextColor3 = if an then C.jade else C.grau,
		TextXAlignment = if art == "gross" then "Center" else "Left",
		Parent = r,
	})
	B.text(ortstext(o), if quer then 21 else 19, {
		Size = P.ud(1, -36, 0, 110),
		Position = P.o(18, if art == "gross" then 208 else if quer then 88 else 98),
		TextWrapped = true,
		TextYAlignment = "Top",
		TextXAlignment = if art == "gross" then "Center" else "Left",
		Parent = r,
	})
	if g and an then
		local q = g.quests[1]
		local z = B.rahmen({
			Size = P.ud(1, -28, 0, 50),
			Position = P.o(14, if art == "gross" then 296 else if quer then 200 else 158),
			BackgroundColor3 = C.lack0,
			BackgroundTransparency = 0.35,
			Parent = r,
		}, {
			B.ecke(12),
			B.strich(P.farbe(g.farbe), 1.2, 0.4),
			B.stempel(g.kanji, g.farbe, 36, R.geberFertig(S.stand, g), { Position = P.o(7, 7) }),
			B.text(q.titel, if quer then 22 else 18, { Size = P.ud(1, -54, 0, 24), Position = P.o(50, 3), Font = "titel", TextColor3 = C.goldH, TextXAlignment = "Left" }),
		})
		B.sterne(R.sterneVon(S.stand, q), 17, { Position = P.o(50, 27), Parent = z })
	end
	local zwei = quer or hoch
	local kb = if zwei then (b - 42) / 2 else b - 32
	local reise = B.knopf("Reisen", kb, 58, if an then "jade" else "dunkel", function()
		if not an then
			return
		end
		F.zu()
		if los.reise then
			los.reise(o)
		end
	end, {
		Position = if zwei then P.ud(0, 14, 1, -14) else P.ud(0.5, 0, 1, -76),
		AnchorPoint = if zwei then P.v2(0, 1) else P.v2(0.5, 1),
		Visible = an,
		Parent = r,
	})
	B.knopf("Hinführen", if an or not zwei then kb else b - 28, 54, if an then "dunkel" else "gold", function()
		F.zu()
		if los.leite then
			los.leite(o)
		end
	end, {
		Position = if zwei then P.ud(1, -14, 1, -14) else P.ud(0.5, 0, 1, -14),
		AnchorPoint = if zwei then P.v2(1, 1) else P.v2(0.5, 1),
		Parent = r,
	})
	F.einblenden(reise, 6)
end
local function auf()
	local f = F.auf("Weltkarte", "図", { gross = { 1000, 590 }, quer = { 900, 426 }, hoch = { 390, 644 } }, function(t, art)
		local hoch = art == "hoch"
		local quer = art == "quer"
		local b = if hoch then 350 else if quer then 460 else 640
		local m = b / W.b
		local h = W.t * m
		local neu = F.frisch
		local k = P.E("Frame", {
			Name = "Karte",
			Size = P.o(b, h),
			Position = P.o(if hoch then 20 else 26, if hoch then 46 else if quer then 56 else 70),
			BackgroundColor3 = C.weiss,
			BorderSizePixel = 0,
			ClipsDescendants = true,
			Parent = t,
		}, {
			B.ecke(12),
			B.verlauf(P.verlauf({ { 0, "#3a4a86" }, { 0.55, "#4a4a8e" }, { 1, "#7a5a94" } }), 90),
			B.strich(C.weiss, 2.5, 0, V.gold, 30),
		})
		zeichneLand(k, m)
		for _, g in ipairs(D.GEBIETE) do
			if not H.eins(D.REISE, function(o) return offen(o) and (o.id == g.id or o.land == g.id) end) then
				nebel(k, m, g)
			end
		end
		for _, g in ipairs(D.GEBER) do
			local p = P.punkt(g.id)
			B.raute(if hoch then 7 else 10, P.farbe(g.farbe), { Position = P.o((p[1] - W.x) * m, (p[3] - W.z) * m), ZIndex = 10, Parent = k })
		end
		for _, o in ipairs(D.REISE) do
			pin(k, m, o, if hoch then 45 else if quer then 54 else 46, neu)
		end
		B.text("N", if hoch then 15 else 20, { Size = P.o(24, 24), Position = P.o(b - 32, 22), Font = "dick", TextColor3 = C.goldH, ZIndex = 9, Parent = k }, { B.strich(C.lack0, 2) })
		B.text("▲", if hoch then 12 else 15, { Size = P.o(24, 16), Position = P.o(b - 32, 8), TextColor3 = C.rot, ZIndex = 9, Parent = k })
		-- Du bist hier
		local pf = B.rahmen({ Name = "Ich", Size = P.o(26, 26), AnchorPoint = MITTE, ZIndex = 20, Parent = k }, { B.text("▲", 24, { Size = P.ud(1, 0, 1, 0), TextColor3 = C.weiss, ZIndex = 20 }, { B.strich(C.rotD, 3) }) })
		local i = P.ich()
		pf.Position = P.o((i[1] - W.x) * m, (i[3] - W.z) * m)
		pf.Rotation = 180 - P.blick()
		if not hoch then
			B.text(entdeckte() .. " von " .. #D.REISE .. " Orten entdeckt", if quer then 19 else 16, { Size = P.o(260, 22), Position = P.o(12, h - 28), Font = "dick", TextXAlignment = "Left", ZIndex = 15, Parent = k }, { B.strich(C.lack0, 2) })
		end
		blatt(t, art, neu)
	end)
	f.beiAenderung = true
	f.kuerzel = "K"
end

return {
	los = los,
	entdeckte = entdeckte,
	auf = auf,
}
`,

'Gemeinsam/Kern/Klang': `-- Klang: Glocken, Trommeln und Musik aus den Tönen, die Roblox beiliegen. Nichts muss hochgeladen werden.
-- Eigene Klänge und Musikstücke lassen sich in Einstellungen.Klaenge und Einstellungen.Musik eintragen.
local SoundService = game:GetService("SoundService")
local Paket = game:GetService("ReplicatedStorage"):WaitForChild("Jadefest")
local Einstellungen = require(Paket:WaitForChild("Einstellungen"))
local MUSIK = require(Paket:WaitForChild("Musik")).MUSIK

local K = {}
local PFAD = "rbxasset://sounds/"
-- Quelle = Datei und Stimmen (so viele gleichzeitig)
local QUELLEN = {
	ping = { "electronicpingshort.wav", 12 },
	bass = { "bass.wav", 6 },
	snap = { "snap.wav", 6 },
	klick = { "clickfast.wav", 3 },
	schalter = { "SWITCH3.wav", 2 },
	wisch = { "swoosh.wav", 5 },
	hieb = { "swordslash.wav", 3 },
	stoss = { "swordlunge.wav", 3 },
	zieh = { "unsheath.wav", 2 },
	sieg = { "victory.wav", 2 },
	platsch = { "impact_water.mp3", 3 },
	bumm = { "impact_explosion_03.mp3", 3 },
	holz = { "collide.wav", 5 },
	treffer = { "hit.wav", 3 },
	matsch = { "splat.wav", 3 },
	plumps = { "kerplunk.wav", 3 },
}
-- Tonhöhe, mit der „ping“ ungefähr klingt; alle Noten werden darauf umgerechnet
local GRUND = 660
local PENTA = { 293.66, 329.63, 392, 440, 493.88, 587.33, 659.26, 783.99, 880, 987.77, 1174.66 }

local gruppe, musikGruppe, eigeneMusik
local stimmen, zeiger = {}, {}
local warte = {} -- geplante Töne { zeit, quelle, tempo, laut, gruppe }
local zeit = 0

local function neu(id, g)
	local s = Instance.new("Sound")
	s.SoundId = id
	s.Volume = 0
	s.SoundGroup = g
	s.Parent = gruppe
	return s
end
local function hole(quelle, g)
	local name = quelle .. (if g == musikGruppe then "M" else "")
	local l = stimmen[name]
	if not l then
		l = {}
		stimmen[name], zeiger[name] = l, 0
	end
	zeiger[name] = zeiger[name] % QUELLEN[quelle][2] + 1
	local s = l[zeiger[name]]
	if not s then
		s = neu(PFAD .. QUELLEN[quelle][1], g)
		l[zeiger[name]] = s
	end
	return s
end
local function sofort(quelle, tempo, laut, g)
	local s = hole(quelle, g or gruppe)
	s.PlaybackSpeed = math.clamp(tempo, 0.05, 8)
	s.Volume = laut
	s.TimePosition = 0
	s:Play()
end
-- Ton jetzt oder in „nach“ Sekunden
local function ton(quelle, tempo, laut, nach, g)
	if nach and nach > 0 then
		table.insert(warte, { zeit + nach, quelle, tempo, laut, g })
	else
		sofort(quelle, tempo, laut, g)
	end
end
local function note(hz, laut, nach) ton("ping", hz / GRUND, laut, nach) end
local function leiter(l, laut, schritt)
	for i, hz in ipairs(l) do
		note(hz, laut, (i - 1) * (schritt or 0.07))
	end
end
local function glocke(hz, laut, nach)
	note(hz, laut, nach)
	note(hz * 2.01, laut * 0.4, nach)
end
local function gong(laut, tief)
	ton("bass", 0.42 * (tief or 1), laut)
	note(98 * (tief or 1), laut * 0.7)
	note(145 * (tief or 1), laut * 0.4, 0.02)
end
local function z(a, b) return a + math.random() * (b - a) end

local TON = {
	schweb = function() ton("klick", 1.7, 0.06) end,
	klick = function() ton("klick", 1.1, 0.35) end,
	klack = function() ton("holz", 1.3, 0.4) end,
	auf = function()
		ton("wisch", 1.5, 0.22)
		note(440, 0.22, 0.05)
		note(587.33, 0.22, 0.11)
	end,
	zu = function()
		ton("wisch", 1.1, 0.18)
		note(392, 0.16)
	end,
	jade = function(w) note(PENTA[(w.stufe or 0) % 8 + 1] * 2, 0.14) end,
	pinsel = function() ton("wisch", 0.8, 0.4) end,
	stempel = function()
		ton("bass", 1.2, 0.5)
		ton("holz", 0.8, 0.3)
	end,
	don = function() ton("bass", 1, 0.75) end,
	ka = function(w) ton("snap", 1.05, if w.leise then 0.2 else 0.55) end,
	takt = function() ton("bass", 1.3, 0.16) end,
	gong = function() gong(0.55) end,
	tuer = function() ton("wisch", 0.55, 0.45) end,
	rede = function(w) ton("ping", 0.62 * (w.hoehe or 1) * z(0.94, 1.08), 0.045) end,
	schritt = function() end, -- Schritte, Sprung und Schwimmen vertont Roblox selbst
	schrittleise = function() end,
	sprung = function() end,
	landung = function() end,
	platsch = function(w) ton("platsch", 1.1, if w.leise then 0.25 else 0.55) end,
	tropfen = function() note(1760, 0.07) end,
	wasser = function() ton("platsch", 1.35, 0.35) end,
	strom = function() ton("platsch", 1.7, 0.14) end,
	rohr = function() ton("holz", 1.1, 0.35) end,
	fund = function(w)
		local i = math.min(8, w.stufe or 0)
		note(PENTA[i + 1], 0.32)
		note(PENTA[math.min(11, i + 3)], 0.32, 0.08)
		note(PENTA[i + 1] * 2, 0.1, 0.12)
	end,
	glitzer = function(w)
		for i = 0, 4 do
			note(z(1500, 3400), 0.05 * (w.laut or 1), i * 0.045)
		end
	end,
	leise = function() ton("wisch", 0.7, 0.14) end,
	sieg = function()
		leiter({ 293.66, 392, 440, 587.33, 783.99, 880 }, 0.34)
		ton("bass", 1, 0.6, 0.4)
		ton("sieg", 1, 0.3, 0.42)
	end,
	richtig = function() leiter({ 440, 587.33, 880 }, 0.34, 0.08) end,
	falsch = function()
		note(155.56, 0.4)
		note(146.83, 0.4, 0.1)
		ton("bass", 0.8, 0.3, 0.1)
	end,
	fanfare = function()
		leiter({ 293.66, 440, 587.33, 659.26, 880, 1174.66 }, 0.34, 0.055)
		ton("sieg", 1.05, 0.35, 0.3)
		glocke(587.33, 0.2, 0.33)
	end,
	wirbel = function()
		for i = 0, 17 do
			ton("bass", 1.15, 0.1 + i * 0.03, i * 0.075 - i * i * 0.0011)
		end
	end,
	bruell = function(w)
		ton("bumm", 0.32 * (w.hoehe or 1), 0.8)
		ton("wisch", 0.22 * (w.hoehe or 1), 0.7)
		ton("bass", 0.3 * (w.hoehe or 1), 0.7, 0.15)
	end,
	donner = function()
		ton("bumm", 0.55, 0.8)
		ton("bumm", 0.4, 0.5, 0.3)
	end,
	beben = function()
		for i = 0, 5 do
			ton("bass", z(0.3, 0.42), z(0.25, 0.42), i * 0.34)
		end
	end,
	hauch = function() ton("wisch", 0.62, 0.3) end,
	kauf = function()
		note(1318.5, 0.12)
		note(1760, 0.14, 0.07)
		note(587.33, 0.22, 0.05)
		note(880, 0.22, 0.12)
	end,
	koto = function(w) note(w.hz or 440, if w.leise then 0.16 else 0.38) end,
	kette = function()
		for i = 0, 5 do
			ton("snap", z(1.5, 2.2), 0.16, i * 0.06)
		end
	end,
	ring = function(w)
		ton("zieh", 1.2, 0.16)
		note(330 * (1 + 0.12 * (w.stufe or 0)), 0.16, 0.12)
	end,
	stein = function()
		ton("holz", 0.45, 0.6)
		ton("bass", 0.7, 0.35, 0.5)
	end,
	uhrtick = function() ton("klick", 1.4, 0.25) end,
	flucht = function()
		for i = 0, 3 do
			note(1200 + i * 260, 0.08, i * 0.05)
		end
	end,
	glocke = function(w) glocke(w.hz or 440, 0.34) end,
	geisterglocke = function(w) glocke(880 * (w.hoehe or 1), 0.2 * (w.laut or 1)) end,
	grossglocke = function(w) gong(0.85 * (w.laut or 1), 0.75) end,
	geist = function()
		ton("wisch", 0.5, 0.3)
		note(587.33, 0.14, 0.05)
		note(880, 0.12, 0.25)
	end,
	geistaus = function()
		ton("wisch", 0.7, 0.22)
		note(880, 0.1)
		note(440, 0.1, 0.2)
	end,
	schwert = function()
		ton("hieb", 1, 0.55)
		ton("zieh", 1.5, 0.2, 0.02)
	end,
	riss = function() ton("snap", 0.6, 0.4) end,
	hm = function() ton("bass", 1.6, 0.14) end,
	entdeckt = function()
		ton("bass", 1, 0.8)
		note(311.13, 0.3)
		note(329.63, 0.3)
	end,
	flamme = function(w)
		ton("wisch", 0.9, 0.35)
		note(PENTA[math.min(10, w.stufe or 0) + 1], 0.32, 0.04)
	end,
	siegel = function(w)
		local hz = PENTA[math.min(10, (w.stufe or 0) * 2) + 1]
		ton("bass", 1, 0.7)
		glocke(hz, 0.34)
	end,
	laternen = function()
		for i = 0, 8 do
			note(PENTA[i % 8 + 1], 0.09, i * 0.13)
		end
	end,
}

function K.start()
	gruppe = Instance.new("SoundGroup")
	gruppe.Name = "JadefestKlang"
	gruppe.Volume = Einstellungen.Lautstaerke or 0.8
	local hall = Instance.new("ReverbSoundEffect")
	hall.DecayTime, hall.WetLevel, hall.DryLevel = 2.2, -14, 0
	hall.Parent = gruppe
	musikGruppe = Instance.new("SoundGroup")
	musikGruppe.Name = "Musik"
	musikGruppe.Volume = 0
	local tiefe = Instance.new("EqualizerSoundEffect")
	tiefe.HighGain, tiefe.MidGain, tiefe.LowGain = -9, -2, 2
	tiefe.Parent = musikGruppe
	musikGruppe.Parent = gruppe
	gruppe.Parent = SoundService
end
function K.ton(name, werte)
	local eigen = (Einstellungen.Klaenge or {})[name]
	if eigen and eigen ~= "" then
		local l = stimmen["*" .. name]
		if not l then
			l = neu(eigen, gruppe)
			l.Volume = 0.6
			stimmen["*" .. name] = l
		end
		l.TimePosition = 0
		l:Play()
		return
	end
	local fn = TON[name]
	if not fn then error("Klang fehlt: " .. tostring(name)) end
	fn(werte or {})
end

-- ── Musik ── Noten aus Musik.luau: ein Zeichen = ein Sechzehntel, „.“ Pause, „-“ hält den Ton
local stueck, ziel, wechsel, nr, naechste = 0, 0, 0, 0, 0
function K.musik(s) ziel = s end
local function stufeVon(leiterTon, c) return leiterTon[tonumber(c, 16) + 1] end
local function takte(m)
	local takt, i = math.floor(nr / 16), nr % 16 + 1
	local koto = m.koto[takt % #m.koto + 1]
	local floete = m.floete[takt % #m.floete + 1]
	local trommel = m.trommel[takt % #m.trommel + 1]
	local k, f, t = string.sub(koto, i, i), string.sub(floete, i, i), string.sub(trommel, i, i)
	if k ~= "" and k ~= "." then sofort("ping", stufeVon(m.leiter, k) / GRUND, if i % 4 == 1 then 0.26 else 0.19, musikGruppe) end
	if f ~= "" and f ~= "." and f ~= "-" then
		local hz = stufeVon(m.leiter, f)
		sofort("ping", hz / GRUND, 0.16, musikGruppe)
		ton("ping", hz * 2 / GRUND, 0.05, 0.06, musikGruppe)
	end
	if t == "D" then
		sofort("bass", 0.95, 0.4, musikGruppe)
	elseif t == "d" then
		sofort("bass", 1.25, 0.22, musikGruppe)
	elseif t == "k" then
		sofort("snap", 1.1, 0.12, musikGruppe)
	elseif t == "G" then
		sofort("bass", 0.4, 0.4, musikGruppe)
	end
end
local function eigenesStueck(s)
	if eigeneMusik then
		eigeneMusik:Destroy()
		eigeneMusik = nil
	end
	local id = (Einstellungen.Musik or {})[s]
	if not id or id == "" then return false end
	eigeneMusik = neu(id, musikGruppe)
	eigeneMusik.Looped = true
	eigeneMusik.Volume = 0.5
	eigeneMusik:Play()
	return true
end
function K.schritt(dt)
	zeit += dt
	for i = #warte, 1, -1 do
		local q = warte[i]
		if q[1] <= zeit then
			table.remove(warte, i)
			sofort(q[2], q[3], q[4], q[5])
		end
	end
	-- Wechsel: leiser werden, neues Stück beginnen
	local soll = 0
	if stueck ~= ziel then
		wechsel += dt
		if wechsel > (if stueck == 0 then 0 else 0.9) then
			stueck, wechsel, nr, naechste = ziel, 0, 0, zeit + 0.1
			if MUSIK[stueck] then MUSIK[stueck].fremd = eigenesStueck(stueck) elseif eigeneMusik then eigeneMusik:Destroy() eigeneMusik = nil end
		end
	else
		local m = MUSIK[stueck]
		if m then
			soll = m.laut * 1.5 * (Einstellungen.Musiklautstaerke or 0.7)
			if not m.fremd then
				local s = 60 / m.bpm / 4
				if naechste < zeit - 0.3 then naechste = zeit end
				while naechste <= zeit do
					takte(m)
					nr += 1
					naechste += s
				end
			end
		end
	end
	local v = musikGruppe.Volume
	if math.abs(v - soll) > 0.002 then musikGruppe.Volume = v + (soll - v) * math.min(1, dt * 2.6) end
end
function K.ende()
	if gruppe then gruppe:Destroy() end
	table.clear(stimmen)
	table.clear(warte)
end

return K
`,

'Gemeinsam/Kern/Kompass': `-- Kompass unter den Siegeln: Himmelsrichtungen, Stände, Hüter, Tempel und das Ziel der laufenden Reise
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local R = require(script.Parent.Regeln)
local B = require(script.Parent.Teile)
local K = require(script.Parent.Kopf)
local M_Sitzung = require(script.Parent.Sitzung)
local S, frei, beiAenderung = M_Sitzung.S, M_Sitzung.frei, M_Sitzung.beiAenderung

local C = B.C
local GRAD = 57.29578
local WEIT = 78
local X = { rahmen = nil, breite = 0, marken = {}, winkel = 999, ort = { 0, 0, 0 }, ziel = nil, neu = true }
-- Ziel des Wegweisers: { p, hex } oder null
local function ziel(p, hex)
	if hex == nil then hex = "#ffd27a" end
	X.ziel = if p == nil then nil else { p = p, hex = hex }
	X.neu = true
end

local function marke(p, fest, kind, vorn, ziel)
	if ziel == nil then ziel = false end
	kind.AnchorPoint = P.v2(0.5, 0.5)
	kind.ZIndex = if vorn then 4 else 2
	kind.Parent = X.rahmen
	table.insert(X.marken, { p = p, fest = fest, kind = kind, vorn = vorn, an = true, d = 999, nah = 0, ziel = ziel })
end
local function zeichen(p, kanji, hex)
	marke(p, 0, B.marke(kanji, 25, hex), true)
end
local function zeichne()
	X.neu = false
	X.winkel = 999
	P.leere(X.rahmen)
	X.marken = {}
	for i = 0, 23 do
		if i % 6 == 0 then
			marke(nil, i * 15, B.text(({ "N", "O", "S", "W" })[i / 6 + 1], 20, { Size = P.o(26, 26), Font = "dick", TextColor3 = if i == 0 then C.rot else C.goldH }, { B.strich(C.lack0, 2) }), false)
		else
			marke(nil, i * 15, B.rahmen({ Size = P.o(2, if i % 3 == 0 then 12 else 7), BackgroundColor3 = C.gold, BackgroundTransparency = 0.35 }), false)
		end
	end
	for _, g in ipairs(D.GEBER) do
		if not R.geberFertig(S.stand, g) then
			zeichen(P.punkt(g.id), g.kanji, g.farbe)
		end
	end
	for _, g in ipairs(D.HUETER) do
		if not R.geberFertig(S.stand, g) then
			zeichen(P.punkt(g.id), g.kanji, g.farbe)
		end
	end
	if S.stand.tor or R.fertigeGeber(S.stand) >= 5 then
		zeichen(P.punkt(if S.stand.tor then "kreis" else "siegeltor"), "龍", "#38f0a8")
	end
	if X.ziel then
		marke(X.ziel.p, 0, B.raute(15, P.farbe(X.ziel.hex)), true, true)
	end
end
local function schritt()
	if not P.lebt(X.rahmen) or not frei() then
		return
	end
	if X.neu then
		zeichne()
	end
	local k = P.kamera()
	local w = math.atan2(k.z[1] - k.p[1], -(k.z[3] - k.p[3])) * GRAD
	local i = P.ich()
	if math.abs(w - X.winkel) < 0.35 and H.flach(i, X.ort) < 0.6 then
		return
	end
	X.winkel = w
	X.ort = i
	for _, m in ipairs(X.marken) do
		if m.p then
			m.nah = if m.ziel then -1 else H.flach(m.p, i)
		end
		local r = if m.p then math.atan2(m.p[1] - i[1], -(m.p[3] - i[3])) * GRAD else m.fest
		local d = H.rest(r - w + 180, 360) - 180
		local an = math.abs(d) < WEIT
		if an ~= m.an then
			m.an = an
			m.kind.Visible = an
		end
		m.d = if an then d else 999
		if an then
			m.kind.Position = P.ud(0.5 + d / WEIT * 0.5, 0, 0.5, 0)
		end
	end
	-- Liegen Zeichen übereinander, zeigt sich nur das nächste
	for _, m in ipairs(X.marken) do
		if m.vorn and m.an then
			local frei = true
			for _, n in ipairs(X.marken) do
				if n.vorn and n.an and n ~= m and math.abs(n.d - m.d) < 11 and n.nah < m.nah then
					frei = false
				end
			end
			m.kind.Visible = frei
		end
	end
end
-- Hängt in der Anzeige und wird mit ihr neu gebaut
local function bauRahmen(eltern, eig, s)
	local f = P.E("Frame", H.mische({ Name = "Kompass", Size = P.o(340, 34), AnchorPoint = P.v2(0.5, 0), BackgroundColor3 = C.weiss, BackgroundTransparency = 0.12, BorderSizePixel = 0, Parent = eltern }, eig), {
		B.ecke(17),
		B.verlauf(B.V.lack, 90),
		B.strich(C.gold, 1.5, 0.45),
		B.skaliert(s),
		P.E("Frame", {
			Size = P.o(2, 34),
			Position = P.ud(0.5, -1, 0, 0),
			BackgroundColor3 = C.goldH,
			BackgroundTransparency = 0.55,
			BorderSizePixel = 0,
		}),
	})
	X.rahmen = B.rahmen({ Size = P.ud(1, -14, 1, 0), Position = P.o(7, 0), ClipsDescendants = true, ZIndex = 2, Parent = f })
	X.neu = true
end
local function bau()
	K.U.kompass = bauRahmen
	beiAenderung(function() X.neu = true end)
	local t = 0
	P.jedesBild(function(dt)
		t -= dt
		if t <= 0 then
			t = 0.03
			schritt()
		end
	end)
end

return {
	ziel = ziel,
	bau = bau,
}
`,

'Gemeinsam/Kern/Kopf': `-- Anzeige im Spiel: Jademünzen, fünf Siegel, laufende Quest, Hinweise, große Schriftzüge, Schiebetüren
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local R = require(script.Parent.Regeln)
local B = require(script.Parent.Teile)
local M_Sitzung = require(script.Parent.Sitzung)
local S, beiAenderung, frei = M_Sitzung.S, M_Sitzung.beiAenderung, M_Sitzung.frei

local zeichne, frisch, zaehlHoch, sterneUhr, questAnzeige, questWerte
local C = B.C
local V = B.V
local E = P.E
local ARTEN = {
	suche = { zeichen = "探", name = "Suche", farbe = "#4ad0dc" },
	raetsel = { zeichen = "謎", name = "Rätsel", farbe = "#b07cff" },
	pruefung = { zeichen = "試", name = "Prüfung", farbe = "#ff8a3a" },
}
local U = {
	gui = nil,
	oben = nil,
	jade = nil,
	zahl = 0,
	quest = nil,
	siegel = {},
	art = "",
	knoepfe = {},
	hinweise = {},
	ansage = nil,
	sicht = true,
}
local oeffne = { buch = nil, sammlung = nil, karte = nil, heim = nil } -- setzt ablauf.js
-- ── Aufbau ──
local function bau()
	U.gui = P.gui("Anzeige", 5)
	U.oben = P.gui("Hinweise", 40)
	P.beiGroesse(function()
		local a = P.schirm()
		local k = a.art .. math.floor(a.b / 40) .. "x" .. math.floor(a.h / 40)
		if k ~= U.art then
			U.art = k
			zeichne()
		end
	end)
	beiAenderung(frisch)
	local t = 0
	P.jedesBild(function(dt)
		t -= dt
		if t <= 0 then
			t = 0.25
			sterneUhr()
		end
	end)
end
local function knopf(zeichen, name, d, fn, eig)
	local sk = B.skaliert(1)
	local k = E("TextButton", H.mische({ Name = name, Text = "", Size = P.o(d, d), BackgroundColor3 = C.weiss, BorderSizePixel = 0, AutoButtonColor = false }, eig), {
		B.ecke(d * 0.28),
		B.verlauf(V.lack, 90),
		B.strich(C.weiss, 2, 0, V.gold, 60),
		B.text(zeichen, d * 0.62, { Size = P.ud(1, 0, 1, -4), Font = "kanji", TextColor3 = C.goldH }),
		sk,
	})
	E("Frame", {
		Name = "Punkt",
		Size = P.o(14, 14),
		Position = P.ud(1, -2, 0, 2),
		AnchorPoint = P.v2(0.5, 0.5),
		BackgroundColor3 = C.rot,
		BorderSizePixel = 0,
		Visible = false,
		ZIndex = 4,
		Parent = k,
	}, { B.kreis(), B.strich(C.goldH, 2) })
	B.gefuehl(k, sk)
	P.klick(k, fn)
	return k
end
function zeichne()
	P.leere(U.gui)
	local a = P.schirm()
	local hoch = a.art == "hoch"
	local s = if hoch then H.klemme(a.b / 400, 0.8, 1.1) else H.klemme(math.min(a.h / 760, a.b / 1080), 0.62, 1.15)
	local rand = if hoch then 10 else 16
	-- Jademünzen
	local links = B.rahmen({ Name = "Links", Size = P.o(260, 140), Position = P.o(rand, rand + a.oben), Parent = U.gui }, { B.skaliert(s) })
	local pille = E("Frame", { Name = "Jade", Size = P.o(170, 50), BackgroundColor3 = C.weiss, BorderSizePixel = 0, Parent = links }, { B.ecke(25), B.verlauf(V.lack, 90), B.strich(C.weiss, 2.5, 0, V.gold, 20), B.jade(42, { Position = P.o(4, 4) }) })
	U.jade = B.text(H.tausender(U.zahl), 28, {
		Name = "Zahl",
		Size = P.ud(1, -66, 1, 0),
		Position = P.o(54, 0),
		Font = "dick",
		TextColor3 = C.goldH,
		TextXAlignment = "Left",
		Parent = pille,
	})
	U.pille = pille
	local d = if hoch then 50 else if a.touch then math.max(50, math.ceil(44 / s)) else 50
	U.knoepfe.buch = knopf("巻", "Questbuch", d, function()
		if oeffne.buch then
			oeffne.buch()
		end
	end, { Position = if hoch then P.o(a.b / s - rand * 2 / s - d * 2 - 10, 0) else P.o(0, 62), Parent = links })
	U.knoepfe.sammlung = knopf("貨", "Sammlung", d, function()
		if oeffne.sammlung then
			oeffne.sammlung()
		end
	end, { Position = if hoch then P.o(a.b / s - rand * 2 / s - d, 0) else P.o(d + 10, 62), Parent = links })
	U.knoepfe.karte = knopf("図", "Weltkarte", d, function()
		if oeffne.karte then
			oeffne.karte()
		end
	end, { Position = if hoch then P.o(0, 60) else P.o(d * 2 + 20, 62), Parent = links })
	if oeffne.heim then
		U.knoepfe.heim = knopf("帰", "Heimweg", d, function()
			if oeffne.heim then
				oeffne.heim()
			end
		end, { Position = if hoch then P.o(a.b / s - rand * 2 / s - d * 3 - 20, 0) else P.o(d * 3 + 30, 62), Parent = links })
	end
	if not a.touch and not hoch then
		B.text("K", 17, { Size = P.o(50, 18), Position = P.o(120, 114), Font = "dick", TextColor3 = C.goldH, Parent = links }, { B.strich(C.lack0, 2) })
		if oeffne.heim then
			B.text("H", 17, { Size = P.o(50, 18), Position = P.o(180, 114), Font = "dick", TextColor3 = C.goldH, Parent = links }, { B.strich(C.lack0, 2) })
		end
		B.text("J", 17, { Size = P.o(50, 18), Position = P.o(0, 114), Font = "dick", TextColor3 = C.goldH, Parent = links }, { B.strich(C.lack0, 2) })
		B.text("M", 17, { Size = P.o(50, 18), Position = P.o(60, 114), Font = "dick", TextColor3 = C.goldH, Parent = links }, { B.strich(C.lack0, 2) })
	end
	-- Fünf Siegel
	local w = 46
	local b = 5 * w + 4 * 8 + 28
	local mitte = E("Frame", {
		Name = "Siegel",
		Size = P.o(b, 64),
		Position = if hoch then P.ud(0.5, 0, 0, rand + a.oben + 58 * s) else P.ud(0.5, 0, 0, rand),
		AnchorPoint = P.v2(0.5, 0),
		BackgroundColor3 = C.weiss,
		BackgroundTransparency = 0.12,
		BorderSizePixel = 0,
		Parent = U.gui,
	}, { B.ecke(18), B.verlauf(V.lack, 90), B.strich(C.gold, 1.5, 0.45), B.skaliert(if hoch then s * 0.86 else s) })
	U.siegel = {}
	U.siegelBox = mitte
	H.jedes(D.GEBER, function(g, i)
		local f = B.rahmen({ Name = g.id, Size = P.o(w, 60), Position = P.o(14 + i * (w + 8), 5), Parent = mitte })
		H.setzeFeld(U.siegel, g.id, f)
	end)
	if U.kompass then
		U.kompass(U.gui, { Position = P.ud(0.5, 0, 0, if hoch then rand + a.oben + 118 * s else rand + (if a.art == "quer" then 74 else 70) * s) }, if a.art == "quer" then s * 1.28 else s)
	end
	-- Laufende Quest
	U.quest = B.rahmen({
		Name = "Quest",
		Size = P.o(300, 120),
		Position = if hoch then P.ud(0.5, 0, 0, rand + a.oben + 158 * s) else P.ud(1, -rand, 0, rand),
		AnchorPoint = if hoch then P.v2(0.5, 0) else P.v2(1, 0),
		Parent = U.gui,
	}, { B.skaliert(s) })
	-- Ansprechen
	U.ansage = B.rahmen({
		Name = "Ansage",
		Size = P.o(420, 62),
		Position = P.ud(0.5, 0, 1, if hoch then -190 * s else -34 * s),
		AnchorPoint = P.v2(0.5, 1),
		Visible = false,
		Parent = U.gui,
	}, { B.skaliert(if hoch then s else math.max(s, 0.8)) })
	U.ansageText = ""
	U.s = s
	U.hoch = hoch
	frisch()
	questAnzeige()
end
-- Siegel, Zahl und Sichtbarkeit nach jeder Änderung
function frisch()
	if not U.gui then
		return
	end
	U.gui.Visible = U.sicht and frei()
	for _, g in ipairs(D.GEBER) do
		local k = U.siegel[g.id]
		if k then
			P.leere(k)
			local an = S.stand.muenzen[g.muenze] ~= nil
			B.stempel(g.kanji, g.farbe, 42, an, { Position = P.o(2, 0), Parent = k })
			H.jedes(g.quests, function(q, i)
				local da = S.stand.quests[q.id] ~= nil
				B.raute(8, if da then P.farbe(g.farbe) else C.lack3, { Position = P.o(9 + i * 14, 51), Parent = k })
			end)
		end
	end
	if S.stand.jade ~= U.zahl then
		zaehlHoch(S.stand.jade)
	end
end
function zaehlHoch(ziel)
	local von = U.zahl
	local d = math.min(1.4, 0.4 + math.abs(ziel - von) / 160)
	U.zahl = ziel
	local t = 0
	if U.lauf then
		P.trenne(U.lauf)
	end
	U.lauf = P.jedesBild(function(dt)
		t += dt
		local k = H.glatt(t / d)
		if P.lebt(U.jade) then
			U.jade.Text = H.tausender(H.zwischen(von, ziel, k) + 0.001)
		end
		if t >= d then
			P.trenne(U.lauf)
			U.lauf = nil
		end
	end)
	if ziel > von and P.lebt(U.pille) then
		local p = U.pille
		P.tween(p, { Size = P.o(182, 54) }, 0.12)
		P.spaeter(0.14, function()
			if P.lebt(p) then
				P.tween(p, { Size = P.o(170, 50) }, 0.5, "Elastic")
			end
		end)
	end
end
local function zeige(an)
	U.sicht = an
	frisch()
end
-- ── Laufende Quest ── k = { g, q, zahl, ziel, zeit, dauer, leben, abbruch() }
local gezeigt = nil
local function uhrlauf(k) return k.q.sterne ~= nil and k.saat ~= 0 end
function sterneUhr()
	-- Zeit bis zum nächsten verlorenen Stern
	local z = gezeigt
	if not z or not z.sterne then
		return
	end
	local q = z.k.q
	local t = P.jetzt() - z.k.seit
	local n = if t <= q.sterne[1] then 3 else if t <= q.sterne[2] then 2 else 1
	if n ~= z.sternzahl then
		local alt = z.sternzahl
		z.sternzahl = n
		P.leere(z.sterne)
		B.sterne(n, 23, { Parent = z.sterne })
		if alt > n then
			P.ton("hauch")
		end
	end
	z.sternuhr.Text = if n > 1 then "noch " .. H.uhr(q.sterne[3 - n + 1] - t) else "Lass dir Zeit"
end
function questAnzeige()
	if not P.lebt(U.quest) then
		return
	end
	P.leere(U.quest)
	gezeigt = nil
	local k = S.quest
	if not k then
		return
	end
	local g = k.g
	local q = k.q
	local a = ARTEN[q.art]
	local f = P.farbe(g.farbe)
	local p = E("Frame", {
		Name = "Karte",
		Size = P.o(300, 0),
		AutomaticSize = "Y",
		BackgroundColor3 = C.weiss,
		BackgroundTransparency = 0.06,
		BorderSizePixel = 0,
		Parent = U.quest,
	}, { B.ecke(16), B.verlauf(V.lack, 90), B.strich(f, 2, 0.2), B.rand(14, 10, 14, 12), B.liste(6) })
	B.rahmen({ Size = P.ud(1, 0, 0, 34), LayoutOrder = 1, Parent = p }, {
		B.marke(a.zeichen, 32, a.farbe, { Position = P.o(0, 1) }),
		B.text(q.titel, 24, { Size = P.ud(1, -80, 1, 0), Position = P.o(42, 0), Font = "titel", TextColor3 = C.goldH, TextXAlignment = "Left" }),
		if k.abbruch then B.kreuz(function()
			if S.quest == k then
				k.abbruch()
			end
		end, { Size = P.o(34, 34), Position = P.ud(1, -14, 0.5, 0), AnchorPoint = P.v2(0.5, 0.5) }) else false,
	})
	gezeigt = { k = k }
	if k.text then
		gezeigt.text = B.text(k.text, 17, {
			Size = P.ud(1, 0, 0, 20),
			AutomaticSize = "Y",
			TextWrapped = true,
			TextXAlignment = "Left",
			TextColor3 = C.grau,
			LayoutOrder = 2,
			Parent = p,
		})
	end
	if k.ziel ~= nil then
		local z = B.rahmen({ Size = P.ud(1, 0, 0, 26), LayoutOrder = 3, Parent = p })
		gezeigt.zahl = B.text("", 20, { Size = P.ud(1, 0, 1, 0), Font = "dick", TextXAlignment = "Right", Parent = z })
		local b = B.balken(190, 14, P.verlauf({ { 0, H.mischfarbe(g.farbe, "#ffffff", 0.45) }, { 1, g.farbe } }), { Position = P.o(2, 6) })
		b.rahmen.Parent = z
		gezeigt.balken = b
	end
	if k.zeit ~= nil then
		local z = B.rahmen({ Size = P.ud(1, 0, 0, 34), LayoutOrder = 4, Parent = p })
		gezeigt.uhr = B.text("", 30, { Size = P.o(90, 34), Font = "dick", TextXAlignment = "Left", TextColor3 = C.goldH, Parent = z })
		local b = B.balken(170, 12, V.goldRuhig, { Position = P.o(98, 11) })
		b.rahmen.Parent = z
		gezeigt.zeit = b
	end
	if k.leben ~= nil then
		local z = B.rahmen({ Size = P.ud(1, 0, 0, 24), LayoutOrder = 5, Parent = p }, { B.liste(8, { quer = true, y = "Center" }) })
		gezeigt.leben = z
		gezeigt.lebenZahl = -1
	end
	if uhrlauf(k) then
		local z = B.rahmen({ Size = P.ud(1, 0, 0, 28), LayoutOrder = 6, Parent = p })
		gezeigt.sterne = B.rahmen({ Size = P.o(80, 28), Parent = z })
		gezeigt.sternzahl = 0
		gezeigt.sternuhr = B.text("", 18, { Size = P.ud(1, -84, 1, 0), Position = P.o(82, 0), TextXAlignment = "Left", TextColor3 = C.goldH, Parent = z })
		sterneUhr()
	end
	questWerte(true)
end
function questWerte(sofort)
	if sofort == nil then sofort = false end
	local z = gezeigt
	if not z or z.k ~= S.quest then
		return
	end
	local k = z.k
	local d = if sofort then 0 else 0.3
	if z.zahl then
		z.zahl.Text = k.zahl .. " / " .. k.ziel
		z.balken.setze(k.zahl / k.ziel, d)
	end
	if z.uhr then
		z.uhr.Text = H.uhr(k.zeit)
		z.uhr.TextColor3 = if k.zeit < 8 then C.rot else C.goldH
		z.zeit.setze(k.zeit / k.dauer, 0.1)
	end
	if z.leben and z.lebenZahl ~= k.leben then
		z.lebenZahl = k.leben
		P.leere(z.leben)
		for i = 0, k.lebenMax - 1 do
			B.rahmen({ Size = P.o(22, 22), LayoutOrder = i, Parent = z.leben }, { B.raute(15, if i < k.leben then C.weiss else C.lack3, { Position = P.o(11, 11) }, if i < k.leben then V.rot else nil) })
		end
	end
	if z.text and k.text then
		z.text.Text = k.text
	end
end
-- ── Ansprechen ── zeigt „E  Mit Akari sprechen“; auf dem Handy ein großer Knopf
local function ansage(text, fn)
	local a = U.ansage
	if not P.lebt(a) then
		return
	end
	if text == nil then
		if U.ansageText ~= "" then
			U.ansageText = ""
			a.Visible = false
		end
		return
	end
	if U.ansageText == text then
		return
	end
	U.ansageText = text
	P.leere(a)
	a.Visible = true
	local t = P.schirm().touch
	local sk = B.skaliert(0.7)
	local k = E("TextButton", {
		Name = "Knopf",
		Text = "",
		AutomaticSize = "X",
		Size = P.o(0, 58),
		Position = P.ud(0.5, 0, 0.5, 0),
		AnchorPoint = P.v2(0.5, 0.5),
		BackgroundColor3 = C.weiss,
		BorderSizePixel = 0,
		AutoButtonColor = false,
		Parent = a,
	}, {
		B.ecke(29),
		B.verlauf(if t then V.jadeTief else V.lack, 90),
		B.strich(C.weiss, 2.5, 0, V.gold, 20),
		B.rand(9, 0, 26, 0),
		B.liste(12, { quer = true, y = "Center" }),
		sk,
	})
	B.marke(if t then "話" else "E", 42, B.HEX.jade, { LayoutOrder = 1, Parent = k }, if t then "kanji" else "dick")
	B.text(text, 23, { AutomaticSize = "X", Size = P.o(0, 58), LayoutOrder = 2, Font = "dick", Parent = k })
	P.tween(sk, { Scale = 1 }, 0.28, "Back")
	B.gefuehl(k, sk)
	P.klick(k, fn)
end
-- ── Hinweise ──
local function hinweis(text, hex)
	local a = P.schirm()
	local s = if U.s ~= nil then U.s else 1
	local n = #U.hinweise
	local sk = B.skaliert(0.8)
	local y = (if a.art == "hoch" then if S.quest then 366 else 206 else if a.art == "quer" then 158 else 134) * s + (if a.art == "hoch" then a.oben else 0)
	local l = B.rahmen({ Size = P.ud(1, 0, 0, 50), Position = P.o(0, y + n * 50 * s), Parent = U.oben })
	local p = E("CanvasGroup", {
		AutomaticSize = "X",
		Size = P.o(0, 44),
		Position = P.ud(0.5, 0, 0, 3),
		AnchorPoint = P.v2(0.5, 0),
		BackgroundColor3 = C.weiss,
		BorderSizePixel = 0,
		GroupTransparency = 1,
		Parent = l,
	}, { B.ecke(22), B.verlauf(V.lack, 90), B.rand(20, 0, 20, 0), B.liste(10, { quer = true, y = "Center" }), sk })
	B.rahmen({ Size = P.o(14, 14), LayoutOrder = 1, Parent = p }, { B.raute(11, if hex then P.farbe(hex) else C.gold, { Position = P.o(7, 7) }) })
	B.text(text, if a.art == "hoch" then 17 else if a.art == "quer" then 26 else 21, { AutomaticSize = "X", Size = P.o(0, 44), LayoutOrder = 2, Parent = p })
	table.insert(U.hinweise, l)
	P.tween(p, { GroupTransparency = 0 }, 0.2)
	P.tween(sk, { Scale = s }, 0.35, "Back")
	P.spaeter(2.6 + #text * 0.02, function()
		P.tween(p, { GroupTransparency = 1 }, 0.35)
		P.spaeter(0.36, function()
			P.weg(l)
			U.hinweise = H.nur(U.hinweise, function(x) return x ~= l end)
			H.jedes(U.hinweise, function(x, i) P.tween(x, { Position = P.o(0, y + i * 50 * s) }, 0.25) end)
		end)
	end)
end
-- Vor großen Momenten räumen Hinweise den Platz
local function hinweiseWeg()
	for _, l in ipairs(U.hinweise) do
		P.weg(l)
	end
	U.hinweise = {}
end
-- ── Großer Schriftzug mit Pinselstrich ──
local function banner(titel, unter, kanji, hex, dauer)
	if unter == nil then unter = "" end
	if kanji == nil then kanji = "" end
	if hex == nil then hex = "#d8352a" end
	if dauer == nil then dauer = 1.9 end
	local a = P.schirm()
	local hoch = a.art == "hoch"
	local s = if hoch then a.b / 460 else H.klemme(math.min(a.h / 640, a.b / 900), 0.55, 1.3)
	local l = B.rahmen({ Size = P.o(1000, 260), Position = P.ud(0.5, 0, 0.42, 0), AnchorPoint = P.v2(0.5, 0.5), Parent = U.oben }, { B.skaliert(s) })
	local b = if hoch then 440 else 900
	local w = B.rahmen({ Size = P.o(0, 170), Position = P.ud(0.5, -b / 2, 0.5, -85), ClipsDescendants = true, Parent = l }, { B.pinsel(b, 170, C.lack0, {}, 19) })
	local t = B.goldtext(titel, if hoch then 54 else 84, {
		Size = P.o(b, 110),
		Position = P.ud(0.5, 0, 0.5, if unter == "" then 0 else -18),
		AnchorPoint = P.v2(0.5, 0.5),
		TextTransparency = 1,
		ZIndex = 3,
		Parent = l,
	})
	local u = B.text(unter, if hoch then 20 else 27, {
		Size = P.o(b, 40),
		Position = P.ud(0.5, 0, 0.5, 46),
		AnchorPoint = P.v2(0.5, 0.5),
		TextTransparency = 1,
		ZIndex = 3,
		Parent = l,
	})
	local k = nil
	P.tween(w, { Size = P.o(b, 170) }, 0.34, "Quart")
	P.ton("pinsel")
	task.wait(0.14)
	P.tween(t, { TextTransparency = 0 }, 0.25)
	P.tween(u, { TextTransparency = 0 }, 0.5)
	if kanji ~= "" then
		local sk = B.skaliert(2.4)
		k = B.rahmen({
			Size = P.o(92, 92),
			Position = P.ud(0.5, if hoch then 156 else 372, 0.5, if hoch then 106 else 40),
			AnchorPoint = P.v2(0.5, 0.5),
			Rotation = -9,
			ZIndex = 6,
			Parent = l,
		}, {
			E("Frame", { Size = P.ud(1, 0, 1, 0), BackgroundColor3 = P.farbe(hex), BorderSizePixel = 0 }, { B.ecke(14), B.strich(C.goldH, 3, 0.2) }),
			B.text(kanji, 74, { Size = P.ud(1, 0, 1, 0), Font = "kanji", TextColor3 = C.papier, ZIndex = 2 }),
			sk,
		})
		task.wait(0.16)
		P.tween(sk, { Scale = 1 }, 0.16, "Quad", "In")
		task.wait(0.15)
		P.ton("stempel")
		P.wackel(0.18, 0.2)
	end
	task.wait(dauer)
	P.tween(t, { TextTransparency = 1 }, 0.2)
	P.tween(u, { TextTransparency = 1 }, 0.2)
	if k then
		P.weg(k)
	end
	P.tween(w, { Size = P.o(0, 170), Position = P.ud(0.5, b / 2, 0.5, -85) }, 0.3, "Quart", "In")
	task.wait(0.32)
	P.weg(l)
end
-- Drei, zwei, eins
local function zaehle(farbe)
	if farbe == nil then farbe = "#ffd27a" end
	for _, e_ in ipairs({ { "参", "3" }, { "弐", "2" }, { "壱", "1" }, { "始", "Los!" } }) do
		local z, t = e_[1], e_[2]
		local sk = B.skaliert(1.9)
		local k = B.rahmen({ Size = P.o(260, 260), Position = P.ud(0.5, 0, 0.44, 0), AnchorPoint = P.v2(0.5, 0.5), Parent = U.oben }, {
			B.schein(250, P.farbe(farbe), 0.05, { Position = P.ud(0.5, 0, 0.5, 0) }),
			B.text(z, 190, { Size = P.ud(1, 0, 1, -30), Font = "kanji", TextColor3 = C.papier, ZIndex = 2 }, { B.strich(C.lack0, 5) }),
			B.text(t, 40, { Size = P.ud(1, 0, 0, 44), Position = P.ud(0, 0, 1, -48), Font = "dick", TextColor3 = P.farbe(farbe), ZIndex = 3 }, { B.strich(C.lack0, 3) }),
			sk,
		})
		P.tween(sk, { Scale = 0.92 }, 0.3, "Quart")
		P.ton(if t == "Los!" then "gong" else "don")
		task.wait(if t == "Los!" then 0.5 else 0.62)
		P.weg(k)
	end
end
-- Farbblitz über den ganzen Schirm
local function blitz(hex, staerke, dauer)
	if hex == nil then hex = "#ffffff" end
	if staerke == nil then staerke = 0.8 end
	if dauer == nil then dauer = 0.5 end
	local k = E("Frame", {
		Size = P.ud(1, 0, 1, 0),
		BackgroundColor3 = P.farbe(hex),
		BackgroundTransparency = 1 - (if P.ruhig() then staerke * 0.3 else staerke),
		BorderSizePixel = 0,
		ZIndex = 0,
		Parent = U.oben,
	})
	P.tween(k, { BackgroundTransparency = 1 }, dauer)
	P.spaeter(dauer, function() P.weg(k) end)
end
-- ── Schiebetüren aus Papier (Wechsel zwischen Orten) ──
local tuer = nil
local function fluegel(seite, a)
	local b = a.b / 2 + 2
	local k = {}
	local sp = math.max(3, math.floor(b / 110))
	local ze = math.max(4, math.floor(a.h / 130))
	for i = 1, sp - 1 do
		table.insert(k, E("Frame", {
			Size = P.ud(0, 5, 1, 0),
			Position = P.ud(i / sp, -2, 0, 0),
			BackgroundColor3 = C.lack1,
			BorderSizePixel = 0,
			ZIndex = 2,
		}))
	end
	for i = 1, ze - 1 do
		table.insert(k, E("Frame", {
			Size = P.ud(1, 0, 0, 5),
			Position = P.ud(0, 0, i / ze, -2),
			BackgroundColor3 = C.lack1,
			BorderSizePixel = 0,
			ZIndex = 2,
		}))
	end
	return E("Frame", {
		Size = P.ud(0.5, 2, 1, 0),
		Position = P.ud(if seite < 0 then -0.5 else 1, 0, 0, 0),
		BackgroundColor3 = C.weiss,
		BorderSizePixel = 0,
		ClipsDescendants = true,
	}, H.kette({ B.verlauf(P.verlauf({ { 0, "#fff6e2" }, { 0.5, "#ffe2b0" }, { 1, "#e7a86a" } }), 90) }, k, { E("Frame", {
		Size = P.ud(0, 16, 1, 0),
		Position = if seite < 0 then P.ud(1, -16, 0, 0) else P.ud(0, 0, 0, 0),
		BackgroundColor3 = C.weiss,
		BorderSizePixel = 0,
		ZIndex = 3,
	}, { B.verlauf(V.lackRot, 0) }) }))
end
local function tueren(zu, kanji)
	if kanji == nil then kanji = "翡翠祭" end
	local d = 0.62
	if zu then
		if tuer then
			return
		end
		local a = P.schirm()
		local g = P.gui("Tueren", 60)
		P.fange(g)
		local l = fluegel(-1, a)
		local r = fluegel(1, a)
		l.Parent = g
		r.Parent = g
		local gr = math.min(a.b * 0.28, a.h * 0.34)
		local w = E("CanvasGroup", {
			Size = P.o(gr * 3.4, gr * 1.6),
			Position = P.ud(0.5, 0, 0.5, 0),
			AnchorPoint = P.v2(0.5, 0.5),
			BackgroundTransparency = 1,
			BorderSizePixel = 0,
			GroupTransparency = 1,
			ZIndex = 6,
			Parent = g,
		}, {
			B.schein(gr * 1.6, C.rot, 0.1, { Position = P.ud(0.5, 0, 0.5, 0) }),
			B.text(kanji, gr * 0.9, { Size = P.ud(1, 0, 1, 0), Font = "kanji", TextColor3 = C.rotD, ZIndex = 3 }),
		})
		tuer = { g = g, l = l, r = r, w = w, gr = gr, tafel = nil, text = nil }
		P.ton("tuer")
		P.tween(l, { Position = P.ud(0, 0, 0, 0) }, d, "Quart", "In")
		P.tween(r, { Position = P.ud(0.5, 0, 0, 0) }, d, "Quart", "In")
		task.wait(d)
		P.ton("klack")
		P.tween(w, { GroupTransparency = 0 }, 0.25)
		task.wait(0.35)
	else
		local t = tuer
		if not t then
			return
		end
		tuer = nil
		if t.text then
			P.weg(t.tafel)
		end
		P.tween(t.w, { GroupTransparency = 1 }, 0.2)
		task.wait(0.15)
		P.ton("tuer")
		P.tween(t.l, { Position = P.ud(-0.5, -10, 0, 0) }, d, "Quart", "InOut")
		P.tween(t.r, { Position = P.ud(1, 10, 0, 0) }, d, "Quart", "InOut")
		task.wait(d)
		P.weg(t.g)
	end
end
-- Zeile unter dem Zeichen, solange die Türen zu sind (Laden der Festwelt, Meldungen)
local function tuerText(text)
	local t = tuer
	if not t then
		return
	end
	if not t.text then
		local hoch = P.schirm().art == "hoch"
		t.tafel = E("Frame", {
			AutomaticSize = "X",
			Size = P.o(0, 46),
			Position = P.ud(0.5, 0, 0.5, t.gr * 0.72),
			AnchorPoint = P.v2(0.5, 0),
			BackgroundColor3 = C.weiss,
			BorderSizePixel = 0,
			ZIndex = 7,
			Parent = t.g,
		}, {
			B.ecke(23),
			B.verlauf(V.lack, 90),
			B.strich(C.weiss, 2, 0, V.gold, 20),
			B.rand(22, 0, 22, 0),
			B.liste(0, { quer = true, y = "Center" }),
		})
		t.text = B.text("", if hoch then 17 else 21, { AutomaticSize = "X", Size = P.o(0, 46), Font = "dick", TextColor3 = C.papier, Parent = t.tafel })
	end
	t.text.Text = text
end

return {
	ARTEN = ARTEN,
	U = U,
	oeffne = oeffne,
	bau = bau,
	frisch = frisch,
	zeige = zeige,
	questAnzeige = questAnzeige,
	questWerte = questWerte,
	ansage = ansage,
	hinweis = hinweis,
	hinweiseWeg = hinweiseWeg,
	banner = banner,
	zaehle = zaehle,
	blitz = blitz,
	tueren = tueren,
	tuerText = tuerText,
	R = R,
}
`,

'Gemeinsam/Kern/Laufen': `-- Tempo der Figur: Grundtempo der Quests und Sprinten (Umschalt halten, auf dem Handy ein Knopf zum Umschalten)
local P = require(script.Parent.Plattform)
local B = require(script.Parent.Teile)
local M_Sitzung = require(script.Parent.Sitzung)
local S, frei, beiAenderung = M_Sitzung.S, M_Sitzung.frei, M_Sitzung.beiAenderung
local H = require(script.Parent.Hilfen)

local zeige, knopfFarbe
local L = { grund = 18, will = false, verbot = 0, an = false, gui = nil, sk = nil, knopf = nil, art = "" }
local SPRINT = 30
local function darf() return L.grund == 18 and L.verbot == 0 end
local function setze()
	local an = L.will and darf()
	if an ~= L.an then
		L.an = an
		P.tempoblick(an)
		knopfFarbe()
	end
	P.gehen(if an then SPRINT else L.grund)
end
local function tempo(n)
	L.grund = n
	setze()
	zeige()
end
local function verbiete(an)
	L.verbot = math.max(0, L.verbot + (if an then 1 else -1))
	setze()
	zeige()
end
local function sprintet() return L.an end

function zeige()
	if L.gui then
		L.gui.Visible = P.schirm().touch and frei() and darf()
	end
end
function knopfFarbe()
	if P.lebt(L.knopf) then
		local v = P.kind(L.knopf, "Farbe")
		v.BackgroundTransparency = if L.an then 0 else 1
	end
end
local function zeichne()
	P.leere(L.gui)
	local a = P.schirm()
	local sk = B.skaliert(1)
	local d = 66
	local k = P.E("TextButton", {
		Name = "Sprinten",
		Text = "",
		Size = P.o(d, d),
		Position = P.ud(1, if a.art == "gross" then -194 else -114, 1, -30),
		AnchorPoint = P.v2(1, 1),
		BackgroundColor3 = B.C.weiss,
		BorderSizePixel = 0,
		AutoButtonColor = false,
		Parent = L.gui,
	}, {
		B.kreis(),
		B.verlauf(B.V.lack, 90),
		B.strich(B.C.weiss, 2.5, 0, B.V.gold),
		P.E("Frame", {
			Name = "Farbe",
			Size = P.ud(1, 0, 1, 0),
			BackgroundColor3 = B.C.weiss,
			BackgroundTransparency = 1,
			BorderSizePixel = 0,
		}, { B.kreis(), B.verlauf(B.V.jade, 90) }),
		B.text("走", 38, { Size = P.ud(1, 0, 1, -4), Font = "kanji", TextColor3 = B.C.goldH, ZIndex = 3 }),
		sk,
	})
	B.gefuehl(k, sk)
	P.klick(k, function()
		L.will = not L.will
		P.ton("klick")
		setze()
	end)
	L.knopf = k
	knopfFarbe()
	zeige()
end
local function bau()
	L.gui = P.gui("Laufen", 6)
	P.beiGroesse(function()
		local a = P.schirm()
		local k = a.art .. (if a.touch then "t" else "m")
		if k ~= L.art then
			L.art = k
			zeichne()
		end
	end)
	beiAenderung(zeige)
	P.aufTaste(function(n, an)
		if n == "Umschalt" then
			L.will = an
			setze()
		end
	end)
	-- Staub unter den Füßen
	local t = 0
	P.jedesBild(function(dt)
		t -= dt
		if L.an and t <= 0 then
			t = 0.16
			if P.tempo() > 22 and P.amBoden() and S.zu == 0 then
				local i = P.ich()
				P.puff({ i[1], i[2] + 0.3, i[3] }, "staub", 2)
			end
		end
	end)
end

return {
	SPRINT = SPRINT,
	tempo = tempo,
	verbiete = verbiete,
	sprintet = sprintet,
	bau = bau,
}
`,

'Gemeinsam/Kern/Modell': `-- Bewegliche Dinge aus den Vorlagen (ReplicatedStorage › Jadefest › Vorlagen): Fundstücke, Gegner, Münzen, der Drache.
-- Jedes Teil gehört über das Attribut „G“ zu einer Gruppe. Gruppen drehen, schweben und schwingen nach Bewegung.luau.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Paket = ReplicatedStorage:WaitForChild("Jadefest")
local Bewegung = require(script.Parent.Bewegung)
local bewege = Bewegung.bewege

local M = { dinge = {} }
local Vorlagen = Paket:WaitForChild("Vorlagen")
local Daten = require(Paket:WaitForChild("VorlagenDaten"))
local plaene, ordner = {}, nil
local WEG = 0.002 -- kleiner gilt als unsichtbar

-- Ordner in der Welt, in dem alle Dinge dieser Sitzung liegen
function M.start(o) ordner = o end

-- Gruppen einer Vorlage aufbereiten (Ruhelage, Lage zum Elternteil, Name → Nummer)
function M.plan(gruppen)
	local n = #gruppen
	local p = { n = n, art = {}, w = {}, eltern = {}, rel = {}, inv = {}, namen = {}, lebt = false }
	local ruhe = {}
	for i, g in ipairs(gruppen) do
		local c = CFrame.new(table.unpack(g.cf))
		ruhe[i] = c
		p.inv[i] = c:Inverse()
		p.art[i], p.w[i], p.eltern[i] = g.art, g.w or {}, g.eltern or 0
		p.rel[i] = if p.eltern[i] > 0 then p.inv[p.eltern[i]] * c else c
		if g.name and not p.namen[g.name] then p.namen[g.name] = i end
		if g.art ~= "frei" then p.lebt = true end
	end
	return p
end

-- Bilder, die nicht aus den Vorlagen kommen, liefert der Client: fremd(name) → Modell um den Nullpunkt oder nil.
-- Damit erscheinen Münzen aus dem übrigen Spiel und echte Gegenstände im Laden.
M.fremd = nil

local function grund(name)
	local m = M.fremd and M.fremd(name)
	if m then return m, {} end
	local d, v = Daten[name], Vorlagen:FindFirstChild(name)
	if d and v then return v:Clone(), d.gruppen end
	return nil
end
local SEELE = ":drachenseele"
-- Liefert Modell und Plan. „muenze:licht:drachenseele“ ist die Münze mit dem Jadedrachen darum in einem Modell.
local function baue(name)
	local m, gruppen = grund(name)
	if not m and string.sub(name, -#SEELE) == SEELE then
		m, gruppen = grund(string.sub(name, 1, -#SEELE - 1))
		local drache, seine = grund("drachenseele")
		if m and drache then
			local n = #gruppen
			gruppen = table.clone(gruppen)
			for _, g in ipairs(seine) do
				local k = table.clone(g)
				if k.eltern and k.eltern > 0 then k.eltern += n end
				table.insert(gruppen, k)
			end
			for _, x in ipairs(drache:GetDescendants()) do
				local g = x:GetAttribute("G")
				if g then x:SetAttribute("G", g + n) end
			end
			drache.Parent = m
		end
	end
	if not m then error("Vorlage fehlt: " .. tostring(name)) end
	local p = plaene[name]
	if not p then
		p = M.plan(gruppen)
		plaene[name] = p
	end
	return m, p
end

local function lies(d, wurzel, plan)
	for _, x in ipairs(wurzel:GetDescendants()) do
		if x:IsA("BasePart") then
			local g = x:GetAttribute("G") or 0
			local l = d.liste[g]
			if not l then
				l = { teil = {}, lage = {}, mass = {} }
				d.liste[g] = l
			end
			table.insert(l.teil, x)
			table.insert(l.lage, if g > 0 then plan.inv[g] * x.CFrame else x.CFrame)
			table.insert(l.mass, x.Size)
		elseif x:IsA("PointLight") then
			table.insert(d.lichter, { l = x, weite = x.Range, kraft = x.Brightness, g = x.Parent:GetAttribute("G") or 0, bunt = x:GetAttribute("Fest") ~= true })
		elseif x:IsA("ParticleEmitter") then
			table.insert(d.funken, { e = x, mass = x.Size, tempo = x.Speed, g = x.Parent:GetAttribute("G") or 0 })
		end
	end
end
-- Baut ein Ding aus einer Vorlage; eltern = wohin (nil: Ordner der Sitzung)
function M.neu(name, p, r, skala, eltern)
	local d = { name = name, p = p, r = r, s = skala or 1, an = true, liste = {}, lichter = {}, funken = {}, eigene = {}, aus = {}, phase = math.random() * 10, neu = true, mass = 1, lk = 1 }
	d.modell, d.plan = baue(name)
	d.welt = {}
	d.relS = d.plan.rel
	lies(d, d.modell, d.plan)
	d.basis = if eltern then CFrame.identity else M.ursprung -- Bilder in der Oberfläche liegen um den Nullpunkt
	d.eltern = eltern or ordner
	M.lage(d, p, r[1], r[2], r[3])
	M.schritt(d, 0, true)
	M.sicht(d)
	if not eltern then M.dinge[d] = true end
	return d
end
M.ursprung = CFrame.identity
function M.lage(d, p, rx, ry, rz)
	d.p = p
	d.wurzel = d.basis * Bewegung.cf(p[1], p[2], p[3], rx or 0, ry or 0, rz or 0)
	d.neu = true
end
function M.setzeCF(d, p, c)
	d.p = p
	d.wurzel = d.basis * c
	d.neu = true
end
-- wie setzeCF, aber mit einer Lage in Weltkoordinaten (Gegenstand in der Hand)
function M.setzeWelt(d, c)
	d.wurzel = c
	d.neu = true
end

-- ── Größe ──
local function folge(s, k)
	local l = {}
	for i, q in ipairs(s.Keypoints) do
		l[i] = NumberSequenceKeypoint.new(q.Time, q.Value * k, q.Envelope * k)
	end
	return NumberSequence.new(l)
end
function M.skala(d, s)
	s = math.max(0.0001, s)
	if s == d.s then return end
	d.s = s
	d.neu = true
	M.sicht(d)
end
local function groesse(d)
	local s = d.s
	if math.abs(s - d.mass) < 0.002 * s then return end
	d.mass = s
	for _, l in pairs(d.liste) do
		for i, t in ipairs(l.teil) do
			t.Size = l.mass[i] * s
		end
	end
	for _, q in ipairs(d.lichter) do
		q.l.Range = math.min(60, q.weite * math.clamp(s, 0.4, 3))
	end
	for _, q in ipairs(d.funken) do
		if math.abs((q.s or 1) - s) > 0.08 then
			q.s = s
			q.e.Size = folge(q.mass, s)
			q.e.Speed = NumberRange.new(q.tempo.Min * s, q.tempo.Max * s)
		end
	end
	local rel = d.plan.rel
	if s == 1 then
		d.relS = rel
	else
		local r = table.create(d.plan.n)
		for i = 1, d.plan.n do
			r[i] = rel[i].Rotation + rel[i].Position * s
		end
		d.relS = r
	end
end

-- ── Sichtbarkeit ──
function M.sicht(d)
	local an = d.an and d.s > WEG
	if d.da ~= an then
		d.da = an
		d.modell.Parent = if an then d.eltern else nil
		d.neu = true
	end
end
local function drin(plan, g, i)
	while g > 0 do
		if g == i then return true end
		g = plan.eltern[g]
	end
	return false
end
-- Teile, Funken und Lichter einer benannten Gruppe zeigen oder verstecken
function M.teile(d, name, an)
	local i = d.plan.namen[name]
	if not i then return end
	for g, l in pairs(d.liste) do
		if drin(d.plan, g, i) then
			for _, t in ipairs(l.teil) do
				t.LocalTransparencyModifier = if an then 0 else 1
			end
		end
	end
	for _, q in ipairs(d.funken) do
		if drin(d.plan, q.g, i) then q.e.Enabled = an end
	end
	for _, q in ipairs(d.lichter) do
		if drin(d.plan, q.g, i) then q.l.Enabled = an end
	end
end
function M.gruppe(d, name, lage)
	local i = d.plan.namen[name]
	if not i then return end
	d.eigene[i] = if lage then Bewegung.cf(table.unpack(lage, 1, 6)) else nil
	d.neu = true
end

-- ── Farbe, Funken, Licht ──
function M.farbe(d, hex)
	local c = Color3.fromHex(hex)
	local hell = Color3.new(math.min(1, c.R + 0.5), math.min(1, c.G + 0.5), math.min(1, c.B + 0.5))
	for _, l in pairs(d.liste) do
		for _, t in ipairs(l.teil) do
			if t.Name == "Farbe" then t.Color = c end
		end
	end
	for _, q in ipairs(d.funken) do
		if q.e.Name == "Farbe" then q.e.Color = ColorSequence.new(hell, c) end
	end
	for _, q in ipairs(d.lichter) do
		if q.bunt then q.l.Color = c end
	end
end
function M.funkenAn(d, an)
	for _, q in ipairs(d.funken) do
		q.e.Enabled = an
	end
end
function M.licht(d, k)
	d.lk = k
	for _, q in ipairs(d.lichter) do
		q.l.Brightness = q.kraft * k
	end
end

-- ── Bewegen ── legt die neuen Lagen in die Sammelliste, bewegt wird alles auf einmal
local sammelT, sammelC, sammelN = {}, {}, 0
function M.sammle(t, c)
	sammelN += 1
	sammelT[sammelN], sammelC[sammelN] = t, c
end
function M.bewegeAlle()
	if sammelN == 0 then return end
	workspace:BulkMoveTo(sammelT, sammelC, Enum.BulkMoveMode.FireCFrameChanged)
	table.clear(sammelT)
	table.clear(sammelC)
	sammelN = 0
end
function M.schritt(d, t, direkt)
	local plan = d.plan
	if not d.neu and not plan.lebt then return end
	groesse(d)
	local neu, s, welt, eigene = d.neu, d.s, d.welt, d.eigene
	d.neu = false
	t += d.phase
	for i = 1, plan.n do
		local b = eigene[i] or bewege(plan.art[i], plan.w[i], t)
		if s ~= 1 then b = b.Rotation + b.Position * s end
		local e = plan.eltern[i]
		welt[i] = (if e > 0 then welt[e] else d.wurzel) * d.relS[i] * b
	end
	for g, l in pairs(d.liste) do
		if g > 0 or neu then
			local w = if g > 0 then welt[g] else d.wurzel
			local lage = l.lage
			for i, x in ipairs(l.teil) do
				local c = lage[i]
				if s ~= 1 then c = c.Rotation + c.Position * s end
				if direkt then
					x.CFrame = w * c
				else
					M.sammle(x, w * c)
				end
			end
		end
	end
end
-- Alle sichtbaren Dinge der Sitzung einen Schritt weiter
function M.alle(t)
	for d in pairs(M.dinge) do
		if d.da then M.schritt(d, t) end
	end
end
function M.weg(d)
	if not d or d.weg then return end
	d.weg = true
	M.dinge[d] = nil
	d.modell:Destroy()
end
function M.ende()
	for d in pairs(table.clone(M.dinge)) do
		M.weg(d)
	end
end

return M
`,

'Gemeinsam/Kern/Oberflaeche': `-- Oberfläche: baut aus der gemeinsamen Beschreibung echte Roblox-Instanzen (Frame, TextLabel, UIStroke …).
-- Dazu Knöpfe, Ziehen, Bilder von Modellen und die Schilder über der Welt.
local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local GuiService = game:GetService("GuiService")
local T = require(script.Parent.Takt)
local Modell = require(script.Parent.Modell)
local Bewegung = require(script.Parent.Bewegung)

local O = {}
local spieler = Players.LocalPlayer
local WEISS = Color3.new(1, 1, 1)

-- ── Werte ──
function O.ud(xs, xo, ys, yo) return UDim2.new(xs, xo, ys, yo) end
function O.o(x, y) return UDim2.fromOffset(x, y) end
function O.v2(x, y) return Vector2.new(x, y) end
function O.udim(s, o) return UDim.new(s, o) end
function O.farbe(hex) return Color3.fromHex(hex) end
function O.verlauf(l)
	local k = {}
	for i, q in ipairs(l) do
		k[i] = ColorSequenceKeypoint.new(q[1], Color3.fromHex(q[2]))
	end
	return ColorSequence.new(k)
end
function O.zfolge(l)
	local k = {}
	for i, q in ipairs(l) do
		k[i] = NumberSequenceKeypoint.new(q[1], q[2])
	end
	return NumberSequence.new(k)
end

-- ── Schriften ── fehlende Zeichen (Kanji) ergänzt Roblox selbst
local NUNITO, FONDAMENTO = "rbxasset://fonts/families/Nunito.json", "rbxasset://fonts/families/Fondamento.json"
local SCHRIFT = {
	titel = Font.new(FONDAMENTO),
	text = Font.new(NUNITO, Enum.FontWeight.Bold),
	dick = Font.new(NUNITO, Enum.FontWeight.Heavy),
	kanji = Font.new("rbxasset://fonts/families/SourceSansPro.json", Enum.FontWeight.Bold),
}

-- ── Bauen ──
local GUI = { BackgroundColor3 = WEISS, BorderSizePixel = 0, Size = UDim2.fromOffset(100, 100) }
local TEXT = { Text = "", TextColor3 = WEISS, TextSize = 20, FontFace = SCHRIFT.text }
local STD = {
	TextButton = { AutoButtonColor = false },
	ScrollingFrame = { ScrollBarThickness = 6, ScrollBarImageColor3 = Color3.fromHex("#e8b64a"), CanvasSize = UDim2.new(), ScrollingDirection = Enum.ScrollingDirection.Y, ElasticBehavior = Enum.ElasticBehavior.WhenScrollable },
	UICorner = { CornerRadius = UDim.new(0, 8) },
	UIStroke = { Color = Color3.new(0, 0, 0), Thickness = 1 },
	UIListLayout = { SortOrder = Enum.SortOrder.LayoutOrder },
	UIGridLayout = { CellSize = UDim2.fromOffset(100, 100), CellPadding = UDim2.fromOffset(5, 5), SortOrder = Enum.SortOrder.LayoutOrder },
}
-- Eigenschaften, die als Text kommen
local AUFZAEHLUNG = {
	TextXAlignment = Enum.TextXAlignment,
	TextYAlignment = Enum.TextYAlignment,
	FillDirection = Enum.FillDirection,
	HorizontalAlignment = Enum.HorizontalAlignment,
	VerticalAlignment = Enum.VerticalAlignment,
	SortOrder = Enum.SortOrder,
	AutomaticSize = Enum.AutomaticSize,
	AutomaticCanvasSize = Enum.AutomaticSize,
	ScrollingDirection = Enum.ScrollingDirection,
	ApplyStrokeMode = Enum.ApplyStrokeMode,
}
local function setze(k, liste)
	for name, wert in pairs(liste) do
		k[name] = wert
	end
end
-- Roblox zeichnet Text höchstens 100 Punkte hoch. Größere Schrift entsteht über UIScale.
local function riesig(k)
	local s = k.TextSize / 100
	if s <= 1.001 then return end
	local g = k.Size
	k.TextSize = 100
	k.Size = UDim2.new(g.X.Scale / s, g.X.Offset / s, g.Y.Scale / s, g.Y.Offset / s)
	local u = Instance.new("UIScale")
	u.Name = "Riesenschrift"
	u.Scale = s
	u.Parent = k
end
function O.E(klasse, eig, kinder)
	local k = Instance.new(klasse)
	local gui = k:IsA("GuiObject")
	local text = klasse == "TextLabel" or klasse == "TextButton"
	if gui then setze(k, GUI) end
	if text then setze(k, TEXT) end
	if STD[klasse] then setze(k, STD[klasse]) end
	local eltern, gross = nil, false
	for name, wert in pairs(eig or {}) do
		if name == "Parent" then
			eltern = wert
		elseif string.sub(name, 1, 1) == "_" then
			-- Angabe nur für die Bausteine
		elseif name == "Font" then
			k.FontFace = SCHRIFT[wert]
		elseif name == "Transparency" and type(wert) == "number" and klasse == "UIGradient" then
			k.Transparency = NumberSequence.new(wert)
		elseif name == "Color" and typeof(wert) == "Color3" and klasse == "UIGradient" then
			k.Color = ColorSequence.new(wert)
		elseif name == "TextSize" and wert > 100 then
			k.TextSize = wert
			gross = true
		else
			local a = AUFZAEHLUNG[name]
			k[name] = if a and type(wert) == "string" then a[wert] else wert
		end
	end
	local function haenge(l)
		for _, c in ipairs(l) do
			if type(c) == "table" then
				haenge(c)
			elseif c then
				if klasse == "TextButton" and c:IsA("UIStroke") then c.ApplyStrokeMode = Enum.ApplyStrokeMode.Border end
				c.Parent = k
			end
		end
	end
	if kinder then haenge(kinder) end
	if gross then riesig(k) end
	if eltern then k.Parent = eltern end
	return k
end

-- ── Wurzel ── ein ScreenGui für alles; große Bildschirme bekommen eine größere Oberfläche
local schirmGui, wurzel, mass, hoerer
function O.start()
	schirmGui = Instance.new("ScreenGui")
	schirmGui.Name = "Jadefest"
	schirmGui.IgnoreGuiInset = true
	schirmGui.ResetOnSpawn = false
	schirmGui.DisplayOrder = 60
	schirmGui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
	wurzel = Instance.new("Frame")
	wurzel.Name = "Wurzel"
	wurzel.BackgroundTransparency = 1
	wurzel.BorderSizePixel = 0
	wurzel.Size = UDim2.fromScale(1, 1)
	mass = Instance.new("UIScale")
	mass.Parent = wurzel
	wurzel.Parent = schirmGui
	schirmGui.Parent = spieler:WaitForChild("PlayerGui")
	hoerer = {}
	local function neu()
		local h = schirmGui.AbsoluteSize.Y
		local k = math.clamp(h / 1080, 1, 2.5)
		mass.Scale = k
		wurzel.Size = UDim2.fromScale(1 / k, 1 / k)
		for _, q in ipairs(table.clone(hoerer)) do
			q.fn()
		end
	end
	neu()
	T.rest(schirmGui:GetPropertyChangedSignal("AbsoluteSize"):Connect(neu))
	T.rest(schirmGui)
end
function O.gibtSchirm() return schirmGui end
local finger = UserInputService.TouchEnabled and not UserInputService.MouseEnabled
function O.schirm()
	local g, k = schirmGui.AbsoluteSize, mass.Scale
	local b, h = math.max(280, g.X / k), math.max(200, g.Y / k)
	local oben = GuiService:GetGuiInset().Y / k
	return { b = b, h = h, touch = finger, oben = oben, art = if b < 700 and h > b then "hoch" elseif h < 520 then "quer" else "gross" }
end
function O.beiGroesse(fn)
	local q = { fn = fn }
	table.insert(hoerer, q)
	fn()
	return q
end
function O.ohneGroesse(q)
	local i = q and table.find(hoerer, q)
	if i then table.remove(hoerer, i) end
end

function O.gui(name, ebene)
	return O.E("Frame", { Name = name, Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = ebene or 1, Parent = wurzel })
end
function O.weg(k)
	if k then k:Destroy() end
end
function O.leere(k)
	for _, c in ipairs(k:GetChildren()) do
		if c:IsA("GuiObject") then c:Destroy() end
	end
end
-- Alles außer der Schicht mit diesem Namen entfernen (die Türen bleiben beim Verlassen zu)
function O.nur(name)
	for _, c in ipairs(wurzel:GetChildren()) do
		if c:IsA("GuiObject") and c.Name ~= name then c:Destroy() end
	end
end
function O.lebt(k) return k ~= nil and k.Parent ~= nil end
function O.kind(k, name) return k:FindFirstChild(name) end
function O.eltern(k, p) k.Parent = p end

-- ── Eingabe auf Flächen ──
local function istKlick(e)
	local a = e.UserInputType
	return a == Enum.UserInputType.MouseButton1 or a == Enum.UserInputType.Touch
end
function O.klick(k, fn) k.Activated:Connect(function() fn() end) end
function O.ueber(k, rein, raus)
	k.MouseEnter:Connect(function()
		if UserInputService:GetLastInputType() ~= Enum.UserInputType.Touch then rein() end
	end)
	k.MouseLeave:Connect(function() raus() end)
	if k:IsA("GuiButton") then
		k.SelectionGained:Connect(function() rein() end)
		k.SelectionLost:Connect(function() raus() end)
	end
end
-- Wartet, bis genau dieser Finger oder Mausknopf losgelassen wird
local function losgelassen(e, fn)
	local c
	c = e.Changed:Connect(function()
		if e.UserInputState == Enum.UserInputState.End or e.UserInputState == Enum.UserInputState.Cancel then
			c:Disconnect()
			fn()
		end
	end)
end
function O.gedrueckt(k, runter, hoch)
	k.InputBegan:Connect(function(e)
		if istKlick(e) then
			runter()
			losgelassen(e, hoch)
		elseif e.KeyCode == Enum.KeyCode.ButtonA then
			runter()
			task.delay(0.12, hoch)
		end
	end)
end
-- Ziehen auf einer Fläche: fn(art, x, y) mit „an“, „zieh“, „aus“ oder „schweb“ (Maus ohne Knopf), x und y von 0 bis 1
function O.ziehen(k, fn)
	k.Active = true
	local an = nil
	local function wo(e)
		local p, a, g = e.Position, k.AbsolutePosition, k.AbsoluteSize
		return (p.X - a.X) / math.max(1, g.X), (p.Y - a.Y) / math.max(1, g.Y)
	end
	k.InputBegan:Connect(function(e)
		if an or not istKlick(e) then return end
		an = e
		fn("an", wo(e))
		losgelassen(e, function()
			if an ~= e then return end
			an = nil
			if k.Parent then fn("aus", wo(e)) end
		end)
	end)
	local c
	c = UserInputService.InputChanged:Connect(function(e)
		if not k.Parent then
			c:Disconnect()
			return
		end
		local maus = e.UserInputType == Enum.UserInputType.MouseMovement
		if an and ((maus and an.UserInputType == Enum.UserInputType.MouseButton1) or e == an) then
			fn("zieh", wo(e))
		elseif maus and not an then
			fn("schweb", wo(e))
		end
	end)
	T.rest(c)
	k.Destroying:Connect(function() c:Disconnect() end)
end
function O.fange(k) k.Active = true end

-- ── Umrechnen Welt ↔ Bildschirm ── ScreenGui und Kamera messen verschieden, die Leiste oben kommt dazu
local function ecke()
	local a, i = wurzel.AbsolutePosition, GuiService:GetGuiInset()
	return a.X + i.X, a.Y + i.Y
end
function O.aufSchirm(welt)
	local v = workspace.CurrentCamera:WorldToViewportPoint(welt)
	local x, y = ecke()
	local k = mass.Scale
	return { (v.X - x) / k, (v.Y - y) / k, v.Z }
end
function O.strahlDurch(fx, fy)
	local x, y = ecke()
	local g = schirmGui.AbsoluteSize
	return workspace.CurrentCamera:ViewportPointToRay(x + fx * g.X, y + fy * g.Y)
end

-- ── Bilder von Modellen ── werte: ry, rx, weit, y, hoch, fov, dunkel; dreh = Grad je Sekunde, pendel = Ausschlag
local bilder, wartend = {}, {}
local function baueBild(q)
	local w = q.w
	local welt = Instance.new("WorldModel")
	welt.Parent = q.v
	q.ding = Modell.neu(q.name, { 0, 0, 0 }, { 0, 0, 0 }, 1, welt)
	q.ding.phase = 0
	q.ding.neu = true
	Modell.schritt(q.ding, 2.4, true)
	local kamera = Instance.new("Camera")
	kamera.FieldOfView = w.fov or 26
	kamera.Parent = q.v
	q.v.CurrentCamera = kamera
	q.kamera = kamera
	local y = w.y or 0
	q.basis = CFrame.lookAt(Vector3.new(0, y + (w.hoch or 0), w.weit or 14), Vector3.new(0, y, 0))
	q.licht = Vector3.new(-0.38, -0.5, -0.78)
end
local function stelleBild(q, ry)
	-- Statt des Modells dreht sich die Kamera, das kostet fast nichts
	local d = (CFrame.Angles(math.rad(q.w.rx or 0), 0, 0) * CFrame.Angles(0, math.rad(ry), 0)):Inverse()
	q.kamera.CFrame = d * q.basis
	q.v.LightDirection = d:VectorToWorldSpace(q.licht)
end
function O.modellbild(k, name, w)
	w = w or {}
	local v = Instance.new("ViewportFrame")
	v.Name = "Bild"
	v.BackgroundTransparency = 1
	v.BorderSizePixel = 0
	v.Size = UDim2.fromScale(1, 1)
	v.ZIndex = 0
	v.Ambient = Color3.fromRGB(150, 146, 168)
	v.LightColor = Color3.fromRGB(255, 242, 222)
	if w.dunkel then
		v.ImageColor3 = Color3.new(0, 0, 0)
		v.ImageTransparency = 0.2
	end
	v.Parent = k
	local q = { v = v, name = name, w = w, t = 0 }
	table.insert(wartend, q)
	return q
end
-- Höchstens zwei neue Bilder je Schritt, damit volle Sammlungen nicht ruckeln
local function bilderSchritt(dt)
	for _ = 1, 2 do
		local q = table.remove(wartend, 1)
		if not q then break end
		if q.v.Parent then
			baueBild(q)
			stelleBild(q, q.w.ry or 0)
			if q.w.dreh then table.insert(bilder, q) end
		end
	end
	for i = #bilder, 1, -1 do
		local q = bilder[i]
		if not q.v:IsDescendantOf(wurzel) then
			table.remove(bilder, i)
		else
			q.t += dt
			local a = if q.w.pendel then math.sin(math.rad(q.t * q.w.dreh)) * q.w.pendel else q.t * q.w.dreh
			stelleBild(q, (q.w.ry or 0) + a)
			if q.ding.plan.lebt then Modell.schritt(q.ding, q.t, true) end
		end
	end
end

-- ── Schilder über der Welt ── Rahmen mit fester Größe, Unterkante mittig über p
local tafel, schilder = nil, {}
local function macheTafel()
	if not tafel then tafel = O.gui("Schilder", 0) end
end
function O.schwebe(p, b, h, weite)
	macheTafel()
	local k = O.E("Frame", { Name = "Schild", Size = UDim2.fromOffset(b, h), AnchorPoint = Vector2.new(0.5, 1), BackgroundTransparency = 1, Visible = false, Parent = tafel })
	local s = Instance.new("UIScale")
	s.Parent = k
	table.insert(schilder, { k = k, s = s, p = p, weite = weite or 60, t = math.random() * 0.2, frei = false })
	return k
end
function O.namenAn(an)
	macheTafel()
	tafel.Visible = an
end
local function schilderSchritt(dt, ursprung, sicht)
	if not tafel or not tafel.Visible then return end
	local c = workspace.CurrentCamera.CFrame.Position
	for i = #schilder, 1, -1 do
		local q = schilder[i]
		if not q.k.Parent then
			table.remove(schilder, i)
		else
			local welt = ursprung * Vector3.new(q.p[1], q.p[2], q.p[3])
			local d = (welt - c).Magnitude
			local an = d <= q.weite
			if an then
				q.t -= dt
				if q.t <= 0 then
					q.t = 0.2
					q.frei = sicht(c, welt)
				end
				an = q.frei
			end
			if an then
				local s = O.aufSchirm(welt)
				an = s[3] > 1
				if an then
					q.k.Position = UDim2.fromOffset(s[1], s[2])
					local g = math.floor(math.clamp(26 / d, 0.55, 1.1) * 25 + 0.5) / 25
					if q.s.Scale ~= g then q.s.Scale = g end
				end
			end
			if q.k.Visible ~= an then q.k.Visible = an end
		end
	end
end
function O.schritt(dt, ursprung, sicht)
	bilderSchritt(dt)
	schilderSchritt(dt, ursprung, sicht)
end
O.cf = Bewegung.cf

return O
`,

'Gemeinsam/Kern/Plattform': `-- Plattform: alles, was die gemeinsame Spiellogik (die übrigen Module in „Kern“) von Roblox braucht.
-- Dieselben Funktionen gibt es in der Vorschau im Browser, darum läuft dort und hier dieselbe Logik.
-- Orte sind Koordinaten des Jadefests { x, y, z }, gemessen vom Teil „Ursprung“ in JadefestWelt. Winkel in Grad.
local GuiService = game:GetService("GuiService")
local RunService = game:GetService("RunService")
local Paket = game:GetService("ReplicatedStorage"):WaitForChild("Jadefest")
local WeltDaten = require(Paket:WaitForChild("WeltDaten"))
local Bewegung = require(script.Parent.Bewegung)
local T = require(script.Parent.Takt)
local O = require(script.Parent.Oberflaeche)
local Modell = require(script.Parent.Modell)
local Welt = require(script.Parent.Welt)
local Funken = require(script.Parent.Funken)
local Stimmung = require(script.Parent.Stimmung)
local Klang = require(script.Parent.Klang)
local Kamera = require(script.Parent.Kamera)
local Figur = require(script.Parent.Figur)
local Eingabe = require(script.Parent.Eingabe)
local Fremdes = require(script.Parent.Fremdes)

local P = {}
local sitz = { an = false, ordner = nil, ursprung = CFrame.identity, frage = nil, ruhig = false, sperren = {}, frei = false, buehne = false }

-- ── Werte und Oberfläche ──
P.ud, P.o, P.v2, P.udim, P.farbe, P.verlauf, P.zfolge = O.ud, O.o, O.v2, O.udim, O.farbe, O.verlauf, O.zfolge
P.E, P.gui, P.weg, P.leere, P.lebt, P.kind, P.eltern = O.E, O.gui, O.weg, O.leere, O.lebt, O.kind, O.eltern
P.klick, P.ueber, P.gedrueckt, P.ziehen, P.fange = O.klick, O.ueber, O.gedrueckt, O.ziehen, O.fange
P.schirm, P.beiGroesse, P.ohneGroesse = O.schirm, O.beiGroesse, O.ohneGroesse
P.modellbild, P.schwebe, P.namenAn = O.modellbild, O.schwebe, O.namenAn
P.tween, P.lauf, P.stopp, P.jedesBild, P.trenne, P.spaeter, P.animiere, P.jetzt = T.tween, T.lauf, T.stopp, T.jedesBild, T.trenne, T.spaeter, T.animiere, T.jetzt
P.ton, P.musik = Klang.ton, Klang.musik
P.aufTaste, P.tasteWeg = Eingabe.auf, Eingabe.weg
function P.datum() return os.time() end
function P.ruhig() return sitz.ruhig end

-- ── Figur ──
P.BUEHNE = { 0, 900, 0 }
P.ich, P.blick, P.tempo, P.amBoden = Figur.ich, Figur.blick, Figur.tempo, Figur.amBoden
P.versetze, P.gehen, P.geste, P.halte, P.zeigeIch, P.traegt = Figur.versetze, Figur.gehen, Figur.geste, Figur.halte, Figur.zeige, Figur.traegt
P.sicht, P.stoss = Figur.sicht, Figur.stoss
function P.tempoblick(an) Kamera.eile(an and not sitz.ruhig) end
function P.steuerung(an)
	sitz.frei = an
	Figur.steuerung(an)
	sitz.modal.Visible = not an
end
function P.beiSturz(fn) Figur.gestuerzt = fn end
function P.boden(x, z, von) return Figur.boden(x, z, von or 60, -14) end

-- ── Welt ──
P.punkt, P.gruppe, P.licht = Welt.punkt, Welt.gruppe, Welt.licht
function P.ort(id, i)
	local q = WeltDaten.orte[id][i + 1]
	return { q[1], q[2], q[3] }
end
function P.stimmung(s)
	Stimmung.setze(s)
	Welt.laternen(Stimmung.laternen)
	Welt.gruppe("mond", { 0, (Stimmung.mondhoehe - 1) * 330, 0, 0, 0, 0 })
end
function P.sperre(name, an)
	local t = sitz.sperren[name]
	if not t then error("Sperre fehlt: " .. tostring(name)) end
	t.CanCollide = an
end
function P.geist(w) Stimmung.geist(w) end
-- Nebel und fallende Blätter des Gebiets, in dem man steht (Eintrag aus GEBIETE oder nil)
function P.gebiet(g)
	Stimmung.gebiet(g)
	Funken.blaetter(if g then g.blatt[1] else nil, if g then g.blatt[2] else nil)
end
function P.wackel(kraft, dauer)
	if not sitz.ruhig then Kamera.wackel(kraft, dauer) end
end
P.kameraFahrt, P.kameraFrei = Kamera.fahre, Kamera.frei
function P.kameraHinter(ry) Kamera.hinter(ry, 14) end
function P.kamera()
	local a, b = sitz.ursprung:PointToObjectSpace(Kamera.ort()), sitz.ursprung:PointToObjectSpace(Kamera.ziel())
	return { p = { a.X, a.Y, a.Z }, z = { b.X, b.Y, b.Z } }
end
function P.aufSchirm(p) return O.aufSchirm(sitz.ursprung * Vector3.new(p[1], p[2], p[3])) end
-- Bildschirmpunkt (Anteile 0–1) auf eine waagrechte Ebene in Höhe y
function P.ebene(fx, fy, y)
	local r = O.strahlDurch(fx, fy)
	local o, d = sitz.ursprung:PointToObjectSpace(r.Origin), sitz.ursprung:VectorToObjectSpace(r.Direction)
	if math.abs(d.Y) < 1e-5 then return nil end
	local t = (y - o.Y) / d.Y
	if t < 0 then return nil end
	return { o.X + d.X * t, y, o.Z + d.Z * t }
end

-- ── Bühne ── dunkler Raum hoch über der Welt, in dem Münzen und der Drache erscheinen
local function baueBuehne()
	local o = Instance.new("Folder")
	o.Name = "Buehne"
	local b = P.BUEHNE
	for _, w in ipairs({ { 0, -90, 0, 260, 4, 260 }, { 0, 90, 0, 260, 4, 260 }, { -130, 0, 0, 4, 184, 260 }, { 130, 0, 0, 4, 184, 260 }, { 0, 0, -130, 260, 184, 4 }, { 0, 0, 130, 260, 184, 4 } }) do
		local t = Instance.new("Part")
		t.Name = "Wand"
		t.Anchored, t.CanCollide, t.CanQuery, t.CanTouch, t.CastShadow = true, false, false, false, false
		t.Material = Enum.Material.Neon
		t.Color = Color3.fromHex("#0c0514")
		t.Size = Vector3.new(w[4], w[5], w[6])
		t.CFrame = sitz.ursprung * CFrame.new(b[1] + w[1], b[2] + w[2], b[3] + w[3])
		t.Parent = o
	end
	return o
end
function P.buehne(an)
	if sitz.buehne == an then return end
	sitz.buehne = an
	if an and not sitz.raum then sitz.raum = baueBuehne() end
	if sitz.raum then sitz.raum.Parent = if an then sitz.ordner else nil end
	Welt.zeige(not an)
	Funken.bluetenAn(not an)
	Stimmung.buehne(an)
	Welt.laternen(Stimmung.laternen)
end

-- ── Dinge ──
function P.ding(name, p, ry, skala) return Modell.neu(name, { p[1], p[2], p[3] }, { 0, ry or 0, 0 }, skala or 1) end
function P.dingSetze(d, p, rx, ry, rz) Modell.lage(d, { p[1], p[2], p[3] }, rx, ry, rz) end
-- Blick (−Z) auf einen Punkt, roll in Grad
function P.dingBlick(d, p, ziel, roll)
	local x, y, w = ziel[1] - p[1], ziel[2] - p[2], ziel[3] - p[3]
	local c = CFrame.new(p[1], p[2], p[3]) * CFrame.Angles(0, math.atan2(-x, -w), 0) * CFrame.Angles(math.atan2(y, math.sqrt(x * x + w * w)), 0, math.rad(roll or 0))
	Modell.setzeCF(d, { p[1], p[2], p[3] }, c)
end
P.dingSkala, P.dingGruppe, P.dingTeile, P.dingFarbe, P.dingFunken, P.dingLicht, P.dingWeg = Modell.skala, Modell.gruppe, Modell.teile, Modell.farbe, Modell.funkenAn, Modell.licht, Modell.weg
function P.dingZeige(d, an)
	d.an = an
	Modell.sicht(d)
end
P.strahl, P.strahlSetze, P.strahlWeg = Funken.strahl, Funken.strahlSetze, Funken.strahlWeg
function P.puff(p, art, n, hex) Funken.puff(p, art, n, hex, T.jetzt()) end

-- ── Server ──
function P.frage(aktion, daten) return sitz.frage(aktion, daten or {}) end
-- Heimweg zum Portal; der Client setzt ihn vor dem Start
function P.heimweg() return sitz.heim end
function P.setzeHeimweg(fn) sitz.heim = fn end

-- ── Beginn und Ende eines Besuchs (ruft „Client“ auf) ──
-- Schritt 1: Oberfläche, Klang und Tasten, damit die Schiebetüren zugehen können
function P.beginne(frage)
	sitz.frage = frage
	O.start()
	Klang.start()
	Eingabe.start()
	sitz.ruhig = GuiService.ReducedMotionEnabled
	-- gibt bei offenen Fenstern den Mauszeiger frei
	local m = Instance.new("TextButton")
	m.Name = "Maus"
	m.Text = ""
	m.Modal = true
	m.Visible = false
	m.BackgroundTransparency = 1
	m.Selectable = false
	m.Size = UDim2.new()
	m.Parent = O.gibtSchirm()
	sitz.modal = m
	RunService:BindToRenderStep("JadefestSchritt", Enum.RenderPriority.Camera.Value + 1, P.schritt)
	T.rest(function() RunService:UnbindFromRenderStep("JadefestSchritt") end)
end
-- Schritt 2: Die Türen sind zu, die Welt ist da
function P.betrete(welt, ursprung)
	sitz.ursprung = ursprung
	local o = Instance.new("Folder")
	o.Name = "JadefestSitzung"
	o.Parent = workspace
	sitz.ordner = o
	Modell.ursprung = ursprung
	Modell.start(o)
	Funken.start(o, ursprung)
	Fremdes.start(ursprung.Position)
	if Fremdes.ruhig() then sitz.ruhig = true end
	Welt.start(ursprung)
	Stimmung.start()
	Figur.start(ursprung, welt)
	Figur.puff = P.puff
	Kamera.start(ursprung, Figur.kopf)
	local handy = P.schirm().touch
	Funken.dichte = if sitz.ruhig then 0.5 elseif handy then 0.7 else 1
	Funken.blueten(if sitz.ruhig then 24 elseif handy then 55 else 110)
	-- unsichtbare Sperre am Siegeltor; jeder Spieler hat seine eigene
	local t = Instance.new("Part")
	t.Name = "SperreTor"
	t.Anchored, t.CanQuery, t.CanTouch, t.CastShadow = true, false, false, false
	t.Transparency = 1
	t.Size = Vector3.new(15, 11, 1.4)
	t.CFrame = ursprung * CFrame.new(0, 6.5, -56.4)
	t.Parent = o
	sitz.sperren.tor = t
	RunService:BindToRenderStep("JadefestKamera", Enum.RenderPriority.Camera.Value - 1, Kamera.vor)
	T.rest(function() RunService:UnbindFromRenderStep("JadefestKamera") end)
	sitz.an = true
end
-- Reihenfolge je Bild: Spiellogik, Figur, Kamera, Licht, Welt, Dinge, Partikel, Anzeigen, Klang
local bild, padT, warFrei = 0, 0, true
function P.schritt(dt)
	dt = math.min(dt, 0.1)
	bild += 1
	T.schritt(dt)
	if sitz.an then
		local zeit = T.jetzt()
		Figur.schritt(dt, sitz.buehne)
		Kamera.schritt(dt)
		Stimmung.schritt(dt)
		local k = Kamera.ort()
		Welt.schritt(zeit, sitz.ursprung:PointToObjectSpace(k), sitz.sparsam)
		Modell.alle(zeit)
		Modell.bewegeAlle()
		Funken.schritt(zeit, k)
		Fremdes.schritt(dt)
	end
	O.schritt(dt, sitz.ursprung, Figur.sichtWelt)
	Klang.schritt(dt)
	-- Gamepad: Knöpfe in Fenstern auswählen
	padT -= dt
	if padT <= 0 or warFrei ~= sitz.frei then
		padT = 0.4
		if not sitz.frei and sitz.an then
			Eingabe.waehle(O.gibtSchirm())
		elseif sitz.frei and not warFrei then
			GuiService.SelectedObject = nil
		end
		warFrei = sitz.frei
	end
	-- langsame Geräte: ferne Bewegungen seltener rechnen
	sitz.mittel = (sitz.mittel or dt) * 0.98 + dt * 0.02
	if bild % 60 == 0 then
		sitz.sparsam = sitz.mittel > 1 / 38
		-- bleibt es langsam, gibt es weniger Partikel und Lampen; läuft es wieder rund, kommen sie zurück
		sitz.last = math.clamp((sitz.last or 0) + (if sitz.mittel > 1 / 34 then 1 elseif sitz.mittel < 1 / 50 then -0.5 else 0), 0, 6)
		if sitz.last >= 4 then Welt.sparen(true) elseif sitz.last <= 0.5 then Welt.sparen(false) end
	end
end
-- Schritt 3: Heimweg. Die Türen sind zu; alles außer ihnen verschwindet, das übrige Spiel sieht aus wie vorher
function P.verlasse()
	T.leeren()
	O.nur("Tueren")
	if sitz.an then
		sitz.an = false
		P.buehne(false)
		Figur.ende()
		Kamera.ende()
		Welt.ende()
		Modell.ende()
		Stimmung.ende()
		Fremdes.ende()
		if sitz.ordner then sitz.ordner:Destroy() end
	end
	sitz.modal.Visible = false
end
-- Schritt 4: Türen sind wieder offen
function P.beende()
	Eingabe.ende()
	Klang.ende()
	T.ende()
end
P.cf = Bewegung.cf

return P
`,

'Gemeinsam/Kern/Proben': `-- Fünf Prüfungen: Dachlauf, Iaidō, Goldfische, Festlied, Schattenpfad
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local B = require(script.Parent.Teile)
local K = require(script.Parent.Kopf)
local A = require(script.Parent.Aufgabe)
local M_Sitzung = require(script.Parent.Sitzung)
local sperre = M_Sitzung.sperre

local C = B.C
local V = B.V
local MITTE = P.v2(0.5, 0.5)
local RAD = 0.0174533
-- Startkreis: wartet, bis der Spieler hineintritt
local function startkreis(k, p, hex, text)
	local z = P.ding("zielkreis", p)
	local s = P.ding("lichtsaeule", p)
	P.dingFarbe(z, hex)
	P.dingFarbe(s, hex)
	local alt = k.text
	k.text = text
	K.questAnzeige()
	while not k.ende and H.abstand(P.ich(), p) > 4 do
		task.wait(0)
	end
	P.dingWeg(z)
	P.dingWeg(s)
	k.text = alt
	if not k.ende then
		P.puff(p, "ring", 1, hex)
		P.ton("gong")
	end
end
-- ── Akari: Lauf über die Dächer ──
local function daecher(k)
	local n = k.q.ziel
	local o = H.reihe(n, function(i) return P.ort("daecher", i) end)
	local start = P.ort("daecherstart", 0)
	A.ohneSprint(k)
	local an = H.reihe(n, function() return false end)
	local l = H.abbild(o, function(p)
		local d = A.ding(k, "dachlaterne", p)
		P.dingTeile(d, "an", false)
		return d
	end)
	startkreis(k, start, k.g.farbe, "Stell dich in den Kreis am Fuß der Laternenstufen.")
	k.ziel = n
	k.dauer = k.q.zeit
	k.zeit = k.q.zeit
	local weg = { d = nil, i = -1 }
	A.rest(k, function() P.dingWeg(weg.d) end)
	local function marke()
		local i = 0
		while i < n and an[i + 1] do
			i += 1
		end
		if i == weg.i then
			return
		end
		weg.i = i
		P.dingWeg(weg.d)
		weg.d = nil
		if i < n then
			weg.d = P.ding("lichtsaeule", o[i + 1])
			P.dingFarbe(weg.d, "#ffd27a")
		end
	end
	while not k.ende do
		k.zahl = 0
		k.zeit = k.q.zeit
		K.questAnzeige()
		marke()
		sperre(true)
		P.kameraHinter(-80)
		K.zaehle("#ff9a3a")
		sperre(false)
		local t = 0
		local sek = 0
		while not k.ende and k.zeit > 0 and k.zahl < n do
			local dt = task.wait(0)
			k.zeit -= dt
			local ich = P.ich()
			H.jedes(o, function(p, i)
				if not an[i + 1] and H.flach(ich, p) < 4.2 and math.abs(ich[2] - p[2]) < 5 then
					an[i + 1] = true
					k.zahl += 1
					k.zeit = math.min(k.q.zeit + 8, k.zeit + k.q.plus)
					k.dauer = math.max(k.dauer, k.zeit)
					P.dingTeile(l[i + 1], "aus", false)
					P.dingTeile(l[i + 1], "an", true)
					P.puff({ p[1], p[2] + 1.6, p[3] }, "feuer", 16)
					P.puff({ p[1], p[2] + 1.6, p[3] }, "gold", 24)
					P.puff({ p[1], p[2] + 1, p[3] }, "ring", 1, "#ffb25a")
					P.ton("flamme", { stufe = k.zahl })
					marke()
					K.questWerte()
				end
			end)
			t -= dt
			if t <= 0 then
				t = 0.1
				K.questWerte()
			end
			if k.zeit < 6 and math.ceil(k.zeit) ~= sek then
				sek = math.ceil(k.zeit)
				P.ton("uhrtick")
			end
		end
		if k.ende then
			break
		end
		if k.zahl >= n then
			A.beende(k, true)
			break
		end
		P.ton("falsch")
		sperre(true)
		K.banner("Die Glut ist erloschen", k.zahl .. " von " .. n .. " Laternen brannten", "滅", "#5a6a8a", 1)
		K.tueren(true, "灯")
		H.jedes(o, function(p, i)
			an[i + 1] = false
			P.dingTeile(l[i + 1], "aus", true)
			P.dingTeile(l[i + 1], "an", false)
		end)
		weg.i = -1
		P.versetze(start, -80)
		task.wait(0.2)
		K.tueren(false)
		sperre(false)
	end
end
-- ── Hayato: Iaidō ── ziehen, wenn 斬 erscheint
local function iaido(k)
	local h0 = P.punkt("hof")
	local a = h0[4] * RAD
	local fx = math.sin(a)
	local fz = math.cos(a)
	local sx = fz
	local sz = -fx
	local c = { h0[1] - fx * 2.4, h0[2], h0[3] - fz * 2.4 }
	local zp = { c[1] + fx * 4.9, c[2], c[3] + fz * 4.9 }
	sperre(true)
	P.namenAn(false)
	K.tueren(true, "刀")
	P.versetze(c, h0[4])
	P.halte("katana")
	A.rest(k, function()
		P.halte(nil)
		P.kameraFrei(0.7)
		sperre(false)
		P.namenAn(true)
	end)
	local function kam(d)
		local art = P.schirm().art
		local w = if art == "hoch" then 15 else 10.5
		P.kameraFahrt({ c[1] + fx * 2.6 + sx * w, c[2] + 4, c[3] + fz * 2.6 + sz * w }, { c[1] + fx * 2.6, c[2] + (if art == "hoch" then 1 else 3.4), c[3] + fz * 2.6 }, d, "Sine", if art == "hoch" then 52 else 46)
	end
	kam(0)
	local gr = P.beiGroesse(function() kam(0.2) end)
	A.rest(k, function() P.ohneGroesse(gr) end)
	local ziel = P.ding("tatami", zp, h0[4])
	A.rest(k, function() P.dingWeg(ziel) end)
	task.wait(0.1)
	K.tueren(false)
	local g = A.gui(k, "Iaido", 10)
	local z = { drueck = false }
	k.leben = k.q.leben
	k.lebenMax = k.q.leben
	k.zahl = 0
	k.ziel = #k.q.fenster
	local f = P.E("TextButton", {
		Name = "Ziehen",
		Text = "",
		Size = P.ud(1, 0, 1, 0),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		AutoButtonColor = false,
		Parent = g,
	})
	P.klick(f, function() z.drueck = true end)
	A.taste(k, function(n, an)
		if an and (n == "Leer" or n == "E" or n == "Ja") then
			z.drueck = true
		end
	end)
	local lei = A.leiste(k, g)
	local zeichen = B.text("", if P.schirm().art == "gross" then 250 else 190, {
		Size = P.o(320, 300),
		Position = P.ud(0.5, 0, 0.4, 0),
		AnchorPoint = MITTE,
		Font = "kanji",
		TextColor3 = C.papier,
		Parent = g,
	}, { B.strich(C.lack0, 6) })
	local sagt = B.text("", if P.schirm().art == "gross" then 32 else 24, { Size = P.ud(1, 0, 0, 40), Position = P.ud(0, 0, 1, -90), Font = "dick", TextColor3 = C.goldH, Parent = g }, { B.strich(C.lack0, 3) })
	local FALSCH = { "新", "断", "軒", "析", "斯", "所" }
	local function schnitt()
		P.geste("schlag")
		P.ton("schwert")
		local s = P.E("Frame", {
			Size = P.o(0, 7),
			Position = P.ud(0.5, 0, 0.5, 0),
			AnchorPoint = MITTE,
			Rotation = -24,
			BackgroundColor3 = C.weiss,
			BorderSizePixel = 0,
			ZIndex = 8,
			Parent = g,
		}, { B.kreis() })
		P.tween(s, { Size = P.ud(1.5, 0, 0, 7) }, 0.1, "Quart")
		P.spaeter(0.12, function()
			P.tween(s, { Size = P.ud(1.5, 0, 0, 0), BackgroundTransparency = 1 }, 0.22)
			P.spaeter(0.24, function() P.weg(s) end)
		end)
		local d = ziel
		P.puff({ zp[1], zp[2] + 3.2, zp[3] }, "schnitt", 34)
		P.puff({ zp[1], zp[2] + 3.2, zp[3] }, "strich", 10)
		P.animiere(0.75, function(t) P.dingGruppe(d, "oben", { t * 2.4, -t * t * 9, 0, 0, 0, -t * 120 }) end, function() P.dingWeg(d) end)
	end
	A.warte(k, 0.5)
	local erst = true
	while not k.ende and k.zahl < k.ziel do
		if not erst then
			ziel = P.ding("tatami", zp, h0[4])
			P.puff({ zp[1], zp[2] + 1, zp[3] }, "staub", 12)
		end
		erst = false
		local r = k.zahl
		sagt.Text = "Ruhig atmen …"
		zeichen.Text = ""
		z.drueck = false
		local frueh = false
		local function pause(s)
			local t = P.jetzt()
			while not k.ende and not frueh and P.jetzt() - t < s do
				task.wait(0)
				if z.drueck then
					frueh = true
				end
			end
		end
		pause(1 + math.random() * 1.3)
		for i = 0, k.q.finten[r + 1] - 1 do
			if frueh or k.ende then
				break
			end
			if math.random() < 0.3 and i > 0 then
				break
			end
			zeichen.Text = H.einer(FALSCH)
			zeichen.TextColor3 = C.papier
			P.ton("klack")
			pause(0.42 + math.random() * 0.2)
			zeichen.Text = ""
			pause(0.35 + math.random() * 0.9)
		end
		if k.ende then
			break
		end
		local gut = false
		local zeit = 0
		if not frueh then
			zeichen.Text = "斬"
			zeichen.TextColor3 = C.rot
			P.ton("don")
			K.blitz("#ffffff", 0.25, 0.2)
			sagt.Text = "JETZT!"
			local t = P.jetzt()
			local fe = k.q.fenster[r + 1] / 1000
			z.drueck = false
			while not k.ende and P.jetzt() - t < fe do
				task.wait(0)
				if z.drueck then
					gut = true
					zeit = P.jetzt() - t
					break
				end
			end
		end
		if k.ende then
			break
		end
		zeichen.Text = ""
		if gut then
			schnitt()
			k.zahl += 1
			sagt.Text = "Geschnitten in " .. string.format("%.2f", zeit) .. " s"
			P.wackel(0.2, 0.2)
			lei.neu()
			A.warte(k, 1.1)
		else
			k.leben -= 1
			P.ton("falsch")
			K.blitz("#d8352a", 0.35, 0.4)
			P.wackel(0.25, 0.3)
			sagt.Text = if frueh then "Zu früh gezogen!" else "Zu spät!"
			lei.neu()
			P.dingWeg(ziel)
			A.warte(k, 1.1)
			if k.leben <= 0 then
				A.beende(k, false, "Deine Hand war unruhig. Atme durch und versuch es noch einmal!")
			end
		end
	end
	A.warte(k, 0.3)
	A.beende(k, true)
end
-- ── Nami: Goldfische schöpfen ──
local function fische(k)
	local M = P.BUEHNE
	sperre(true)
	K.tueren(true, "鯉")
	P.zeigeIch(false)
	P.namenAn(false)
	P.buehne(true)
	A.ding(k, "becken", M)
	local function kam(d)
		local a = P.schirm().art
		P.kameraFahrt({ M[1], M[2] + (if a == "hoch" then 47 else 27), M[3] + (if a == "hoch" then 24 else 17) }, { M[1], M[2], M[3] + (if a == "hoch" then 4 else 1.2) }, d, "Sine", if a == "hoch" then 46 else 50)
	end
	kam(0)
	local gr = P.beiGroesse(function() kam(0.2) end)
	A.rest(k, function() P.ohneGroesse(gr) end)
	k.ziel = k.q.ziel
	k.zeit = k.q.zeit
	k.dauer = k.q.zeit
	k.leben = k.q.schoepfer
	k.lebenMax = k.q.schoepfer
	local w = {}
	local ARTEN = { "goldfisch", "goldfisch2", "goldfisch3" }
	local function neuerFisch(koi)
		local r = 5 + math.random() * 6
		local a = math.random() * 6.28
		local x = {
			x = math.cos(a) * r,
			z = math.sin(a) * r,
			w = math.random() * 6.28,
			zw = 0,
			v = if koi then 2.2 else 3.2,
			koi = koi,
			an = true,
			weg = 0,
			t = math.random() * 2,
			d = A.ding(k, if koi then "schwarzkoi" else H.einer(ARTEN), M, 0, if koi then 1.15 else 1.25),
		}
		x.zw = x.w
		return x
	end
	for i = 0, 12 do
		table.insert(w, neuerFisch(i > 9))
	end
	local s = {
		x = 0,
		z = 3,
		y = 1.6,
		tief = false,
		papier = 100,
		d = A.ding(k, "schoepfer", { M[1], M[2] + 1.6, M[3] }),
		zu = 0,
		riss = 0,
	}
	P.dingTeile(s.d, "nass", false)
	P.dingTeile(s.d, "riss", false)
	local g = A.gui(k, "Fische", 10)
	local fl = B.rahmen({ Size = P.ud(1, 0, 1, 0), Parent = g })
	local lei = A.leiste(k, g)
	local bal = B.balken(220, 14, P.verlauf({ { 0, "#ffffff" }, { 1, "#8fd8ff" } }), { Position = P.ud(0.5, -110, 1, -46), Parent = g })
	bal.setze(1, 0)
	B.text("Papier", 17, { Size = P.o(220, 20), Position = P.ud(0.5, -110, 1, -72), Font = "dick", Parent = g }, { B.strich(C.lack0, 2) })
	local function reisse(text)
		s.papier = 0
		s.tief = false
		s.riss = 1.1
		k.leben -= 1
		P.ton("riss")
		P.dingTeile(s.d, "papier", false)
		P.dingTeile(s.d, "nass", false)
		P.dingTeile(s.d, "riss", true)
		P.puff({ M[1] + s.x, M[2] + 0.4, M[3] + s.z }, "wasser", 18)
		K.hinweis(text, "#ff6a4e")
		lei.neu()
	end
	local function hebe()
		if not s.tief then
			return
		end
		s.tief = false
		P.puff({ M[1] + s.x, M[2] + 0.3, M[3] + s.z }, "wasser", 12)
		P.ton("platsch", { leise = true })
		local n = 0
		for _, x in ipairs(w) do
			if x.koi or not x.an or n >= 2 then
				continue
			end
			if H.hypot(x.x - s.x, x.z - s.z) < 1.55 then
				n += 1
				x.an = false
				x.weg = 1.2
				P.dingZeige(x.d, false)
				k.zahl = math.min(k.ziel, k.zahl + 1)
				s.papier -= 11
				P.puff({ M[1] + s.x, M[2] + 1.4, M[3] + s.z }, "gold", 16)
				P.ton("fund", { stufe = k.zahl })
			end
		end
		lei.neu()
		if n == 0 then
			P.dingTeile(s.d, "nass", s.papier < 60)
		end
		if s.papier <= 0 then
			reisse("Das Papier ist gerissen!")
		end
	end
	local laeuft = false
	P.ziehen(fl, function(art, x, y)
		if k.ende then
			return
		end
		local q = P.ebene(x, y - (if P.schirm().touch then 0.07 else 0), M[2] + 0.4)
		if q then
			local dx = q[1] - M[1]
			local dz = q[3] - M[3]
			local r = H.hypot(dx, dz)
			local f = if r > 11.6 then 11.6 / r else 1
			s.x = dx * f
			s.z = dz * f
		end
		if art == "an" and laeuft and s.riss <= 0 then
			s.tief = true
			P.ton("platsch", { leise = true })
			P.puff({ M[1] + s.x, M[2] + 0.3, M[3] + s.z }, "wasser", 10)
		end
		if art == "aus" then
			hebe()
		end
	end)
	task.wait(0.1)
	K.tueren(false)
	K.zaehle("#4ad0dc")
	laeuft = true
	local ax = s.x
	local az = s.z
	local sek = 0
	A.bild(k, function(dt)
		for _, x in ipairs(w) do
			if not x.an then
				x.weg -= dt
				if x.weg <= 0 then
					local a = math.random() * 6.28
					x.x = math.cos(a) * 11
					x.z = math.sin(a) * 11
					x.w = a + 3.14
					x.zw = x.w
					x.an = true
					P.dingZeige(x.d, true)
				end
				continue
			end
			x.t -= dt
			if x.t <= 0 then
				x.t = 0.8 + math.random() * 1.8
				x.zw = x.w + (math.random() - 0.5) * 2.4
			end
			local r = H.hypot(x.x, x.z)
			local ab = H.hypot(x.x - s.x, x.z - s.z)
			local v = x.v
			if r > 9.8 then
				x.zw = math.atan2(-x.z, -x.x)
			end
			if s.tief and ab < 4.4 and not x.koi then
				x.zw = math.atan2(x.z - s.z, x.x - s.x)
				v = 6.6
			end
			if x.koi and s.tief and ab < 7 then
				x.zw = math.atan2(s.z - x.z, s.x - x.x)
			end
			local dw = H.rest(x.zw - x.w + 3.1416, 6.2832) - 3.1416
			dw = H.klemme(dw, -dt * 3.6, dt * 3.6)
			x.w += dw
			x.x += math.cos(x.w) * v * dt
			x.z += math.sin(x.w) * v * dt
			local rr = H.hypot(x.x, x.z)
			if rr > 11.8 then
				x.x *= 11.8 / rr
				x.z *= 11.8 / rr
			end
			P.dingSetze(x.d, { M[1] + x.x, M[2] + (if x.koi then -0.02 else 0.06), M[3] + x.z }, 0, -x.w / RAD - 90, 0)
		end
		local zy = if s.tief then 0.16 else 1.7
		s.y += (zy - s.y) * math.min(1, dt * 16)
		P.dingSetze(s.d, { M[1] + s.x, M[2] + s.y, M[3] + s.z }, if s.tief then 0 else -8, 0, 0)
		if s.riss > 0 then
			s.riss -= dt
			if s.riss <= 0 and k.leben > 0 then
				s.papier = 100
				P.dingTeile(s.d, "riss", false)
				P.dingTeile(s.d, "papier", true)
				P.ton("klack")
			end
		elseif s.tief then
			local v = H.hypot(s.x - ax, s.z - az) / math.max(0.001, dt)
			s.papier -= dt * (30 + math.min(60, v * 3.4))
			for _, x in ipairs(w) do
				if x.koi and s.tief and H.hypot(x.x - s.x, x.z - s.z) < 1.9 then
					reisse("Ein schwarzer Koi hat das Papier zerrissen!")
				end
			end
			if s.tief and s.papier <= 0 then
				reisse("Zu lange im Wasser. Das Papier ist gerissen!")
			end
		end
		ax = s.x
		az = s.z
		bal.setze(s.papier / 100, 0.05)
		k.zeit -= dt
		lei.neu()
		if k.zeit < 6 and math.ceil(k.zeit) ~= sek then
			sek = math.ceil(k.zeit)
			P.ton("uhrtick")
		end
		if k.zahl >= k.ziel then
			k.guete = if k.zeit >= 12 then 3 else if k.zeit >= 5 then 2 else 1
			A.beende(k, true)
		elseif k.leben <= 0 then
			A.beende(k, false, "Alle Schöpfer sind gerissen. Heb sie schneller wieder heraus!")
		elseif k.zeit <= 0 then
			A.beende(k, false, "Die Zeit ist um. Du hattest " .. k.zahl .. " von " .. k.ziel .. " Fischen.")
		end
	end)
	while not k.ende do
		task.wait(0)
	end
	P.ton(if k.ok then "richtig" else "falsch")
	task.wait(0.9)
	K.tueren(true, "鯉")
	A.raeume(k)
	P.buehne(false)
	P.zeigeIch(true)
	P.namenAn(true)
	P.kameraFrei(0)
	task.wait(0.15)
	K.tueren(false)
	sperre(false)
end
-- ── Genji: Herzschlag der Trommel ──
local MELODIE = { 0, 2, 3, 4, 3, 2, 0, 2, 0, 2, 3, 2, 4, 3, 2, 3, 4, 4, 3, 2, 3, 4, 2, 0, 2, 3, 4, 3, 2, 0, 2, 0 }
local function trommel(k)
	sperre(true)
	P.namenAn(false)
	P.zeigeIch(false)
	P.musik(0)
	local q = P.punkt("genji")
	local a0 = q[4] * RAD
	local vx = math.sin(a0)
	local vz = math.cos(a0)
	A.rest(k, function()
		P.kameraFrei(0.7)
		sperre(false)
		P.namenAn(true)
		P.zeigeIch(true)
		P.musik(1)
		P.gruppe("genji:armL", nil)
		P.gruppe("genji:armR", nil)
		P.gruppe("genji:rumpf", nil)
	end)
	local function kam(d)
		local art = P.schirm().art
		local w = if art == "hoch" then 17 else 13.5
		P.kameraFahrt({ q[1] + vx * w, q[2] + 5.6, q[3] + vz * w }, { q[1], q[2] + (if art == "hoch" then -0.5 else if art == "quer" then 1.4 else 1.6), q[3] }, d, "Sine", if art == "hoch" then 54 else 50)
	end
	kam(1)
	local gr = P.beiGroesse(function() kam(0.2) end)
	A.rest(k, function() P.ohneGroesse(gr) end)
	local schritt = 60 / k.q.bpm / 4
	local noten = {}
	H.jedes(D.FESTLIED, function(z, t)
		H.jedes(H.zeichen(z), function(c, i)
			if c ~= "." then
				table.insert(noten, { s = t * 16 + i, don = c == "D", da = false, el = nil })
			end
		end)
	end)
	local ende = #D.FESTLIED * 16 * schritt
	local g = A.gui(k, "Trommel", 10)
	local a = P.schirm()
	local hoch = a.art == "hoch"
	local sk = if hoch then a.b / 390 else if a.art == "quer" then H.klemme(a.b / 820, 0.8, 1.1) else H.klemme(a.b / 1100, 0.75, 1.2)
	local b = a.b / sk
	local x0 = if hoch then 64 else 130
	local tempo = if hoch then 215 else 400
	local D0 = if hoch then 52 else 62
	local l = B.rahmen({ Size = P.o(b, a.h / sk), Parent = g }, { B.skaliert(sk) })
	local top = if hoch then a.h / sk - 420 else if a.art == "quer" then a.h / sk - 262 else a.h / sk - 336
	local bahn = P.E("Frame", {
		Name = "Bahn",
		Size = P.o(b, D0 + 34),
		Position = P.o(0, top),
		BackgroundColor3 = C.weiss,
		BackgroundTransparency = 0.06,
		BorderSizePixel = 0,
		ClipsDescendants = true,
		Parent = l,
	}, {
		B.verlauf(V.lack, 90),
		P.E("Frame", { Size = P.ud(1, 0, 0, 2.5), BackgroundColor3 = C.gold, BorderSizePixel = 0 }),
		P.E("Frame", { Size = P.ud(1, 0, 0, 2.5), Position = P.ud(0, 0, 1, -2.5), BackgroundColor3 = C.gold, BorderSizePixel = 0 }),
	})
	local tor = P.E("Frame", {
		Name = "Tor",
		Size = P.o(D0 + 12, D0 + 12),
		Position = P.ud(0, x0, 0.5, 0),
		AnchorPoint = MITTE,
		BackgroundColor3 = C.lack3,
		BackgroundTransparency = 0.3,
		BorderSizePixel = 0,
		Parent = bahn,
	}, { B.kreis(), B.strich(C.weiss, 4, 0, V.gold) })
	local urteil = B.text("", if hoch then 32 else 42, {
		Size = P.o(300, 50),
		Position = P.o(x0 - (if hoch then 60 else 90), top - 56),
		Font = "titel",
		TextXAlignment = "Left",
		TextColor3 = C.goldH,
		Parent = l,
	}, { B.strich(C.lack0, 3) })
	local reihe = B.text("", if hoch then 24 else 32, {
		Size = P.o(200, 40),
		Position = P.o(b - 224, top - 48),
		Font = "dick",
		TextXAlignment = "Right",
		TextColor3 = C.goldH,
		Parent = l,
	}, { B.strich(C.lack0, 3) })
	local oben = if hoch then a.oben / sk else 0
	local stand = B.balken(math.min(b - 190, 420), 18, V.jade, { Position = P.o(b / 2 - math.min(b - 190, 420) / 2, 24 + oben), Parent = l })
	local marke = P.E("Frame", {
		Size = P.o(3, 26),
		Position = P.ud(k.q.punkte / 100, 0, 0.5, 0),
		AnchorPoint = MITTE,
		BackgroundColor3 = C.goldH,
		BorderSizePixel = 0,
		ZIndex = 5,
		Parent = stand.rahmen,
	})
	local zahl = B.text("0", 30, { Size = P.o(120, 34), Position = P.o(b / 2 - 60, 46 + oben), Font = "dick", TextColor3 = C.goldH, Parent = l }, { B.strich(C.lack0, 2.5) })
	marke.ZIndex = 6
	B.kreuz(k.abbruch, { Position = P.o(b - 34, 34), Parent = l })
	local t0 = P.jetzt() + 3.4
	local punkte = 0
	local kette = 0
	local fertig = 0
	local best = 0
	local function anteil() return punkte / #noten * 100 end
	local function sag(t, f)
		urteil.Text = t
		urteil.TextColor3 = P.farbe(f)
	end
	local function schlag(don)
		if k.ende then
			return
		end
		local t = P.jetzt() - t0
		P.ton(if don then "don" else "ka")
		P.gruppe(if don then "genji:armR" else "genji:armL", { 0, 0, 0, 24, 0, 0 })
		P.spaeter(0.09, function() P.gruppe(if don then "genji:armR" else "genji:armL", nil) end)
		tor.BackgroundColor3 = P.farbe(if don then "#ff5a40" else "#4aa8ff")
		P.tween(tor, { BackgroundColor3 = C.lack3 }, 0.2)
		local n = nil
		local m = 0.125
		for _, x in ipairs(noten) do
			if x.da then
				continue
			end
			local u = math.abs(x.s * schritt - t)
			if u < m then
				m = u
				n = x
			end
			if x.s * schritt - t > 0.2 then
				break
			end
		end
		if not n then
			return
		end
		n.da = true
		fertig += 1
		if n.el then
			P.weg(n.el)
			n.el = nil
		end
		if n.don ~= don then
			kette = 0
			sag("Falsche Seite", "#ff6a4e")
		elseif m < 0.06 then
			punkte += 1
			kette += 1
			sag("Perfekt!", "#8dffcb")
			P.puff({ q[1] + vx * 3, q[2] + 4, q[3] + vz * 3 }, "gold", 6)
		else
			punkte += 0.65
			kette += 1
			sag("Gut", "#ffe9ae")
		end
		best = math.max(best, kette)
		reihe.Text = if kette > 4 then kette .. " in Folge" else ""
		stand.setze(anteil() / 100, 0.15)
		zahl.Text = tostring(math.floor(anteil()))
		if kette > 0 and kette % 25 == 0 then
			P.puff({ q[1], q[2] + 5, q[3] }, "feuer", 40)
			P.wackel(0.2, 0.3)
		end
	end
	local function kn(don, x, br)
		local h = if hoch then 150 else if a.art == "quer" then 132 else 150
		local f = if don then "#ff5a40" else "#4aa8ff"
		local s2 = B.skaliert(1)
		local t = P.E("TextButton", {
			Name = if don then "Don" else "Ka",
			Text = "",
			Size = P.o(br, h),
			Position = P.o(x, top + D0 + 50),
			BackgroundColor3 = C.weiss,
			BorderSizePixel = 0,
			AutoButtonColor = false,
			Parent = l,
		}, {
			B.ecke(26),
			B.verlauf(if don then V.rot else P.verlauf({ { 0, "#7cc4ff" }, { 0.5, "#2f7fd8" }, { 1, "#174a96" } }), 90),
			B.strich(C.weiss, 3, 0, V.gold),
			B.text(if don then "ドン" else "カッ", 58, { Size = P.ud(1, 0, 0, 70), Position = P.ud(0, 0, 0.5, -52), Font = "kanji", TextColor3 = C.papier }, { B.strich(P.farbe(H.mischfarbe(f, "#0b0710", 0.6)), 3) }),
			B.text(if don then if a.touch then "Don · Mitte" else "Don · F oder J" else if a.touch then "Ka · Rand" else "Ka · D oder K", 19, { Size = P.ud(1, 0, 0, 24), Position = P.ud(0, 0, 0.5, 22), Font = "dick" }),
			s2,
		})
		P.gedrueckt(t, function()
			schlag(don)
			P.tween(s2, { Scale = 0.94 }, 0.04)
		end, function() P.tween(s2, { Scale = 1 }, 0.12) end)
	end
	local br = math.min(300, (b - 48) / 2)
	kn(true, b / 2 - br - 10, br)
	kn(false, b / 2 + 10, br)
	A.taste(k, function(n, an)
		if an then
			if n == "F" or n == "J" or n == "Leer" then
				schlag(true)
			elseif n == "D" or n == "K" then
				schlag(false)
			end
		end
	end)
	local letzter = -17
	A.bild(k, function()
		local t = P.jetzt() - t0
		local s = math.floor(t / schritt + 0.001)
		while letzter < s do
			letzter += 1
			if letzter < 0 then
				if letzter % 4 == 0 then
					P.ton("ka", { leise = true })
					sag(tostring(-letzter / 4), "#ffe9ae")
				end
			elseif letzter < #D.FESTLIED * 16 then
				if letzter % 4 == 0 then
					P.ton("takt")
					P.gruppe("genji:rumpf", { 0, 0, 0, 4, 0, 0 })
					P.spaeter(0.1, function() P.gruppe("genji:rumpf", nil) end)
				end
				if letzter % 2 == 0 then
					P.ton("koto", { hz = D.TOENE[MELODIE[math.floor(letzter / 2) % #MELODIE + 1] + 1], leise = true })
				end
			end
		end
		for _, n in ipairs(noten) do
			local u = n.s * schritt - t
			local x = x0 + u * tempo
			if n.da or x > b + 60 then
				if x > b + 60 then
					break
				end
				continue
			end
			if not n.el then
				n.el = P.E("Frame", {
					Size = P.o(D0, D0),
					AnchorPoint = MITTE,
					BackgroundColor3 = C.weiss,
					BorderSizePixel = 0,
					ZIndex = 3,
					Parent = bahn,
				}, {
					B.kreis(),
					B.verlauf(if n.don then V.rot else P.verlauf({ { 0, "#9ad4ff" }, { 1, "#1f5fb4" } }), 60),
					B.strich(C.papier, 4),
					B.text(if n.don then "咚" else "咔", D0 * 0.5, { Size = P.ud(1, 0, 1, -2), Font = "kanji", TextColor3 = C.papier }),
				})
			end
			n.el.Position = P.ud(0, x, 0.5, 0)
			if u < -0.13 then
				n.da = true
				fertig += 1
				kette = 0
				reihe.Text = ""
				sag("Verpasst", "#c3b2cf")
				P.weg(n.el)
				n.el = nil
			end
		end
		if t > ende + 0.8 then
			local e = math.floor(anteil())
			k.punkte = e
			k.guete = if e >= 95 then 3 else if e >= 88 then 2 else 1
			A.beende(k, e >= k.q.punkte, e .. " von 100 Punkten. Du brauchst " .. k.q.punkte .. ". Längste Folge: " .. best .. ".")
		end
	end)
	while not k.ende do
		task.wait(0)
	end
	if fertig >= #noten then
		P.ton("gong")
		P.puff({ q[1], q[2] + 5, q[3] }, "gold", 60)
		task.wait(0.9)
	end
end
-- ── Yumi: Schattenpfad ── fünf Oni mit Lichtkegeln
local function schatten(k)
	local O = D.ONI
	local start = P.punkt("hain:start")
	local ziel = P.punkt("hain:ziel")
	startkreis(k, start, k.g.farbe, "Geh zum Anfang des Bambushains.")
	if k.ende then
		return
	end
	A.schleichen(k)
	k.leben = k.q.leben
	k.lebenMax = k.q.leben
	K.questAnzeige()
	local z = A.ding(k, "zielkreis", ziel)
	local sl = A.ding(k, "lichtsaeule", ziel)
	P.dingFarbe(z, "#b07cff")
	P.dingFarbe(sl, "#b07cff")
	local w = H.abbild(O.wachen, function(o, i)
		local p = o.weg[1]
		local y = P.boden(p[1], p[2], 14)
		local q = { p[1], H.oder(y, 0), p[2] }
		return {
			o = o,
			p = q,
			w = if o.blick then o.blick[1] else 0,
			zw = 0,
			n = if #o.weg > 1 then 1 else 0,
			b = 0,
			t = 0,
			ph = i,
			schau = 0,
			d = A.ding(k, "oni:" .. i + 1, q),
			l = A.ding(k, "lichtkegel", q),
		}
	end)
	local v = { wert = 0, rast = 0, t = 0, sieht = -1, ruhe = 0 }
	local g = A.gui(k, "Schatten", 8)
	local auge = B.rahmen({ Size = P.o(250, 54), Position = P.ud(0.5, 0, 1, -118), AnchorPoint = P.v2(0.5, 1), Parent = g })
	local bal = B.balken(180, 14, V.rot, { Position = P.o(60, 26), Parent = auge })
	local sagt = B.text("Ungesehen", 18, { Size = P.o(180, 20), Position = P.o(60, 2), Font = "dick", TextXAlignment = "Left", Parent = auge }, { B.strich(C.lack0, 2) })
	B.marke("目", 48, "#b07cff", { Position = P.o(0, 3), Parent = auge })
	bal.setze(0, 0)
	local function rast(i)
		local r = O.rast[i + 1]
		return { r[1], H.oder(P.boden(r[1], r[2], 14), 0), r[2] }
	end
	local erwischt = false
	A.bild(k, function(dt)
		local ich = P.ich()
		local versteckt = H.eins(O.verstecke, function(s) return H.hypot(ich[1] - s[1], ich[3] - s[2]) < 2.9 end)
		v.t -= dt
		local pruefen = v.t <= 0
		if pruefen then
			v.t = 0.08
			v.sieht = -1
		end
		if v.ruhe > 0 then
			v.ruhe -= dt
		end
		H.jedes(w, function(x, i)
			local o = x.o
			local geht = 0
			local dx = ich[1] - x.p[1]
			local dz = ich[3] - x.p[3]
			local ab = H.hypot(dx, dz)
			if ab < 9.5 and P.tempo() > 11 and not versteckt and v.ruhe <= 0 then
				if x.schau <= 0 then
					P.ton("hm")
				end
				x.schau = 1.3
				x.sw = math.atan2(dx, dz) / RAD
			end
			if x.schau > 0 then
				x.schau -= dt
			end
			if x.schau > 0 then
				x.zw = x.sw
			elseif o.blick then
				x.t -= dt
				if x.t <= 0 then
					x.t = o.pause
					x.b = (x.b + 1) % #o.blick
				end
				x.zw = o.blick[x.b + 1]
			else
				local q = o.weg[x.n + 1]
				local ex = q[1] - x.p[1]
				local ez = q[2] - x.p[3]
				local e = H.hypot(ex, ez)
				if x.t > 0 then
					x.t -= dt
					if x.t <= 0 then
						x.n = 1 - x.n
					end
				elseif e < 0.3 then
					x.t = o.pause
				else
					x.zw = math.atan2(ex, ez) / RAD
					local wd = math.abs(H.rest(x.zw - x.w + 180, 360) - 180)
					if wd < 40 then
						geht = 1
						local s = math.min(e, o.tempo * dt)
						x.p[1] += ex / e * s
						x.p[3] += ez / e * s
					end
				end
			end
			local dw = H.rest(x.zw - x.w + 180, 360) - 180
			x.w += H.klemme(dw, -150 * dt, 150 * dt)
			if geht > 0 then
				x.ph += dt * o.tempo * 0.62
			end
			if pruefen then
				local y = P.boden(x.p[1], x.p[3], x.p[2] + 4)
				if y ~= nil then
					x.zy = y
				end
			end
			x.p[2] += (H.oder(x.zy, x.p[2]) - x.p[2]) * math.min(1, dt * 8)
			P.dingSetze(x.d, x.p, 0, x.w, 0)
			P.dingSetze(x.l, { x.p[1], x.p[2] + 0.32, x.p[3] }, 0, x.w, 0)
			local sw = math.sin(x.ph) * 30 * geht
			P.dingGruppe(x.d, "oni:beinL", { 0, 0, 0, sw, 0, 0 })
			P.dingGruppe(x.d, "oni:beinR", { 0, 0, 0, -sw, 0, 0 })
			if pruefen and not versteckt and v.ruhe <= 0 and ab < O.weite and ab > 0.1 and math.abs(ich[2] - x.p[2]) < 7 then
				local wi = math.abs(H.rest(math.atan2(dx, dz) / RAD - x.w + 180, 360) - 180)
				if (wi < O.winkel or ab < 2.4) and P.sicht({ x.p[1], x.p[2] + 4.6, x.p[3] }, { ich[1], ich[2] + 2.6, ich[3] }) then
					v.sieht = i
				end
			end
			P.dingFarbe(x.l, if v.sieht == i then "#ff4030" else "#ff9a3a")
		end)
		v.wert = H.klemme(v.wert + (if v.sieht >= 0 then dt * 2.3 else -dt * 0.9), 0, 1)
		bal.setze(v.wert, 0.06)
		sagt.Text = if v.sieht >= 0 then "Entdeckt!" else if versteckt then "Versteckt" else "Ungesehen"
		sagt.TextColor3 = if v.sieht >= 0 then C.rot else if versteckt then C.jade else C.papier
		if v.wert >= 1 then
			erwischt = true
		end
		H.jedes(O.rast, function(r, i)
			if i > v.rast and H.hypot(ich[1] - r[1], ich[3] - r[2]) < 6 then
				v.rast = i
				K.hinweis("Rastplatz erreicht. Hier machst du weiter, wenn man dich erwischt.", "#8dffcb")
				P.ton("glitzer")
			end
		end)
		if H.flach(ich, ziel) < 5 then
			A.beende(k, true)
		end
	end)
	while not k.ende do
		task.wait(0)
		if erwischt and not k.ende then
			sperre(true)
			P.ton("entdeckt")
			P.wackel(0.4, 0.5)
			K.blitz("#d8352a", 0.5, 0.6)
			k.leben -= 1
			K.questWerte()
			task.wait(0.5)
			if k.leben <= 0 then
				A.beende(k, false, "Die Oni haben dich dreimal erwischt. Schleich noch leiser!")
				K.tueren(true, "狐")
				P.versetze(rast(0), -90)
			else
				K.tueren(true, "狐")
				P.versetze(rast(v.rast), -90)
			end
			erwischt = false
			v.wert = 0
			v.ruhe = 2.2
			task.wait(0.15)
			K.tueren(false)
			sperre(false)
		end
	end
end

return {
	daecher = daecher,
	iaido = iaido,
	fische = fische,
	trommel = trommel,
	schatten = schatten,
}
`,

'Gemeinsam/Kern/Raetsel': `-- Fünf Rätsel: Laternenlied, Klansiegel, Wasserlauf, Glockengedicht, lügende Masken
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local R = require(script.Parent.Denken)
local B = require(script.Parent.Teile)
local K = require(script.Parent.Kopf)
local A = require(script.Parent.Aufgabe)
local M_Sitzung = require(script.Parent.Sitzung)
local sperre = M_Sitzung.sperre

local C = B.C
local V = B.V
local MITTE = P.v2(0.5, 0.5)
-- Tafel für ein Rätsel über der Welt; bau(tafel, art) zeichnet den Inhalt, Ergebnis hat neu()
local function brett(k, titel, kanji, masse, bau)
	local g = A.gui(k, "Raetsel", 12)
	local z = { t = nil }
	P.fange(g)
	sperre(true)
	A.rest(k, function() sperre(false) end)
	local grund = P.E("Frame", { Size = P.ud(1, 0, 1, 0), BackgroundColor3 = C.lack0, BackgroundTransparency = 1, BorderSizePixel = 0, Parent = g })
	P.tween(grund, { BackgroundTransparency = 0.42 }, 0.3)
	local erst = true
	z.neu = function()
		local a = P.schirm()
		local m = if a.art == "hoch" then masse.hoch else if a.art == "quer" then masse.quer else masse.gross
		local s = math.min(a.b * 0.96 / m[1], (a.h - 12) / (m[2] + 46), 1.25)
		local sk = B.skaliert(if erst then s * 0.8 else s)
		if z.t then
			P.weg(z.t)
		end
		z.t = B.tafel(m[1], m[2], { Position = P.ud(0.5, 0, 0.5, 14 * s), AnchorPoint = MITTE, Parent = g }, {
			sk,
			B.titelschild(titel, kanji, math.min(m[1] - 88, 560), if a.art == "hoch" then { Position = P.ud(0.5, -18, 0, -30) } else {}),
		})
		B.kreuz(k.abbruch, {
			Position = if a.art == "hoch" then P.ud(1, -24, 0, 0) else P.ud(1, -6, 0, 4),
			Size = if a.art == "quer" then P.o(58, 58) else P.o(48, 48),
			ZIndex = 14,
			Parent = z.t,
		})
		bau(z.t, a.art)
		if erst then
			erst = false
			P.ton("auf")
			P.tween(sk, { Scale = s }, 0.34, "Back")
		end
	end
	local h = P.beiGroesse(z.neu)
	A.rest(k, function() P.ohneGroesse(h) end)
	return z
end
-- Unsichtbare Tippfläche über einem Ort in der Welt (feste Kamera)
local function tippfeld(k, g, p, d, taste, fn)
	local t = P.E("TextButton", {
		Name = "Tippfeld " .. taste,
		Text = "",
		Size = P.o(d, d),
		AnchorPoint = MITTE,
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		AutoButtonColor = false,
		Parent = g,
	}, { if P.schirm().touch then false else B.text(taste, 22, {
			Size = P.o(34, 34),
			Position = P.ud(0.5, 0, 1, -4),
			AnchorPoint = P.v2(0.5, 0),
			Font = "dick",
			TextColor3 = C.goldH,
		}, { B.strich(C.lack0, 2.5) }) })
	local function lage()
		local q = P.aufSchirm(p)
		t.Position = P.o(q[1], q[2])
	end
	lage()
	A.bild(k, lage)
	P.klick(t, fn)
	return t
end
-- ── Akari: Das Lied der Laternen ──
local function lied(k)
	sperre(true)
	A.rest(k, function()
		P.kameraFrei(0.7)
		sperre(false)
		P.zeigeIch(true)
		P.namenAn(true)
		for i = 0, 4 do
			P.licht(8 + i, 0.5)
		end
	end)
	P.zeigeIch(false)
	P.namenAn(false)
	local m = P.punkt("lied")
	local orte = H.reihe(5, function(i) return P.punkt("lied" .. i + 1) end)
	local mx = 0
	local mz = 0
	for _, o in ipairs(orte) do
		mx += o[1] / 5
		mz += o[3] / 5
	end
	local dx = m[1] - mx
	local dz = m[3] - mz
	local l = H.hypot(dx, dz)
	local function kam(d)
		local a = P.schirm()
		local hoch = a.art == "hoch"
		local f = if hoch then 80 else 50
		local w = if hoch then 1.9 + 8.7 / (math.tan(f * 0.008727) * a.b / a.h) else 13.5
		P.kameraFahrt({ mx + dx / l * w, m[2] + (if hoch then 8.4 else 6.4), mz + dz / l * w }, { mx, m[2] + (if hoch then 1 else 3), mz }, d, "Sine", f)
	end
	kam(1.1)
	for i = 0, 4 do
		P.licht(8 + i, 0.12)
	end
	local g = A.gui(k, "Lied", 10)
	k.leben = k.q.leben
	k.lebenMax = k.q.leben
	k.zahl = 0
	k.ziel = k.q.runden
	local folge = R.liedFolge(k.saat, k.q.start + k.q.runden)
	local eingabe = nil
	B.schleier(190, { Parent = g })
	local kopf = B.goldtext("", 52, { Size = P.ud(1, 0, 0, 60), Position = P.ud(0, 0, 0, 34), Parent = g })
	local stand = B.rahmen({ Size = P.ud(1, 0, 0, 30), Position = P.ud(0, 0, 0, 98), Parent = g }, { B.liste(12, { quer = true, x = "Center", y = "Center" }) })
	local kreuz = B.kreuz(k.abbruch, { Position = P.ud(1, -40, 0, 40), Parent = g })
	-- Hochkant auf dem Handy: fünf große Laternenknöpfe für den Daumen
	local glut = {}
	local function spiel(i, d)
		local o = orte[i + 1]
		if #glut > 0 then
			local x = glut[i + 1]
			x.BackgroundTransparency = 0
			P.tween(x, { BackgroundTransparency = 1 }, d + 0.25, "Quad", "In")
		end
		P.licht(8 + i, 1.7)
		P.ton("koto", { hz = D.TOENE[i + 1] })
		P.puff({ o[1], o[2] + 4, o[3] }, "stern", 6, D.LATERNENFARBEN[i + 1])
		P.puff({ o[1], o[2] + 4, o[3] }, "gold", 8, D.LATERNENFARBEN[i + 1])
		P.spaeter(d, function()
			if not k.ende then
				P.licht(8 + i, 0.12)
			end
		end)
	end
	local function tipp(i)
		if eingabe == nil or k.ende then
			return
		end
		spiel(i, 0.28)
		table.insert(eingabe, i)
	end
	local function reihe()
		local alt = P.kind(g, "Reihe")
		local a = P.schirm()
		if alt then
			P.weg(alt)
		end
		glut = {}
		if a.art ~= "hoch" then
			return
		end
		local b = math.min(78, (a.b - 60) / 5)
		local r = B.rahmen({ Name = "Reihe", Size = P.ud(1, 0, 0, 110), Position = P.ud(0, 0, 1, -44), AnchorPoint = P.v2(0, 1), Parent = g }, { B.liste(9, { quer = true, x = "Center", y = "Center" }) })
		for i = 0, 4 do
			local f = D.LATERNENFARBEN[i + 1]
			local x = P.E("Frame", {
				Size = P.ud(1, 0, 1, 0),
				BackgroundColor3 = P.farbe(H.mischfarbe(f, "#ffffff", 0.35)),
				BackgroundTransparency = 1,
				BorderSizePixel = 0,
				ZIndex = 3,
			}, { B.ecke(18) })
			local sk = B.skaliert(1)
			local kn = P.E("TextButton", {
				Name = "Laterne " .. i + 1,
				Text = "",
				Size = P.o(b, 104),
				BackgroundColor3 = P.farbe(H.mischfarbe(f, "#0b0710", 0.35)),
				BorderSizePixel = 0,
				AutoButtonColor = false,
				LayoutOrder = i,
				Parent = r,
			}, {
				B.ecke(18),
				B.strich(C.weiss, 2.5, 0, V.gold),
				P.E("Frame", {
					Size = P.ud(1, -14, 1, -14),
					Position = P.ud(0.5, 0, 0.5, 0),
					AnchorPoint = MITTE,
					BackgroundColor3 = P.farbe(f),
					BackgroundTransparency = 0.25,
					BorderSizePixel = 0,
				}, { B.ecke(12) }),
				x,
				sk,
			})
			table.insert(glut, x)
			P.gedrueckt(kn, function()
				P.tween(sk, { Scale = 0.93 }, 0.05)
				tipp(i)
			end, function() P.tween(sk, { Scale = 1 }, 0.15, "Back") end)
		end
	end
	reihe()
	local gr = P.beiGroesse(function()
		kam(0.3)
		reihe()
	end)
	A.rest(k, function() P.ohneGroesse(gr) end)
	H.jedes(orte, function(o, i)
		tippfeld(k, g, { o[1], o[2] + 3.6, o[3] }, if P.schirm().art == "hoch" then 62 else 104, tostring(i + 1), function() tipp(i) end)
	end)
	A.taste(k, function(n, an)
		if an then
			for i = 0, 4 do
				if n == tostring(i + 1) then
					tipp(i)
				end
			end
		end
	end)
	local function punkte(n, voll)
		P.leere(stand)
		for i = 0, n - 1 do
			B.rahmen({ Size = P.o(18, 18), LayoutOrder = i, Parent = stand }, { B.raute(12, if i < voll then C.goldH else C.lack3, { Position = P.o(9, 9) }) })
		end
	end
	A.warte(k, 1.4)
	for r = 0, k.q.runden - 1 do
		if k.ende then
			break
		end
		local n = k.q.start + r
		local d = 0.56 - r * 0.055
		local gut = false
		while not gut and not k.ende do
			kopf.Text = "Hör gut zu …"
			punkte(n, 0)
			A.warte(k, 0.7)
			for i = 0, n - 1 do
				if k.ende then
					break
				end
				spiel(folge[i + 1], d * 0.8)
				punkte(n, i + 1)
				A.warte(k, d)
			end
			A.warte(k, 0.25)
			kopf.Text = "Jetzt du!"
			punkte(n, 0)
			eingabe = {}
			local falsch = false
			local still = 0
			local da = 0
			while not k.ende and not falsch and da < n do
				still += task.wait(0)
				if #eingabe > da then
					still = 0
					if eingabe[da + 1] ~= folge[da + 1] then
						falsch = true
					else
						da += 1
						punkte(n, da)
					end
				end
				if still > 9 then
					falsch = true
				end
			end
			eingabe = nil
			if k.ende then
				break
			end
			if falsch then
				k.leben -= 1
				P.ton("falsch")
				P.wackel(0.25, 0.3)
				K.blitz("#d8352a", 0.35, 0.5)
				kopf.Text = if k.leben > 0 then "Fast! Hör noch einmal zu." else "Die Laternen verstummen."
				A.warte(k, 1.3)
				if k.leben <= 0 then
					A.beende(k, false, "Das Lied ist dir entglitten. Versuch es noch einmal!")
				end
			else
				gut = true
			end
		end
		if k.ende then
			break
		end
		k.zahl = r + 1
		P.ton("richtig")
		kopf.Text = if r == k.q.runden - 1 then "Wunderschön!" else "Richtig!"
		for i = 0, 4 do
			P.licht(8 + i, 1.5)
			P.puff({ orte[i + 1][1], orte[i + 1][2] + 5, orte[i + 1][3] }, "gold", 10, D.LATERNENFARBEN[i + 1])
		end
		A.warte(k, 0.8)
		for i = 0, 4 do
			P.licht(8 + i, 0.12)
		end
		A.warte(k, 0.3)
	end
	if P.lebt(kreuz) then
		kreuz.Visible = false
	end
	A.beende(k, true)
	task.wait(0.1)
end
-- ── Hayato: Siegel der Klans ── vier Ringe, jeder nimmt einen anderen mit
local function siegel(k)
	local zaehle, neu, zug
	local r = R.siegelStart(k.saat)
	local zuege = {}
	local dreh = H.abbild(r, function(x) return x * 45 end)
	local ringe = {}
	local fertig = false
	local FARBE = { "#e8c46a", "#ff6a4e", "#8fb4ff", "#6fe8b4" }
	local zahl = nil
	function zaehle()
		if P.lebt(zahl) then
			zahl.Text = "Noch " .. k.q.zuege - #zuege .. " Züge"
		end
	end
	function neu(laut)
		if fertig then
			return
		end
		r = R.siegelStart(k.saat)
		zuege = {}
		dreh = H.abbild(r, function(x) return x * 45 end)
		H.jedes(ringe, function(x, i) P.tween(x, { Rotation = dreh[i + 1] }, 0.5, "Back") end)
		zaehle()
		P.ton("kette")
		if laut then
			K.hinweis("Die Truhe hat sich zurückgesetzt.", "#ff6a4e")
		end
	end
	function zug(i)
		if fertig or k.ende then
			return
		end
		local q = D.KLANRINGE.kopplung[i + 1]
		r = R.siegelZug(r, i)
		table.insert(zuege, i)
		dreh[i + 1] += 45
		dreh[q[1] + 1] += 45 * q[2]
		P.tween(ringe[i + 1], { Rotation = dreh[i + 1] }, 0.28, "Back")
		P.tween(ringe[q[1] + 1], { Rotation = dreh[q[1] + 1] }, 0.28, "Back")
		P.ton("ring", { stufe = i })
		zaehle()
		if R.siegelOffen(r) then
			fertig = true
			k.werte = { zuege = zuege }
		elseif #zuege >= k.q.zuege then
			neu(true)
		end
	end
	local b = brett(k, "Siegel der Klans", "封", { gross = { 900, 540 }, quer = { 820, 420 }, hoch = { 390, 730 } }, function(t, art)
		local hoch = art == "hoch"
		local quer = art == "quer"
		local d = if hoch then 340 else if quer then 350 else 440
		local m = B.rahmen({ Size = P.o(d, d), Position = if hoch then P.o(25, 52) else P.o(34, if quer then 44 else 60), Parent = t })
		ringe = {}
		B.schein(d * 1.06, C.gold, 0.035, { Position = P.ud(0.5, 0, 0.5, 0), Parent = m })
		for i = 0, 3 do
			local g = d * (1 - i * 0.215)
			local f = P.farbe(FARBE[i + 1])
			local ri = P.E("Frame", {
				Name = "Ring " .. i + 1,
				Size = P.o(g, g),
				Position = P.ud(0.5, 0, 0.5, 0),
				AnchorPoint = MITTE,
				Rotation = dreh[i + 1],
				BackgroundColor3 = C.weiss,
				BorderSizePixel = 0,
				ZIndex = 2 + i,
				Parent = m,
			}, { B.kreis(), B.verlauf(if i % 2 == 0 then V.dunkel else V.lack, 60), B.strich(C.weiss, 2.5, 0, V.gold, 45) })
			for j = 0, 7 do
				local a = j * 0.7854
				local q = g / 2 - d * 0.052
				P.E("Frame", {
					Size = P.o(if j % 2 == 0 then 5 else 3, d * 0.05),
					Position = P.ud(0.5, math.sin(a) * q, 0.5, -math.cos(a) * q),
					AnchorPoint = MITTE,
					Rotation = j * 45,
					BackgroundColor3 = C.gold,
					BackgroundTransparency = 0.55,
					BorderSizePixel = 0,
					Parent = ri,
				})
			end
			B.rahmen({ Size = P.o(d * 0.1, d * 0.1), Position = P.ud(0.5, 0, 0, d * 0.053), AnchorPoint = MITTE, ZIndex = 3, Parent = ri }, {
				B.schein(d * 0.15, f, 0.1, { Position = P.ud(0.5, 0, 0.5, 0) }),
				B.raute(d * 0.062, f, { Position = P.ud(0.5, 0, 0.5, 0) }),
				B.raute(d * 0.03, C.weiss, { Position = P.ud(0.5, 0, 0.5, 0) }),
			})
			table.insert(ringe, ri)
		end
		P.E("Frame", {
			Size = P.o(d * 0.13, d * 0.13),
			Position = P.ud(0.5, 0, 0.5, 0),
			AnchorPoint = MITTE,
			BackgroundColor3 = C.weiss,
			BorderSizePixel = 0,
			ZIndex = 9,
			Parent = m,
		}, {
			B.kreis(),
			B.verlauf(V.goldRuhig, 60),
			B.text("封", d * 0.1, { Size = P.ud(1, 0, 1, 0), Font = "kanji", TextColor3 = C.rotD }),
		})
		for _, y in ipairs({ 0, 1 }) do
			B.raute(if y == 0 then 24 else 12, if y == 0 then C.weiss else C.rot, { Position = P.ud(0.5, 0, 0, -12), ZIndex = 10, Parent = m }, if y == 0 then V.gold else nil)
		end
		local s = B.rahmen({
			Size = if hoch then P.o(346, 260) else P.o(380, if quer then 350 else 430),
			Position = if hoch then P.o(22, 412) else P.ud(1, -412, 0, if quer then 48 else 66),
			Parent = t,
		}, { B.liste(if quer then 6 else 9) })
		if not hoch then
			B.text("Bring alle vier Goldmarken nach oben. Jeder Ring nimmt einen anderen mit!", 20, {
				Size = P.ud(1, 0, 0, if quer then 46 else 56),
				TextWrapped = true,
				TextXAlignment = "Left",
				TextColor3 = C.grau,
				LayoutOrder = 0,
				Parent = s,
			})
		end
		for i = 0, 3 do
			local ko = D.KLANRINGE.kopplung[i + 1]
			local z = D.KLANRINGE.zeichen
			local h = if hoch then 52 else if quer then 55 else 62
			B.knopf("", if hoch then 346 else 380, h, "dunkel", function() zug(i) end, { LayoutOrder = 1 + i, Parent = s }, {
				B.marke(z[i + 1], h - 18, FARBE[i + 1], { Position = P.o(9, 6), ZIndex = 4 }),
				B.text("rechts", 20, {
					Size = P.o(80, h - 6),
					Position = P.o(h + 2, 0),
					Font = "dick",
					TextColor3 = C.goldH,
					TextXAlignment = "Left",
					ZIndex = 4,
				}),
				B.text("und", if quer then 20 else 17, { Size = P.o(50, h - 6), Position = P.o(h + 74, 0), TextColor3 = C.grau, ZIndex = 4 }),
				B.marke(z[ko[1] + 1], h - 18, FARBE[ko[1] + 1], { Position = P.o(h + 128, 6), ZIndex = 4 }),
				B.text(if ko[2] > 0 then "rechts" else "links", 20, {
					Size = P.o(80, h - 6),
					Position = P.o(h * 2 + 122, 0),
					Font = "dick",
					TextColor3 = C.goldH,
					TextXAlignment = "Left",
					ZIndex = 4,
				}),
			})
		end
		local u = B.rahmen({ Size = P.ud(1, 0, 0, if quer then 55 else 48), LayoutOrder = 6, Parent = s })
		zahl = B.text("", 20, { Size = P.ud(0.5, 0, 1, 0), Font = "dick", TextXAlignment = "Left", TextColor3 = C.goldH, Parent = u })
		B.knopf("Von vorn", 150, if quer then 55 else 48, "rot", function() neu(false) end, { Position = P.ud(1, 0, 0, 0), AnchorPoint = P.v2(1, 0), Parent = u, _gross = 20 })
		zaehle()
	end)



	while not k.ende and not fertig do
		task.wait(0)
	end
	if not k.ende then
		P.ton("kette")
		task.wait(0.3)
		P.ton("gong")
		K.blitz("#ffd27a", 0.5, 0.6)
		H.jedes(ringe, function(x, i) P.tween(x, { Rotation = dreh[i + 1] + (if i % 2 == 0 then 360 else -360) }, 1.1, "Quart") end)
		task.wait(1.2)
	end
	if b.t then
		A.beende(k, true)
	end
	task.wait(0)
end
-- ── Nami: Der Lauf des Wassers ──
local function wasser(k)
	local dreheRohr
	local z = R.wasserFeld(k.saat)
	local N = R.N
	local fertig = false
	local rohre = {}
	local lauf = R.wasserLauf(z)
	local uhr = nil
	local balken = nil
	local dreh = H.abbild(z, function(c) return c.dreh * 90 end)
	k.zeit = k.q.zeit
	k.dauer = k.q.zeit
	local function faerbe()
		H.jedes(rohre, function(x, i)
			local an = lauf.voll[i + 1] >= 0
			if x.an ~= an then
				x.an = an
				for _, s in ipairs(x.teile) do
					P.tween(s, { BackgroundColor3 = P.farbe(if an then "#4ff0ff" else "#5d6f58") }, 0.22 + (if an then lauf.voll[i + 1] * 0.02 else 0))
				end
				x.glanz.Visible = an
			end
		end)
	end
	local function nass()
		local n = 0
		for _, x in ipairs(lauf.voll) do
			if x >= 0 then
				n += 1
			end
		end
		return n
	end
	function dreheRohr(i)
		if fertig or k.ende then
			return
		end
		z[i + 1].dreh = H.rest(z[i + 1].dreh + 1, 4)
		dreh[i + 1] += 90
		P.tween(rohre[i + 1].d, { Rotation = dreh[i + 1] }, 0.18, "Back")
		P.ton("rohr")
		local vor = nass()
		lauf = R.wasserLauf(z)
		faerbe()
		if nass() > vor then
			P.ton("wasser")
		end
		if lauf.ziel then
			fertig = true
			k.werte = { dreh = H.abbild(z, function(c) return c.dreh end) }
		end
	end
	local b = brett(k, "Der Lauf des Wassers", "水", { gross = { 900, 560 }, quer = { 820, 430 }, hoch = { 390, 590 } }, function(t, art)
		local hoch = art == "hoch"
		local quer = art == "quer"
		local zg = if hoch then 57 else if quer then 66 else 88
		local ab = if hoch then 4 else 5
		local mk = if hoch then 27 else zg * 0.62
		local g = N * zg + (N - 1) * ab
		local x0 = if hoch then (390 - g) / 2 else 78
		local y0 = if hoch then 150 else if quer then 42 else 50
		rohre = {}
		local m = P.E("Frame", {
			Size = P.o(g + 16, g + 16),
			Position = P.o(x0 - 8, y0 - 8),
			BackgroundColor3 = C.lack0,
			BorderSizePixel = 0,
			Parent = t,
		}, { B.ecke(12), B.strich(C.gold, 1.5, 0.4) })
		local function ende(zeichen, x, y, f) B.marke(zeichen, mk, f, { Position = P.o(x, y), Parent = t }) end
		ende("源", x0 - mk - (if hoch then 10 else 12), y0 + (zg - mk) / 2, "#4ff0ff")
		ende("泉", x0 + g + (if hoch then 10 else 12), y0 + g - (zg + mk) / 2, "#38f0a8")
		H.jedes(z, function(c, i)
			local x = i % N
			local y = math.floor(i / N)
			local kn = P.E("TextButton", {
				Name = "Rohr " .. i + 1,
				Text = "",
				Size = P.o(zg, zg),
				Position = P.o(8 + x * (zg + ab), 8 + y * (zg + ab)),
				BackgroundColor3 = C.weiss,
				BorderSizePixel = 0,
				AutoButtonColor = false,
				Parent = m,
			}, { B.ecke(9), B.verlauf(V.dunkel, 90), B.strich(C.lack3, 1.5) })
			local d = B.rahmen({
				Name = "Rohr",
				Size = P.ud(1, 0, 1, 0),
				Position = P.ud(0.5, 0, 0.5, 0),
				AnchorPoint = MITTE,
				Rotation = dreh[i + 1],
				Parent = kn,
			})
			local teile = {}
			local w = zg * 0.3
			local gruen = P.farbe("#5d6f58")
			local glanz = B.schein(zg * 0.9, P.farbe("#4ff0ff"), 0.05, { Position = P.ud(0.5, 0, 0.5, 0), Visible = false, Parent = d })
			H.jedes(H.feld(R.ROHR, c.art), function(an, q)
				if not an then
					return
				end
				local s = P.E("Frame", {
					Size = if q % 2 == 0 then P.o(w, zg * 0.5 + 2) else P.o(zg * 0.5 + 2, w),
					Position = if q == 0 then P.ud(0.5, 0, 0, 0) else if q == 1 then P.ud(1, 0, 0.5, 0) else if q == 2 then P.ud(0.5, 0, 1, 0) else P.ud(0, 0, 0.5, 0),
					AnchorPoint = if q == 0 then P.v2(0.5, 0) else if q == 1 then P.v2(1, 0.5) else if q == 2 then P.v2(0.5, 1) else P.v2(0, 0.5),
					BackgroundColor3 = gruen,
					BorderSizePixel = 0,
					ZIndex = 2,
					Parent = d,
				}, { B.verlauf(P.verlauf({ { 0, "#8f8f8f" }, { 0.45, "#ffffff" }, { 1, "#7a7a7a" } }), if q % 2 == 0 then 0 else 90) })
				table.insert(teile, s)
				P.E("Frame", {
					Size = if q % 2 == 0 then P.o(w + 6, 6) else P.o(6, w + 6),
					Position = if q == 0 then P.ud(0.5, 0, 0, zg * 0.1) else if q == 1 then P.ud(1, -zg * 0.1, 0.5, 0) else if q == 2 then P.ud(0.5, 0, 1, -zg * 0.1) else P.ud(0, zg * 0.1, 0.5, 0),
					AnchorPoint = MITTE,
					BackgroundColor3 = C.goldD,
					BorderSizePixel = 0,
					ZIndex = 3,
					Parent = d,
				}, { B.ecke(2) })
			end)
			local kn2 = P.E("Frame", {
				Size = P.o(w + 4, w + 4),
				Position = P.ud(0.5, 0, 0.5, 0),
				AnchorPoint = MITTE,
				BackgroundColor3 = gruen,
				BorderSizePixel = 0,
				ZIndex = 4,
				Parent = d,
			}, { B.kreis() })
			table.insert(teile, kn2)
			table.insert(rohre, { d = d, teile = teile, glanz = glanz, an = false })
			P.klick(kn, function() dreheRohr(i) end)
		end)
		faerbe()
		local s = B.rahmen({
			Size = if hoch then P.o(346, 92) else P.o(if quer then 260 else 270, 330),
			Position = if hoch then P.o(22, 46) else P.ud(1, if quer then -290 else -300, 0, 60),
			Parent = t,
		}, { B.liste(8) })
		local satz = "Tippe auf die Rohre, bis das Wasser von der Quelle 源 bis zum Brunnen 泉 fließt."
		if hoch then
			B.text(satz, 19, { Size = P.o(330, 64), Position = P.o(30, y0 + g + 28), TextWrapped = true, TextColor3 = C.grau, Parent = t })
		else
			B.text(satz, if quer then 21 else 20, {
				Size = P.ud(1, 0, 0, if quer then 104 else 84),
				TextWrapped = true,
				TextXAlignment = "Left",
				TextYAlignment = "Top",
				TextColor3 = C.grau,
				LayoutOrder = 1,
				Parent = s,
			})
		end
		uhr = B.text(H.uhr(k.zeit), if hoch then 38 else 56, {
			Size = P.ud(1, 0, 0, if hoch then 42 else 60),
			Font = "dick",
			TextColor3 = C.goldH,
			TextXAlignment = if hoch then "Center" else "Left",
			LayoutOrder = 2,
			Parent = s,
		})
		balken = B.balken(if hoch then 340 else 250, 14, V.goldRuhig, { LayoutOrder = 3, Position = P.o(3, 0) })
		balken.rahmen.Parent = s
	end)


	local sek = 0
	while not k.ende and not fertig do
		k.zeit -= task.wait(0)
		if P.lebt(uhr) then
			uhr.Text = H.uhr(k.zeit)
			uhr.TextColor3 = if k.zeit < 15 then C.rot else C.goldH
			balken.setze(k.zeit / k.dauer, 0.1)
		end
		if k.zeit < 10 and math.ceil(k.zeit) ~= sek then
			sek = math.ceil(k.zeit)
			P.ton("uhrtick")
		end
		if k.zeit <= 0 then
			A.beende(k, false, "Die Quelle ist versiegt. Versuch es noch einmal!")
		end
	end
	if not k.ende then
		P.ton("strom")
		K.blitz("#4ff0ff", 0.4, 0.7)
		task.wait(1)
	end
	if b.t then
		A.beende(k, true)
	end
	task.wait(0)
end
-- ── Genji: Fünf Glocken ── das Gedicht verrät die Reihenfolge
local function gedicht(k)
	local lebenZeigen
	local text = R.gedicht(k.saat)
	local orte = H.reihe(5, function(i) return P.punkt("glocke" .. i + 1) end)
	local v = P.punkt("glocken")
	sperre(true)
	P.zeigeIch(false)
	P.namenAn(false)
	A.rest(k, function()
		P.kameraFrei(0.7)
		sperre(false)
		P.zeigeIch(true)
		P.namenAn(true)
		for i = 0, 4 do
			P.gruppe("glocke:" .. i + 1, nil)
		end
	end)
	-- Kamera: alle fünf Glocken neben der Rolle. Hochkant folgt sie der Glocke, die gerade klingt.
	local m = orte[3]
	local dx = v[1] - m[1]
	local dz = v[3] - m[3]
	local l = H.hypot(dx, dz)
	local rx = dz / l
	local rz = -dx / l
	local blick = 0
	local function breite()
		local a = P.schirm()
		return if a.art == "quer" then 352 * H.klemme(a.h / 390, 0.85, 1.2) else 436 * H.klemme(math.min(a.h / 640, a.b / 1080), 0.6, 1.15)
	end
	local function kam(d)
		local a = P.schirm()
		local hoch = a.art == "hoch"
		local v = a.b / a.h * 0.975
		local frei = 1 - breite() / a.b
		local w = if hoch then 17 else H.klemme(22 / frei / v, 15, 24)
		local s = if hoch then blick else (1 - frei) / 2 * w * v
		P.kameraFahrt({ m[1] + dx / l * w + rx * s, m[2] + 2.2, m[3] + dz / l * w + rz * s }, { m[1] + rx * s, m[2] + (if hoch then 0.9 else 0.4), m[3] + rz * s }, d, "Sine", if hoch then 58 else 52)
	end
	kam(1.1)
	k.leben = k.q.versuche
	k.lebenMax = k.q.versuche
	local g = A.gui(k, "Gedicht", 10)
	local folge = {}
	local schwung = H.reihe(5, function() return 0 end)
	local frei = false
	local marken = {}
	local leben = nil
	local function rolle()
		local a = P.schirm()
		local hoch = a.art == "hoch"
		local quer = a.art == "quer"
		local klein = hoch or quer
		local s = if hoch then a.b / 390 else if quer then H.klemme(a.h / 390, 0.85, 1.2) else H.klemme(math.min(a.h / 640, a.b / 1080), 0.6, 1.15)
		local alt = P.kind(g, "Rolle")
		if alt then
			P.weg(alt)
		end
		local r = P.E("Frame", {
			Name = "Rolle",
			Size = P.o(if hoch then 340 else if quer then 316 else 400, if hoch then 268 else if quer then 334 else 360),
			Position = if hoch then P.ud(0.5, 0, 0, 66) else P.ud(1, -34 * s, 0.5, 0),
			AnchorPoint = if hoch then P.v2(0.5, 0) else P.v2(1, 0.5),
			BackgroundColor3 = C.weiss,
			BorderSizePixel = 0,
			Parent = g,
		}, { B.ecke(8), B.verlauf(V.papier, 90), B.strich(C.goldD, 2), B.skaliert(s) })
		for _, y in ipairs({ 0, 1 }) do
			P.E("Frame", {
				Size = P.ud(1, 30, 0, 18),
				Position = P.ud(0.5, 0, y, 0),
				AnchorPoint = MITTE,
				BackgroundColor3 = C.weiss,
				BorderSizePixel = 0,
				Parent = r,
			}, { B.kreis(), B.verlauf(V.lackRot, 90), B.strich(C.weiss, 2, 0, V.gold) })
		end
		local zh = if hoch then 42 else if quer then 56 else 54
		B.text("Das Glockengedicht", if klein then 27 else 30, {
			Size = P.ud(1, -20, 0, 34),
			Position = P.o(10, if klein then 14 else 22),
			Font = "titel",
			TextColor3 = C.rotD,
			Parent = r,
		})
		H.jedes(text.zeilen, function(z, i)
			B.text(z, if klein then 18 else 20, {
				Size = P.ud(1, -28, 0, zh),
				Position = P.o(14, (if klein then 50 else 64) + i * zh),
				TextWrapped = true,
				TextColor3 = P.farbe("#3a2230"),
				Parent = r,
			})
		end)
		leben = B.rahmen({ Size = P.ud(1, 0, 0, 24), Position = P.ud(0, 0, 1, -40), Parent = r }, { B.liste(8, { quer = true, x = "Center", y = "Center" }) })
		lebenZeigen()
	end
	function lebenZeigen()
		if not P.lebt(leben) then
			return
		end
		P.leere(leben)
		for i = 0, k.lebenMax - 1 do
			B.rahmen({ Size = P.o(20, 20), LayoutOrder = i, Parent = leben }, { B.raute(13, if i < k.leben then C.rot else P.farbe("#c9b48e"), { Position = P.o(10, 10) }) })
		end
	end
	B.kreuz(k.abbruch, {
		Position = if P.schirm().art == "hoch" then P.ud(1, -34, 0, 32) else P.ud(0, 40, 0, 40 + P.schirm().oben),
		Parent = g,
	})
	A.bild(k, function(dt)
		for i = 0, 4 do
			schwung[i + 1] = math.max(0, schwung[i + 1] - dt * 0.5)
			P.gruppe("glocke:" .. i + 1, { 0, 0, 0, math.sin(P.jetzt() * 7) * 22 * schwung[i + 1], 0, 0 })
		end
	end)
	-- Hochkant: fünf Glockenknöpfe am unteren Rand
	local zahlen = {}
	local function nummern()
		H.jedes(zahlen, function(x, i)
			local q = H.stelle(folge, i + 1)
			x.t.Text = if q >= 0 then tostring(q + 1) else ""
			x.n.Visible = q >= 0
		end)
	end
	local function laeute(i)
		if not frei or k.ende or H.hat(folge, i + 1) then
			return
		end
		table.insert(folge, i + 1)
		schwung[i + 1] = 1
		local o = orte[i + 1]
		P.ton("glocke", { hz = D.GLOCKEN[i + 1].ton })
		P.puff({ o[1], o[2] - 1, o[3] }, "ring", 1, "#ffd27a")
		P.puff({ o[1], o[2] - 1, o[3] }, "gold", 10)
		local n = marken[i + 1]
		n.Text = tostring(#folge)
		n.Visible = true
		nummern()
		if P.schirm().art == "hoch" then
			blick = (o[1] - m[1]) * rx + (o[3] - m[3]) * rz
			kam(0.45)
		end
	end
	H.jedes(orte, function(o, i)
		local t = tippfeld(k, g, { o[1], o[2] - 0.6, o[3] }, if P.schirm().art == "hoch" then 74 else 104, tostring(i + 1), function() laeute(i) end)
		B.text(tostring(D.GLOCKEN[i + 1].name), 19, { Size = P.o(130, 24), Position = P.ud(0.5, 0, 1, 28), AnchorPoint = P.v2(0.5, 0), Font = "dick", Parent = t }, { B.strich(C.lack0, 2.5) })
		table.insert(marken, B.text("", 54, { Size = P.ud(1, 0, 1, 0), Font = "dick", TextColor3 = C.goldH, Visible = false, Parent = t }, { B.strich(C.lack0, 4) }))
	end)
	local function reihe()
		local alt = P.kind(g, "Reihe")
		local a = P.schirm()
		if alt then
			P.weg(alt)
		end
		zahlen = {}
		if a.art ~= "hoch" then
			return
		end
		local b = math.min(80, (a.b - 46) / 5)
		local r = B.rahmen({ Name = "Reihe", Size = P.ud(1, 0, 0, 116), Position = P.ud(0, 0, 1, -40), AnchorPoint = P.v2(0, 1), Parent = g }, { B.liste(6, { quer = true, x = "Center", y = "Center" }) })
		for i = 0, 4 do
			local z = D.GLOCKEN[i + 1]
			local sk = B.skaliert(1)
			local t = B.text("", 24, { Size = P.ud(1, 0, 1, 0), Font = "dick", TextColor3 = C.weiss })
			local n = P.E("Frame", {
				Size = P.o(34, 34),
				Position = P.ud(1, -8, 0, 8),
				AnchorPoint = MITTE,
				BackgroundColor3 = C.rot,
				BorderSizePixel = 0,
				Visible = false,
				ZIndex = 5,
			}, { B.kreis(), B.strich(C.weiss, 2, 0, V.gold), t })
			local kn = P.E("TextButton", {
				Name = "Glocke " .. z.name,
				Text = "",
				Size = P.o(b, 104),
				BackgroundColor3 = C.weiss,
				BorderSizePixel = 0,
				AutoButtonColor = false,
				LayoutOrder = i,
				Parent = r,
			}, {
				B.ecke(16),
				B.verlauf(V.goldRuhig, 90),
				B.strich(C.goldD, 2),
				B.text(z.kanji, 52, { Size = P.ud(1, 0, 0, 66), Position = P.o(0, 6), Font = "kanji", TextColor3 = P.farbe("#3a2206") }),
				B.text(z.name, if #z.name > 8 then 16 else 18, { Size = P.ud(1, 0, 0, 24), Position = P.ud(0, 0, 1, -32), Font = "dick", TextColor3 = P.farbe("#3a2206") }),
				n,
				sk,
			})
			table.insert(zahlen, { n = n, t = t })
			P.gedrueckt(kn, function()
				P.tween(sk, { Scale = 0.93 }, 0.05)
				laeute(i)
			end, function() P.tween(sk, { Scale = 1 }, 0.15, "Back") end)
		end
		nummern()
	end
	local gr = P.beiGroesse(function()
		kam(0.3)
		rolle()
		reihe()
	end)
	A.rest(k, function() P.ohneGroesse(gr) end)
	A.taste(k, function(n, an)
		if an then
			for i = 0, 4 do
				if n == tostring(i + 1) then
					laeute(i)
				end
			end
		end
	end)
	A.warte(k, 1)
	frei = true
	while not k.ende do
		task.wait(0)
		if #folge >= 5 then
			frei = false
			A.warte(k, 0.9)
			if k.ende then
				break
			end
			if H.alle(text.loesung, function(x, i) return x == folge[i + 1] end) then
				k.werte = { folge = folge }
				for i = 0, 4 do
					schwung[text.loesung[i + 1]] = 1
					P.ton("glocke", { hz = D.GLOCKEN[text.loesung[i + 1]].ton })
					task.wait(0.14)
				end
				P.ton("richtig")
				task.wait(0.9)
				A.beende(k, true)
			else
				k.leben -= 1
				lebenZeigen()
				P.ton("falsch")
				P.wackel(0.3, 0.3)
				K.blitz("#d8352a", 0.35, 0.5)
				folge = {}
				for _, x in ipairs(marken) do
					x.Visible = false
				end
				nummern()
				if k.leben <= 0 then
					A.beende(k, false, "Die Glocken schweigen. Lies das Gedicht noch einmal!")
				else
					K.hinweis("So klingt es falsch. Lies noch einmal genau.", "#ff6a4e")
				end
				frei = true
			end
		end
	end
end
-- ── Yumi: Wer lügt? ── Masken auf der Bühne, genau eine hat den Fuchsstein
local function masken(k)
	local M = P.BUEHNE
	sperre(true)
	K.tueren(true, "狐")
	P.zeigeIch(false)
	P.namenAn(false)
	P.buehne(true)
	A.ding(k, "maskenbuehne", M)
	-- Quer stehen die Masken nebeneinander mit Sprechblasen darüber, hochkant untereinander mit Sprechblasen daneben
	local function kam(d)
		local a = P.schirm().art
		if a == "hoch" then
			P.kameraFahrt({ M[1], M[2] + 7.6, M[3] + 24 }, { M[1], M[2] + 7.6, M[3] }, d, "Sine", 50)
		else
			P.kameraFahrt({ M[1], M[2] + 1, M[3] + 13.4 }, { M[1], M[2] + (if a == "quer" then 0.9 else 0.5), M[3] }, d, "Sine", 50)
		end
	end
	local function lage(i, n)
		local a = P.schirm()
		local v = a.b / a.h
		if a.art == "hoch" then
			local e = 22.38 / a.h
			local r = math.min(4.3, (a.h - 176) * e / n)
			return {
				p = { M[1] - 11.19 * v + 2.05, M[2] + 7.6 + 11.19 - 150 * e - r * (i + 0.5), M[3] },
				s = math.min(0.84, r / 3.9),
				b = a.b - 12 - 4.05 / e,
				h = math.min(100, r / e - 14),
				x = 4.05 / e,
			}
		end
		local ab = math.min(7.4, 12.5 * v / n)
		return {
			p = { M[1] + (i - (n - 1) / 2) * ab, M[2] - 1, M[3] },
			s = 1,
			b = math.min(300, ab * a.h / 12.5 - 12),
			h = if a.art == "quer" then 76 else 92,
			x = -1,
		}
	end
	kam(0)
	task.wait(0.15)
	K.tueren(false)
	k.leben = k.q.leben
	k.lebenMax = k.q.leben
	local g = A.gui(k, "Masken", 10)
	local wahl = {}
	local runden = D.MASKEN.runden
	B.kreuz(k.abbruch, { Position = P.ud(1, -40, 0, 40), Parent = g })
	local neu = false
	local gr = P.beiGroesse(function()
		kam(0.2)
		neu = true
	end)
	A.rest(k, function() P.ohneGroesse(gr) end)
	B.schleier(if P.schirm().art == "quer" then 96 else 170, { Parent = g })
	for r = 0, #runden - 1 do
		if k.ende then
			break
		end
		local ra = R.maskenRaetsel(k.saat, r)
		local n = #ra.saetze
		local aus = H.reihe(n, function() return false end)
		local tipp = -1
		local dinge = {}
		local felder = {}
		local f = nil
		local st = nil
		local function lebenZeigen()
			P.leere(st)
			B.text("Runde " .. r + 1 .. "/" .. #runden, 18, { AutomaticSize = "X", Size = P.o(0, 24), Font = "dick", TextColor3 = C.goldH, LayoutOrder = 0, Parent = st }, { B.strich(C.lack0, 2) })
			for i = 0, k.q.leben - 1 do
				B.rahmen({ Size = P.o(20, 20), LayoutOrder = i + 1, Parent = st }, { B.raute(13, if i < k.leben then C.rot else C.lack3, { Position = P.o(10, 10) }) })
			end
		end
		local function raeumen()
			if f then
				P.weg(f)
			end
			for _, d in ipairs(dinge) do
				P.dingWeg(d)
			end
			dinge = {}
			felder = {}
		end
		local function baue(fahrt)
			raeumen()
			f = P.gui("Runde", 11)
			local art = P.schirm().art
			local hoch = art == "hoch"
			local quer = art == "quer"
			B.goldtext(if ra.wahr == 1 then "Nur eine Maske sagt die Wahrheit" else ra.wahr .. " Masken sagen die Wahrheit", if hoch then 27 else if quer then 30 else 42, { Size = P.ud(1, 0, 0, 48), Position = P.o(0, if hoch then 62 else if quer then 6 else 26), Parent = f })
			B.text("Welche Maske versteckt den Fuchsstein?", if hoch or quer then 18 else 21, { Size = P.ud(1, 0, 0, 26), Position = P.o(0, if hoch then 106 else if quer then 50 else 78), Parent = f }, { B.strich(C.lack0, 2) })
			st = B.rahmen({ Size = P.o(170, 24), Position = P.o(18, if hoch then 22 else 24), Parent = f }, { B.liste(8, { quer = true, y = "Center" }) })
			lebenZeigen()
			H.jedes(ra.saetze, function(s, i)
				local l = lage(i, n)
				local p = l.p
				local d = P.ding("fuchsmaske:" .. i + 1, { p[1], p[2] - (if fahrt then 6 else 0), p[3] }, 0, l.s)
				table.insert(dinge, d)
				if aus[i + 1] then
					P.dingZeige(d, false)
				end
				if fahrt then
					P.animiere(0.5 + i * 0.1, function(t)
						if not P.lebt(f) then
							return
						end
						local e = H.glatt((t - i * 0.1) / 0.5)
						P.dingSetze(d, { p[1], p[2] - (1 - e) * 7, p[3] }, 0, (1 - e) * 200, 0)
					end)
				end
				local m = P.aufSchirm(p)
				local o = P.aufSchirm({ p[1], p[2] + 3.1, p[3] })
				local t = P.E("TextButton", {
					Name = "Maske " .. i + 1,
					Text = "",
					Size = P.o(l.b, l.h),
					Position = if hoch then P.o(l.x, m[2]) else P.o(o[1], o[2]),
					AnchorPoint = if hoch then P.v2(0, 0.5) else P.v2(0.5, 1),
					BackgroundColor3 = C.weiss,
					BackgroundTransparency = if aus[i + 1] then 0.7 else 0,
					BorderSizePixel = 0,
					AutoButtonColor = false,
					Parent = f,
				}, {
					B.ecke(16),
					B.verlauf(V.papier, 90),
					B.strich(P.farbe(D.MASKEN.farben[i + 1]), 3),
					B.text(R.maskenSatz(s), if hoch then 19 else if quer then 17 else 22, { Size = P.ud(1, -16, 1, -24), Position = P.o(8, 2), TextWrapped = true, TextColor3 = P.farbe("#2a1636") }),
					B.text(D.MASKEN.namen[i + 1], 17, { Size = P.ud(1, 0, 0, 20), Position = P.ud(0, 0, 1, -24), Font = "dick", TextColor3 = P.farbe("#8a5a1c") }),
					B.raute(16, P.farbe("#f0dcb8"), { Position = if hoch then P.ud(0, -2, 0.5, 0) else P.ud(0.5, 0, 1, 2), ZIndex = 0 }),
				})
				table.insert(felder, t)
				P.klick(t, function() tipp = i end)
				local gross = math.abs(P.aufSchirm({ p[1] + 1.5, p[2], p[3] })[1] - m[1])
				local tf = P.E("TextButton", {
					Name = "Gesicht " .. i + 1,
					Text = "",
					Size = P.o(gross * 2, gross * 2.2),
					Position = P.o(m[1], m[2]),
					AnchorPoint = MITTE,
					BackgroundTransparency = 1,
					BorderSizePixel = 0,
					AutoButtonColor = false,
					Parent = f,
				})
				P.klick(tf, function() tipp = i end)
				if not P.schirm().touch then
					B.text(tostring(i + 1), 20, {
						Size = P.o(30, 26),
						Position = P.ud(0.5, 0, 1, 2),
						AnchorPoint = P.v2(0.5, 0),
						Font = "dick",
						TextColor3 = C.goldH,
						Parent = tf,
					}, { B.strich(C.lack0, 2.5) })
				end
			end)
		end
		baue(true)
		P.ton("hauch")
		local h = P.aufTaste(function(t, an)
			if an then
				for i = 0, n - 1 do
					if t == tostring(i + 1) then
						tipp = i
					end
				end
			end
		end)
		local gut = false
		A.warte(k, 0.7)
		tipp = -1
		while not k.ende and not gut do
			task.wait(0)
			if neu then
				neu = false
				task.wait(0.25)
				baue(false)
			end
			if tipp < 0 then
				continue
			end
			local i = tipp
			tipp = -1
			if aus[i + 1] then
				continue
			end
			local p = lage(i, n).p
			if i == ra.loesung then
				gut = true
				table.insert(wahl, i)
				P.ton("richtig")
				P.puff({ p[1], p[2], p[3] + 1 }, "fuchs", 40)
				P.puff({ p[1], p[2], p[3] + 1 }, "ring", 1, "#c79bff")
				P.dingSetze(dinge[i + 1], { p[1], p[2] + 2.4, p[3] - 1 }, -50, 0, 0)
				local s = P.ding("fuchsstein", { p[1], p[2], p[3] + 1.6 }, 0, 1.7)
				A.warte(k, 1.5)
				P.dingWeg(s)
			else
				aus[i + 1] = true
				k.leben -= 1
				lebenZeigen()
				P.ton("falsch")
				P.wackel(0.3, 0.3)
				K.blitz("#d8352a", 0.3, 0.4)
				felder[i + 1].BackgroundTransparency = 0.7
				P.puff({ p[1], p[2], p[3] + 1 }, "rauch", 14)
				P.dingZeige(dinge[i + 1], false)
				if k.leben <= 0 then
					A.beende(k, false, "Die Masken kichern. Denk noch einmal nach!")
				end
			end
		end
		P.tasteWeg(h)
		raeumen()
		f = nil
	end
	if not k.ende then
		k.werte = { wahl = wahl }
	end
	A.beende(k, true)
	K.tueren(true, "狐")
	A.raeume(k)
	P.buehne(false)
	P.zeigeIch(true)
	P.namenAn(true)
	P.kameraFrei(0)
	task.wait(0.15)
	K.tueren(false)
	sperre(false)
end

return {
	brett = brett,
	lied = lied,
	siegel = siegel,
	wasser = wasser,
	gedicht = gedicht,
	masken = masken,
}
`,

'Gemeinsam/Kern/Regeln': `-- Spielregeln: wer was bekommt. In Roblox laufen sie nur auf dem Server, in der Vorschau auf der Seite.
-- stand = gespeicherter Stand eines Spielers, um = Umgebung (Uhr, Tag, Ort des Spielers, Haken ins übrige Spiel)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local R = require(script.Parent.Denken)

local function neuerStand()
	return {
		version = 1,
		jade = 0,
		quests = {},
		muenzen = {},
		waren = {},
		tor = false,
		gaben = {},
		ritual = { tag = 0, mal = 0, gesamt = 0 },
		gesehen = {},
		orte = {},
	}
end
local function nein(grund) return { ok = false, grund = grund } end
-- So lange dauert eine Quest mindestens (Sekunden). Schneller geht es nur mit Schummeln.
local MINDEST = {
	lichter = 14,
	lied = 16,
	daecher = 14,
	scherben = 14,
	siegel = 3,
	iaido = 12,
	perlen = 14,
	wasser = 3,
	fische = 6,
	glocken = 14,
	gedicht = 3,
	trommel = 38,
	schwaenze = 14,
	masken = 5,
	schatten = 12,
	jagd = 20,
	lilien = 20,
	duell = 24,
}

local function geberFertig(stand, g) return H.alle(g.quests, function(q) return stand.quests[q.id] ~= nil end) end
local function fertigeGeber(stand)
	local n = 0
	for _, g in ipairs(D.GEBER) do
		if geberFertig(stand, g) then
			n += 1
		end
	end
	return n
end
-- Die Prüfung (dritte Quest) gibt es erst, wenn Suche und Rätsel geschafft sind
local function gesperrt(stand, g, q)
	if q.art ~= "pruefung" or stand.quests[q.id] ~= nil then
		return false
	end
	return not H.alle(g.quests, function(x) return x.art == "pruefung" or stand.quests[x.id] ~= nil end)
end
local function lohnFuer(stand, q, tag)
	local alt = stand.quests[q.id]
	if alt == nil then
		return q.lohn
	end
	return if alt.tag == tag then 0 else math.floor(q.lohn * D.EVENT.tagesfaktor + 0.5)
end
local function gabenZahl(stand)
	local n = 0
	for _, g in ipairs(D.GABEN) do
		if stand.gaben[g.id] then
			n += 1
		end
	end
	return n
end
-- Sterne: bei Quests mit Uhr nach der Zeit des Servers, sonst nach Leben oder Punkten (guete 1 bis 3). Sie sind nur Zierde.
local function sterneFuer(q, sek, guete)
	if q.sterne ~= nil then
		return if sek <= q.sterne[1] then 3 else if sek <= q.sterne[2] then 2 else 1
	end
	if type(guete) ~= "number" then
		return 1
	end
	return if guete >= 3 then 3 else if guete >= 2 then 2 else 1
end
local function sterneVon(stand, q)
	local s = stand.quests[q.id]
	return if s == nil then 0 else H.oder(s.st, 1)
end
local function sterneSumme(stand)
	local n = 0
	for _, g in ipairs(D.ALLE) do
		for _, q in ipairs(g.quests) do
			n += sterneVon(stand, q)
		end
	end
	return n
end
local function sterneMax() return #D.ALLE * 9 - #D.HUETER * 6 end
-- Schnellreise: Festplatz immer, Tempel mit offenem Tor, alles andere erst nach dem ersten Besuch zu Fuß
local function erreichbar(stand, o) return o.immer == true or (if o.tor == true then stand.tor else stand.orte[o.id] == true) end
-- Musik zum Fortschritt: Abend, Nacht, Tempel
local function lied(stand)
	local n = fertigeGeber(stand)
	return if stand.tor then 3 else if n >= 3 then 2 else 1
end
local function ritualFrei(stand, tag) return stand.ritual.tag ~= tag or stand.ritual.mal < D.EVENT.ritualProTag end

local function starte(stand, d, um)
	local f = D.quest(d.id)
	if not f then
		return nein("Diese Quest gibt es nicht.")
	end
	if gesperrt(stand, f.g, f.q) then
		return nein("Schaff zuerst die Suche und das Rätsel.")
	end
	stand.aktiv = { id = d.id, seit = um.jetzt, saat = 1 + math.floor(um.zufall() * 900000000), funde = {} }
	return { ok = true, saat = stand.aktiv.saat }
end
local function fund(stand, d, um)
	local a = stand.aktiv
	if not a or a.id ~= d.id then
		return nein("Diese Suche läuft nicht.")
	end
	local l = D.ORTE[d.id]
	if not l or type(d.nr) ~= "number" or d.nr < 0 or d.nr >= #l or d.nr % 1 ~= 0 then
		return nein("Hier ist nichts.")
	end
	local s = "n" .. d.nr
	if a.funde[s] then
		return nein("Schon gefunden.")
	end
	local o = l[d.nr + 1]
	if um.ort and H.hypot(um.ort[1] - o[1], um.ort[3] - o[2]) > 26 then
		return nein("Du bist zu weit weg.")
	end
	a.funde[s] = true
	return { ok = true, anzahl = H.zaehle(a.funde) }
end
-- Rätsel rechnet der Server nach, bei Prüfungen zählt die Mindestzeit
local function geloest(id, saat, w)
	if id == "siegel" then
		if not w or not w.zuege or #w.zuege > 40 then
			return false
		end
		local r = R.siegelStart(saat)
		for _, k in ipairs(w.zuege) do
			if k ~= 0 and k ~= 1 and k ~= 2 and k ~= 3 then
				return false
			end
			r = R.siegelZug(r, k)
		end
		return R.siegelOffen(r)
	end
	if id == "wasser" then
		if not w or not w.dreh or #w.dreh ~= R.N * R.N then
			return false
		end
		local z = R.wasserFeld(saat)
		H.jedes(z, function(c, i) c.dreh = H.rest(w.dreh[i + 1], 4) end)
		return R.wasserLauf(z).ziel
	end
	if id == "gedicht" then
		if not w or not w.folge then
			return false
		end
		local l = R.gedicht(saat).loesung
		return #w.folge == #l and H.alle(l, function(x, i) return x == w.folge[i + 1] end)
	end
	if id == "masken" then
		if not w or not w.wahl then
			return false
		end
		return H.alle(D.MASKEN.runden, function(_, i) return R.maskenRaetsel(saat, i).loesung == w.wahl[i + 1] end)
	end
	return true
end
local function gibMuenze(stand, id, um)
	local nr = um.nummer(id)
	stand.muenzen[id] = { nr = nr, am = um.jetzt }
	um.muenze(id, nr)
	return { id = id, nr = nr }
end
local function fertig(stand, d, um)
	local a = stand.aktiv
	local f = D.quest(d.id)
	if not f or not a or a.id ~= d.id then
		return nein("Diese Quest läuft nicht.")
	end
	if um.jetzt - a.seit < MINDEST[d.id] then
		return nein("Das ging zu schnell.")
	end
	if f.q.art == "suche" then
		if H.zaehle(a.funde) < f.q.ziel then
			return nein("Es fehlt noch etwas.")
		end
	elseif not geloest(d.id, a.saat, d.werte) then
		return nein("Das stimmt noch nicht.")
	end
	local lohn = lohnFuer(stand, f.q, um.tag)
	local alt = stand.quests[d.id]
	stand.jade += lohn
	stand.aktiv = nil
	local st = sterneFuer(f.q, um.jetzt - a.seit - 2, d.guete)
	local vorher = sterneVon(stand, f.q)
	stand.quests[d.id] = { mal = if alt then alt.mal + 1 else 1, tag = um.tag, st = math.max(st, vorher) }
	local muenze = nil
	if f.g.muenze ~= nil and geberFertig(stand, f.g) and stand.muenzen[f.g.muenze] == nil then
		muenze = gibMuenze(stand, f.g.muenze, um)
	end
	return { ok = true, lohn = lohn, erst = alt == nil, muenze = muenze, sterne = st, rekord = st > vorher }
end
local function gabe(stand, d, um)
	if not stand.tor then
		return nein("Das Tor ist noch zu.")
	end
	local g = H.finde(D.GABEN, function(x) return x.id == d.id end)
	if not g then
		return nein("Diese Gabe gibt es nicht.")
	end
	if stand.gaben[g.id] then
		return nein("Diese Gabe hast du schon.")
	end
	if um.ort and (um.ort[3] > -120 or um.ort[2] < 30) then
		return nein("Du bist nicht im Tempel.")
	end
	if g.mindest ~= nil and not (type(d.menge) == "number" and d.menge >= g.mindest) then
		return nein("Es ist zu wenig Wasser übrig.")
	end
	stand.gaben[g.id] = true
	stand.jade += D.EVENT.itemLohn
	return { ok = true, lohn = D.EVENT.itemLohn, anzahl = gabenZahl(stand) }
end
local function ritual(stand, d, um)
	if gabenZahl(stand) < #D.GABEN then
		return nein("Es fehlen noch Gaben.")
	end
	if not ritualFrei(stand, um.tag) then
		return nein("Der Drache schläft. Morgen kannst du ihn wieder rufen.")
	end
	if um.ort and (um.ort[3] > -120 or um.ort[2] < 30) then
		return nein("Du bist nicht im Tempel.")
	end
	if not um.besitzt(stand, d.muenze) then
		return nein("Diese Münze hast du nicht.")
	end
	stand.gaben = {}
	if stand.ritual.tag ~= um.tag then
		stand.ritual.tag = um.tag
		stand.ritual.mal = 0
	end
	stand.ritual.mal += 1
	stand.ritual.gesamt += 1
	stand.jade += D.EVENT.ritualLohn
	local mutiert = um.zufall() < D.EVENT.mutationChance
	if mutiert then
		um.mutiere(stand, d.muenze)
	end
	local geheim = nil
	if stand.muenzen["drache"] == nil then
		geheim = gibMuenze(stand, "drache", um)
	end
	return { ok = true, lohn = D.EVENT.ritualLohn, mutiert = mutiert, geheim = geheim }
end
local function kauf(stand, d, um)
	local w = H.finde(um.waren, function(x) return x.id == d.id end)
	if not w then
		return nein("Diese Ware gibt es nicht.")
	end
	if not w.offen then
		return nein("Diese Ware ist noch verhüllt. Komm bald wieder!")
	end
	if stand.jade < w.preis then
		return nein("Dir fehlen noch Jademünzen.")
	end
	stand.jade -= w.preis
	local n = stand.waren[w.id]
	stand.waren[w.id] = if n == nil then 1 else n + 1
	um.ware(w)
	return { ok = true, ware = w.id }
end
local function entdecke(stand, d, um)
	local o = H.finde(D.REISE, function(x) return x.id == d.id end)
	if not o or o.immer == true or o.tor == true then
		return nein("Diesen Ort gibt es nicht.")
	end
	if stand.orte[o.id] == true then
		return { ok = true, lohn = 0 }
	end
	local p = um.punkt(o.punkt)
	if um.ort and H.hypot(um.ort[1] - p[1], um.ort[3] - p[3]) > 34 then
		return nein("Du bist zu weit weg.")
	end
	stand.orte[o.id] = true
	stand.jade += D.EVENT.entdeckerLohn
	return { ok = true, lohn = D.EVENT.entdeckerLohn }
end
local function reise(stand, d, um)
	local o = H.finde(D.REISE, function(x) return x.id == d.id end)
	if not o or not erreichbar(stand, o) then
		return nein("Hier warst du noch nicht.")
	end
	if stand.aktiv then
		return nein("Beende zuerst deine Quest.")
	end
	um.reise(um.punkt(o.punkt))
	return { ok = true }
end
local function bearbeite(stand, aktion, d, um)
	if aktion == "stand" then
		return { ok = true }
	end
	if aktion == "starte" then
		return starte(stand, d, um)
	end
	if aktion == "fund" then
		return fund(stand, d, um)
	end
	if aktion == "fertig" then
		return fertig(stand, d, um)
	end
	if aktion == "abbruch" then
		stand.aktiv = nil
		return { ok = true }
	end
	if aktion == "tor" then
		if fertigeGeber(stand) < #D.GEBER then
			return nein("Dir fehlen noch Siegel.")
		end
		stand.tor = true
		return { ok = true }
	end
	if aktion == "gabe" then
		return gabe(stand, d, um)
	end
	if aktion == "ritual" then
		return ritual(stand, d, um)
	end
	if aktion == "kauf" then
		return kauf(stand, d, um)
	end
	if aktion == "gesehen" then
		if type(d.id) == "string" and (d.id == "intro" or d.id == "miko" or d.id == "laden" or H.eins(D.ALLE, function(g) return g.id == d.id end)) then
			stand.gesehen[d.id] = true
		end
		return { ok = true }
	end
	if aktion == "entdecke" then
		return entdecke(stand, d, um)
	end
	if aktion == "reise" then
		return reise(stand, d, um)
	end
	if aktion == "liste" then
		return { ok = true, liste = um.liste(stand) }
	end
	return nein("Unbekannt.")
end

return {
	neuerStand = neuerStand,
	geberFertig = geberFertig,
	fertigeGeber = fertigeGeber,
	gesperrt = gesperrt,
	lohnFuer = lohnFuer,
	gabenZahl = gabenZahl,
	sterneFuer = sterneFuer,
	sterneVon = sterneVon,
	sterneSumme = sterneSumme,
	sterneMax = sterneMax,
	erreichbar = erreichbar,
	lied = lied,
	ritualFrei = ritualFrei,
	bearbeite = bearbeite,
}
`,

'Gemeinsam/Kern/Sitzung': `-- Gemeinsamer Zustand der laufenden Sitzung auf dem Gerät des Spielers
local P = require(script.Parent.Plattform)
local D = require(script.Parent.Daten)
local R = require(script.Parent.Regeln)
local H = require(script.Parent.Hilfen)

local S = { stand = R.neuerStand(), tag = 0, waren = D.WAREN, quest = nil, fenster = nil, zu = 0, hoerer = {}, aus = false }
local function beiAenderung(fn) table.insert(S.hoerer, fn) end
local function melde()
	for _, fn in ipairs(S.hoerer) do
		fn()
	end
end
-- Frage an den Server; der neue Stand kommt mit der Antwort zurück
local function frage(aktion, daten)
	if daten == nil then daten = {} end
	local r = P.frage(aktion, daten)
	if r.stand then
		S.stand = r.stand
		S.tag = r.tag
		S.waren = r.waren
		melde()
	end
	return r
end
-- Steuerung und HUD sperren, solange ein Fenster oder eine Szene läuft (zählt mit, darf verschachtelt sein)
local function sperre(an)
	S.zu = math.max(0, S.zu + (if an then 1 else -1))
	P.steuerung(S.zu == 0)
	melde()
end
local function frei() return S.zu == 0 end
local function geber(id) return H.finde(D.GEBER, function(g) return g.id == id end) end
local function muenze(id) return H.finde(D.MUENZEN, function(m) return m.id == id end) end

return {
	S = S,
	beiAenderung = beiAenderung,
	melde = melde,
	frage = frage,
	sperre = sperre,
	frei = frei,
	geber = geber,
	muenze = muenze,
}
`,

'Gemeinsam/Kern/Stimmung': `-- Licht, Himmel, Wolken und Wasserfarbe der Festwelt. Alles gilt nur auf dem Gerät des Spielers und nur, solange
-- er im Fest ist. Fremde Einstellungen werden beiseitegelegt und beim Verlassen genau so zurückgegeben.
local Lighting = game:GetService("Lighting")
local Paket = game:GetService("ReplicatedStorage"):WaitForChild("Jadefest")
local Stufen = require(Paket:WaitForChild("Stufen"))
local T = require(script.Parent.Takt)

local S = { laternen = 1, mondhoehe = 0, stufe = 0, aufBuehne = false }
local WERTE = { "ClockTime", "GeographicLatitude", "Brightness", "Ambient", "OutdoorAmbient", "ColorShift_Top", "ColorShift_Bottom", "ExposureCompensation", "EnvironmentDiffuseScale", "EnvironmentSpecularScale", "ShadowSoftness", "GlobalShadows", "FogEnd", "FogStart", "FogColor" }
local WOLKEN = { "Cover", "Density", "Color", "Enabled" }
local eigen, soll, vorher = {}, {}, {}
local beiseite, stumm = {}, {}
local ruht, vorbei, geist, geistZiel = false, false, 0, 0
local wolkenNeu = false
local luft = { k = 0, ziel = 0, farbe = Color3.new(1, 1, 1), soll = Color3.new(1, 1, 1), dicht = 0, sollDicht = 0 } -- Nebel des Gebiets

-- ── Werte halten ── ändert ein anderes Skript (Tag und Nacht, Wetter) das Licht, gilt sofort wieder unser Wert
local function halte(x, name, wert)
	local s = soll[x]
	if s[name] == wert then return end
	s[name] = wert
	x[name] = wert
	s[name] = x[name] -- so, wie Roblox ihn gerundet speichert
end
local function pruefe(x, name)
	local s = soll[x]
	if ruht or not s then return end
	if name == "TimeOfDay" then name = "ClockTime" end
	local v = s[name]
	if v ~= nil and x[name] ~= v then x[name] = v end
end
local function wache(x)
	soll[x] = {}
	T.rest(x.Changed:Connect(function(name) pruefe(x, name) end))
end

-- ── Fremdes beiseitelegen ──
local function fremd(x)
	if vorbei or eigen[x] then return end
	if x:IsA("Sky") or x:IsA("Atmosphere") then
		if not table.find(beiseite, x) then table.insert(beiseite, x) end
		x.Parent = nil
	elseif x:IsA("PostEffect") and x.Enabled then
		stumm[x] = true
		x.Enabled = false
	end
end
local function neu(klasse, name)
	local x = Instance.new(klasse)
	x.Name = "Jadefest" .. name
	eigen[x] = true
	wache(x)
	return x
end

-- ── Sonnenstand ── sucht Uhrzeit und Breitengrad, bei denen das Licht aus der gewünschten Richtung kommt
local function lichtRichtung(uhr, breite, mond)
	Lighting.ClockTime = uhr
	Lighting.GeographicLatitude = breite
	return if mond then Lighting:GetMoonDirection() else Lighting:GetSunDirection()
end
local function loese(st)
	if st.geloest then return end
	st.geloest = true
	local ziel = st.richtung.Unit
	local uhr, breite, best = st.uhr, st.breite, -2
	local function probiere(u, b)
		if u < 0 or u >= 24 or math.abs(b) > 88 then return end
		local d = lichtRichtung(u, b, st.mond)
		local k = d.Unit:Dot(ziel)
		if k > best then uhr, breite, best = u, b, k end
	end
	pcall(function()
		for u = 5, 23.5, 0.75 do
			for b = -75, 75, 15 do
				probiere(u, b)
			end
		end
		local du, db = 0.375, 7.5
		for _ = 1, 5 do
			local u0, b0 = uhr, breite
			for i = -1, 1 do
				for j = -1, 1 do
					probiere(u0 + i * du, b0 + j * db)
				end
			end
			du, db = du / 2, db / 2
		end
	end)
	if best > 0.94 then st.uhr, st.breite = uhr, breite end
end

-- ── Mischen ──
local function misch(a, b, t)
	if typeof(a) == "Color3" then return a:Lerp(b, t) end
	return a + (b - a) * t
end
local teile = {}
local function wende()
	local A, B, t
	if S.aufBuehne then
		A, B, t = Stufen.buehne, Stufen.buehne, 0
	else
		local l = Stufen.stufen
		local i = math.clamp(math.floor(S.stufe), 0, #l - 1)
		A, B, t = l[i + 1], l[math.min(#l, i + 2)], math.clamp(S.stufe - i, 0, 1)
	end
	-- Sonne geht unter, Mond geht auf: beim Wechsel wird es kurz dunkler, statt dass das Licht durch den Boden dreht
	local wechsel = A.mond ~= B.mond
	local C = if t < 0.5 then A else B
	halte(Lighting, "ClockTime", if wechsel then C.uhr else misch(A.uhr, B.uhr, t))
	halte(Lighting, "GeographicLatitude", if wechsel then C.breite else misch(A.breite, B.breite, t))
	local dimm = if wechsel then 1 - 0.9 * (1 - math.min(1, math.abs(t - 0.5) * 2.6)) else 1
	local g = if S.aufBuehne then 0 else geist
	local G = Stufen.geist
	for name, a in pairs(A.Lighting) do
		local v = misch(a, B.Lighting[name], t)
		if name == "Brightness" then
			v = v * dimm * (1 - 0.35 * g)
		elseif name == "OutdoorAmbient" or name == "Ambient" then
			v = v:Lerp(G.Umgebung, g * 0.6)
		end
		halte(Lighting, name, v)
	end
	for gruppe, x in pairs(teile) do
		for name, a in pairs(A[gruppe]) do
			local v = misch(a, B[gruppe][name], t)
			if gruppe == "Atmosphere" and luft.k > 0 and not S.aufBuehne then
				if name == "Color" then
					local _, _, hell = v:ToHSV()
					v = v:Lerp(luft.farbe:Lerp(Color3.new(0, 0, 0), 1 - hell), 0.6 * luft.k)
				elseif name == "Density" then
					v = v + 0.13 * luft.dicht * luft.k
				elseif name == "Haze" then
					v = v + 1.1 * luft.dicht * luft.k
				end
			end
			if g > 0 then
				if gruppe == "Atmosphere" then
					if name == "Color" then v = v:Lerp(G.Atmosphaere, g) elseif name == "Decay" then v = v:Lerp(G.Abfall, g) elseif name == "Haze" then v = v + 0.8 * g end
				elseif gruppe == "Farbe" then
					if name == "TintColor" then v = v:Lerp(G.Ton, g) elseif name == "Saturation" then v = v - 0.25 * g elseif name == "Contrast" then v = v + 0.1 * g end
				end
			end
			halte(x, name, v)
		end
	end
	S.laternen, S.mondhoehe = misch(A.laternen, B.laternen, t), misch(A.mondhoehe, B.mondhoehe, t)
end

-- ── Anfang und Ende ──
function S.start()
	for _, name in ipairs(WERTE) do
		vorher[name] = Lighting[name]
	end
	for _, x in ipairs(Lighting:GetChildren()) do
		fremd(x)
	end
	ruht = true
	wache(Lighting)
	for _, st in ipairs(Stufen.stufen) do
		loese(st)
	end
	loese(Stufen.buehne)
	ruht = false
	local himmel = neu("Sky", "Himmel")
	himmel.MoonAngularSize = 0 -- der große Mond der Festwelt ist ein eigenes Bauteil
	himmel.SunAngularSize = 13
	himmel.StarCount = 5000
	himmel.Parent = Lighting
	teile.Atmosphere = neu("Atmosphere", "Luft")
	teile.Bloom = neu("BloomEffect", "Leuchten")
	teile.Farbe = neu("ColorCorrectionEffect", "Farbe")
	teile.Strahlen = neu("SunRaysEffect", "Strahlen")
	for _, x in pairs(teile) do
		x.Parent = Lighting
	end
	T.rest(Lighting.ChildAdded:Connect(function(x) fremd(x) end))
	-- Wolken und Wasser gehören zum Terrain der Place
	local erde = workspace.Terrain
	local wolken = erde:FindFirstChildOfClass("Clouds")
	if wolken then
		vorher.wolken = {}
		for _, name in ipairs(WOLKEN) do
			vorher.wolken[name] = wolken[name]
		end
	else
		wolken = Instance.new("Clouds")
		wolkenNeu = true
	end
	wache(wolken)
	teile.Wolken = wolken
	halte(wolken, "Enabled", true)
	if wolkenNeu then wolken.Parent = erde end
	vorher.wasser = {}
	for name, wert in pairs(Stufen.Wasser) do
		vorher.wasser[name] = erde[name]
		erde[name] = wert
	end
	halte(Lighting, "EnvironmentDiffuseScale", 0.7)
	halte(Lighting, "EnvironmentSpecularScale", 1)
	halte(Lighting, "ShadowSoftness", 0.2)
	halte(Lighting, "GlobalShadows", true)
	halte(Lighting, "FogStart", 0)
	halte(Lighting, "FogEnd", 100000)
	halte(Lighting, "ColorShift_Bottom", Color3.new(0, 0, 0))
	wende()
end
function S.setze(s)
	S.stufe = s
	if not S.aufBuehne then wende() end
end
function S.buehne(an)
	S.aufBuehne = an
	wende()
end
function S.geist(w) geistZiel = w end
function S.gebiet(g)
	luft.ziel = if g then 1 else 0
	if g then
		luft.soll, luft.sollDicht = Color3.fromHex(g.luft), g.dicht
		if luft.k < 0.02 then luft.farbe, luft.dicht = luft.soll, luft.sollDicht end
	end
end
function S.schritt(dt)
	local neblig = luft.k ~= luft.ziel or luft.farbe ~= luft.soll
	if neblig then
		local e = 1 - math.exp(-dt * 1.1)
		luft.k += (luft.ziel - luft.k) * e
		luft.farbe = luft.farbe:Lerp(luft.soll, e)
		luft.dicht += (luft.sollDicht - luft.dicht) * e
		if math.abs(luft.k - luft.ziel) < 0.004 then luft.k, luft.farbe, luft.dicht = luft.ziel, luft.soll, luft.sollDicht end
	end
	if geist == geistZiel then
		if neblig and not S.aufBuehne then wende() end
		return
	end
	geist = geist + (geistZiel - geist) * (1 - math.exp(-dt * 7))
	if math.abs(geist - geistZiel) < 0.004 then geist = geistZiel end
	if not S.aufBuehne then wende() end
end
function S.ende()
	vorbei = true -- ab jetzt darf wieder alles in Lighting liegen
	table.clear(soll)
	local erde = workspace.Terrain
	local wolken = teile.Wolken
	if wolken then
		if wolkenNeu then
			wolken:Destroy()
		else
			for name, wert in pairs(vorher.wolken) do
				wolken[name] = wert
			end
		end
	end
	for name, wert in pairs(vorher.wasser or {}) do
		erde[name] = wert
	end
	for x in pairs(eigen) do
		x:Destroy()
	end
	table.clear(teile)
	for _, name in ipairs(WERTE) do
		if vorher[name] ~= nil then Lighting[name] = vorher[name] end
	end
	for _, x in ipairs(beiseite) do
		pcall(function() x.Parent = Lighting end) -- inzwischen gelöschte bleiben weg
	end
	for x in pairs(stumm) do
		x.Enabled = true
	end
	table.clear(beiseite)
	table.clear(stumm)
end

return S
`,

'Gemeinsam/Kern/Suchen': `-- Fünf Suchen: Glühwürmchen, Klingensplitter, Flussperlen, Geisterglocken, Fuchsfeuer
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local B = require(script.Parent.Teile)
local K = require(script.Parent.Kopf)
local A = require(script.Parent.Aufgabe)

local function orte(id, n) return H.reihe(n, function(i) return P.ort(id, i) end) end
-- ── Akari: Glühwürmchen ── wer rennt, verscheucht sie
local function lichter(k)
	local o = orte("lichter", k.q.ziel)
	local da = H.reihe(k.q.ziel, function() return false end)
	k.ziel = k.q.ziel
	A.schleichen(k)
	A.hilfe(k, o, da)
	local w = H.abbild(o, function(p, i) return { d = A.ding(k, "gluehwurm", p), p = H.kette(p), z = H.kette(p), f = 0, w = i * 1.7 } end)
	local hinweisAb = 0
	A.bild(k, function(dt)
		local ich = P.ich()
		local t = P.jetzt()
		local schnell = P.tempo() > 11
		local mich = { ich[1], ich[2] + 3, ich[3] }
		H.jedes(w, function(x, i)
			if da[i + 1] then
				return
			end
			local q = o[i + 1]
			local ab = H.abstand(mich, x.p)
			x.w += dt
			if x.f > 0 then
				x.f -= dt
			end
			if x.f <= 0 and ab < 13 and schnell then
				x.f = 4.2
				local a = math.atan2(q[1] - ich[1], q[3] - ich[3])
				x.z = { q[1] + math.sin(a) * 9, q[2] + 9, q[3] + math.cos(a) * 9 }
				P.ton("flucht")
				P.puff(x.p, "stern", 5, "#ffd75a")
				if t > hinweisAb then
					hinweisAb = t + 6
					K.hinweis("Es ist geflohen! Geh langsam mit „Schleichen“.", "#ff8a3a")
				end
			end
			local ziel = if x.f > 0.8 then x.z else { q[1] + math.sin(x.w * 0.7) * 2.2, q[2] + math.sin(x.w * 1.3) * 0.6, q[3] + math.cos(x.w * 0.9) * 2.2 }
			local s = math.min(1, dt * (if x.f > 0.8 then 3.2 else 1.6))
			local alt = x.p
			x.p = { alt[1] + (ziel[1] - alt[1]) * s, alt[2] + (ziel[2] - alt[2]) * s, alt[3] + (ziel[3] - alt[3]) * s }
			P.dingSetze(x.d, x.p, 0, math.atan2(x.p[1] - alt[1], x.p[3] - alt[3]) * 57.3, 0)
			if x.f <= 0 and ab < 3.9 then
				da[i + 1] = true
				P.dingZeige(x.d, false)
				P.dingFunken(x.d, false)
				A.fund(k, i, x.p, k.g.farbe)
			end
		end)
	end)
	while not k.ende do
		if k.zahl >= k.ziel then
			A.beende(k, true)
		end
		task.wait(0)
	end
end
-- ── Hayato: Splitter ── blitzen alle paar Sekunden kurz auf
local function scherben(k)
	local o = orte("scherben", k.q.ziel)
	local da = H.reihe(k.q.ziel, function() return false end)
	k.ziel = k.q.ziel
	A.hilfe(k, o, da)
	local w = H.abbild(o, function(p, i) return { d = A.ding(k, "splitter", p, i * 67), p = p, t = 1 + i * 0.7 } end)
	A.bild(k, function(dt)
		local ich = P.ich()
		H.jedes(w, function(x, i)
			if da[i + 1] then
				return
			end
			x.t -= dt
			local ab = H.abstand(ich, x.p)
			if x.t <= 0 then
				x.t = 4
				P.puff({ x.p[1], x.p[2] + 0.8, x.p[3] }, "glanz", 1)
				if ab < 70 then
					P.ton("glitzer", { laut = 1 - ab / 75 })
				end
			end
			if ab < 4.6 then
				da[i + 1] = true
				P.dingZeige(x.d, false)
				A.fund(k, i, x.p, k.g.farbe)
			end
		end)
	end)
	while not k.ende do
		if k.zahl >= k.ziel then
			A.beende(k, true)
		end
		task.wait(0)
	end
end
-- ── Nami: Perlen ── Blasen steigen über ihnen auf
local function perlen(k)
	local o = orte("perlen", k.q.ziel)
	local da = H.reihe(k.q.ziel, function() return false end)
	k.ziel = k.q.ziel
	A.hilfe(k, o, da)
	local w = H.abbild(o, function(p, i) return { d = A.ding(k, "perle", p, i * 51), p = p, t = i * 0.3 } end)
	A.bild(k, function(dt)
		local ich = P.ich()
		H.jedes(w, function(x, i)
			if da[i + 1] then
				return
			end
			x.t -= dt
			if x.t <= 0 then
				x.t = 1.1
				P.puff({ x.p[1], x.p[2] + 1.2, x.p[3] }, "blasen", 5)
			end
			if H.flach(ich, x.p) < 4.4 and math.abs(ich[2] - x.p[2]) < 7 then
				da[i + 1] = true
				P.dingZeige(x.d, false)
				P.puff(x.p, "wasser", 14)
				A.fund(k, i, x.p, k.g.farbe)
			end
		end)
	end)
	while not k.ende do
		if k.zahl >= k.ziel then
			A.beende(k, true)
		end
		task.wait(0)
	end
end
-- ── Genji: Geisterglocken ── unsichtbar, bis man davorsteht; der Klang wird schneller, je näher man ist
local function glocken(k)
	local o = orte("glocken", k.q.ziel)
	local da = H.reihe(k.q.ziel, function() return false end)
	k.ziel = k.q.ziel
	A.hilfe(k, o, da)
	local w = H.abbild(o, function(p)
		local d = A.ding(k, "geisterglocke", p, 0, 0.01)
		return { d = d, p = p, s = 0 }
	end)
	local t = 0
	A.bild(k, function(dt)
		local ich = P.ich()
		local m = 1e9
		H.jedes(w, function(x, i)
			if da[i + 1] then
				return
			end
			local ab = H.abstand({ ich[1], ich[2] + 3, ich[3] }, x.p)
			if ab < m then
				m = ab
			end
			local z = if ab < 10 then 1 else 0
			x.s += (z - x.s) * math.min(1, dt * 7)
			P.dingSkala(x.d, x.s * 1.25)
			P.dingFunken(x.d, x.s > 0.3)
			if ab < 5 then
				da[i + 1] = true
				P.dingZeige(x.d, false)
				P.dingFunken(x.d, false)
				P.ton("glocke", { hz = 880 })
				A.fund(k, i, x.p, k.g.farbe)
			end
		end)
		t -= dt
		if t <= 0 and m < 1e8 then
			local n = H.klemme(m / 70, 0, 1)
			t = 0.16 + n * 2.1
			P.ton("geisterglocke", { laut = 1 - n * 0.78, hoehe = 1.5 - n * 0.7 })
			k.text = if m < 12 then "Heiß! Sie ist direkt vor dir." else if m < 26 then "Sehr warm …" else if m < 45 then "Warm. Der Klang wird schneller." else if m < 75 then "Kühl. Du hörst sie nur leise." else "Kalt. Lauf ein Stück weiter."
			K.questWerte()
		end
	end)
	while not k.ende do
		if k.zahl >= k.ziel then
			A.beende(k, true)
		end
		task.wait(0)
	end
end
-- ── Yumi: neun Fuchsfeuer ── nur im Geisterblick zu sehen, der Kraft kostet
local function schwaenze(k)
	local o = orte("schwaenze", k.q.ziel)
	local da = H.reihe(k.q.ziel, function() return false end)
	k.ziel = k.q.ziel
	A.hilfe(k, o, da)
	local kraft = 100
	local balken = nil
	local w = H.abbild(o, function(p)
		local d = A.ding(k, "fuchsfeuer", p)
		P.dingZeige(d, false)
		P.dingFunken(d, false)
		return { d = d, p = p }
	end)
	local an = { an = false, schalter = nil }
	an.schalter = A.schalter(k, "眼", "Geisterblick", "Q", "#b07cff", function(x)
		if x and kraft < 12 then
			P.spaeter(0, function() an.schalter.setze(false) end)
			K.hinweis("Dein Geisterblick muss sich erst erholen.", "#b07cff")
			return
		end
		an.an = x
		P.geist(if x then 1 else 0)
		P.ton(if x then "geist" else "geistaus")
		H.jedes(w, function(q, i)
			P.dingZeige(q.d, x and not da[i + 1])
			P.dingFunken(q.d, x and not da[i + 1])
		end)
	end)
	A.rest(k, function() P.geist(0) end)
	local g = A.gui(k, "Kraft", 8)
	local s = P.schirm()
	local sk = if s.art == "hoch" then 0.9 else 1
	balken = B.balken(260 * sk, 18, P.verlauf({ { 0, "#e6d0ff" }, { 1, "#8a4ae0" } }), { Position = P.ud(0.5, -130 * sk, 1, -124), Parent = g })
	B.text("Geisterblick", 17, {
		Size = P.o(260 * sk, 20),
		Position = P.ud(0.5, -130 * sk, 1, -148),
		Font = "dick",
		TextColor3 = P.farbe("#e6d0ff"),
		Parent = g,
	}, { B.strich(B.C.lack0, 2) })
	A.bild(k, function(dt)
		kraft = H.klemme(kraft + (if an.an then -k.q.verbrauch else k.q.erholung) * dt, 0, 100)
		balken.setze(kraft / 100, 0.1)
		if an.an and kraft <= 0 then
			an.schalter.setze(false)
			K.hinweis("Der Geisterblick ist erschöpft.", "#b07cff")
		end
		if an.an then
			local ich = P.ich()
			H.jedes(w, function(x, i)
				if not da[i + 1] and H.abstand({ ich[1], ich[2] + 2, ich[3] }, x.p) < 5 then
					da[i + 1] = true
					P.dingZeige(x.d, false)
					P.dingFunken(x.d, false)
					P.puff(x.p, "fuchs", 26)
					A.fund(k, i, x.p, k.g.farbe)
				end
			end)
		end
	end)
	task.wait(0.6)
	if not k.ende then
		K.hinweis(if P.schirm().touch then "Tippe auf „Geisterblick“ und schau dich um." else "Drück Q für den Geisterblick und schau dich um.", "#b07cff")
	end
	while not k.ende do
		if k.zahl >= k.ziel then
			A.beende(k, true)
		end
		task.wait(0)
	end
end

return {
	lichter = lichter,
	scherben = scherben,
	perlen = perlen,
	glocken = glocken,
	schwaenze = schwaenze,
}
`,

'Gemeinsam/Kern/Takt': `-- Takt: Bild-Funktionen, Abläufe und Tweens der laufenden Sitzung.
-- Alles, was hier entsteht, merkt sich das Modul. T.ende() räumt beim Verlassen des Events alles wieder weg.
local TweenService = game:GetService("TweenService")

local T = { zu = false }
local anfang = os.clock()
local faeden, bilder, reste = {}, {}, {}
local tweens = {} -- [Instanz] = { [Eigenschaft] = { tween | faden } }

function T.jetzt() return os.clock() - anfang end
-- Aufräumen am Ende der Sitzung (Verbindung, Instanz oder Funktion)
function T.rest(x)
	table.insert(reste, x)
	return x
end

-- ── Abläufe ── wie task.spawn, aber mit Griff zum Anhalten
function T.lauf(fn)
	local h = {}
	if T.zu then return h end
	faeden[h] = true
	task.spawn(function()
		h.co = coroutine.running()
		local ok, fehler = xpcall(fn, debug.traceback)
		faeden[h] = nil
		if not ok then warn("[Jadefest] Ablauf: " .. tostring(fehler)) end
	end)
	return h
end
function T.stopp(h)
	if not h or not faeden[h] then return end
	faeden[h] = nil
	if h.co and h.co ~= coroutine.running() then pcall(task.cancel, h.co) end
end
function T.spaeter(s, fn)
	return T.lauf(function()
		task.wait(s)
		fn()
	end)
end

-- ── Jedes Bild ── fn(dt) vor dem Zeichnen; dt ist begrenzt, damit nach einem Ruckler nichts springt
local tot = false
function T.jedesBild(fn)
	local h = { fn = fn, an = true }
	table.insert(bilder, h)
	return h
end
function T.trenne(h)
	if h then
		h.an = false
		tot = true
	end
end
-- Ruft die Plattform einmal je Bild auf
function T.schritt(dt)
	local n = #bilder
	for i = 1, n do
		local h = bilder[i]
		if h.an then
			local ok, fehler = xpcall(h.fn, debug.traceback, dt)
			if not ok then
				h.an = false
				tot = true
				warn("[Jadefest] Bild: " .. tostring(fehler))
			end
		end
	end
	if tot then
		tot = false
		local k = 1
		for i = 1, #bilder do
			local h = bilder[i]
			if h.an then
				bilder[k] = h
				k += 1
			end
		end
		for i = #bilder, k, -1 do
			bilder[i] = nil
		end
	end
end
-- fn(t) jedes Bild mit t = 0 … dauer, danach ende()
function T.animiere(dauer, fn, ende)
	local t, h = 0, nil
	h = T.jedesBild(function(dt)
		t += dt
		fn(math.min(t, dauer))
		if t >= dauer then
			T.trenne(h)
			if ende then ende() end
		end
	end)
	return h
end

-- ── Tweens ── ein neuer Tween ersetzt den alten auf derselben Eigenschaft
local function halt(ziel, name)
	local e = tweens[ziel]
	local h = e and e[name]
	if not h then return end
	e[name] = nil
	if next(e) == nil then tweens[ziel] = nil end
	h.an = false
	if h.faden then pcall(task.cancel, h.faden) end
	if h.tween then h.tween:Cancel() end
end
local function tweenStart(ziel, name, wert, info)
	local e = tweens[ziel]
	if not e then
		e = {}
		tweens[ziel] = e
	end
	local h = { an = true, tween = TweenService:Create(ziel, info, { [name] = wert }) }
	e[name] = h
	h.tween.Completed:Once(function()
		if h.an then
			h.an = false
			if e[name] == h then
				e[name] = nil
				if next(e) == nil and tweens[ziel] == e then tweens[ziel] = nil end
			end
		end
		h.tween:Destroy()
	end)
	h.tween:Play()
end
function T.tween(ziel, werte, dauer, stil, richtung, warte)
	dauer, warte = dauer or 0.3, warte or 0
	for name in pairs(werte) do
		halt(ziel, name)
	end
	if dauer <= 0 and warte <= 0 then
		for name, wert in pairs(werte) do
			ziel[name] = wert
		end
		return
	end
	local info = TweenInfo.new(math.max(dauer, 0.001), Enum.EasingStyle[stil or "Quad"], Enum.EasingDirection[richtung or "Out"])
	for name, wert in pairs(werte) do
		if warte > 0 then
			local e = tweens[ziel]
			if not e then
				e = {}
				tweens[ziel] = e
			end
			local h = { an = true }
			e[name] = h
			h.faden = task.delay(warte, function()
				if h.an then tweenStart(ziel, name, wert, info) end
			end)
		else
			tweenStart(ziel, name, wert, info)
		end
	end
end

-- ── Ende der Sitzung ──
-- Hält alle Abläufe, Bild-Funktionen und Tweens an (der eigene Ablauf läuft weiter)
function T.leeren()
	for ziel, e in pairs(table.clone(tweens)) do
		for name in pairs(table.clone(e)) do
			halt(ziel, name)
		end
	end
	for h in pairs(table.clone(faeden)) do
		T.stopp(h)
	end
	for _, h in ipairs(bilder) do
		h.an = false
	end
	tot = true
end
function T.ende()
	if T.zu then return end
	T.leeren()
	T.zu = true
	table.clear(bilder)
	for i = #reste, 1, -1 do
		local x = reste[i]
		local ok, fehler = pcall(function()
			if type(x) == "function" then
				x()
			elseif typeof(x) == "Instance" then
				x:Destroy()
			else
				x:Disconnect()
			end
		end)
		if not ok then warn("[Jadefest] Aufräumen: " .. tostring(fehler)) end
	end
	table.clear(reste)
end

return T
`,

'Gemeinsam/Kern/Teile': `-- Bausteine der Oberfläche „Hisui“: schwarzer Lack, Blattgold, Zinnober und Jade.
-- Alles entsteht aus Frames, Verläufen, Strichen und Text. Es braucht keine hochgeladenen Bilder.
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)

local feldKnopf, gefuehl
local f = P.farbe
local E = P.E
local HEX = {
	lack0 = "#0b0710",
	lack1 = "#160e1f",
	lack2 = "#251733",
	lack3 = "#3a2547",
	gold = "#e8b64a",
	goldH = "#ffe9ae",
	goldD = "#8a5a1c",
	rot = "#d8352a",
	rotD = "#7a1620",
	jade = "#38f0a8",
	jadeM = "#17a877",
	jadeD = "#0b4637",
	papier = "#fff4df",
	grau = "#c3b2cf",
	blau = "#5aa2ff",
}
local C = {
	lack0 = f(HEX.lack0),
	lack1 = f(HEX.lack1),
	lack2 = f(HEX.lack2),
	lack3 = f(HEX.lack3),
	gold = f(HEX.gold),
	goldH = f(HEX.goldH),
	goldD = f(HEX.goldD),
	rot = f(HEX.rot),
	rotD = f(HEX.rotD),
	jade = f(HEX.jade),
	jadeM = f(HEX.jadeM),
	jadeD = f(HEX.jadeD),
	papier = f(HEX.papier),
	grau = f(HEX.grau),
	blau = f(HEX.blau),
	weiss = f("#ffffff"),
	schwarz = f("#000000"),
}
local V = {
	gold = P.verlauf({ { 0, "#fff3c4" }, { 0.28, "#eebf55" }, { 0.55, "#a06c1f" }, { 0.78, "#f2cb69" }, { 1, "#fff0b8" } }),
	goldRuhig = P.verlauf({ { 0, "#ffe9ae" }, { 1, "#b67f28" } }),
	lack = P.verlauf({ { 0, "#2c1b3b" }, { 0.45, "#1a1026" }, { 1, "#0b0710" } }),
	lackRot = P.verlauf({ { 0, "#a3222a" }, { 0.5, "#7a1620" }, { 1, "#430b14" } }),
	jade = P.verlauf({ { 0, "#58f7bb" }, { 0.5, "#1fbf87" }, { 1, "#0d6e51" } }),
	jadeTief = P.verlauf({ { 0, "#14694f" }, { 1, "#07291f" } }),
	rot = P.verlauf({ { 0, "#ff6a4e" }, { 0.5, "#d8352a" }, { 1, "#8d1a1e" } }),
	dunkel = P.verlauf({ { 0, "#4a3159" }, { 1, "#22142f" } }),
	papier = P.verlauf({ { 0, "#fffaf0" }, { 1, "#f0dcb8" } }),
}
local aus = P.v2(0.5, 0.5)
local function ecke(r) return E("UICorner", { CornerRadius = P.udim(0, r) }) end
local function kreis() return E("UICorner", { CornerRadius = P.udim(1, 0) }) end
local function verlauf(v, dreh, t)
	if dreh == nil then dreh = 90 end
	if t == nil then t = 0 end
	return E("UIGradient", { Color = v, Rotation = dreh, Transparency = t })
end
local function strich(farbe, dicke, t, v, dreh)
	if t == nil then t = 0 end
	if dreh == nil then dreh = 45 end
	return E("UIStroke", { Color = farbe, Thickness = dicke, Transparency = t }, if v then { verlauf(v, dreh) } else {})
end
local function rand(l, o, r, u)
	return E("UIPadding", {
		PaddingLeft = P.udim(0, l),
		PaddingTop = P.udim(0, o),
		PaddingRight = P.udim(0, if r ~= nil then r else l),
		PaddingBottom = P.udim(0, if u ~= nil then u else o),
	})
end
local function liste(abst, o)
	if o == nil then o = {} end
	return E("UIListLayout", {
		FillDirection = if o.quer then "Horizontal" else "Vertical",
		Padding = P.udim(0, abst),
		HorizontalAlignment = if o.x ~= nil then o.x else "Left",
		VerticalAlignment = if o.y ~= nil then o.y else "Top",
		SortOrder = "LayoutOrder",
	})
end
local function raster(b, h, ab, o)
	if o == nil then o = {} end
	return E("UIGridLayout", {
		CellSize = P.o(b, h),
		CellPadding = P.o(ab, ab),
		HorizontalAlignment = if o.x ~= nil then o.x else "Left",
		VerticalAlignment = if o.y ~= nil then o.y else "Top",
		SortOrder = "LayoutOrder",
	})
end
-- Rahmen: unsichtbar, wenn keine Farbe angegeben ist
local function rahmen(eig, kinder)
	if kinder == nil then kinder = {} end
	return E("Frame", H.mische({ BackgroundTransparency = if eig.BackgroundColor3 then 0 else 1, BorderSizePixel = 0 }, eig), kinder)
end
local function text(inhalt, groesse, eig, kinder)
	if eig == nil then eig = {} end
	if kinder == nil then kinder = {} end
	return E("TextLabel", H.mische({ Text = inhalt, TextSize = groesse, TextColor3 = C.papier, Font = "text", BackgroundTransparency = 1, BorderSizePixel = 0 }, eig), kinder)
end
-- Dunkler Verlauf am oberen Rand, damit Titel über der hellen Welt lesbar bleiben
local function schleier(h, eig)
	if eig == nil then eig = {} end
	return E("Frame", H.mische({ Name = "Schleier", Size = P.ud(1, 0, 0, h), BackgroundColor3 = C.lack0, BorderSizePixel = 0, ZIndex = 0 }, eig), { verlauf(P.verlauf({ { 0, "#ffffff" }, { 1, "#ffffff" } }), 90, P.zfolge({ { 0, 0.12 }, { 0.55, 0.45 }, { 1, 1 } })) })
end
local function goldtext(inhalt, groesse, eig)
	if eig == nil then eig = {} end
	return text(inhalt, groesse, H.mische({ Font = "titel", TextColor3 = C.weiss }, eig), { verlauf(V.gold, 90), strich(C.lack0, 2) })
end
local function skaliert(s)
	if s == nil then s = 1 end
	return E("UIScale", { Name = "UIScale", Scale = s })
end
-- Runder Lichtschein aus durchsichtigen Scheiben
local function schein(d, farbe, staerke, eig)
	if staerke == nil then staerke = 0.07 end
	if eig == nil then eig = {} end
	local k = {}
	for i = 0, 6 do
		local r = d * (1 - i * 0.125)
		table.insert(k, E("Frame", {
			Size = P.o(r, r),
			Position = P.ud(0.5, 0, 0.5, 0),
			AnchorPoint = aus,
			BackgroundColor3 = farbe,
			BackgroundTransparency = 1 - staerke,
			BorderSizePixel = 0,
		}, { kreis() }))
	end
	return rahmen(H.mische({ Size = P.o(d, d), AnchorPoint = aus, ZIndex = 0 }, eig), k)
end
-- Kleine Raute
local function raute(d, farbe, eig, v)
	if eig == nil then eig = {} end
	return E("Frame", H.mische({ Size = P.o(d, d), Rotation = 45, AnchorPoint = aus, BackgroundColor3 = farbe, BorderSizePixel = 0 }, eig), if v then { verlauf(v, 45) } else {})
end
-- Pinselstrich: viele dünne Balken mit ausgefransten Enden
local function pinsel(b, h, farbe, eig, n)
	if eig == nil then eig = {} end
	if n == nil then n = 13 end
	local k = {}
	for i = 0, n - 1 do
		local q = (i + 0.5) / n
		local z = math.abs(math.sin(i * 12.9898 + 4.1) * 43758.5) % 1
		local z2 = math.abs(math.sin(i * 78.233 + 1.7) * 12543.3) % 1
		local bauch = 1 - math.abs(q - 0.5) * 0.34
		local w = b * bauch * (0.84 + z * 0.16)
		local x = b * (1 - bauch) * 0.5 + b * (0.05 * z2 - 0.01)
		table.insert(k, E("Frame", {
			Size = P.o(w, h / n + 1.6),
			Position = P.o(x, q * h - h / n / 2),
			BackgroundColor3 = farbe,
			BackgroundTransparency = if i == 0 or i == n - 1 then 0.45 else if z > 0.86 then 0.28 else 0.02,
			BorderSizePixel = 0,
		}, { ecke(3) }))
	end
	return E("Frame", H.mische({ Size = P.o(b, h), BackgroundTransparency = 1, BorderSizePixel = 0, ClipsDescendants = true }, eig), k)
end
-- Wellenmuster (Seigaiha) als ruhiger Hintergrund
local function wellen(b, h, d, farbe, t, eig)
	if eig == nil then eig = {} end
	local k = {}
	local zeilen = math.ceil(h / (d * 0.25)) + 1
	local sp = math.ceil(b / d) + 1
	for z = 0, zeilen - 1 do
		for s = 0, sp - 1 do
			local x = s * d - z % 2 * d / 2
			local y = z * d * 0.25
			table.insert(k, E("Frame", {
				Size = P.o(d, d),
				Position = P.o(x, y),
				BackgroundColor3 = C.lack1,
				BackgroundTransparency = 0,
				BorderSizePixel = 0,
				ZIndex = z + 1,
			}, {
				kreis(),
				strich(farbe, 1.5, t),
				E("Frame", { Size = P.o(d * 0.56, d * 0.56), Position = P.ud(0.5, 0, 0.5, 0), AnchorPoint = aus, BackgroundTransparency = 1 }, { kreis(), strich(farbe, 1.5, t) }),
			}))
		end
	end
	return E("CanvasGroup", H.mische({ Size = P.o(b, h), BackgroundTransparency = 1, BorderSizePixel = 0 }, eig), k)
end
-- Goldene Eckzier
local function eckzier(ax, ay, l)
	local sx = if ax < 0.5 then 1 else -1
	local sy = if ay < 0.5 then 1 else -1
	local function g(b, h, x, y)
		return E("Frame", {
			Size = P.o(b, h),
			Position = P.ud(ax, x * sx, ay, y * sy),
			AnchorPoint = P.v2(ax, ay),
			BackgroundColor3 = C.gold,
			BorderSizePixel = 0,
		})
	end
	return {
		g(l, 2, 12, 12),
		g(2, l, 12, 12),
		g(l * 0.42, 2, 18, 18),
		g(2, l * 0.42, 18, 18),
		raute(9, C.goldH, { Position = P.ud(ax, 13 * sx, ay, 13 * sy) }, V.gold),
	}
end
-- ── Tafel: das große Fenster ──
local function tafel(b, h, eig, kinder)
	if eig == nil then eig = {} end
	if kinder == nil then kinder = {} end
	local zier = {}
	for _, x in ipairs({ 0, 1 }) do
		for _, y in ipairs({ 0, 1 }) do
			for _, e in ipairs(eckzier(x, y, 46)) do
				table.insert(zier, e)
			end
		end
	end
	return E("Frame", H.mische({ Name = "Tafel", Size = P.o(b, h), BackgroundColor3 = C.weiss, BorderSizePixel = 0 }, eig), H.kette({ ecke(20), verlauf(V.lack, 90), strich(C.weiss, 3, 0, V.gold, 35), E("CanvasGroup", { Name = "Muster", Size = P.ud(1, 0, 1, 0), BackgroundTransparency = 1, BorderSizePixel = 0, ZIndex = 0 }, {
		ecke(20),
		wellen(b, 96, 64, C.gold, 0.9, { Position = P.ud(0, 0, 1, -84) }),
		E("Frame", {
			Size = P.ud(1, 0, 0, 120),
			Position = P.ud(0, 0, 1, -120),
			BackgroundColor3 = C.lack1,
			BorderSizePixel = 0,
			ZIndex = 30,
		}, { verlauf(P.verlauf({ { 0, "#ffffff" }, { 1, "#ffffff" } }), 90, P.zfolge({ { 0, 0 }, { 1, 0.85 } })) }),
		E("Frame", { Size = P.ud(1, 0, 0, 90), BackgroundColor3 = C.weiss, BorderSizePixel = 0 }, { verlauf(P.verlauf({ { 0, "#d8352a" }, { 1, "#d8352a" } }), 90, P.zfolge({ { 0, 0.72 }, { 1, 1 } })) }),
	}), E("Frame", {
		Name = "Innenlinie",
		Size = P.ud(1, -16, 1, -16),
		Position = P.o(8, 8),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
	}, { ecke(14), strich(C.gold, 1, 0.6) }) }, zier, kinder))
end
-- Schild mit Titel, sitzt oben auf der Tafelkante
local function titelschild(titel, kanji, b, eig)
	if eig == nil then eig = {} end
	local eng = b < 400
	local lang = eng and #H.zeichen(titel) > 11
	local gr = if lang then if #H.zeichen(titel) > 22 then 25 else 29 else if eng then 35 else 42
	local kx = if eng then 26 else 44
	local rand = if lang then 34 else if eng then 64 else 90
	return rahmen(H.mische({ Name = "Titel", Size = P.o(b, 62), Position = P.ud(0.5, 0, 0, -30), AnchorPoint = P.v2(0.5, 0), ZIndex = 5 }, eig), {
		E("Frame", { Size = P.ud(1, -40, 0, 50), Position = P.o(20, 6), BackgroundColor3 = C.weiss, BorderSizePixel = 0 }, { ecke(12), verlauf(V.lackRot, 90), strich(C.weiss, 2.5, 0, V.gold, 0) }),
		raute(26, C.weiss, { Position = P.ud(0, 20, 0, 31) }, V.gold),
		raute(26, C.weiss, { Position = P.ud(1, -20, 0, 31) }, V.gold),
		raute(14, C.rotD, { Position = P.ud(0, 20, 0, 31) }),
		raute(14, C.rotD, { Position = P.ud(1, -20, 0, 31) }),
		if lang then false else text(kanji, if eng then 32 else 40, { Size = P.o(46, 50), Position = P.o(kx, 6), Font = "kanji", TextColor3 = C.goldH }),
		if lang then false else text(kanji, if eng then 32 else 40, { Size = P.o(46, 50), Position = P.ud(1, -kx - 46, 0, 6), Font = "kanji", TextColor3 = C.goldH }),
		goldtext(titel, gr, { Size = P.ud(1, -2 * rand, 0, 50), Position = P.o(rand, 5) }),
	})
end
-- ── Knöpfe ── art: jade, gold, rot, dunkel
local KNOPF = {
	jade = { V.jade, "#eafff5", "#07382b" },
	gold = { V.goldRuhig, "#3a2206", "#fff3c4" },
	rot = { V.rot, "#fff1e6", "#5c0f14" },
	dunkel = { V.dunkel, "#fff4df", "#150c1e" },
}
local function knopf(inhalt, b, h, art, fn, eig, kinder)
	if eig == nil then eig = {} end
	if kinder == nil then kinder = {} end
	local s = feldKnopf(art)
	local gr = if eig._gross ~= nil then eig._gross else math.min(28, h * 0.48)
	local sk = skaliert(1)
	local flaeche = E("Frame", { Name = "Flaeche", Size = P.ud(1, 0, 1, -5), BackgroundColor3 = C.weiss, BorderSizePixel = 0, ZIndex = 2 }, H.kette({ ecke(math.min(16, h * 0.3)), verlauf(s[1], 90), strich(if art == "dunkel" then C.gold else C.weiss, 2, if art == "dunkel" then 0.35 else 0, if art == "dunkel" then nil else V.goldRuhig, 90), E("Frame", { Size = P.ud(1, -12, 0, h * 0.3), Position = P.o(6, 4), BackgroundColor3 = C.weiss, BorderSizePixel = 0 }, {
		ecke(math.min(12, h * 0.2)),
		verlauf(P.verlauf({ { 0, "#ffffff" }, { 1, "#ffffff" } }), 90, P.zfolge({ { 0, 0.68 }, { 1, 1 } })),
	}), text(inhalt, gr, { Name = "Text", Size = P.ud(1, 0, 1, 0), Font = "dick", TextColor3 = f(s[2]), ZIndex = 3 }, if art == "gold" then {} else { strich(f(s[3]), 1.5, 0.15) }) }, kinder))
	local k = E("TextButton", H.mische({ Name = "Knopf " .. inhalt, Text = "", Size = P.o(b, h), BackgroundTransparency = 1, BorderSizePixel = 0, AutoButtonColor = false }, eig), {
		E("Frame", {
			Name = "Schatten",
			Size = P.ud(1, 0, 1, -4),
			Position = P.o(0, 5),
			BackgroundColor3 = f(s[3]),
			BorderSizePixel = 0,
		}, { ecke(math.min(16, h * 0.3)), strich(C.lack0, 2, 0.2) }),
		flaeche,
		sk,
	})
	gefuehl(k, sk, flaeche)
	if fn then
		P.klick(k, fn)
	end
	return k
end
function feldKnopf(art)
	return if art == "jade" then KNOPF.jade else if art == "gold" then KNOPF.gold else if art == "rot" then KNOPF.rot else KNOPF.dunkel
end
-- Reaktion auf Finger und Maus: wächst, drückt sich ein, klackt
function gefuehl(k, sk, flaeche)
	P.ueber(k, function()
		P.tween(sk, { Scale = 1.045 }, 0.16, "Back")
		P.ton("schweb")
	end, function()
		P.tween(sk, { Scale = 1 }, 0.16)
		if flaeche then
			P.tween(flaeche, { Position = P.o(0, 0) }, 0.1)
		end
	end)
	P.gedrueckt(k, function()
		if flaeche then
			P.tween(flaeche, { Position = P.o(0, 4) }, 0.05)
		else
			P.tween(sk, { Scale = 0.94 }, 0.06)
		end
		P.ton("klick")
	end, function()
		if flaeche then
			P.tween(flaeche, { Position = P.o(0, 0) }, 0.18, "Back")
		else
			P.tween(sk, { Scale = 1.045 }, 0.16, "Back")
		end
	end)
end
local function knopfText(k, t)
	P.kind(P.kind(k, "Flaeche"), "Text").Text = t
end
-- Rundes Schließkreuz
local function kreuz(fn, eig)
	if eig == nil then eig = {} end
	local sk = skaliert(1)
	local function b(r)
		return E("Frame", {
			Size = P.o(20, 3.5),
			Position = P.ud(0.5, 0, 0.5, 0),
			AnchorPoint = aus,
			Rotation = r,
			BackgroundColor3 = C.papier,
			BorderSizePixel = 0,
		}, { ecke(2) })
	end
	local k = E("TextButton", H.mische({ Name = "Schliessen", Text = "", Size = P.o(48, 48), AnchorPoint = aus, Position = P.ud(1, -10, 0, 10), BackgroundColor3 = C.weiss, BorderSizePixel = 0, AutoButtonColor = false, ZIndex = 9 }, eig), { kreis(), verlauf(V.rot, 90), strich(C.weiss, 2.5, 0, V.gold, 90), b(45), b(-45), sk })
	gefuehl(k, sk)
	P.klick(k, fn)
	return k
end
-- ── Siegelstempel ── fertig = leuchtet in seiner Farbe
local function stempel(kanji, hex, d, an, eig)
	if eig == nil then eig = {} end
	local fa = f(hex)
	return rahmen(H.mische({ Name = "Stempel", Size = P.o(d, d) }, eig), {
		if an then schein(d * 1.7, fa, 0.06, { Position = P.ud(0.5, 0, 0.5, 0) }) else false,
		E("Frame", {
			Name = "Scheibe",
			Size = P.ud(1, 0, 1, 0),
			BackgroundColor3 = if an then f(H.mischfarbe(hex, "#0b0710", 0.55)) else C.lack1,
			BorderSizePixel = 0,
		}, {
			kreis(),
			strich(if an then C.weiss else C.lack3, d * 0.055, 0, if an then V.gold else nil, 60),
			E("Frame", {
				Size = P.ud(1, -d * 0.2, 1, -d * 0.2),
				Position = P.ud(0.5, 0, 0.5, 0),
				AnchorPoint = aus,
				BackgroundTransparency = 1,
			}, { kreis(), strich(if an then fa else C.lack3, d * 0.025, 0.1) }),
			text(kanji, d * 0.74, {
				Name = "Zeichen",
				Size = P.ud(1, 0, 1, 0),
				Font = "kanji",
				TextColor3 = if an then f(H.mischfarbe(hex, "#ffffff", 0.72)) else f("#6a5578"),
			}),
		}),
	})
end
-- Ein bis drei Sterne; leere Plätze bleiben dunkel
local function sterne(n, gr, eig)
	if eig == nil then eig = {} end
	return rahmen(H.mische({ Name = "Sterne", Size = P.o(gr * 3.3, gr * 1.15) }, eig), H.abbild({ 0, 1, 2 }, function(i)
		return text("★", gr, {
			Name = "Stern " .. i + 1,
			Size = P.o(gr * 1.1, gr * 1.15),
			Position = P.o(i * gr * 1.1, 0),
			TextColor3 = if i < n then C.gold else C.lack3,
			Font = "dick",
		}, { strich(if i < n then C.goldD else C.lack0, math.max(1, gr * 0.07)) })
	end))
end
-- Jademünze als Symbol
local function jade(d, eig)
	if eig == nil then eig = {} end
	return E("Frame", H.mische({ Name = "Jade", Size = P.o(d, d), BackgroundColor3 = C.weiss, BorderSizePixel = 0 }, eig), {
		kreis(),
		verlauf(V.jade, 60),
		strich(f("#c9ffe9"), math.max(1, d * 0.05), 0.05),
		E("Frame", {
			Size = P.ud(1, -d * 0.24, 1, -d * 0.24),
			Position = P.ud(0.5, 0, 0.5, 0),
			AnchorPoint = aus,
			BackgroundTransparency = 1,
		}, { kreis(), strich(C.jadeD, math.max(1, d * 0.045), 0.3) }),
		E("Frame", {
			Size = P.o(d * 0.3, d * 0.3),
			Position = P.ud(0.5, 0, 0.5, 0),
			AnchorPoint = aus,
			BackgroundColor3 = C.lack0,
			BorderSizePixel = 0,
		}, { ecke(d * 0.05), strich(f("#c9ffe9"), math.max(1, d * 0.045), 0.1) }),
	})
end
-- Preis: Symbol und Zahl nebeneinander
local function preis(n, gr, eig, farbe)
	if eig == nil then eig = {} end
	if farbe == nil then farbe = C.goldH end
	return rahmen(H.mische({ Name = "Preis", AutomaticSize = "X", Size = P.o(0, gr * 1.3) }, eig), {
		liste(gr * 0.26, { quer = true, y = "Center", x = if eig._mittig then "Center" else "Left" }),
		jade(gr * 1.02),
		text(H.tausender(n), gr * 1.12, { Name = "Zahl", Font = "dick", TextColor3 = farbe, AutomaticSize = "X", Size = P.o(0, gr * 1.3), LayoutOrder = 2 }),
	})
end
-- Fortschrittsbalken; liefert { rahmen, setze(anteil) }
local function balken(b, h, v, eig)
	if eig == nil then eig = {} end
	local fuell = E("Frame", { Name = "Fuellung", Size = P.ud(0, 0, 1, 0), BackgroundColor3 = C.weiss, BorderSizePixel = 0 }, { kreis(), verlauf(if v ~= nil then v else V.jade, 90) })
	local r = E("Frame", H.mische({ Name = "Balken", Size = P.o(b, h), BackgroundColor3 = C.lack0, BorderSizePixel = 0 }, eig), { kreis(), strich(C.gold, 1.5, 0.35), rahmen({ Size = P.ud(1, -4, 1, -4), Position = P.o(2, 2) }, { fuell }) })
	return {
		rahmen = r,
		fuell = fuell,
		setze = function(a, dauer)
			if dauer == nil then dauer = 0.3 end
			P.tween(fuell, { Size = P.ud(H.klemme(a, 0, 1), 0, 1, 0) }, dauer, "Quad")
		end,
	}
end
-- Schriftzeichen im Kästchen (Art der Quest, Tasten)
local function marke(zeichen, d, hex, eig, font)
	if eig == nil then eig = {} end
	if font == nil then font = "kanji" end
	return E("Frame", H.mische({ Name = "Marke", Size = P.o(d, d), BackgroundColor3 = f(H.mischfarbe(hex, "#0b0710", 0.62)), BorderSizePixel = 0 }, eig), {
		ecke(d * 0.24),
		strich(f(hex), math.max(1.5, d * 0.045), 0.15),
		text(zeichen, d * (if font == "kanji" then 0.74 else 0.62), { Size = P.ud(1, 0, 1, 0), Font = font, TextColor3 = f(H.mischfarbe(hex, "#ffffff", 0.7)) }),
	})
end
-- Trennlinie mit Raute
local function trenner(b, eig)
	if eig == nil then eig = {} end
	return rahmen(H.mische({ Size = P.o(b, 14) }, eig), {
		E("Frame", { Size = P.ud(1, 0, 0, 1.5), Position = P.ud(0, 0, 0.5, 0), BackgroundColor3 = C.gold, BorderSizePixel = 0 }, { verlauf(P.verlauf({ { 0, "#ffffff" }, { 1, "#ffffff" } }), 0, P.zfolge({ { 0, 1 }, { 0.5, 0.2 }, { 1, 1 } })) }),
		raute(9, C.weiss, { Position = P.ud(0.5, 0, 0.5, 0) }, V.gold),
	})
end
-- Dunkle Karte für Listen
local function karte(b, h, eig, kinder)
	if eig == nil then eig = {} end
	if kinder == nil then kinder = {} end
	return E("Frame", H.mische({ Size = P.o(b, h), BackgroundColor3 = C.weiss, BorderSizePixel = 0 }, eig), H.kette({ ecke(14), verlauf(P.verlauf({ { 0, "#37234a" }, { 1, "#1b1127" } }), 90), strich(C.gold, 1.5, 0.6) }, kinder))
end
-- Erledigt-Stempel 達 schräg über einer Karte
local function erledigt(d, eig)
	if eig == nil then eig = {} end
	return rahmen(H.mische({ Size = P.o(d, d), Rotation = -14 }, eig), {
		E("Frame", { Size = P.ud(1, 0, 1, 0), BackgroundTransparency = 1 }, { ecke(d * 0.2), strich(C.rot, d * 0.06) }),
		text("達", d * 0.84, { Size = P.ud(1, 0, 1, 0), Font = "kanji", TextColor3 = C.rot }),
	})
end

return {
	HEX = HEX,
	C = C,
	V = V,
	ecke = ecke,
	kreis = kreis,
	verlauf = verlauf,
	strich = strich,
	rand = rand,
	liste = liste,
	raster = raster,
	rahmen = rahmen,
	text = text,
	schleier = schleier,
	goldtext = goldtext,
	skaliert = skaliert,
	schein = schein,
	raute = raute,
	pinsel = pinsel,
	wellen = wellen,
	tafel = tafel,
	titelschild = titelschild,
	knopf = knopf,
	gefuehl = gefuehl,
	knopfText = knopfText,
	kreuz = kreuz,
	stempel = stempel,
	sterne = sterne,
	jade = jade,
	preis = preis,
	balken = balken,
	marke = marke,
	trenner = trenner,
	karte = karte,
	erledigt = erledigt,
}
`,

'Gemeinsam/Kern/Tempel': `-- Der Jadetempel: Siegeltor, fünf Gaben, Drachenritual
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local D = require(script.Parent.Daten)
local R = require(script.Parent.Regeln)
local B = require(script.Parent.Teile)
local K = require(script.Parent.Kopf)
local A = require(script.Parent.Aufgabe)
local F = require(script.Parent.Fenster)
local E = require(script.Parent.Enthuellung)
local Laufen = require(script.Parent.Laufen)
local M_Ziele = require(script.Parent.Ziele)
local ziel = M_Ziele.ziel
local M_Sitzung = require(script.Parent.Sitzung)
local S, frage, sperre, frei, beiAenderung = M_Sitzung.S, M_Sitzung.frage, M_Sitzung.sperre, M_Sitzung.frei, M_Sitzung.beiAenderung

local waechterPruefen, inschrift, zeige, aufraeumen, schuppeLegen
local C = B.C
local V = B.V
local RAD = 0.0174533
local T = {
	sockel = {},
	spiegel = H.kette(D.SPIEGEL.start),
	strahlen = {},
	waechter = H.kette(D.WAECHTERSTART),
	laeuft = false,
	gui = nil,
	kristall = false,
	perle = false,
	rauch = false,
	quelle = nil,
}
local function hat(id) return S.stand.gaben[id] == true end
local function oben()
	local p = P.ich()
	return p[3] < -100 and p[2] > 30
end
-- ── Siegeltor ──
local function torStellen(w)
	P.gruppe("torL", { 0, 0, 0, 0, w, 0 })
	P.gruppe("torR", { 0, 0, 0, 0, -w, 0 })
end
local function siegelWeg()
	for i = 0, 4 do
		P.gruppe("siegel:" .. i + 1, { 0, -60, 0, 0, 0, 0 })
	end
end
local function torOffen()
	torStellen(104)
	siegelWeg()
	P.gruppe("ketten", { 0, -60, 0, 0, 0, 0 })
	P.sperre("tor", false)
	for i = 0, 4 do
		P.licht(24 + i, 1)
	end
	P.licht(6, 1)
	P.licht(7, 1)
end
local function torZeremonie(danach)
	local r = frage("tor")
	if not r.ok then
		P.ton("falsch")
		K.hinweis(r.grund, "#ff6a4e")
		return
	end
	sperre(true)
	P.namenAn(false)
	local hoch = P.schirm().art == "hoch"
	P.kameraFahrt({ 0, 5.4, if hoch then -22 else -31 }, { 0, 7.4, -56 }, 1.4, "Sine", 56)
	P.versetze({ 0, 1, -44 }, 180)
	task.wait(1.5)
	local ich = P.ich()
	for i = 0, 4 do
		local g = D.GEBER[i + 1]
		local z = P.punkt("siegel" .. i + 1)
		local d = P.ding("siegelscheibe", { ich[1], ich[2] + 4, ich[3] }, 0, 0.3)
		local s = if i % 2 == 0 then 1 else -1
		P.dingFarbe(d, g.farbe)
		P.ton("hauch")
		P.animiere(0.85, function(t)
			local e = H.glatt(t / 0.85)
			P.dingSkala(d, 0.3 + e * 0.9)
			P.dingSetze(d, {
				H.zwischen(ich[1], z[1], e) + math.sin(e * 3.14) * 6 * s,
				H.zwischen(ich[2] + 4, z[2], e) + math.sin(e * 3.14) * 3.4,
				H.zwischen(ich[3], z[3] + 0.5, e),
			}, 0, 0, (1 - e) * 360)
		end)
		task.wait(0.86)
		P.licht(24 + i, 1.6)
		P.puff({ z[1], z[2], z[3] + 0.6 }, "ring", 1, g.farbe)
		P.puff({ z[1], z[2], z[3] + 0.6 }, "gold", 24, g.farbe)
		P.puff({ z[1], z[2], z[3] + 0.6 }, "strich", 12, g.farbe)
		P.ton("siegel", { stufe = i })
		P.wackel(0.18 + i * 0.05, 0.3)
		P.dingWeg(d)
		task.wait(0.22)
	end
	-- Die fünf Siegel wirbeln zusammen, die Ketten springen, das Tor geht auf
	task.wait(0.4)
	P.ton("wirbel")
	P.animiere(1.15, function(t)
		local e = H.glatt(t / 1.15)
		local w = e * e * 9
		for i = 0, 4 do
			local z = P.punkt("siegel" .. i + 1)
			local a = (90 + i * 72) * RAD + w
			local r = 3.6 * (1 - e)
			P.gruppe("siegel:" .. i + 1, { math.cos(a) * r - z[1], 6.6 + math.sin(a) * r - z[2], e * 1.2, 0, 0, w * 40 })
		end
	end, siegelWeg)
	task.wait(1.12)
	P.puff({ 0, 6.6, -53.6 }, "welle", 1, "#ffd27a")
	P.puff({ 0, 6.6, -53.6 }, "strich", 30, "#8dffcb")
	K.blitz("#fff0c0", 0.5, 0.5)
	P.ton("kette")
	P.wackel(0.4, 0.6)
	P.puff({ 0, 7, -54 }, "gold", 60)
	P.animiere(1.1, function(t) P.gruppe("ketten", { 0, -t * t * 14, t * 1.6, t * 34, 0, 0 }) end, function() P.gruppe("ketten", { 0, -60, 0, 0, 0, 0 }) end)
	task.wait(0.7)
	P.ton("beben")
	P.wackel(0.5, 2.6)
	P.licht(7, 1)
	P.licht(6, 1)
	P.sperre("tor", false)
	P.animiere(3, function(t)
		local e = H.glatt(t / 3)
		torStellen(104 * e)
		if math.random() < 0.3 then
			P.puff({ math.random() * 12 - 6, 1.6, -56 }, "staub", 3)
		end
	end)
	task.wait(1.5)
	-- Kamera fliegt durchs Tor und zwischen den roten Toren die Treppe hinauf
	P.zeigeIch(false)
	P.kameraFahrt({ 0, 6.4, -61 }, { 0, 32, -118 }, 1.5, "Quad", 62, "In")
	task.wait(1.5)
	P.kameraFahrt({ 0, 46.6, -138 }, { 0, 50, -210 }, 4.2, "Quad", 62, "Out")
	task.wait(1)
	P.ton("gong")
	task.wait(2.3)
	K.banner("Der Jadetempel", "Finde fünf Gaben und wecke den Drachen", "龍", "#17a877", 2)
	P.zeigeIch(true)
	P.kameraFrei(1.2)
	task.wait(1)
	P.namenAn(true)
	sperre(false)
	if danach then
		danach()
	end
end
-- ── Gaben ── eine Gabe erscheint, fliegt beim Berühren zu ihrem Sockel am Ritualkreis
local function sockelStellen()
	H.jedes(D.GABEN, function(g, i)
		local d = T.sockel[g.id]
		local an = hat(g.id)
		if an and not d then
			local p = P.punkt("sockel" .. i + 1)
			H.setzeFeld(T.sockel, g.id, P.ding("gabe:" .. g.id, p, 0, 1.1))
		elseif not an and d then
			P.dingWeg(d)
			H.setzeFeld(T.sockel, g.id, nil)
		end
	end)
	P.licht(23, if R.gabenZahl(S.stand) >= 5 then 1.1 else 0.15 + R.gabenZahl(S.stand) * 0.12)
end
local function nimm(g, p, menge)
	local r = frage("gabe", { id = g.id, menge = menge })
	if not r.ok then
		K.hinweis(r.grund, "#ff6a4e")
		P.ton("falsch")
		return false
	end
	P.ton("fanfare")
	P.puff(p, "gold", 40)
	P.puff(p, "ring", 1, g.farbe)
	P.puff(p, "jade", 30, g.farbe)
	E.jadeRegen(r.lohn)
	task.wait(0.3)
	K.banner(g.name, r.anzahl .. " von 5 Gaben gefunden", g.kanji, "#17a877", 1.1)
	if r.anzahl >= 5 then
		K.hinweis("Alle fünf Gaben liegen bereit. Geh zum Ritualkreis!", "#38f0a8")
	end
	return true
end
-- Gabe liegt an einem Ort, bis der Spieler sie berührt
local function auslegen(g, p, solange, weg)
	local d = P.ding("gabe:" .. g.id, p, 0, 1.25)
	local h = { an = true, bild = nil }
	P.puff({ p[1], p[2] + 1.5, p[3] }, "jade", 30, g.farbe)
	h.bild = P.jedesBild(function()
		local i = P.ich()
		if hat(g.id) or solange and not solange() then
			h.ende()
			if weg then
				weg()
			end
		elseif frei() and H.abstand({ i[1], i[2] + 2, i[3] }, { p[1], p[2] + 1.5, p[3] }) < 5 then
			h.ende()
			P.lauf(function() nimm(g, p, nil) end)
		end
	end)
	h.ende = function()
		P.trenne(h.bild)
		P.dingWeg(d)
	end
	return h
end
-- Mondspiegel: Strahl über vier drehbare Spiegel in den Kristall lenken
local function spiegelOrt(q, y)
	if y == nil then y = 0 end
	return { D.SPIEGEL.mitte[1] + q[1], D.SPIEGEL.mitte[2] + D.SPIEGEL.hoehe + y, D.SPIEGEL.mitte[3] + q[2] }
end
local function treffer(x, z, dx, dz)
	-- nächster Körper auf dem Strahl
	local b = nil
	local m = 26
	local function pruefe(q, r, art, nr)
		local ox = q[1] - x
		local oz = q[2] - z
		local l = ox * dx + oz * dz
		if l < 0.8 or l >= m then
			return
		end
		local a = math.abs(ox * dz - oz * dx)
		if a < r then
			m = if art == "stein" then l - r else l
			b = { art = art, nr = nr, p = q }
		end
	end
	H.jedes(D.SPIEGEL.spiegel, function(q, i) pruefe(q, 0.9, "spiegel", i) end)
	pruefe(D.SPIEGEL.ziel, D.SPIEGEL.kristall, "ziel", 0)
	for _, s in ipairs(D.SPIEGEL.stein) do
		pruefe(s, s[3], "stein", 0)
	end
	return { b = b, m = m }
end
local function strahlWeg()
	-- Punkte des Mondstrahls; trifft = Kristall erreicht
	local l = { D.SPIEGEL.quelle }
	local x = D.SPIEGEL.quelle[1]
	local z = D.SPIEGEL.quelle[2]
	local dx = 1
	local dz = 0
	for n = 0, 6 do
		local t = treffer(x, z, dx, dz)
		local b = t.b
		if not b then
			table.insert(l, { x + dx * t.m, z + dz * t.m })
			return { l = l, trifft = false }
		end
		if b.art == "stein" then
			table.insert(l, { x + dx * t.m, z + dz * t.m })
			return { l = l, trifft = false }
		end
		table.insert(l, b.p)
		if b.art == "ziel" then
			return { l = l, trifft = true }
		end
		local a = T.spiegel[b.nr + 1] * 45 * RAD
		local nx = math.sin(a)
		local nz = math.cos(a)
		local s = dx * nx + dz * nz
		if s > -0.1 then
			return { l = l, trifft = false }
		end
		x = b.p[1]
		z = b.p[2]
		local rx = dx - 2 * s * nx
		local rz = dz - 2 * s * nz
		dx = if math.abs(rx) < 0.01 then 0 else rx
		dz = if math.abs(rz) < 0.01 then 0 else rz
	end
	return { l = l, trifft = false }
end
local function strahlZeichnen()
	local w = strahlWeg()
	for i = 0, 6 do
		if i < #w.l - 1 and not hat("spiegel") then
			P.strahlSetze(T.strahlen[i + 1], spiegelOrt(w.l[i + 1]), spiegelOrt(w.l[i + 2]))
		else
			P.strahlSetze(T.strahlen[i + 1], nil, nil)
		end
	end
	P.licht(14, if w.trifft or hat("spiegel") then 1.6 else 0.2)
	if w.trifft and not hat("spiegel") and not T.kristall then
		T.kristall = true
		local p = P.punkt("kristall")
		P.ton("fanfare")
		K.blitz("#cfe8ff", 0.4, 0.6)
		P.puff({ p[1], p[2] + 2.4, p[3] }, "gold", 40, "#cfe8ff")
		P.puff({ p[1], p[2] + 2.4, p[3] }, "welle", 1, "#cfe8ff")
		auslegen(D.GABEN[1], { p[1] - 3.4, p[2] - 0.8, p[3] + 2.6 }, nil, function()
			T.kristall = false
			strahlZeichnen()
		end)
	end
end
local function spiegelBauen()
	for i = 0, 6 do
		table.insert(T.strahlen, P.strahl("#dcefff", 0.24))
	end
	H.jedes(D.SPIEGEL.spiegel, function(q, i)
		local n = "spiegel:" .. i + 1
		P.gruppe(n, { 0, 0, 0, 0, T.spiegel[i + 1] * 45, 0 })
		local p = P.punkt("spiegel" .. i + 1)
		local dreht = false
		ziel({ p[1], p[2] + 1, p[3] }, 5.4, "Spiegel drehen", function()
			if dreht then
				return
			end
			dreht = true
			local von = T.spiegel[i + 1]
			T.spiegel[i + 1] = von + 1
			P.ton("ring", { stufe = i })
			P.animiere(0.3, function(t) P.gruppe(n, { 0, 0, 0, 0, (von + H.glatt(t / 0.3)) * 45, 0 }) end, function()
				dreht = false
				strahlZeichnen()
			end)
		end, function() return not hat("spiegel") and not T.kristall end)
	end)
	strahlZeichnen()
end
-- Ewiger Weihrauch: Glocke schlagen, dem Rauch folgen, solange sie klingt
local function rauchlauf()
	T.rauch = true
	Laufen.verbiete(true)
	local w = H.einer(D.RAUCHWEGE)
	local p = P.punkt("tempelglocke")
	local g = D.GABEN[3]
	local pkt = H.abbild(w, function(q) return { q[1], H.oder(P.boden(q[1], q[2], 60), 40.2) + 1.2, q[2] } end)
	P.ton("grossglocke")
	P.wackel(0.25, 0.5)
	P.puff({ p[1], p[2] + 6, p[3] }, "welle", 1, "#ffd27a")
	P.animiere(6, function(t) P.gruppe("tempelglocke", { 0, 0, 0, math.sin(t * 3) * 11 * (1 - t / 6), 0, 0 }) end, function() P.gruppe("tempelglocke", nil) end)
	local l = 0
	local laenge = { 0 }
	for i = 1, #pkt - 1 do
		l += H.abstand(pkt[i + 1], pkt[i])
		table.insert(laenge, l)
	end
	local dauer = l / 15 + 9
	local function ort(s)
		local i = 1
		while i < #pkt - 1 and laenge[i + 1] < s do
			i += 1
		end
		local e = H.klemme((s - laenge[i]) / (laenge[i + 1] - laenge[i]), 0, 1)
		local a = pkt[i]
		local b = pkt[i + 1]
		return { H.zwischen(a[1], b[1], e), H.zwischen(a[2], b[2], e) + math.sin(s * 0.4) * 0.5, H.zwischen(a[3], b[3], e) }
	end
	K.hinweis("Folge dem Rauch, solange die Glocke klingt!", g.farbe)
	local t = 0
	local n = 0
	local gong = 0
	local klar = false
	local zuende = pkt[#pkt]
	local h = auslegen(g, { zuende[1], zuende[2] - 1, zuende[3] }, function() return not klar end)
	local gu = P.gui("Rauch", 8)
	local art = P.schirm().art
	local unten = if art == "hoch" then -290 else if art == "quer" then -118 else -170
	local bal = B.balken(260, 14, V.goldRuhig, { Position = P.ud(0.5, -130, 1, unten), Parent = gu })
	B.text("Die Glocke klingt", 18, { Size = P.o(260, 22), Position = P.ud(0.5, -130, 1, unten - 26), Font = "dick", Parent = gu }, { B.strich(C.lack0, 2) })
	while t < dauer and not hat("rauch") do
		local dt = task.wait(0)
		t += dt
		n -= dt
		gong -= dt
		bal.setze(1 - t / dauer, 0.1)
		if n <= 0 then
			n = 0.09
			local kopf = math.min(l, t * 26)
			P.puff(ort(kopf), "weihrauch", 3)
			P.puff(ort(math.random() * kopf), "weihrauch", 2)
			if kopf < l then
				P.puff(ort(kopf), "gold", 2, "#ffd9a0")
			end
		end
		if gong <= 0 then
			gong = 3
			P.ton("grossglocke", { laut = 0.5 * (1 - t / dauer) + 0.1 })
		end
	end
	P.weg(gu)
	klar = true
	if not hat("rauch") then
		h.ende()
		task.wait(0.1)
		if not hat("rauch") then
			K.hinweis("Der Rauch ist verweht. Schlag die Glocke noch einmal!", "#ff6a4e")
			P.ton("hauch")
		end
	end
	T.rauch = false
	Laufen.verbiete(false)
end
-- Mondwasser: Schale zum Kreis tragen, ohne zu verschütten
local function wasserTragen()
	local g = D.GABEN[4]
	local q = P.punkt("quelle")
	local m = P.punkt("kreis")
	local k = A.neu({ farbe = g.farbe, kanji = g.kanji }, {
		id = "quelle",
		art = "suche",
		titel = "Mondwasser",
		kurz = "Trag die Schale zum Ritualkreis. Renn nicht und spring nicht!",
	}, 0)
	T.quelle = k
	k.zahl = 100
	k.ziel = 100
	S.quest = k
	K.questAnzeige()
	P.ton("platsch")
	P.puff({ q[1], q[2] + 2, q[3] }, "wasser", 20)
	P.traegt(true)
	A.rest(k, function() P.traegt(false) end)
	local s = A.ding(k, "gabe:quelle", q, 0, 0.8)
	A.schleichen(k)
	local voll = 100
	local alt = P.blick()
	local sprung = false
	local warnung = 0
	A.bild(k, function(dt)
		local p = P.ich()
		local a = P.blick() * RAD
		local v = P.tempo()
		P.dingSetze(s, { p[1] + math.sin(a) * 1.7, p[2] + 2.5, p[3] + math.cos(a) * 1.7 }, math.min(12, v * 0.5), P.blick(), math.sin(P.jetzt() * 6) * v * 0.3)
		local weg = 0.35 + math.max(0, v - 9.5) * 1.7
		local dw = math.abs(H.rest(P.blick() - alt + 180, 360) - 180) / math.max(dt, 0.001)
		alt = P.blick()
		if dw > 260 then
			weg += 6
		end
		if not P.amBoden() then
			if not sprung then
				sprung = true
				voll -= 9
				P.ton("platsch", { leise = true })
				P.puff({ p[1], p[2] + 3, p[3] }, "wasser", 14)
			end
		else
			sprung = false
		end
		if weg > 5 then
			warnung -= dt
			if warnung <= 0 then
				warnung = 0.5
				P.puff({ p[1] + math.sin(a) * 1.7, p[2] + 3, p[3] + math.cos(a) * 1.7 }, "wasser", 6)
				P.ton("tropfen")
			end
		end
		voll = math.max(0, voll - weg * dt)
		k.zahl = math.floor(voll)
		K.questWerte()
		if voll < g.mindest then
			A.beende(k, false, "Zu viel verschüttet. Füll die Schale noch einmal!")
		elseif H.flach(p, m) < 15.5 then
			A.beende(k, true)
		end
	end)
	P.dingSkala(s, 0.8)
	K.hinweis("Der Lichtstrahl zeigt dir den Kreis. Geh langsam!", g.farbe)
	local licht = A.ding(k, "lichtsaeule", m)
	P.dingFarbe(licht, g.farbe)
	while not k.ende do
		task.wait(0)
	end
	local p = P.ich()
	A.raeume(k)
	S.quest = nil
	K.questAnzeige()
	T.quelle = nil
	if k.ok then
		nimm(g, { p[1], p[2] + 2, p[3] }, math.floor(voll))
	else
		P.ton("falsch")
		K.hinweis(k.grund, "#ff6a4e")
	end
end
-- Vier Wächter drehen
local function waechterBauen()
	local g = D.GABEN[5]
	local NAMEN = { "Drache", "Tiger", "Phönix", "Schildkröte" }
	for i = 0, 3 do
		local n = "waechter:" .. i + 1
		local p = P.punkt("waechter" .. i + 1)
		local dreht = false
		P.gruppe(n, { 0, 0, 0, 0, T.waechter[i + 1] * 90, 0 })
		ziel({ p[1], p[2] + 1, p[3] }, 5.6, NAMEN[i + 1] .. " drehen", function()
			if dreht then
				return
			end
			dreht = true
			local von = T.waechter[i + 1]
			T.waechter[i + 1] = von + 1
			P.ton("stein")
			P.animiere(0.7, function(t)
				P.gruppe(n, { 0, 0, 0, 0, (von + H.glatt(t / 0.7)) * 90, 0 })
				if math.random() < 0.2 then
					P.puff({ p[1], p[2] + 1, p[3] - 3 }, "staub", 2)
				end
			end, function()
				dreht = false
				waechterPruefen()
			end)
		end, function() return not hat("perle") and not T.perle end)
	end
	local st = P.punkt("stele")
	ziel({ st[1], st[2] + 1, st[3] }, 5, "Inschrift lesen", function() inschrift(g) end)
end
function waechterPruefen()
	if T.perle or hat("perle") or not H.alle(D.WAECHTERLOESUNG, function(x, i) return H.rest(T.waechter[i + 1], 4) == x end) then
		return
	end
	T.perle = true
	P.licht(13, 1.6)
	P.ton("beben")
	P.wackel(0.4, 1)
	local p = P.punkt("stele")
	for i = 0, 3 do
		local q = P.punkt("waechter" .. i + 1)
		P.puff({ q[1], q[2] + 5, q[3] - 4 }, "jade", 40)
		P.puff({ q[1], q[2] + 5, q[3] - 4 }, "ring", 1, "#38f0a8")
	end
	P.spaeter(0.8, function()
		P.ton("fanfare")
		auslegen(D.GABEN[5], { p[1], p[2], p[3] + 1.5 }, nil, function() T.perle = false end)
	end)
end
function inschrift(g)
	F.auf("Inschrift der vier Wächter", "四", { gross = { 720, 400 }, quer = { 720, 350 }, hoch = { 384, 460 } }, function(t, art)
		local hoch = art == "hoch"
		P.E("Frame", { Size = P.ud(1, -56, 1, -84), Position = P.o(28, 52), BackgroundColor3 = C.weiss, BorderSizePixel = 0, Parent = t }, {
			B.ecke(12),
			B.verlauf(V.papier, 90),
			B.strich(C.goldD, 2),
			B.text(g.text, if hoch then 21 else 27, {
				Size = P.ud(1, -40, 1, -20),
				Position = P.o(20, 10),
				TextWrapped = true,
				LineHeight = 1.35,
				TextColor3 = P.farbe("#2a1c30"),
			}),
		})
	end)
end
-- Fünf Marken oben rechts: antippen zeigt den Hinweis zur Gabe
local function anzeige()
	P.leere(T.gui)
	local a = P.schirm()
	local an = S.stand.tor and oben() and not S.quest and frei()
	T.gui.Visible = an
	if not an then
		return
	end
	local s = if a.art == "hoch" then 0.82 else if a.art == "quer" then 0.8 else 1
	local kopf = H.klemme(math.min(a.h / 760, a.b / 1080), 0.62, 1.15)
	local tief = if a.b / 2 - 16 - 352 * s < 150 * kopf then 24 + 64 * kopf else 16
	local l = P.E("Frame", {
		Size = P.o(352, 92),
		Position = if a.art == "hoch" then P.ud(0.5, 0, 0, 122 + a.oben) else P.ud(1, -16, 0, tief),
		AnchorPoint = if a.art == "hoch" then P.v2(0.5, 0) else P.v2(1, 0),
		BackgroundColor3 = C.weiss,
		BackgroundTransparency = 0.06,
		BorderSizePixel = 0,
		Parent = T.gui,
	}, {
		B.ecke(18),
		B.verlauf(V.lack, 90),
		B.strich(P.farbe("#38f0a8"), 2, 0.2),
		B.skaliert(s),
		B.text("Fünf Gaben", 22, { Size = P.ud(1, 0, 0, 24), Position = P.o(0, 4), Font = "titel", TextColor3 = C.goldH }),
	})
	H.jedes(D.GABEN, function(g, i)
		local da = hat(g.id)
		local sk = B.skaliert(1)
		local k = P.E("TextButton", {
			Name = g.id,
			Text = "",
			Size = P.o(56, 56),
			Position = P.o(16 + i * 66, 29),
			BackgroundTransparency = 1,
			BorderSizePixel = 0,
			AutoButtonColor = false,
			Parent = l,
		}, { B.stempel(g.kanji, g.farbe, 52, da, { Position = P.o(2, 2) }), sk })
		B.gefuehl(k, sk)
		P.klick(k, function()
			K.hinweis(if da then g.name .. " liegt schon am Kreis." else g.name .. ": " .. g.kurz, g.farbe)
			if not da then
				zeige(g)
			end
		end)
	end)
end
local saeule = nil
function zeige(g)
	local p = P.punkt(g.ort)
	if saeule then
		P.dingWeg(saeule)
	end
	local d = P.ding("lichtsaeule", { p[1], p[2], p[3] })
	P.dingFarbe(d, g.farbe)
	saeule = d
	P.ton("glitzer")
	P.spaeter(12, function()
		P.dingWeg(d)
		if saeule == d then
			saeule = nil
		end
	end)
end
-- ── Ritual ──
-- Drachenruf: fünf Lichtringe ziehen sich zusammen. Wer im richtigen Moment tippt, ruft einen größeren Drachen.
local function drachenruf(m)
	local g = P.gui("Drachenruf", 24)
	local z = { tipp = false }
	local a = P.schirm()
	local gr = math.min(a.b * 0.5, a.h * 0.42, 300)
	local ort = P.ud(0.5, 0, if a.art == "hoch" then 0.455 else 0.415, 0)
	local mitte = P.v2(0.5, 0.5)
	local n = 0
	local f = P.E("TextButton", {
		Name = "Rufen",
		Text = "",
		Size = P.ud(1, 0, 1, 0),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		AutoButtonColor = false,
		Parent = g,
	})
	P.klick(f, function() z.tipp = true end)
	local ta = P.aufTaste(function(t, an)
		if an and (t == "E" or t == "Leer" or t == "Ja") then
			z.tipp = true
		end
	end)
	local sagt = B.text("Tippe, wenn sich die Ringe berühren!", if a.art == "gross" then 30 else 22, {
		Size = P.ud(1, 0, 0, 40),
		Position = P.ud(0, 0, 1, if a.art == "hoch" then -190 else -70),
		Font = "dick",
		TextColor3 = C.goldH,
		Parent = g,
	}, { B.strich(C.lack0, 3) })
	local fest = P.E("Frame", {
		Size = P.o(gr * 0.5, gr * 0.5),
		Position = ort,
		AnchorPoint = mitte,
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		Parent = g,
	}, { B.kreis(), B.strich(C.goldH, 5, 0.1) })
	task.wait(1)
	for i = 0, 4 do
		local hex = D.GABEN[i + 1].farbe
		local dauer = 1.15 - i * 0.11
		local r = P.E("Frame", {
			Size = P.o(gr * 1.7, gr * 1.7),
			Position = ort,
			AnchorPoint = mitte,
			BackgroundTransparency = 1,
			BorderSizePixel = 0,
			Parent = g,
		}, { B.kreis(), B.strich(P.farbe(hex), 9, 0.05) })
		P.ton("don")
		z.tipp = false
		local t = 0
		local wie = 0
		while t < dauer * 1.22 and wie == 0 do
			t += task.wait(0)
			local e = 1.7 - 1.2 * t / dauer
			r.Size = P.o(gr * e, gr * e)
			if z.tipp then
				wie = if math.abs(e - 0.5) < 0.13 then 1 else -1
			end
		end
		P.weg(r)
		if wie == 1 then
			n += 1
			sagt.Text = if i == 4 and n == 5 then "Perfekt! Der Drache hört dich." else "Getroffen!"
			P.ton("siegel", { stufe = i })
			K.blitz(hex, 0.22, 0.3)
			P.puff({ m[1], m[2] + 8.4, m[3] }, "jade", 34, hex)
			P.puff({ m[1], m[2] + 8.4, m[3] }, "ring", 1, hex)
			P.wackel(0.15, 0.2)
			fest.BackgroundColor3 = P.farbe(hex)
			fest.BackgroundTransparency = 0.5
			P.tween(fest, { BackgroundTransparency = 1 }, 0.35)
		else
			sagt.Text = if wie == -1 then "Knapp daneben" else "Zu spät"
			P.ton("leise")
		end
		task.wait(0.42)
	end
	task.wait(0.3)
	P.tasteWeg(ta)
	P.weg(g)
	return n
end
local GLIEDER = 26
local function drachenbahn(t, m)
	-- Weg des Drachen: aus dem Boden, in Spiralen hinauf, Schleife, Sturz in die Münze
	local a = t * 1.75 + 0.6
	local r = 3 + 9.5 * H.glatt(t / 2.4) + 5 * H.glatt((t - 4) / 2.6)
	local y = -12 + 26 * H.glatt(t / 3.6) + 13 * H.glatt((t - 2.6) / 3.4) - 6 * H.glatt((t - 6) / 1.6)
	local p = { m[1] + math.cos(a) * r, m[2] + y + math.sin(t * 2.3) * 1.2, m[3] + math.sin(a) * r }
	local e = H.glatt((t - 7.4) / 2.2)
	return { H.zwischen(p[1], m[1], e), H.zwischen(p[2], m[2] + 8.4, e * e), H.zwischen(p[3], m[3], e) }
end
local function zeremonie(w)
	local m = P.punkt("kreis")
	local hoch = P.schirm().art == "hoch"
	sperre(true)
	P.namenAn(false)
	P.versetze({ m[1], m[2], m[3] + 12.5 }, 180)
	P.kameraFahrt({ m[1] - 4, m[2] + 6.4, m[3] + (if hoch then 27 else 24) }, { m[1], m[2] + 6, m[3] }, 1.6, "Sine", if hoch then 70 else 58)
	P.musik(4)
	P.licht(23, 1.4)
	P.ton("gong")
	task.wait(1.2)
	local coin = P.ding("muenze:" .. w.bild, { m[1], m[2] + 2, m[3] }, 0, 0.1)
	local farben = H.abbild(D.GABEN, function(g) return g.farbe end)
	local linien = H.abbild(farben, function(f) return P.strahl(f, 0.3) end)
	local mitte = { m[1], m[2] + 8.4, m[3] }
	local z = 0
	local dreh = P.jedesBild(function(dt)
		z += dt
		local e = H.glatt(z / 1.8)
		P.dingSkala(coin, 0.1 + e * 1.15)
		P.dingSetze(coin, { m[1], m[2] + 2 + e * 6.4 + math.sin(z * 1.6) * 0.2, m[3] }, 0, z * 90, 0)
	end)
	task.wait(1.2)
	for i = 0, 4 do
		local p = P.punkt("sockel" .. i + 1)
		local g = D.GABEN[i + 1]
		P.strahlSetze(linien[i + 1], { p[1], p[2] + 1.8, p[3] }, mitte)
		P.ton("siegel", { stufe = i })
		P.puff({ p[1], p[2] + 1.6, p[3] }, "jade", 24, g.farbe)
		P.puff({ p[1], p[2] + 1.6, p[3] }, "ring", 1, g.farbe)
		P.wackel(0.1 + i * 0.05, 0.3)
		task.wait(0.42)
	end
	local ruf = drachenruf(m)
	K.hinweis(if ruf >= 5 then "Alle fünf Rufe! Der große Drache erwacht." else if ruf >= 3 then "Der Drache hat dich gehört." else "Der Drache blinzelt verschlafen.", "#8dffcb")
	P.ton("beben")
	P.wackel(0.55, 2.4)
	K.blitz("#38f0a8", 0.3, 0.8)
	for i = 0, 4 do
		P.puff({ m[1], m[2] + 0.4, m[3] }, "welle", 1, "#8dffcb")
		P.puff({ m[1], m[2] + 0.4, m[3] }, "aufstieg", 26)
		task.wait(0.2)
	end
	local teile = {}
	for i = 0, GLIEDER - 1 do
		local art = if i == 0 then "drachenkopf" else if i == GLIEDER - 1 then "drachenschweif" else if i == 4 or i == 15 then "drachenbein" else if i % 2 == 0 then "drachenglied" else "drachenglied2"
		local gr = if i == 0 then 0.92 else 1.12 * (1 - math.max(0, i - 10) / GLIEDER * 0.85)
		table.insert(teile, {
			d = P.ding(art, { m[1], m[2] - 30, m[3] }, 0, gr * (0.92 + ruf * 0.045)),
			ab = i * 0.088 + (if i > 0 then 0.06 else 0),
			weg = false,
		})
	end
	local t = 0
	P.ton("bruell")
	P.kameraFahrt({ m[1] - 5, m[2] + 5, m[3] + 30 }, { m[1], m[2] + (if hoch then 12 else 13), m[3] }, 4.2, "Sine", if hoch then 86 else 66)
	local flug = P.jedesBild(function(dt)
		t += dt
		for _, x in ipairs(teile) do
			local u = t - x.ab
			if x.weg then
				continue
			end
			if u >= 9.6 then
				x.weg = true
				P.dingZeige(x.d, false)
				P.puff(mitte, "jade", 10)
				continue
			end
			if u > 0 then
				P.dingBlick(x.d, drachenbahn(u, m), drachenbahn(u + 0.05, m), math.sin(u * 2) * 14)
			end
		end
		if t > 0.2 and t < 9 and math.random() < dt * 20 then
			P.puff(drachenbahn(t, m), "jade", 4)
		end
	end)
	task.wait(4.3)
	P.ton("bruell", { hoehe = 1.15 })
	P.wackel(0.4, 0.8)
	P.kameraFahrt({ m[1] + 1, m[2] + 7, m[3] + (if hoch then 29 else 24) }, { m[1], m[2] + 10.5, m[3] }, 3.2, "Sine", if hoch then 80 else 62)
	task.wait(3.1)
	P.kameraFahrt({ m[1], m[2] + 8.4, m[3] + (if hoch then 17 else 12) }, mitte, 1.9, "Quad", 54, "In")
	task.wait(1.8)
	P.ton("donner")
	P.wackel(0.8, 1.6)
	K.blitz("#eafff6", 1, 1)
	for i = 0, 8 do
		P.puff(mitte, "jade", 30)
		P.puff(mitte, "strich", 10, "#8dffcb")
		task.wait(0.26)
	end
	P.trenne(flug)
	P.trenne(dreh)
	for _, x in ipairs(teile) do
		P.dingWeg(x.d)
	end
	for _, l in ipairs(linien) do
		P.strahlWeg(l)
	end
	P.puff(mitte, "gold", 90)
	P.puff(mitte, "welle", 1, "#ffd27a")
	K.blitz("#ffffff", 1, 1.2)
	task.wait(0.3)
	P.lauf(function() aufraeumen(coin) end)
end
function aufraeumen(coin)
	task.wait(1)
	P.dingWeg(coin)
end
local function ritual()
	if T.laeuft then
		return
	end
	if not R.ritualFrei(S.stand, S.tag) then
		K.hinweis("Der Drache schläft. Morgen kannst du ihn wieder rufen.", "#8dffcb")
		P.ton("hauch")
		return
	end
	if R.gabenZahl(S.stand) < 5 then
		local f = H.finde(D.GABEN, function(g) return not hat(g.id) end)
		K.hinweis(if f then "Es fehlt noch: " .. f.name .. ". " .. f.kurz else "Es fehlen noch Gaben.", "#ffd27a")
		P.ton("falsch")
		return
	end
	T.laeuft = true
	local r = frage("liste")
	local w = nil
	local aus = false
	if not r.ok or #r.liste == 0 then
		K.hinweis("Du hast noch keine Münze für das Ritual.", "#ff6a4e")
		T.laeuft = false
		return
	end
	F.muenzwahl(r.liste, function(m) w = m end, function() aus = true end)
	while not w and not aus do
		task.wait(0)
	end
	if not w then
		T.laeuft = false
		return
	end
	task.wait(0.2)
	local e = frage("ritual", { muenze = w.key })
	if not e.ok then
		K.hinweis(e.grund, "#ff6a4e")
		T.laeuft = false
		return
	end
	zeremonie(w)
	E.mutationZeigen(w, e.mutiert)
	if e.geheim then
		E.neueMuenze(e.geheim, true)
	end
	P.kameraFrei(0)
	P.namenAn(true)
	P.musik(3)
	sperre(false)
	T.spiegel = H.kette(D.SPIEGEL.start)
	T.waechter = H.kette(D.WAECHTERSTART)
	P.licht(13, 0.4)
	for i = 0, 3 do
		P.gruppe("spiegel:" .. i + 1, { 0, 0, 0, 0, T.spiegel[i + 1] * 45, 0 })
		P.gruppe("waechter:" .. i + 1, { 0, 0, 0, 0, T.waechter[i + 1] * 90, 0 })
	end
	T.kristall = false
	T.perle = false
	strahlZeichnen()
	schuppeLegen()
	task.wait(0.5)
	if e.lohn > 0 then
		E.jadeRegen(e.lohn)
	end
	K.banner("Das Ritual ist vollbracht", "Der Drache schläft wieder. Morgen darfst du ihn erneut rufen.", "龍", "#17a877", 2.2)
	T.laeuft = false
end
local schuppe = nil
function schuppeLegen()
	if hat("schuppe") or schuppe then
		return
	end
	local p = P.punkt("nest")
	schuppe = auslegen(D.GABEN[2], { p[1], p[2] - 0.2, p[3] }, nil, function() schuppe = nil end)
end
-- Alles im Tempel vorbereiten (einmal beim Start)
local function bau()
	T.gui = P.gui("Gaben", 6)
	local t = 0
	P.jedesBild(function(dt)
		t -= dt
		if t <= 0 then
			t = 0.5
			local an = S.stand.tor and oben() and not S.quest and frei()
			if T.gui.Visible ~= an or T.neu then
				T.neu = false
				anzeige()
			end
		end
	end)
	P.beiGroesse(function() T.neu = true end)
	beiAenderung(function()
		T.neu = true
		sockelStellen()
		if hat("spiegel") then
			strahlZeichnen()
		end
		schuppeLegen()
	end)
	P.licht(13, 0.4)
	P.licht(14, 0.2)
	spiegelBauen()
	waechterBauen()
	schuppeLegen()
	sockelStellen()
	local g = P.punkt("tempelglocke")
	ziel({ g[1], g[2] + 1, g[3] + 3 }, 9, "Tempelglocke schlagen", function() P.lauf(function() rauchlauf() end) end, function() return not T.rauch and not hat("rauch") and not S.quest end)
	local q = P.punkt("quelle")
	ziel({ q[1], q[2] + 1, q[3] }, 7, "Schale füllen", function() P.lauf(function() wasserTragen() end) end, function() return not T.quelle and not hat("quelle") and not S.quest end)
	local m = P.punkt("kreis:vor")
	ziel({ m[1], m[2] + 1, m[3] }, 9, "Ritual beginnen", function() P.lauf(function() ritual() end) end, function() return S.stand.tor and not T.laeuft and not S.quest end)
end

return {
	torOffen = torOffen,
	torZeremonie = torZeremonie,
	strahlWeg = strahlWeg,
	zeige = zeige,
	ritual = ritual,
	bau = bau,
}
`,

'Gemeinsam/Kern/Welt': `-- Die Welt auf dem Gerät des Spielers: Laternen schwingen, Kraniche fliegen, Lampen gehen an, Tore öffnen sich.
-- Der Server kennt davon nichts, jeder Spieler sieht seinen eigenen Fortschritt.
local Paket = game:GetService("ReplicatedStorage"):WaitForChild("Jadefest")
local Daten = require(Paket:WaitForChild("WeltDaten"))
local Liste = require(Paket:WaitForChild("Weltliste"))
local Modell = require(script.Parent.Modell)
local Bewegung = require(script.Parent.Bewegung)
local bewege = Bewegung.bewege

local W = { an = true, eigene = {}, knapp = false, nah = 95, fern = 170, laterne = 1 }
local plan = Modell.plan(Daten.gruppen)
local gruppen = Daten.gruppen
local wurzelVon, mitte, immer, lampeVon, stand, alt = {}, {}, {}, {}, {}, {}
local wert, gezeigt, schmutz = {}, {}, {}
local bild = 0
for i = 0, 31 do
	wert[i] = 0
end
for i = 1, plan.n do
	local e = plan.eltern[i]
	wurzelVon[i] = if e > 0 then wurzelVon[e] else i
	local c = gruppen[i].cf
	mitte[i] = Vector3.new(c[1], c[2], c[3])
	immer[i] = plan.w[i].fern == true or plan.w[i].fern == 1
	lampeVon[i] = plan.w[i].licht
end

function W.start(ursprung)
	W.ursprung = ursprung
	for i in pairs(wert) do
		schmutz[i] = true
	end
	-- was erst jetzt ankommt, bekommt das richtige Licht nach
	Liste.neu = function(nr, g)
		schmutz[nr] = true
		if g then gezeigt[g] = nil end
	end
end
function W.punkt(name)
	local q = Daten.punkte[name]
	if not q then error("Punkt fehlt: " .. tostring(name)) end
	return { q[1], q[2], q[3], q[4] }
end
-- Gruppe von Hand stellen: lage = { x, y, z, rx, ry, rz } oder nil (läuft wieder von allein)
function W.gruppe(name, lage)
	local i = plan.namen[name]
	if not i then error("Gruppe fehlt: " .. tostring(name)) end
	W.eigene[i] = if lage then Bewegung.cf(table.unpack(lage, 1, 6)) else nil
	alt[wurzelVon[i]] = nil
end

-- ── Lichtgruppen ── 0 aus, 1 an, darüber blitzt es auf
function W.licht(nr, w)
	if math.abs((wert[nr] or 0) - w) < 0.004 then return end
	wert[nr] = w
	schmutz[nr] = true
end
function W.lichtWert(nr) return wert[nr] or 0 end
function W.laternen(k)
	if math.abs(W.laterne - k) < 0.03 then return end
	W.laterne = k
	for i in pairs(wert) do
		schmutz[i] = true
	end
end
local DUNKEL, WEISS = Color3.fromRGB(26, 18, 30), Color3.new(1, 1, 1)
local function lampen(nr)
	local w = wert[nr] or 0
	local an = w > 0.3
	for _, q in ipairs(Liste.lampen[nr] or {}) do
		q.t.Material = if an then Enum.Material.Neon else Enum.Material.SmoothPlastic
		q.t.Color = if w >= 1 then q.farbe:Lerp(WEISS, math.min(0.45, (w - 1) * 0.5)) elseif an then q.farbe:Lerp(DUNKEL, (1 - w) * 0.6) else q.farbe:Lerp(DUNKEL, 0.62 - w * 0.5)
	end
	for _, q in ipairs(Liste.lichter[nr] or {}) do
		q.l.Brightness = q.kraft * w * W.laterne
		q.l.Enabled = w > 0.04 and not (W.knapp and q.l.Range < 14)
	end
	for _, q in ipairs(Liste.funken[nr] or {}) do
		q.e.Rate = q.rate * math.min(1.5, w) * (if W.knapp then 0.35 else 1)
		q.e.Enabled = W.an and w > 0.04
	end
end
-- Schwache Geräte: kleine Lampen aus, weniger Partikel
function W.sparen(an)
	if W.knapp == an then return end
	W.knapp = an
	for i in pairs(wert) do
		schmutz[i] = true
	end
end
function W.zeige(an)
	W.an = an
	for _, l in pairs(Liste.funken) do
		for _, q in ipairs(l) do
			q.e.Enabled = an
		end
	end
	for i in pairs(wert) do
		schmutz[i] = true
	end
end

-- ── Bewegen ── nahe Gruppen jedes Bild, ferne seltener
local welt = {}
function W.schritt(t, kamera, sparsam)
	bild += 1
	for nr in pairs(schmutz) do
		schmutz[nr] = nil
		lampen(nr)
	end
	if not W.an then return end
	local nah, fern = W.nah, W.fern
	local takt = if sparsam then 2 else 1
	for i = 1, plan.n do
		local w = wurzelVon[i]
		if w == i then -- Wurzel entscheidet für alle Kinder mit
			local d = (kamera - mitte[i]).Magnitude
			local s = if immer[i] then takt elseif d > fern then 24 elseif d > nah then 3 * takt else takt
			stand[i] = alt[i] == nil or (bild + i) % s == 0
			alt[i] = true
		end
		if stand[w] then
			local l = lampeVon[i]
			if l then
				local an = (wert[l] or 0) > 0.03
				if gezeigt[i] ~= an then
					gezeigt[i] = an
					for _, x in ipairs(Liste.gruppen[i].teil) do
						x.LocalTransparencyModifier = if an then 0 else 1
					end
				end
			end
			local e = plan.eltern[i]
			local c = (if e > 0 then welt[e] else W.ursprung) * plan.rel[i] * (W.eigene[i] or bewege(plan.art[i], plan.w[i], t))
			welt[i] = c
			local g = Liste.gruppen[i]
			local lage = g.lage
			for k, x in ipairs(g.teil) do
				Modell.sammle(x, c * lage[k])
			end
		end
	end
end
-- Beim Verlassen steht alles wieder so da wie im Studio
function W.ende()
	for i = 1, plan.n do
		local g = Liste.gruppen[i]
		local c = W.ursprung * CFrame.new(table.unpack(gruppen[i].cf))
		for k, x in ipairs(g.teil) do
			Modell.sammle(x, c * g.lage[k])
			if gezeigt[i] == false then x.LocalTransparencyModifier = 0 end
		end
	end
	Modell.bewegeAlle()
	Liste.neu = nil
	for _, l in pairs(Liste.lampen) do
		for _, q in ipairs(l) do
			q.t.Material = Enum.Material.Neon
			q.t.Color = q.farbe
		end
	end
	for _, l in pairs(Liste.lichter) do
		for _, q in ipairs(l) do
			q.l.Brightness = q.kraft
			q.l.Enabled = true
		end
	end
	for _, l in pairs(Liste.funken) do
		for _, q in ipairs(l) do
			q.e.Rate = q.rate
			q.e.Enabled = true
		end
	end
end

return W
`,

'Gemeinsam/Kern/Ziele': `-- Ansprechbare Dinge in der Welt. Das nächste in Reichweite bekommt den Knopf „E“ (auf dem Handy zum Antippen).
local P = require(script.Parent.Plattform)
local H = require(script.Parent.Hilfen)
local K = require(script.Parent.Kopf)
local M_Sitzung = require(script.Parent.Sitzung)
local frei = M_Sitzung.frei

local Z = { liste = {}, jetzt = nil }
-- wann() entscheidet, ob das Ziel gerade benutzbar ist
local function ziel(p, r, text, fn, wann)
	local z = { p = p, r = r, text = text, fn = fn, wann = wann }
	table.insert(Z.liste, z)
	return z
end
local function zielWeg(z)
	Z.liste = H.nur(Z.liste, function(x) return x ~= z end)
end
local function nutze()
	local z = Z.jetzt
	if z and frei() then
		P.ton("klick")
		z.fn()
	end
end
local function suche()
	local b = nil
	local m = 1
	if frei() then
		local i = P.ich()
		for _, z in ipairs(Z.liste) do
			local d = H.abstand(i, z.p) / z.r
			if d < m and (not z.wann or z.wann()) then
				m = d
				b = z
			end
		end
	end
	Z.jetzt = b
	K.ansage(if b then b.text else nil, nutze)
end
local function start()
	local t = 0
	P.jedesBild(function(dt)
		t -= dt
		if t <= 0 then
			t = 0.1
			suche()
		end
	end)
	P.aufTaste(function(n, an)
		if an and n == "E" then
			nutze()
		end
	end)
end

return {
	ziel = ziel,
	zielWeg = zielWeg,
	start = start,
}
`,

'Gemeinsam/Muenzhaken': `-- Haken ins übrige Spiel (läuft auf dem Server und bei jedem Spieler, auch außerhalb des Fests):
-- Die sechs limitierten Münzen und die Mutation „Drachenseele“ werden dort bekannt gemacht, damit Inventar,
-- Münzanzeige und Verkauf sie kennen. Fehlt „CoinmasterAdventure“, passiert nichts.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Paket = ReplicatedStorage:WaitForChild("Jadefest")

local H = { da = false, STUFE = "jadefest" }
local AUF_X = CFrame.Angles(0, math.pi / 2, 0) -- Vorlagen zeigen nach +Z, die Münzen im Spiel nach +X

-- Beim Spieler kommt alles erst nach und nach an, darum wartet er kurz; auf dem Server liegt es gleich da
local function hole(ordner, name, sekunden)
	if RunService:IsServer() then return ordner:FindFirstChild(name) end
	return ordner:WaitForChild(name, sekunden)
end
local function laden(ordner, name)
	local m = hole(ordner, name, 20)
	if not m or not m:IsA("ModuleScript") then return nil end
	local ok, wert = pcall(require, m)
	return if ok then wert else nil
end

-- Vorlage einer Festmünze als einzelnes Modell, wie es CoinBuilder.Build liefert
local function festmuenze(coin)
	local ordner = hole(Paket, "Vorlagen", 10)
	local vorlage = ordner and hole(ordner, "muenze:" .. coin.Jade, 10)
	if not vorlage then return nil end
	local modell = vorlage:Clone()
	modell.Name = coin.Name
	for _, x in ipairs(modell:GetDescendants()) do
		if x:IsA("BasePart") then x.CFrame = AUF_X * x.CFrame end
	end
	-- unsichtbarer Kern: um ihn dreht das Spiel die Münze
	local kern = Instance.new("Part")
	kern.Name = "Body"
	kern.Anchored, kern.CanCollide, kern.CanTouch, kern.CanQuery, kern.CastShadow = true, false, false, false, false
	kern.Transparency = 1
	kern.Size = Vector3.new(0.3, 3.68, 3.68)
	kern.CFrame = CFrame.new()
	kern.Parent = modell
	modell.PrimaryPart = kern
	modell:SetAttribute("CoinId", coin.Id)
	modell:SetAttribute("Tier", coin.Tier)
	modell:SetAttribute("Value", coin.Value)
	return modell
end

-- Der Jadedrache kreist um eine Münze. Bewegt wird er nur auf dem Gerät des Spielers.
local function drache(modell)
	local kern = modell.PrimaryPart
	if not kern then return end
	local Modell = require(Paket:WaitForChild("Kern"):WaitForChild("Modell"))
	local d = Modell.neu("drachenseele", { 0, 0, 0 }, { 0, 0, 0 }, 1, modell)
	d.phase = 0
	local function lage(t)
		Modell.skala(d, math.max(kern.Size.Y, kern.Size.Z) / 3.68) -- wächst mit, wenn die Münze riesig ist
		Modell.setzeWelt(d, kern.CFrame * AUF_X)
		Modell.schritt(d, t, true)
	end
	lage(0)
	if not RunService:IsClient() then return end
	local c
	c = RunService.Heartbeat:Connect(function()
		if modell.Parent then lage(os.clock()) end
	end)
	modell.Destroying:Connect(function() c:Disconnect() end)
end

function H.start()
	if H.da then return true end
	local wurzel = hole(ReplicatedStorage, "CoinmasterAdventure", 30)
	if not wurzel then return false end
	local CoinData, MutationData = laden(wurzel, "CoinData"), laden(wurzel, "MutationData")
	local CoinBuilder, MutationFx = laden(wurzel, "CoinBuilder"), laden(wurzel, "MutationFx")
	if not CoinData or not CoinData.Coins or not CoinData.TierById then return false end
	local Daten = require(Paket:WaitForChild("Kern"):WaitForChild("Daten"))
	local gruen = Color3.fromHex("#38f0a8")

	-- eigene Stufe über allen anderen; sie steht nicht in der Liste der Stufen und fällt darum nie beim Ziehen
	local rang, zahl = 1, 0
	for _, t in ipairs(CoinData.Tiers or {}) do
		rang = math.max(rang, t.Rank or t.Index or 1)
		zahl = math.max(zahl, t.Index or 0)
	end
	CoinData.TierById[H.STUFE] = CoinData.TierById[H.STUFE] or { Id = H.STUFE, Name = "Jadefest limitiert", Index = zahl + 1, Value = 25000, Chance = 0, Rank = rang, Color = gruen, Edge = "glatt", Effects = {} }
	H.nummern = {}
	for _, m in ipairs(Daten.MUENZEN) do
		local hell = Color3.fromHex(m.farbe2)
		local farbe = Color3.fromHex(m.farbe)
		CoinData.Coins[m.nr] = { Id = m.nr, Name = m.name, Tier = H.STUFE, Emblem = "jadefest", Text = m.text, Metal = { Light = hell, Mid = farbe, Dark = farbe:Lerp(Color3.new(0, 0, 0), 0.55) }, Accent = farbe, Value = m.wert, DecalId = 0, Jade = m.id }
		if CoinData.CoinByName then CoinData.CoinByName[m.name] = CoinData.Coins[m.nr] end
		H.nummern[m.nr] = m.id
	end

	if MutationData and MutationData.Mutations and not (MutationData.ById and MutationData.ById[Daten.MUTATION.id]) then
		-- Weather ist ein Wetter, das es nicht gibt: Die Mutation kommt nur aus dem Ritual
		local mut = { Id = Daten.MUTATION.id, Name = Daten.MUTATION.name, Multiplier = Daten.EVENT.mutationFaktor, Color = gruen, Weather = "jadefest", Chance = 0, Effect = "drachenseele" }
		table.insert(MutationData.Mutations, mut)
		if MutationData.ById then MutationData.ById[mut.Id] = mut end
	end

	if CoinBuilder and CoinBuilder.Build then
		local alt = CoinBuilder.Build
		CoinBuilder.Build = function(coin, ...)
			if type(coin) == "table" and coin.Jade then
				local ok, m = pcall(festmuenze, coin)
				if ok and m then return m end
			end
			return alt(coin, ...)
		end
	end
	if MutationFx and MutationFx.Apply then
		local alt = MutationFx.Apply
		MutationFx.Apply = function(modell, id, ...)
			if id ~= Daten.MUTATION.id then return alt(modell, id, ...) end
			local ok, fehler = pcall(drache, modell)
			if not ok then warn("[Jadefest] Drachenseele: " .. tostring(fehler)) end
			modell:SetAttribute("Mutation", id)
			modell:SetAttribute("Value", (modell:GetAttribute("Value") or 0) * Daten.EVENT.mutationFaktor)
			return modell
		end
	end
	H.CoinData, H.MutationData, H.CoinBuilder = CoinData, MutationData, CoinBuilder
	H.da = true
	return true
end

-- Münze aus dem übrigen Spiel als Modell für das Ritual (nach +Z gedreht); name ist die Nummer der Münze
function H.bild(name)
	local nr = tonumber(name)
	local coin = nr and H.CoinData and H.CoinData.Coins[nr]
	if not coin or not H.CoinBuilder then return nil end
	local ok, m = pcall(H.CoinBuilder.Build, coin)
	if not ok or not m then return nil end
	local zurueck = AUF_X:Inverse()
	local mitte = m:GetPivot()
	for _, x in ipairs(m:GetDescendants()) do
		if x:IsA("BasePart") then x.CFrame = zurueck * mitte:ToObjectSpace(x.CFrame) end
	end
	return m
end

return H
`,

'Gemeinsam/Musik': `-- Musik als Noten. Ein Zeichen = ein Sechzehntel, 0–9 und a–d sind Stufen der Tonleiter, „.“ ist Pause, „-“ hält den Ton.
return {
	MUSIK = {
		{
			name = "Abend im Dorf",
			bpm = 92,
			leiter = { 146.83, 164.81, 196, 220, 246.94, 293.66, 329.63, 392, 440, 493.88, 587.33, 659.26, 783.99, 880 },
			laut = 0.5,
			grillen = 0,
			koto = { "0.5.7.5.8.7.5.7.", "2.5.7.9.a.9.7.5.", "3.6.8.6.9.8.6.8.", "0.5.8.a.8.5.7.8.", "1.6.9.6.b.9.6.9.", "4.7.9.b.a.9.7.9.", "3.8.a.8.b.a.8.6.", "0.5.8.a.a...8.5." },
			floete = {
				"",
				"",
				"",
				"",
				"",
				"",
				"",
				"",
				"a-----9-8---7---",
				"8-------5---7---",
				"8---9---b---a-9-",
				"8---------------",
				"b---a---9---8---",
				"9-----7-8-------",
				"8-9-a---b-a-9-8-",
				"a-----------....",
			},
			trommel = { "D.......k.......", "D.....d.k.......", "D.......k.......", "D.....d.k.k....." },
		},
		{
			name = "Laternennacht",
			bpm = 74,
			leiter = { 146.83, 155.56, 196, 220, 233.08, 293.66, 311.13, 392, 440, 466.16, 587.33, 622.25, 783.99, 880 },
			laut = 0.5,
			grillen = 1,
			koto = { "0...5...8...7...", "2...7...9...8.7.", "3...8...a...9...", "0...5...7.8.....", "1...6...9...8...", "4...7...b...a...", "3...8.9.a...8...", "0...5...8......." },
			floete = {
				"",
				"",
				"",
				"",
				"a-------9---8---",
				"7-------8-------",
				"b-----a-9---8---",
				"8---------------",
				"",
				"",
				"c-------b---a---",
				"9-----8-7-------",
				"8---9---a-------",
				"8-----7-5-------",
				"",
				"",
			},
			trommel = { "D...............", "................", "D.........d.....", "................" },
		},
		{
			name = "Der Jadetempel",
			bpm = 60,
			leiter = { 146.83, 155.56, 196, 220, 233.08, 293.66, 311.13, 392, 440, 466.16, 587.33, 622.25, 783.99, 880 },
			laut = 0.46,
			grillen = 0.5,
			bordun = 73.42,
			koto = { "0.......5.......", "........8...7...", "1.......6.......", "........9.......", "3.......8.......", "....a.......9...", "0.......5...7...", "8..............." },
			floete = { "8-------------7-", "5---------------", "", "6-----7-8-------", "a---------9-----", "8---------------", "", "" },
			trommel = { "G...............", "................", "D...............", "................" },
		},
		{
			name = "Der Drache erwacht",
			bpm = 124,
			leiter = { 146.83, 155.56, 196, 220, 233.08, 293.66, 311.13, 392, 440, 466.16, 587.33, 622.25, 783.99, 880 },
			laut = 0.62,
			grillen = 0,
			bordun = 55,
			koto = { "0.0.5.0.6.0.5.0.", "0.0.5.0.8.0.7.0.", "1.1.6.1.8.1.6.1.", "0.0.5.0.9.8.7.5." },
			floete = { "", "", "", "", "a-------b-------", "c---b---a-------", "b-------9-------", "a---------------" },
			trommel = { "D..dD.d.D..dDkDk", "D..dD.d.D.D.DkDk", "D..dD.d.D..dDkDk", "DkDkD.d.DdDdDDDD" },
		},
	},
}
`,

'Gemeinsam/Stufen': `-- Licht der Festwelt: goldener Abend, der mit jedem fertigen Stand weiter in die Mondnacht rutscht.
-- Stufe 0 bis 5 = fertige Questgeber, 6 = der Tempel ist offen. Alle Werte lassen sich hier frei ändern.
--   richtung   wohin die Lichtquelle zeigt (Sonne, ab Stufe 4 der Mond); uhr und breite sind der Ersatz dafür
--   laternen   Helligkeit aller Lampen · mondhoehe 0 (hinterm Horizont) bis 1
local function f(hex) return Color3.fromHex(hex) end

return {
	stufen = {
		{ -- 0: goldener Abend
			richtung = Vector3.new(-0.86, 0.36, -0.36), uhr = 16.6, breite = 22, mond = false,
			Lighting = { Brightness = 3, Ambient = f("#6d6076"), OutdoorAmbient = f("#9d90a8"), ColorShift_Top = f("#4a2a08"), ExposureCompensation = 0 },
			Atmosphere = { Density = 0.27, Offset = 0.12, Color = f("#f3b39a"), Decay = f("#a8628a"), Glare = 0.35, Haze = 1.8 },
			Bloom = { Intensity = 0.5, Size = 24, Threshold = 1.5 },
			Farbe = { Brightness = 0, Contrast = 0.08, Saturation = 0.12, TintColor = f("#fff6e8") },
			Strahlen = { Intensity = 0.1, Spread = 0.75 },
			Wolken = { Cover = 0.52, Density = 0.32, Color = f("#ffd9c8") },
			laternen = 0.55, mondhoehe = 0,
		},
		{ -- 1
			richtung = Vector3.new(-0.89, 0.27, -0.36), uhr = 17, breite = 22, mond = false,
			Lighting = { Brightness = 2.9, Ambient = f("#66586f"), OutdoorAmbient = f("#9282a2"), ColorShift_Top = f("#552a0a"), ExposureCompensation = 0.02 },
			Atmosphere = { Density = 0.28, Offset = 0.12, Color = f("#eda08f"), Decay = f("#9a5a90"), Glare = 0.45, Haze = 2 },
			Bloom = { Intensity = 0.55, Size = 24, Threshold = 1.4 },
			Farbe = { Brightness = 0, Contrast = 0.09, Saturation = 0.13, TintColor = f("#fff2e2") },
			Strahlen = { Intensity = 0.13, Spread = 0.8 },
			Wolken = { Cover = 0.54, Density = 0.36, Color = f("#ffc4b0") },
			laternen = 0.75, mondhoehe = 0.18,
		},
		{ -- 2: die Sonne steht tief
			richtung = Vector3.new(-0.91, 0.18, -0.37), uhr = 17.35, breite = 22, mond = false,
			Lighting = { Brightness = 2.7, Ambient = f("#5c4f6c"), OutdoorAmbient = f("#83709a"), ColorShift_Top = f("#5c260e"), ExposureCompensation = 0.05 },
			Atmosphere = { Density = 0.29, Offset = 0.1, Color = f("#cf8094"), Decay = f("#7a4a8a"), Glare = 0.35, Haze = 2.1 },
			Bloom = { Intensity = 0.62, Size = 26, Threshold = 1.3 },
			Farbe = { Brightness = 0, Contrast = 0.1, Saturation = 0.14, TintColor = f("#ffece0") },
			Strahlen = { Intensity = 0.14, Spread = 0.85 },
			Wolken = { Cover = 0.56, Density = 0.4, Color = f("#f0a0a0") },
			laternen = 0.95, mondhoehe = 0.38,
		},
		{ -- 3: Dämmerung
			richtung = Vector3.new(-0.9, 0.12, -0.42), uhr = 17.7, breite = 22, mond = false,
			Lighting = { Brightness = 2.2, Ambient = f("#50486e"), OutdoorAmbient = f("#6e6496"), ColorShift_Top = f("#40182a"), ExposureCompensation = 0.12 },
			Atmosphere = { Density = 0.28, Offset = 0.08, Color = f("#94648f"), Decay = f("#4a3a78"), Glare = 0.1, Haze = 1.9 },
			Bloom = { Intensity = 0.7, Size = 28, Threshold = 1.2 },
			Farbe = { Brightness = 0, Contrast = 0.1, Saturation = 0.12, TintColor = f("#f6e8f4") },
			Strahlen = { Intensity = 0.05, Spread = 0.8 },
			Wolken = { Cover = 0.5, Density = 0.4, Color = f("#9a6a9c") },
			laternen = 1.15, mondhoehe = 0.6,
		},
		{ -- 4: der Mond übernimmt
			richtung = Vector3.new(0.42, 0.62, -0.66), uhr = 20.6, breite = -40, mond = true,
			Lighting = { Brightness = 2.4, Ambient = f("#474a7c"), OutdoorAmbient = f("#5f669e"), ColorShift_Top = f("#0c1230"), ExposureCompensation = 0.2 },
			Atmosphere = { Density = 0.24, Offset = 0.05, Color = f("#54508c"), Decay = f("#2a2a5c"), Glare = 0, Haze = 1.4 },
			Bloom = { Intensity = 0.8, Size = 30, Threshold = 1.1 },
			Farbe = { Brightness = 0, Contrast = 0.09, Saturation = 0.1, TintColor = f("#ecebff") },
			Strahlen = { Intensity = 0, Spread = 0.8 },
			Wolken = { Cover = 0.44, Density = 0.36, Color = f("#4c4a86") },
			laternen = 1.3, mondhoehe = 0.8,
		},
		{ -- 5: klare Nacht
			richtung = Vector3.new(0.36, 0.66, -0.66), uhr = 21, breite = -41, mond = true,
			Lighting = { Brightness = 2.8, Ambient = f("#42487c"), OutdoorAmbient = f("#5866a2"), ColorShift_Top = f("#0a1638"), ExposureCompensation = 0.25 },
			Atmosphere = { Density = 0.22, Offset = 0.05, Color = f("#3a4680"), Decay = f("#1a2450"), Glare = 0, Haze = 1.2 },
			Bloom = { Intensity = 0.85, Size = 32, Threshold = 1.05 },
			Farbe = { Brightness = 0, Contrast = 0.09, Saturation = 0.1, TintColor = f("#e6ecff") },
			Strahlen = { Intensity = 0, Spread = 0.8 },
			Wolken = { Cover = 0.4, Density = 0.34, Color = f("#34407a") },
			laternen = 1.4, mondhoehe = 0.92,
		},
		{ -- 6: Mondnacht mit Jadeschein über dem Tempel
			richtung = Vector3.new(0.3, 0.68, -0.67), uhr = 21.3, breite = -42, mond = true,
			Lighting = { Brightness = 3, Ambient = f("#3e5478"), OutdoorAmbient = f("#5478a0"), ColorShift_Top = f("#082430"), ExposureCompensation = 0.28 },
			Atmosphere = { Density = 0.21, Offset = 0.05, Color = f("#2c5676"), Decay = f("#123448"), Glare = 0, Haze = 1.2 },
			Bloom = { Intensity = 0.9, Size = 34, Threshold = 1 },
			Farbe = { Brightness = 0, Contrast = 0.1, Saturation = 0.12, TintColor = f("#e2f6ff") },
			Strahlen = { Intensity = 0, Spread = 0.8 },
			Wolken = { Cover = 0.4, Density = 0.32, Color = f("#2c5a72") },
			laternen = 1.45, mondhoehe = 1,
		},
	},
	-- Studiolicht für Münzen und Bühnen: hell von vorn, damit Gold und Jade glänzen
	buehne = {
		richtung = Vector3.new(0.38, 0.5, 0.78), uhr = 9.5, breite = 50, mond = false,
		Lighting = { Brightness = 3, Ambient = f("#7c7894"), OutdoorAmbient = f("#a49cb4"), ColorShift_Top = f("#30260e"), ExposureCompensation = 0.05 },
		Atmosphere = { Density = 0, Offset = 0, Color = f("#100818"), Decay = f("#100818"), Glare = 0, Haze = 0 },
		Bloom = { Intensity = 0.8, Size = 28, Threshold = 1.1 },
		Farbe = { Brightness = 0, Contrast = 0.1, Saturation = 0.12, TintColor = f("#ffffff") },
		Strahlen = { Intensity = 0, Spread = 0.5 },
		Wolken = { Cover = 0, Density = 0, Color = f("#100818") },
		laternen = 1, mondhoehe = 1,
	},
	-- Geisterblick: alles kippt ins Violette
	geist = { Atmosphaere = f("#6a3fb0"), Abfall = f("#1a0d3a"), Umgebung = f("#3b2272"), Ton = f("#c9a6ff") },
	-- Fluss, solange man im Fest ist
	Wasser = { WaterColor = f("#1f6a6e"), WaterReflectance = 0.55, WaterTransparency = 0.45, WaterWaveSize = 0.12, WaterWaveSpeed = 9 },
}
`,

'Gemeinsam/Weltliste': `-- Verzeichnis der Welt „JadefestWelt“ auf diesem Gerät: welche Teile zu welcher Gruppe gehören, welche Lampen es gibt.
-- Entsteht bei jedem Besuch neu. Mit Streaming kommen und gehen die Gebiete, die Liste wächst und schrumpft mit.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Daten = require(ReplicatedStorage:WaitForChild("Jadefest"):WaitForChild("WeltDaten"))

-- neu(lichtgruppe, gruppe) wird gerufen, wenn ein Teil erst während des Besuchs ankommt
local L = { gruppen = {}, lampen = {}, lichter = {}, funken = {}, neu = nil }
local ursprung, inv, bekannt = CFrame.identity, {}, {}
local bindungen = {}
-- Aussehen und Lage im Neuzustand. Roblox legt ferne Teile nur beiseite: Kommt eines zurück, kann es noch gedimmt
-- oder verschoben sein. Schwache Schlüssel, damit gelöschte Teile nicht im Speicher bleiben.
local urzustand = setmetatable({}, { __mode = "k" })

for i, g in ipairs(Daten.gruppen) do
	L.gruppen[i] = { teil = {}, lage = {} }
	inv[i] = CFrame.new(table.unpack(g.cf)):Inverse()
end
-- Jeder Eintrag kennt seinen Platz (i), damit er sich ohne Suchen wieder streichen lässt
local function zu(liste, nr, eintrag)
	local l = liste[nr]
	if not l then
		l = {}
		liste[nr] = l
	end
	table.insert(l, eintrag)
	eintrag.i, eintrag.liste = #l, l
	return eintrag
end
local function streiche(eintrag)
	local l, n = eintrag.liste, #eintrag.liste
	l[eintrag.i] = l[n]
	l[eintrag.i].i = eintrag.i
	l[n] = nil
end
local function nimm(x, spaet)
	if bekannt[x] then return end
	local u = urzustand[x]
	if x:IsA("BasePart") then
		local g, l = x:GetAttribute("G"), x:GetAttribute("L")
		if g and not L.gruppen[g] then g = nil end
		if not g and not l then return end
		if not u then
			u = { farbe = x.Color, lage = g and inv[g] * (ursprung:Inverse() * x.CFrame) }
			urzustand[x] = u
		end
		local b = { g = g }
		bekannt[x] = b
		if g then
			table.insert(L.gruppen[g].teil, x)
			table.insert(L.gruppen[g].lage, u.lage)
		end
		if l then b.eintrag = zu(L.lampen, l, { t = x, farbe = u.farbe }) end
	elseif x:IsA("PointLight") then
		u = u or { wert = x.Brightness }
		urzustand[x] = u
		bekannt[x] = { eintrag = zu(L.lichter, x:GetAttribute("L") or 0, { l = x, kraft = u.wert }) }
	elseif x:IsA("ParticleEmitter") then
		u = u or { wert = x.Rate }
		urzustand[x] = u
		bekannt[x] = { eintrag = zu(L.funken, x:GetAttribute("L") or 0, { e = x, rate = u.wert }) }
	else
		return
	end
	if spaet and L.neu then L.neu(x:GetAttribute("L") or 0, x:GetAttribute("G")) end
end
local function gib(x)
	local b = bekannt[x]
	if not b then return end
	bekannt[x] = nil
	if b.g then
		local g = L.gruppen[b.g]
		local i, n = table.find(g.teil, x), #g.teil
		if i then
			g.teil[i], g.lage[i] = g.teil[n], g.lage[n]
			g.teil[n], g.lage[n] = nil, nil
		end
	end
	if b.eintrag then streiche(b.eintrag) end
end
-- Liest die Welt zu Beginn jedes Besuchs ein; pause() nach jedem Stück, damit nichts stockt
function L.lies(welt, u, pause)
	L.vergiss()
	ursprung = u
	bindungen = {
		welt.DescendantAdded:Connect(function(x) nimm(x, true) end),
		welt.DescendantRemoving:Connect(gib),
	}
	for i, x in ipairs(welt:GetDescendants()) do
		nimm(x)
		if i % 4000 == 0 then pause() end
	end
end
function L.vergiss()
	for _, b in ipairs(bindungen) do
		b:Disconnect()
	end
	bindungen, L.neu = {}, nil
	table.clear(bekannt)
	for _, g in ipairs(L.gruppen) do
		table.clear(g.teil)
		table.clear(g.lage)
	end
	table.clear(L.lampen)
	table.clear(L.lichter)
	table.clear(L.funken)
end

return L
`,

'Installieren': `-- Jadefest einbauen
-- In der Command Bar von Roblox Studio ausführen:   require(workspace.Jadefest.Installieren)()
-- Verteilt die Teile des Pakets an ihre Plätze. Beim erneuten Einfügen bleiben deine Einstellungen,
-- der Platz des Portals und der Platz der Festwelt erhalten.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerScriptService = game:GetService("ServerScriptService")
local CollectionService = game:GetService("CollectionService")
local ServerStorage = game:GetService("ServerStorage")
local RunService = game:GetService("RunService")

local WELTPLATZ = Vector3.new(-9000, 301.6, -9000) -- weit weg vom übrigen Spiel; Höhe passend zum Raster des Wassers
local SPAWNABSTAND = 30

-- Boden unter einem Punkt; Wasser und Dinge über Kopfhöhe zählen nicht
local function boden(p, ohne)
	local r = RaycastParams.new()
	r.FilterType = Enum.RaycastFilterType.Exclude
	r.FilterDescendantsInstances = ohne
	r.IgnoreWater = true
	r.RespectCanCollide = true
	return workspace:Raycast(p + Vector3.new(0, 6, 0), Vector3.new(0, -60, 0), r)
end
-- Freier Platz für das Portal: rund um den Spawn, eben, ohne Bauten darauf
local function portalPlatz(portal, ohne)
	local spawn = workspace:FindFirstChildWhichIsA("SpawnLocation", true)
	local mitte = if spawn then spawn.Position + Vector3.new(0, spawn.Size.Y / 2, 0) else Vector3.new(0, 0.5, 0)
	local filter = OverlapParams.new()
	filter.FilterType = Enum.RaycastFilterType.Exclude
	filter.FilterDescendantsInstances = ohne
	local best, wenig = nil, math.huge
	for _, r in ipairs({ SPAWNABSTAND, SPAWNABSTAND + 14, SPAWNABSTAND + 30, SPAWNABSTAND + 50 }) do
		for i = 0, 23 do
			local a = math.rad(i * 15)
			local p = mitte + Vector3.new(math.sin(a) * r, 0, math.cos(a) * r)
			local t = boden(p, ohne)
			if t and math.abs(t.Position.Y - mitte.Y) < 5 then
				-- Kasten so groß wie das Portal, knapp über dem Boden: Was steht dort im Weg?
				local c = CFrame.lookAt(t.Position, Vector3.new(mitte.X, t.Position.Y, mitte.Z))
				local n = #workspace:GetPartBoundsInBox(c * CFrame.new(0, 9.5, 0), Vector3.new(22, 17, 12), filter)
				if n < wenig then best, wenig = c, n end
				if n == 0 then return c end
			end
		end
	end
	if best then return best end
	local p = mitte + Vector3.new(0, 0, -SPAWNABSTAND)
	return CFrame.lookAt(p, mitte)
end

local function zahl(n)
	local s = tostring(math.floor(n))
	while true do
		local neu, k = string.gsub(s, "^(%d+)(%d%d%d)", "%1.%2")
		s = neu
		if k == 0 then return s end
	end
end

return function(imSpiel)
	local wurzel = script.Parent
	local neu, server, welt, portal = wurzel:FindFirstChild("Gemeinsam"), wurzel:FindFirstChild("Server"), wurzel:FindFirstChild("Welt"), wurzel:FindFirstChild("Portal")
	if not neu or not server or not welt or not portal then
		warn("[Jadefest] Das Paket ist unvollständig oder schon eingebaut. Füge Jadefest.rbxmx noch einmal ein.")
		return false
	end
	if not imSpiel and RunService:IsRunning() then
		warn("[Jadefest] Bitte erst das laufende Spiel stoppen, dann den Befehl noch einmal ausführen.")
		return false
	end
	local verlauf = nil
	if not imSpiel then
		pcall(function()
			verlauf = game:GetService("ChangeHistoryService")
			verlauf:SetWaypoint("Vor dem Jadefest")
		end)
	end

	-- Was schon da ist, wird ersetzt. Einstellungen und Plätze bleiben.
	local alt = ReplicatedStorage:FindFirstChild("Jadefest")
	local altWelt = workspace:FindFirstChild("JadefestWelt") or ServerStorage:FindFirstChild("JadefestWelt")
	local altPortal = workspace:FindFirstChild("JadefestPortal", true)
	local altServer = ServerScriptService:FindFirstChild("JadefestServer")
	local behalten = false
	if alt and alt:FindFirstChild("Einstellungen") then
		neu.Einstellungen:Destroy()
		alt.Einstellungen.Parent = neu
		behalten = true
	end
	local platz = CFrame.new(WELTPLATZ)
	local altUrsprung = altWelt and altWelt:FindFirstChild("Ursprung", true)
	if altUrsprung then platz = altUrsprung.CFrame end

	-- Festwelt: so verschieben, dass das Teil „Ursprung“ an seinem Platz liegt
	welt:PivotTo(platz * welt.Dorf.Ursprung.CFrame:ToObjectSpace(welt:GetPivot()))
	welt.Name = "JadefestWelt"

	-- Portal: an den alten Platz oder neben den Spawn
	local portalEltern = workspace
	if altPortal then
		portal:PivotTo(altPortal:GetPivot())
		portalEltern = altPortal.Parent
	else
		portal:PivotTo(portalPlatz(portal, { wurzel }))
	end
	portal.Name = "JadefestPortal"
	CollectionService:AddTag(portal, "JadefestPortal")

	for _, x in ipairs({ alt, altWelt, altPortal, altServer }) do
		if x then x:Destroy() end
	end
	neu.Name = "Jadefest"
	server.Name = "JadefestServer"
	welt.Parent = workspace
	portal.Parent = portalEltern
	neu.Parent = ReplicatedStorage
	neu.Client.Enabled = true
	server.Parent = ServerScriptService
	server.Server.Enabled = true

	if not imSpiel then
		wurzel:Destroy()
		pcall(function() verlauf:SetWaypoint("Jadefest eingebaut") end)
		local n = 0
		for _, x in ipairs(welt:GetDescendants()) do
			if x:IsA("BasePart") then n += 1 end
		end
		print("──────────── Jadefest ist eingebaut ────────────")
		print(\`Festwelt: {zahl(n)} Teile in Workspace › JadefestWelt\`)
		print("Portal: Workspace › JadefestPortal (du kannst es verschieben)")
		print("Einstellungen: ReplicatedStorage › Jadefest › Einstellungen" .. (if behalten then " (deine alten Werte gelten weiter)" else ""))
		if not ReplicatedStorage:FindFirstChild("CoinmasterAdventure") then print("Hinweis: „CoinmasterAdventure“ ist hier nicht installiert. Das Fest läuft trotzdem, die Münzen gibt es dann nur in seiner eigenen Sammlung.") end
		if not workspace.StreamingEnabled then print("Tipp: Schalte im Workspace „StreamingEnabled“ ein. Dann laden nur die Gäste die Festwelt.") end
		print("Drück jetzt Play und geh durch das Torii neben deinem Spawn.")
	end
	return true
end
`,

'Server/Anbindung': `-- Anbindung an Coinmaster Adventure: Münzen ins Inventar legen, eine Münze mutieren, Waren aushändigen.
-- Fehlt das Spiel (zum Beispiel in einer leeren Testplace), läuft das Fest für sich allein und merkt sich alles selbst.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerScriptService = game:GetService("ServerScriptService")
local ServerStorage = game:GetService("ServerStorage")
local Paket = ReplicatedStorage:WaitForChild("Jadefest")
local Daten = require(Paket.Kern.Daten)
local Haken = require(Paket.Muenzhaken)

local A = {}
local PlayerData, MutationData, CoinData
local SEELE = Daten.MUTATION.id
local HOECHSTENS = 60 -- so viele Stapel zeigt die Auswahl beim Ritual
local muenzen = {}
for _, m in ipairs(Daten.MUENZEN) do
	muenzen[m.id] = m
end

function A.start()
	Haken.start()
	CoinData, MutationData = Haken.CoinData, Haken.MutationData
	local ordner = ServerScriptService:FindFirstChild("CoinmasterServer")
	local modul = ordner and ordner:FindFirstChild("PlayerData")
	if Haken.da and modul then
		local ok, wert = pcall(require, modul)
		if ok and type(wert) == "table" and wert.AddCoins and wert.TakeCoins and wert.Coins and wert.CoinKey then PlayerData = wert end
	end
	A.imSpiel = PlayerData ~= nil and MutationData ~= nil
	return A.imSpiel
end
-- Wartet auf das Inventar des übrigen Spiels
function A.bereit(spieler)
	if not A.imSpiel or not PlayerData.WaitReady then return true end
	local ok, da = pcall(PlayerData.WaitReady, spieler, 20)
	return ok and da == true
end

function A.beiReset(fn)
	if PlayerData and PlayerData.Resetted then PlayerData.Resetted.Event:Connect(fn) end
end

-- ── Limitierte Münzen ── gibt true zurück, wenn die Münze im Inventar liegt
function A.muenze(spieler, id)
	if not A.imSpiel then return true end
	local m = muenzen[id]
	local ok, da = pcall(PlayerData.AddCoins, spieler, m.nr, nil, m.wert, 1)
	return ok and da == true
end

-- ── Münzwahl für das Ritual ──
local function hat(m, id)
	for x in string.gmatch(m or "", "[^,]+") do
		if x == id then return true end
	end
	return false
end
local function hexVon(c) return "#" .. c:ToHex() end
function A.liste(spieler, stand)
	local l = {}
	if not A.imSpiel then
		for _, m in ipairs(Daten.MUENZEN) do
			local h = stand.muenzen[m.id]
			if h then table.insert(l, { key = m.id, bild = m.id, name = m.name, wert = m.wert, farbe = m.farbe, mutation = h.mut == true, nr = h.nr }) end
		end
		return l
	end
	for key, s in pairs(PlayerData.Coins(spieler)) do
		local coin = CoinData.Coins[s.i]
		if coin and s.n > 0 then
			local stufe = CoinData.TierById[coin.Tier]
			local name = coin.Name
			local mut = if s.m and MutationData.Name then MutationData.Name(s.m) else nil
			if mut and mut ~= "" then name = mut .. " " .. name end
			local fest = coin.Jade
			table.insert(l, {
				key = key,
				bild = fest or tostring(s.i),
				name = name,
				wert = math.floor(s.v / s.n + 0.5),
				farbe = hexVon(coin.Accent or (stufe and stufe.Color) or Color3.fromHex("#e8b64a")),
				mutation = hat(s.m, SEELE), -- trägt sie schon: nur zum Ansehen, ganz hinten
				nr = if fest and stand.muenzen[fest] then stand.muenzen[fest].nr else 0,
			})
		end
	end
	table.sort(l, function(a, b)
		if a.mutation ~= b.mutation then return b.mutation end
		if a.wert ~= b.wert then return a.wert > b.wert end
		return a.key < b.key
	end)
	for i = #l, HOECHSTENS + 1, -1 do
		l[i] = nil
	end
	return l
end
function A.besitzt(spieler, stand, key)
	if type(key) ~= "string" then return false end
	if not A.imSpiel then
		local h = stand.muenzen[key]
		return h ~= nil and h.mut ~= true
	end
	local s = PlayerData.Coins(spieler)[key]
	return s ~= nil and s.n > 0 and not hat(s.m, SEELE)
end
-- Eine Münze des Stapels bekommt die Drachenseele dazu
function A.mutiere(spieler, stand, key)
	if not A.imSpiel then
		if stand.muenzen[key] then stand.muenzen[key].mut = true end
		return
	end
	local s = PlayerData.Coins(spieler)[key]
	if not s then return end
	local nr, alt = s.i, s.m
	local n, wert = PlayerData.TakeCoins(spieler, key, 1)
	if n < 1 then return end
	local neu = MutationData.Key(MutationData.Parse((alt and alt ~= "" and alt .. "," or "") .. SEELE)) or SEELE
	if not PlayerData.AddCoins(spieler, nr, neu, wert * Daten.EVENT.mutationFaktor, 1) then
		PlayerData.AddCoins(spieler, nr, alt, wert, 1) -- zur Sicherheit: die alte Münze zurück
		return
	end
	local coin = CoinData.Coins[nr]
	local eigene = coin and coin.Jade and stand.muenzen[coin.Jade]
	if eigene then eigene.mut = true end
end

-- ── Waren ── ein Tool aus ServerStorage kommt in den Rucksack und bleibt nach dem Tod dort
local function vorlage(name)
	if type(name) ~= "string" or name == "" then return nil end
	local x = ServerStorage:FindFirstChild(name, true)
	return if x and x:IsA("Tool") then x else nil
end
function A.gibTool(spieler, name)
	local t = vorlage(name)
	if not t then return false end
	for _, wo in ipairs({ "Backpack", "StarterGear" }) do
		local ordner = spieler:FindFirstChild(wo) or (wo == "Backpack" and spieler:WaitForChild(wo, 5))
		if ordner then t:Clone().Parent = ordner end
	end
	return true
end
-- Bilder der echten Gegenstände für den Laden: nur sichtbare Teile, ohne Skripte
function A.warenbilder(waren)
	local o = Instance.new("Folder")
	o.Name = "Warenbilder"
	for i, w in ipairs(waren) do
		local t = vorlage(w.gegenstand)
		if t then
			local m = Instance.new("Model")
			m.Name = "ware:" .. i
			for _, x in ipairs(t:GetDescendants()) do
				if x:IsA("BasePart") and x.Transparency < 1 then
					local k = x:Clone()
					for _, y in ipairs(k:GetDescendants()) do
						if not (y:IsA("DataModelMesh") or y:IsA("Decal") or y:IsA("SurfaceAppearance") or y:IsA("ParticleEmitter") or y:IsA("Light") or y:IsA("Attachment")) then y:Destroy() end
					end
					k.Anchored, k.CanCollide = true, false
					k.Parent = m
				end
			end
			if #m:GetChildren() > 0 then m.Parent = o end
		end
	end
	return o
end

return A
`,

'Server/Server': `-- Jadefest · Server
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
`,

'Server/Speicher': `-- Speichern: ein eigener DataStore „Jadefest“, getrennt vom übrigen Spielstand. Schlüssel „Spieler_<UserId>“.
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
`,

'Server/Wasser': `-- Füllt den Fluss mit echtem Terrain-Wasser und nimmt es wieder heraus. Läuft auf dem Server.
-- Terrain besteht aus Würfeln von 4 Studs. Darum liegt „Ursprung“ so, dass die Wasserlinie genau auf dem Raster sitzt.
local Paket = game:GetService("ReplicatedStorage"):WaitForChild("Jadefest")
local Daten = require(Paket:WaitForChild("WeltDaten"))

local W = {}
local RASTER = 4

-- Würfel, in denen Wasser steht: „x,y,z“ → gefüllter Anteil (Weltkoordinaten durch 4)
local function felder(ursprung)
	local w = Daten.wasser
	local oben = (ursprung * Vector3.new(0, w.y, 0)).Y
	local unten = oben - RASTER
	local p = {}
	for i, q in ipairs(w.punkte) do
		local v = ursprung * Vector3.new(q[1], w.y, q[2])
		p[i] = { v.X, v.Z, q[3] }
	end
	local flaeche = {}
	for i = 1, #p - 1 do
		local a, b = p[i], p[i + 1]
		local dx, dz = b[1] - a[1], b[2] - a[2]
		local l2 = dx * dx + dz * dz
		local r = math.max(a[3], b[3]) / 2 + RASTER
		local x0, x1 = math.floor((math.min(a[1], b[1]) - r) / RASTER), math.ceil((math.max(a[1], b[1]) + r) / RASTER)
		local z0, z1 = math.floor((math.min(a[2], b[2]) - r) / RASTER), math.ceil((math.max(a[2], b[2]) + r) / RASTER)
		for x = x0, x1 - 1 do
			for z = z0, z1 - 1 do
				local px, pz = (x + 0.5) * RASTER - a[1], (z + 0.5) * RASTER - a[2]
				local t = (px * dx + pz * dz) / l2
				-- nur zwischen den beiden Enden des Flusses, sonst ragt Wasser über den Wasserfall hinaus
				if (t >= 0 or i > 1) and (t <= 1 or i < #p - 1) then
					local k = math.clamp(t, 0, 1)
					local ex, ez = px - dx * k, pz - dz * k
					local halb = (a[3] + (b[3] - a[3]) * k) / 2
					local anteil = math.clamp((halb - math.sqrt(ex * ex + ez * ez)) / RASTER + 0.5, 0, 1)
					if anteil > 0 then
						local s = x .. "," .. z
						flaeche[s] = math.max(flaeche[s] or 0, anteil)
					end
				end
			end
		end
	end
	return flaeche, unten, oben
end
-- Schreibt Kacheln von 64 × 64 Würfeln, dazwischen eine Pause
local function schreibe(ursprung, material)
	local terrain = workspace.Terrain
	local flaeche, unten, oben = felder(ursprung)
	-- Höhenlagen: genau eine, wenn die Wasserlinie auf dem Raster liegt, sonst zwei
	local lagen = {}
	for y = math.floor(unten / RASTER + 0.001), math.ceil(oben / RASTER - 0.001) - 1 do
		local teil = (math.min(oben, (y + 1) * RASTER) - math.max(unten, y * RASTER)) / RASTER
		table.insert(lagen, { y = y, teil = teil })
	end
	local kacheln = {}
	for s, anteil in pairs(flaeche) do
		local x, z = string.match(s, "^(%-?%d+),(%-?%d+)$")
		x, z = tonumber(x), tonumber(z)
		local kx, kz = math.floor(x / 64), math.floor(z / 64)
		local k = kx .. "," .. kz
		local q = kacheln[k]
		if not q then
			q = { x = kx * 64, z = kz * 64, liste = {} }
			kacheln[k] = q
		end
		table.insert(q.liste, { x - kx * 64 + 1, z - kz * 64 + 1, anteil })
	end
	for _, q in pairs(kacheln) do
		local ecke = Vector3.new(q.x, lagen[1].y, q.z) * RASTER
		local region = Region3.new(ecke, ecke + Vector3.new(64, #lagen, 64) * RASTER)
		local stoff, voll = terrain:ReadVoxels(region, RASTER)
		for _, e in ipairs(q.liste) do
			for h, l in ipairs(lagen) do
				local teil = e[3] * l.teil
				if teil > 0.02 then
					stoff[e[1]][h][e[2]] = material
					voll[e[1]][h][e[2]] = if material == Enum.Material.Air then 0 else teil
				end
			end
		end
		terrain:WriteVoxels(region, RASTER, stoff, voll)
		task.wait()
	end
end
function W.fuelle(ursprung) schreibe(ursprung, Enum.Material.Water) end
function W.leere(ursprung) schreibe(ursprung, Enum.Material.Air) end

return W
`,
};
