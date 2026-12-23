-- Coinmaster Adventure · Pet-Test im Spiel
-- Als LocalScript nach StarterPlayer > StarterPlayerScripts legen, dann Play drücken.
-- Drei Pets folgen dir und bewegen Flügel, Schweif und Kopf (PetFollow + PetAnimate).
--   Taste P: die nächsten drei Pets (der Reihe nach durch alle 99)
--   Taste O: Pets entfernen
-- Die Ausgabe nennt die Pets; „Ersatzkugel“ heißt: Modell fehlt in ReplicatedStorage > Pets.
-- Nach dem Test wieder löschen: Das Spiel selbst hat noch kein Ausrüsten von Pets.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")

local root = ReplicatedStorage:WaitForChild("CoinmasterAdventure", 20)
if not root then
	warn("Pet-Test: ReplicatedStorage > CoinmasterAdventure fehlt. Installer von der Roblox-Seite übertragen.")
	return
end
local PetData = require(root:WaitForChild("PetData"))
local PetBuilder = require(root:WaitForChild("PetBuilder"))
local followModule, animateModule = root:WaitForChild("PetFollow", 5), root:WaitForChild("PetAnimate", 5)
if not followModule or not animateModule or not PetBuilder.Has then
	warn("Pet-Test: PetFollow/PetAnimate fehlen oder PetBuilder ist alt. Installer von der Roblox-Seite neu übertragen.")
	return
end
local PetFollow, PetAnimate = require(followModule), require(animateModule)

local player = Players.LocalPlayer
local index, current = 0, {}

local function clear()
	for _, m in ipairs(current) do
		PetAnimate.Stop(m)
		PetFollow.Remove(m)
	end
	current = {}
end

local function nextSet()
	clear()
	local names = {}
	for _ = 1, 3 do
		index = index % #PetData.Pets + 1
		local pet = PetData.Pets[index]
		local model = PetBuilder.Build(pet.Id)
		PetFollow.Add(player, model)
		PetAnimate.Play(model)
		table.insert(current, model)
		table.insert(names, string.format("%d/%d %s (%s)%s", index, #PetData.Pets, pet.Name, pet.Rarity, PetBuilder.Has(pet.Id) and "" or " – Ersatzkugel"))
	end
	print("Pet-Test: " .. table.concat(names, " · "))
end

UserInputService.InputBegan:Connect(function(input, processed)
	if processed then
		return
	end
	if input.KeyCode == Enum.KeyCode.P then
		nextSet()
	elseif input.KeyCode == Enum.KeyCode.O then
		clear()
	end
end)

if not player.Character then
	player.CharacterAdded:Wait()
end
task.wait(1)
nextSet()
print("Pet-Test: P = nächste drei Pets, O = Pets entfernen")
