-- Verzeichnis der Welt „JadefestWelt“ auf diesem Gerät: welche Teile zu welcher Gruppe gehören, welche Lampen es gibt.
-- Entsteht beim ersten Besuch und bleibt dann bestehen. Mit Streaming kommen und gehen Teile, die Liste wächst mit.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Daten = require(ReplicatedStorage:WaitForChild("Jadefest"):WaitForChild("WeltDaten"))

-- neu(lichtgruppe, gruppe) wird gerufen, wenn ein Teil erst während des Besuchs ankommt
local L = { gruppen = {}, lampen = {}, lichter = {}, funken = {}, neu = nil }
local ursprung, inv, bekannt = CFrame.identity, {}, {}
local bindung = nil

for i, g in ipairs(Daten.gruppen) do
	L.gruppen[i] = { teil = {}, lage = {} }
	inv[i] = CFrame.new(table.unpack(g.cf)):Inverse()
end
local function zu(liste, nr, eintrag)
	local l = liste[nr]
	if not l then
		l = {}
		liste[nr] = l
	end
	table.insert(l, eintrag)
end
local function nimm(x, spaet)
	if bekannt[x] then return end
	if x:IsA("BasePart") then
		local g, l = x:GetAttribute("G"), x:GetAttribute("L")
		if g and L.gruppen[g] then
			bekannt[x] = true
			table.insert(L.gruppen[g].teil, x)
			table.insert(L.gruppen[g].lage, inv[g] * (ursprung:Inverse() * x.CFrame))
		end
		if l then
			bekannt[x] = true
			zu(L.lampen, l, { t = x, farbe = x.Color })
		end
	elseif x:IsA("PointLight") then
		bekannt[x] = true
		zu(L.lichter, x:GetAttribute("L") or 0, { l = x, kraft = x.Brightness })
	elseif x:IsA("ParticleEmitter") then
		bekannt[x] = true
		zu(L.funken, x:GetAttribute("L") or 0, { e = x, rate = x.Rate })
	else
		return
	end
	if spaet and L.neu and bekannt[x] then L.neu(x:GetAttribute("L") or 0, x:GetAttribute("G")) end
end
-- Liest die Welt zu Beginn jedes Besuchs ein; pause() nach jedem Stück, damit nichts stockt
function L.lies(welt, u, pause)
	L.vergiss()
	ursprung = u
	bindung = welt.DescendantAdded:Connect(function(x) nimm(x, true) end)
	for i, x in ipairs(welt:GetDescendants()) do
		nimm(x)
		if i % 4000 == 0 then pause() end
	end
end
function L.vergiss()
	if bindung then bindung:Disconnect() end
	bindung, L.neu = nil, nil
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
