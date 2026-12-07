-- Kleine Roblox-Nachbildung für Tests der Server-Skripte (Lua 5.3 / fengari)
-- Nur so viel Roblox, wie die Server-Skripte brauchen. SetAttribute schlägt Alarm bei NaN und unendlich,
-- damit kaputte Spielstände sofort auffallen. Kein DataStore: PlayerData läuft ohne Speichern.
math.clamp = function(v, lo, hi)
	assert(lo <= hi, "math.clamp: min > max")
	if v < lo then return lo end
	if v > hi then return hi end
	return v
end
table.find = function(t, v) for i, x in ipairs(t) do if x == v then return i end end return nil end
table.clear = function(t) for k in pairs(t) do t[k] = nil end end
string.split = function(s, sep) local out = {} for p in string.gmatch(s, "([^" .. sep .. "]+)") do out[#out + 1] = p end return out end
math.round = function(x) return math.floor(x + 0.5) end
local unpack = table.unpack

-- Alles Unbekannte: ein Objekt, das jeden Zugriff und Aufruf schluckt
local Stub
local stubMeta = {}
stubMeta.__index = function() return Stub end
stubMeta.__call = function() return Stub end
stubMeta.__add = function() return Stub end
stubMeta.__sub = function() return Stub end
stubMeta.__mul = function() return Stub end
stubMeta.__div = function() return Stub end
stubMeta.__unm = function() return Stub end
stubMeta.__newindex = function() end
Stub = setmetatable({}, stubMeta)
for _, n in ipairs({ "Vector3", "Vector2", "UDim2", "UDim", "CFrame", "NumberSequence", "NumberSequenceKeypoint", "ColorSequence", "ColorSequenceKeypoint", "NumberRange", "TweenInfo", "Enum", "Rect", "Font", "PhysicalProperties", "Ray", "BrickColor" }) do
	_G[n] = Stub
end
Color3 = {
	fromHex = function(h) return { Hex = h } end,
	new = function(r, g, b) return { R = r, G = g, B = b } end,
	fromRGB = function(r, g, b) return { R = r / 255, G = g / 255, B = b / 255 } end,
	fromHSV = function() return { R = 0, G = 0, B = 0 } end,
}

-- Zufall mit festem Startwert, damit Tests wiederholbar sind
Random = { new = function(seed)
	local state = seed or 12345
	local function nextf()
		state = (state * 1103515245 + 12345) % 2147483648
		return state / 2147483648
	end
	return {
		NextNumber = function(self, a, b) local x = nextf() if a then return a + x * (b - a) end return x end,
		NextInteger = function(self, a, b) return a + math.floor(nextf() * (b - a + 1)) end,
	}
end }
math.randomseed(1)

-- Uhr: Tests können sie vorstellen
CLOCK = 1000
TIME = 1767225600
os.clock = function() return CLOCK end
local realTime = os.time
os.time = function(t) if t then return realTime(t) end return TIME end

-- Aufgaben: Coroutinen, die nur einmal anlaufen (Endlosschleifen bleiben einfach stehen)
task = {}
task.wait = function() if coroutine.isyieldable() then coroutine.yield() end return 0 end
task.spawn = function(f, ...)
	local co = coroutine.create(f)
	local ok, err = coroutine.resume(co, ...)
	if not ok then error(err, 0) end
	return co
end
task.defer = task.spawn
task.delay = function() end
task.cancel = function() end
wait = task.wait
warn = function(...) end
tick = os.clock

-- Signale
local function Signal()
	local s = { handlers = {} }
	function s:Connect(f) table.insert(self.handlers, f) return { Disconnect = function() end, Connected = true } end
	function s:Fire(...) for _, f in ipairs(self.handlers) do f(...) end end
	function s:Wait() return nil end
	s.Once = s.Connect
	return s
end
NewSignal = Signal

-- Instanzen
local Instance_ = {}
Instance_.__index = function(self, k)
	local v = rawget(Instance_, k)
	if v ~= nil then return v end
	local props = rawget(self, "_props")
	if props[k] ~= nil then return props[k] end
	for _, c in ipairs(rawget(self, "_children")) do if c.Name == k then return c end end
	return nil
end
Instance_.__newindex = function(self, k, v)
	if k == "Parent" then
		local old = rawget(self, "_props").Parent
		if old then
			local ch = rawget(old, "_children")
			for i, c in ipairs(ch) do if c == self then table.remove(ch, i) break end end
		end
		if v then table.insert(rawget(v, "_children"), self) end
	end
	rawget(self, "_props")[k] = v
end
local function new(className, props)
	local o = setmetatable({ _props = { ClassName = className, Name = className }, _children = {}, _attrs = {}, _attrSignals = {} }, Instance_)
	rawget(o, "_props").AttributeChanged = Signal()
	rawget(o, "_props").Changed = Signal()
	if className == "RemoteEvent" then
		rawget(o, "_props").OnServerEvent = Signal()
		rawget(o, "_props").OnClientEvent = Signal()
		rawget(o, "_props").FireClient = function(self, player, ...) self.Sent = (self.Sent or 0) + 1 end
		rawget(o, "_props").FireAllClients = function(self, ...) self.Sent = (self.Sent or 0) + 1 end
	elseif className == "BindableEvent" then
		rawget(o, "_props").Event = Signal()
		rawget(o, "_props").Fire = function(self, ...) self.Event:Fire(...) end
	end
	for k, v in pairs(props or {}) do o[k] = v end
	return o
end
function Instance_:FindFirstChild(name, recursive)
	for _, c in ipairs(rawget(self, "_children")) do
		if c.Name == name then return c end
		if recursive then local d = c:FindFirstChild(name, true) if d then return d end end
	end
	return nil
end
function Instance_:WaitForChild(name) return self:FindFirstChild(name) end
function Instance_:FindFirstChildOfClass(cn) for _, c in ipairs(rawget(self, "_children")) do if c.ClassName == cn then return c end end return nil end
function Instance_:GetChildren() local t = {} for i, c in ipairs(rawget(self, "_children")) do t[i] = c end return t end
function Instance_:GetDescendants() local t = {} for _, c in ipairs(rawget(self, "_children")) do t[#t + 1] = c for _, d in ipairs(c:GetDescendants()) do t[#t + 1] = d end end return t end
function Instance_:IsA(cn)
	local c = self.ClassName
	if c == cn then return true end
	if cn == "BasePart" and (c == "Part" or c == "MeshPart") then return true end
	if cn == "ValueBase" and c:match("Value$") then return true end
	return false
end
function Instance_:GetAttribute(k) return rawget(self, "_attrs")[k] end
function Instance_:GetAttributes() local t = {} for k, v in pairs(rawget(self, "_attrs")) do t[k] = v end return t end
function Instance_:SetAttribute(k, v)
	assert(type(k) == "string", "Attributname muss Text sein")
	if type(v) == "number" and (v ~= v) then error("Test: Attribut " .. k .. " auf NaN gesetzt", 2) end
	if type(v) == "number" and (v == math.huge or v == -math.huge) then error("Test: Attribut " .. k .. " auf unendlich gesetzt", 2) end
	local old = rawget(self, "_attrs")[k]
	rawget(self, "_attrs")[k] = v
	if old ~= v then
		self.AttributeChanged:Fire(k)
		local s = rawget(self, "_attrSignals")[k]
		if s then s:Fire() end
	end
end
function Instance_:GetAttributeChangedSignal(k)
	local sigs = rawget(self, "_attrSignals")
	sigs[k] = sigs[k] or Signal()
	return sigs[k]
end
function Instance_:GetPropertyChangedSignal() return Signal() end
function Instance_:Destroy() self.Parent = nil end
function Instance_:ClearAllChildren() for _, c in ipairs(self:GetChildren()) do c.Parent = nil end end
function Instance_:Clone() return new(self.ClassName, { Name = self.Name }) end
function Instance_:Kick(msg) self.Kicked = msg or true end
function Instance_:IsInGroup() return false end
function Instance_:GetRankInGroup() return 0 end
function Instance_:PivotTo(cf) self.Pivot = cf end
function Instance_:GetPivot() return Stub end
function Instance_:GetBoundingBox() return Stub, Stub end
Instance = { new = function(cn, parent) local o = new(cn) if parent then o.Parent = parent end return o end }
NewInstance = new

-- Wertobjekte: Value mit Changed
local valueMeta = {}

-- Dienste
local services = {}
local function service(name) services[name] = services[name] or new(name, { Name = name }) return services[name] end
local ReplicatedStorage = service("ReplicatedStorage")
local ServerScriptService = service("ServerScriptService")
local Players = service("Players")
local plist = {}
rawget(Players, "_props").PlayerAdded = Signal()
rawget(Players, "_props").PlayerRemoving = Signal()
function Players:GetPlayers() local t = {} for i, p in ipairs(plist) do t[i] = p end return t end
function Players:GetPlayerByUserId(id) for _, p in ipairs(plist) do if p.UserId == id then return p end end return nil end
function Players:GetNameFromUserIdAsync(id) return "Spieler" .. id end
local Http = service("HttpService")
function Http:GenerateGUID() return "guid" end
service("DataStoreService")
function services.DataStoreService:GetDataStore() error("kein DataStore im Test") end
function services.DataStoreService:GetOrderedDataStore() error("kein DataStore im Test") end
service("RunService")
function services.RunService:IsStudio() return false end
function services.RunService:IsServer() return true end
rawget(services.RunService, "_props").Heartbeat = Signal()
rawget(services.RunService, "_props").Stepped = Signal()
service("MarketplaceService")
function services.MarketplaceService:PromptProductPurchase(p, id) p.Prompted = id end
service("TextService")
function services.TextService:FilterStringAsync(text) return { GetNonChatStringForBroadcastAsync = function() return text end } end
service("Chat")
service("TeleportService")
service("MessagingService")
function services.MessagingService:SubscribeAsync() end
function services.MessagingService:PublishAsync() end
service("Workspace")
service("Lighting")
service("CollectionService")
function services.CollectionService:GetTagged() return {} end
rawget(services.CollectionService, "_props").GetInstanceAddedSignal = function() return Signal() end
game = new("DataModel", { JobId = "test-job", PlaceId = 1, CreatorId = 1, CreatorType = "User" })
function game:GetService(name) return service(name) end
function game:BindToClose() end
workspace = services.Workspace

-- JSON (einfach, reicht für die Spielstände)
local function encode(v)
	local t = type(v)
	if t == "nil" then return "null" end
	if t == "boolean" then return tostring(v) end
	if t == "number" then
		if v ~= v or v == math.huge or v == -math.huge then error("JSON: Zahl ungültig") end
		if math.type(v) == "integer" or v == math.floor(v) and math.abs(v) < 1e15 then return string.format("%d", v) end
		return string.format("%.14g", v)
	end
	if t == "string" then return '"' .. v:gsub('[%c"\\]', function(c) return string.format("\\u%04x", c:byte()) end) .. '"' end
	if t == "table" then
		if #v > 0 or next(v) == nil then
			local parts = {}
			for i, x in ipairs(v) do parts[i] = encode(x) end
			return "[" .. table.concat(parts, ",") .. "]"
		end
		local parts = {}
		for k, x in pairs(v) do parts[#parts + 1] = encode(tostring(k)) .. ":" .. encode(x) end
		table.sort(parts)
		return "{" .. table.concat(parts, ",") .. "}"
	end
	error("JSON: " .. t)
end
local function decode(s)
	local i = 1
	local function ws() i = s:find("[^%s]", i) or #s + 1 end
	local val
	local function str()
		local j, out = i + 1, {}
		while true do
			local c = s:sub(j, j)
			if c == '"' then i = j + 1 return table.concat(out) end
			if c == "\\" then
				local n = s:sub(j + 1, j + 1)
				if n == "u" then out[#out + 1] = utf8.char(tonumber(s:sub(j + 2, j + 5), 16)) j = j + 6
				else out[#out + 1] = ({ n = "\n", t = "\t", r = "\r", b = "\b", f = "\f" })[n] or n j = j + 2 end
			else out[#out + 1] = c j = j + 1 end
			if j > #s then error("JSON: Text offen") end
		end
	end
	val = function()
		ws()
		local c = s:sub(i, i)
		if c == "{" then
			i = i + 1 local o = {} ws()
			if s:sub(i, i) == "}" then i = i + 1 return o end
			while true do ws() local k = str() ws() assert(s:sub(i, i) == ":", "JSON :") i = i + 1 o[k] = val() ws()
				local d = s:sub(i, i) i = i + 1 if d == "}" then return o end assert(d == ",", "JSON ,") end
		elseif c == "[" then
			i = i + 1 local a = {} ws()
			if s:sub(i, i) == "]" then i = i + 1 return a end
			while true do a[#a + 1] = val() ws() local d = s:sub(i, i) i = i + 1 if d == "]" then return a end assert(d == ",", "JSON ,") end
		elseif c == '"' then return str()
		elseif s:sub(i, i + 3) == "true" then i = i + 4 return true
		elseif s:sub(i, i + 4) == "false" then i = i + 5 return false
		elseif s:sub(i, i + 3) == "null" then i = i + 4 return nil
		else
			local num = s:match("^-?%d+%.?%d*[eE]?[-+]?%d*", i)
			if not num or num == "" then error("JSON: unerwartet bei " .. i) end
			i = i + #num
			return tonumber(num)
		end
	end
	local r = val()
	return r
end
function Http:JSONEncode(v) return encode(v) end
function Http:JSONDecode(s) return decode(s) end

-- Module laden: ModuleScript-Objekte mit Quelltext aus out/
local loaded = {}
function require(m)
	if type(m) ~= "table" or not rawget(m, "_props") then error("require: kein ModuleScript") end
	if loaded[m] ~= nil then return loaded[m] end
	local src = rawget(m, "_props").Source
	assert(src, "require: kein Quelltext für " .. tostring(m.Name))
	local env = setmetatable({ script = m }, { __index = _G })
	local f, err = load(src, "=" .. m.Name, "t", env)
	if not f then error(err, 0) end
	loaded[m] = f()
	return loaded[m]
end

-- Ordner CoinmasterAdventure mit allen Modulen aus out/
local root = new("Folder", { Name = "CoinmasterAdventure", Parent = ReplicatedStorage })
for _, n in ipairs({ "AdminData", "AuraData", "CoinData", "EggData", "Gacha", "GardenData", "GemData", "MutationData", "PetData", "RewardData", "RollData", "ShopData", "SkillData", "SpawnData", "WorldData" }) do
	local src = readfile("out/" .. n .. ".lua")
	if src then new("ModuleScript", { Name = n, Source = src, Parent = root }) end
end
local serverFolder = new("Folder", { Name = "CoinmasterServer", Parent = ServerScriptService })
new("ModuleScript", { Name = "PlayerData", Source = readfile("out/PlayerData_server.lua"), Parent = serverFolder })
new("ModuleScript", { Name = "Receipts", Source = readfile("out/Receipts_server.lua"), Parent = serverFolder })

-- Spieler anlegen (Parent = Players, leaderstats wie PlayerData es baut)
local nextId = 100
function NewPlayer(name)
	nextId = nextId + 1
	local p = new("Player", { Name = name or ("Spieler" .. nextId), DisplayName = name, UserId = nextId, Parent = Players })
	rawget(p, "_props").CharacterAdded = NewSignal()
	rawget(p, "_props").CharacterRemoving = NewSignal()
	rawget(p, "_props").Chatted = NewSignal()
	table.insert(plist, p)
	Players.PlayerAdded:Fire(p)
	return p
end
function Moneten(p) return p.leaderstats.Moneten.Value end
function SetMoneten(p, v) p.leaderstats.Moneten.Value = v end

-- Skript ausführen (wie ein Script in ServerScriptService); gibt seine Umgebung zurück
function RunScript(name)
	local src = readfile("out/script_" .. name .. ".lua")
	assert(src, "Skript fehlt: " .. name)
	local env = setmetatable({ script = new("Script", { Name = name, Parent = ServerScriptService }) }, { __index = _G })
	local f, err = load(src, "=" .. name, "t", env)
	if not f then error(err, 0) end
	f()
	return env
end

-- Prüfhilfen
FAILS, PASSES = 0, 0
function check(cond, what)
	if cond then PASSES = PASSES + 1 else FAILS = FAILS + 1 print("  NICHT OK: " .. what) end
end
function finite(x) return type(x) == "number" and x == x and x ~= math.huge and x ~= -math.huge end
function summary(name)
	print(string.format("%s: %d ok, %d nicht ok", name, PASSES, FAILS))
	if FAILS > 0 then error(name .. ": " .. FAILS .. " Prüfungen nicht ok", 0) end
end

Root = root
Services = services
