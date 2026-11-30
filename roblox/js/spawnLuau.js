// Spawn-Systeme (Werkstatt-Wünsche im Ablauf „Spawn“): ModuleScript SpawnData, Script CoinmasterSpawn (Server) und
// LocalScript CoinmasterSpawnClient.
//
//   Eier-Laden     jede Stunde eine neue Auswahl von 4 Eiern (für alle Server gleich, aus der Uhrzeit)
//   Boost-Labor    alle 10 Minuten 3 Boosts im Angebot, von jedem höchstens 3 pro Spieler (Attribut BoostStock)
//   Quests         3 Tagesquests (jeden Tag neu) und eine Story-Reihe; Fortschritt aus Attributen des Spielers
//                  (CoinsFound, EggsOpened, SoldTaler, Playtime, Level, Worlds, Portals, Rebirths, Supernovas)
//   Ranglisten     Spielzeit, Moneten, Robux ausgegeben, Wiedergeburten + Supernovas: OrderedDataStores, alle
//                  30 Minuten neu auf die Tafeln geschrieben (Teile „Rangliste_<art>“, keine UI)
//   Läden          ProximityPrompt an den Bereichs-Ankern „Bereich_<id>“; der Eier-Laden öffnet seine Schale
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

return SpawnData
`;

export const SPAWN_SERVER = `-- Coinmaster Adventure · Spawn (Server): Quests, Spielzeit, Ranglisten-Tafeln
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local DataStoreService = game:GetService("DataStoreService")
local HttpService = game:GetService("HttpService")
local root = ReplicatedStorage:WaitForChild("CoinmasterAdventure")
local SpawnData = require(root:WaitForChild("SpawnData"))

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

remote.OnServerInvoke = function(p, action, kind, nr)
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

local PROMPTS = {
	eier = "Eier ansehen", boosts = "Boosts ansehen", robux = "Robux-Shop", taschen = "Taschen ansehen", auras = "Auras ansehen",
	verkaufen = "Mit dem Händler sprechen", quests = "Mit dem Quest-Geber sprechen",
}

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

-- ── Münzen fliegen in die Truhe ──
local function coinsToChest(n)
	local target = findAll("TruhenZiel")[1]
	local char = player.Character
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	if not target or not hrp then return end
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

-- ── Händler: Dialog ──
local function trader()
	GameUI.Dialog("Händler", "Willkommen, Abenteurer! Was darf es sein?", {
		{ "Alles verkaufen", function()
			local ok, text = shopRemote:InvokeServer("sellNormal")
			GameUI.Toast(text or (ok and "Verkauft" or "Nichts zu verkaufen"), ok and Color3.fromRGB(255, 207, 74) or Color3.fromRGB(255, 90, 90))
			if ok then coinsToChest(14) end
		end },
		{ "Bestimmte Münzen verkaufen", function()
			GameUI.OpenInventory("muenzen")
		end },
		{ "Was ist mein Zeug wert?", function()
			GameUI.Dialog("Händler", GameUI.InventoryWorth(), { { "Danke!", function() end } })
		end },
		{ "Tschüss", function() end },
	})
end
GameUI.OnSold = function(n) coinsToChest(math.clamp(n or 6, 4, 16)) end

-- ── Quest-Geber: Dialog mit Tages- und Story-Quests ──
local function questGiver()
	local st = questRemote and questRemote:InvokeServer("state")
	if not st then return end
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
		if ok and st then GameUI.QuestTracker(st) end
		task.wait(5)
	end
end)

-- ── Prompts an den Läden ──
local ACT = {
	eier = function() eggLid(true) GameUI.Open("shop", "eier") end,
	boosts = function() GameUI.Open("shop", "boosts") end,
	robux = function() GameUI.Open("shop", "robux") end,
	taschen = function() GameUI.Open("shop", "taschen") end,
	auras = function() GameUI.Open("shop", "auras") end,
	verkaufen = trader,
	quests = questGiver,
}
local function setupPrompts()
	for _, d in ipairs(workspace:GetDescendants()) do
		if d:IsA("BasePart") and d.Name:sub(1, 8) == "Bereich_" and not d:FindFirstChild("Prompt") then
			local id = d.Name:sub(9)
			if PROMPTS[id] then
				local pr = Instance.new("ProximityPrompt")
				pr.Name = "Prompt"
				pr.ActionText = PROMPTS[id]
				pr.ObjectText = ""
				pr.MaxActivationDistance = 16
				pr.RequiresLineOfSight = false
				pr.HoldDuration = 0
				pr.Parent = d
				pr.Triggered:Connect(function() ACT[id]() end)
				if id == "eier" then pr.PromptHidden:Connect(function() eggLid(false) end) end
			end
		end
	end
end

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
	setupPrompts()
	setupPortals()
	task.wait(15)
end
`;
