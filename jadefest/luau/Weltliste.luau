-- Verzeichnis der Welt „JadefestWelt“ auf diesem Gerät: welche Teile zu welcher Gruppe gehören, welche Lampen es gibt.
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
