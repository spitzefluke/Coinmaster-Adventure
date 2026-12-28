-- Licht, Himmel, Wolken und Wasserfarbe der Festwelt. Alles gilt nur auf dem Gerät des Spielers und nur, solange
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
