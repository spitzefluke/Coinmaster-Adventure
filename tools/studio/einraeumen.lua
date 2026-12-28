-- Coinmaster Adventure · Importierte Modelle und Welten einräumen
-- Nach „Import 3D“ (bibliothek.glb, haustiere.glb) und „Insert from File“ (NeueWelten.rbxmx) in die Befehlsleiste
-- kopieren und Enter drücken. Darf mehrmals laufen; was fehlt, steht am Ende in der Ausgabe.
--   bibliothek.glb   -> ServerStorage > CoinmasterModelle
--   haustiere.glb    -> ReplicatedStorage > CoinmasterHaustiere
--   NeueWelten.rbxmx -> jede Welt an den Platz der alten; die alte liegt danach in ServerStorage > CoinmasterAlteWelten

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")
local ServerScriptService = game:GetService("ServerScriptService")
local ChangeHistoryService = game:GetService("ChangeHistoryService")

local NEW_WORLDS = "CoinmasterNeueWelten"
local open = {}

-- frisch importiertes Model im Workspace: erkannt an einem Teil, das nur darin vorkommt (egal, wie es heißt)
local function imported(partName)
	for _, child in ipairs(workspace:GetChildren()) do
		if (child:IsA("Model") or child:IsA("Folder")) and child.Name ~= NEW_WORLDS and string.sub(child.Name, 1, 5) ~= "Welt_"
			and child:FindFirstChild(partName, true) then
			return child
		end
	end
	return nil
end

local function store(partName, parent, name, file)
	local model = imported(partName)
	if model then
		local old = parent:FindFirstChild(name)
		if old then
			old:Destroy()
		end
		model.Name = name
		model.Parent = parent
		print(("[Coinmaster] %s liegt jetzt in %s > %s"):format(file, parent.Name, name))
	end
	local now = parent:FindFirstChild(name)
	if not now or not now:FindFirstChild(partName, true) then
		table.insert(open, file .. " fehlt noch: mit „Import 3D“ einfügen, dann dieses Skript noch einmal ausführen")
		return nil
	end
	return now
end

local models = store("kristall_magisch", ServerStorage, "CoinmasterModelle", "bibliothek.glb")
local pets = store("normal-hund", ReplicatedStorage, "CoinmasterHaustiere", "haustiere.glb")

-- Haustiere zählen
local root = ReplicatedStorage:FindFirstChild("CoinmasterAdventure")
if pets and root and root:FindFirstChild("PetData") then
	local missing = {}
	local list = require(root.PetData).Pets
	for _, pet in ipairs(list) do
		if not pets:FindFirstChild(pet.Id, true) then
			table.insert(missing, pet.Id)
		end
	end
	print(("[Coinmaster] %d von %d Haustieren haben ein Modell"):format(#list - #missing, #list))
	if #missing > 0 then
		table.insert(open, "Haustiere ohne Modell: " .. table.concat(missing, ", "))
	end
end

-- Welten tauschen
local function pad(world)
	local part = world:FindFirstChild("TeleportPad", true)
	return part and part.CFrame or world:GetPivot()
end

-- eingetragene Himmelsbilder und Klänge der alten Welt übernehmen
local function takeOver(old, new)
	local from, to = old:FindFirstChild("Himmelsbild", true), new:FindFirstChild("Himmelsbild", true)
	if from and to then
		for _, value in ipairs(from:GetChildren()) do
			local target = to:FindFirstChild(value.Name)
			if value:IsA("NumberValue") and value.Value ~= 0 and target then
				target.Value = value.Value
			end
		end
	end
	for _, sound in ipairs(old:GetDescendants()) do
		if sound:IsA("Sound") and sound.SoundId ~= "" then
			local target = new:FindFirstChild(sound.Name, true)
			if target and target:IsA("Sound") and target.SoundId == "" then
				target.SoundId = sound.SoundId
			end
		end
	end
end

local incoming = workspace:FindFirstChild(NEW_WORLDS, true)
local swapped = {}
if incoming then
	local attic = ServerStorage:FindFirstChild("CoinmasterAlteWelten")
	if not attic then
		attic = Instance.new("Folder")
		attic.Name = "CoinmasterAlteWelten"
		attic.Parent = ServerStorage
	end
	for _, world in ipairs(incoming:GetChildren()) do
		local old = nil
		for _, d in ipairs(workspace:GetDescendants()) do
			if d.Name == world.Name and d ~= world and d:IsA("Model") then
				old = d
				break
			end
		end
		local parent = workspace
		if old then
			world:PivotTo(pad(old) * pad(world):Inverse() * world:GetPivot())
			takeOver(old, world)
			parent = old.Parent
			old.Parent = attic
		end
		world.Parent = parent
		table.insert(swapped, world)
		print(("[Coinmaster] %s %s"):format(world.Name, old and "ersetzt, die alte liegt in ServerStorage > CoinmasterAlteWelten" or "neu eingefügt"))
	end
	incoming:Destroy()
elseif not workspace:FindFirstChild("Welt_Quarzfeld", true) then
	table.insert(open, "NeueWelten.rbxmx fehlt noch: Rechtsklick auf Workspace > Insert from File")
end

-- Modelle in die neuen Welten setzen, damit sie schon in Studio zu sehen sind
local placer = ServerScriptService:FindFirstChild("CoinmasterModelle")
if models and placer and placer:FindFirstChild("Einsetzen") then
	local place = require(placer.Einsetzen)
	for _, world in ipairs(swapped) do
		place(world)
	end
elseif not placer then
	table.insert(open, "ServerScriptService > CoinmasterModelle fehlt: zuerst den Installer ausführen")
end

pcall(function()
	ChangeHistoryService:SetWaypoint("Coinmaster Modelle eingeräumt")
end)
if #open == 0 then
	print("[Coinmaster] Alles eingeräumt. Jetzt Play drücken und testen.")
else
	for _, text in ipairs(open) do
		warn("[Coinmaster] " .. text)
	end
end
