-- Tasten und Gamepad. Die Spiellogik kennt nur Namen: „E“, „Leer“, „Ja“, „Weg“, „W“, „1“ …
local UserInputService = game:GetService("UserInputService")
local GuiService = game:GetService("GuiService")
local T = require(script.Parent.Takt)

local E = {}
local hoerer = {}
local TASTE = {
	Space = "Leer", LeftShift = "Umschalt", RightShift = "Umschalt", Return = "Ja", KeypadEnter = "Ja",
	Escape = "Weg", Backspace = "Weg", X = "Weg", -- Escape gehört in Roblox dem Menü, darum gehen auch X und Rücktaste
	One = "1", Two = "2", Three = "3", Four = "4", Five = "5", Six = "6", Seven = "7", Eight = "8", Nine = "9", Zero = "0",
	KeypadOne = "1", KeypadTwo = "2", KeypadThree = "3", KeypadFour = "4", KeypadFive = "5",
	-- Gamepad
	ButtonX = "E", ButtonB = "Weg", ButtonA = "Leer", ButtonY = "J", ButtonL1 = "F", ButtonR1 = "K", ButtonL2 = "Umschalt",
	DPadUp = "W", DPadDown = "S", DPadLeft = "A", DPadRight = "D",
}
local function melde(name, an)
	for _, h in ipairs(table.clone(hoerer)) do
		if h.an then
			local ok, fehler = xpcall(h.fn, debug.traceback, name, an)
			if not ok then warn("[Jadefest] Taste: " .. tostring(fehler)) end
		end
	end
end
local function nimm(e, an)
	local art = e.UserInputType
	if art ~= Enum.UserInputType.Keyboard and not string.find(art.Name, "Gamepad", 1, true) then return end
	if UserInputService:GetFocusedTextBox() then return end
	local k = e.KeyCode.Name
	-- Mit dem Gamepad drückt A den ausgewählten Knopf, dann ist es keine Taste
	if k == "ButtonA" and GuiService.SelectedObject then return end
	melde(TASTE[k] or k, an)
end
function E.start()
	T.rest(UserInputService.InputBegan:Connect(function(e) nimm(e, true) end))
	T.rest(UserInputService.InputEnded:Connect(function(e) nimm(e, false) end))
end
function E.auf(fn)
	local h = { fn = fn, an = true }
	table.insert(hoerer, h)
	return h
end
function E.weg(h)
	if not h then return end
	h.an = false
	local i = table.find(hoerer, h)
	if i then table.remove(hoerer, i) end
end
-- Mit dem Gamepad: ersten Knopf auswählen, sobald ein Fenster offen ist
function E.gamepad()
	return UserInputService.GamepadEnabled and string.find(UserInputService:GetLastInputType().Name, "Gamepad", 1, true) ~= nil
end
function E.waehle(gui)
	if not E.gamepad() then return end
	local s = GuiService.SelectedObject
	if s and s:IsDescendantOf(gui) then return end
	GuiService:Select(gui)
end
function E.ende()
	table.clear(hoerer)
	GuiService.SelectedObject = nil
end

return E
