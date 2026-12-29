-- Tests: Münzsuche und Verkauf im Shop-Server, auch mit böswilligen Eingaben
load(readfile("mock.lua"), "=mock")()

local PlayerData = require(game:GetService("ServerScriptService").CoinmasterServer.PlayerData)
PlayerData.Start()
RunScript("CoinmasterShop")
local remote = Root.ShopRemote
local invoke = function(p, ...)
	CLOCK = CLOCK + 1 -- über alle Wartezeiten hinweg
	return remote.OnServerInvoke(p, ...)
end

local p = NewPlayer("Tester")
check(PlayerData.IsReady(p), "Spielstand geladen")
check(p:GetAttribute("World") == "spawn", "Start im Spawn")

-- Im Spawn gibt es keine Münzen
local ok, text = invoke(p, "find")
check(ok == false and text:find("Spawn"), "Im Spawn kein Fund")

-- In die Welt Normal (gehört jedem neuen Spieler)
local ok2 = invoke(p, "teleport", "normal")
check(ok2 == true, "Teleport nach Normal")
local before = PlayerData.CoinCount(p)
local okF, textF, info = invoke(p, "find")
check(okF == true and type(info) == "table", "Fund klappt: " .. tostring(textF))
check(info and info.Kind == "coin" and finite(info.Value) and info.Value > 0, "Fund hat Münze und Wert")
check(PlayerData.CoinCount(p) == before + info.Count, "Münze liegt im Inventar")
check((p:GetAttribute("XP") or 0) > 0 or (p:GetAttribute("Level") or 1) > 1, "EP gutgeschrieben")
check(p:GetAttribute("CoinsFound") == info.Count, "CoinsFound gezählt")

-- Wartezeit: zweimal sofort hintereinander geht nicht
local okA = remote.OnServerInvoke(p, "find")
check(okA == false, "Zweiter Fund ohne Wartezeit abgelehnt")
CLOCK = CLOCK + 0.3
local okB, tB = remote.OnServerInvoke(p, "find")
check(okB == false, "Fund nach 0,3 s noch abgelehnt (" .. tostring(tB) .. ")")

-- Viele Funde: alles endlich, Stufen verteilen sich, Level steigt
local tiers, total = {}, 0
for i = 1, 25 do
	local o, _, inf = invoke(p, "find")
	if o then
		total = total + inf.Count
		local c = require(Root.CoinData).Coins[inf.CoinId]
		tiers[c.Tier] = (tiers[c.Tier] or 0) + 1
		check(finite(inf.Value) and finite(inf.Xp), "Werte endlich")
	end
end
check(total > 0, "Mehrere Funde")
check((p:GetAttribute("Level") or 1) > 1, "Level gestiegen: " .. tostring(p:GetAttribute("Level")))

-- Inventar voll
p:SetAttribute("Slots", PlayerData.CoinCount(p))
local okFull, tFull = invoke(p, "find")
check(okFull == false and tFull:find("voll"), "Volles Inventar: kein Fund")
p:SetAttribute("Slots", 30)

-- Fremde Welt per Attribut (würde nur ein Cheater auf dem Server schaffen): zählt wie Spawn
p:SetAttribute("World", "mond")
local okM, tM = invoke(p, "find")
check(okM == false and tM:find("Spawn"), "Nicht gekaufte Welt zählt nicht")
p:SetAttribute("World", "normal")

-- ── Böswillige Eingaben ──
local nan, inf = 0 / 0, math.huge
for _, args in ipairs({
	{ "sell", "1|", nan }, { "sell", "1|", inf }, { "sell", "1|", -inf }, { "sell", "1|", "nan" }, { "sell", "1|", "inf" }, { "sell", "1|", {} },
	{ "sellGem", "x", nan }, { "buyEgg", "normal", nan }, { "buyEgg", "normal", inf }, { "feedPet", "1", "x|nan" },
	{ "buyGemBag", nan }, { "buyGemBag", "nan" }, { nan }, { {} }, { "find", nan, nan }, { "teleport", "mond" }, { "buyWorld", "nan" },
	{ "portal", "p9" }, { "hatch", "normal" }, { "rebirth" }, { "supernova" }, { string.rep("x", 5000) },
}) do
	local okX, err = pcall(invoke, p, table.unpack(args))
	check(okX, "Kein Absturz bei " .. tostring(args[1]) .. ": " .. tostring(err))
end
check(finite(Moneten(p)), "Moneten bleiben endlich")
for k, v in pairs(p:GetAttributes()) do
	if type(v) == "number" then check(finite(v), "Attribut " .. k .. " endlich") end
end
for _, st in pairs(PlayerData.Coins(p)) do check(finite(st.n) and finite(st.v) and st.n >= 1, "Stapel endlich") end

-- Edelsteine: NaN/unendlich beim Verkauf darf nichts kaputt machen
p:SetAttribute("Gem_rubin", 3)
p:SetAttribute("GemValue_rubin", 30)
local GemData = require(Root.GemData)
local gemId = GemData.Gems[1].Id
p:SetAttribute("Gem_" .. gemId, 3)
p:SetAttribute("GemValue_" .. gemId, 30)
for _, bad in ipairs({ 0 / 0, math.huge, -5, "nan", "inf", "-inf", "1e999" }) do
	local okG, err = pcall(invoke, p, "sellGem", gemId, bad)
	check(okG, "sellGem stürzt nicht ab (" .. tostring(bad) .. "): " .. tostring(err))
end
check(finite(p:GetAttribute("Diamantstaub") or 0), "Diamantstaub endlich nach sellGem")

-- Edelsteine finden im Juwelnebel
local WorldData = require(Root.WorldData)
local gemWorld
for _, w in ipairs(WorldData.Worlds) do if WorldData.FindsGems(w.Id) and w.Planet ~= "hub" then gemWorld = w.Id break end end
if gemWorld then
	p:SetAttribute("Worlds", p:GetAttribute("Worlds") .. "," .. gemWorld)
	p:SetAttribute("World", gemWorld)
	local gemsBefore = 0
	for _, g in ipairs(GemData.Gems) do gemsBefore = gemsBefore + (p:GetAttribute("Gem_" .. g.Id) or 0) end
	local okE, tE, infoE = invoke(p, "find")
	check(okE == true and infoE and infoE.Kind == "gem", "Edelstein im Juwelnebel: " .. tostring(tE))
	if infoE then
		check(finite(infoE.Value) and infoE.Value > 0, "Edelstein-Wert endlich")
		check((p:GetAttribute("Gem_" .. infoE.GemId) or 0) >= infoE.Count, "Edelstein liegt in der Tasche")
	end
else
	print("  (keine Edelstein-Welt gefunden)")
end

summary("Shop-Server")
