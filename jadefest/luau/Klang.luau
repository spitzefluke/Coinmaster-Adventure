-- Klang: Glocken, Trommeln und Musik aus den Tönen, die Roblox beiliegen. Nichts muss hochgeladen werden.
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
