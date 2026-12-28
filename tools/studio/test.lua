-- Prüft Sicherung, Zurückholen und Einräumen mit einer kleinen Roblox-Nachbildung (Lua 5.3, fengari)
local ok, bad = 0, 0
local function check(name, cond) if cond then ok = ok + 1 else bad = bad + 1 print("NICHT OK: " .. name) end end
warnings, prints = {}, {}
warn = function(t) warnings[#warnings + 1] = t end
print_ = print
print = function(t) prints[#prints + 1] = t end
task = { wait = function() end }

-- ── Instanzen ──
local API = {}
local isa = { Script = "LuaSourceContainer", LocalScript = "LuaSourceContainer", ModuleScript = "LuaSourceContainer", MeshPart = "BasePart", Part = "BasePart" }
local meta = {}
meta.__index = function(self, k)
	if API[k] then return API[k] end
	local v = rawget(self, "_p")[k]
	if v ~= nil then return v end
	for _, c in ipairs(self._c) do if c._p.Name == k then return c end end
	if k == "Parent" then return nil end
	error("kein Mitglied " .. tostring(k) .. " in " .. self._p.Name, 2)
end
meta.__newindex = function(self, k, v)
	if self._dead then error("zerstört: " .. self._p.Name, 2) end
	if k == "Parent" then
		local old = self._p.Parent
		if old then for i, c in ipairs(old._c) do if c == self then table.remove(old._c, i) break end end end
		if v then table.insert(v._c, self) end
	end
	self._p[k] = v
end
function make(class, name, parent, props)
	local o = setmetatable({ _p = { Name = name or class, ClassName = class }, _c = {}, _dead = false }, meta)
	for k, v in pairs(props or {}) do o._p[k] = v end
	if parent then o.Parent = parent end
	return o
end
Instance = { new = function(c) return make(c) end }
function API:GetChildren() local t = {} for i, c in ipairs(self._c) do t[i] = c end return t end
function API:GetDescendants() local t = {} local function go(o) for _, c in ipairs(o._c) do t[#t + 1] = c go(c) end end go(self) return t end
function API:FindFirstChild(n, deep) for _, c in ipairs(self._c) do if c._p.Name == n then return c end end if deep then for _, c in ipairs(self:GetDescendants()) do if c._p.Name == n then return c end end end return nil end
API.WaitForChild = API.FindFirstChild
function API:IsA(c) return self._p.ClassName == c or isa[self._p.ClassName] == c end
function API:Destroy() self.Parent = nil rawset(self, "_dead", true) end
function API:Clone() local o = make(self._p.ClassName, self._p.Name) for k, v in pairs(self._p) do if k ~= "Parent" then o._p[k] = v end end for _, c in ipairs(self._c) do c:Clone().Parent = o end return o end
-- Lage nur als Verschiebung entlang einer Achse
local cf = {}
cf.__index = { Inverse = function(a) return CF(-a.x) end }
cf.__mul = function(a, b) return CF(a.x + b.x) end
function CF(x) return setmetatable({ x = x }, cf) end
function API:GetPivot() return self._p.Pivot or CF(0) end
function API:PivotTo(c) local d = c.x - self:GetPivot().x self._p.Pivot = c for _, p in ipairs(self:GetDescendants()) do if p._p.CFrame then p._p.CFrame = CF(p._p.CFrame.x + d) end end end
function API:SetWaypoint() end

local services = {}
game = { GetService = function(_, n) services[n] = services[n] or make(n, n) return services[n] end }
workspace = make("Workspace", "Workspace")
local RS, SSS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerScriptService"), game:GetService("ServerStorage")
local SP = make("Folder", "StarterPlayerScripts", game:GetService("StarterPlayer"))
local function run(source, name) return assert(load(source, name))() end

-- ── 1. Sichern und Zurückholen: der neue Stand kommt aus dem echten Export (out/) ──
local function world(garden)
	for _, s in ipairs({ RS, SSS, SS, SP, workspace }) do for _, c in ipairs(s:GetChildren()) do c:Destroy() end end
	warnings, prints = {}, {}
	local mark = garden and "-- Angepasst im Insel-Editor\n" or ""
	local root = make("Folder", "CoinmasterAdventure", RS)
	local function mod(n, change) make("ModuleScript", n, root, { Source = change and change(readfile("out/" .. n .. ".lua")) or readfile("out/" .. n .. ".lua") }) end
	mod("UITheme", function(s) s = s:gsub('IconSheet = ""', 'IconSheet = "rbxassetid://111"') return (s:gsub('Pilzhain = ""', 'Pilzhain = "rbxassetid://222"')) end)
	mod("CoinData", function(s) return (s:gsub("({ Id = 7,[^\n]-DecalId = )0", "%1777")) end)
	mod("ShopData", function(s) return (s:gsub('({ Id = "vip",[^\n]-ProductId = )0', "%19001")) end)
	mod("AuraData", function(s) return (s:gsub("coin = nil", "coin = 5555")) end)
	for _, n in ipairs({ "GardenData", "GardenBuilder", "LootBuilder" }) do mod(n, function(s) return mark .. s .. "-- alt" end) end
	mod("GameUI", function(s) return "-- alt\n" .. s end)
	make("ModuleScript", "MeinModul", root, { Source = "return 1" })
	make("Folder", "Coins", root)
	local function srv(n, change) make("Script", n, SSS, { Source = change(readfile("out/script_" .. n .. ".lua")) }) end
	srv("CoinmasterPlayer", function(s) return (s:gsub("local GROUP_ID = 0", "local GROUP_ID = 4242")) end)
	srv("CoinmasterAdmin", function(s) return (s:gsub("local ADMIN_IDS = {%s*}", "local ADMIN_IDS = { [123] = true }")) end)
	srv("CoinmasterGarden", function(s) return (s:gsub("local ROLL_PRODUCTS = {}", 'local ROLL_PRODUCTS = { [88] = "stern" }')) .. "-- alt" end)
	make("LocalScript", "CoinmasterGardenClient", SP, { Source = mark .. "-- alt" })
	make("LocalScript", "GartenShop", SP, { Source = mark .. "-- shop" })
	make("ModuleScript", "Eigenes", make("Folder", "CoinmasterServer", SSS), { Source = "return 2" })
	make("Model", "Welt_Normal", workspace)
	if garden then make("Model", "CoinmasterShowcase", workspace) end
end
local function install()
	local parts = readfile("1-sichern.lua") .. [[
local ReplicatedStorage = game:GetService("ReplicatedStorage")
ReplicatedStorage.CoinmasterAdventure:Destroy()
local root = make("Folder", "CoinmasterAdventure", ReplicatedStorage)
local function setSource(s, t) s.Source = t end
for _, n in ipairs({ "UITheme", "CoinData", "ShopData", "AuraData", "GardenData", "GardenBuilder", "LootBuilder", "GameUI" }) do make("ModuleScript", n, root, { Source = readfile("out/" .. n .. ".lua") }) end
]] .. readfile("2-module-zurueck.lua") .. [[
for _, n in ipairs({ "CoinmasterPlayer", "CoinmasterAdmin", "CoinmasterGarden" }) do
	game:GetService("ServerScriptService")[n]:Destroy()
	make("Script", n, game:GetService("ServerScriptService"), { Source = readfile("out/script_" .. n .. ".lua") })
end
game:GetService("ServerScriptService").CoinmasterServer:Destroy()
make("Folder", "CoinmasterServer", game:GetService("ServerScriptService"))
game:GetService("StarterPlayer").StarterPlayerScripts.CoinmasterGardenClient:Destroy()
make("LocalScript", "CoinmasterGardenClient", game:GetService("StarterPlayer").StarterPlayerScripts, { Source = "-- neu" })
for _, n in ipairs({ "CoinmasterShowcase", "CoinmasterGardenShowcase" }) do local o = workspace:FindFirstChild(n) if o then o:Destroy() end make("Model", n, workspace) end
]] .. readfile("3-skripte-zurueck.lua")
	run(parts, "installer")
	return RS.CoinmasterAdventure
end
for _, garden in ipairs({ true, false }) do
	local t = garden and "mit Insel-Garten: " or "ohne Insel-Garten: "
	world(garden)
	local root = install()
	local function src(o) return o.Source end
	check(t .. "Icon-Bild", src(root.UITheme):find('UITheme.IconSheet = "rbxassetid://111"', 1, true))
	check(t .. "Skill-Icon", src(root.UITheme):find('Zauberwald = "", Pilzhain = "rbxassetid://222", Drachenhort = ""', 1, true))
	local _, n = src(root.CoinData):gsub("DecalId = 777", "")
	check(t .. "Motiv genau einmal", n == 1 and src(root.CoinData):match("{ Id = 7,[^\n]-DecalId = (%d+)") == "777")
	check(t .. "Produkt", src(root.ShopData):match('{ Id = "vip",[^\n]-ProductId = (%d+)') == "9001")
	check(t .. "Aura-Bild", src(root.AuraData):find("coin = 5555", 1, true))
	check(t .. "Gruppe", src(SSS.CoinmasterPlayer):find("local GROUP_ID = 4242", 1, true))
	check(t .. "Admins", src(SSS.CoinmasterAdmin):find("local ADMIN_IDS = { [123] = true }", 1, true))
	check(t .. "Robux-Rollen", src(SSS.CoinmasterGarden):find('{ [88] = "stern" }', 1, true))
	check(t .. "Garten-Module", (src(root.GardenData):find("-- alt", 1, true) ~= nil) == garden)
	check(t .. "Garten-Server", (src(SSS.CoinmasterGarden):find("-- alt", 1, true) ~= nil) == garden)
	check(t .. "Garten-Client", (src(SP.CoinmasterGardenClient):find("-- alt", 1, true) ~= nil) == garden)
	check(t .. "GameUI ist neu", not src(root.GameUI):find("^-- alt"))
	check(t .. "eigenes Modul", root:FindFirstChild("MeinModul"))
	check(t .. "eigenes Server-Modul", SSS.CoinmasterServer:FindFirstChild("Eigenes"))
	check(t .. "fremdes Skript unberührt", src(SP.GartenShop):find("-- shop", 1, true))
	check(t .. "Schaustück", (workspace:FindFirstChild("CoinmasterShowcase") ~= nil) == garden and not workspace:FindFirstChild("CoinmasterGardenShowcase"))
	check(t .. "Coins nicht gesichert", not SS:GetChildren()[1].Module:FindFirstChild("Coins"))
	for _, m in ipairs({ "UITheme", "CoinData", "ShopData", "AuraData" }) do check(t .. m .. " lädt", load(src(root[m]))) end
	check(t .. "keine Warnung", #warnings == 0)
end

-- ── 2. Einräumen ──
local placed = 0
require = function(m) if m._p.Name == "PetData" then return { Pets = { { Id = "normal-hund" }, { Id = "eis-robbe" } } } end return function() placed = placed + 1 end end
local tidy = readfile("einraeumen.lua")
world(false)
make("ModuleScript", "PetData", RS.CoinmasterAdventure)
make("ModuleScript", "Einsetzen", make("Script", "CoinmasterModelle", SSS))
run(tidy, "einraeumen")
check("meldet drei fehlende Dateien", #warnings == 3)
warnings = {}
make("Model", "CoinmasterModelle", SS, {}) -- alte Bibliothek
make("MeshPart", "kristall_magisch", make("Model", "bibliothek", workspace))
local h = make("Model", "irgendwie", workspace)
make("MeshPart", "normal-hund", h) make("MeshPart", "eis-robbe", h)
local function island(name, parent, at, padAt)
	local w = make("Model", name, parent, { Pivot = CF(at) })
	make("Part", "TeleportPad", w, { CFrame = CF(padAt) })
	make("NumberValue", "Seite", make("Folder", "Himmelsbild", w), { Value = 0 })
	make("Sound", "Wind", w, { SoundId = "" })
	return w
end
local old = island("Welt_Quarzfeld", workspace, 500, 510)
old.Himmelsbild.Seite.Value = 99
old.Wind.SoundId = "rbxassetid://3"
local new = make("Folder", "CoinmasterNeueWelten", workspace)
island("Welt_Quarzfeld", new, 7, 20)
island("Welt_Jadetempel", new, 40, 45)
run(tidy, "einraeumen")
local w = workspace:FindFirstChild("Welt_Quarzfeld")
check("Bibliothek ersetzt", SS.CoinmasterModelle:FindFirstChild("kristall_magisch"))
check("Haustiere abgelegt", RS.CoinmasterHaustiere:FindFirstChild("eis-robbe"))
check("Welt getauscht", w and w ~= old and old.Parent == SS.CoinmasterAlteWelten)
check("gleiche Lage", w.TeleportPad.CFrame.x == 510)
check("Himmelsbild übernommen", w.Himmelsbild.Seite.Value == 99)
check("Klang übernommen", w.Wind.SoundId == "rbxassetid://3")
check("neue Welt eingefügt", workspace:FindFirstChild("Welt_Jadetempel"))
check("Ordner weg, Modelle gesetzt", not workspace:FindFirstChild("CoinmasterNeueWelten") and placed == 2)
check("keine Warnung", #warnings == 0)
run(tidy, "einraeumen")
check("zweiter Lauf ändert nichts", #warnings == 0 and placed == 2 and workspace:FindFirstChild("Welt_Quarzfeld") == w)

-- ── 3. PetBuilder: eigenes Model vor haustiere.glb vor Blender-Pets vor Ersatzkugel ──
Enum = { PartType = { Ball = 1 }, Material = { Neon = 1 } }
Color3 = { new = function() return {} end }
local vec = {}
vec.__mul = function(a, k) return Vector3.new(a.X * k, a.Y * k, a.Z * k) end
Vector3 = { new = function(x, y, z) return setmetatable({ X = x, Y = y, Z = z }, vec) end }
CFrame = { new = function(x) return CF(x or 0) end }
function API:SetAttribute() end
require = function() return { ById = { ["normal-hund"] = { Name = "Hund", Egg = "normal" } } } end
script = make("ModuleScript", "PetBuilder", RS.CoinmasterAdventure)
RS.CoinmasterHaustiere:Destroy()
local PB = run(readfile("out/PetBuilder.lua"), "PetBuilder")
check("ohne Modell: Ersatzkugel", not PB.Has("normal-hund") and PB.Build("normal-hund"):FindFirstChild("Ersatz"))
make("Model", "Hund", make("Folder", "NormalEgg", make("Folder", "Pets", RS)))
check("Blender-Pet", PB.Has("normal-hund") and PB.Build("normal-hund").Name == "Hund")
make("MeshPart", "normal-hund", make("Model", "CoinmasterHaustiere", RS), { Size = Vector3.new(1, 5.6, 2) })
local pet = PB.Build("normal-hund")
check("haustiere.glb geht vor, höchstens 2,8 Studs hoch", pet:FindFirstChild("Tier") and math.abs(pet.Tier.Size.Y - 2.8) < 1e-6)
make("Model", "normal-hund", make("Folder", "Haustiere", RS.CoinmasterAdventure), { Eigen = true })
check("eigenes Model geht vor", PB.Build("normal-hund").Eigen)
print_(("Studio-Skripte: %d ok, %d nicht ok"):format(ok, bad))
if bad > 0 then for _, x in ipairs(warnings) do print_(x) end error("Fehler") end
