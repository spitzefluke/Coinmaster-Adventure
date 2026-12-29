// Haustiere und Schlüpfen für Roblox Studio: PetData (Tiere je Ei, Chancen, Ziehen), PetBuilder
// (Tier aus haustiere.glb oder dem Ordner „Haustiere“ klonen) und HatchFx (Schlüpf-Animation mit Tweens und Partikeln).
// Reiner Text wie luau.js, damit es auch in Node prüfbar ist.

import { PET_MAX_LEVEL, FRUIT_XP, petXpFor } from '../../haustiere/js/pets.js';

const str = (s) => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n') + '"';
const num = (n) => String(Math.round(n * 1000) / 1000);

const HEADER = (title) => `-- Coinmaster Adventure · ${title}
-- Automatisch erzeugt von der Coinmaster-Webseite. Änderungen besser dort machen
-- und neu übertragen, sonst gehen sie beim nächsten Import verloren.
`;

export function petDataSource({ PETS }) {
  const pets = PETS.map((p) => `{ Id = ${str(p.id)}, Name = ${str(p.name)}, Egg = ${str(p.egg)}, Chance = ${num(p.chance)}, Rarity = ${str(p.rarityName)}, Epic = ${p.epic ? 'true' : 'false'}, Glow = Color3.fromHex(${str(p.glow)}), Text = ${str(p.text)} }`);
  return `${HEADER('Haustiere')}
-- ${PETS.length} Haustiere, neun pro Ei (eins pro Seltenheit). Chance = Drop-Chance in Prozent, in jedem Ei gleich.
-- Rarity = Seltenheit (Common … Secret), Epic = ab Legendary. Tiere ohne eigenes Modell zeigt PetBuilder als
-- leuchtende Kugel in der Farbe der Seltenheit.

local PetData = {}

PetData.Pets = {
	${pets.join(',\n\t')},
}

PetData.ById = {}
PetData.ByEgg = {}
for _, pet in ipairs(PetData.Pets) do
	PetData.ById[pet.Id] = pet
	PetData.ByEgg[pet.Egg] = PetData.ByEgg[pet.Egg] or {}
	table.insert(PetData.ByEgg[pet.Egg], pet)
end

-- Füttern: Früchte aus dem Münzbaumgarten geben Pet-EP (FruitXp nach Seltenheit des Baums).
-- Am Spieler steht die Liste im Attribut Pets (JSON): { { U = Nummer, Id = petId, L = Level, X = EP } }
PetData.MaxLevel = ${PET_MAX_LEVEL}
PetData.FruitXp = { ${Object.entries(FRUIT_XP).map(([k, v]) => `${k} = ${v}`).join(', ')} }
-- EP von Level n auf n + 1 (gleiche Formel wie petXpFor in haustiere/js/pets.js: ${petXpFor(1)}, ${petXpFor(2)}, ${petXpFor(3)} …)
function PetData.XpFor(n)
	return math.floor(10 * n ^ 1.5 + 0.5)
end
-- EP gutschreiben (pet = { L, X }), gibt die Zahl neuer Level zurück
function PetData.AddXp(pet, xp)
	local ups = 0
	pet.X = (pet.X or 0) + xp
	while pet.L < PetData.MaxLevel and pet.X >= PetData.XpFor(pet.L) do
		pet.X = pet.X - PetData.XpFor(pet.L)
		pet.L = pet.L + 1
		ups = ups + 1
	end
	if pet.L >= PetData.MaxLevel then pet.X = 0 end
	return ups
end

-- Ein Tier aus einem Ei ziehen (rng optional, z. B. Random.new())
function PetData.Roll(eggId, rng)
	local list = PetData.ByEgg[eggId]
	if not list then
		return nil
	end
	local r = (rng and rng:NextNumber() or math.random()) * 100
	for _, pet in ipairs(list) do
		r = r - pet.Chance
		if r <= 0 then
			return pet
		end
	end
	return list[#list]
end

return PetData
`;
}

export const PET_BUILDER = `${HEADER('Haustiere bauen')}
-- PetBuilder.Build(petId) nimmt das erste, was es gibt:
--   1. ein fertiges Model mit der Id im Ordner ReplicatedStorage > CoinmasterAdventure > Haustiere
--   2. das MeshPart mit der Id aus ReplicatedStorage > CoinmasterHaustiere (haustiere.glb, mit „Import 3D“ eingefügt)
--   3. ReplicatedStorage > Pets > <Ei>Egg > <Name> (Blender-Modelle aus PetImport, Name wie im Katalog)
--   4. als Ersatz eine leuchtende Kugel in der Farbe der Seltenheit
-- PetBuilder.Has(petId) sagt, ob es ein echtes Modell gibt (1 bis 3).
-- Das Gesicht schaut nach −Z. Jedes Modell hat eine unsichtbare PrimaryPart „Root“; ihre Unterseite steht auf dem Boden.

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local PetData = require(script.Parent.PetData)

local PetBuilder = {}

-- Größe der Tiere aus haustiere.glb: höchstens so hoch und so lang (Studs)
local MAX_HEIGHT, MAX_LENGTH = 2.8, 4

local function customModel(petId)
	local folder = script.Parent:FindFirstChild("Haustiere")
	return folder and folder:FindFirstChild(petId)
end

-- MeshPart aus dem Import; je nach Importer liegt es direkt im Model oder in einem Model mit demselben Namen
local function importedMesh(petId)
	local library = ReplicatedStorage:FindFirstChild("CoinmasterHaustiere")
	local found = library and library:FindFirstChild(petId, true)
	if found and not found:IsA("BasePart") then
		found = found:FindFirstChildWhichIsA("BasePart", true)
	end
	return found
end

-- Ordnername eines Eis in ReplicatedStorage > Pets: "normal" -> "NormalEgg"
function PetBuilder.EggFolder(eggId)
	return string.upper(string.sub(eggId, 1, 1)) .. string.sub(eggId, 2) .. "Egg"
end

local function blenderModel(petId)
	local pet = PetData.ById[petId]
	local pets = ReplicatedStorage:FindFirstChild("Pets")
	local egg = pet and pets and pets:FindFirstChild(PetBuilder.EggFolder(pet.Egg))
	return egg and egg:FindFirstChild(pet.Name) or nil
end

-- Vorlage des Tiers (nicht geklont) oder nil
function PetBuilder.Find(petId)
	return customModel(petId) or importedMesh(petId) or blenderModel(petId)
end

function PetBuilder.Has(petId)
	return PetBuilder.Find(petId) ~= nil
end

function PetBuilder.Build(petId)
	local mesh = not customModel(petId) and importedMesh(petId) or nil
	local source = not mesh and PetBuilder.Find(petId) or nil
	if source then
		local model = source:Clone()
		model:SetAttribute("PetId", petId)
		return model
	end
	local pet = PetData.ById[petId]
	local model = Instance.new("Model")
	model.Name = petId
	local root = Instance.new("Part")
	root.Name = "Root"
	root.Anchored = true
	root.CanCollide = false
	root.Transparency = 1
	root.Size = Vector3.new(2, 3, 2)
	root.CFrame = CFrame.new(0, 1.5, 0)
	root.Parent = model
	model.PrimaryPart = root
	model:SetAttribute("PetId", petId)
	if mesh then
		local size = mesh.Size
		size = size * math.min(MAX_HEIGHT / size.Y, MAX_LENGTH / math.max(size.X, size.Z))
		local body = mesh:Clone()
		body.Name = "Tier"
		body.Anchored = true
		body.CanCollide = false
		body.Size = size
		body.CFrame = CFrame.new(0, size.Y / 2, 0)
		body.Parent = model
		root.Size = size
		root.CFrame = body.CFrame
		return model
	end
	local ball = Instance.new("Part")
	ball.Name = "Ersatz"
	ball.Shape = Enum.PartType.Ball
	ball.Anchored = true
	ball.CanCollide = false
	ball.Material = Enum.Material.Neon
	ball.Color = pet and pet.Glow or Color3.new(1, 1, 1)
	ball.Size = Vector3.new(2.4, 2.4, 2.4)
	ball.CFrame = CFrame.new(0, 1.3, 0)
	ball.Parent = model
	return model
end

return PetBuilder
`;

// PetAnimate: Leerlauf-Animation über die Motor6D der Blender-Pets (aus PetImport). Ein Heartbeat für alle Pets.
export const PET_ANIMATE = `${HEADER('Haustiere animieren')}
-- PetAnimate.Play(model) / PetAnimate.Stop(model): Flügel schlagen, Schweif wedelt, Kopf nickt, Arme und Tentakel
-- schwingen. Arbeitet mit den Motor6D, die PetImport anlegt (Name = Teil: Head, WingL, WingR, Tail, ArmL, ArmR,
-- Tentacle1 …). Root bleibt verankert, die Teile hängen an ihren Motoren. Nur außerhalb von ViewportFrames sichtbar.
-- Eigene Animationen gehen auch: Das Modell hat einen AnimationController mit Animator.

local RunService = game:GetService("RunService")

local PetAnimate = {}
local active = {}
local conn = nil

local function pose(name, t, fast)
	local side, pair = string.match(name, "^Wing([LR])(%d?)$")
	if side then
		local k = tonumber(pair) or 1
		local a = math.sin(t * (fast and 9 or 3.2) + k * 0.6) * (fast and 0.42 or 0.16)
		return CFrame.Angles(0, 0, side == "L" and -a or a)
	elseif name == "Tail" then
		return CFrame.Angles(0, math.sin(t * 4.5) * 0.3, 0)
	elseif name == "Head" then
		return CFrame.Angles(math.sin(t * 2.1) * 0.06, math.sin(t * 0.9) * 0.08, 0)
	elseif name == "ArmL" or name == "ArmR" then
		return CFrame.Angles(math.sin(t * 1.6 + (name == "ArmL" and 2 or 0)) * 0.12, 0, 0)
	end
	local i = tonumber(string.match(name, "^Tentacle(%d+)$"))
	if i then
		return CFrame.Angles(math.sin(t * 1.7 + i) * 0.22, 0, math.cos(t * 1.3 + i) * 0.16)
	end
	return nil
end

local function step()
	local t = os.clock()
	for model, st in pairs(active) do
		if not model.Parent then
			active[model] = nil
		else
			for _, m in ipairs(st.motors) do
				local cf = pose(m.Name, t + st.phase, st.fast)
				if cf then
					m.Transform = cf
				end
			end
		end
	end
	if next(active) == nil and conn then
		conn:Disconnect()
		conn = nil
	end
end

function PetAnimate.Play(model)
	local motors = {}
	for _, d in ipairs(model:GetDescendants()) do
		if d:IsA("Motor6D") then
			table.insert(motors, d)
		end
	end
	if #motors == 0 then
		return
	end
	active[model] = { motors = motors, phase = math.random() * 10, fast = model:GetAttribute("Float") == true }
	if not conn then
		conn = RunService.Heartbeat:Connect(step)
	end
end

function PetAnimate.Stop(model)
	local st = active[model]
	active[model] = nil
	if st then
		for _, m in ipairs(st.motors) do
			m.Transform = CFrame.new()
		end
	end
end

return PetAnimate
`;

// PetFollow: Pets folgen einem Spieler (Client). Noch nicht angeschlossen, weil es kein Ausrüsten von Pets gibt.
export const PET_FOLLOW = `${HEADER('Haustiere folgen')}
-- PetFollow.Add(player, model) / PetFollow.Remove(model) / PetFollow.Clear(player)
-- Lässt Pet-Modelle (aus PetBuilder.Build) dem Spieler folgen: im Bogen hinter ihm, weich gedämpft (ruckelt nicht bei
-- schwankender Bildrate), per Raycast immer auf dem Boden (schwebende Pets eine Handbreit darüber), Blick in Laufrichtung.
-- Für den Client gedacht (z. B. aus einem LocalScript); ein RenderStepped für alle Pets.
-- Hinweis: Im Spiel gibt es noch kein Ausrüsten von Pets. Wer es baut, ruft hier Add und Remove auf.

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")

local PetFollow = {}
local list = {}
local conn = nil
local folder = nil
local params = RaycastParams.new()
params.FilterType = Enum.RaycastFilterType.Exclude

local function getFolder()
	if not folder or not folder.Parent then
		folder = workspace:FindFirstChild("PetFollowers") or Instance.new("Folder")
		folder.Name = "PetFollowers"
		folder.Parent = workspace
	end
	return folder
end

local function slots(player)
	local own = {}
	for _, e in ipairs(list) do
		if e.player == player then
			table.insert(own, e)
		end
	end
	return own
end

local function step(dt)
	local t = os.clock()
	local byPlayer = {}
	for i = #list, 1, -1 do
		local e = list[i]
		if not e.model.Parent or not e.player.Parent then
			table.remove(list, i)
		end
	end
	for _, e in ipairs(list) do
		byPlayer[e.player] = byPlayer[e.player] or slots(e.player)
	end
	for player, own in pairs(byPlayer) do
		local char = player.Character
		local hrp = char and char:FindFirstChild("HumanoidRootPart")
		if hrp then
			params.FilterDescendantsInstances = { char, getFolder() }
			local n = #own
			for k, e in ipairs(own) do
				-- Bogen hinter dem Spieler: 5 Studs Abstand, nebeneinander je nach Anzahl
				local a = (n == 1) and 0 or ((k - 1) / (n - 1) - 0.5) * math.rad(math.min(150, 40 * n))
				local back = 5 + (k % 2) * 1.2
				local goal = (hrp.CFrame * CFrame.new(math.sin(a) * back, 0, math.cos(a) * back)).Position
				local hit = workspace:Raycast(goal + Vector3.new(0, 8, 0), Vector3.new(0, -40, 0), params)
				local ground = hit and hit.Position.Y or (hrp.Position.Y - 3)
				local h = e.height / 2 + (e.float and 1 + math.sin(t * 1.6 + k) * 0.35 or 0)
				local target = Vector3.new(goal.X, ground + h, goal.Z)
				-- gedämpftes Nachziehen, unabhängig von der Bildrate
				local alpha = 1 - math.exp(-dt * 9)
				e.pos = e.pos and e.pos:Lerp(target, alpha) or target
				local vel = (e.pos - (e.last or e.pos)) / math.max(dt, 1e-3)
				e.last = e.pos
				local flat = Vector3.new(vel.X, 0, vel.Z)
				local look = flat.Magnitude > 0.5 and flat.Unit or Vector3.new(hrp.CFrame.LookVector.X, 0, hrp.CFrame.LookVector.Z).Unit
				e.look = e.look and e.look:Lerp(look, 1 - math.exp(-dt * 8)) or look
				-- kleiner Hüpfer beim Laufen (nicht bei schwebenden Pets)
				local hop = (not e.float and flat.Magnitude > 1) and math.abs(math.sin(t * 10 + k)) * 0.35 or 0
				local p = e.pos + Vector3.new(0, hop, 0)
				e.model:PivotTo(CFrame.lookAt(p, p + e.look))
			end
		end
	end
	if #list == 0 and conn then
		conn:Disconnect()
		conn = nil
	end
end

function PetFollow.Add(player, model)
	local root = model.PrimaryPart or model:FindFirstChild("Root")
	if root then
		root.Anchored = true
	end
	model.Parent = getFolder()
	table.insert(list, { player = player or Players.LocalPlayer, model = model, height = root and root.Size.Y or 3, float = model:GetAttribute("Float") == true })
	if not conn then
		conn = RunService.RenderStepped:Connect(step)
	end
	return model
end

function PetFollow.Remove(model)
	for i = #list, 1, -1 do
		if list[i].model == model then
			table.remove(list, i)
		end
	end
	model:Destroy()
end

function PetFollow.Clear(player)
	for i = #list, 1, -1 do
		if list[i].player == player then
			list[i].model:Destroy()
			table.remove(list, i)
		end
	end
end

return PetFollow
`;

// HatchFx (Schlüpfen v2 in fünf Akten) liegt bei den Eiern in eggLuau.js
export { HATCH_FX } from './eggLuau.js';
