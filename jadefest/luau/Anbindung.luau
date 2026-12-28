-- Anbindung an Coinmaster Adventure: Münzen ins Inventar legen, eine Münze mutieren, Waren aushändigen.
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
