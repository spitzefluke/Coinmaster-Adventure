// Spawn-Systeme (Werkstatt-Wünsche im Ablauf „Spawn“): ModuleScript SpawnData, Script CoinmasterSpawn (Server) und
// LocalScript CoinmasterSpawnClient.
//
//   Eier-Laden     jede Stunde eine neue Auswahl von 4 Eiern (für alle Server gleich, aus der Uhrzeit)
//   Boost-Labor    alle 10 Minuten 3 Boosts im Angebot, von jedem höchstens 3 pro Spieler (Attribut BoostStock)
//   Quests         3 Tagesquests (jeden Tag neu) und eine Story-Reihe; Fortschritt aus Attributen des Spielers
//                  (CoinsFound, EggsOpened, SoldTaler, Playtime, Level, Worlds, Portals, Rebirths, Supernovas)
//   Ranglisten     Spielzeit, Moneten, Robux ausgegeben, Wiedergeburten + Supernovas: OrderedDataStores, alle
//                  30 Minuten neu auf die Tafeln geschrieben (Teile „Rangliste_<art>“, keine UI)
//   Läden          ohne Taste: auf die leuchtende Fläche „Eingang_<id>“ laufen (Weggehen schließt); der Eier-Laden
//                  öffnet seine Schale, die Kamera fliegt vor das Ei bzw. ins Boost-Labor, im Robux-Shop begrüßt die
//                  Händlerin; Trank trinken beim Boost-Kauf, Tasche am Rücken (Server), Robux-Käufe über Receipts
//                  („EiDeckel“ um „EiScharnier“), beim Verkaufen fliegen Münzen in die Truhe („TruhenZiel“)
//   Portale        Berühren einer Portalscheibe „Portal_<welt>“: eigene Welt → Teleport, sonst Kauf-Abfrage
// Reiner Text wie luau.js, damit es auch in Node prüfbar ist.

export const SPAWN_DATA = `-- Coinmaster Adventure · Spawn-Daten (ModuleScript)
-- Automatisch erzeugt von der Coinmaster-Webseite.
local SpawnData = {}

SpawnData.EGG_SECONDS = 3600
SpawnData.EGG_COUNT = 4
SpawnData.BOOST_SECONDS = 600
SpawnData.BOOST_COUNT = 3
SpawnData.BOOST_STOCK = 3
SpawnData.BOARD_SECONDS = 1800

-- feste Auswahl aus einer Liste: dieselbe Zahl ergibt überall dieselbe Auswahl
local function pick(list, n, seed)
	local r = Random.new(seed)
	local idx = {}
	for i = 1, #list do idx[i] = i end
	for i = #idx, 2, -1 do
		local j = r:NextInteger(1, i)
		idx[i], idx[j] = idx[j], idx[i]
	end
	local out = {}
	for i = 1, math.min(n, #idx) do out[i] = list[idx[i]] end
	return out
end
SpawnData.Pick = pick

-- Eier im Angebot: Liste und Zeitpunkt der nächsten Auswahl
function SpawnData.Eggs(EggData, now)
	now = now or os.time()
	local w = math.floor(now / SpawnData.EGG_SECONDS)
	local list = {}
	for _, e in ipairs(EggData.Eggs) do
		if e.Price then table.insert(list, e) end
	end
	return pick(list, SpawnData.EGG_COUNT, w * 7919 + 13), (w + 1) * SpawnData.EGG_SECONDS
end
function SpawnData.EggOffered(EggData, id, now)
	for _, e in ipairs((SpawnData.Eggs(EggData, now))) do
		if e.Id == id then return true end
	end
	return false
end

-- Boosts im Angebot: Liste, Fenster-Nummer und Zeitpunkt des nächsten Vorrats
function SpawnData.Boosts(ShopData, now)
	now = now or os.time()
	local w = math.floor(now / SpawnData.BOOST_SECONDS)
	return pick(ShopData.Boosts, SpawnData.BOOST_COUNT, w * 104729 + 7), w, (w + 1) * SpawnData.BOOST_SECONDS
end
-- gekaufte Stück im aktuellen Fenster (Attribut BoostStock: "<fenster>|id:n,id:n")
function SpawnData.BoostBought(text, window, id)
	local w, rest = string.match(text or "", "^(%d+)|(.*)$")
	if tonumber(w) ~= window then return 0 end
	for k, n in string.gmatch(rest or "", "([%w_]+):(%d+)") do
		if k == id then return tonumber(n) end
	end
	return 0
end
function SpawnData.BoostStockText(text, window, id, n)
	local w, rest = string.match(text or "", "^(%d+)|(.*)$")
	local map = {}
	if tonumber(w) == window then
		for k, v in string.gmatch(rest or "", "([%w_]+):(%d+)") do map[k] = tonumber(v) end
	end
	map[id] = n
	local parts = {}
	for k, v in pairs(map) do table.insert(parts, k .. ":" .. v) end
	table.sort(parts)
	return window .. "|" .. table.concat(parts, ",")
end

-- ── Quests ──
-- Stat: Attribut des Spielers (Worlds/Portals zählen die Einträge); Tagesquests zählen ab dem Tagesbeginn
SpawnData.DAILY = {
	{ Id = "coins", Text = "Finde %s Münzen", Stat = "CoinsFound", Goals = { 25, 60, 150 }, Reward = { 300, 900, 2500 } },
	{ Id = "eggs", Text = "Öffne %s Eier", Stat = "EggsOpened", Goals = { 1, 3, 6 }, Reward = { 400, 1200, 3000 } },
	{ Id = "sell", Text = "Verkaufe Münzen für %s Moneten", Stat = "SoldTaler", Goals = { 500, 3000, 15000 }, Reward = { 250, 1000, 4000 } },
	{ Id = "time", Text = "Spiele %s Minuten", Stat = "Playtime", Goals = { 10, 25, 45 }, Scale = 60, Reward = { 300, 800, 2000 } },
	{ Id = "level", Text = "Steige %s Level auf", Stat = "Level", Goals = { 1, 2, 4 }, Reward = { 400, 1000, 2500 } },
}
SpawnData.STORY = {
	{ Text = "Öffne dein erstes Ei", Stat = "EggsOpened", Goal = 1, Reward = 500 },
	{ Text = "Kaufe deine zweite Welt", Stat = "Worlds", Goal = 2, Reward = 1000 },
	{ Text = "Erreiche Level 5", Stat = "Level", Goal = 5, Reward = 1500 },
	{ Text = "Verkaufe Münzen für 10.000 Moneten", Stat = "SoldTaler", Goal = 10000, Reward = 2500 },
	{ Text = "Kaufe vier Welten", Stat = "Worlds", Goal = 4, Reward = 5000 },
	{ Text = "Deine erste Wiedergeburt", Stat = "Rebirths", Goal = 1, Reward = 10000 },
	{ Text = "Öffne den Raketenstartplatz (Planet 2)", Stat = "Portals", Goal = 2, Reward = 20000 },
	{ Text = "Erreiche Level 25", Stat = "Level", Goal = 25, Reward = 40000 },
	{ Text = "Schaffe 10 Wiedergeburten", Stat = "Rebirths", Goal = 10, Reward = 100000 },
	{ Text = "Werde zur Supernova", Stat = "Supernovas", Goal = 1, Reward = 500000 },
}
function SpawnData.Today(now) return math.floor((now or os.time()) / 86400) end
function SpawnData.DailyFor(day)
	local r = Random.new(day * 31337 + 5)
	local out = {}
	for _, q in ipairs(pick(SpawnData.DAILY, 3, day * 977 + 1)) do
		local tier = r:NextInteger(1, 3)
		table.insert(out, { Id = q.Id, Goal = q.Goals[tier], Reward = q.Reward[tier], Def = q })
	end
	return out
end
function SpawnData.Stat(player, stat)
	local v = player:GetAttribute(stat)
	if stat == "Worlds" or stat == "Portals" then
		local n = 0
		for w in string.gmatch(tostring(v or ""), "[^,]+") do n = n + 1 end
		return n
	end
	return tonumber(v) or 0
end
function SpawnData.Fmt(n)
	n = math.floor(n + 0.5)
	local s = tostring(n)
	local out = s:reverse():gsub("(%d%d%d)", "%1."):reverse()
	return (out:gsub("^%.", ""))
end

-- ── Ranglisten ──
SpawnData.BOARDS = {
	{ Key = "spielzeit", Title = "Spielzeit", Store = "CM_Spielzeit" },
	{ Key = "moneten", Title = "Meiste Moneten", Store = "CM_Moneten" },
	{ Key = "robux", Title = "Robux ausgegeben", Store = "CM_RobuxAusgegeben" },
	{ Key = "wiedergeburten", Title = "Wiedergeburten + Supernovas", Store = "CM_Wiedergeburten" },
}
-- Wert für die Rangliste; Supernovas zählen wie 100 Wiedergeburten
function SpawnData.Score(player, key)
	if key == "spielzeit" then return SpawnData.Stat(player, "Playtime") end
	if key == "robux" then return SpawnData.Stat(player, "RobuxSpent") end
	if key == "wiedergeburten" then return SpawnData.Stat(player, "Rebirths") + SpawnData.Stat(player, "Supernovas") * 100 end
	local stats = player:FindFirstChild("leaderstats")
	local m = stats and stats:FindFirstChild("Moneten")
	return m and m.Value or 0
end
function SpawnData.ScoreText(key, v)
	if key == "spielzeit" then
		local h = math.floor(v / 3600)
		return h > 0 and (h .. " h " .. math.floor((v % 3600) / 60) .. " min") or (math.floor(v / 60) .. " min")
	end
	if key == "robux" then return "R$ " .. SpawnData.Fmt(v) end
	if key == "wiedergeburten" then
		local s = math.floor(v / 100)
		return (s > 0 and (s .. " SN · ") or "") .. (v % 100) .. " WG"
	end
	return SpawnData.Fmt(v)
end


-- Modell kleiner machen (alle Teile um die Mitte des Modells), z. B. für die Tasche am Rücken
function SpawnData.ScaleModel(model, k)
	local box = model:GetBoundingBox()
	local base = CFrame.new(box.Position)
	for _, p in ipairs(model:GetDescendants()) do
		if p:IsA("BasePart") then
			local rel = base:ToObjectSpace(p.CFrame)
			p.Size = p.Size * k
			p.CFrame = base * (CFrame.new(rel.Position * k) * (rel - rel.Position))
		end
	end
	return model
end
-- Modell so verschieben, dass seine Mitte bei cframe liegt (und mit cframe gedreht ist)
function SpawnData.MoveModel(model, cframe)
	local box = model:GetBoundingBox()
	local base = CFrame.new(box.Position)
	for _, p in ipairs(model:GetDescendants()) do
		if p:IsA("BasePart") then p.CFrame = cframe * base:ToObjectSpace(p.CFrame) end
	end
	return model
end

-- 3D-Tasche je Stufe (Fenster im Taschen-Laden und Tasche am Rücken): Leinensäckchen, Rucksack, Umhängetasche, Schatzkoffer, Sternenbeutel
function SpawnData.BagModel(GemData, bag, front)
	local tier = GemData.BagTierById[bag.Tier]
	local m = Instance.new("Model")
	local function part(size, cf, color, mat, shape)
		local p = Instance.new("Part")
		-- front: um 180° gedreht, die Vorderseite schaut nach −Z (zur Kamera im ViewportFrame); sonst nach +Z (am Rücken)
		p.Size, p.CFrame, p.Color, p.Anchored = size, (front and CFrame.Angles(0, math.pi, 0) or CFrame.new()) * cf, color, true
		p.Material = mat or Enum.Material.Fabric
		if shape then p.Shape = shape end
		p.Parent = m
		return p
	end
	local idx = 1
	for i, t in ipairs(GemData.BagTiers) do if t.Id == tier.Id then idx = i end end
	-- innerhalb einer Stufe wird die Farbe mit der Nummer kräftiger
	local col = tier.Color:Lerp(Color3.new(0, 0, 0), ((bag.Nr - 1) % 10) * 0.035)
	local leather, gold = Color3.fromRGB(110, 70, 40), Color3.fromRGB(255, 205, 80)
	local gem = Color3.fromRGB(160, 240, 255)
	if idx == 1 then
		-- Leinensäckchen: bauchig, zusammengeschnürter Hals, Kordel, Quarz als Knopf
		part(Vector3.new(4, 3.6, 4), CFrame.new(0, 1.8, 0), Color3.fromRGB(214, 190, 150), Enum.Material.Fabric, Enum.PartType.Ball)
		part(Vector3.new(1.6, 1.2, 1.6), CFrame.new(0, 3.9, 0), Color3.fromRGB(200, 176, 136), Enum.Material.Fabric, Enum.PartType.Cylinder).CFrame = CFrame.new(0, 3.9, 0) * CFrame.Angles(0, 0, math.rad(90))
		part(Vector3.new(0.35, 1.5, 1.5), CFrame.new(0, 3.7, 0) * CFrame.Angles(0, 0, math.rad(90)), Color3.fromRGB(150, 90, 50), Enum.Material.Fabric, Enum.PartType.Cylinder)
		part(Vector3.new(1.9, 0.6, 1.9), CFrame.new(0, 4.55, 0), Color3.fromRGB(214, 190, 150), Enum.Material.Fabric, Enum.PartType.Ball)
		-- Kordel hängt vorne herunter
		part(Vector3.new(0.18, 1.4, 0.18), CFrame.new(0.35, 3.0, 0.8) * CFrame.Angles(0.3, 0, 0.2), Color3.fromRGB(150, 90, 50), Enum.Material.Fabric)
		part(Vector3.new(0.8, 0.8, 0.8), CFrame.new(0, 2.2, 1.95) * CFrame.Angles(0, 0, math.rad(45)), col:Lerp(Color3.new(1, 1, 1), 0.3), Enum.Material.Glass)
	elseif idx == 2 then
		-- Rucksack: Körper, Deckelklappe, zwei Seitentaschen, Vordertasche, Träger, Kristall-Emblem
		part(Vector3.new(3.6, 4.4, 2.2), CFrame.new(0, 2.2, 0), col)
		part(Vector3.new(3.7, 1.4, 2.4), CFrame.new(0, 4.2, 0.15) * CFrame.Angles(-0.2, 0, 0), col:Lerp(Color3.new(0, 0, 0), 0.25))
		for _, s in ipairs({ -1, 1 }) do
			part(Vector3.new(0.8, 1.8, 1.6), CFrame.new(s * 2.1, 1.4, 0), col:Lerp(Color3.new(0, 0, 0), 0.15))
			part(Vector3.new(0.45, 5, 0.3), CFrame.new(s * 1.1, 2.6, -1.25), leather, Enum.Material.Leather)
		end
		part(Vector3.new(2.6, 1.8, 0.6), CFrame.new(0, 1.4, 1.35), col:Lerp(Color3.new(1, 1, 1), 0.12))
		part(Vector3.new(0.9, 0.9, 0.3), CFrame.new(0, 3.9, 1.35) * CFrame.Angles(0, 0, math.rad(45)), gem, Enum.Material.Neon)
	elseif idx == 3 then
		-- Umhängetasche: flacher Körper, große Klappe, Goldschnalle, Gurt im Bogen, Juwel
		part(Vector3.new(4.6, 3.2, 1.6), CFrame.new(0, 1.6, 0), col, Enum.Material.Leather)
		part(Vector3.new(4.7, 2.2, 0.3), CFrame.new(0, 2.3, 0.85) * CFrame.Angles(-0.08, 0, 0), col:Lerp(Color3.new(0, 0, 0), 0.25), Enum.Material.Leather)
		part(Vector3.new(0.8, 0.9, 0.2), CFrame.new(0, 1.4, 1.02), gold, Enum.Material.Metal)
		for k = 0, 8 do
			local a = math.rad(-80 + k * 20)
			part(Vector3.new(0.9, 0.35, 0.3), CFrame.new(math.sin(a) * 2.4, 3.2 + math.cos(a) * 2.2, 0) * CFrame.Angles(0, 0, -a), leather, Enum.Material.Leather)
		end
		part(Vector3.new(0.7, 0.7, 0.3), CFrame.new(0, 2.6, 1.05) * CFrame.Angles(0, 0, math.rad(45)), col:Lerp(Color3.new(1, 1, 1), 0.4), Enum.Material.Neon)
	elseif idx == 4 then
		-- Schatzkoffer: Kasten mit Metallecken, gewölbter Deckel, Griff, leuchtendes Prisma
		part(Vector3.new(4.6, 2.6, 2.8), CFrame.new(0, 1.3, 0), col:Lerp(Color3.new(0, 0, 0), 0.2), Enum.Material.Wood)
		local lid = part(Vector3.new(4.6, 2.8, 2.8), CFrame.new(0, 2.6, 0) * CFrame.Angles(0, 0, math.rad(90)), col, Enum.Material.Wood, Enum.PartType.Cylinder)
		lid.Size = Vector3.new(4.6, 2.8, 2.8)
		for _, sx in ipairs({ -1, 1 }) do
			for _, sz in ipairs({ -1, 1 }) do part(Vector3.new(0.4, 2.7, 0.4), CFrame.new(sx * 2.2, 1.3, sz * 1.3), gold, Enum.Material.Metal) end
		end
		part(Vector3.new(1.4, 0.3, 0.3), CFrame.new(0, 4.2, 0), gold, Enum.Material.Metal)
		part(Vector3.new(1, 1.4, 0.3), CFrame.new(0, 2.2, 1.45) * CFrame.Angles(0, 0, math.rad(45)), col:Lerp(Color3.new(1, 1, 1), 0.5), Enum.Material.Neon)
	else
		-- Sternenbeutel: schwebende Kugel-Tasche mit Ring und Sternen
		part(Vector3.new(3.6, 3.6, 3.6), CFrame.new(0, 2.4, 0), col, Enum.Material.Neon, Enum.PartType.Ball)
		part(Vector3.new(3.9, 3.2, 3.9), CFrame.new(0, 2.2, 0), col:Lerp(Color3.new(0, 0, 0), 0.4), Enum.Material.Fabric, Enum.PartType.Ball)
		for k = 0, 15 do
			local a = k / 16 * math.pi * 2
			part(Vector3.new(0.6, 0.25, 0.4), CFrame.new(math.cos(a) * 2.9, 2.4, math.sin(a) * 2.9) * CFrame.Angles(0, -a, 0) * CFrame.Angles(0.3, 0, 0), gold, Enum.Material.Neon)
		end
		for k = 0, 4 do
			local a = k / 5 * math.pi * 2
			part(Vector3.new(0.5, 0.5, 0.5), CFrame.new(math.cos(a) * 1.6, 4.6 + (k % 2) * 0.4, math.sin(a) * 1.6) * CFrame.Angles(0, 0, math.rad(45)), Color3.fromRGB(255, 240, 180), Enum.Material.Neon)
		end
	end
	return m
end


return SpawnData
`;

// Robux-Käufe: ModuleScript Receipts (ServerScriptService > CoinmasterServer) setzt als einziges Skript
// MarketplaceService.ProcessReceipt. Andere Skripte melden ihre Produkte mit Receipts.Register(productId, fn) an;
// fn(player, receipt) gibt die Belohnung und liefert true. Jede PurchaseId zählt nur einmal (Attribut Receipts),
// bestätigt wird erst, wenn der Spielstand gespeichert ist. „Robux ausgegeben“ (RobuxSpent) zählt hier mit.
export const RECEIPTS = `-- Coinmaster Adventure · Robux-Käufe (ModuleScript, Server)
local Players = game:GetService("Players")
local MarketplaceService = game:GetService("MarketplaceService")
local HttpService = game:GetService("HttpService")
local PlayerData = require(script.Parent:WaitForChild("PlayerData"))

local Receipts = { Handlers = {} }

function Receipts.Register(productId, fn)
	Receipts.Handlers[productId] = fn
end

local function seen(player)
	local ok, list = pcall(function() return HttpService:JSONDecode(player:GetAttribute("Receipts") or "[]") end)
	return ok and type(list) == "table" and list or {}
end

function Receipts.Start()
	MarketplaceService.ProcessReceipt = function(receipt)
		local player = Players:GetPlayerByUserId(receipt.PlayerId)
		local fn = Receipts.Handlers[receipt.ProductId]
		if not player or not fn or not PlayerData.IsReady(player) then
			return Enum.ProductPurchaseDecision.NotProcessedYet
		end
		local list = seen(player)
		if not table.find(list, receipt.PurchaseId) then
			local ok, granted = pcall(fn, player, receipt)
			if not ok or not granted then
				if not ok then warn("Robux-Kauf: " .. tostring(granted)) end
				return Enum.ProductPurchaseDecision.NotProcessedYet
			end
			table.insert(list, receipt.PurchaseId)
			while #list > 50 do table.remove(list, 1) end
			player:SetAttribute("Receipts", HttpService:JSONEncode(list))
			player:SetAttribute("RobuxSpent", (player:GetAttribute("RobuxSpent") or 0) + (receipt.CurrencySpent or 0))
		end
		if not PlayerData.Save(player) then
			return Enum.ProductPurchaseDecision.NotProcessedYet
		end
		return Enum.ProductPurchaseDecision.PurchaseGranted
	end
end

return Receipts
`;

export const RECEIPTS_START = `-- Coinmaster Adventure · Robux-Käufe starten (Server)
local Receipts = require(game:GetService("ServerScriptService"):WaitForChild("CoinmasterServer"):WaitForChild("Receipts"))
Receipts.Start()
`;

export const SPAWN_SERVER = `-- Coinmaster Adventure · Spawn (Server): Quests, Spielzeit, Ranglisten-Tafeln
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local DataStoreService = game:GetService("DataStoreService")
local HttpService = game:GetService("HttpService")
local root = ReplicatedStorage:WaitForChild("CoinmasterAdventure")
local SpawnData = require(root:WaitForChild("SpawnData"))
local GemData = require(root:WaitForChild("GemData"))
local ShopData = require(root:WaitForChild("ShopData"))
local EggData = require(root:WaitForChild("EggData"))
local serverFolder = game:GetService("ServerScriptService"):WaitForChild("CoinmasterServer")
local Receipts = require(serverFolder:WaitForChild("Receipts"))
local PlayerData = require(serverFolder:WaitForChild("PlayerData"))

-- ── Tasche am Rücken: die aktuelle Edelstein-Tasche (GemBag) hängt verkleinert am Oberkörper ──
local function attachBag(player)
	local char = player.Character
	local torso = char and (char:FindFirstChild("UpperTorso") or char:FindFirstChild("Torso"))
	if not torso then return end
	local old = char:FindFirstChild("TaschenRuecken")
	if old then old:Destroy() end
	local bag = GemData.Bag(player:GetAttribute("GemBag") or 1)
	local model = SpawnData.BagModel(GemData, bag, false)
	model.Name = "TaschenRuecken"
	SpawnData.ScaleModel(model, 0.32)
	local _, size = model:GetBoundingBox()
	-- Rücken = +Z des Oberkörpers (die Figur schaut nach −Z)
	SpawnData.MoveModel(model, torso.CFrame * CFrame.new(0, 0.1, torso.Size.Z / 2 + size.Z / 2))
	for _, p in ipairs(model:GetDescendants()) do
		if p:IsA("BasePart") then
			p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.Massless = false, false, false, false, true
			local w = Instance.new("WeldConstraint")
			w.Part0, w.Part1 = torso, p
			w.Parent = p
		end
	end
	model.Parent = char
end
local function hookBag(player)
	player.CharacterAdded:Connect(function(char)
		char:WaitForChild("HumanoidRootPart", 10)
		task.wait(0.5)
		attachBag(player)
	end)
	player:GetAttributeChangedSignal("GemBag"):Connect(function() attachBag(player) end)
	if player.Character then task.spawn(attachBag, player) end
end
Players.PlayerAdded:Connect(hookBag)
for _, p in ipairs(Players:GetPlayers()) do hookBag(p) end

-- ── Robux-Angebote: Belohnung nach dem Kauf (über Receipts, ein ProcessReceipt für das ganze Spiel) ──
local robuxEvent = root:FindFirstChild("RobuxEvent") or Instance.new("RemoteEvent")
robuxEvent.Name = "RobuxEvent"
robuxEvent.Parent = root
local function grant(player, r)
	local m = r.Model
	if m == "beutel" or m == "truhe" or m == "schatz" then
		local stats = player:FindFirstChild("leaderstats")
		local taler = stats and stats:FindFirstChild("Moneten")
		if not taler then return false end
		taler.Value = taler.Value + r.Amount
	elseif m == "staub" then
		player:SetAttribute("Diamantstaub", (player:GetAttribute("Diamantstaub") or 0) + r.Amount)
	elseif m == "ei" then
		player:SetAttribute("Egg_" .. r.Id, (player:GetAttribute("Egg_" .. r.Id) or 0) + 1)
	elseif m == "eier" then
		local offer = SpawnData.Eggs(EggData)
		local rng = Random.new()
		for _ = 1, 3 do
			local egg = offer[rng:NextInteger(1, #offer)]
			player:SetAttribute("Egg_" .. egg.Id, (player:GetAttribute("Egg_" .. egg.Id) or 0) + 1)
		end
	elseif m == "pass" then
		player:SetAttribute("VIP", true)
	elseif m == "boosts" then
		for _, b in ipairs(ShopData.Boosts) do
			player:SetAttribute("Boost_" .. b.Id, math.max(os.time(), player:GetAttribute("Boost_" .. b.Id) or 0) + 1800)
		end
	else
		return false
	end
	robuxEvent:FireClient(player, r.Id)
	return true
end
for _, r in ipairs(ShopData.Robux) do
	if r.ProductId and r.ProductId > 0 then
		Receipts.Register(r.ProductId, function(player) return grant(player, r) end)
	end
end

-- ── Spielzeit: jede Minute +60 Sekunden ──
task.spawn(function()
	while true do
		task.wait(60)
		for _, p in ipairs(Players:GetPlayers()) do
			p:SetAttribute("Playtime", (p:GetAttribute("Playtime") or 0) + 60)
		end
	end
end)

-- ── Quests (RemoteFunction QuestRemote: "state" | "claim", art, nr) ──
local remote = root:FindFirstChild("QuestRemote") or Instance.new("RemoteFunction")
remote.Name = "QuestRemote"
remote.Parent = root

local function load(p)
	local ok, q = pcall(function() return HttpService:JSONDecode(p:GetAttribute("Quests") or "{}") end)
	q = ok and type(q) == "table" and q or {}
	local day = SpawnData.Today()
	if q.Day ~= day then
		-- neuer Tag: drei neue Tagesquests, Startwerte merken
		q.Day = day
		q.Daily = {}
		for i, d in ipairs(SpawnData.DailyFor(day)) do
			q.Daily[i] = { Id = d.Id, Start = SpawnData.Stat(p, d.Def.Stat), Done = false }
		end
	end
	q.Story = q.Story or 1
	return q
end
local function save(p, q) p:SetAttribute("Quests", HttpService:JSONEncode(q)) end

local function state(p)
	local q = load(p)
	save(p, q)
	local list = { Daily = {}, Story = nil }
	for i, d in ipairs(SpawnData.DailyFor(q.Day)) do
		local e = q.Daily[i] or { Start = 0 }
		local scale = d.Def.Scale or 1
		local prog = math.floor((SpawnData.Stat(p, d.Def.Stat) - (e.Start or 0)) / scale)
		table.insert(list.Daily, { Text = string.format(d.Def.Text, SpawnData.Fmt(d.Goal)), Progress = math.clamp(prog, 0, d.Goal), Goal = d.Goal, Reward = d.Reward, Done = e.Done == true })
	end
	local s = SpawnData.STORY[q.Story]
	if s then
		list.Story = { Nr = q.Story, Of = #SpawnData.STORY, Text = s.Text, Progress = math.min(SpawnData.Stat(p, s.Stat), s.Goal), Goal = s.Goal, Reward = s.Reward }
	end
	list.ResetIn = (q.Day + 1) * 86400 - os.time()
	return list
end

local function reward(p, amount)
	local stats = p:FindFirstChild("leaderstats")
	local m = stats and stats:FindFirstChild("Moneten")
	if m then m.Value = m.Value + amount end
end

local questCalls = {}
Players.PlayerRemoving:Connect(function(p) questCalls[p] = nil end)
remote.OnServerInvoke = function(p, action, kind, nr)
	-- erst nach dem Laden: sonst würden die Tagesquests mit Startwert 0 beginnen und sofort als geschafft gelten
	if not PlayerData.IsReady(p) then return false, "Spielstand lädt noch" end
	local now = os.clock()
	if questCalls[p] and now - questCalls[p] < 0.2 then return false, "Zu schnell" end
	questCalls[p] = now
	if action == "state" then return state(p) end
	if action ~= "claim" then return false, "Unbekannt" end
	local q = load(p)
	if kind == "daily" then
		local i = tonumber(nr)
		local d = SpawnData.DailyFor(q.Day)[i]
		local e = q.Daily[i]
		if not d or not e or e.Done then return false, "Diese Quest ist schon erledigt" end
		local prog = (SpawnData.Stat(p, d.Def.Stat) - (e.Start or 0)) / (d.Def.Scale or 1)
		if prog < d.Goal then return false, "Noch nicht geschafft" end
		e.Done = true
		save(p, q)
		reward(p, d.Reward)
		return true, "Quest geschafft: +" .. SpawnData.Fmt(d.Reward) .. " Moneten"
	elseif kind == "story" then
		local s = SpawnData.STORY[q.Story]
		if not s then return false, "Alle Story-Quests geschafft" end
		if SpawnData.Stat(p, s.Stat) < s.Goal then return false, "Noch nicht geschafft" end
		q.Story = q.Story + 1
		save(p, q)
		reward(p, s.Reward)
		return true, "Story-Quest geschafft: +" .. SpawnData.Fmt(s.Reward) .. " Moneten"
	end
	return false, "Unbekannt"
end

-- ── Ranglisten-Tafeln ──
local names = {}
local function nameOf(userId)
	if names[userId] then return names[userId] end
	local ok, n = pcall(function() return Players:GetNameFromUserIdAsync(userId) end)
	names[userId] = ok and n or ("Spieler " .. userId)
	return names[userId]
end
local function boardPart(key)
	for _, d in ipairs(workspace:GetDescendants()) do
		if d:IsA("BasePart") and d.Name == "Rangliste_" .. key then return d end
	end
	return nil
end
local function draw(board, rows)
	local part = boardPart(board.Key)
	if not part then return end
	local face = Enum.NormalId.Front
	local old = part:FindFirstChildOfClass("SurfaceGui")
	if old and old.Name ~= "Liste" then face = old.Face old:Destroy() end
	local gui = part:FindFirstChild("Liste") or Instance.new("SurfaceGui")
	gui.Name = "Liste"
	gui.Face = face
	gui.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	gui.PixelsPerStud = 40
	gui.LightInfluence = 0.2
	gui:ClearAllChildren()
	gui.Parent = part
	local bg = Instance.new("Frame")
	bg.Size = UDim2.fromScale(1, 1)
	bg.BackgroundColor3 = Color3.fromRGB(22, 18, 30)
	bg.Parent = gui
	local title = Instance.new("TextLabel")
	title.Size = UDim2.fromScale(1, 0.16)
	title.BackgroundColor3 = Color3.fromRGB(58, 42, 18)
	title.Text = board.Title
	title.TextScaled = true
	title.Font = Enum.Font.FredokaOne
	title.TextColor3 = Color3.fromRGB(255, 215, 106)
	title.Parent = bg
	for i = 1, 10 do
		local r = rows[i]
		local row = Instance.new("TextLabel")
		row.Size = UDim2.fromScale(0.94, 0.078)
		row.Position = UDim2.fromScale(0.03, 0.17 + (i - 1) * 0.082)
		row.BackgroundTransparency = 1
		row.TextScaled = true
		row.Font = Enum.Font.GothamBold
		row.TextXAlignment = Enum.TextXAlignment.Left
		row.TextColor3 = i == 1 and Color3.fromRGB(255, 210, 74) or i == 2 and Color3.fromRGB(207, 216, 232) or i == 3 and Color3.fromRGB(224, 151, 90) or Color3.fromRGB(239, 232, 219)
		row.Text = r and (i .. ".  " .. r.Name .. "   " .. SpawnData.ScoreText(board.Key, r.Value)) or (i .. ".  –")
		row.Parent = bg
	end
end
local function refreshBoards()
	for _, board in ipairs(SpawnData.BOARDS) do
		local rows
		local ok = pcall(function()
			local store = DataStoreService:GetOrderedDataStore(board.Store)
			for _, p in ipairs(Players:GetPlayers()) do
				store:SetAsync(tostring(p.UserId), math.floor(SpawnData.Score(p, board.Key)))
			end
			local page = store:GetSortedAsync(false, 10):GetCurrentPage()
			rows = {}
			for _, e in ipairs(page) do
				table.insert(rows, { Name = nameOf(tonumber(e.key)), Value = e.value })
			end
		end)
		if not ok then
			-- ohne DataStore (Studio ohne API-Zugriff): die Spieler auf diesem Server
			rows = {}
			for _, p in ipairs(Players:GetPlayers()) do table.insert(rows, { Name = p.Name, Value = SpawnData.Score(p, board.Key) }) end
			table.sort(rows, function(a, b) return a.Value > b.Value end)
		end
		draw(board, rows)
	end
end
task.spawn(function()
	task.wait(15)
	while true do
		refreshBoards()
		task.wait(SpawnData.BOARD_SECONDS)
	end
end)
`;

export const SPAWN_CLIENT = `-- Coinmaster Adventure · Spawn (Client): Läden benutzen, Ei öffnen, Händler, Quest-Geber, Portale
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local root = ReplicatedStorage:WaitForChild("CoinmasterAdventure")
local GameUI = require(root:WaitForChild("GameUI"))
local WorldData = require(root:WaitForChild("WorldData"))
local player = Players.LocalPlayer

local function findAll(name)
	local out = {}
	for _, d in ipairs(workspace:GetDescendants()) do
		if d:IsA("BasePart") and d.Name == name then table.insert(out, d) end
	end
	return out
end

-- ── Eier-Laden: Schale öffnen und schließen ──
local lid = nil
local function eggLid(open)
	if not lid then
		local hinge = findAll("EiScharnier")[1]
		if not hinge then return end
		local parts = {}
		for _, p in ipairs(findAll("EiDeckel")) do table.insert(parts, { Part = p, Base = p.CFrame }) end
		lid = { Hinge = hinge.CFrame, Parts = parts, Angle = Instance.new("NumberValue") }
		lid.Angle.Changed:Connect(function(a)
			local turn = lid.Hinge * CFrame.Angles(-math.rad(a), 0, 0) * lid.Hinge:Inverse()
			for _, e in ipairs(lid.Parts) do e.Part.CFrame = turn * e.Base end
		end)
	end
	TweenService:Create(lid.Angle, TweenInfo.new(open and 2.2 or 1.4, Enum.EasingStyle.Quad, Enum.EasingDirection.InOut), { Value = open and 70 or 0 }):Play()
end

-- ── Truhendeckel: klappt beim Verkaufen kurz zu und wieder auf ──
local chestLid = nil
local function lidClap(delay)
	if not chestLid then
		local hinge = findAll("TruhenScharnier")[1]
		if not hinge then return end
		local parts = {}
		for _, p in ipairs(findAll("TruhenDeckel")) do table.insert(parts, { Part = p, Base = p.CFrame }) end
		chestLid = { Hinge = hinge.CFrame, Parts = parts, Angle = Instance.new("NumberValue") }
		chestLid.Angle.Changed:Connect(function(a)
			local turn = chestLid.Hinge * CFrame.Angles(math.rad(a), 0, 0) * chestLid.Hinge:Inverse()
			for _, e in ipairs(chestLid.Parts) do e.Part.CFrame = turn * e.Base end
		end)
	end
	task.delay(delay or 0, function()
		local close = TweenService:Create(chestLid.Angle, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.In), { Value = 75 })
		close:Play()
		close.Completed:Wait()
		TweenService:Create(chestLid.Angle, TweenInfo.new(0.6, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Value = 0 }):Play()
	end)
end

-- ── Münzen fliegen in die Truhe ──
local function coinsToChest(n)
	local target = findAll("TruhenZiel")[1]
	local char = player.Character
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	if not target or not hrp then return end
	-- wenn die letzte Münze landet, klappt der Deckel
	lidClap(n * 0.07 + 0.9)
	for i = 1, n do
		task.delay(i * 0.07, function()
			local c = Instance.new("Part")
			c.Shape = Enum.PartType.Cylinder
			c.Size = Vector3.new(0.3, 1.4, 1.4)
			c.Color = Color3.fromRGB(255, 207, 74)
			c.Material = Enum.Material.Neon
			c.Anchored = true
			c.CanCollide = false
			c.Parent = workspace
			local a, b = hrp.Position + Vector3.new(math.random() - 0.5, 2, math.random() - 0.5), target.Position + Vector3.new((math.random() - 0.5) * 4, 0, (math.random() - 0.5) * 2)
			local t0 = os.clock()
			local con
			con = RunService.RenderStepped:Connect(function()
				local k = math.min(1, (os.clock() - t0) / 0.9)
				local p = a:Lerp(b, k) + Vector3.new(0, math.sin(k * math.pi) * 10, 0)
				c.CFrame = CFrame.new(p) * CFrame.Angles(0, k * 12, math.pi / 2)
				if k >= 1 then con:Disconnect() c:Destroy() end
			end)
		end)
	end
end

local shopRemote = root:WaitForChild("ShopRemote", 10)
local questRemote = root:WaitForChild("QuestRemote", 10)

-- ── Händler „Goldbart“: Dialog mit wechselnden Begrüßungen, Wert gleich im ersten Satz ──
local GREETINGS = {
	"Ahoi, Abenteurer! Goldbart kauft alles, was glänzt.",
	"Na, was klimpert denn da in deinen Taschen?",
	"Willkommen an meiner Truhe! Hier wird ehrlich gewogen.",
	"Münzen? Edelsteine? Zeig her, zeig her!",
}
local THANKS = { "Ein feines Geschäft!", "Hervorragend, die Truhe freut sich.", "Pfui, wie das glänzt – wunderbar!" }
local function trader()
	local greet = GREETINGS[math.random(1, #GREETINGS)]
	GameUI.Dialog("Goldbart, der Händler", greet .. " " .. GameUI.InventoryWorth(), {
		{ "💰 Alle normalen Münzen verkaufen", function()
			local ok, text = shopRemote:InvokeServer("sellNormal")
			if ok then
				coinsToChest(14)
				GameUI.Dialog("Goldbart, der Händler", THANKS[math.random(1, #THANKS)] .. " " .. (text or ""), { { "Danke!" } })
			else
				GameUI.Toast(text or "Nichts zu verkaufen", Color3.fromRGB(255, 90, 90))
			end
		end },
		{ "🔍 Bestimmte Münzen auswählen", function()
			GameUI.OpenInventory("muenzen")
		end },
		{ "⚖ Was ist mein Zeug wert?", function()
			GameUI.Dialog("Goldbart, der Händler", "*legt die Münzen auf die Waage* " .. GameUI.InventoryWorth(), { { "Danke!" } })
		end },
		{ "Tschüss", function() end },
	})
end
GameUI.OnSold = function(n) coinsToChest(math.clamp(n or 6, 4, 16)) end

-- ── Quest-Geber: Dialog mit Tages- und Story-Quests ──
local function questGiver()
	local ok, st = pcall(function() return questRemote and questRemote:InvokeServer("state") end)
	if not ok or type(st) ~= "table" then return end
	GameUI.Quests(st, function(kind, nr)
		local ok, text = questRemote:InvokeServer("claim", kind, nr)
		GameUI.Toast(text, ok and Color3.fromRGB(125, 255, 138) or Color3.fromRGB(255, 90, 90))
		return ok
	end)
end
-- verfolgte Quests am Bildschirmrand, alle 5 Sekunden neu
task.spawn(function()
	while questRemote do
		local ok, st = pcall(function() return questRemote:InvokeServer("state") end)
		if ok and type(st) == "table" then GameUI.QuestTracker(st) end
		task.wait(5)
	end
end)

-- ── Läden betreten ohne Taste: auf die leuchtende Fläche „Eingang_<id>“ laufen; Weggehen schließt das Fenster ──
local ShopData = require(root:WaitForChild("ShopData"))
local camera = workspace.CurrentCamera
local camState = nil -- { Restore = true } solange die Kamera einen Laden zeigt

-- Kamera fliegt vor den Laden (Eier: vor das Ei, Boosts: hinein ins Labor); zurück, wenn das Fenster zugeht
local function shopCamera(pad, kind)
	if not pad or not camera then return 0 end
	local flat = Vector3.new(pad.Position.X, 0, pad.Position.Z)
	if flat.Magnitude < 1 then return 0 end
	local out = flat.Unit -- von der Stadtmitte zum Laden
	local shop = pad.Position + out * 24 -- Mitte des Ladens (der Eingang liegt direkt vor der Vorderkante)
	local eye, look
	if kind == "boosts" then
		eye, look = shop - out * 9 + Vector3.new(0, 11, 0), shop + out * 4 + Vector3.new(0, 8, 0)
	else
		eye, look = pad.Position - out * 18 + Vector3.new(0, 16, 0), shop + Vector3.new(0, 12, 0)
	end
	camState = { Restore = true }
	camera.CameraType = Enum.CameraType.Scriptable
	TweenService:Create(camera, TweenInfo.new(1.1, Enum.EasingStyle.Quad, Enum.EasingDirection.InOut), { CFrame = CFrame.lookAt(eye, look) }):Play()
	return 1.1
end
local function restoreCamera()
	if not camState then return end
	camState = nil
	local char = player.Character
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	if hrp and camera then
		local back = hrp.CFrame * CFrame.new(0, 6, 14)
		local tw = TweenService:Create(camera, TweenInfo.new(0.7, Enum.EasingStyle.Quad, Enum.EasingDirection.InOut), { CFrame = CFrame.lookAt(back.Position, hrp.Position + Vector3.new(0, 2, 0)) })
		tw:Play()
		tw.Completed:Connect(function() if not camState then camera.CameraType = Enum.CameraType.Custom end end)
	elseif camera then
		camera.CameraType = Enum.CameraType.Custom
	end
end
-- solange die Kamera einen Laden zeigt: zurück, sobald das Fenster zu ist
task.spawn(function()
	while true do
		task.wait(0.25)
		if camState and camState.Open and not GameUI.IsOpen("shop") then restoreCamera() end
	end
end)

-- Dampfstoß aus dem Zaubertrank (Boost-Labor)
local function steamBurst()
	for _, d in ipairs(workspace:GetDescendants()) do
		if d:IsA("ParticleEmitter") and (d.Name:find("Trankdampf") or (d.Parent and d.Parent.Name:find("Trankdampf"))) then d:Emit(30) end
	end
end

-- Begrüßung im Robux-Shop: die Händlerin zeigt das Top-Angebot
local function robuxGreeting(open)
	local top
	for _, r in ipairs(ShopData.Robux) do if r.Top then top = r end end
	local text = "Willkommen im Robux-Shop! Schön, dass du da bist."
	if top then
		local left = (top.Ends or 0) - os.time()
		text = text .. " Ganz oben: " .. top.Name .. (left > 0 and (", nur noch " .. math.floor(left / 86400) .. " Tage!") or "!")
	end
	GameUI.Dialog("Robux-Händlerin", text, { { "Zum Shop", open }, { "Später" } })
end

local ACT = {
	eier = function(pad)
		local t = shopCamera(pad, "eier")
		task.delay(t, function() eggLid(true) end)
		task.delay(t + 1.2, function()
			GameUI.Open("shop", "eier")
			if camState then camState.Open = true end
		end)
	end,
	boosts = function(pad)
		local t = shopCamera(pad, "boosts")
		task.delay(t * 0.6, steamBurst)
		task.delay(t + 0.3, function()
			GameUI.Open("shop", "boosts")
			if camState then camState.Open = true end
		end)
	end,
	robux = function() robuxGreeting(function() GameUI.Open("shop", "robux") end) end,
	taschen = function() GameUI.Open("shop", "taschen") end,
	auras = function() GameUI.Open("shop", "auras") end,
	verkaufen = trader,
	quests = questGiver,
}
local function leave(id)
	if id == "eier" then eggLid(false) end
	if GameUI.IsOpen("shop") then GameUI.Close("shop") end
	if GameUI.CloseDialog then GameUI.CloseDialog() end
	restoreCamera()
end

local pads = {}
local function scanPads()
	pads = {}
	for _, d in ipairs(workspace:GetDescendants()) do
		if d:IsA("BasePart") and d.Name:sub(1, 8) == "Eingang_" and ACT[d.Name:sub(9)] then
			table.insert(pads, { Id = d.Name:sub(9), Part = d, R = math.max(d.Size.Y, d.Size.Z) / 2 })
		end
	end
end
local inside = nil
task.spawn(function()
	while true do
		task.wait(0.15)
		local char = player.Character
		local hrp = char and char:FindFirstChild("HumanoidRootPart")
		if hrp then
			local hit = nil
			for _, p in ipairs(pads) do
				local d = p.Part.Position - hrp.Position
				local flat = Vector3.new(d.X, 0, d.Z).Magnitude
				-- betreten innerhalb der Fläche, verlassen erst 4 Studs außerhalb
				local r = p.R + ((inside == p) and 4 or 0)
				if flat <= r and math.abs(d.Y) < 8 then hit = p end
			end
			if hit ~= inside then
				if inside then leave(inside.Id) end
				inside = hit
				if hit then ACT[hit.Id](hit.Part) end
			end
		end
	end
end)

-- ── Trank trinken: beim Boost-Kauf fliegt die Flasche zur Figur, danach leuchtet ein Schein, solange der Boost läuft ──
local BOOST_COLOR = { glueck = Color3.fromRGB(125, 255, 138), xp = Color3.fromRGB(90, 209, 255), wetter = Color3.fromRGB(176, 123, 255) }
local function drink(boostId)
	local char = player.Character
	local head = char and char:FindFirstChild("Head")
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	if not head or not hrp then return end
	local col = BOOST_COLOR[boostId] or Color3.fromRGB(255, 215, 106)
	local flask = Instance.new("Part")
	flask.Shape = Enum.PartType.Ball
	flask.Size = Vector3.new(1, 1, 1)
	flask.Color, flask.Material = col, Enum.Material.Neon
	flask.Anchored, flask.CanCollide = true, false
	flask.CFrame = hrp.CFrame * CFrame.new(2.5, 3, -3)
	flask.Parent = workspace
	local neck = Instance.new("Part")
	neck.Size = Vector3.new(0.35, 0.6, 0.35)
	neck.Color, neck.Material = Color3.fromRGB(220, 255, 240), Enum.Material.Glass
	neck.Anchored, neck.CanCollide = true, false
	neck.CFrame = flask.CFrame * CFrame.new(0, 0.7, 0)
	neck.Parent = workspace
	local t0 = os.clock()
	local con
	con = RunService.RenderStepped:Connect(function()
		local t = os.clock() - t0
		if not head.Parent then con:Disconnect() flask:Destroy() neck:Destroy() return end
		local mouth = head.CFrame * CFrame.new(0, -0.2, -0.9)
		local cf
		if t < 0.6 then
			local k = t / 0.6
			cf = flask.CFrame:Lerp(mouth, k * 0.35)
		elseif t < 1.6 then
			-- trinken: Flasche kippt an den Mund
			cf = mouth * CFrame.Angles(math.rad(-70) * math.min(1, (t - 0.6) / 0.4), 0, 0)
		else
			con:Disconnect()
			flask:Destroy()
			neck:Destroy()
			return
		end
		flask.CFrame = cf
		neck.CFrame = cf * CFrame.new(0, 0.7, 0)
		flask.Size = Vector3.new(1, 1, 1) * (t > 1.2 and math.max(0.1, 1 - (t - 1.2) / 0.4) or 1)
	end)
	-- Funkenstoß beim Schlucken
	task.delay(1.2, function()
		if not hrp.Parent then return end
		local att = Instance.new("Attachment")
		att.Parent = hrp
		local e = Instance.new("ParticleEmitter")
		e.Color = ColorSequence.new(col)
		e.LightEmission = 1
		e.Size = NumberSequence.new(0.4, 0)
		e.Speed = NumberRange.new(6, 10)
		e.SpreadAngle = Vector2.new(180, 180)
		e.Lifetime = NumberRange.new(0.5, 0.9)
		e.Rate = 0
		e.Parent = att
		e:Emit(40)
		task.delay(1.5, function() att:Destroy() end)
	end)
end
local function boostGlow()
	local char = player.Character
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	if not hrp then return end
	for _, b in ipairs(ShopData.Boosts) do
		local active = (player:GetAttribute("Boost_" .. b.Id) or 0) > os.time()
		local glow = hrp:FindFirstChild("BoostSchein_" .. b.Id)
		if active and not glow then
			local col = BOOST_COLOR[b.Id] or Color3.fromRGB(255, 215, 106)
			glow = Instance.new("Attachment")
			glow.Name = "BoostSchein_" .. b.Id
			glow.Parent = hrp
			local light = Instance.new("PointLight")
			light.Color, light.Brightness, light.Range = col, 1.2, 9
			light.Parent = glow
			local e = Instance.new("ParticleEmitter")
			e.Color = ColorSequence.new(col)
			e.LightEmission = 0.8
			e.Size = NumberSequence.new(0.25, 0)
			e.Speed = NumberRange.new(1, 2)
			e.Lifetime = NumberRange.new(1, 1.6)
			e.Rate = 6
			e.Acceleration = Vector3.new(0, 3, 0)
			e.Parent = glow
		elseif not active and glow then
			glow:Destroy()
		end
	end
end
local lastBoost = {}
for _, b in ipairs(ShopData.Boosts) do
	lastBoost[b.Id] = player:GetAttribute("Boost_" .. b.Id) or 0
	player:GetAttributeChangedSignal("Boost_" .. b.Id):Connect(function()
		local v = player:GetAttribute("Boost_" .. b.Id) or 0
		if v > (lastBoost[b.Id] or 0) and v > os.time() then drink(b.Id) end
		lastBoost[b.Id] = v
		boostGlow()
	end)
end
task.spawn(function()
	while true do
		task.wait(1)
		boostGlow()
	end
end)

-- ── Neue Tasche: Funken am Rücken (die Tasche selbst hängt der Server an) ──
local lastBag = player:GetAttribute("GemBag") or 1
player:GetAttributeChangedSignal("GemBag"):Connect(function()
	local v = player:GetAttribute("GemBag") or 1
	if v > lastBag then
		task.delay(0.6, function()
			local char = player.Character
			local bag = char and char:FindFirstChild("TaschenRuecken")
			local hrp = char and char:FindFirstChild("HumanoidRootPart")
			if not hrp then return end
			local att = Instance.new("Attachment")
			att.Position = Vector3.new(0, 0.5, 1)
			att.Parent = hrp
			local e = Instance.new("ParticleEmitter")
			e.Color = ColorSequence.new(Color3.fromRGB(255, 236, 160), Color3.fromRGB(150, 220, 255))
			e.LightEmission = 1
			e.Size = NumberSequence.new(0.35, 0)
			e.Speed = NumberRange.new(4, 8)
			e.SpreadAngle = Vector2.new(180, 180)
			e.Lifetime = NumberRange.new(0.6, 1)
			e.Rate = 0
			e.Parent = att
			e:Emit(50)
			task.delay(1.5, function() att:Destroy() end)
			if bag then
				-- Tasche federt kurz auf
				for _, p in ipairs(bag:GetDescendants()) do
					if p:IsA("BasePart") then
						local s0 = p.Size
						p.Size = s0 * 0.4
						TweenService:Create(p, TweenInfo.new(0.5, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Size = s0 }):Play()
					end
				end
			end
		end)
	end
	lastBag = v
end)

-- ── Robux-Kauf: Feier, sobald der Server die Belohnung gutgeschrieben hat ──
task.spawn(function()
	local ev = root:WaitForChild("RobuxEvent", 30)
	if ev then ev.OnClientEvent:Connect(function(offerId) if GameUI.RobuxParty then GameUI.RobuxParty(offerId) end end) end
end)

-- ── Portale: berühren → Teleport oder Kauf-Abfrage ──
local busy = {}
local function owns(id)
	if id == "normal" then return true end
	for w in string.gmatch(player:GetAttribute("Worlds") or "", "[^,]+") do
		if w == id then return true end
	end
	return false
end
local function setupPortals()
	for _, d in ipairs(workspace:GetDescendants()) do
		if d:IsA("BasePart") and d.Name:sub(1, 7) == "Portal_" and not d:GetAttribute("Hooked") then
			d:SetAttribute("Hooked", true)
			local id = d.Name:sub(8)
			d.Touched:Connect(function(hit)
				local char = player.Character
				if not char or not hit:IsDescendantOf(char) or busy[id] then return end
				busy[id] = true
				task.delay(3, function() busy[id] = nil end)
				if owns(id) then
					shopRemote:InvokeServer("teleport", id)
				else
					local w = WorldData.ById[id]
					if not w then return end
					local price = (w.Currency == "staub" and (GameUI.Format(w.Price) .. " Diamantstaub")) or (GameUI.Format(w.Price) .. " Moneten")
					GameUI.Confirm(w.Name .. " kaufen?", "Diese Welt kostet " .. price .. ".", "Kaufen", function()
						local ok, text = shopRemote:InvokeServer("buyWorld", id)
						GameUI.Toast(text, ok and Color3.fromRGB(255, 215, 106) or Color3.fromRGB(255, 90, 90))
					end)
				end
			end)
		end
	end
end

task.wait(3)
while true do
	scanPads()
	setupPortals()
	task.wait(15)
end
`;
