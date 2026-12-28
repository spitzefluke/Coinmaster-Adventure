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
--   3. als Ersatz eine leuchtende Kugel in der Farbe der Seltenheit
-- PetBuilder.Has(petId) sagt, ob es ein echtes Modell gibt (1 oder 2).
-- Das Gesicht schaut nach −Z. Jedes Modell hat eine unsichtbare PrimaryPart „Root“; ihre Unterseite steht auf dem Boden.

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
	local library = game:GetService("ReplicatedStorage"):FindFirstChild("CoinmasterHaustiere")
	local found = library and library:FindFirstChild(petId, true)
	if found and not found:IsA("BasePart") then
		found = found:FindFirstChildWhichIsA("BasePart", true)
	end
	return found
end

function PetBuilder.Has(petId)
	return customModel(petId) ~= nil or importedMesh(petId) ~= nil
end

function PetBuilder.Build(petId)
	local source = customModel(petId)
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
	local mesh = importedMesh(petId)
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

// HatchFx (Schlüpfen v2 in fünf Akten) liegt bei den Eiern in eggLuau.js
export { HATCH_FX } from './eggLuau.js';
