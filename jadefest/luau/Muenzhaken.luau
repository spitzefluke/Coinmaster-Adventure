-- Haken ins übrige Spiel (läuft auf dem Server und bei jedem Spieler, auch außerhalb des Fests):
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
