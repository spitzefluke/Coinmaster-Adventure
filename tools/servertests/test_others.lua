-- Tests: PlayerRemote, QuestRemote, GardenRemote, AuraRemote, InventoryEvent mit böswilligen Eingaben
load(readfile("mock.lua"), "=mock")()
local PlayerData = require(game:GetService("ServerScriptService").CoinmasterServer.PlayerData)

-- Quest vor dem Laden: darf nichts tun (Spieler ist da, Spielstand noch nicht)
RunScript("CoinmasterSpawn")
local early = NewPlayer("Frueh")
local okE, tE = Root.QuestRemote.OnServerInvoke(early, "state")
check(okE == false and tE == "Spielstand lädt noch", "Quests warten auf den Spielstand")
check(early:GetAttribute("Quests") == nil, "Vor dem Laden keine Tagesquests angelegt")

PlayerData.Start()
RunScript("CoinmasterPlayer")
RunScript("CoinmasterGarden")
RunScript("CoinmasterAuras")
local p = NewPlayer("Tester")
check(PlayerData.IsReady(p), "geladen")
local function call(remote, ...) CLOCK = CLOCK + 1 return pcall(remote.OnServerInvoke, p, ...) end
local nan, inf = 0 / 0, math.huge
local hostile = { nan, inf, -inf, "nan", "inf", {}, true, string.rep("A", 100000), -1, 0, 1e308 }

-- PlayerRemote
for _, action in ipairs({ "board", "learn", "daily", "spin", "group", "code", "setting", "resetSettings", "resetSkills", "nix" }) do
	for _, a in ipairs(hostile) do
		for _, b in ipairs({ nan, inf, "x", {} }) do
			local ok, err = call(Root.PlayerRemote, action, a, b)
			check(ok, "PlayerRemote " .. action .. " stürzt nicht ab: " .. tostring(err))
		end
	end
end
local okS = call(Root.PlayerRemote, "setting", "sfx", nan)
check(p:GetAttribute("Set_sfx") == nil or finite(p:GetAttribute("Set_sfx")), "Einstellung nie NaN")
local _, r1 = call(Root.PlayerRemote, "setting", "sfx", 47)
check(p:GetAttribute("Set_sfx") == 45, "Einstellung auf 5er gerundet: " .. tostring(p:GetAttribute("Set_sfx")))
call(Root.PlayerRemote, "setting", "sfx", 1e9)
check(p:GetAttribute("Set_sfx") == 100, "Einstellung höchstens 100")
-- Tagesgeschenk nur einmal
local m0 = Moneten(p)
local _, okD = call(Root.PlayerRemote, "daily")
local _, okD2 = call(Root.PlayerRemote, "daily")
check(okD2 == false, "Tagesgeschenk nicht zweimal")
local _, okW = call(Root.PlayerRemote, "spin")
local _, okW2 = call(Root.PlayerRemote, "spin")
check(okW2 == false, "Glücksrad nicht zweimal am Tag")

-- QuestRemote
for _, kind in ipairs({ "daily", "story", nan, {}, "x" }) do
	for _, nr in ipairs({ nan, inf, -1, 1, 2, 3, 4, "1", {} }) do
		local ok, err = call(Root.QuestRemote, "claim", kind, nr)
		check(ok, "Quest claim stürzt nicht ab: " .. tostring(err))
	end
end
local mq = Moneten(p)
local _, claimed = call(Root.QuestRemote, "claim", "daily", 1)
check(claimed == false, "Frische Tagesquest nicht sofort einlösbar")

-- GardenRemote
for _, action in ipairs({ "openRoll", "buyGarden", "buyBed", "plant", "use", "harvest", "dig", "seed", "upgrade", "fence", "sell", "setWishPool", "nix" }) do
	for _, a in ipairs({ nan, inf, "1", "nan", {}, string.rep("x", 70) }) do
		for _, b in ipairs({ nan, "1", "nan", {} }) do
			local ok, err = call(Root.GardenRemote, action, a, b)
			check(ok, "Garten " .. action .. " stürzt nicht ab: " .. tostring(err))
		end
	end
end

-- AuraRemote
for _, action in ipairs({ "buy", "equip", "unequip", nan, {} }) do
	for _, a in ipairs({ nan, "krone", string.rep("x", 100), {} }) do
		local ok, err = call(Root.AuraRemote, action, a)
		check(ok, "Aura stürzt nicht ab: " .. tostring(err))
	end
end
local _, buyOk = call(Root.AuraRemote, "buy", "krone")
check(buyOk ~= true or Moneten(p) >= 0, "Aura nur mit genug Moneten")

-- InventoryEvent: Flut wird gebremst
local ev = Root.InventoryEvent
ev.Sent = 0
for i = 1, 50 do ev.OnServerEvent:Fire(p, "full") end
check(ev.Sent == 1, "Nur 1 von 50 Inventar-Anfragen beantwortet (" .. tostring(ev.Sent) .. ")")
CLOCK = CLOCK + 3
ev.OnServerEvent:Fire(p, "full")
check(ev.Sent == 2, "Nach 2 s wieder erlaubt")

check(finite(Moneten(p)) and Moneten(p) >= 0, "Moneten endlich und nicht negativ: " .. tostring(Moneten(p)))
for k, v in pairs(p:GetAttributes()) do
	if type(v) == "number" then check(finite(v), "Attribut " .. k .. " endlich") end
end
summary("Andere Server")
