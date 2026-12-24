-- Falls der Befehl in der Command Bar vergessen wurde: Das Paket baut sich beim Start des Spiels selbst ein.
-- Dauerhaft (und schneller) ist   require(workspace.Jadefest.Installieren)()   in der Command Bar.
local ordner = script.Parent
if not ordner:FindFirstChild("Welt") then return end
if not require(ordner:WaitForChild("Installieren"))(true) then return end
print("[Jadefest] Für dieses Spiel eingebaut. Führ einmal  require(workspace.Jadefest.Installieren)()  in der Command Bar aus, dann ist es fest drin.")
