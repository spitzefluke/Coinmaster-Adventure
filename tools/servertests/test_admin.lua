load(readfile("mock.lua"), "=mock")()
local PlayerData = require(game:GetService("ServerScriptService").CoinmasterServer.PlayerData)
PlayerData.Start()
RunScript("CoinmasterAdmin")
local p = NewPlayer("KeinAdmin")
local victim = NewPlayer("Opfer")
local RS = game:GetService("ReplicatedStorage")
for _, name in ipairs({ "weather", "weatherReset", "clock", "teleport", "unlockWorlds", "kick", "ban", "unban", "reset", "announce", "event", "eventStop", "adminEgg", "visit" }) do
	CLOCK = CLOCK + 1
	local ok, res, text = pcall(Root.AdminRemote.OnServerInvoke, p, "do", name, '{"UserId":' .. victim.UserId .. ',"Minutes":30,"Weather":"sturm","Boost":"glueck","Ban":"immer"}')
	check(ok and res == false and text == "Nur für Admins", "Kein Admin: " .. name .. " abgelehnt (" .. tostring(text) .. ")")
end
CLOCK = CLOCK + 1
local okQ, q = pcall(Root.AdminRemote.OnServerInvoke, p, "query", "players")
check(okQ and q == false, "Kein Admin: keine Spielerliste")
check(not victim.Kicked, "Opfer nicht gekickt")
check(p:GetAttribute("Admin") ~= true, "Kein Admin-Attribut")
check(RS:GetAttribute("AdminWeather") == nil and RS:GetAttribute("ServerBoost_glueck") == nil, "Nichts für alle verändert")
check((victim:GetAttribute("Egg_admin") or 0) == 0, "Kein Admin Egg verteilt")
summary("Admin-Server")
