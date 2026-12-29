// Spiel-Oberfläche für Roblox: HUD, Menüleiste, Hinweise und alle Fenster (Shop, Inventar, Welten, Skilltree,
// Einstellungen, Wetter, Belohnungen, Codes, Ranglisten, Admin Panel) als ScreenGui.
// GameUI baut alles aus Frames, Buttons und Layouts; die Webseite führt dasselbe Modul aus und zeigt es 1:1.
// Reiner Text wie luau.js, damit es auch in Node prüfbar ist.
import { GAME_UI_MORE } from './uiMoreLuau.js';
import { GAME_UI_ADMIN } from './adminLuau.js';
import { iconLua, ICON_CELL } from './iconSheet.js';
import { skillIconLua, SKILL_ICON_CELL } from './skillIcons.js';

const ICONS = iconLua();
const SKILL_ICONS = skillIconLua();

const str = (s) => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n') + '"';
const num = (n) => String(Math.round(n * 1000) / 1000);
const HEADER = (title) => `-- Coinmaster Adventure · ${title}
-- Automatisch erzeugt von der Coinmaster-Webseite. Änderungen besser dort machen
-- und neu übertragen, sonst gehen sie beim nächsten Import verloren.
`;



export function shopDataSource({ BOOSTS, ROBUX }) {
  const boosts = BOOSTS.map((b) => `{ Id = ${str(b.id)}, Name = ${str(b.name)}, Minutes = ${num(b.minutes)}, Price = ${num(b.price)}, Text = ${str(b.text)}, Icon = ${str(b.icon || 'sparkle')}, Effect = ${b.effect ? `{ Stat = ${str(b.effect[0])}, From = ${str(b.effect[1])}, To = ${str(b.effect[2])} }` : 'nil'} }`);
  const robux = ROBUX.map((r) => `{ Id = ${str(r.id)}, Name = ${str(r.name)}, Text = ${str(r.text)}, Robux = ${num(r.robux)}, Badge = ${r.badge ? str(r.badge) : 'nil'}, Kind = ${str(r.kind || 'moneten')}, Top = ${r.top ? 'true' : 'false'}, Content = ${str(r.content || r.text)}, Amount = ${num(r.amount || 0)}, Currency = ${str(r.currency || '')}, Model = ${str(r.model || '')}, Ends = ${r.ends ? Math.floor(Date.parse(r.ends) / 1000) : 0}, ProductId = ${num(r.productId || 0)} }`);
  return `${HEADER('Shop')}
-- Boosts kauft man mit Moneten, sie laufen eine Zeit lang. Robux-Angebote brauchen im Spiel Developer Products.

local ShopData = {}

ShopData.Boosts = {
	${boosts.join(',\n\t')},
}

ShopData.Robux = {
	${robux.join(',\n\t')},
}

ShopData.BoostById = {}
for _, b in ipairs(ShopData.Boosts) do
	ShopData.BoostById[b.Id] = b
end

return ShopData
`;
}

// Design-System: alle Farben, Schriften, Größen und Bewegungen der Oberfläche an einer Stelle
export const UI_THEME = `${HEADER('Design-System')}
-- Farben, Schriften, Textgrößen, Ecken, Abstände und Bewegungen der Spiel-Oberfläche.
-- Hier ändern, und alle Fenster ändern sich mit.

local UITheme = {}

UITheme.Colors = {
	-- Flächen
	bg = Color3.fromRGB(24, 21, 31), bg2 = Color3.fromRGB(36, 31, 46), deep = Color3.fromRGB(16, 14, 22),
	line = Color3.fromRGB(60, 52, 74), highlight = Color3.fromRGB(58, 48, 30),
	-- Text
	ink = Color3.fromRGB(245, 239, 228), muted = Color3.fromRGB(170, 162, 182),
	-- Gold (Marke)
	gold = Color3.fromRGB(217, 178, 106), goldHi = Color3.fromRGB(255, 220, 140), goldDark = Color3.fromRGB(176, 128, 52),
	goldInk = Color3.fromRGB(42, 30, 10), cream = Color3.fromRGB(255, 240, 200), creamDark = Color3.fromRGB(150, 130, 110),
	-- Aktionen und Zustände
	green = Color3.fromRGB(64, 200, 112), greenHi = Color3.fromRGB(96, 226, 140), greenDeep = Color3.fromRGB(36, 160, 84),
	greenDark = Color3.fromRGB(20, 90, 44), greenInk = Color3.fromRGB(10, 40, 20), mint = Color3.fromRGB(159, 227, 181),
	red = Color3.fromRGB(232, 74, 90), blue = Color3.fromRGB(0, 162, 255), cyan = Color3.fromRGB(56, 240, 255),
	-- Juwelnebel und Supernova (Edelsteine)
	gem = Color3.fromRGB(200, 74, 216), gemHi = Color3.fromRGB(255, 150, 236), gemDark = Color3.fromRGB(110, 30, 130),
	dust = Color3.fromRGB(138, 240, 255), -- Diamantstaub
	-- Erfahrung
	xp = Color3.fromRGB(160, 120, 255), xpHi = Color3.fromRGB(196, 160, 255), xpDark = Color3.fromRGB(120, 80, 230),
	-- Glanz auf Flächen (UIGradient)
	shade = Color3.fromRGB(150, 150, 150),
}

UITheme.Fonts = {
	Title = Enum.Font.FredokaOne, -- Überschriften, Knöpfe, große Zahlen
	Body = Enum.Font.GothamBold, -- normaler Text
	Text = Enum.Font.Gotham, -- längere Beschreibungen
	Number = Enum.Font.Code, -- Zeiten, Werte, kleine Kennungen
	Emoji = Enum.Font.SourceSans, -- Emoji-Bilder
}

-- Textgrößen: nur diese verwenden
UITheme.Text = { Tiny = 12, Small = 14, Body = 16, Medium = 18, Large = 20, Big = 24, Title = 28, Hero = 34 }

-- Ecken
UITheme.Radius = {
	XS = UDim.new(0, 6), S = UDim.new(0, 12), M = UDim.new(0, 16), L = UDim.new(0, 20), XL = UDim.new(0, 22),
	Round = UDim.new(1, 0),
}

-- Abstände
UITheme.Space = { XS = 4, S = 8, M = 12, L = 16, XL = 24 }

-- Bewegung: drei Dauern, zwei Kurven
--   Fast    Maus drüber, kleine Rückmeldungen
--   Normal  Fenster, Reiter, Balken
--   Pop     Freudiges: Fenster öffnen, Knopf gedrückt, Hinweis erscheint (mit leichtem Überschwingen)
--   Slow    Belohnungen, hochzählende Zahlen
--   Exit    Verschwinden (schneller als Erscheinen)
--   Spin    Glücksrad
--   Float   aufsteigende Zahlen und Funken
--   Fly     Münzen fliegen zum Moneten-Feld (werden schneller)
UITheme.Motion = {
	Fast = TweenInfo.new(0.12, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
	Normal = TweenInfo.new(0.22, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
	Pop = TweenInfo.new(0.22, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
	Slow = TweenInfo.new(0.4, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
	Exit = TweenInfo.new(0.16, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
	Spin = TweenInfo.new(4.2, Enum.EasingStyle.Quint, Enum.EasingDirection.Out),
	Float = TweenInfo.new(0.9, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), -- „+500“ steigt auf, Funken fliegen
	Fly = TweenInfo.new(0.5, Enum.EasingStyle.Quad, Enum.EasingDirection.In), -- Münzen fliegen zum Moneten-Feld
}
UITheme.ExitTime = 0.16

-- Icons: ein Bild mit allen Icons (Datei Icons.png von der Webseite, 8 pro Zeile, je ${ICON_CELL} Pixel).
-- Nach dem Hochladen in Studio die Bild-Id hier eintragen, z. B. "rbxassetid://1234567890".
-- Solange das Feld leer ist, zeigt die Oberfläche statt der Icons Emojis.
UITheme.IconSheet = ""
UITheme.IconCell = Vector2.new(${ICON_CELL}, ${ICON_CELL})
UITheme.Icons = { ${ICONS.cells} }
UITheme.Emoji = { ${ICONS.emoji} }

-- Skill-Icons: ein Bild pro Skilltree (Dateien SkillIcons-….png von der Webseite, 8 pro Zeile, je ${SKILL_ICON_CELL} Pixel).
-- Nach dem Hochladen die Bild-Id beim passenden Baum eintragen, z. B. Zauberwald = "rbxassetid://1234567890".
-- Solange ein Feld leer ist, zeigt GameUI.SkillIcon für diesen Baum Emojis.
UITheme.SkillIconSheets = { ${SKILL_ICONS.sheets} }
UITheme.SkillIconCell = Vector2.new(${SKILL_ICON_CELL}, ${SKILL_ICON_CELL})
-- Skill-ID = { Bild, Position im Bild }
UITheme.SkillIcons = { ${SKILL_ICONS.cells} }
UITheme.SkillEmoji = { ${SKILL_ICONS.emoji} }

local TweenService = game:GetService("TweenService")
-- Kurzform: UITheme.Tween(objekt, "Normal", { Eigenschaft = Ziel })
function UITheme.Tween(object, kind, goal)
	local tween = TweenService:Create(object, UITheme.Motion[kind] or UITheme.Motion.Normal, goal)
	tween:Play()
	return tween
end

return UITheme
`;

export const GAME_UI = `${HEADER('Spiel-Oberfläche')}
-- GameUI.Start(options) baut die Oberfläche im PlayerGui des lokalen Spielers (LocalScript).
-- Spielstand kommt aus Attributen am Spieler: Moneten (sonst leaderstats.Moneten), Level, XP, XPMax, Points,
-- WorldName, WorldPlanet, Aura, OwnedAuras, Egg_<id> (Anzahl), Boost_<id> (Ende als os.time()),
-- EggDiscount (Prozent). Das Wetter steht an ReplicatedStorage (Weather, WeatherEnds).
-- Inventar: Münzen als Stapel über das RemoteEvent InventoryEvent ("full", Liste) und ("set", Schlüssel, Stapel);
-- in der Vorschau ruft die Seite GameUI.ApplyInventory direkt auf. Plätze im Attribut Slots.
-- Welten: World (aktuelle Welt), Worlds und Portals (Ids mit Komma), Rebirths, Supernovas.
-- Haustiere: Pets (JSON-Liste { U, Id, L, X }); Früchte aus dem Garten (Garden.Fruits) sind ihr Futter.
-- Edelsteine (Juwelnebel): Gem_<id> (Anzahl), GemValue_<id> (Gesamtwert in Diamantstaub).
-- Garten: Garden (JSON, siehe GardenData), Aktionen garden… und openRoll gehen an GardenRemote.
-- options.PlayRoll(rollId, itemId)         zeigt eine geöffnete Rolle mit Rollband (Standard: RollFx vor dem Spieler)
-- options.Invoke(action, a, b) → ok, text   Käufe und Aktionen (buyEgg, buyBoost, aura, robux, sell, sellNormal,
--                                           buyWorld, teleport, portal, rebirth); Standard: RemoteFunctions
-- options.OnAction(name, arg)               Menü-Knöpfe für Fenster, die es hier noch nicht gibt
-- options.Query(kind, arg) → table          Daten: forecast (Wettervorhersage), board (Rangliste)
-- options.Sound(kind, level)               Klang zu Effekten (z. B. "found", Stufe 1–4), optional
-- GameUI.Found(info)                        zeigt einen Fund je nach Seltenheit (Hinweis bis große Ansage)
-- options.DevTools                          zeigt Test-Knöpfe (nur Vorschau, z. B. „+ Test-Moneten“)
-- Skills (Attribut Skills), Belohnungen (DailyDay, DailyStreak, WheelDay, Group, Codes) und
-- Einstellungen (Set_sfx, Set_music, Set_quality, Set_fewerParticles, Set_skipAnimations, Set_shortNumbers)
-- gehen über die RemoteFunction PlayerRemote (Server-Skript CoinmasterPlayer).
-- Admin Panel (nur mit Attribut Admin): Menüknopf „Admin“ und Taste F2, Aktionen ("admin", Aktion, JSON) und
-- Daten (Query "admin") über die RemoteFunction AdminRemote (Server-Skript CoinmasterAdmin).
-- Server-Boosts für alle stehen an ReplicatedStorage (ServerBoost_<id>) und erscheinen bei den Boosts im HUD.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local root = script.Parent
local EggData = require(root:WaitForChild("EggData"))
local ShopData = require(root:WaitForChild("ShopData"))
local AuraData = require(root:WaitForChild("AuraData"))
local MutationData = require(root:WaitForChild("MutationData"))
local CoinData = require(root:WaitForChild("CoinData"))
local WorldData = require(root:WaitForChild("WorldData"))
local GemData = require(root:WaitForChild("GemData"))
local PetData = require(root:WaitForChild("PetData"))
local GardenData = require(root:WaitForChild("GardenData"))
local RollData = require(root:WaitForChild("RollData"))
local AdminData = require(root:WaitForChild("AdminData"))
local SpawnData = require(root:WaitForChild("SpawnData"))
local HttpService = game:GetService("HttpService")

local GameUI = {}

-- ── Design-System (Modul UITheme): Farben, Schriften, Textgrößen, Ecken, Abstände, Bewegung ──
local Theme = require(root:WaitForChild("UITheme"))
local C, T, R, S, M = Theme.Colors, Theme.Text, Theme.Radius, Theme.Space, Theme.Motion
local FONT, BODY, TEXT, MONO, EMOJI = Theme.Fonts.Title, Theme.Fonts.Body, Theme.Fonts.Text, Theme.Fonts.Number, Theme.Fonts.Emoji

local function new(class, props, children)
	local inst = Instance.new(class)
	for key, value in pairs(props or {}) do
		if key ~= "Parent" then
			inst[key] = value
		end
	end
	for _, child in ipairs(children or {}) do
		child.Parent = inst
	end
	if props and props.Parent then
		inst.Parent = props.Parent
	end
	return inst
end
local function corner(r) return new("UICorner", { CornerRadius = r or R.M }) end
local function stroke(color, thickness, mode)
	return new("UIStroke", { Color = color, Thickness = thickness or 2, ApplyStrokeMode = mode or Enum.ApplyStrokeMode.Border })
end
local function label(props)
	local base = { BackgroundTransparency = 1, Font = BODY, TextColor3 = C.ink, TextScaled = false, TextSize = T.Body }
	for k, v in pairs(props) do base[k] = v end
	return new("TextLabel", base)
end
-- Icon aus dem Icon-Bild (UITheme.IconSheet); ohne hochgeladenes Bild das passende Emoji
local function icon(name, props)
	local cell = Theme.Icons[name]
	local base
	local class
	if Theme.IconSheet ~= "" and cell then
		class = "ImageLabel"
		base = { Name = "Icon", BackgroundTransparency = 1, Image = Theme.IconSheet, ImageRectOffset = cell, ImageRectSize = Theme.IconCell, ScaleType = Enum.ScaleType.Fit }
	else
		class = "TextLabel"
		base = { Name = "Icon", BackgroundTransparency = 1, Text = Theme.Emoji[name] or "•", Font = Enum.Font.SourceSans, TextScaled = true, TextColor3 = Color3.new(1, 1, 1) }
	end
	for k, v in pairs(props or {}) do base[k] = v end
	return new(class, base)
end
GameUI.Icon = icon

-- Skill-Icon aus dem Bild seines Baums (UITheme.SkillIconSheets), z. B. GameUI.SkillIcon("magnet"); ohne Bild das Emoji
local function skillIcon(id, props)
	local entry = Theme.SkillIcons[id]
	local sheet = entry and Theme.SkillIconSheets[entry[1]] or ""
	local base
	local class
	if sheet ~= "" then
		class = "ImageLabel"
		base = { Name = "SkillIcon", BackgroundTransparency = 1, Image = sheet, ImageRectOffset = entry[2], ImageRectSize = Theme.SkillIconCell, ScaleType = Enum.ScaleType.Fit }
	else
		class = "TextLabel"
		base = { Name = "SkillIcon", BackgroundTransparency = 1, Text = Theme.SkillEmoji[id] or "•", Font = Enum.Font.SourceSans, TextScaled = true, TextColor3 = Color3.new(1, 1, 1) }
	end
	for k, v in pairs(props or {}) do base[k] = v end
	return new(class, base)
end
GameUI.SkillIcon = skillIcon

local function gradient(top, bottom)
	return new("UIGradient", { Rotation = 90, Color = ColorSequence.new(top, bottom) })
end

-- Zahlen: 1.250 · 12,5K · 3,4 Mio. · 1,2 Mrd.
function GameUI.Format(n)
	n = n or 0
	local units = { { 1e15, " Brd." }, { 1e12, " Bio." }, { 1e9, " Mrd." }, { 1e6, " Mio." }, { 1e4, "K" } }
	for _, u in ipairs(units) do
		if math.abs(n) >= u[1] then
			local v = n / (u[1] == 1e4 and 1e3 or u[1])
			local text = string.format(v >= 100 and "%.0f" or "%.1f", v):gsub("%.0$", ""):gsub("%.", ",")
			return text .. u[2]
		end
	end
	local s = tostring(math.floor(n + 0.5))
	local out = s:reverse():gsub("(%d%d%d)", "%1."):reverse()
	return (out:gsub("^%.", ""))
end

-- Großbuchstaben auch für ä, ö, ü (string.upper kennt nur A–Z)
function GameUI.Upper(text)
	return (string.upper(text):gsub("ä", "Ä"):gsub("ö", "Ö"):gsub("ü", "Ü"))
end

local function mmss(seconds)
	seconds = math.max(0, math.floor(seconds))
	return string.format("%d:%02d", math.floor(seconds / 60), seconds % 60)
end

-- Spielgefühl („Juice“): die Effekte stehen weiter unten bei den Funden; hier schon bekannt, damit Knöpfe,
-- Fenster und Käufe sie aufrufen können. Juice.calm() = „Animationen überspringen“ ist an.
local Juice = { calm = function() return false end }
local SPRING = TweenInfo.new(0.42, Enum.EasingStyle.Elastic, Enum.EasingDirection.Out, 0, false, 0)
local SQUASH = TweenInfo.new(0.07, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)

-- Glanzstreifen, der schräg über eine Fläche läuft (Knöpfe, Geld-Anzeigen, Abzeichen).
-- every: alle so viele Sekunden von selbst (sonst nur beim Drüberfahren). Gibt die Funktion zum Auslösen zurück.
local shines = setmetatable({}, { __mode = "k" })
local function shine(object, every, width)
	object.ClipsDescendants = true
	local bar = new("Frame", { Name = "Glanz", Size = UDim2.new(0, width or 22, 2, 0), Position = UDim2.new(0, -70, -0.5, 0), Rotation = 24, BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.62, BorderSizePixel = 0, ZIndex = 3, Parent = object })
	local function sweep()
		if not bar.Parent or Juice.calm() then return end
		bar.Position = UDim2.new(0, -70, -0.5, 0)
		TweenService:Create(bar, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.InOut), { Position = UDim2.new(1, 40, -0.5, 0) }):Play()
	end
	shines[object] = sweep
	if every then
		task.spawn(function()
			task.wait(0.4 + math.random() * every)
			while bar.Parent do
				sweep()
				task.wait(every + math.random() * 0.8)
			end
		end)
	end
	return sweep
end

-- Fläche mit Verlauf: oben heller, unten dunkler (Background weiß, Farben im UIGradient)
local function glossy(object, color, light, dark)
	object.BackgroundColor3 = Color3.new(1, 1, 1)
	local g = object:FindFirstChildOfClass("UIGradient") or new("UIGradient", { Parent = object })
	g.Rotation = 90
	g.Color = ColorSequence.new({
		ColorSequenceKeypoint.new(0, color:Lerp(Color3.new(1, 1, 1), light or 0.28)),
		ColorSequenceKeypoint.new(0.48, color),
		ColorSequenceKeypoint.new(1, color:Lerp(Color3.new(0, 0, 0), dark or 0.22)),
	})
	return g
end

-- Knopf mit Hover-Vergrößerung, Eindrücken beim Drücken und Federn beim Loslassen.
-- Beim Drüberfahren läuft ein Glanzstreifen und das Icon wackelt.
local WIGGLE = TweenInfo.new(0.5, Enum.EasingStyle.Elastic, Enum.EasingDirection.Out)
local function pressable(button, onClick)
	local scale = new("UIScale", { Scale = 1, Parent = button })
	local hover = false
	button.MouseEnter:Connect(function()
		hover = true
		TweenService:Create(scale, M.Fast, { Scale = 1.07 }):Play()
		if Juice.calm() then return end
		if shines[button] then shines[button]() end
		local ic = button:FindFirstChild("Icon")
		if ic and ic:IsA("GuiObject") then
			ic.Rotation = -14
			TweenService:Create(ic, WIGGLE, { Rotation = 0 }):Play()
		end
	end)
	button.MouseLeave:Connect(function()
		hover = false
		TweenService:Create(scale, M.Fast, { Scale = 1 }):Play()
	end)
	button.MouseButton1Down:Connect(function()
		if Juice.calm() then return end
		TweenService:Create(scale, SQUASH, { Scale = 0.88 }):Play()
	end)
	button.Activated:Connect(function()
		if Juice.calm() then
			scale.Scale = hover and 1.07 or 1
		else
			scale.Scale = 0.86
			TweenService:Create(scale, SPRING, { Scale = hover and 1.07 or 1 }):Play()
			if Juice.tap then Juice.tap(button) end
		end
		onClick()
	end)
	return button
end

-- ── Zustand ──
local player = Players.LocalPlayer
local options = {}
local ui = {}
local windows = {} -- Shop, Inventar, Welten

local function attr(name, default)
	local v = player:GetAttribute(name)
	if v == nil then return default end
	return v
end
local function taler()
	local v = player:GetAttribute("Moneten")
	if v then return v end
	local stats = player:FindFirstChild("leaderstats")
	local t = stats and stats:FindFirstChild("Moneten")
	return t and t.Value or 0
end

-- ── Hinweise oben in der Mitte ──
function GameUI.Toast(text, color)
	if not ui.toasts then return end
	color = color or C.gold
	local pill = new("Frame", { Name = "Hinweis", Size = UDim2.new(0, 420, 0, 0), BackgroundColor3 = C.bg, BackgroundTransparency = 0.08, LayoutOrder = math.floor(os.clock() * 1000), ClipsDescendants = true, Parent = ui.toasts }, {
		corner(R.S),
		stroke(color, 2),
		label({ Size = UDim2.new(1, -24, 1, 0), Position = UDim2.new(0, 12, 0, 0), Text = text, TextColor3 = C.ink, TextSize = T.Body, TextWrapped = true, Font = BODY }),
	})
	TweenService:Create(pill, M.Pop, { Size = UDim2.new(0, 420, 0, 44) }):Play()
	task.delay(3.6, function()
		TweenService:Create(pill, M.Exit, { BackgroundTransparency = 1, Size = UDim2.new(0, 420, 0, 0) }):Play()
		task.delay(Theme.ExitTime + 0.02, function()
			pill:Destroy()
		end)
	end)
end

-- ── HUD ──
local function buildHud(playerGui)
	-- ScreenInsets: Inhalte bleiben aus Notch und abgerundeten Ecken heraus
	local gui = new("ScreenGui", { Name = "CoinmasterHUD", ResetOnSpawn = false, ScreenInsets = Enum.ScreenInsets.CoreUISafeInsets, Parent = playerGui })

	-- Spieler: Level-Abzeichen, Name, Skillpunkte, Erfahrung
	local level = new("TextButton", { Name = "Level", Size = UDim2.new(0, 64, 0, 64), Position = UDim2.new(0, 16, 0, 8), BackgroundColor3 = C.gold, Text = "", AutoButtonColor = false, Parent = gui }, {
		corner(R.Round),
		stroke(C.bg, 4),
		gradient(C.goldHi, C.goldDark),
	})
	ui.levelText = label({ Size = UDim2.new(1, 0, 1, 0), Text = "1", Font = FONT, TextSize = 30, TextColor3 = C.goldInk, Parent = level })
	pressable(level, function() GameUI.Toggle("skills") end)
	ui.levelBadge = level
	shine(level, 6, 18)
	local info = new("Frame", { Name = "Spieler", Size = UDim2.new(0, 250, 0, 58), Position = UDim2.new(0, 72, 0, 11), BackgroundColor3 = C.bg, BackgroundTransparency = 0.12, Parent = gui }, {
		corner(R.M),
		new("UIPadding", { PaddingLeft = UDim.new(0, 16), PaddingRight = UDim.new(0, 10), PaddingTop = UDim.new(0, 6), PaddingBottom = UDim.new(0, 6) }),
	})
	ui.name = label({ Size = UDim2.new(1, 0, 0, 20), Text = player.DisplayName, TextXAlignment = Enum.TextXAlignment.Left, TextSize = T.Medium, Font = FONT, Parent = info })
	ui.points = new("TextButton", { Name = "Skillpunkte", Size = UDim2.new(0, 112, 0, 20), Position = UDim2.new(1, -112, 0, 0), BackgroundColor3 = C.green, Text = "+1 Skillpunkt", Font = BODY, TextSize = T.Tiny, TextColor3 = C.greenInk, Visible = false, Parent = info }, { corner(R.Round) })
	pressable(ui.points, function() GameUI.Toggle("skills") end)
	local bar = new("Frame", { Name = "EP", Size = UDim2.new(1, 0, 0, 10), Position = UDim2.new(0, 0, 0, 24), BackgroundColor3 = C.bg2, Parent = info }, { corner(R.Round) })
	ui.xpFill = new("Frame", { Size = UDim2.new(0.2, 0, 1, 0), BackgroundColor3 = C.xp, Parent = bar }, { corner(R.Round), gradient(C.xpHi, C.xpDark) })
	ui.xpText = label({ Size = UDim2.new(1, 0, 0, 14), Position = UDim2.new(0, 0, 0, 36), Text = "", TextSize = T.Tiny, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, Font = MONO, Parent = info })

	-- Welt oben in der Mitte
	ui.world = new("Frame", { Name = "Welt", Size = UDim2.new(0, 220, 0, 38), Position = UDim2.new(0.5, 0, 0, 10), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = C.bg, BackgroundTransparency = 0.12, Parent = gui }, {
		corner(R.Round),
		stroke(C.gold, 2),
	})
	ui.worldText = label({ Size = UDim2.new(1, -20, 1, 0), Position = UDim2.new(0, 10, 0, 0), Text = "Spawn", Font = FONT, TextSize = T.Large, Parent = ui.world })

	-- Moneten, Wetter, Boosts oben rechts
	ui.info = info
	local right = new("Frame", { Name = "Rechts", Size = UDim2.new(0, 320, 0, 220), Position = UDim2.new(1, -16, 0, 8), AnchorPoint = Vector2.new(1, 0), BackgroundTransparency = 1, Parent = gui }, {
		new("UIListLayout", { Padding = UDim.new(0, 8), HorizontalAlignment = Enum.HorizontalAlignment.Right, SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	local coins = new("Frame", { Name = "Moneten", Size = UDim2.new(0, 220, 0, 52), BackgroundColor3 = C.bg, BackgroundTransparency = 0.08, LayoutOrder = 1, Parent = right }, {
		corner(R.Round),
		stroke(C.gold, 3),
		icon("coin", { Size = UDim2.new(0, 36, 0, 36), Position = UDim2.new(0, 10, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5) }),
		label({ Name = "Einheit", Size = UDim2.new(0, 50, 1, 0), Position = UDim2.new(1, -60, 0, 2), Text = "Moneten", TextSize = T.Small, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Right }),
	})
	ui.talerPill = coins
	shine(coins, 4.2, 26)
	ui.talerScale = new("UIScale", { Scale = 1, Parent = coins })
	ui.taler = label({ Size = UDim2.new(1, -116, 1, 0), Position = UDim2.new(0, 52, 0, 0), Text = "0", Font = FONT, TextSize = T.Title, TextColor3 = C.goldHi, TextXAlignment = Enum.TextXAlignment.Left, Parent = coins })
	-- Diamantstaub (Juwelnebel): erscheint nach der ersten Supernova
	local dust = new("Frame", { Name = "Diamantstaub", Size = UDim2.new(0, 220, 0, 44), BackgroundColor3 = C.bg, BackgroundTransparency = 0.08, LayoutOrder = 2, Visible = false, Parent = right }, {
		corner(R.Round),
		stroke(C.dust, 3),
		icon("gem", { Size = UDim2.new(0, 30, 0, 30), Position = UDim2.new(0, 12, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5) }),
		label({ Name = "Einheit", Size = UDim2.new(0, 60, 1, 0), Position = UDim2.new(1, -70, 0, 2), Text = "Staub", TextSize = T.Small, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Right }),
		new("UIGradient", { Rotation = 90, Color = ColorSequence.new(Color3.new(1, 1, 1), C.shade) }),
	})
	ui.dustPill = dust
	shine(dust, 4.8, 24)
	ui.dustScale = new("UIScale", { Scale = 1, Parent = dust })
	ui.dust = label({ Size = UDim2.new(1, -126, 1, 0), Position = UDim2.new(0, 50, 0, 0), Text = "0", Font = FONT, TextSize = T.Big, TextColor3 = C.dust, TextXAlignment = Enum.TextXAlignment.Left, Parent = dust })
	ui.weather = new("TextButton", { Name = "Wetter", Size = UDim2.new(0, 300, 0, 36), BackgroundColor3 = C.bg, BackgroundTransparency = 0.12, Text = "", AutoButtonColor = false, LayoutOrder = 3, Parent = right }, { corner(R.Round) })
	ui.weatherStroke = stroke(C.blue, 2)
	ui.weatherStroke.Parent = ui.weather
	icon("cloud", { Size = UDim2.new(0, 22, 0, 22), Position = UDim2.new(0, 12, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), Parent = ui.weather })
	ui.weatherText = label({ Size = UDim2.new(1, -48, 1, 0), Position = UDim2.new(0, 38, 0, 0), Text = "", TextSize = T.Small, Parent = ui.weather })
	new("UITextSizeConstraint", { MaxTextSize = T.Small, Parent = ui.weatherText }) -- bei zwei Wettern schrumpft der Text höchstens
	pressable(ui.weather, function() GameUI.Toggle("wetter") end)
	ui.boosts = new("Frame", { Name = "Boosts", Size = UDim2.new(0, 220, 0, 200), BackgroundTransparency = 1, LayoutOrder = 4, Parent = right }, {
		new("UIListLayout", { Padding = UDim.new(0, 6), HorizontalAlignment = Enum.HorizontalAlignment.Right, SortOrder = Enum.SortOrder.LayoutOrder }),
	})

	-- Menü links
	local menu = new("Frame", { Name = "Menue", Size = UDim2.new(0, 84, 0, 486), Position = UDim2.new(0, 16, 0.5, 20), AnchorPoint = Vector2.new(0, 0.5), BackgroundTransparency = 1, Parent = gui })
	ui.menu = menu
	ui.menuLayout = new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder, Parent = menu })
	ui.menuScale = new("UIScale", { Scale = 1, Parent = menu })
	ui.badges = {}
	-- 7 Knöpfe à 62 + 6 × 8 Abstand = 482: passt in dieselbe Höhe wie früher 6 Knöpfe.
	-- Der 8. Knopf „Admin“ ist nur für Admins sichtbar (Attribut Admin); dann wird das Menü kleiner skaliert.
	local entries = {
		{ "welten", "globe", "Welten" }, { "skills", "tree", "Skills" }, { "inventar", "bag", "Inventar" },
		{ "shop", "shop", "Shop" }, { "garten", "sprout", "Garten" }, { "index", "book", "Index" }, { "einstellungen", "gear", "Optionen" },
		{ "admin", "shield", "Admin" },
	}
	for i, e in ipairs(entries) do
		local b = new("TextButton", { Name = e[1], Size = UDim2.new(0, 72, 0, 62), BackgroundColor3 = C.bg, BackgroundTransparency = 0.08, Text = "", LayoutOrder = i, Parent = menu }, {
			corner(R.M),
			stroke(C.gold, 2),
			icon(e[2], { Size = UDim2.new(0, 32, 0, 32), Position = UDim2.new(0.5, 0, 0, 6), AnchorPoint = Vector2.new(0.5, 0) }),
			label({ Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 1, -20), Text = e[3], TextSize = T.Tiny, Font = BODY }),
		})
		glossy(b, C.bg2, 0.1, 0.35)
		shine(b)
		local badge = new("TextLabel", { Name = "Zahl", Size = UDim2.new(0, 24, 0, 24), Position = UDim2.new(1, -14, 0, -8), BackgroundColor3 = C.red, Text = "", Font = BODY, TextSize = T.Small, TextColor3 = Color3.new(1, 1, 1), Visible = false, ZIndex = 2, Parent = b }, { corner(R.Round), stroke(C.bg, 2) })
		ui.badges[e[1]] = badge
		pressable(b, function()
			if e[1] == "shop" and not GameUI.IsOpen("shop") then
				-- der Menü-Knopf „Shop“ öffnet den Robux-Shop (die anderen Läden stehen im Spawn)
				GameUI.Open("shop", "robux")
			elseif windows[e[1]] then
				GameUI.Toggle(e[1])
			else
				options.OnAction(e[1])
			end
		end)
		if e[1] == "admin" then
			b.Visible = false
			b:FindFirstChildOfClass("UIStroke").Color = Color3.fromRGB(255, 96, 104)
			ui.menuAdmin = b
		end
	end

	-- Suchen unten in der Mitte
	ui.find = new("TextButton", { Name = "Suchen", Size = UDim2.new(0, 270, 0, 64), Position = UDim2.new(0.5, 0, 1, -34), AnchorPoint = Vector2.new(0.5, 1), BackgroundColor3 = C.green, Text = "", Parent = gui }, {
		corner(R.L),
	})
	glossy(ui.find, C.green, 0.35, 0.3)
	ui.findColor = C.green
	icon("search", { Size = UDim2.new(0, 32, 0, 32), Position = UDim2.new(0, 28, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), Parent = ui.find })
	ui.findLabel = label({ Size = UDim2.new(1, -86, 1, 0), Position = UDim2.new(0, 70, 0, 0), Text = "Münze suchen", Font = FONT, TextSize = T.Title, TextColor3 = Color3.new(1, 1, 1), TextStrokeColor3 = C.greenInk, TextStrokeTransparency = 0.35, TextXAlignment = Enum.TextXAlignment.Left, Parent = ui.find })
	ui.findStroke = new("UIStroke", { Color = C.greenDark, Thickness = 3, Parent = ui.find })
	-- der wichtigste Knopf: pulsierender Rand und regelmäßiger Glanz
	shine(ui.find, 2.6, 30)
	TweenService:Create(ui.findStroke, TweenInfo.new(0.9, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { Thickness = 6, Transparency = 0.35 }):Play()
	pressable(ui.find, function() options.OnAction("find") end)
	ui.findHint = label({ Size = UDim2.new(0, 320, 0, 18), Position = UDim2.new(0.5, 0, 1, -12), AnchorPoint = Vector2.new(0.5, 1), Text = "", TextSize = T.Tiny, TextColor3 = C.ink, TextStrokeTransparency = 0.5, Font = BODY, Parent = gui })

	-- Hinweise
	ui.toasts = new("Frame", { Name = "Hinweise", Size = UDim2.new(0, 420, 0, 200), Position = UDim2.new(0.5, 0, 1, -118), AnchorPoint = Vector2.new(0.5, 1), BackgroundTransparency = 1, Parent = gui }, {
		new("UIListLayout", { Padding = UDim.new(0, 6), HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Bottom, SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	return gui
end

local function refreshHud()
	if not ui.taler then return end
	GameUI._showTaler(taler())
	local lvl, xp, xpMax = attr("Level", 1), attr("XP", 0), attr("XPMax", 100)
	ui.levelText.Text = tostring(lvl)
	GameUI._showXp(xp / math.max(1, xpMax), lvl)
	ui.xpText.Text = GameUI.Format(math.floor(xp)) .. " / " .. GameUI.Format(xpMax) .. " EP bis Level " .. (lvl + 1)
	local pts = attr("Points", 0)
	ui.points.Visible = pts > 0
	ui.points.Text = "+" .. pts .. " Skillpunkt" .. (pts > 1 and "e" or "")
	ui.badges.skills.Visible = pts > 0
	ui.badges.skills.Text = tostring(pts)
	ui.badges.inventar.Visible = attr("InventoryFull", false)
	ui.badges.inventar.Text = "!"
	-- Admin-Knopf nur für Admins; das Menü ordnet sich dann neu an
	local admin = attr("Admin", false) == true
	if ui.menuAdmin.Visible ~= admin then
		ui.menuAdmin.Visible = admin
		if GameUI.ApplyLayout then
			ui.layoutKey = nil
			GameUI.ApplyLayout()
		end
		if not admin then GameUI.Close("admin") end
	end
	local planet = attr("WorldPlanet", "")
	ui.worldText.Text = (planet ~= "" and (planet .. " · ") or "") .. attr("WorldName", "Spawn")
	ui.world.Size = UDim2.new(0, math.max(160, #ui.worldText.Text * 11 + 30), 0, 38)
	ui.findHint.Text = attr("FindHint", "")
	-- Diamantstaub: zählt wie die Moneten hoch und wippt bei Gewinn
	local dustNow = attr("Diamantstaub", 0)
	ui.dustPill.Visible = attr("Supernovas", 0) > 0 or dustNow > 0
	if GameUI._showDust then GameUI._showDust(dustNow) end
	-- im Juwelnebel findet man Edelsteine statt Münzen
	local gems = WorldData.FindsGems(attr("World", "spawn"))
	ui.findLabel.Text = gems and "Edelstein suchen" or "Münze suchen"
	local findColor = gems and C.gem or C.green
	if ui.findColor ~= findColor then
		ui.findColor = findColor
		glossy(ui.find, findColor, 0.35, 0.3)
		ui.findLabel.TextStrokeColor3 = gems and C.gemDark or C.greenInk
	end
	ui.findStroke.Color = gems and C.gemDark or C.greenDark
	-- Wetter mit Countdown
	local wid = ReplicatedStorage:GetAttribute("Weather") or "klar"
	local w = MutationData.WeatherById[wid]
	-- Nebenwetter (läuft gleichzeitig): „Regen + Riesenmond · 3 % / 3 %“ (Mutations-Chancen; Namen im Wetter-Fenster)
	local side = MutationData.WeatherById[ReplicatedStorage:GetAttribute("Weather2") or ""]
	if side and side.Id ~= wid then
		local list = {}
		if wid ~= "klar" then table.insert(list, w) end
		table.insert(list, side)
		local names, muts = {}, {}
		for _, x in ipairs(list) do
			table.insert(names, x.Name)
			local m = MutationData.ForWeather(x.Id)
			if m then table.insert(muts, tostring(m.Chance):gsub("%.", ",") .. " %") end
		end
		local ends = wid ~= "klar" and ReplicatedStorage:GetAttribute("WeatherEnds") or ReplicatedStorage:GetAttribute("Weather2Ends")
		ui.weatherText.Text = table.concat(names, " + ") .. (#muts > 0 and (" · " .. table.concat(muts, " / ")) or "") .. "  " .. mmss((ends or os.time()) - os.time())
		ui.weatherText.TextScaled = true
		local top = list[#list]
		ui.weatherStroke.Color = (os.time() % 2 == 0 and #list > 1) and list[1].Color or top.Color
		w = nil
	end
	if w then
		ui.weatherText.TextScaled = false
		local m = MutationData.ForWeather(wid)
		local left = (ReplicatedStorage:GetAttribute("WeatherEnds") or os.time()) - os.time()
		local nextW = MutationData.WeatherById[ReplicatedStorage:GetAttribute("WeatherNext") or ""]
		local nextLeft = (ReplicatedStorage:GetAttribute("WeatherNextAt") or 0) - os.time()
		local r = w.Rarity and MutationData.WeatherRarityById[w.Rarity]
		if wid == "klar" and nextW and nextLeft > 0 and nextLeft <= (MutationData.WeatherWarn or 60) then
			-- Vorwarnung: das nächste Wetter zieht auf
			ui.weatherText.Text = "⚠ " .. nextW.Name .. " zieht auf  " .. mmss(nextLeft)
			ui.weatherStroke.Color = (os.time() % 2 == 0) and nextW.Color or C.line
		else
			ui.weatherText.Text = w.Name .. (r and (" (" .. r.Name .. ")") or "") .. (m and (" · " .. m.Name .. " " .. tostring(m.Chance):gsub("%.", ",") .. " %") or "") .. "  " .. mmss(left)
			ui.weatherStroke.Color = r and r.Color or w.Color
		end
	end
	-- aktive Boosts: Zeilen bleiben stehen, nur die Zeit ändert sich. Eigene grün, Server-Boosts für alle (★) gold
	ui.boostRows = ui.boostRows or {}
	local function boostRow(key, b, left, order, server)
		local row = ui.boostRows[key]
		if left > 0 then
			if not row then
				local frame = new("Frame", { Name = key, Size = UDim2.new(0, 200, 0, 28), BackgroundColor3 = C.bg, BackgroundTransparency = 0.12, LayoutOrder = order, Parent = ui.boosts }, {
					corner(R.Round),
					stroke(server and C.goldHi or C.green, 2),
				})
				icon(b.Icon, { Size = UDim2.new(0, 20, 0, 20), Position = UDim2.new(0, 8, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), Parent = frame })
				row = { frame = frame, text = label({ Size = UDim2.new(1, -40, 1, 0), Position = UDim2.new(0, 32, 0, 0), Text = "", TextSize = T.Small, Parent = frame }) }
				ui.boostRows[key] = row
				local scale = new("UIScale", { Scale = 0.6, Parent = frame })
				TweenService:Create(scale, M.Pop, { Scale = 1 }):Play()
			end
			row.text.Text = (server and "★ " or "") .. b.Name .. "  " .. mmss(left)
		elseif row then
			row.frame:Destroy()
			ui.boostRows[key] = nil
		end
	end
	for i, b in ipairs(ShopData.Boosts) do
		boostRow(b.Id, b, attr("Boost_" .. b.Id, 0) - os.time(), i, false)
		boostRow("alle_" .. b.Id, b, AdminData.ServerBoostEnds(b.Id) - os.time(), 10 + i, true)
	end
end

-- ── Shop ──
local TABS = { { "eier", "Eier", 110, "egg" }, { "boosts", "Boosts", 120, "bolt" }, { "auras", "Auras", 110, "sparkle" }, { "taschen", "Taschen", 116, "gem" }, { "robux", "Robux", 116, "robux" } }

-- Karte: oben in der Farbe des Rands getönt, unten dunkel
local function card(parent, accent)
	local c = new("Frame", { Size = UDim2.new(0, 100, 0, 100), BackgroundColor3 = Color3.new(1, 1, 1), Parent = parent }, {
		corner(R.M),
		stroke(accent or C.line, 2),
		new("UIPadding", { PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12), PaddingTop = UDim.new(0, 12), PaddingBottom = UDim.new(0, 12) }),
		new("UIGradient", { Rotation = 90, Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, C.bg2:Lerp(accent or C.line, 0.22)),
			ColorSequenceKeypoint.new(0.45, C.bg2),
			ColorSequenceKeypoint.new(1, C.bg),
		}) }),
	})
	return c
end
-- Aktionsknopf im Simulator-Stil: Verlauf, dunkler Rand, Text mit Kontur; aktive Knöpfe glänzen ab und zu
local function actionButton(parent, text, color, enabled, onClick)
	local b = new("TextButton", { Name = "Kaufen", Size = UDim2.new(1, 0, 0, 40), Position = UDim2.new(0, 0, 1, -40), BackgroundColor3 = color, Text = text, Font = FONT, TextSize = T.Medium, TextColor3 = Color3.new(1, 1, 1), TextStrokeColor3 = color:Lerp(Color3.new(0, 0, 0), 0.6), TextStrokeTransparency = enabled and 0.45 or 1, AutoButtonColor = enabled, Parent = parent }, {
		corner(R.S),
		stroke(color:Lerp(Color3.new(0, 0, 0), 0.35), 2),
	})
	glossy(b, color)
	if not enabled then
		b.BackgroundTransparency = 0.45
		b.TextTransparency = 0.3
	else
		shine(b, color ~= C.line and 3.5 or nil)
	end
	pressable(b, function()
		if enabled then onClick() end
	end)
	return b
end
-- big: großer Moment (Welt gekauft, Portal, Wiedergeburt) mit Ansage
local function result(ok, text, color, big)
	GameUI.Toast(text or (ok and "Gekauft" or "Das geht gerade nicht"), ok and (color or C.gold) or C.red)
	if ok and Juice.bought then Juice.bought(color or C.gold, big, text) end
	if not ok and Juice.denied then Juice.denied() end
	return ok
end

-- ── Läden: jeder Laden ist ein eigenes Fenster (keine Reiter zu anderen Läden), mit eigenem Aussehen ──
-- Geöffnet wird ein Laden am Gebäude im Spawn (GameUI.Open("shop", "<laden>")); der Menü-Knopf „Shop“ öffnet den
-- Robux-Shop.
local SHOP_LOOK = {
	eier = { Title = "Eier-Laden", Icon = "egg", Edge = Color3.fromRGB(255, 218, 150), Top = Color3.fromRGB(122, 88, 52), Mid = Color3.fromRGB(54, 40, 30), Low = Color3.fromRGB(26, 19, 16) },
	boosts = { Title = "Boost-Labor", Icon = "bolt", Edge = Color3.fromRGB(110, 240, 170), Top = Color3.fromRGB(28, 112, 82), Mid = Color3.fromRGB(14, 50, 44), Low = Color3.fromRGB(8, 24, 26) },
	auras = { Title = "Aura-Tempel", Icon = "sparkle", Edge = Color3.fromRGB(190, 150, 255), Top = Color3.fromRGB(46, 24, 104), Mid = Color3.fromRGB(16, 10, 46), Low = Color3.fromRGB(4, 4, 18) },
	taschen = { Title = "Taschen-Laden", Icon = "gem", Edge = Color3.fromRGB(120, 185, 255), Top = Color3.fromRGB(46, 74, 140), Mid = Color3.fromRGB(26, 34, 70), Low = Color3.fromRGB(12, 16, 36) },
	robux = { Title = "Robux-Shop", Icon = "robux", Edge = Color3.fromRGB(255, 212, 90), Top = Color3.fromRGB(36, 122, 70), Mid = Color3.fromRGB(18, 56, 36), Low = Color3.fromRGB(10, 28, 18) },
}

-- Schmuck am Fensterrand je Laden (Eierschale, Labortisch, Sterne, Goldglitzer)
local function shopDeco(w, tab, look)
	if w.deco then w.deco:Destroy() end
	local d = new("Frame", { Name = "Schmuck", Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, ZIndex = 0, Parent = w.win })
	w.deco = d
	if tab == "eier" then
		-- aufgebrochene Schale: Zickzack-Riss unter dem Kopf und eine Schalenkante unten
		local shell = Color3.fromRGB(255, 236, 200)
		for i = 0, 40 do
			new("Frame", { Size = UDim2.new(0, 12, 0, 12), Position = UDim2.new(0.03 + i / 40 * 0.94, 0, 0, i % 2 == 0 and 80 or 88), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = 45, BackgroundColor3 = shell, BackgroundTransparency = 0.55, BorderSizePixel = 0, ZIndex = 0, Parent = d })
		end
		local base = new("Frame", { Size = UDim2.new(1, -24, 0, 14), Position = UDim2.new(0, 12, 1, -18), BackgroundColor3 = shell, BackgroundTransparency = 0.35, BorderSizePixel = 0, ZIndex = 0, Parent = d }, { corner(R.L) })
		for i = 0, 30 do
			new("Frame", { Size = UDim2.new(0, 14, 0, 14), Position = UDim2.new(0.02 + i / 30 * 0.96, 0, 0, i % 2 == 0 and -2 or 3), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = 45, BackgroundColor3 = shell, BackgroundTransparency = 0.35, BorderSizePixel = 0, ZIndex = 0, Parent = base })
		end
		-- Sprenkel auf der Schale
		for i = 1, 14 do
			new("Frame", { Size = UDim2.new(0, 6 + i % 3 * 3, 0, 5 + i % 2 * 3), Position = UDim2.new((i * 0.137) % 1, 0, 1, -10 - (i % 3) * 3), BackgroundColor3 = Color3.fromRGB(230, 190, 130), BorderSizePixel = 0, ZIndex = 0, Parent = d }, { corner(R.Round) })
		end
	elseif tab == "boosts" then
		-- Labortisch unten mit kleinen Kolben, Blasen steigen am Rand auf
		new("Frame", { Size = UDim2.new(1, -40, 0, 10), Position = UDim2.new(0, 20, 1, -14), BackgroundColor3 = Color3.fromRGB(110, 76, 48), BorderSizePixel = 0, ZIndex = 0, Parent = d }, { corner(R.S) })
		local colors = { Color3.fromRGB(176, 123, 255), Color3.fromRGB(90, 209, 255), Color3.fromRGB(125, 255, 138), Color3.fromRGB(255, 215, 106), Color3.fromRGB(255, 138, 200) }
		for i = 0, 11 do
			local x = 0.04 + i * 0.084
			new("Frame", { Size = UDim2.new(0, 14, 0, 14), Position = UDim2.new(x, 0, 1, -22), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = colors[i % 5 + 1], BackgroundTransparency = 0.15, BorderSizePixel = 0, ZIndex = 0, Parent = d }, { corner(R.Round), stroke(Color3.fromRGB(220, 255, 240), 1) })
			new("Frame", { Size = UDim2.new(0, 4, 0, 8), Position = UDim2.new(x, 0, 1, -32), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = Color3.fromRGB(220, 255, 240), BackgroundTransparency = 0.4, BorderSizePixel = 0, ZIndex = 0, Parent = d })
		end
		for i = 1, 8 do
			local b = new("Frame", { Size = UDim2.new(0, 6 + i % 3 * 3, 0, 6 + i % 3 * 3), Position = UDim2.new(i % 2 == 0 and 0.015 or 0.985, 0, 1, -30), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = Color3.fromRGB(180, 255, 220), BackgroundTransparency = 0.5, BorderSizePixel = 0, ZIndex = 0, Parent = d }, { corner(R.Round) })
			if not Juice.calm() then
				TweenService:Create(b, TweenInfo.new(3 + i * 0.4, Enum.EasingStyle.Linear, Enum.EasingDirection.In, -1, false, i * 0.35), { Position = UDim2.new(i % 2 == 0 and 0.015 or 0.985, 0, 0, 100), BackgroundTransparency = 1 }):Play()
			end
		end
	elseif tab == "auras" then
		-- Galaxie: Nebelwolken in Lila, Blau und Rosa, viele Sterne, eine Spirale aus Lichtpunkten
		for i, n in ipairs({ { 0.12, 0.3, Color3.fromRGB(150, 70, 220), 340 }, { 0.82, 0.25, Color3.fromRGB(60, 120, 230), 300 }, { 0.6, 0.85, Color3.fromRGB(230, 80, 170), 360 }, { 0.25, 0.9, Color3.fromRGB(90, 60, 200), 260 } }) do
			local neb = new("Frame", { Size = UDim2.new(0, n[4], 0, n[4] * 0.7), Position = UDim2.new(n[1], 0, n[2], 0), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = n[3], BackgroundTransparency = 0.55, ZIndex = 0, Parent = d }, {
				corner(R.Round), new("UIGradient", { Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.3), NumberSequenceKeypoint.new(1, 1) }) }),
			})
			if not Juice.calm() then TweenService:Create(neb, TweenInfo.new(6 + i, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { Rotation = 25 }):Play() end
		end
		for i = 1, 60 do
			local st = new("Frame", { Size = UDim2.new(0, 2 + i % 3, 0, 2 + i % 3), Position = UDim2.new((i * 0.1371) % 1, 0, (i * 0.2179) % 1, 0), BackgroundColor3 = Color3.fromRGB(255, 250, 240), BackgroundTransparency = (i % 4) * 0.15, BorderSizePixel = 0, ZIndex = 0, Parent = d }, { corner(R.Round) })
			if i % 5 == 0 and not Juice.calm() then
				TweenService:Create(st, TweenInfo.new(0.8 + (i % 7) * 0.2, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { BackgroundTransparency = 1 }):Play()
			end
		end
	elseif tab == "robux" then
		-- Goldglitzer am Rand
		local col = Color3.fromRGB(255, 226, 120)
		for i = 1, 22 do
			local side = i % 4
			local pos = side == 0 and UDim2.new((i * 0.173) % 1, 0, 0, 6) or side == 1 and UDim2.new((i * 0.211) % 1, 0, 1, -6) or side == 2 and UDim2.new(0, 6, (i * 0.19) % 1, 0) or UDim2.new(1, -6, (i * 0.23) % 1, 0)
			local st = new("Frame", { Size = UDim2.new(0, 6, 0, 6), Position = pos, AnchorPoint = Vector2.new(0.5, 0.5), Rotation = 45, BackgroundColor3 = col, BorderSizePixel = 0, ZIndex = 0, Parent = d })
			if not Juice.calm() then
				TweenService:Create(st, TweenInfo.new(0.8 + (i % 5) * 0.25, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { BackgroundTransparency = 1, Size = UDim2.new(0, 2, 0, 2) }):Play()
			end
		end
		do
			-- doppelter Goldrahmen
			new("Frame", { Size = UDim2.new(1, -12, 1, -12), Position = UDim2.new(0, 6, 0, 6), BackgroundTransparency = 1, ZIndex = 0, Parent = d }, { corner(R.L), stroke(Color3.fromRGB(255, 236, 160), 1.5) })
		end
	end
end

local function applyShopLook(w)
	local tab = w.tab
	local look = SHOP_LOOK[tab] or SHOP_LOOK.eier
	w.row.Visible = false
	w.body.Position = UDim2.new(0, 20, 0, 96)
	w.body.Size = UDim2.new(1, -40, 1, -122)
	w.titleLabel.Text = look.Title
	w.frameStroke.Color = look.Edge
	w.bgGrad.Color = ColorSequence.new({ ColorSequenceKeypoint.new(0, look.Top), ColorSequenceKeypoint.new(0.25, look.Mid), ColorSequenceKeypoint.new(1, look.Low) })
	local sym = w.badge:FindFirstChild("Symbol")
	if sym then sym:Destroy() end
	icon(look.Icon, { Name = "Symbol", Size = UDim2.new(0, 40, 0, 40), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), Parent = w.badge })
	-- Taschen-Laden: größeres Fenster für die große 3D-Tasche
	if tab == "taschen" then
		w.win.Size = UDim2.new(0.94, 0, 0.92, 0)
		w.limit.MaxSize = Vector2.new(1180, 780)
	else
		w.win.Size = UDim2.new(0.84, 0, 0.84, 0)
		w.limit.MaxSize = Vector2.new(980, 640)
	end
	shopDeco(w, tab, look)
end

-- eine Bühne über die ganze Fensterfläche (statt des Kartenrasters)
local function shopStage()
	ui.shopList.Visible = false
	return new("Frame", { Name = "Buehne", Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, Parent = windows.shop.body })
end

-- runde Pfeilknöpfe links/rechts; step(-1 | 1)
local function stageArrows(parent, y, step, color, leftX, rightX)
	for _, side in ipairs({ -1, 1 }) do
		local b = new("TextButton", { Name = side < 0 and "Links" or "Rechts", Size = UDim2.new(0, 52, 0, 52), Position = side < 0 and (leftX or UDim2.new(0, 6, 0, y)) or (rightX or UDim2.new(1, -6, 0, y)), AnchorPoint = Vector2.new(side < 0 and 0 or 1, 0.5), BackgroundColor3 = color or C.gold, Text = side < 0 and "◀" or "▶", Font = FONT, TextSize = T.Large, TextColor3 = C.goldInk, ZIndex = 4, Parent = parent }, { corner(R.Round), stroke(C.goldInk, 2) })
		pressable(b, function() step(side) end)
	end
end

-- Punkte unter einem Karussell
local function stageDots(parent, pos, count, current, color)
	local row = new("Frame", { Name = "Punkte", Size = UDim2.new(0, count * 20, 0, 12), Position = pos, AnchorPoint = Vector2.new(0.5, 0), BackgroundTransparency = 1, Parent = parent })
	for i = 1, count do
		new("Frame", { Size = UDim2.new(0, i == current and 22 or 10, 0, 10), Position = UDim2.new(0, (i - 1) * 20 + (i == current and -6 or 0), 0, 0), BackgroundColor3 = i == current and (color or C.gold) or Color3.fromRGB(120, 110, 100), Parent = row }, { corner(R.Round) })
	end
	return row
end

-- Hereingleiten von der Seite
local function slideIn(frame, dir)
	if not dir or Juice.calm() then return end
	frame.Position = UDim2.new(frame.Position.X.Scale + dir * 0.35, frame.Position.X.Offset, frame.Position.Y.Scale, frame.Position.Y.Offset)
	local goal = UDim2.new(frame.Position.X.Scale - dir * 0.35, frame.Position.X.Offset, frame.Position.Y.Scale, frame.Position.Y.Offset)
	TweenService:Create(frame, TweenInfo.new(0.35, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Position = goal }):Play()
end

local function pct(chance)
	if chance >= 10 then return string.format("%d %%", math.floor(chance + 0.5)) end
	if chance >= 1 then return string.format("%.1f %%", chance):gsub("%.", ",") end
	return string.format("%.2f %%", chance):gsub("%.", ",")
end

-- Haustier als 3D-Modell: echtes Modell (PetBuilder: ReplicatedStorage > Pets oder „Haustiere“), sonst ein Block-Tier
-- in der Farbe der Seltenheit; seltene Tiere (Epic) bekommen Krone und Lichtring. Die Vorderseite schaut nach −Z (zur Kamera).
local function petModel(pet)
	local ok, PB = pcall(function() return require(root:FindFirstChild("PetBuilder")) end)
	if ok and PB and PB.Has and PB.Has(pet.Id) then
		local ok2, m = pcall(PB.Build, pet.Id)
		if ok2 and m then return m end
	end
	local m = Instance.new("Model")
	local function part(size, pos, color, mat, shape, rot)
		local p = Instance.new("Part")
		p.Size, p.Color, p.Anchored = size, color, true
		p.CFrame = CFrame.new(pos) * (rot or CFrame.new())
		p.Material = mat or Enum.Material.SmoothPlastic
		if shape then p.Shape = shape end
		p.Parent = m
		return p
	end
	local fur = pet.Glow:Lerp(Color3.new(1, 1, 1), 0.12)
	local dark = pet.Glow:Lerp(Color3.new(0, 0, 0), 0.35)
	local light = pet.Glow:Lerp(Color3.new(1, 1, 1), 0.55)
	part(Vector3.new(2.4, 1.8, 3), Vector3.new(0, 1.5, 0.3), fur)
	part(Vector3.new(1.8, 1.2, 2.2), Vector3.new(0, 1.2, 0.2), light)
	part(Vector3.new(2.1, 1.9, 1.9), Vector3.new(0, 2.7, -1.3), fur)
	part(Vector3.new(1.2, 0.7, 0.4), Vector3.new(0, 2.35, -2.3), light)
	part(Vector3.new(0.4, 0.3, 0.2), Vector3.new(0, 2.55, -2.52), Color3.fromRGB(40, 30, 30))
	for _, s in ipairs({ -1, 1 }) do
		part(Vector3.new(0.38, 0.46, 0.15), Vector3.new(s * 0.5, 3.0, -2.27), Color3.fromRGB(20, 16, 24))
		part(Vector3.new(0.14, 0.14, 0.1), Vector3.new(s * 0.45, 3.1, -2.36), Color3.new(1, 1, 1), Enum.Material.Neon)
		part(Vector3.new(0.5, 0.8, 0.35), Vector3.new(s * 0.65, 3.95, -1.2), dark)
		for _, z in ipairs({ -0.7, 1.3 }) do part(Vector3.new(0.6, 0.8, 0.6), Vector3.new(s * 0.75, 0.4, z), dark) end
	end
	part(Vector3.new(0.4, 0.4, 1.2), Vector3.new(0, 2.1, 2.2), dark, nil, nil, CFrame.Angles(-0.6, 0, 0))
	if pet.Epic then
		local gold = Color3.fromRGB(255, 205, 70)
		part(Vector3.new(1.3, 0.3, 1.3), Vector3.new(0, 3.85, -1.3), gold, Enum.Material.Metal)
		for k = 0, 3 do
			local a = k / 4 * math.pi * 2 + math.pi / 4
			part(Vector3.new(0.25, 0.5, 0.25), Vector3.new(math.cos(a) * 0.5, 4.2, -1.3 + math.sin(a) * 0.5), gold, Enum.Material.Metal)
		end
		for k = 0, 11 do
			local a = k / 12 * math.pi * 2
			part(Vector3.new(0.35, 0.18, 0.35), Vector3.new(math.cos(a) * 2.2, 4.7, 0.2 + math.sin(a) * 2.2), light, Enum.Material.Neon)
		end
	end
	return m
end
local function petView(parent, pet, size, position)
	return GameUI.ModelView(parent, { Name = "Haustier", Size = size, Position = position, AnchorPoint = Vector2.new(0.5, 0) }, petModel(pet), { Spin = 40, Tilt = 12, Zoom = 1.35 })
end
-- Chance als Balkenlänge (logarithmisch: 0,01 % bleibt sichtbar, 40 % fast voll)
local function chanceWidth(chance)
	local lo, hi = math.log10(0.005), math.log10(50)
	return math.clamp((math.log10(math.max(chance, 0.005)) - lo) / (hi - lo), 0.04, 1)
end
-- Effekt-Funktionen der Läden (auch für die Werkstatt-Vorschau, dort sind Käufe aus)
GameUI.ShopFx = GameUI.ShopFx or {}

-- Ergebnis-Karte nach 3×/10×: alle geschlüpften Tiere, seltene zuerst, neue mit „NEU“
local function eggResults(list, egg)
	local body = windows.shop.body
	local old = body:FindFirstChild("Ergebnis")
	if old then old:Destroy() end
	local sorted = {}
	for _, e in ipairs(list) do table.insert(sorted, e) end
	table.sort(sorted, function(a, b) return a.Pet.Chance < b.Pet.Chance end)
	local box = new("Frame", { Name = "Ergebnis", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.fromRGB(30, 22, 18), BackgroundTransparency = 0.05, ZIndex = 40, Parent = body }, {
		corner(R.L), stroke(egg.Glow, 2),
	})
	local news = 0
	for _, e in ipairs(sorted) do if e.New then news = news + 1 end end
	label({ Size = UDim2.new(1, 0, 0, 34), Position = UDim2.new(0, 0, 0, 10), Text = "🐣 " .. #list .. " Haustiere geschlüpft!", Font = FONT, TextSize = T.Title, TextColor3 = egg.Glow:Lerp(Color3.new(1, 1, 1), 0.5), ZIndex = 41, Parent = box })
	label({ Size = UDim2.new(1, 0, 0, 18), Position = UDim2.new(0, 0, 0, 44), Text = news > 0 and (news .. " davon neu in deiner Sammlung") or "Keine neuen Tiere dabei", TextSize = T.Small, TextColor3 = C.muted, ZIndex = 41, Parent = box })
	local grid = new("Frame", { Size = UDim2.new(1, -24, 1, -126), Position = UDim2.new(0, 12, 0, 70), BackgroundTransparency = 1, ZIndex = 41, Parent = box }, {
		new("UIGridLayout", { CellSize = UDim2.new(0, 150, 0, 92), CellPadding = UDim2.new(0, 8, 0, 8), HorizontalAlignment = Enum.HorizontalAlignment.Center, SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	for i, e in ipairs(sorted) do
		local p = e.Pet
		local tile = new("Frame", { BackgroundColor3 = p.Glow:Lerp(Color3.new(0, 0, 0), 0.6), LayoutOrder = i, ZIndex = 41, Parent = grid }, {
			corner(R.M), stroke(p.Glow, p.Epic and 3 or 1.5),
		})
		local dot = new("Frame", { Size = UDim2.new(0, 40, 0, 40), Position = UDim2.new(0.5, 0, 0, 8), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = p.Glow, ZIndex = 42, Parent = tile }, { corner(R.Round), stroke(Color3.new(1, 1, 1), p.Epic and 2 or 0) })
		label({ Size = UDim2.new(1, 0, 1, 0), Text = utf8.char(utf8.codepoint(p.Name, 1)), Font = FONT, TextSize = T.Large, TextColor3 = Color3.new(1, 1, 1), TextStrokeTransparency = 0.5, ZIndex = 43, Parent = dot })
		label({ Size = UDim2.new(1, -8, 0, 18), Position = UDim2.new(0, 4, 0, 50), Text = p.Name, TextSize = T.Small, TextTruncate = Enum.TextTruncate.AtEnd, ZIndex = 42, Parent = tile })
		label({ Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 0, 68), Text = p.Rarity, TextSize = T.Tiny, TextColor3 = p.Glow, ZIndex = 42, Parent = tile })
		if e.New then
			new("TextLabel", { Size = UDim2.new(0, 46, 0, 20), Position = UDim2.new(1, 6, 0, -8), AnchorPoint = Vector2.new(1, 0), BackgroundColor3 = C.red, Text = "NEU", Font = FONT, TextSize = T.Tiny, TextColor3 = Color3.new(1, 1, 1), ZIndex = 44, Parent = tile }, { corner(R.Round) })
		end
		if not Juice.calm() then
			tile.BackgroundTransparency = 1
			TweenService:Create(tile, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out, 0, false, i * 0.06), { BackgroundTransparency = 0 }):Play()
		end
	end
	local ok = new("TextButton", { Name = "Super", Size = UDim2.new(0, 200, 0, 44), Position = UDim2.new(0.5, 0, 1, -54), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = C.green, Text = "Super!", Font = FONT, TextSize = T.Large, TextColor3 = Color3.new(1, 1, 1), ZIndex = 41, Parent = box }, { corner(R.M), stroke(Color3.new(1, 1, 1), 2) })
	pressable(ok, function()
		box:Destroy()
		GameUI.Refresh("shop")
	end)
	if sorted[1] and GameUI.PetReveal then GameUI.PetReveal(sorted[1].Pet.Id) end
end

-- ── Eier-Laden: Karussell mit 3D-Ei, Chancen als Balken, Haustier-Vorschau, 1×/3×/10× kaufen, sofort schlüpfen
-- mit Öffnen-Animation ──
local function fillEggShop(money)
	local discount = attr("EggDiscount", 0)
	local offer, nextAt = SpawnData.Eggs(EggData)
	local function timerText() return "🥚 Neue Eier in " .. mmss(math.max(0, nextAt - os.time())) .. " · " .. GameUI.Format(money) .. " Moneten" end
	windows.shop.sub.Text = timerText()
	windows.shop.tick = function()
		if os.time() >= nextAt then GameUI.Refresh("shop") return end
		windows.shop.sub.Text = timerText()
	end
	if ui.autoHatch == nil then ui.autoHatch = true end
	ui.eggIndex = math.clamp(ui.eggIndex or 1, 1, #offer)
	local stage = shopStage()
	local slide = new("Frame", { Name = "Folie", Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, Parent = stage })
	local function show(dir)
		for _, ch in ipairs(slide:GetChildren()) do ch:Destroy() end
		local egg = offer[ui.eggIndex]
		-- links: Ei in 3D auf einem Lichtkranz, darunter Name und Seltenheit
		local left = new("Frame", { Name = "Ei", Size = UDim2.new(0.46, 0, 1, 0), BackgroundTransparency = 1, Parent = slide })
		local halo = new("Frame", { Name = "Kranz", Size = UDim2.new(0, 230, 0, 230), Position = UDim2.new(0.5, 0, 0, 132), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = egg.Glow, BackgroundTransparency = 0.35, Parent = left }, {
			corner(R.Round),
			new("UIGradient", { Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.1), NumberSequenceKeypoint.new(0.6, 0.7), NumberSequenceKeypoint.new(1, 1) }) }),
		})
		if not Juice.calm() then TweenService:Create(halo, TweenInfo.new(1.6, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { Size = UDim2.new(0, 250, 0, 250) }):Play() end
		-- Strahlen hinter dem Ei
		for k = 0, 5 do
			new("Frame", { Size = UDim2.new(0, 6, 0, 250), Position = UDim2.new(0.5, 0, 0, 132), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = k * 30, BackgroundColor3 = egg.Glow, BackgroundTransparency = 0.8, BorderSizePixel = 0, Parent = left })
		end
		local selPet = ui.eggPet and PetData.ById[ui.eggPet]
		if selPet and selPet.Egg ~= egg.Id then selPet, ui.eggPet = nil, nil end
		if selPet then
			-- Haustier-Vorschau (Tier in der Liste angetippt)
			halo.BackgroundColor3 = selPet.Glow
			petView(left, selPet, UDim2.new(0, 230, 0, 230), UDim2.new(0.5, 0, 0, 16))
			label({ Size = UDim2.new(1, 0, 0, 32), Position = UDim2.new(0, 0, 0, 252), Text = selPet.Name, Font = FONT, TextSize = T.Title, TextColor3 = selPet.Glow:Lerp(Color3.new(1, 1, 1), 0.4), TextStrokeTransparency = 0.5, Parent = left })
			label({ Size = UDim2.new(1, 0, 0, 18), Position = UDim2.new(0, 0, 0, 284), Text = selPet.Rarity .. "  ·  " .. pct(selPet.Chance) .. " aus dem " .. egg.Name, TextSize = T.Small, TextColor3 = selPet.Glow, Parent = left })
			local back = new("TextButton", { Name = "ZumEi", Size = UDim2.new(0, 130, 0, 30), Position = UDim2.new(0.5, 0, 0, 0), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = Color3.fromRGB(60, 44, 30), Text = "↩ Zurück zum Ei", Font = BODY, TextSize = T.Small, TextColor3 = C.cream, ZIndex = 4, Parent = left }, { corner(R.Round), stroke(egg.Glow, 1) })
			pressable(back, function() ui.eggPet = nil show(nil) end)
		else
			GameUI.EggView(left, egg, UDim2.new(0, 230, 0, 230), UDim2.new(0.5, 0, 0, 16), 1.0, 30)
			label({ Size = UDim2.new(1, 0, 0, 32), Position = UDim2.new(0, 0, 0, 252), Text = egg.Name, Font = FONT, TextSize = T.Title, TextColor3 = egg.Glow:Lerp(Color3.new(1, 1, 1), 0.6), TextStrokeTransparency = 0.5, Parent = left })
			label({ Size = UDim2.new(1, 0, 0, 18), Position = UDim2.new(0, 0, 0, 284), Text = egg.RankName .. "  ·  im Inventar: " .. attr("Egg_" .. egg.Id, 0), TextSize = T.Small, TextColor3 = egg.Glow, Parent = left })
		end
		stageDots(left, UDim2.new(0.5, 0, 0, 310), #offer, ui.eggIndex, egg.Glow)
		-- rechts: Chancen-Liste
		local right = new("Frame", { Name = "Chancen", Size = UDim2.new(0.52, 0, 1, 0), Position = UDim2.new(0.48, 0, 0, 0), BackgroundColor3 = Color3.fromRGB(255, 240, 210), BackgroundTransparency = 0.9, Parent = slide }, {
			corner(R.L), stroke(egg.Glow, 2),
		})
		label({ Size = UDim2.new(1, -24, 0, 24), Position = UDim2.new(0, 12, 0, 8), Text = "Was schlüpft?", Font = FONT, TextSize = T.Large, TextXAlignment = Enum.TextXAlignment.Left, Parent = right })
		label({ Size = UDim2.new(0.5, 0, 0, 24), Position = UDim2.new(1, -12, 0, 8), AnchorPoint = Vector2.new(1, 0), Text = "Tier antippen = ansehen", TextSize = T.Tiny, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Right, Parent = right })
		local pets = {}
		for _, p in ipairs(PetData.ByEgg[egg.Id] or {}) do table.insert(pets, p) end
		table.sort(pets, function(a, b) return a.Chance > b.Chance end)
		local rowH = math.min(22, math.floor(190 / math.max(#pets, 1)))
		for i, p in ipairs(pets) do
			local y = 36 + (i - 1) * rowH
			local on = ui.eggPet == p.Id
			local row = new("TextButton", { Name = p.Id, Size = UDim2.new(1, -16, 0, rowH - 2), Position = UDim2.new(0, 8, 0, y + 1), BackgroundColor3 = p.Glow, BackgroundTransparency = on and 0.6 or 1, Text = "", AutoButtonColor = false, Parent = right }, { corner(R.S) })
			-- Chance als Balken hinter der Zeile; seltene Tiere leuchten
			local bar = new("Frame", { Name = "Balken", Size = UDim2.new(chanceWidth(p.Chance) * 0.62, 0, 1, -6), Position = UDim2.new(0, 22, 0, 3), BackgroundColor3 = p.Glow, BackgroundTransparency = p.Epic and 0.45 or 0.72, BorderSizePixel = 0, Parent = row }, { corner(R.S) })
			if p.Epic then
				stroke(p.Glow, 1).Parent = bar
				shine(bar, 2.5 + i * 0.3, 14)
			end
			new("Frame", { Size = UDim2.new(0, 10, 0, 10), Position = UDim2.new(0, 6, 0.5, -5), BackgroundColor3 = p.Glow, Parent = row }, { corner(R.Round) })
			label({ Size = UDim2.new(0.5, 0, 1, 0), Position = UDim2.new(0, 26, 0, 0), Text = p.Name, TextSize = T.Small, TextXAlignment = Enum.TextXAlignment.Left, TextColor3 = p.Epic and p.Glow:Lerp(Color3.new(1, 1, 1), 0.3) or C.ink, TextStrokeTransparency = p.Epic and 0.6 or 1, Parent = row })
			label({ Size = UDim2.new(0.25, 0, 1, 0), Position = UDim2.new(0.52, 0, 0, 0), Text = p.Rarity, TextSize = T.Tiny, TextXAlignment = Enum.TextXAlignment.Left, TextColor3 = p.Glow, Parent = row })
			label({ Size = UDim2.new(0.2, 0, 1, 0), Position = UDim2.new(1, -6, 0, 0), AnchorPoint = Vector2.new(1, 0), Text = (pct(p.Chance)), TextSize = T.Small, Font = MONO, TextXAlignment = Enum.TextXAlignment.Right, Parent = row })
			pressable(row, function()
				ui.eggPet = ui.eggPet ~= p.Id and p.Id or nil
				show(nil)
			end)
		end
		if #pets == 0 then
			label({ Size = UDim2.new(1, -24, 0, 40), Position = UDim2.new(0, 12, 0, 40), Text = "Aus diesem Ei schlüpft noch nichts.", TextSize = T.Small, TextColor3 = C.muted, Parent = right })
		end
		-- Schalter „Sofort schlüpfen“
		local tog = new("TextButton", { Name = "SofortSchluepfen", Size = UDim2.new(1, -24, 0, 30), Position = UDim2.new(0, 12, 1, -90), BackgroundTransparency = 1, Text = "", Parent = right })
		local boxF = new("Frame", { Size = UDim2.new(0, 24, 0, 24), Position = UDim2.new(0, 0, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), BackgroundColor3 = ui.autoHatch and C.green or C.line, Parent = tog }, { corner(R.S), stroke(C.ink, 1) })
		label({ Size = UDim2.new(1, 0, 1, 0), Text = ui.autoHatch and "✓" or "", Font = FONT, TextSize = T.Body, Parent = boxF })
		label({ Size = UDim2.new(1, -34, 1, 0), Position = UDim2.new(0, 34, 0, 0), Text = "Gleich öffnen (nacheinander, mit Überspringen)", TextSize = T.Small, TextXAlignment = Enum.TextXAlignment.Left, Parent = tog })
		pressable(tog, function()
			ui.autoHatch = not ui.autoHatch
			show(nil)
		end)
		-- Kaufen: 1×, 3×, 10× (Robux-Eier mit einem Knopf)
		local buttons = new("Frame", { Name = "Kaufen", Size = UDim2.new(1, -24, 0, 46), Position = UDim2.new(0, 12, 1, -54), BackgroundTransparency = 1, Parent = right }, {
			new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
		})
		local function buy(n)
			-- welche Tiere schon in der Sammlung sind (für „NEU“)
			local before = {}
			local okP, owned = pcall(function() return HttpService:JSONDecode(attr("Pets", "[]")) end)
			if okP and type(owned) == "table" then for _, p in ipairs(owned) do before[p.Id] = true end end
			local ok, text = options.Invoke("buyEgg", egg.Id, n)
			if not ok or not ui.autoHatch then result(ok, text) return end
			local list = {}
			for _ = 1, n do
				local hok, _, petId = options.Invoke("hatch", egg.Id)
				local pet = hok and PetData.ById[petId]
				if pet then
					table.insert(list, { Pet = pet, New = not before[pet.Id] })
					before[pet.Id] = true
				end
			end
			if #list == 0 then result(ok, text) return end
			if #list == 1 then
				local e = list[1]
				ui.eggOpenFx(e.Pet.Id, function()
					result(true, e.Pet.Name .. " ist geschlüpft!" .. (e.New and " Neu in deiner Sammlung!" or ""), egg.Glow, "Geschlüpft!")
					if GameUI.PetReveal then GameUI.PetReveal(e.Pet.Id) end
				end)
				return
			end
			-- 3×/10×: Eier öffnen sich nacheinander (schneller), „Überspringen“ springt zur Ergebnis-Karte
			local body = windows.shop.body
			local i, skipped = 0, false
			local skip = new("TextButton", { Name = "Ueberspringen", Size = UDim2.new(0, 170, 0, 38), Position = UDim2.new(0.23, 0, 1, -48), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = C.gold, Text = "Überspringen ⏭", Font = FONT, TextSize = T.Body, TextColor3 = C.goldInk, ZIndex = 30, Parent = body }, { corner(R.Round), stroke(C.goldInk, 2) })
			local counter = label({ Name = "Zaehler", Size = UDim2.new(0, 170, 0, 26), Position = UDim2.new(0.23, 0, 0, 6), AnchorPoint = Vector2.new(0.5, 0), Text = "", Font = FONT, TextSize = T.Large, TextStrokeTransparency = 0.4, ZIndex = 30, Parent = body })
			local function finish()
				if skip.Parent then skip:Destroy() end
				if counter.Parent then counter:Destroy() end
				local o = body:FindFirstChild("Oeffnen")
				if o then o:Destroy() end
				eggResults(list, egg)
			end
			local function nextOne()
				if skipped then return end
				i = i + 1
				if i > #list then finish() return end
				counter.Text = "Ei " .. i .. " / " .. #list
				ui.eggOpenFx(list[i].Pet.Id, nil, { Scale = 0.55, OnEnd = nextOne })
			end
			pressable(skip, function()
				skipped = true
				finish()
			end)
			nextOne()
		end
		-- Öffnen-Animation im Fenster: Ei wackelt, Risse, Lichtblitz, das Tier springt heraus
		ui.eggOpenFx = function(petId, done, opts)
			opts = opts or {}
			local pet = PetData.ById[petId or ""]
			if not pet or Juice.calm() or not slide.Parent then
				if done then done() end
				if opts.OnEnd then task.defer(opts.OnEnd) end
				return
			end
			local k = opts.Scale or 1
			left.Visible = false
			local prev = windows.shop.body:FindFirstChild("Oeffnen")
			if prev then prev:Destroy() end
			-- am Fensterinhalt (nicht an der Folie): der Kauf baut das Fenster neu, die Animation läuft weiter
			local fx = new("Frame", { Name = "Oeffnen", Size = UDim2.new(0.46, 0, 1, 0), BackgroundColor3 = SHOP_LOOK.eier.Mid, ZIndex = 5, Parent = windows.shop.body }, { corner(R.L) })
			local glow = new("Frame", { Size = UDim2.new(0, 230, 0, 230), Position = UDim2.new(0.5, 0, 0, 132), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = egg.Glow, BackgroundTransparency = 0.3, ZIndex = 5, Parent = fx }, {
				corner(R.Round), new("UIGradient", { Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.1), NumberSequenceKeypoint.new(1, 1) }) }),
			})
			local vf = GameUI.EggView(fx, egg, UDim2.new(0, 230, 0, 230), UDim2.new(0.5, 0, 0, 16), 1.0)
			vf.ZIndex = 6
			-- Ablauf über zeitversetzte Tweens: wackeln (0–0,9 s), Risse (0,9–1,3 s), Lichtblitz (1,5 s), Tier springt
			-- heraus (ab 1,55 s), nach 4,5 s ist alles wieder weg
			local function tw(obj, time, props, delay, style, dir, rep, rev)
				TweenService:Create(obj, TweenInfo.new(time * k, style or Enum.EasingStyle.Quad, dir or Enum.EasingDirection.Out, rep or 0, rev or false, (delay or 0) * k), props):Play()
			end
			vf.Position = UDim2.new(0.5, -6, 0, 16)
			tw(vf, 0.06, { Position = UDim2.new(0.5, 6, 0, 16) }, 0, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, 13, true)
			tw(glow, 0.9, { Size = UDim2.new(0, 300, 0, 300) }, 0)
			for k = 1, 6 do
				local crack = new("Frame", { Size = UDim2.new(0, 4, 0, 40 + k * 8), Position = UDim2.new(0.5, (k - 3.5) * 18, 0, 70 + (k % 3) * 24), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = (k % 2 == 0 and 25 or -25) + k * 7, BackgroundColor3 = Color3.fromRGB(255, 250, 220), BackgroundTransparency = 1, BorderSizePixel = 0, ZIndex = 7, Parent = fx })
				tw(crack, 0.1, { BackgroundTransparency = 0 }, 0.9 + k * 0.06)
				tw(crack, 0.1, { BackgroundTransparency = 1 }, 1.5)
			end
			tw(vf, 0.1, vf:IsA("ViewportFrame") and { ImageTransparency = 1 } or { BackgroundTransparency = 1 }, 1.5)
			local flashF = new("Frame", { Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 1, ZIndex = 9, Parent = fx }, { corner(R.L) })
			tw(flashF, 0.08, { BackgroundTransparency = 0 }, 1.45)
			tw(flashF, 0.6, { BackgroundTransparency = 1 }, 1.55)
			tw(glow, 0.3, { BackgroundColor3 = pet.Glow }, 1.5)
			local rays = new("Frame", { Size = UDim2.new(0, 10, 0, 10), Position = UDim2.new(0.5, 0, 0, 132), BackgroundTransparency = 1, ZIndex = 5, Parent = fx })
			for k = 0, 7 do
				local ray = new("Frame", { Size = UDim2.new(0, 10, 0, 300), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = k * 22.5, BackgroundColor3 = pet.Glow, BackgroundTransparency = 1, BorderSizePixel = 0, ZIndex = 5, Parent = rays })
				tw(ray, 0.3, { BackgroundTransparency = 0.7 }, 1.55)
			end
			tw(rays, 4, { Rotation = 140 }, 1.55, Enum.EasingStyle.Linear)
			local pv = petView(fx, pet, UDim2.new(0, 0, 0, 0), UDim2.new(0.5, 0, 0, 132))
			pv.ZIndex = 6
			tw(pv, 0.5, { Size = UDim2.new(0, 240, 0, 240), Position = UDim2.new(0.5, 0, 0, 12) }, 1.55, Enum.EasingStyle.Back)
			local name = label({ Size = UDim2.new(1, 0, 0, 32), Position = UDim2.new(0, 0, 0, 252), Text = pet.Name, Font = FONT, TextSize = T.Title, TextColor3 = pet.Glow:Lerp(Color3.new(1, 1, 1), 0.4), TextStrokeTransparency = 1, TextTransparency = 1, ZIndex = 8, Parent = fx })
			local rar = label({ Size = UDim2.new(1, 0, 0, 20), Position = UDim2.new(0, 0, 0, 286), Text = string.upper(pet.Rarity) .. "!", Font = FONT, TextSize = T.Large, TextColor3 = pet.Glow, TextTransparency = 1, ZIndex = 8, Parent = fx })
			tw(name, 0.3, { TextTransparency = 0, TextStrokeTransparency = 0.4 }, 1.8)
			tw(rar, 0.3, { TextTransparency = 0 }, 1.9)
			if done then task.delay(1.6 * k, done) end
			task.delay(4.5 * k, function()
				if fx.Parent then fx:Destroy() end
				if opts.OnEnd then opts.OnEnd() else GameUI.Refresh("shop") end
			end)
		end
		if egg.Price and egg.Price.Currency == "Coins" then
			local price = math.floor(egg.Price.Amount * (1 - discount / 100) + 0.5)
			for k, n in ipairs({ 1, 3, 10 }) do
				local hold = new("Frame", { Size = UDim2.new(1 / 3, -6, 1, 0), BackgroundTransparency = 1, LayoutOrder = k, Parent = buttons })
				local b = actionButton(hold, n .. "× · " .. GameUI.Format(price * n), k == 3 and Color3.fromRGB(230, 150, 40) or C.green, money >= price * n, function() buy(n) end)
				b.Size, b.Position = UDim2.new(1, 0, 1, 0), UDim2.new(0, 0, 0, 0)
			end
		elseif egg.Price then
			local hold = new("Frame", { Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, Parent = buttons })
			local b = actionButton(hold, "R$ " .. egg.Price.Amount, C.green, true, function() result(options.Invoke("robux", egg.Id)) end)
			b.Size, b.Position = UDim2.new(1, 0, 1, 0), UDim2.new(0, 0, 0, 0)
		end
		slideIn(left, dir)
	end
	stageArrows(stage, 132, function(side)
		ui.eggIndex = (ui.eggIndex - 1 + side) % #offer + 1
		ui.eggPet = nil
		show(side)
	end, C.gold, UDim2.new(0, 0, 0, 132), UDim2.new(0.46, 0, 0, 132))
	show(nil)
	GameUI.ShopFx.EggOpen = function(petId) if ui.eggOpenFx and windows.shop.tab == "eier" then ui.eggOpenFx(petId) end end
end

-- Kolben aus Frames mit Flüssigkeit und aufsteigenden Blasen (Boost-Labor)
local function flask(parent, color, iconName, y)
	local f = new("Frame", { Name = "Kolben", Size = UDim2.new(0, 96, 0, 104), Position = UDim2.new(0.5, 0, 0, y), AnchorPoint = Vector2.new(0.5, 0), BackgroundTransparency = 1, Parent = parent })
	new("Frame", { Name = "Hals", Size = UDim2.new(0, 26, 0, 30), Position = UDim2.new(0.5, 0, 0, 4), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = Color3.fromRGB(220, 255, 240), BackgroundTransparency = 0.55, Parent = f }, { corner(R.S), stroke(Color3.fromRGB(220, 255, 240), 2) })
	new("Frame", { Name = "Korken", Size = UDim2.new(0, 30, 0, 12), Position = UDim2.new(0.5, 0, 0, 0), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = Color3.fromRGB(170, 120, 74), Parent = f }, { corner(R.S) })
	local bulb = new("Frame", { Name = "Bauch", Size = UDim2.new(0, 80, 0, 72), Position = UDim2.new(0.5, 0, 1, 0), AnchorPoint = Vector2.new(0.5, 1), BackgroundColor3 = Color3.new(1, 1, 1), ClipsDescendants = true, Parent = f }, {
		corner(R.Round), stroke(Color3.fromRGB(220, 255, 240), 3),
		new("UIGradient", { Rotation = 90, Color = ColorSequence.new(color:Lerp(Color3.new(1, 1, 1), 0.5), color:Lerp(Color3.new(0, 0, 0), 0.25)) }),
	})
	icon(iconName, { Size = UDim2.new(0, 36, 0, 36), Position = UDim2.new(0.5, 0, 0.55, 0), AnchorPoint = Vector2.new(0.5, 0.5), Parent = bulb })
	new("Frame", { Name = "Glanz", Size = UDim2.new(0, 12, 0, 26), Position = UDim2.new(0.22, 0, 0.2, 0), BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.5, Parent = bulb }, { corner(R.Round) })
	for i = 1, 4 do
		local b = new("Frame", { Size = UDim2.new(0, 5 + i % 2 * 3, 0, 5 + i % 2 * 3), Position = UDim2.new(0.25 + i * 0.13, 0, 1, 0), BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.35, Parent = bulb }, { corner(R.Round) })
		if not Juice.calm() then
			TweenService:Create(b, TweenInfo.new(1.4 + i * 0.3, Enum.EasingStyle.Sine, Enum.EasingDirection.Out, -1, false, i * 0.25), { Position = UDim2.new(0.25 + i * 0.13, 0, 0, -6), BackgroundTransparency = 1 }):Play()
		end
	end
	return f
end

-- ── Boost-Labor: Kolben-Karten, Wirkung vorher → nachher, Vorrat, Timer ──
local function fillBoostShop(list, grid, money)
	grid.CellSize = UDim2.new(0, 240, 0, 272)
	local offer, window, nextAt = SpawnData.Boosts(ShopData)
	local stockText = attr("BoostStock", "")
	windows.shop.sub.Text = "🧪 3 Boosts im Angebot, je 3 Stück · " .. GameUI.Format(money) .. " Moneten"
	-- Leiste oben: laufende Boosts mit Restzeit-Balken, rechts der Balken bis zum neuen Vorrat
	list.Position, list.Size = UDim2.new(0, -8, 0, 64), UDim2.new(1, 16, 1, -64)
	local bar = new("Frame", { Name = "Buehne", Size = UDim2.new(1, 0, 0, 56), BackgroundColor3 = Color3.fromRGB(8, 32, 26), BackgroundTransparency = 0.2, Parent = windows.shop.body }, {
		corner(R.M), stroke(Color3.fromRGB(110, 240, 170), 1),
	})
	local live = {}
	local function timeBar(parent, x, w, title, iconName, color, getLeft, total)
		local box = new("Frame", { Size = UDim2.new(0, w, 1, -12), Position = UDim2.new(0, x, 0, 6), BackgroundColor3 = Color3.fromRGB(14, 56, 44), Parent = parent }, { corner(R.S) })
		icon(iconName, { Size = UDim2.new(0, 26, 0, 26), Position = UDim2.new(0, 6, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), Parent = box })
		label({ Size = UDim2.new(1, -40, 0, 16), Position = UDim2.new(0, 38, 0, 3), Text = title, TextSize = T.Tiny, TextXAlignment = Enum.TextXAlignment.Left, Parent = box })
		local time = label({ Size = UDim2.new(0, 60, 0, 16), Position = UDim2.new(1, -6, 0, 3), AnchorPoint = Vector2.new(1, 0), Text = "", TextSize = T.Tiny, Font = MONO, TextColor3 = color, TextXAlignment = Enum.TextXAlignment.Right, Parent = box })
		local track = new("Frame", { Size = UDim2.new(1, -46, 0, 8), Position = UDim2.new(0, 38, 1, -14), BackgroundColor3 = Color3.fromRGB(30, 40, 40), Parent = box }, { corner(R.Round) })
		local fill = new("Frame", { Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = color, Parent = track }, { corner(R.Round) })
		local function update()
			local left = math.max(0, getLeft())
			time.Text = mmss(left)
			fill.Size = UDim2.new(math.clamp(left / total, 0, 1), 0, 1, 0)
		end
		update()
		table.insert(live, update)
	end
	local x, any = 8, false
	for _, b in ipairs(ShopData.Boosts) do
		local mine = attr("Boost_" .. b.Id, 0)
		local server = AdminData.ServerBoostEnds and AdminData.ServerBoostEnds(b.Id) or 0
		local ends = math.max(mine, server)
		if ends > os.time() and x < 520 then
			any = true
			timeBar(bar, x, 168, b.Name .. (server > mine and " (alle)" or ""), b.Icon, Color3.fromRGB(125, 255, 138), function() return ends - os.time() end, math.max(b.Minutes * 60, ends - os.time()))
			x = x + 176
		end
	end
	if not any then
		label({ Size = UDim2.new(0, 360, 1, 0), Position = UDim2.new(0, 14, 0, 0), Text = "Gerade läuft kein Boost.", TextSize = T.Small, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, Parent = bar })
	end
	local stockBox = new("Frame", { Size = UDim2.new(0, 230, 1, 0), Position = UDim2.new(1, 0, 0, 0), AnchorPoint = Vector2.new(1, 0), BackgroundTransparency = 1, Parent = bar })
	timeBar(stockBox, 0, 222, "Neuer Vorrat", "bolt", Color3.fromRGB(255, 215, 106), function() return nextAt - os.time() end, SpawnData.BOOST_SECONDS)
	windows.shop.tick = function()
		if os.time() >= nextAt then GameUI.Refresh("shop") return end
		for _, f in ipairs(live) do f() end
	end
	local tints = { Color3.fromRGB(125, 255, 138), Color3.fromRGB(90, 209, 255), Color3.fromRGB(176, 123, 255) }
	for i, b in ipairs(offer) do
		local tint = tints[(i - 1) % #tints + 1]
		local left = SpawnData.BOOST_STOCK - SpawnData.BoostBought(stockText, window, b.Id)
		local c = card(list, Color3.fromRGB(110, 240, 170))
		c.LayoutOrder = i
		c.BackgroundTransparency = 0.1
		new("UIScale", { Scale = 0.8, Parent = flask(c, tint, b.Icon, -10) })
		label({ Size = UDim2.new(1, 0, 0, 22), Position = UDim2.new(0, 0, 0, 82), Text = b.Name, Font = FONT, TextSize = T.Large, Parent = c })
		-- Wirkung: vorher → nachher
		if b.Effect then
			local eff = new("Frame", { Name = "Wirkung", Size = UDim2.new(1, 0, 0, 24), Position = UDim2.new(0, 0, 0, 106), BackgroundColor3 = Color3.fromRGB(10, 40, 30), BackgroundTransparency = 0.2, Parent = c }, { corner(R.Round), stroke(tint, 1) })
			label({ Size = UDim2.new(0.5, -6, 1, 0), Position = UDim2.new(0, 10, 0, 0), Text = b.Effect.Stat, TextSize = T.Small, TextXAlignment = Enum.TextXAlignment.Left, TextColor3 = C.muted, Parent = eff })
			label({ Size = UDim2.new(0.5, -10, 1, 0), Position = UDim2.new(0.5, 0, 0, 0), Text = b.Effect.From .. "  →  " .. b.Effect.To, Font = FONT, TextSize = T.Body, TextXAlignment = Enum.TextXAlignment.Right, TextColor3 = tint, Parent = eff })
		end
		label({ Size = UDim2.new(1, 0, 0, 28), Position = UDim2.new(0, 0, 0, 132), Text = b.Text, TextSize = T.Tiny, TextColor3 = C.muted, TextWrapped = true, Font = TEXT, Parent = c })
		local active = attr("Boost_" .. b.Id, 0) - os.time()
		label({ Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 0, 160), Text = "⏱ " .. b.Minutes .. " Minuten" .. (active > 0 and (" · aktiv noch " .. mmss(active)) or ""), TextSize = T.Tiny, TextColor3 = active > 0 and C.green or C.muted, Font = MONO, Parent = c })
		for k = 1, SpawnData.BOOST_STOCK do
			new("Frame", { Size = UDim2.new(0, 14, 0, 14), Position = UDim2.new(0.5, (k - 2) * 20, 0, 178), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = k <= left and tint or C.line, Parent = c }, { corner(R.Round) })
		end
		label({ Size = UDim2.new(1, 0, 0, 14), Position = UDim2.new(0, 0, 0, 192), Text = left > 0 and ("Vorrat: " .. left .. " / " .. SpawnData.BOOST_STOCK) or "Ausverkauft", TextSize = T.Tiny, TextColor3 = left > 0 and C.ink or C.red, Parent = c })
		actionButton(c, left > 0 and ((active > 0 and "Verlängern · " or "Kaufen · ") .. GameUI.Format(b.Price)) or "Ausverkauft", Color3.fromRGB(30, 170, 110), left > 0 and money >= b.Price, function()
			result(options.Invoke("buyBoost", b.Id))
		end)
		if left <= 0 then
			-- Stempel „Ausverkauft“ schräg über der Karte
			new("Frame", { Name = "Abdunkeln", Size = UDim2.new(1, 24, 1, 24), Position = UDim2.new(0, -12, 0, -12), BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 0.45, ZIndex = 4, Parent = c }, { corner(R.M) })
			new("TextLabel", { Name = "Stempel", Size = UDim2.new(0, 190, 0, 46), Position = UDim2.new(0.5, 0, 0.42, 0), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = -16, BackgroundColor3 = Color3.fromRGB(60, 10, 14), BackgroundTransparency = 0.25, Text = "AUSVERKAUFT", Font = FONT, TextSize = T.Large, TextColor3 = Color3.fromRGB(255, 90, 90), ZIndex = 5, Parent = c }, { corner(R.S), stroke(Color3.fromRGB(255, 90, 90), 3) })
		end
	end
end

-- Figur mit Aura in einem ViewportFrame: AuraFx baut die echte Aura (Teile, Ringe, Licht; Funken zeigt ein
-- ViewportFrame nicht), sie bewegt sich jedes Bild mit. Ohne AuraFx: Figur mit Lichtringen in den Aura-Farben.
local function auraPreview(parent, aura, props)
	local vf = new("ViewportFrame", { Name = "AuraVorschau", BackgroundTransparency = 1, Ambient = Color3.fromRGB(170, 160, 200), LightColor = Color3.fromRGB(255, 245, 230), LightDirection = Vector3.new(-0.4, -1, -0.6), Parent = parent })
	for k, v in pairs(props) do vf[k] = v end
	local cam = Instance.new("Camera")
	cam.FieldOfView = 34
	cam.Parent = vf
	vf.CurrentCamera = cam
	local rootCF = CFrame.new(0, 3, 0)
	local ok, AuraFx = pcall(function() return require(root:FindFirstChild("AuraFx")) end)
	if not ok then AuraFx = nil end
	local figure
	if AuraFx then
		local okD, m = pcall(AuraFx.BuildDummy, rootCF, vf)
		if okD then figure = m end
	end
	if not figure then
		figure = Instance.new("Model")
		for _, d in ipairs({ { Vector3.new(2, 2, 1), Vector3.new(0, 3, 0) }, { Vector3.new(1.6, 1.4, 1.2), Vector3.new(0, 4.7, 0) }, { Vector3.new(1, 2, 1), Vector3.new(-0.5, 1, 0) }, { Vector3.new(1, 2, 1), Vector3.new(0.5, 1, 0) } }) do
			local p = Instance.new("Part")
			p.Size, p.CFrame, p.Anchored, p.Color = d[1], CFrame.new(d[2]), true, Color3.fromRGB(242, 200, 160)
			p.Parent = figure
		end
		figure.Parent = vf
	end
	-- Sockel
	local base = Instance.new("Part")
	base.Shape, base.Anchored = Enum.PartType.Cylinder, true
	base.Size, base.CFrame = Vector3.new(0.4, 6, 6), CFrame.new(0, -0.2, 0) * CFrame.Angles(0, 0, math.rad(90))
	base.Color, base.Material = Color3.fromRGB(70, 46, 120), Enum.Material.SmoothPlastic
	base.Parent = vf
	local handle
	if AuraFx then
		local okB, h = pcall(AuraFx.Build, aura, vf)
		if okB then handle = h end
	end
	local rings = {}
	if not handle then
		for i, col in ipairs(aura.Look.Colors) do
			for k = 0, 9 do
				local p = Instance.new("Part")
				p.Size, p.Anchored, p.Color, p.Material = Vector3.new(0.5, 0.2, 0.3), true, col, Enum.Material.Neon
				p.Parent = vf
				table.insert(rings, { Part = p, I = i, K = k })
			end
		end
	end
	cam.CFrame = CFrame.lookAt(Vector3.new(0, 4.2, -13.5), Vector3.new(0, 3, 0))
	local t0 = os.clock()
	local function step()
		local t = os.clock() - t0
		local spin = CFrame.new(0, 3, 0) * CFrame.Angles(0, t * 0.6, 0)
		if handle then
			for _, update in ipairs(handle.Updaters) do pcall(update, t) end
			for _, mover in ipairs(handle.Movers) do
				local okM, part, offset = pcall(mover, t)
				if okM and part then
					for i, p in ipairs(handle.Parts) do if p == part then handle.Offsets[i] = offset end end
				end
			end
			for i, p in ipairs(handle.Parts) do p.CFrame = spin * handle.Offsets[i] end
		else
			for _, r in ipairs(rings) do
				local a = r.K / 10 * math.pi * 2 + t * (0.8 + r.I * 0.3)
				local rad = 2.2 + r.I * 0.4
				r.Part.CFrame = CFrame.new(math.cos(a) * rad, 0.8 + r.I * 1.3 + math.sin(t * 2 + r.K) * 0.2, math.sin(a) * rad) * CFrame.Angles(0, -a, 0)
			end
		end
	end
	step()
	if not Juice.calm() then
		local con
		con = RunService.RenderStepped:Connect(function()
			if not vf.Parent then con:Disconnect() return end
			step()
		end)
	end
	return vf
end

-- Aura anprobieren: 10 Sekunden an der eigenen Figur in der Welt (nur du siehst sie), danach wieder der Tempel
function GameUI.TryAura(id)
	local aura = AuraData.ById[id]
	local char = player.Character
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	local okA, AuraFx = pcall(function() return require(root:FindFirstChild("AuraFx")) end)
	if not aura or not hrp or not okA or not AuraFx then
		GameUI.Toast("Anprobieren geht gerade nicht", C.red)
		return
	end
	if ui.tryAura then ui.tryAura() end
	GameUI.Close("shop")
	local okB, handle = pcall(AuraFx.Build, aura, workspace)
	if not okB then return end
	local t0 = os.clock()
	local con
	local function stop()
		if con then con:Disconnect() end
		pcall(AuraFx.Destroy, handle)
		if ui.tryAura == stop then ui.tryAura = nil end
	end
	ui.tryAura = stop
	con = RunService.RenderStepped:Connect(function()
		if not hrp.Parent then stop() return end
		AuraFx.Step(handle, hrp.CFrame, os.clock() - t0)
	end)
	local r = AuraData.RarityById[aura.Rarity]
	GameUI.Toast("Anprobe: " .. aura.Name .. " – 10 Sekunden", r and r.Color or C.gold)
	task.delay(10, function()
		if ui.tryAura == stop then
			stop()
			GameUI.Open("shop", "auras")
		end
	end)
end

-- Kauf-Zeremonie: eine Lichtsäule steigt um die Figur auf, Lichtkugeln kreisen ein und legen sich um sie
function GameUI.AuraCeremony(id)
	local aura = AuraData.ById[id]
	local char = player.Character
	local hrp = char and char:FindFirstChild("HumanoidRootPart")
	if not aura or not hrp or Juice.calm() then return end
	if ui.tryAura then ui.tryAura() end
	GameUI.Close("shop")
	local col = aura.Look.Colors[1]
	local feet = hrp.Position - Vector3.new(0, 3, 0)
	local function part(props)
		local p = Instance.new("Part")
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
		p.Material = Enum.Material.Neon
		for k, v in pairs(props) do p[k] = v end
		p.Parent = workspace
		return p
	end
	local pillar = part({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(0.2, 7, 7), Color = col, Transparency = 0.35, CFrame = CFrame.new(feet) * CFrame.Angles(0, 0, math.rad(90)) })
	TweenService:Create(pillar, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { Size = Vector3.new(26, 7, 7), CFrame = CFrame.new(feet + Vector3.new(0, 13, 0)) * CFrame.Angles(0, 0, math.rad(90)) }):Play()
	TweenService:Create(pillar, TweenInfo.new(1, Enum.EasingStyle.Quad, Enum.EasingDirection.In, 0, false, 0.9), { Size = Vector3.new(26, 2.5, 2.5), Transparency = 1 }):Play()
	for i = 1, 12 do
		local a = i / 12 * math.pi * 2
		local c = aura.Look.Colors[(i - 1) % #aura.Look.Colors + 1]
		local orb = part({ Shape = Enum.PartType.Ball, Size = Vector3.new(0.9, 0.9, 0.9), Color = c, CFrame = CFrame.new(feet + Vector3.new(math.cos(a) * 9, 10, math.sin(a) * 9)) })
		TweenService:Create(orb, TweenInfo.new(1.1, Enum.EasingStyle.Back, Enum.EasingDirection.In, 0, false, 0.5 + i * 0.03), { CFrame = CFrame.new(feet + Vector3.new(math.cos(a + 2) * 1.6, 3, math.sin(a + 2) * 1.6)), Size = Vector3.new(0.3, 0.3, 0.3) }):Play()
		TweenService:Create(orb, TweenInfo.new(0.4, Enum.EasingStyle.Quad, Enum.EasingDirection.Out, 0, false, 1.7), { Transparency = 1 }):Play()
		task.delay(2.4, function() orb:Destroy() end)
	end
	local ring = part({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(0.15, 2, 2), Color = col, Transparency = 0.2, CFrame = CFrame.new(feet + Vector3.new(0, 0.1, 0)) * CFrame.Angles(0, 0, math.rad(90)) })
	TweenService:Create(ring, TweenInfo.new(1.2, Enum.EasingStyle.Quad, Enum.EasingDirection.Out, 0, false, 1.4), { Size = Vector3.new(0.15, 22, 22), Transparency = 1 }):Play()
	task.delay(2.8, function() pillar:Destroy() ring:Destroy() end)
	local r = AuraData.RarityById[aura.Rarity]
	task.delay(1.6, function() GameUI.Toast("✨ " .. aura.Name .. " gehört dir und ist angelegt!", r and r.Color or col) end)
end

-- ── Aura-Tempel: links eine Figur mit der gewählten Aura, rechts alle Auras zum Antippen ──
local function fillAuraShop(list, grid, money)
	local owned = AuraData.ParseOwned(attr("OwnedAuras", ""))
	local equipped = attr("Aura", "")
	local count = 0
	for _ in pairs(owned) do count = count + 1 end
	windows.shop.sub.Text = "✨ " .. count .. " von " .. #AuraData.Auras .. " Auras · " .. GameUI.Format(money) .. " Moneten"
	if not (ui.auraSel and AuraData.ById and AuraData.ById[ui.auraSel]) then
		ui.auraSel = equipped ~= "" and equipped or AuraData.Auras[1].Id
	end
	local sel
	for _, a in ipairs(AuraData.Auras) do if a.Id == ui.auraSel then sel = a end end
	sel = sel or AuraData.Auras[1]
	local stage = shopStage()
	local r = AuraData.RarityById[sel.Rarity]
	-- links: Vorschau
	local left = new("Frame", { Name = "Vorschau", Size = UDim2.new(0.38, 0, 1, 0), BackgroundColor3 = Color3.new(1, 1, 1), Parent = stage }, {
		corner(R.L), stroke(r.Color, 2),
		new("UIGradient", { Rotation = 90, Color = ColorSequence.new(Color3.fromRGB(40, 22, 96), Color3.fromRGB(6, 4, 22)) }),
	})
	left.ClipsDescendants = true
	-- Galaxie hinter der Figur: Spirale aus Lichtpunkten, dreht sich langsam
	local spiral = new("Frame", { Name = "Spirale", Size = UDim2.new(0, 10, 0, 10), Position = UDim2.new(0.5, 0, 0, 130), BackgroundTransparency = 1, Parent = left })
	for arm = 0, 1 do
		for i = 0, 17 do
			local t = i / 18
			local a = arm * math.pi + t * 4.4
			local r = 18 + t * 150
			new("Frame", { Size = UDim2.new(0, 7 - t * 4, 0, 7 - t * 4), Position = UDim2.new(0, math.cos(a) * r, 0, math.sin(a) * r * 0.45), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = ({ Color3.fromRGB(200, 140, 255), Color3.fromRGB(120, 200, 255), Color3.fromRGB(255, 140, 220) })[(i + arm) % 3 + 1], BackgroundTransparency = 0.25 + t * 0.4, BorderSizePixel = 0, Parent = spiral }, { corner(R.Round) })
		end
	end
	if not Juice.calm() then TweenService:Create(spiral, TweenInfo.new(30, Enum.EasingStyle.Linear, Enum.EasingDirection.In, -1), { Rotation = 360 }):Play() end
	new("Frame", { Name = "Schein", Size = UDim2.new(0, 220, 0, 220), Position = UDim2.new(0.5, 0, 0, 120), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = sel.Look.Colors[1], BackgroundTransparency = 0.5, Parent = left }, {
		corner(R.Round), new("UIGradient", { Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.2), NumberSequenceKeypoint.new(1, 1) }) }),
	})
	auraPreview(left, sel, { Size = UDim2.new(1, -16, 1, -120), Position = UDim2.new(0, 8, 0, 4) })
	label({ Size = UDim2.new(1, -20, 0, 30), Position = UDim2.new(0, 10, 1, -114), Text = sel.Name, Font = FONT, TextSize = T.Title, TextColor3 = sel.Look.Colors[1]:Lerp(Color3.new(1, 1, 1), 0.45), TextStrokeTransparency = 0.5, Parent = left })
	label({ Size = UDim2.new(1, -20, 0, 18), Position = UDim2.new(0, 10, 1, -82), Text = r.Name .. "  ·  +" .. sel.Bonus.Value .. " % " .. (AuraData.BonusNames[sel.Bonus.Type] or ""), TextSize = T.Small, TextColor3 = r.Color, Parent = left })
	local hold = new("Frame", { Size = UDim2.new(1, -24, 0, 44), Position = UDim2.new(0, 12, 1, -54), BackgroundTransparency = 1, Parent = left })
	local b
	if equipped == sel.Id then
		b = actionButton(hold, "Ablegen", C.line, true, function() result(options.Invoke("aura", "unequip", sel.Id)) end)
	elseif owned[sel.Id] then
		b = actionButton(hold, "Anlegen", C.blue, true, function() result(options.Invoke("aura", "equip", sel.Id)) end)
	else
		-- zwei Knöpfe: erst anprobieren (10 s an dir in der Welt), dann kaufen (mit Zeremonie)
		local tryHold = new("Frame", { Size = UDim2.new(0.44, -4, 1, 0), BackgroundTransparency = 1, Parent = hold })
		local t = actionButton(tryHold, "👁 Anprobieren", Color3.fromRGB(90, 70, 150), true, function() GameUI.TryAura(sel.Id) end)
		t.Size, t.Position = UDim2.new(1, 0, 1, 0), UDim2.new(0, 0, 0, 0)
		hold = new("Frame", { Size = UDim2.new(0.56, -4, 1, 0), Position = UDim2.new(0.44, 4, 0, 0), BackgroundTransparency = 1, Parent = hold })
		b = actionButton(hold, "Kaufen · " .. GameUI.Format(sel.Price), Color3.fromRGB(150, 90, 230), money >= sel.Price, function()
			local ok, text = options.Invoke("aura", "buy", sel.Id)
			result(ok, text)
			if ok then GameUI.AuraCeremony(sel.Id) end
		end)
	end
	b.Size, b.Position = UDim2.new(1, 0, 1, 0), UDim2.new(0, 0, 0, 0)
	-- rechts: alle Auras
	local listF = new("ScrollingFrame", { Name = "Auras", Size = UDim2.new(0.6, 0, 1, 0), Position = UDim2.new(0.4, 0, 0, 0), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 6, ScrollBarImageColor3 = Color3.fromRGB(205, 160, 255), AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new(0, 0, 0, 0), Parent = stage }, {
		new("UIGridLayout", { CellSize = UDim2.new(0, 112, 0, 132), CellPadding = UDim2.new(0, 8, 0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
		new("UIPadding", { PaddingTop = UDim.new(0, 4), PaddingLeft = UDim.new(0, 4), PaddingRight = UDim.new(0, 8) }),
	})
	listF.CanvasPosition = windows.shop.keep.Auras or Vector2.new(0, 0)
	for i, a in ipairs(AuraData.Auras) do
		local ra = AuraData.RarityById[a.Rarity]
		local on = a.Id == sel.Id
		local c = new("TextButton", { Name = a.Id, BackgroundColor3 = on and Color3.fromRGB(80, 50, 130) or Color3.fromRGB(34, 22, 58), Text = "", AutoButtonColor = false, LayoutOrder = i, Parent = listF }, {
			corner(R.M), stroke(on and Color3.new(1, 1, 1) or ra.Color, on and 3 or 1.5),
		})
		local keys = {}
		for n, col in ipairs(a.Look.Colors) do
			table.insert(keys, ColorSequenceKeypoint.new(#a.Look.Colors == 1 and 0 or (n - 1) / (#a.Look.Colors - 1), col))
		end
		if #keys == 1 then table.insert(keys, ColorSequenceKeypoint.new(1, a.Look.Colors[1])) end
		local orb = new("Frame", { Size = UDim2.new(0, 54, 0, 54), Position = UDim2.new(0.5, 0, 0, 10), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = Color3.new(1, 1, 1), Parent = c }, {
			corner(R.Round), stroke(ra.Color, 2),
		})
		local g = new("UIGradient", { Rotation = 45, Color = ColorSequence.new(keys), Parent = orb })
		if on and not Juice.calm() then TweenService:Create(g, TweenInfo.new(4, Enum.EasingStyle.Linear, Enum.EasingDirection.In, -1), { Rotation = 405 }):Play() end
		label({ Size = UDim2.new(1, -6, 0, 18), Position = UDim2.new(0, 3, 0, 68), Text = a.Name, TextSize = T.Small, TextScaled = false, TextTruncate = Enum.TextTruncate.AtEnd, Parent = c })
		local state = equipped == a.Id and "✔ Angelegt" or owned[a.Id] and "Gekauft" or GameUI.Format(a.Price)
		label({ Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 0, 88), Text = ra.Name, TextSize = T.Tiny, TextColor3 = ra.Color, Parent = c })
		label({ Size = UDim2.new(1, 0, 0, 18), Position = UDim2.new(0, 0, 0, 106), Text = state, TextSize = T.Tiny, Font = MONO, TextColor3 = equipped == a.Id and C.blue or owned[a.Id] and C.green or C.goldHi, Parent = c })
		pressable(c, function()
			windows.shop.keep.Auras = listF.CanvasPosition
			ui.auraSel = a.Id
			GameUI.Refresh("shop")
		end)
	end
end

-- 3D-Tasche je Stufe (SpawnData.BagModel; dieselbe Tasche trägt die Figur am Rücken)
local function bagModel(bag)
	return SpawnData.BagModel(GemData, bag, true)
end
-- Anprobieren: Figur mit der Tasche am Rücken (wie im Spiel), schräg von hinten gezeigt
local function figureWithBag(bag)
	local m = Instance.new("Model")
	local okA, AuraFx = pcall(function() return require(root:FindFirstChild("AuraFx")) end)
	local done = false
	if okA and AuraFx then done = pcall(AuraFx.BuildDummy, CFrame.new(0, 3, 0), m) end
	if not done then
		for _, d in ipairs({ { Vector3.new(2, 2, 1), Vector3.new(0, 3, 0), Color3.fromRGB(61, 79, 120) }, { Vector3.new(1.6, 1.4, 1.2), Vector3.new(0, 4.7, 0), Color3.fromRGB(242, 200, 160) }, { Vector3.new(1, 2, 1), Vector3.new(-0.5, 1, 0), Color3.fromRGB(42, 47, 64) }, { Vector3.new(1, 2, 1), Vector3.new(0.5, 1, 0), Color3.fromRGB(42, 47, 64) }, { Vector3.new(1, 2, 1), Vector3.new(-1.5, 3, 0), Color3.fromRGB(242, 200, 160) }, { Vector3.new(1, 2, 1), Vector3.new(1.5, 3, 0), Color3.fromRGB(242, 200, 160) } }) do
			local p = Instance.new("Part")
			p.Size, p.CFrame, p.Anchored, p.Color = d[1], CFrame.new(d[2]), true, d[3]
			p.Parent = m
		end
	end
	local b = SpawnData.BagModel(GemData, bag, false)
	SpawnData.ScaleModel(b, 0.32)
	local _, size = b:GetBoundingBox()
	SpawnData.MoveModel(b, CFrame.new(0, 3.1, 0.5 + size.Z / 2))
	for _, p in ipairs(b:GetChildren()) do p.Parent = m end
	-- schräg von hinten: der Rücken (+Z) zeigt zur Kamera (−Z)
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") then p.CFrame = CFrame.Angles(0, math.rad(145), 0) * p.CFrame end
	end
	return m
end

-- Ladeninneres als 3D-Bild hinter dem Karussell (Werkstatt-Wunsch „Shop-Hintergrund verbessern“): Dielenboden,
-- Tapete mit Streifen und Holzleiste, zwei hohe Regale voller echter kleiner Taschen (alle fünf Stufen), Theke mit
-- Kasse, Fenster mit Lichtstrahl, Hängelampen, Pflanzen, runder Teppich und Podest
local function bagInterior()
	local m = Instance.new("Model")
	local function part(size, cf, color, mat, shape)
		local p = Instance.new("Part")
		p.Size, p.CFrame, p.Color, p.Anchored = size, cf, color, true
		p.Material = mat or Enum.Material.SmoothPlastic
		if shape then p.Shape = shape end
		p.Parent = m
		return p
	end
	local wood, woodD, woodL = Color3.fromRGB(150, 100, 62), Color3.fromRGB(96, 60, 34), Color3.fromRGB(196, 146, 96)
	-- Dielen
	for k = 0, 9 do part(Vector3.new(40, 0.4, 1.6), CFrame.new(0, -0.2, -3 + k * 1.6), k % 2 == 0 and woodL or woodL:Lerp(wood, 0.35), Enum.Material.WoodPlanks) end
	-- Tapete (Streifen) mit Holzleiste unten und Zierleiste oben
	for k = 0, 19 do part(Vector3.new(2, 14, 0.4), CFrame.new(-19 + k * 2, 7, 12), k % 2 == 0 and Color3.fromRGB(70, 92, 150) or Color3.fromRGB(80, 104, 164), Enum.Material.Fabric) end
	part(Vector3.new(40, 2.2, 0.5), CFrame.new(0, 1.1, 11.7), woodD, Enum.Material.Wood)
	part(Vector3.new(40, 0.4, 0.6), CFrame.new(0, 12.2, 11.6), Color3.fromRGB(220, 180, 90), Enum.Material.Metal)
	for _, x in ipairs({ -19, 19 }) do part(Vector3.new(0.4, 14, 16), CFrame.new(x, 7, 4), Color3.fromRGB(60, 78, 130), Enum.Material.Fabric) end
	-- Fenster mit Lichtstrahl
	part(Vector3.new(6, 4.5, 0.2), CFrame.new(0, 8.6, 11.7), Color3.fromRGB(170, 220, 255), Enum.Material.Neon)
	for _, d in ipairs({ { Vector3.new(6.6, 0.4, 0.5), Vector3.new(0, 11, 11.5) }, { Vector3.new(6.6, 0.4, 0.5), Vector3.new(0, 6.2, 11.5) }, { Vector3.new(0.3, 4.6, 0.5), Vector3.new(0, 8.6, 11.5) }, { Vector3.new(6, 0.3, 0.5), Vector3.new(0, 8.6, 11.5) } }) do part(d[1], CFrame.new(d[2]), woodD, Enum.Material.Wood) end
	local beam = part(Vector3.new(5, 9, 0.2), CFrame.new(0, 5, 7) * CFrame.Angles(math.rad(35), 0, 0), Color3.fromRGB(255, 240, 190), Enum.Material.Neon)
	beam.Transparency = 0.85
	-- zwei Regale mit echten kleinen Taschen aus allen Stufen
	for _, sx in ipairs({ -1, 1 }) do
		part(Vector3.new(12, 11.5, 0.4), CFrame.new(sx * 11.5, 5.8, 11.3), woodD, Enum.Material.Wood)
		for _, ex in ipairs({ -6, 6 }) do part(Vector3.new(0.5, 11.5, 2.6), CFrame.new(sx * 11.5 + ex, 5.8, 10.3), wood, Enum.Material.Wood) end
		for row = 0, 3 do
			local y = 0.9 + row * 2.8
			part(Vector3.new(12, 0.35, 2.6), CFrame.new(sx * 11.5, y, 10.3), wood, Enum.Material.Wood)
			for k = 0, 3 do
				local nr = math.clamp(1 + ((row * 4 + k + (sx > 0 and 2 or 0)) * 3) % #GemData.Bags, 1, #GemData.Bags)
				local b = SpawnData.BagModel(GemData, GemData.Bags[nr], true)
				SpawnData.ScaleModel(b, 0.36)
				local _, size = b:GetBoundingBox()
				SpawnData.MoveModel(b, CFrame.new(sx * 11.5 + (k - 1.5) * 2.6, y + 0.2 + size.Y / 2, 10.2) * CFrame.Angles(0, (k - 1.5) * 0.25, 0))
				for _, p in ipairs(b:GetChildren()) do p.Parent = m end
			end
		end
	end
	-- Theke mit Kasse rechts vorne
	part(Vector3.new(6, 3, 2.4), CFrame.new(11, 1.5, 4), wood, Enum.Material.Wood)
	part(Vector3.new(6.4, 0.3, 2.8), CFrame.new(11, 3.1, 4), woodD, Enum.Material.Wood)
	part(Vector3.new(1.6, 1.1, 1.2), CFrame.new(12.4, 3.8, 4), Color3.fromRGB(200, 160, 60), Enum.Material.Metal)
	-- Pflanzen in Töpfen
	for _, x in ipairs({ -16.5, 16.5 }) do
		part(Vector3.new(1.6, 1.6, 1.6), CFrame.new(x, 0.8, 7), Color3.fromRGB(180, 90, 60), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder).CFrame = CFrame.new(x, 0.8, 7) * CFrame.Angles(0, 0, math.rad(90))
		part(Vector3.new(2.6, 2.6, 2.6), CFrame.new(x, 2.6, 7), Color3.fromRGB(70, 150, 70), Enum.Material.Grass, Enum.PartType.Ball)
	end
	-- Hängelampen
	for _, x in ipairs({ -7, 7 }) do
		part(Vector3.new(0.1, 3, 0.1), CFrame.new(x, 12.5, 6), Color3.fromRGB(40, 40, 50))
		part(Vector3.new(1.8, 0.8, 1.8), CFrame.new(x, 10.8, 6), Color3.fromRGB(200, 160, 60), Enum.Material.Metal)
		part(Vector3.new(1, 1, 1), CFrame.new(x, 10.3, 6), Color3.fromRGB(255, 230, 160), Enum.Material.Neon, Enum.PartType.Ball)
	end
	-- runder Teppich und Podest unter der gezeigten Tasche (die Kamera schaut entlang +Z, +X ist links im Bild)
	part(Vector3.new(0.1, 9, 9), CFrame.new(3, 0.05, 3) * CFrame.Angles(0, 0, math.rad(90)), Color3.fromRGB(150, 40, 60), Enum.Material.Fabric, Enum.PartType.Cylinder)
	part(Vector3.new(0.12, 7.4, 7.4), CFrame.new(3, 0.07, 3) * CFrame.Angles(0, 0, math.rad(90)), Color3.fromRGB(220, 180, 90), Enum.Material.Fabric, Enum.PartType.Cylinder)
	part(Vector3.new(0.8, 5, 5), CFrame.new(3, 0.4, 3) * CFrame.Angles(0, 0, math.rad(90)), Color3.fromRGB(235, 228, 212), Enum.Material.Marble, Enum.PartType.Cylinder)
	return m
end

-- Kauf-Feier: die neue Tasche fliegt groß ins Bild, Strahlen und Funken
local function bagParty(stage, bag, tier, diff)
	if Juice.calm() then return end
	-- am Fensterinhalt (nicht an der Bühne): der Kauf baut das Fenster neu, die Feier läuft weiter
	local fx = new("Frame", { Name = "Feier", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.fromRGB(10, 12, 30), BackgroundTransparency = 0.25, ZIndex = 20, Parent = windows.shop.body }, { corner(R.L) })
	local rays = new("Frame", { Size = UDim2.new(0, 10, 0, 10), Position = UDim2.new(0.5, 0, 0.42, 0), BackgroundTransparency = 1, ZIndex = 20, Parent = fx })
	for k = 0, 11 do
		new("Frame", { Size = UDim2.new(0, 16, 0, 700), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = k * 15, BackgroundColor3 = tier.Color, BackgroundTransparency = 0.75, BorderSizePixel = 0, ZIndex = 20, Parent = rays })
	end
	TweenService:Create(rays, TweenInfo.new(5, Enum.EasingStyle.Linear), { Rotation = 120 }):Play()
	local vf = GameUI.ModelView(fx, { Size = UDim2.new(0, 60, 0, 60), Position = UDim2.new(0.5, 0, 1, 40), AnchorPoint = Vector2.new(0.5, 0.5), ZIndex = 21 }, bagModel(bag, tier), { Spin = 120, Tilt = 16, Zoom = 1.35 })
	TweenService:Create(vf, TweenInfo.new(0.7, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Size = UDim2.new(0, 320, 0, 320), Position = UDim2.new(0.5, 0, 0.42, 0) }):Play()
	for k = 1, 18 do
		local a = k / 18 * math.pi * 2
		local sp = new("Frame", { Size = UDim2.new(0, 10, 0, 10), Position = UDim2.new(0.5, 0, 0.42, 0), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = 45, BackgroundColor3 = k % 2 == 0 and tier.Color or Color3.fromRGB(255, 236, 160), BorderSizePixel = 0, ZIndex = 22, Parent = fx })
		TweenService:Create(sp, TweenInfo.new(1.1, Enum.EasingStyle.Quad, Enum.EasingDirection.Out, 0, false, 0.4), { Position = UDim2.new(0.5, math.cos(a) * 300, 0.42, math.sin(a) * 200), BackgroundTransparency = 1 }):Play()
	end
	label({ Size = UDim2.new(1, 0, 0, 44), Position = UDim2.new(0, 0, 1, -110), Text = "Neue Tasche!", Font = FONT, TextSize = T.Hero, TextColor3 = tier.Color:Lerp(Color3.new(1, 1, 1), 0.4), TextStrokeTransparency = 0.3, ZIndex = 23, Parent = fx })
	label({ Size = UDim2.new(1, 0, 0, 24), Position = UDim2.new(0, 0, 1, -64), Text = bag.Name .. "  ·  +" .. GameUI.Format(diff) .. " Plätze", Font = BODY, TextSize = T.Large, ZIndex = 23, Parent = fx })
	task.delay(2.8, function()
		if fx.Parent then
			TweenService:Create(fx, TweenInfo.new(0.4), { BackgroundTransparency = 1 }):Play()
			task.wait(0.4)
			fx:Destroy()
		end
	end)
end

-- ── Taschen-Laden: großes Karussell vor dem 3D-Ladeninneren, eigene Modelle je Stufe, Vergleich, Kauf-Feier ──
local function fillBagShop()
	local dust = attr("Diamantstaub", 0)
	local mine = attr("GemBag", 1)
	local current = GemData.Bag(mine)
	windows.shop.sub.Text = "💠 " .. GameUI.Format(dust) .. " Diamantstaub · deine Tasche: " .. current.Name .. " (" .. current.Capacity .. " Plätze)"
	ui.bagIndex = math.clamp(ui.bagIndex or math.min(mine + 1, #GemData.Bags), 1, #GemData.Bags)
	local stage = shopStage()
	stage.ClipsDescendants = true
	local back = new("Frame", { Name = "Laden", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.new(1, 1, 1), Parent = stage }, {
		corner(R.L), stroke(Color3.fromRGB(120, 185, 255), 3),
		new("UIGradient", { Rotation = 90, Color = ColorSequence.new(Color3.fromRGB(120, 150, 220), Color3.fromRGB(40, 48, 92)) }),
	})
	-- Ladeninneres in 3D (fest, ohne Drehen), darüber ein leichter Schleier und der Lichtkegel
	local inside = GameUI.ModelView(back, { Name = "Ladeninneres", Size = UDim2.new(1, 0, 1, 0), Position = UDim2.new(0.5, 0, 0, 0), AnchorPoint = Vector2.new(0.5, 0), Ambient = Color3.fromRGB(150, 130, 120), LightColor = Color3.fromRGB(255, 230, 190) }, bagInterior(), { Tilt = 8, Zoom = 0.6 })
	inside.ZIndex = 1
	-- leichter Schleier und dunkle Ränder (Vignette), damit Tasche und Infos vorne lesbar bleiben
	new("Frame", { Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.fromRGB(10, 14, 30), BackgroundTransparency = 0.8, BorderSizePixel = 0, Parent = back })
	new("Frame", { Name = "Vignette", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.fromRGB(6, 8, 20), BorderSizePixel = 0, Parent = back }, {
		new("UIGradient", { Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.25), NumberSequenceKeypoint.new(0.25, 1), NumberSequenceKeypoint.new(0.75, 1), NumberSequenceKeypoint.new(1, 0.25) }) }),
	})
	-- Lichtpunkte in der Luft (Staub im Sonnenlicht)
	for i = 1, 14 do
		local dot = new("Frame", { Size = UDim2.new(0, 4 + i % 3 * 2, 0, 4 + i % 3 * 2), Position = UDim2.new(0.15 + (i * 0.137) % 0.5, 0, 0.1 + (i * 0.211) % 0.7, 0), BackgroundColor3 = Color3.fromRGB(255, 240, 190), BackgroundTransparency = 0.45, BorderSizePixel = 0, Parent = back }, { corner(R.Round) })
		if not Juice.calm() then TweenService:Create(dot, TweenInfo.new(3 + i % 4, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { Position = dot.Position + UDim2.new(0, 0, 0, -18), BackgroundTransparency = 0.85 }):Play() end
	end
	new("Frame", { Name = "Licht", Size = UDim2.new(0, 380, 0, 380), Position = UDim2.new(0.36, 0, 0.45, 0), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = Color3.fromRGB(255, 236, 170), BackgroundTransparency = 0.5, Parent = back }, {
		corner(R.Round), new("UIGradient", { Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.2), NumberSequenceKeypoint.new(1, 1) }) }),
	})
	local slide = new("Frame", { Name = "Folie", Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, Parent = stage })
	local function show(dir)
		for _, ch in ipairs(slide:GetChildren()) do ch:Destroy() end
		local bag = GemData.Bags[ui.bagIndex]
		local tier = GemData.BagTierById[bag.Tier]
		local onFigure = ui.bagOnFigure == true
		local vf = GameUI.ModelView(slide, { Size = UDim2.new(0, 340, 0, 340), Position = UDim2.new(0.36, 0, 0.45, 0), AnchorPoint = Vector2.new(0.5, 0.5) }, onFigure and figureWithBag(bag) or bagModel(bag), { Spin = onFigure and 20 or 35, Tilt = 12, Zoom = onFigure and 1.45 or 1.45 })
		if dir and not Juice.calm() then
			vf.Size = UDim2.new(0, 220, 0, 220)
			TweenService:Create(vf, TweenInfo.new(0.45, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Size = UDim2.new(0, 340, 0, 340) }):Play()
		end
		-- rechts: Name, Stufe, Text, Vergleich, Kaufen
		local info = new("Frame", { Name = "Info", Size = UDim2.new(0.34, 0, 1, -40), Position = UDim2.new(0.64, 0, 0, 20), BackgroundColor3 = Color3.fromRGB(14, 18, 40), BackgroundTransparency = 0.25, Parent = slide }, {
			corner(R.L), stroke(tier.Color, 2),
		})
		label({ Size = UDim2.new(1, -24, 0, 18), Position = UDim2.new(0, 12, 0, 12), Text = "TASCHE " .. bag.Nr .. " VON " .. #GemData.Bags .. " · " .. string.upper(tier.Name), TextSize = T.Tiny, Font = MONO, TextColor3 = tier.Color, TextXAlignment = Enum.TextXAlignment.Left, Parent = info })
		label({ Size = UDim2.new(1, -24, 0, 34), Position = UDim2.new(0, 12, 0, 30), Text = bag.Name, Font = FONT, TextSize = T.Title, TextXAlignment = Enum.TextXAlignment.Left, TextScaled = false, Parent = info })
		label({ Size = UDim2.new(1, -24, 0, 54), Position = UDim2.new(0, 12, 0, 68), Text = bag.Text, TextSize = T.Small, TextColor3 = C.muted, TextWrapped = true, Font = TEXT, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, Parent = info })
		-- Vergleich: zwei Balken (jetzt / diese Tasche)
		local maxCap = math.max(bag.Capacity, current.Capacity)
		local function bar(y, title, cap, color)
			label({ Size = UDim2.new(1, -24, 0, 16), Position = UDim2.new(0, 12, 0, y), Text = title .. ": " .. GameUI.Format(cap) .. " Plätze", TextSize = T.Small, TextXAlignment = Enum.TextXAlignment.Left, Parent = info })
			local track = new("Frame", { Size = UDim2.new(1, -24, 0, 12), Position = UDim2.new(0, 12, 0, y + 20), BackgroundColor3 = Color3.fromRGB(50, 56, 90), Parent = info }, { corner(R.Round) })
			new("Frame", { Size = UDim2.new(math.max(0.03, cap / maxCap), 0, 1, 0), BackgroundColor3 = color, Parent = track }, { corner(R.Round) })
		end
		bar(130, "Deine Tasche", current.Capacity, Color3.fromRGB(160, 160, 190))
		bar(170, "Diese Tasche", bag.Capacity, tier.Color)
		local diff = bag.Capacity - current.Capacity
		label({ Size = UDim2.new(1, -24, 0, 24), Position = UDim2.new(0, 12, 0, 208), Text = diff > 0 and ("+" .. GameUI.Format(diff) .. " Plätze mehr") or (diff == 0 and "Das ist deine Tasche" or (GameUI.Format(-diff) .. " Plätze weniger")), Font = FONT, TextSize = T.Large, TextColor3 = diff > 0 and C.green or C.muted, TextXAlignment = Enum.TextXAlignment.Left, Parent = info })
		-- Anprobieren: Tasche an einer Figur zeigen / nur die Tasche
		local try = new("TextButton", { Name = "Anprobieren", Size = UDim2.new(1, -24, 0, 32), Position = UDim2.new(0, 12, 1, -100), BackgroundColor3 = Color3.fromRGB(40, 56, 110), Text = onFigure and "🎒 Nur die Tasche zeigen" or "👤 Anprobieren (an der Figur)", Font = BODY, TextSize = T.Small, TextColor3 = C.ink, Parent = info }, { corner(R.Round), stroke(tier.Color, 1) })
		pressable(try, function()
			ui.bagOnFigure = not onFigure
			show(nil)
		end)
		local hold = new("Frame", { Size = UDim2.new(1, -24, 0, 46), Position = UDim2.new(0, 12, 1, -58), BackgroundTransparency = 1, Parent = info })
		local b
		if bag.Nr <= mine then
			b = actionButton(hold, bag.Nr == mine and "✔ Angelegt" or "✔ Gekauft", C.line, false, function() end)
		elseif bag.Nr == mine + 1 then
			b = actionButton(hold, "Kaufen · " .. GameUI.Format(bag.Price) .. " 💠", C.gem, dust >= bag.Price, function()
				local ok, text = options.Invoke("buyGemBag", tostring(bag.Nr))
				if ok then bagParty(stage, bag, tier, bag.Capacity - current.Capacity) end
				result(ok, text, tier.Color)
			end)
		else
			b = actionButton(hold, "🔒 Erst Tasche " .. (bag.Nr - 1) .. " · " .. GameUI.Format(bag.Price) .. " 💠", C.line, false, function() end)
		end
		b.Size, b.Position = UDim2.new(1, 0, 1, 0), UDim2.new(0, 0, 0, 0)
		label({ Size = UDim2.new(0.6, 0, 0, 18), Position = UDim2.new(0.36, 0, 1, -30), AnchorPoint = Vector2.new(0.5, 0), Text = "◀ ▶ blättern · " .. bag.Nr .. " / " .. #GemData.Bags, TextSize = T.Small, TextColor3 = C.muted, Parent = slide })
		slideIn(info, dir)
	end
	stageArrows(stage, 0, function(side)
		local n = ui.bagIndex + side
		if n < 1 then n = #GemData.Bags elseif n > #GemData.Bags then n = 1 end
		ui.bagIndex = n
		show(side)
	end, C.gold, UDim2.new(0, 14, 0.45, 0), UDim2.new(0.62, 0, 0.45, 0))
	show(nil)
	GameUI.ShopFx.BagParty = function(nr)
		local bag = GemData.Bags[nr or ui.bagIndex]
		if bag and stage.Parent then bagParty(stage, bag, GemData.BagTierById[bag.Tier], bag.Capacity - current.Capacity) end
	end
end

-- ── Robux-Shop: großes Top-Angebot, Bereiche (Moneten, Eier, Pässe), Inhalts-Vorschau beim Antippen ──
local ROBUX_KINDS = { { "alle", "Alle" }, { "moneten", "Währung" }, { "eier", "Eier" }, { "paesse", "Pässe & Pakete" } }
-- 3D-Bild eines Robux-Angebots (Model): Münzbeutel, Truhe, Goldberg, Kristalle, Eier, goldener Pass, Tränke
local function robuxModel(r)
	local m = Instance.new("Model")
	local gold, goldD = Color3.fromRGB(255, 205, 70), Color3.fromRGB(200, 140, 30)
	local function part(size, cf, color, mat, shape)
		local p = Instance.new("Part")
		p.Size, p.CFrame, p.Color, p.Anchored = size, cf, color, true
		p.Material = mat or Enum.Material.SmoothPlastic
		if shape then p.Shape = shape end
		p.Parent = m
		return p
	end
	local function coin(x, y, z, tilt)
		part(Vector3.new(0.25, 1.2, 1.2), CFrame.new(x, y, z) * CFrame.Angles(0, 0, math.rad(90)) * CFrame.Angles(tilt or 0, 0, 0), gold, Enum.Material.Metal, Enum.PartType.Cylinder)
	end
	local kind = r.Model
	if kind == "beutel" then
		part(Vector3.new(3, 2.8, 3), CFrame.new(0, 1.4, 0), Color3.fromRGB(150, 100, 60), Enum.Material.Fabric, Enum.PartType.Ball)
		part(Vector3.new(1.4, 0.9, 1.4), CFrame.new(0, 3.0, 0), Color3.fromRGB(130, 86, 50), Enum.Material.Fabric, Enum.PartType.Ball)
		part(Vector3.new(0.3, 1.3, 1.3), CFrame.new(0, 2.7, 0) * CFrame.Angles(0, 0, math.rad(90)), goldD, Enum.Material.Fabric, Enum.PartType.Cylinder)
		for k = 0, 4 do coin(-1.6 + k * 0.8, 0.2 + (k % 2) * 0.15, -1.6, 0.3) end
		part(Vector3.new(0.2, 1, 1), CFrame.new(0, 1.5, -1.5) * CFrame.Angles(0, math.rad(90), 0), gold, Enum.Material.Neon)
	elseif kind == "truhe" or kind == "schatz" then
		local big = kind == "schatz"
		if not big then
			part(Vector3.new(3.6, 2, 2.4), CFrame.new(0, 1, 0), Color3.fromRGB(130, 80, 40), Enum.Material.Wood)
			for _, x in ipairs({ -1.4, 0, 1.4 }) do part(Vector3.new(0.3, 2.05, 2.45), CFrame.new(x, 1, 0), gold, Enum.Material.Metal) end
			part(Vector3.new(3.6, 0.3, 2.4), CFrame.new(0, 2.6, 1.0) * CFrame.Angles(math.rad(-70), 0, 0), Color3.fromRGB(110, 66, 32), Enum.Material.Wood)
		end
		-- Münzberg
		local n = big and 4 or 2
		for layer = 0, n do
			local rad = (n - layer + 1) * (big and 0.75 or 0.55)
			for k = 0, 9 do
				local a = k / 10 * math.pi * 2 + layer
				coin(math.cos(a) * rad, (big and 0.2 or 2.0) + layer * 0.35, math.sin(a) * rad * 0.7, a)
			end
		end
		if big then
			for k = 0, 4 do
				local a = k / 5 * math.pi * 2
				part(Vector3.new(0.6, 0.9, 0.6), CFrame.new(math.cos(a) * 1.6, 1.0, math.sin(a) * 1.2) * CFrame.Angles(0, a, math.rad(20)), Color3.fromHSV(k / 5, 0.6, 1), Enum.Material.Neon)
			end
			part(Vector3.new(1.6, 0.3, 1.6), CFrame.new(0, 2.0, 0), gold, Enum.Material.Metal)
			for k = 0, 3 do
				local a = k / 4 * math.pi * 2
				part(Vector3.new(0.3, 0.6, 0.3), CFrame.new(math.cos(a) * 0.6, 2.4, math.sin(a) * 0.6), gold, Enum.Material.Metal)
			end
		end
	elseif kind == "staub" then
		for k = 0, 6 do
			local a = k / 7 * math.pi * 2
			local h = 1.4 + (k % 3) * 0.6
			part(Vector3.new(0.7, h, 0.7), CFrame.new(math.cos(a) * 0.9, h / 2, math.sin(a) * 0.9) * CFrame.Angles(math.sin(a) * 0.4, a, math.cos(a) * 0.4), Color3.fromRGB(120, 230, 255), Enum.Material.Neon)
		end
		part(Vector3.new(0.9, 3, 0.9), CFrame.new(0, 1.5, 0) * CFrame.Angles(0, math.rad(45), 0), Color3.fromRGB(200, 250, 255), Enum.Material.Glass)
		part(Vector3.new(3.2, 0.4, 3.2), CFrame.new(0, 0.1, 0), Color3.fromRGB(60, 60, 90), Enum.Material.Slate)
	elseif kind == "eier" then
		local cols = { Color3.fromRGB(255, 216, 154), Color3.fromRGB(159, 240, 255), Color3.fromRGB(180, 156, 255) }
		for k = 1, 3 do
			local x = (k - 2) * 1.5
			part(Vector3.new(1.4, 1.9, 1.4), CFrame.new(x, 1 + (k == 2 and 0.4 or 0), 0), cols[k], Enum.Material.SmoothPlastic, Enum.PartType.Ball)
			part(Vector3.new(1.45, 0.25, 1.45), CFrame.new(x, 1.1 + (k == 2 and 0.4 or 0), 0), cols[k]:Lerp(Color3.new(1, 1, 1), 0.5), Enum.Material.Neon, Enum.PartType.Ball)
		end
		part(Vector3.new(5.2, 0.4, 2.2), CFrame.new(0, 0, 0), Color3.fromRGB(190, 140, 80), Enum.Material.Wood)
	elseif kind == "pass" then
		part(Vector3.new(3.4, 2.2, 0.2), CFrame.new(0, 1.6, 0) * CFrame.Angles(0, 0, math.rad(-8)), gold, Enum.Material.Metal)
		part(Vector3.new(3.0, 1.8, 0.22), CFrame.new(0, 1.6, 0) * CFrame.Angles(0, 0, math.rad(-8)), Color3.fromRGB(40, 30, 10), Enum.Material.SmoothPlastic)
		for k = 0, 4 do
			local a = k / 5 * math.pi * 2 + math.pi / 2
			part(Vector3.new(0.35, 0.7, 0.26), CFrame.new(math.cos(a) * 0.35, 1.6 + math.sin(a) * 0.35, 0) * CFrame.Angles(0, 0, a - math.pi / 2), Color3.fromRGB(255, 230, 120), Enum.Material.Neon)
		end
		part(Vector3.new(0.5, 0.5, 0.26), CFrame.new(0, 1.6, 0), Color3.fromRGB(255, 230, 120), Enum.Material.Neon)
	elseif kind == "boosts" then
		local cols = { Color3.fromRGB(125, 255, 138), Color3.fromRGB(90, 209, 255), Color3.fromRGB(176, 123, 255) }
		for k = 1, 3 do
			local x = (k - 2) * 1.4
			part(Vector3.new(1.2, 1.2, 1.2), CFrame.new(x, 0.7, 0), cols[k], Enum.Material.Neon, Enum.PartType.Ball)
			part(Vector3.new(0.45, 0.8, 0.45), CFrame.new(x, 1.6, 0), Color3.fromRGB(220, 255, 240), Enum.Material.Glass)
			part(Vector3.new(0.5, 0.3, 0.5), CFrame.new(x, 2.1, 0), Color3.fromRGB(170, 120, 74), Enum.Material.Wood)
		end
	else
		for k = 0, 5 do coin(0, 0.3 + k * 0.3, 0, k * 0.2) end
	end
	return m
end
-- Bild eines Angebots: beim Release-Ei das echte 3D-Ei, sonst das Modell oben
local function robuxPic(parent, r, size, position, spin)
	local egg = r.Model == "ei" and EggData.ById and EggData.ById[r.Id]
	if egg then return GameUI.EggView(parent, egg, size, position, 1.0, spin) end
	return GameUI.ModelView(parent, { Name = "Bild", Size = size, Position = position, AnchorPoint = Vector2.new(0.5, 0) }, robuxModel(r), { Spin = spin, Tilt = 18, Zoom = 1.15 })
end
-- Restzeit als Text: „12 T 4 Std“ oder „03:12:40“
local function leftText(sec)
	if sec <= 0 then return "abgelaufen" end
	if sec >= 86400 then return math.floor(sec / 86400) .. " T " .. math.floor(sec % 86400 / 3600) .. " Std" end
	return string.format("%02d:%02d:%02d", math.floor(sec / 3600), math.floor(sec % 3600 / 60), sec % 60)
end

local function fillRobuxShop(money)
	windows.shop.sub.Text = "💚 Angebote für Robux · " .. GameUI.Format(money) .. " Moneten"
	ui.robuxKind = ui.robuxKind or "alle"
	local stage = shopStage()
	local green, gold = Color3.fromRGB(30, 160, 80), Color3.fromRGB(255, 205, 70)
	-- Kaufen: mit Produkt-Id der Roblox-Kaufdialog (die Belohnung gibt der Server über Receipts, danach die Feier),
	-- ohne Produkt-Id meldet der Server, dass noch keins eingetragen ist
	local function buy(r)
		if r.Model == "pass" and attr("VIP", false) == true then result(false, "Den VIP-Pass hast du schon") return end
		if r.ProductId and r.ProductId > 0 then
			local ok = pcall(function() game:GetService("MarketplaceService"):PromptProductPurchase(player, r.ProductId) end)
			if not ok then result(false, "Der Roblox-Kauf konnte nicht starten") end
			return
		end
		result(options.Invoke("robux", r.Id))
	end
	-- Vorschau: was man genau bekommt
	local function preview(r)
		local shade = new("TextButton", { Name = "Vorschau", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 0.35, Text = "", AutoButtonColor = false, ZIndex = 10, Parent = stage })
		local box = new("Frame", { Size = UDim2.new(0, 460, 0, 300), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = Color3.fromRGB(16, 44, 28), ZIndex = 11, Parent = shade }, {
			corner(R.L), stroke(gold, 3),
		})
		local pic = new("Frame", { Size = UDim2.new(0, 170, 0, 170), Position = UDim2.new(0, 20, 0, 20), BackgroundColor3 = Color3.new(1, 1, 1), ZIndex = 11, Parent = box }, {
			corner(R.L), new("UIGradient", { Rotation = 30, Color = ColorSequence.new(gold:Lerp(Color3.new(1, 1, 1), 0.3), green) }),
		})
		local vf = robuxPic(pic, r, UDim2.new(0, 160, 0, 160), UDim2.new(0.5, 0, 0, 5), 40)
		vf.ZIndex = 12
		label({ Size = UDim2.new(1, -230, 0, 32), Position = UDim2.new(0, 210, 0, 22), Text = r.Name, Font = FONT, TextSize = T.Title, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 11, Parent = box })
		label({ Size = UDim2.new(1, -230, 0, 18), Position = UDim2.new(0, 210, 0, 56), Text = "DU BEKOMMST", Font = MONO, TextSize = T.Tiny, TextColor3 = gold, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 11, Parent = box })
		label({ Size = UDim2.new(1, -230, 0, 100), Position = UDim2.new(0, 210, 0, 76), Text = r.Content, TextSize = T.Body, TextWrapped = true, Font = TEXT, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, ZIndex = 11, Parent = box })
		local close = new("TextButton", { Size = UDim2.new(0, 150, 0, 44), Position = UDim2.new(0, 20, 1, -64), BackgroundColor3 = C.line, Text = "Zurück", Font = FONT, TextSize = T.Body, TextColor3 = C.ink, ZIndex = 11, Parent = box }, { corner(R.M) })
		pressable(close, function() shade:Destroy() end)
		local b = new("TextButton", { Size = UDim2.new(1, -210, 0, 44), Position = UDim2.new(0, 190, 1, -64), BackgroundColor3 = green, Text = "Kaufen · R$ " .. r.Robux, Font = FONT, TextSize = T.Body, TextColor3 = Color3.new(1, 1, 1), ZIndex = 11, Parent = box }, { corner(R.M), stroke(gold, 2) })
		pressable(b, function() shade:Destroy() buy(r) end)
	end
	-- großes Top-Angebot
	local top
	for _, r in ipairs(ShopData.Robux) do if r.Top then top = r end end
	local y = 0
	if top then
		local banner = new("TextButton", { Name = "TopAngebot", Size = UDim2.new(1, 0, 0, 112), BackgroundColor3 = Color3.new(1, 1, 1), Text = "", AutoButtonColor = false, ClipsDescendants = true, Parent = stage }, {
			corner(R.L), stroke(gold, 3),
			new("UIGradient", { Rotation = 15, Color = ColorSequence.new({ ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 220, 110)), ColorSequenceKeypoint.new(0.45, Color3.fromRGB(60, 170, 90)), ColorSequenceKeypoint.new(1, Color3.fromRGB(16, 70, 40)) }) }),
		})
		for k = 0, 10 do
			new("Frame", { Size = UDim2.new(0, 8, 2, 0), Position = UDim2.new(0, k * 90 - 40, 0, -60), Rotation = 25, BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.85, BorderSizePixel = 0, Parent = banner })
		end
		shine(banner, 3.5, 40)
		robuxPic(banner, top, UDim2.new(0, 108, 0, 108), UDim2.new(0, 80, 0, 2), 40)
		if top.Badge then
			new("TextLabel", { Size = UDim2.new(0, 110, 0, 24), Position = UDim2.new(0, 160, 0, 10), BackgroundColor3 = C.red, Text = "★ " .. top.Badge, Font = BODY, TextSize = T.Small, TextColor3 = Color3.new(1, 1, 1), Parent = banner }, { corner(R.Round) })
		end
		label({ Size = UDim2.new(0.5, 0, 0, 40), Position = UDim2.new(0, 160, 0, 34), Text = top.Name, Font = FONT, TextSize = T.Hero, TextXAlignment = Enum.TextXAlignment.Left, TextStrokeTransparency = 0.4, Parent = banner })
		label({ Size = UDim2.new(0.5, 0, 0, 20), Position = UDim2.new(0, 160, 0, 76), Text = top.Text, TextSize = T.Body, TextXAlignment = Enum.TextXAlignment.Left, TextStrokeTransparency = 0.6, Parent = banner })
		local expired = top.Ends > 0 and top.Ends <= os.time()
		local b = new("TextButton", { Size = UDim2.new(0, 180, 0, 50), Position = UDim2.new(1, -20, 0.5, top.Ends > 0 and -10 or 0), AnchorPoint = Vector2.new(1, 0.5), BackgroundColor3 = expired and C.line or green, Text = expired and "Abgelaufen" or ("R$ " .. top.Robux), Font = FONT, TextSize = T.Large, TextColor3 = Color3.new(1, 1, 1), Parent = banner }, { corner(R.M), stroke(gold, 3) })
		if not expired then pressable(b, function() buy(top) end) end
		if top.Ends > 0 then
			-- Countdown: wie lange es das Angebot noch gibt
			local cd = new("TextLabel", { Name = "Countdown", Size = UDim2.new(0, 180, 0, 24), Position = UDim2.new(1, -20, 1, -12), AnchorPoint = Vector2.new(1, 1), BackgroundColor3 = Color3.fromRGB(60, 10, 14), BackgroundTransparency = 0.2, Text = "", Font = MONO, TextSize = T.Small, TextColor3 = Color3.fromRGB(255, 220, 160), Parent = banner }, { corner(R.Round) })
			local function upd() cd.Text = "⏳ noch " .. leftText(top.Ends - os.time()) end
			upd()
			windows.shop.tick = function()
				if (top.Ends <= os.time()) ~= expired then GameUI.Refresh("shop") return end
				upd()
			end
		end
		pressable(banner, function() preview(top) end)
		y = 122
	end
	-- Bereiche
	local pills = new("Frame", { Name = "Bereiche", Size = UDim2.new(1, 0, 0, 34), Position = UDim2.new(0, 0, 0, y), BackgroundTransparency = 1, Parent = stage }, {
		new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	for i, k in ipairs(ROBUX_KINDS) do
		local on = ui.robuxKind == k[1]
		local p = new("TextButton", { Name = k[1], Size = UDim2.new(0, 110, 1, 0), BackgroundColor3 = on and gold or Color3.fromRGB(24, 60, 38), Text = k[2], Font = FONT, TextSize = T.Medium, TextColor3 = on and C.goldInk or C.ink, LayoutOrder = i, Parent = pills }, { corner(R.Round), stroke(gold, on and 0 or 1) })
		pressable(p, function()
			ui.robuxKind = k[1]
			GameUI.Refresh("shop")
		end)
	end
	y = y + 40
	local grid = new("ScrollingFrame", { Name = "Angebote", Size = UDim2.new(1, 0, 1, -y), Position = UDim2.new(0, 0, 0, y), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 6, ScrollBarImageColor3 = gold, AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new(0, 0, 0, 0), Parent = stage }, {
		new("UIGridLayout", { CellSize = UDim2.new(0, 200, 0, 178), CellPadding = UDim2.new(0, 12, 0, 12), SortOrder = Enum.SortOrder.LayoutOrder }),
		new("UIPadding", { PaddingTop = UDim.new(0, 14), PaddingLeft = UDim.new(0, 4) }),
	})
	local tints = { moneten = Color3.fromRGB(255, 207, 74), eier = Color3.fromRGB(90, 209, 255), paesse = Color3.fromRGB(255, 122, 216) }
	-- bester Wert: das meiste pro Robux unter den Moneten-Angeboten
	local bestId, bestRatio = nil, 0
	for _, r in ipairs(ShopData.Robux) do
		if r.Currency == "Moneten" and r.Amount > 0 and r.Amount / r.Robux > bestRatio then bestId, bestRatio = r.Id, r.Amount / r.Robux end
	end
	local n = 0
	for i, r in ipairs(ShopData.Robux) do
		if ui.robuxKind == "alle" or r.Kind == ui.robuxKind then
			n = n + 1
			local tint = tints[r.Kind] or gold
			local c = card(grid, tint)
			c.LayoutOrder = i
			local banner = new("TextButton", { Name = "Banner", Size = UDim2.new(1, 24, 0, 70), Position = UDim2.new(0, -12, 0, -12), BackgroundColor3 = Color3.new(1, 1, 1), Text = "", AutoButtonColor = false, ClipsDescendants = true, Parent = c }, {
				corner(R.M),
				new("UIGradient", { Rotation = 25, Color = ColorSequence.new(tint:Lerp(Color3.new(1, 1, 1), 0.35), tint:Lerp(Color3.new(0, 0, 0), 0.45)) }),
			})
			robuxPic(banner, r, UDim2.new(0, 84, 0, 70), UDim2.new(0.5, 0, 0, 0), nil)
			shine(banner, 4)
			pressable(banner, function() preview(r) end)
			label({ Size = UDim2.new(1, 0, 0, 22), Position = UDim2.new(0, 0, 0, 62), Text = r.Name, Font = FONT, TextSize = T.Large, Parent = c })
			local per = (r.Amount > 0 and r.Currency ~= "") and ("≈ " .. GameUI.Format(math.floor(r.Amount / r.Robux)) .. " " .. r.Currency .. " pro R$") or r.Text
			label({ Size = UDim2.new(1, 0, 0, 28), Position = UDim2.new(0, 0, 0, 84), Text = r.Amount > 0 and (r.Text .. "\\n" .. per) or r.Text, TextSize = T.Tiny, TextColor3 = C.muted, TextWrapped = true, Font = TEXT, Parent = c })
			if r.Id == bestId then
				new("TextLabel", { Name = "BesterWert", Size = UDim2.new(0, 96, 0, 22), Position = UDim2.new(0, -18, 0, -18), BackgroundColor3 = Color3.fromRGB(30, 170, 90), Text = "💰 Bester Wert", Font = BODY, TextSize = T.Tiny, TextColor3 = Color3.new(1, 1, 1), ZIndex = 3, Parent = c }, { corner(R.Round), stroke(gold, 1) })
			end
			if r.Badge then
				new("TextLabel", { Size = UDim2.new(0, 80, 0, 22), Position = UDim2.new(1, 6, 0, -18), AnchorPoint = Vector2.new(1, 0), BackgroundColor3 = C.red, Text = r.Badge, Font = BODY, TextSize = T.Tiny, TextColor3 = Color3.new(1, 1, 1), ZIndex = 3, Parent = c }, { corner(R.Round) })
			end
			local vipOwned = r.Model == "pass" and attr("VIP", false) == true
			actionButton(c, vipOwned and "✔ Besitzt du" or ("R$ " .. r.Robux), vipOwned and C.line or green, not vipOwned, function() buy(r) end)
		end
	end
	if n == 0 then
		label({ Size = UDim2.new(1, 0, 0, 40), Text = "Hier gibt es gerade nichts.", TextSize = T.Body, TextColor3 = C.muted, Parent = grid })
	end
end

-- Robux-Kauf-Feier (vom Server über RobuxEvent, sobald die Belohnung gutgeschrieben ist): das Angebot fliegt groß
-- ins Bild, bei Moneten und Diamantstaub regnet es Münzen und die Menge zählt hoch
function GameUI.RobuxParty(offerId)
	local r
	for _, o in ipairs(ShopData.Robux) do if o.Id == offerId then r = o end end
	if not r or not ui.fx then return end
	GameUI.Refresh("shop")
	if Juice.calm() then
		GameUI.Toast("Danke für deinen Kauf: " .. r.Name .. "!", C.gold)
		return
	end
	local gold = Color3.fromRGB(255, 205, 70)
	local fx = new("Frame", { Name = "RobuxFeier", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.fromRGB(6, 20, 12), BackgroundTransparency = 1, ZIndex = 30, Parent = ui.fx })
	TweenService:Create(fx, TweenInfo.new(0.3), { BackgroundTransparency = 0.35 }):Play()
	local rays = new("Frame", { Size = UDim2.new(0, 10, 0, 10), Position = UDim2.new(0.5, 0, 0.42, 0), BackgroundTransparency = 1, ZIndex = 30, Parent = fx })
	for k = 0, 11 do
		new("Frame", { Size = UDim2.new(0, 22, 0, 900), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = k * 15, BackgroundColor3 = gold, BackgroundTransparency = 0.82, BorderSizePixel = 0, ZIndex = 30, Parent = rays })
	end
	TweenService:Create(rays, TweenInfo.new(4, Enum.EasingStyle.Linear), { Rotation = 90 }):Play()
	local holder = new("Frame", { Size = UDim2.new(0, 60, 0, 60), Position = UDim2.new(0.5, 0, 1, 60), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1, ZIndex = 31, Parent = fx })
	local pic = robuxPic(holder, r, UDim2.new(1, 0, 1, 0), UDim2.new(0.5, 0, 0, 0), 120)
	pic.ZIndex = 31
	TweenService:Create(holder, TweenInfo.new(0.7, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Size = UDim2.new(0, 300, 0, 300), Position = UDim2.new(0.5, 0, 0.42, 0) }):Play()
	local currency = r.Amount > 0 and r.Currency ~= ""
	if currency then
		-- Münzregen
		for i = 1, 36 do
			local x = math.random()
			local coin = new("Frame", { Size = UDim2.new(0, 22, 0, 22), Position = UDim2.new(x, 0, 0, -30), BackgroundColor3 = r.Currency == "Diamantstaub" and Color3.fromRGB(120, 230, 255) or gold, Rotation = math.random(0, 90), ZIndex = 32, Parent = fx }, { corner(r.Currency == "Diamantstaub" and R.S or R.Round), stroke(Color3.fromRGB(150, 100, 20), 2) })
			TweenService:Create(coin, TweenInfo.new(1.2 + math.random() * 0.8, Enum.EasingStyle.Quad, Enum.EasingDirection.In, 0, false, i * 0.04), { Position = UDim2.new(x + (math.random() - 0.5) * 0.1, 0, 1, 30), Rotation = math.random(180, 540) }):Play()
		end
	end
	local title = label({ Size = UDim2.new(1, 0, 0, 50), Position = UDim2.new(0, 0, 0.42, 160), Text = currency and "+0" or r.Name, Font = FONT, TextSize = T.Hero, TextColor3 = gold, TextStrokeTransparency = 0.3, ZIndex = 33, Parent = fx })
	label({ Size = UDim2.new(1, 0, 0, 26), Position = UDim2.new(0, 0, 0.42, 210), Text = currency and r.Currency or "Danke für deinen Kauf!", Font = BODY, TextSize = T.Large, ZIndex = 33, Parent = fx })
	if currency then
		-- Menge zählt hoch
		local t0 = os.clock()
		local con
		con = RunService.RenderStepped:Connect(function()
			if not title.Parent then con:Disconnect() return end
			local k = math.min(1, (os.clock() - t0 - 0.5) / 1.2)
			if k < 0 then return end
			title.Text = "+" .. GameUI.Format(math.floor(r.Amount * (1 - (1 - k) ^ 3)))
			if k >= 1 then con:Disconnect() end
		end)
	end
	task.delay(3.4, function()
		TweenService:Create(fx, TweenInfo.new(0.4), { BackgroundTransparency = 1 }):Play()
		task.wait(0.4)
		fx:Destroy()
	end)
end

local function fillShop()
	local list = ui.shopList
	for _, c in ipairs(list:GetChildren()) do
		if c:IsA("GuiObject") then c:Destroy() end
	end
	local old = windows.shop.body:FindFirstChild("Buehne")
	if old then old:Destroy() end
	-- Animationen eines anderen Ladens nicht mitnehmen
	for _, name in ipairs({ "Oeffnen", "Feier" }) do
		local fx = windows.shop.body:FindFirstChild(name)
		if fx and ((name == "Oeffnen" and windows.shop.tab ~= "eier") or (name == "Feier" and windows.shop.tab ~= "taschen")) then fx:Destroy() end
	end
	list.Visible = true
	list.Position, list.Size = UDim2.new(0, -8, 0, 0), UDim2.new(1, 16, 1, 0)
	local money = taler()
	local grid = list:FindFirstChildOfClass("UIGridLayout")
	grid.CellSize = UDim2.new(0, 200, 0, 236)
	windows.shop.tick = nil
	local tab = windows.shop.tab
	if tab == "eier" then fillEggShop(money)
	elseif tab == "boosts" then fillBoostShop(list, grid, money)
	elseif tab == "auras" then fillAuraShop(list, grid, money)
	elseif tab == "taschen" then fillBagShop()
	else fillRobuxShop(money) end
end

-- ── Fenster: Gerüst mit Kopf, Reitern und Inhalt (Shop, Inventar, Welten) ──
local function clear(frame)
	for _, c in ipairs(frame:GetChildren()) do
		if c:IsA("GuiObject") then c:Destroy() end
	end
end

local function buildWindow(playerGui, key, iconName, title, tabs, fill)
	local w = { key = key, tabs = tabs, fill = fill, buttons = {}, tabLabels = {}, tab = tabs[1] and tabs[1][1] }
	local gui = new("ScreenGui", { Name = "Coinmaster" .. title, ResetOnSpawn = false, DisplayOrder = 5, Enabled = false, Parent = playerGui })
	local dim = new("TextButton", { Name = "Abdunkeln", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 0.45, Text = "", AutoButtonColor = false, Parent = gui })
	w.dim = dim
	dim.Activated:Connect(function() GameUI.Close(key) end)
	local win = new("Frame", { Name = "Fenster", Size = UDim2.new(0.84, 0, 0.84, 0), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = C.bg, Parent = gui }, {
		corner(R.XL),
	})
	w.frameStroke = stroke(C.gold, 3)
	w.frameStroke.Parent = win
	-- Fenster: oben warm angeleuchtet, unten tief; ein goldener Streifen unter dem Kopf
	w.bgGrad = new("UIGradient", { Rotation = 90, Color = ColorSequence.new({
		ColorSequenceKeypoint.new(0, C.bg2:Lerp(C.gold, 0.12)),
		ColorSequenceKeypoint.new(0.22, C.bg),
		ColorSequenceKeypoint.new(1, C.deep),
	}), Parent = win })
	win.BackgroundColor3 = Color3.new(1, 1, 1)
	new("Frame", { Name = "Zierlinie", Size = UDim2.new(1, -80, 0, 2), Position = UDim2.new(0.5, 0, 0, 82), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = Color3.new(1, 1, 1), BorderSizePixel = 0, Parent = win }, {
		new("UIGradient", { Color = ColorSequence.new(C.gold), Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 1), NumberSequenceKeypoint.new(0.5, 0.2), NumberSequenceKeypoint.new(1, 1) }) }),
	})
	-- funkelnde Sterne im Kopf
	for i = 1, 6 do
		local star = new("Frame", { Name = "Funkeln", Size = UDim2.new(0, 5, 0, 5), Position = UDim2.new(0.28 + i * 0.07, 0, 0, 14 + (i * 17) % 50), Rotation = 45, BackgroundColor3 = C.goldHi, BackgroundTransparency = 0.4, BorderSizePixel = 0, Parent = win })
		TweenService:Create(star, TweenInfo.new(0.7 + i * 0.17, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { BackgroundTransparency = 1, Size = UDim2.new(0, 2, 0, 2) }):Play()
	end
	w.win = win
	w.limit = new("UISizeConstraint", { MaxSize = Vector2.new(980, 640), Parent = win })
	w.baseScale = 1 -- am Handy kleiner, damit mehr hineinpasst
	w.scale = new("UIScale", { Scale = 1, Parent = win })
	local head = new("Frame", { Name = "Kopf", Size = UDim2.new(1, -40, 0, 64), Position = UDim2.new(0, 20, 0, 14), BackgroundTransparency = 1, Parent = win })
	local badge = new("Frame", { Size = UDim2.new(0, 56, 0, 56), BackgroundColor3 = C.gold, Parent = head }, {
		corner(R.M),
		gradient(C.goldHi, C.goldDark),
		stroke(C.goldDark, 2),
		icon(iconName, { Name = "Symbol", Size = UDim2.new(0, 40, 0, 40), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5) }),
	})
	w.badge = badge
	shine(badge, 3.8, 16)
	w.titleLabel = label({ Size = UDim2.new(0.5, 0, 0, 34), Position = UDim2.new(0, 70, 0, 2), Text = title, Font = FONT, TextSize = T.Hero, TextColor3 = C.cream, TextStrokeColor3 = C.goldDark, TextStrokeTransparency = 0.55, TextXAlignment = Enum.TextXAlignment.Left, Parent = head })
	w.sub = label({ Size = UDim2.new(0.6, 0, 0, 18), Position = UDim2.new(0, 70, 0, 38), Text = "", TextSize = T.Small, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, Font = MONO, Parent = head })
	-- Werkzeuge rechts im Kopf (z. B. „Zum Spawn“)
	w.tools = new("Frame", { Name = "Werkzeuge", Size = UDim2.new(0, 360, 0, 38), Position = UDim2.new(1, -58, 0, 8), AnchorPoint = Vector2.new(1, 0), BackgroundTransparency = 1, Parent = head }, {
		new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Right, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	local close = new("TextButton", { Name = "Schliessen", Size = UDim2.new(0, 46, 0, 46), Position = UDim2.new(1, 0, 0, 4), AnchorPoint = Vector2.new(1, 0), BackgroundColor3 = C.red, Text = "✕", Font = BODY, TextSize = T.Big, TextColor3 = Color3.new(1, 1, 1), Parent = head }, { corner(R.S) })
	pressable(close, function() GameUI.Close(key) end)
	local row = new("Frame", { Name = "Reiter", Size = UDim2.new(1, -40, 0, 40), Position = UDim2.new(0, 20, 0, 88), BackgroundTransparency = 1, Parent = win }, {
		new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	w.row = row
	for i, t in ipairs(tabs) do
		local b = new("TextButton", { Name = t[1], Size = UDim2.new(0, (t[3] or 132) + (t[4] and 24 or 0), 1, 0), BackgroundColor3 = C.bg2, Text = t[4] and "" or t[2], Font = FONT, TextSize = T.Medium, TextColor3 = C.ink, LayoutOrder = i, Parent = row }, { corner(R.Round) })
		if t[4] then
			-- Icon links, Text daneben
			icon(t[4], { Size = UDim2.new(0, 24, 0, 24), Position = UDim2.new(0, 14, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), Parent = b })
			w.tabLabels[t[1]] = label({ Size = UDim2.new(1, -50, 1, 0), Position = UDim2.new(0, 42, 0, 0), Text = t[2], Font = FONT, TextSize = T.Medium, TextXAlignment = Enum.TextXAlignment.Left, Parent = b })
		end
		w.buttons[t[1]] = b
		shine(b)
		pressable(b, function()
			w.tab = t[1]
			w.keep = {}
			if w.onTab then w.onTab(t[1]) end
			GameUI.Refresh(key)
		end)
	end
	-- ohne Reiter beginnt der Inhalt direkt unter dem Kopf
	local top = #tabs > 0 and 140 or 92
	w.body = new("Frame", { Name = "Inhalt", Size = UDim2.new(1, -40, 1, -top - 10), Position = UDim2.new(0, 20, 0, top), BackgroundTransparency = 1, Parent = win })
	w.gui = gui
	w.keep = {}
	windows[key] = w
	return w
end

-- Bildlauf, der beim Neuaufbau (gleicher Reiter) an seiner Stelle bleibt
local function scroller(w, parent, name, props, children)
	local base = { Name = name, BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 8, ScrollBarImageColor3 = C.gold, AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new(0, 0, 0, 0), Parent = parent }
	for k, v in pairs(props) do base[k] = v end
	local sf = new("ScrollingFrame", base, children)
	sf.CanvasPosition = w.keep[name] or Vector2.new(0, 0)
	return sf
end

-- ── Neu füllen: nur wenn nötig, höchstens einmal pro Bild ──
-- w.deps: wovon ein Fenster abhängt (Attribute, "Präfix_", "@taler", "@inventory", "@weather").
-- Ändern sich andere Werte, bleibt das Fenster stehen. Countdowns ändern nur ihren Text (w.tick).
local invVersion = 0
local function signature(w)
	if not w.deps then return "" end
	local parts = {}
	for _, d in ipairs(w.deps) do
		if d == "@taler" then
			table.insert(parts, tostring(taler()))
		elseif d == "@inventory" then
			table.insert(parts, tostring(invVersion))
		elseif d == "@weather" then
			table.insert(parts, tostring(ReplicatedStorage:GetAttribute("Weather")) .. "+" .. tostring(ReplicatedStorage:GetAttribute("Weather2")))
		elseif string.sub(d, -1) == "_" then
			local keys = {}
			for name, value in pairs(player:GetAttributes()) do
				if string.sub(name, 1, #d) == d then table.insert(keys, name .. "=" .. tostring(value)) end
			end
			table.sort(keys)
			table.insert(parts, table.concat(keys, ";"))
		else
			table.insert(parts, tostring(player:GetAttribute(d)))
		end
	end
	return table.concat(parts, "|")
end

local function rebuild(w)
	for _, t in ipairs(w.tabs) do
		local on = t[1] == w.tab
		local b = w.buttons[t[1]]
		b.BackgroundColor3 = on and C.gold or C.bg2
		b.TextColor3 = on and C.goldInk or C.ink
		if w.tabLabels[t[1]] then w.tabLabels[t[1]].TextColor3 = on and C.goldInk or C.ink end
		-- gewählter Reiter glänzt golden und springt beim Wechsel kurz auf
		local g = b:FindFirstChild("Glanzverlauf")
		if on and not g then
			new("UIGradient", { Name = "Glanzverlauf", Rotation = 90, Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(205, 190, 160)), Parent = b })
		elseif not on and g then
			g:Destroy()
		end
		if on and w.lastTab ~= t[1] and not Juice.calm() then
			local sc = b:FindFirstChildOfClass("UIScale")
			if sc then
				sc.Scale = 0.8
				TweenService:Create(sc, WIGGLE, { Scale = 1 }):Play()
			end
		end
	end
	w.lastTab = w.tab
	-- Bildlauf merken, dann neu füllen
	for _, d in ipairs(w.body:GetDescendants()) do
		if d:IsA("ScrollingFrame") then w.keep[d.Name] = d.CanvasPosition end
	end
	w.sig = signature(w)
	w.tick = nil
	w.builds = (w.builds or 0) + 1
	w.fill(w)
end

local queued = {}
local function schedule(w, force)
	if force then w.force = true end
	if queued[w] then return end
	queued[w] = true
	task.defer(function()
		queued[w] = nil
		local open = w.gui.Enabled and not w.closing
		if open and not w.busy and (w.force or signature(w) ~= w.sig) then
			rebuild(w)
		end
		w.force = false
	end)
end

-- Fenster neu füllen (nach einer Aktion im Fenster); mehrere Aufrufe im selben Bild zählen einmal
function GameUI.Refresh(key)
	local w = windows[key]
	if w then schedule(w, true) end
end
-- Spielstand hat sich geändert: nur Fenster, deren Daten betroffen sind
local function refreshWindows()
	for _, w in pairs(windows) do
		if w.gui.Enabled then schedule(w, false) end
	end
end
-- Countdowns in offenen Fenstern (jede Sekunde)
local function tickWindows()
	for _, w in pairs(windows) do
		if w.gui.Enabled and not w.closing and w.tick then
			local ok, err = pcall(w.tick)
			if not ok then warn("GameUI tick: " .. tostring(err)) end
		end
	end
end

function GameUI.Open(key, tab)
	local w = windows[key]
	if not w then return end
	for other, o in pairs(windows) do
		if other ~= key then
			o.gui.Enabled = false
			o.closing = false
		end
	end
	local wasOpen = w.gui.Enabled and not w.closing
	if tab and w.buttons[tab] then
		w.tab = tab
	elseif w.defaultTab and not wasOpen then
		w.tab = w.defaultTab()
	end
	w.keep = {}
	if w.onTab then w.onTab(w.tab) end
	w.closing = false
	w.gui.Enabled = true
	if not wasOpen then
		w.dim.BackgroundTransparency = 1
		TweenService:Create(w.dim, M.Normal, { BackgroundTransparency = 0.45 }):Play()
		if Juice.calm() then
			w.scale.Scale = w.baseScale
		else
			-- springt aus der Mitte auf und federt nach, dabei kippt es kurz
			w.scale.Scale = 0.6 * w.baseScale
			TweenService:Create(w.scale, TweenInfo.new(0.5, Enum.EasingStyle.Elastic, Enum.EasingDirection.Out, 0, false, 0), { Scale = w.baseScale }):Play()
			local frame = w.scale.Parent
			if frame and frame:IsA("GuiObject") then
				frame.Rotation = -4
				TweenService:Create(frame, TweenInfo.new(0.35, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Rotation = 0 }):Play()
			end
		end
	end
	rebuild(w)
end
-- Schließen mit kurzer Animation (schneller als das Öffnen)
local function hide(w)
	if not w.gui.Enabled or w.closing then return end
	w.closing = true
	TweenService:Create(w.scale, M.Exit, { Scale = 0.9 * w.baseScale }):Play()
	TweenService:Create(w.dim, M.Exit, { BackgroundTransparency = 1 }):Play()
	task.delay(Theme.ExitTime, function()
		if w.closing then
			w.gui.Enabled = false
			w.closing = false
		end
	end)
end
function GameUI.Close(key)
	if key == nil then
		for _, w in pairs(windows) do hide(w) end
	elseif windows[key] then
		hide(windows[key])
	end
end
-- wie oft ein Fenster neu gebaut wurde (zum Prüfen)
function GameUI.Builds(key)
	return windows[key] and windows[key].builds or 0
end
function GameUI.IsOpen(key)
	if key == nil then
		for _, w in pairs(windows) do
			if w.gui.Enabled and not w.closing then return true end
		end
		return false
	end
	local w = windows[key]
	return w ~= nil and w.gui.Enabled and not w.closing
end
function GameUI.Toggle(key, tab)
	if GameUI.IsOpen(key) and not tab then
		GameUI.Close(key)
	else
		GameUI.Open(key, tab)
	end
end

-- ── Shop ──
local function buildShop(playerGui)
	local w = buildWindow(playerGui, "shop", "shop", "Shop", TABS, fillShop)
	ui.shopList = new("ScrollingFrame", { Name = "Inhalt", Size = UDim2.new(1, 16, 1, 0), Position = UDim2.new(0, -8, 0, 0), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 8, ScrollBarImageColor3 = C.gold, AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new(0, 0, 0, 0), Parent = w.body }, {
		new("UIGridLayout", { CellSize = UDim2.new(0, 200, 0, 236), CellPadding = UDim2.new(0, 12, 0, 12), HorizontalAlignment = Enum.HorizontalAlignment.Center, SortOrder = Enum.SortOrder.LayoutOrder }),
		new("UIPadding", { PaddingTop = UDim.new(0, 12), PaddingBottom = UDim.new(0, 12), PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8) }),
	})
	w.onTab = function()
		ui.shopList.CanvasPosition = Vector2.new(0, 0)
		applyShopLook(w)
	end
end
function GameUI.OpenShop(tab) GameUI.Open("shop", tab) end
function GameUI.CloseShop() GameUI.Close("shop") end
function GameUI.IsShopOpen() return GameUI.IsOpen("shop") end

-- ── Inventar ──
local SORTS = { { "neu", "Neueste zuerst" }, { "wert", "Höchster Wert" }, { "selten", "Seltenste" }, { "name", "Name" } }
ui.invSort, ui.invTier, ui.invMut = 1, 0, false

-- Münz-Inventar: Stapel vom Server (InventoryEvent: erst alles, danach nur Änderungen)
-- Stapel { k = Schlüssel, i = Münz-Id, m = Mutation, n = Anzahl, v = Wert aller zusammen, t = neuester Fund }
local inventory = {}
function GameUI.ApplyInventory(kind, a, b)
	if kind == "full" then
		if type(a) == "string" then a = HttpService:JSONDecode(a) end
		inventory = {}
		for _, st in ipairs(a or {}) do inventory[st.k] = st end
	elseif kind == "set" then
		if type(b) == "string" then b = HttpService:JSONDecode(b) end
		inventory[a] = b
	end
	if ui.invSel and not inventory[ui.invSel] then ui.invSel = nil end
	invVersion = invVersion + 1
	refreshWindows()
end

local function coinEntries()
	local out = {}
	for key, st in pairs(inventory) do
		local coin = CoinData.Coins[st.i]
		if coin and st.n > 0 then
			table.insert(out, {
				Key = key, Coin = coin, Tier = CoinData.TierById[coin.Tier], Mutation = st.m and MutationData.Combo(st.m) or nil,
				At = st.t or 0, Count = st.n, Total = st.v, Value = math.floor(st.v / st.n * 100 + 0.5) / 100,
			})
		end
	end
	return out
end
local function coinTotal(entries)
	local n = 0
	for _, e in ipairs(entries) do n = n + e.Count end
	return n
end

-- ── Spawn: Dialoge, Kauf-Abfrage, Quests ──
-- eigene Ebene über dem HUD (unter den Effekten)
local function dialogLayer()
	if ui.dialogGui and ui.dialogGui.Parent then return ui.dialogGui end
	ui.dialogGui = new("ScreenGui", { Name = "CoinmasterDialog", ResetOnSpawn = false, DisplayOrder = 15, Parent = player:WaitForChild("PlayerGui") })
	return ui.dialogGui
end

-- NPC-Dialog: Name auf einer Plakette, Text erscheint Buchstabe für Buchstabe, darunter Antworten
-- { { Text, Funktion }, … }. Ein Klick auf den Text zeigt ihn sofort ganz. Jede Antwort schließt den Dialog.
function GameUI.Dialog(name, text, answers)
	local layer = dialogLayer()
	if ui.dialog then ui.dialog:Destroy() end
	answers = answers or { { "Tschüss" } }
	-- Höhe selbst rechnen (Text bis drei Zeilen, je Antwort 48)
	local textH = math.clamp(math.ceil(utf8.len(text) / 60) * 24, 26, 96)
	local boxH = 28 + textH + 10 + #answers * 48 + 8
	local holder = new("Frame", { Name = "Dialog", Size = UDim2.new(0, 620, 0, boxH + 17), Position = UDim2.new(0.5, 0, 1, -24), AnchorPoint = Vector2.new(0.5, 1), BackgroundTransparency = 1, Parent = layer })
	ui.dialog = holder
	local box = new("Frame", { Name = "Kasten", Size = UDim2.new(1, 0, 0, boxH), Position = UDim2.new(0, 0, 0, 17), BackgroundColor3 = C.bg, BackgroundTransparency = 0.04, Parent = holder }, {
		corner(R.L), stroke(C.gold, 3),
		new("UIPadding", { PaddingTop = UDim.new(0, 28), PaddingBottom = UDim.new(0, 16), PaddingLeft = UDim.new(0, 20), PaddingRight = UDim.new(0, 20) }),
		new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	new("TextLabel", { Name = "Sprecher", Size = UDim2.new(0, 24 + utf8.len(name) * 14, 0, 34), Position = UDim2.new(0, 16, 0, 0), BackgroundColor3 = C.gold, Text = "  " .. name .. "  ", Font = FONT, TextSize = T.Large, TextColor3 = C.goldInk, ZIndex = 3, Parent = holder }, { corner(R.Round) })
	local body = new("TextButton", { Name = "Text", Size = UDim2.new(1, 0, 0, textH), TextYAlignment = Enum.TextYAlignment.Top, BackgroundTransparency = 1, Text = "", Font = BODY, TextSize = T.Body, TextColor3 = C.ink, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 1, AutoButtonColor = false, Parent = box })
	local row = new("Frame", { Name = "Antworten", Size = UDim2.new(1, 0, 0, #answers * 48), BackgroundTransparency = 1, LayoutOrder = 2, Visible = false, Parent = box }, {
		new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	local function close()
		if ui.dialog == holder then ui.dialog = nil end
		holder:Destroy()
	end
	for i, a in ipairs(answers) do
		local b = new("TextButton", { Name = "Antwort" .. i, Size = UDim2.new(1, 0, 0, 40), BackgroundColor3 = C.line, Text = "▶  " .. a[1], Font = BODY, TextSize = T.Body, TextColor3 = C.ink, TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = i, Parent = row }, {
			corner(R.M), stroke(C.gold, 1), new("UIPadding", { PaddingLeft = UDim.new(0, 14) }),
		})
		pressable(b, function()
			close()
			if a[2] then task.spawn(a[2]) end
		end)
	end
	-- Schreibmaschine (utf8, damit Umlaute ganz bleiben)
	local chars = {}
	for _, c in utf8.codes(text) do table.insert(chars, utf8.char(c)) end
	local done = false
	local function finish()
		done = true
		body.Text = text
		row.Visible = true
	end
	pressable(body, function() if not done then finish() end end)
	if Juice.calm() then finish() else
		task.spawn(function()
			local shown = 0
			while not done and holder.Parent and shown < #chars do
				shown = math.min(#chars, shown + 2)
				body.Text = table.concat(chars, "", 1, shown)
				task.wait(0.03)
			end
			if holder.Parent and not done then finish() end
		end)
	end
	return holder
end

-- offenen NPC-Dialog schließen (z. B. wenn man vom Eingang weggeht)
function GameUI.CloseDialog()
	if ui.dialog then
		ui.dialog:Destroy()
		ui.dialog = nil
	end
end

-- Kauf-Abfrage: Titel, Text, Knopf; onYes nur beim Bestätigen
function GameUI.Confirm(title, text, yes, onYes)
	local layer = dialogLayer()
	if ui.confirm then ui.confirm:Destroy() end
	local shade = new("TextButton", { Name = "Abfrage", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 0.45, Text = "", AutoButtonColor = false, Parent = layer })
	ui.confirm = shade
	local box = new("Frame", { Name = "Kasten", Size = UDim2.new(0, 400, 0, 210), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = C.bg, Parent = shade }, {
		corner(R.L), stroke(C.gold, 3),
	})
	label({ Size = UDim2.new(1, -32, 0, 40), Position = UDim2.new(0, 16, 0, 16), Text = title, Font = FONT, TextSize = T.Large, Parent = box })
	label({ Size = UDim2.new(1, -32, 0, 70), Position = UDim2.new(0, 16, 0, 60), Text = text, TextSize = T.Body, TextColor3 = C.muted, TextWrapped = true, Font = TEXT, Parent = box })
	local function close() if ui.confirm == shade then ui.confirm = nil end shade:Destroy() end
	local no = new("TextButton", { Name = "Nein", Size = UDim2.new(0.5, -24, 0, 46), Position = UDim2.new(0, 16, 1, -62), BackgroundColor3 = C.line, Text = "Abbrechen", Font = FONT, TextSize = T.Body, TextColor3 = C.ink, Parent = box }, { corner(R.M) })
	local ok = new("TextButton", { Name = "Ja", Size = UDim2.new(0.5, -24, 0, 46), Position = UDim2.new(0.5, 8, 1, -62), BackgroundColor3 = C.green, Text = yes or "OK", Font = FONT, TextSize = T.Body, TextColor3 = Color3.new(1, 1, 1), Parent = box }, { corner(R.M) })
	pressable(no, close)
	pressable(ok, function() close() if onYes then task.spawn(onYes) end end)
	return shade
end

-- Fortschrittsbalken für Quests
local function questBar(parent, y, progress, goal, color)
	local bar = new("Frame", { Name = "Balken", Size = UDim2.new(1, 0, 0, 10), Position = UDim2.new(0, 0, 0, y), BackgroundColor3 = Color3.fromRGB(90, 80, 70), BackgroundTransparency = 0.4, Parent = parent }, { corner(R.Round) })
	new("Frame", { Size = UDim2.new(math.clamp(progress / math.max(goal, 1), 0, 1), 0, 1, 0), BackgroundColor3 = color, Parent = bar }, { corner(R.Round) })
	return bar
end

-- Quest-Fenster des Quest-Gebers: Pergament, Story-Quest oben, drei Tagesquests darunter, „Abholen“ wenn geschafft.
-- st = { Daily = { { Text, Progress, Goal, Reward, Done } }, Story = { Nr, Of, Text, Progress, Goal, Reward }, ResetIn }
function GameUI.Quests(st, claim)
	local layer = dialogLayer()
	if ui.quests then ui.quests:Destroy() end
	st = st or { Daily = {} }
	local shade = new("TextButton", { Name = "Quests", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 0.5, Text = "", AutoButtonColor = false, Parent = layer })
	ui.quests = shade
	local box = new("Frame", { Name = "Pergament", Size = UDim2.new(0, 540, 0, 480), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = Color3.fromRGB(246, 232, 200), Parent = shade }, {
		corner(R.L), stroke(Color3.fromRGB(120, 80, 40), 4),
	})
	local ink = Color3.fromRGB(70, 44, 20)
	local function close() if ui.quests == shade then ui.quests = nil end shade:Destroy() end
	label({ Size = UDim2.new(1, -80, 0, 40), Position = UDim2.new(0, 20, 0, 14), Text = "📜 Quests", Font = FONT, TextSize = T.Large, TextColor3 = ink, TextXAlignment = Enum.TextXAlignment.Left, Parent = box })
	local x = new("TextButton", { Name = "Zu", Size = UDim2.new(0, 40, 0, 40), Position = UDim2.new(1, -54, 0, 14), BackgroundColor3 = C.red, Text = "✕", Font = FONT, TextSize = T.Large, TextColor3 = Color3.new(1, 1, 1), Parent = box }, { corner(R.Round) })
	pressable(x, close)
	local function row(y, title, q, kind, nr, color)
		local r = new("Frame", { Size = UDim2.new(1, -40, 0, 80), Position = UDim2.new(0, 20, 0, y), BackgroundColor3 = Color3.fromRGB(255, 246, 222), Parent = box }, {
			corner(R.M), stroke(color, 2),
		})
		label({ Size = UDim2.new(1, -150, 0, 16), Position = UDim2.new(0, 12, 0, 8), Text = title, TextSize = T.Tiny, TextColor3 = color, TextXAlignment = Enum.TextXAlignment.Left, Parent = r })
		label({ Size = UDim2.new(1, -150, 0, 22), Position = UDim2.new(0, 12, 0, 24), Text = q.Text, TextSize = T.Body, TextColor3 = ink, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = r })
		local holder = new("Frame", { Size = UDim2.new(1, -150, 0, 28), Position = UDim2.new(0, 12, 0, 48), BackgroundTransparency = 1, Parent = r })
		questBar(holder, 0, q.Progress, q.Goal, color)
		label({ Size = UDim2.new(1, 0, 0, 14), Position = UDim2.new(0, 0, 0, 13), Text = GameUI.Format(q.Progress) .. " / " .. GameUI.Format(q.Goal) .. " · " .. GameUI.Format(q.Reward) .. " Moneten", TextSize = T.Tiny, TextColor3 = ink, Font = MONO, TextXAlignment = Enum.TextXAlignment.Left, Parent = holder })
		local ready = not q.Done and q.Progress >= q.Goal
		local b = new("TextButton", { Name = "Abholen", Size = UDim2.new(0, 116, 0, 42), Position = UDim2.new(1, -12, 0.5, 0), AnchorPoint = Vector2.new(1, 0.5), BackgroundColor3 = q.Done and C.line or (ready and C.green or Color3.fromRGB(200, 178, 136)), Text = q.Done and "✔ Erledigt" or (ready and "Abholen" or "Läuft …"), Font = FONT, TextSize = T.Body, TextColor3 = Color3.new(1, 1, 1), AutoButtonColor = ready, Parent = r }, { corner(R.M) })
		if ready then
			pressable(b, function()
				close()
				claim(kind, nr)
			end)
		end
	end
	local y = 66
	if st.Story then
		row(y, "STORY " .. st.Story.Nr .. " / " .. st.Story.Of, st.Story, "story", st.Story.Nr, Color3.fromRGB(150, 70, 200))
	else
		label({ Size = UDim2.new(1, -40, 0, 80), Position = UDim2.new(0, 20, 0, y), Text = "🏆 Alle Story-Quests geschafft!", TextSize = T.Body, TextColor3 = ink, Parent = box })
	end
	y = y + 96
	label({ Size = UDim2.new(1, -40, 0, 20), Position = UDim2.new(0, 20, 0, y), Text = "TAGESQUESTS · neu in " .. (function(t) return math.floor(t / 3600) .. " Std " .. math.floor(t % 3600 / 60) .. " Min" end)(math.max(0, st.ResetIn or 0)), TextSize = T.Small, TextColor3 = ink, Font = MONO, TextXAlignment = Enum.TextXAlignment.Left, Parent = box })
	y = y + 26
	for i, q in ipairs(st.Daily or {}) do
		row(y, "TAG " .. i, q, "daily", i, Color3.fromRGB(50, 140, 80))
		y = y + 88
	end
	return shade
end

-- verfolgte Quests rechts unter Moneten und Wetter (nur offene)
function GameUI.QuestTracker(st)
	local layer = dialogLayer()
	local frame = ui.questTracker
	if not frame or not frame.Parent then
		frame = new("Frame", { Name = "QuestAnzeige", Size = UDim2.new(0, 240, 0, 40), Position = UDim2.new(1, -16, 0, 232), AnchorPoint = Vector2.new(1, 0), BackgroundColor3 = C.bg, BackgroundTransparency = 0.25, Parent = layer }, {
			corner(R.M), stroke(C.gold, 2),
			new("UIPadding", { PaddingTop = UDim.new(0, 8), PaddingBottom = UDim.new(0, 8), PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10) }),
			new("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }),
		})
		ui.questTracker = frame
	end
	clear(frame)
	local open = {}
	if st and st.Story then table.insert(open, { "📖", st.Story, Color3.fromRGB(196, 130, 255) }) end
	for _, q in ipairs((st and st.Daily) or {}) do
		if not q.Done then table.insert(open, { "☀", q, Color3.fromRGB(125, 230, 150) }) end
	end
	frame.Visible = #open > 0
	frame.Size = UDim2.new(0, 240, 0, 16 + 18 + #open * 38)
	label({ Size = UDim2.new(1, 0, 0, 18), Text = "QUESTS", TextSize = T.Tiny, TextColor3 = C.gold, Font = MONO, TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 0, Parent = frame })
	for i, e in ipairs(open) do
		local q = e[2]
		local item = new("Frame", { Size = UDim2.new(1, 0, 0, 32), BackgroundTransparency = 1, LayoutOrder = i, Parent = frame })
		local ready = q.Progress >= q.Goal
		label({ Size = UDim2.new(1, 0, 0, 16), Text = e[1] .. " " .. q.Text, TextSize = T.Tiny, TextColor3 = ready and C.green or C.ink, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = item })
		questBar(item, 20, q.Progress, q.Goal, e[3])
	end
end

-- Wert des Münz-Inventars als Satz für den Händler
function GameUI.InventoryWorth()
	local n, sum = 0, 0
	for _, e in ipairs(coinEntries()) do n = n + e.Count sum = sum + e.Total end
	if n == 0 then return "Deine Taschen sind leer. Sammle Münzen und komm wieder!" end
	return "Du trägst " .. GameUI.Format(n) .. " Münzen bei dir. Zusammen sind sie " .. GameUI.Format(math.floor(sum)) .. " Moneten wert. Soll ich sie dir abkaufen?"
end

local function firstLetter(text)
	return text:match("^[%z\\1-\\127\\194-\\244][\\128-\\191]*") or "?"
end

-- Münze aus Frames: Metall-Verlauf, Rand in Stufenfarbe, innerer Ring, Anfangsbuchstabe
local function coinDisc(parent, entry, size, position)
	local metal = entry.Coin.Metal
	local disc = new("Frame", { Name = "Muenze", Size = UDim2.new(0, size, 0, size), Position = position, AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = Color3.new(1, 1, 1), Parent = parent }, {
		corner(R.Round),
		stroke(entry.Tier.Color, math.max(2, size / 22)),
		new("UIGradient", { Rotation = 45, Color = ColorSequence.new({ ColorSequenceKeypoint.new(0, metal.Light), ColorSequenceKeypoint.new(0.5, metal.Mid), ColorSequenceKeypoint.new(1, metal.Dark) }) }),
	})
	new("Frame", { Name = "Ring", Size = UDim2.new(0.72, 0, 0.72, 0), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1, Parent = disc }, {
		corner(R.Round),
		stroke(metal.Dark, math.max(1, size / 40)),
	})
	label({ Size = UDim2.new(1, 0, 1, 0), Text = firstLetter(entry.Coin.Name), Font = FONT, TextSize = size * 0.42, TextColor3 = metal.Dark, Parent = disc })
	if entry.Mutation then
		new("Frame", { Name = "Mutation", Size = UDim2.new(0, size * 0.26, 0, size * 0.26), Position = UDim2.new(0.86, 0, 0.02, 0), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = entry.Mutation.Color, ZIndex = 2, Parent = disc }, {
			corner(R.Round),
			stroke(C.bg, 2),
		})
	end
	return disc
end

local function pill(parent, text, color, y)
	local width = math.max(60, utf8.len(text) * 8 + 22)
	return new("TextLabel", { Size = UDim2.new(0, width, 0, 22), Position = UDim2.new(0.5, 0, 0, y), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = color, BackgroundTransparency = 0.75, Text = text, TextColor3 = color, Font = BODY, TextSize = T.Tiny, Parent = parent }, {
		corner(R.Round),
		stroke(color, 1),
	})
end

local function smallButton(parent, text, order, width, onClick, on)
	local b = new("TextButton", { Size = UDim2.new(0, width, 0, 34), BackgroundColor3 = on and C.gold or C.bg2, Text = text, Font = BODY, TextSize = T.Small, TextColor3 = on and C.goldInk or C.ink, LayoutOrder = order, Parent = parent }, {
		corner(R.S),
		stroke(C.line, 1),
	})
	pressable(b, onClick)
	return b
end

local function sell(key, count, button)
	local ok, text
	if key == nil then
		ok, text = options.Invoke("sellNormal")
	else
		ok, text = options.Invoke("sell", key, count)
	end
	if result(ok, text) then
		if button then GameUI.FlyCoins(button, math.min(8, (count or 6) + 2)) end
		if GameUI.OnSold then pcall(GameUI.OnSold, count) end
		GameUI.Refresh("inventar")
	end
end

local function fillCoins(w, entries)
	local cap = attr("Slots", 30)
	local total = coinTotal(entries)
	local full = total >= cap
	local main = new("Frame", { Name = "Muenzen", Size = UDim2.new(1, -276, 1, 0), BackgroundTransparency = 1, Parent = w.body })
	local bar = new("Frame", { Name = "Werkzeuge", Size = UDim2.new(1, 0, 0, 36), BackgroundTransparency = 1, Parent = main }, {
		new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	label({ Size = UDim2.new(0, 130, 1, 0), Text = total .. " / " .. cap .. " Plätze" .. (full and " · voll" or ""), Font = FONT, TextSize = T.Medium, TextColor3 = full and C.red or C.ink, TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 1, Parent = bar })
	smallButton(bar, "↕ " .. SORTS[ui.invSort][2], 2, 150, function()
		ui.invSort = ui.invSort % #SORTS + 1
		w.keep = {}
		GameUI.Refresh("inventar")
	end)
	local tierName = ui.invTier == 0 and "Alle Stufen" or CoinData.Tiers[ui.invTier].Name
	smallButton(bar, "◆ " .. tierName, 3, 130, function()
		ui.invTier = (ui.invTier + 1) % (#CoinData.Tiers + 1)
		w.keep = {}
		GameUI.Refresh("inventar")
	end)
	smallButton(bar, (ui.invMut and "☑" or "☐") .. " Nur Mutationen", 4, 140, function()
		ui.invMut = not ui.invMut
		w.keep = {}
		GameUI.Refresh("inventar")
	end, ui.invMut)

	-- filtern und sortieren
	local list = {}
	for _, e in ipairs(entries) do
		if (ui.invTier == 0 or e.Tier.Index == ui.invTier) and (not ui.invMut or e.Mutation) then
			table.insert(list, e)
		end
	end
	local by = SORTS[ui.invSort][1]
	table.sort(list, function(a, b)
		if by == "wert" and a.Value ~= b.Value then return a.Value > b.Value end
		if by == "selten" and a.Tier.Index ~= b.Tier.Index then return a.Tier.Index > b.Tier.Index end
		if by == "selten" and a.Value ~= b.Value then return a.Value > b.Value end
		if by == "name" and a.Coin.Name ~= b.Coin.Name then return a.Coin.Name < b.Coin.Name end
		if a.At ~= b.At then return a.At > b.At end
		return a.Key > b.Key
	end)

	if #list == 0 then
		label({ Size = UDim2.new(1, 0, 0, 80), Position = UDim2.new(0, 0, 0, 60), Text = #entries > 0 and "Keine Münze passt zum Filter." or "Noch keine Münzen. Mit „Münze suchen“ findest du welche.", TextColor3 = C.muted, TextSize = T.Body, TextWrapped = true, Parent = main })
	else
		local grid = scroller(w, main, "Raster", { Size = UDim2.new(1, 8, 1, -46), Position = UDim2.new(0, 0, 0, 46) }, {
			new("UIGridLayout", { CellSize = UDim2.new(0, 104, 0, 128), CellPadding = UDim2.new(0, 10, 0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
			new("UIPadding", { PaddingTop = UDim.new(0, 4), PaddingBottom = UDim.new(0, 8), PaddingLeft = UDim.new(0, 2), PaddingRight = UDim.new(0, 12) }),
		})
		for order, e in ipairs(list) do
			local selected = ui.invSel == e.Key
			local cell = new("TextButton", { Name = "Muenze" .. order, BackgroundColor3 = C.bg2, Text = "", AutoButtonColor = false, LayoutOrder = order, Parent = grid }, {
				corner(R.M),
				stroke(selected and C.goldHi or e.Tier.Color, selected and 3 or 1.5),
			})
			coinDisc(cell, e, 62, UDim2.new(0.5, 0, 0, 8))
			label({ Size = UDim2.new(1, -10, 0, 18), Position = UDim2.new(0, 5, 0, 76), Text = e.Coin.Name, TextScaled = true, Font = BODY, Parent = cell })
			label({ Size = UDim2.new(1, -10, 0, 18), Position = UDim2.new(0, 5, 0, 98), Text = GameUI.Format(e.Value), TextSize = T.Small, Font = MONO, TextColor3 = C.goldHi, Parent = cell })
			if e.Count > 1 then
				new("TextLabel", { Name = "Anzahl", Size = UDim2.new(0, 34, 0, 20), Position = UDim2.new(1, -4, 0, 4), AnchorPoint = Vector2.new(1, 0), BackgroundColor3 = C.bg, Text = "×" .. e.Count, Font = BODY, TextSize = T.Tiny, TextColor3 = C.ink, ZIndex = 3, Parent = cell }, { corner(R.Round), stroke(e.Tier.Color, 1) })
			end
			pressable(cell, function()
				ui.invSel = e.Key
				GameUI.Refresh("inventar")
			end)
		end
	end

	-- Seitenleiste: gewählte Münze und Verkaufen
	local side = new("Frame", { Name = "Auswahl", Size = UDim2.new(0, 262, 1, 0), Position = UDim2.new(1, -262, 0, 0), BackgroundColor3 = C.bg2, Parent = w.body }, {
		corner(R.L),
		stroke(C.line, 2),
		new("UIPadding", { PaddingLeft = UDim.new(0, 14), PaddingRight = UDim.new(0, 14), PaddingTop = UDim.new(0, 14), PaddingBottom = UDim.new(0, 14) }),
	})
	local sel = nil
	for _, e in ipairs(entries) do
		if e.Key == ui.invSel then sel = e end
	end
	if sel then
		GameUI.CoinView(side, sel, 92, UDim2.new(0.5, 0, 0, -6), true)
		pill(side, sel.Tier.Name, sel.Tier.Color, 90)
		label({ Size = UDim2.new(1, 0, 0, 24), Position = UDim2.new(0, 0, 0, 116), Text = sel.Coin.Name, Font = FONT, TextScaled = true, Parent = side })
		local y = 144
		if sel.Mutation then
			pill(side, sel.Mutation.Name .. " ×" .. tostring(sel.Mutation.Multiplier):gsub("%.", ","), sel.Mutation.Color, y)
			y = y + 28
		end
		label({ Size = UDim2.new(1, 0, 0, 32), Position = UDim2.new(0, 0, 0, y), Text = sel.Coin.Text, TextSize = T.Tiny, TextWrapped = true, TextColor3 = C.muted, Font = TEXT, Parent = side })
		label({ Size = UDim2.new(1, 0, 0, 18), Position = UDim2.new(0, 0, 0, y + 34), Text = (sel.Count > 1 and (sel.Count .. " Stück · je ") or "Wert: ") .. GameUI.Format(sel.Value) .. " Moneten", TextSize = T.Small, TextColor3 = C.goldHi, Parent = side })
		-- eine verkaufen oder den ganzen Stapel
		local row = new("Frame", { Name = "Verkaufen", Size = UDim2.new(1, 0, 0, 40), Position = UDim2.new(0, 0, 1, -110), BackgroundTransparency = 1, Parent = side })
		local one = new("Frame", { Size = UDim2.new(sel.Count > 1 and 0.5 or 1, sel.Count > 1 and -4 or 0, 1, 0), BackgroundTransparency = 1, Parent = row })
		local b
		b = actionButton(one, "Verkaufen · " .. GameUI.Format(sel.Value), C.green, true, function() sell(sel.Key, 1, b) end)
		b.Size = UDim2.new(1, 0, 1, 0)
		if sel.Count > 1 then b.TextSize = T.Small end
		if sel.Count > 1 then
			local stack = new("Frame", { Size = UDim2.new(0.5, -4, 1, 0), Position = UDim2.new(0.5, 4, 0, 0), BackgroundTransparency = 1, Parent = row })
			local all
			all = actionButton(stack, "Alle ×" .. sel.Count .. " · " .. GameUI.Format(sel.Total), C.green, true, function() sell(sel.Key, sel.Count, all) end)
			all.Size = UDim2.new(1, 0, 1, 0)
			all.TextSize = T.Small
		end
	else
		icon("coin", { Size = UDim2.new(0, 46, 0, 46), Position = UDim2.new(0.5, 0, 0, 32), AnchorPoint = Vector2.new(0.5, 0), Parent = side })
		label({ Size = UDim2.new(1, 0, 0, 60), Position = UDim2.new(0, 0, 0, 84), Text = "Wähle eine Münze, um sie dir anzusehen oder zu verkaufen.", TextSize = T.Small, TextWrapped = true, TextColor3 = C.muted, Parent = side })
	end
	local normal = 0
	for _, e in ipairs(entries) do
		if e.Tier.Index == 1 and not e.Mutation then normal = normal + e.Count end
	end
	local all
	all = actionButton(side, "Alle normalen verkaufen (" .. normal .. ")", C.blue, normal > 0, function() sell(nil, normal, all) end)
	all.Position = UDim2.new(0, 0, 1, -62)
	all.TextSize = T.Body
	label({ Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 1, -16), Text = "Münzen mit Mutation bleiben im Inventar.", TextSize = T.Tiny, TextColor3 = C.muted, Font = TEXT, Parent = side })
end

local function fillEggs(w)
	local list = scroller(w, w.body, "Eier", { Size = UDim2.new(1, 8, 1, -50) }, {
		new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
		new("UIPadding", { PaddingRight = UDim.new(0, 14) }),
	})
	local any = false
	for i, egg in ipairs(EggData.Eggs) do
		local n = attr("Egg_" .. egg.Id, 0)
		if n > 0 then
			any = true
			local row = new("Frame", { Name = egg.Id, Size = UDim2.new(1, 0, 0, 70), BackgroundColor3 = C.bg2, LayoutOrder = i, Parent = list }, {
				corner(R.M),
				stroke(egg.Glow, 2),
			})
			GameUI.EggView(row, egg, UDim2.new(0, 62, 0, 62), UDim2.new(0, 40, 0.5, -31), 1.35)
			label({ Size = UDim2.new(0.6, 0, 0, 24), Position = UDim2.new(0, 76, 0, 12), Text = egg.Name, Font = FONT, TextSize = T.Large, TextXAlignment = Enum.TextXAlignment.Left, Parent = row })
			label({ Size = UDim2.new(0.6, 0, 0, 18), Position = UDim2.new(0, 76, 0, 38), Text = egg.RankName, TextSize = T.Small, TextColor3 = egg.Glow, TextXAlignment = Enum.TextXAlignment.Left, Parent = row })
			label({ Size = UDim2.new(0, 90, 1, 0), Position = UDim2.new(1, -270, 0, 0), Text = "×" .. n, Font = FONT, TextSize = T.Title, TextColor3 = C.goldHi, TextXAlignment = Enum.TextXAlignment.Right, Parent = row })
			-- Schlüpfen: das Haustier kommt unter „Haustiere“
			local hold = new("Frame", { Size = UDim2.new(0, 150, 0, 44), Position = UDim2.new(1, -164, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), BackgroundTransparency = 1, Parent = row })
			local hb = actionButton(hold, "🐣 Schlüpfen", C.green, true, function()
				local ok, msg, petId = options.Invoke("hatch", egg.Id)
				if not ok then result(ok, msg, egg.Glow) return end
				GameUI.PlayHatch(egg.Id, petId, function()
					result(true, msg, egg.Glow, "Geschlüpft!")
					GameUI.PetReveal(petId)
				end)
			end)
			hb.Size = UDim2.new(1, 0, 1, 0)
			hb.Position = UDim2.new(0, 0, 0, 0)
		end
	end
	if not any then
		label({ Size = UDim2.new(1, 0, 0, 40), Text = "Noch keine Eier. Im Shop gibt es welche.", TextSize = T.Body, TextColor3 = C.muted, Parent = list })
	end
	label({ Size = UDim2.new(1, -190, 0, 40), Position = UDim2.new(0, 0, 1, -40), Text = "„Schlüpfen“ öffnet ein Ei. Das Haustier wird mit Früchten aus dem Garten stärker.", TextSize = T.Small, TextWrapped = true, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, Font = TEXT, Parent = w.body })
	local shop = new("TextButton", { Name = "ZumShop", Size = UDim2.new(0, 170, 0, 40), Position = UDim2.new(1, 0, 1, 0), AnchorPoint = Vector2.new(1, 1), BackgroundColor3 = C.green, Text = "Eier kaufen", Font = FONT, TextSize = T.Medium, TextColor3 = Color3.new(1, 1, 1), Parent = w.body }, { corner(R.S) })
	pressable(shop, function() GameUI.Open("shop", "eier") end)
end

-- ── Edelsteine (Juwelnebel) ──
-- Ein Edelstein als Fläche: runde Schliffe als Kreis/Oval, die anderen als gedrehte Raute, mit Glanz
local function gemIcon(parent, gem, size, props)
	local holder = new("Frame", { Name = "Edelstein", Size = UDim2.new(0, size, 0, size), BackgroundTransparency = 1, Parent = parent })
	for k, v in pairs(props or {}) do holder[k] = v end
	local round = gem.Cut == "rund" or gem.Cut == "oval"
	local stone = new("Frame", { Name = "Stein", Size = round and UDim2.new(gem.Cut == "oval" and 0.78 or 0.9, 0, 0.9, 0) or UDim2.new(0.66, 0, 0.66, 0), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = round and 0 or 45, BackgroundColor3 = Color3.new(1, 1, 1), Parent = holder }, {
		corner(round and R.Round or UDim.new(0, math.floor(size * 0.08))),
		new("UIGradient", { Rotation = round and 135 or 90, Color = ColorSequence.new({ ColorSequenceKeypoint.new(0, gem.Light), ColorSequenceKeypoint.new(0.45, gem.Color), ColorSequenceKeypoint.new(1, gem.Dark) }) }),
		new("UIStroke", { Color = gem.Dark, Thickness = math.max(1, math.floor(size / 28)) }),
	})
	-- Tafel (obere Facette) und Glanzpunkt
	new("Frame", { Size = UDim2.new(0.42, 0, 0.42, 0), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = gem.Light, BackgroundTransparency = 0.45, Parent = stone }, {
		corner(round and R.Round or UDim.new(0, 2)),
	})
	new("Frame", { Size = UDim2.new(0.16, 0, 0.16, 0), Position = UDim2.new(0.24, 0, 0.2, 0), BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.15, Parent = stone }, {
		corner(R.Round),
	})
	return holder
end
GameUI.GemIcon = gemIcon

local function gemEntries()
	local list = {}
	for _, gem in ipairs(GemData.Gems) do
		local n = attr("Gem_" .. gem.Id, 0)
		if n > 0 then table.insert(list, { Gem = gem, Tier = CoinData.TierById[gem.Tier], N = n, V = attr("GemValue_" .. gem.Id, 0) }) end
	end
	-- seltene zuerst
	table.sort(list, function(a, b)
		if a.Tier.Index ~= b.Tier.Index then return a.Tier.Index > b.Tier.Index end
		return a.Gem.Index < b.Gem.Index
	end)
	return list
end

local function fillGems(w)
	local entries = gemEntries()
	local list = scroller(w, w.body, "Edelsteine", { Size = UDim2.new(1, 8, 1, -58) }, {
		new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
		new("UIPadding", { PaddingRight = UDim.new(0, 14), PaddingTop = UDim.new(0, 2) }),
	})
	local total, count = 0, 0
	for i, e in ipairs(entries) do
		total, count = total + e.V, count + e.N
		local row = new("Frame", { Name = e.Gem.Id, Size = UDim2.new(1, 0, 0, 74), BackgroundColor3 = C.bg2, LayoutOrder = i, Parent = list }, {
			corner(R.M),
			stroke(e.Tier.Color, 2),
		})
		gemIcon(row, e.Gem, 58, { Position = UDim2.new(0, 10, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5) })
		label({ Size = UDim2.new(1, -420, 0, 24), Position = UDim2.new(0, 80, 0, 12), Text = e.Gem.Name, Font = FONT, TextSize = T.Large, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = row })
		label({ Size = UDim2.new(1, -420, 0, 18), Position = UDim2.new(0, 80, 0, 40), Text = e.Tier.Name .. " · " .. GameUI.Format(math.floor(e.V / e.N + 0.5)) .. " Staub pro Stein", TextSize = T.Small, TextColor3 = e.Tier.Color, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = row })
		label({ Size = UDim2.new(0, 70, 1, 0), Position = UDim2.new(1, -330, 0, 0), Text = "×" .. e.N, Font = FONT, TextSize = T.Title, TextColor3 = C.goldHi, TextXAlignment = Enum.TextXAlignment.Right, Parent = row })
		local one = new("Frame", { Size = UDim2.new(0, 110, 0, 40), Position = UDim2.new(1, -244, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), BackgroundTransparency = 1, Parent = row })
		actionButton(one, "1 verkaufen", C.blue, true, function()
			result(options.Invoke("sellGem", e.Gem.Id, "1"), nil, e.Gem.Color)
		end).TextSize = T.Small
		local all = new("Frame", { Size = UDim2.new(0, 118, 0, 40), Position = UDim2.new(1, -126, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), BackgroundTransparency = 1, Parent = row })
		actionButton(all, "Alle · " .. GameUI.Format(math.floor(e.V + 0.5)), C.green, true, function()
			result(options.Invoke("sellGem", e.Gem.Id, tostring(e.N)), nil, e.Gem.Color)
			if GameUI.FlyCoins then GameUI.FlyCoins(all, 6) end
		end).TextSize = T.Small
	end
	if #entries == 0 then
		label({ Size = UDim2.new(1, -40, 0, 80), Position = UDim2.new(0, 20, 0, 40), Text = "Noch keine Edelsteine. Du findest sie im Juwelnebel, der Galaxie hinter der Supernova (Welten > Supernova).", TextSize = T.Body, TextWrapped = true, TextColor3 = C.muted, Font = TEXT, Parent = list })
	end
	local bag = GemData.Bag(attr("GemBag", 1))
	label({ Size = UDim2.new(1, -330, 0, 44), Position = UDim2.new(0, 0, 1, -44), Text = "💎 " .. count .. " / " .. GameUI.Format(bag.Capacity) .. " in deiner Tasche „" .. bag.Name .. "“. Größere Taschen gibt es im Shop.", TextSize = T.Small, TextWrapped = true, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, Font = TEXT, Parent = w.body })
	local holder = new("Frame", { Size = UDim2.new(0, 310, 0, 46), Position = UDim2.new(1, 0, 1, 0), AnchorPoint = Vector2.new(1, 1), BackgroundTransparency = 1, Parent = w.body })
	local b
	b = actionButton(holder, count > 0 and ("Alle verkaufen · " .. GameUI.Format(math.floor(total + 0.5)) .. " Staub") or "Alle verkaufen", C.gem, count > 0, function()
		if result(options.Invoke("sellGems"), nil, C.gemHi) and GameUI.FlyCoins then GameUI.FlyCoins(b, 10) end
	end)
	b.Size = UDim2.new(1, 0, 1, 0)
	b.Position = UDim2.new(0, 0, 0, 0)
end

local function gemTotal()
	local n = 0
	for _, gem in ipairs(GemData.Gems) do
		n = n + attr("Gem_" .. gem.Id, 0)
	end
	return n
end

local function fillInventory(w)
	clear(w.body)
	clear(w.tools)
	local entries = coinEntries()
	local eggs = 0
	for _, egg in ipairs(EggData.Eggs) do
		eggs = eggs + attr("Egg_" .. egg.Id, 0)
	end
	local gems = gemTotal()
	w.sub.Text = coinTotal(entries) .. " Münzen · " .. eggs .. " Eier" .. (gems > 0 and (" · " .. gems .. " Edelsteine") or "")
	if w.tab == "eier" then
		fillEggs(w)
	elseif w.tab == "edelsteine" then
		fillGems(w)
	elseif w.tab == "tiere" then
		GameUI._fillPets(w)
	elseif w.tab == "fruechte" then
		GameUI._fillFruits(w)
	else
		fillCoins(w, entries)
	end
end

local function buildInventory(playerGui)
	buildWindow(playerGui, "inventar", "bag", "Inventar", { { "muenzen", "Münzen", 110, "coin" }, { "edelsteine", "Edelsteine", 130, "gem" }, { "fruechte", "Früchte", 104, "sprout" }, { "eier", "Eier", 80, "egg" }, { "tiere", "Haustiere", 124, "paw" } }, fillInventory)
end
function GameUI.OpenInventory(tab) GameUI.Open("inventar", tab) end

-- ── Welten ──
local function worldState()
	return {
		Owned = WorldData.ParseList(attr("Worlds", "")),
		Portals = WorldData.ParseList(attr("Portals", "p1")),
		Moneten = taler(),
		Staub = attr("Diamantstaub", 0),
		Rebirths = attr("Rebirths", 0),
		Supernovas = attr("Supernovas", 0),
	}
end
local function decimal(n)
	local text = string.format("%.2f", n):gsub("0+$", ""):gsub("%.$", "")
	return (text:gsub("%.", ","))
end

local function toolButton(parent, text, order, enabled, onClick)
	local b = new("TextButton", { Size = UDim2.new(0, 132, 1, 0), BackgroundColor3 = C.bg2, Text = text, Font = BODY, TextSize = T.Small, TextColor3 = C.ink, AutoButtonColor = enabled, LayoutOrder = order, Parent = parent }, {
		corner(R.S),
		stroke(C.line, 1),
	})
	if not enabled then b.TextTransparency = 0.5 end
	pressable(b, function()
		if enabled then onClick() end
	end)
	return b
end

local function worldCard(parent, st, world, number, order, here)
	local owned = WorldData.Owns(st, world.Id)
	local accent = world.Accent or C.line
	local c = card(parent, here and C.goldHi or (owned and accent or C.line))
	c.Name = world.Id
	c.LayoutOrder = order
	local img = new("Frame", { Name = "Bild", Size = UDim2.new(1, 0, 0, 92), BackgroundColor3 = Color3.new(1, 1, 1), Parent = c }, {
		corner(R.S),
	})
	if world.ComingSoon then
		img.BackgroundColor3 = C.line
		label({ Size = UDim2.new(1, 0, 1, 0), Text = "?", Font = FONT, TextSize = 46, TextColor3 = C.muted, Parent = img })
		label({ Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 0, 98), Text = "···", TextSize = T.Tiny, TextColor3 = C.muted, Font = MONO, Parent = c })
		label({ Size = UDim2.new(1, 0, 0, 24), Position = UDim2.new(0, 0, 0, 116), Text = "Coming soon", Font = FONT, TextSize = T.Large, Parent = c })
		label({ Size = UDim2.new(1, 0, 0, 30), Position = UDim2.new(0, 0, 0, 142), Text = "Kommt mit einem späteren Update.", TextSize = T.Tiny, TextWrapped = true, TextColor3 = C.muted, Font = TEXT, Parent = c })
		actionButton(c, "Bald", C.line, false, function() end)
		return c
	end
	new("UIGradient", { Rotation = 120, Color = ColorSequence.new(world.Ground, accent), Parent = img })
	GameUI.WorldView(img, world)
	if here then
		new("TextLabel", { Size = UDim2.new(0, 100, 0, 22), Position = UDim2.new(0, 8, 0, 8), BackgroundColor3 = C.gold, Text = "Du bist hier", Font = BODY, TextSize = T.Tiny, TextColor3 = C.goldInk, Parent = img }, { corner(R.Round) })
	end
	label({ Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 0, 98), Text = "Welt " .. number, TextSize = T.Tiny, TextColor3 = C.muted, Font = MONO, Parent = c })
	label({ Size = UDim2.new(1, 0, 0, 24), Position = UDim2.new(0, 0, 0, 116), Text = world.Name, Font = FONT, TextScaled = true, Parent = c })
	local luck = world.Luck > 0 and ("+" .. decimal(world.Luck * 100) .. " %") or "±0 %"
	label({ Size = UDim2.new(1, 0, 0, 18), Position = UDim2.new(0, 0, 0, 146), Text = "🍀 " .. luck .. "    💎 ×" .. decimal(world.Value), TextSize = T.Small, TextColor3 = C.mint, Font = MONO, Parent = c })
	local why = WorldData.CanBuy(st, world.Id)
	if here then
		actionButton(c, "✔ Hier bist du", C.line, false, function() end)
	elseif owned then
		actionButton(c, "Teleportieren", C.blue, true, function()
			if result(options.Invoke("teleport", world.Id)) then GameUI.Close("welten") end
		end)
	elseif not why or string.sub(why, 1, 9) == "Zu wenig " then
		local cur = WorldData.Currencies[world.Currency or "moneten"]
		local b = actionButton(c, world.Price == 0 and "Gratis freischalten" or ("Kaufen · " .. GameUI.Format(world.Price) .. (world.Currency == "staub" and " 💠" or "")), world.Currency == "staub" and C.gem or C.green, true, function()
			local now = worldState()
			local reason = WorldData.CanBuy(now, world.Id)
			if reason and string.sub(reason, 1, 9) == "Zu wenig " then
				result(false, "Dafür fehlen noch " .. GameUI.Format(math.ceil(world.Price - WorldData.Wallet(now, world.Currency))) .. " " .. cur.Name)
			elseif result(options.Invoke("buyWorld", world.Id), nil, world.Accent or C.gold, "Neue Welt!") then
				GameUI.Close("welten")
			end
		end)
		if why then b.BackgroundTransparency = 0.45 end
	else
		local b = actionButton(c, why, C.line, false, function() end)
		b.TextScaled = true
	end
	return c
end

local function portalBanner(parent, st, planet)
	if not planet.Portal or st.Portals[planet.Id] then return 0 end
	local banner = new("Frame", { Name = "Portal", Size = UDim2.new(1, -12, 0, 112), Position = UDim2.new(0, 0, 0, 86), BackgroundColor3 = C.bg2, Parent = parent }, {
		corner(R.L),
		stroke(planet.Color, 2),
	})
	new("Frame", { Size = UDim2.new(0, 70, 0, 70), Position = UDim2.new(0, 18, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), BackgroundColor3 = planet.Color, BackgroundTransparency = 0.6, Parent = banner }, {
		corner(R.Round),
		stroke(planet.Color, 2),
		icon(planet.ComingSoon and "lock" or (planet.Id == "p2" and "rocket" or ((planet.Portal.Supernovas or 0) > 0 and "sparkle" or "portal")), { Size = UDim2.new(0, 40, 0, 40), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5) }),
	})
	if planet.ComingSoon then
		label({ Size = UDim2.new(1, -130, 0, 26), Position = UDim2.new(0, 106, 0, 24), Text = planet.Name .. " · Coming soon", Font = FONT, TextSize = T.Big, TextXAlignment = Enum.TextXAlignment.Left, Parent = banner })
		label({ Size = UDim2.new(1, -130, 0, 40), Position = UDim2.new(0, 106, 0, 52), Text = planet.Text .. " Kommt mit einem späteren Update.", TextSize = T.Small, TextWrapped = true, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, Font = TEXT, Parent = banner })
		return 124
	end
	label({ Size = UDim2.new(1, -340, 0, 26), Position = UDim2.new(0, 106, 0, 10), Text = planet.Portal.Name .. " nach " .. planet.Name, Font = FONT, TextSize = T.Big, TextXAlignment = Enum.TextXAlignment.Left, Parent = banner })
	label({ Size = UDim2.new(1, -340, 0, 18), Position = UDim2.new(0, 106, 0, 36), Text = planet.Portal.Text, TextSize = T.Small, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, Font = TEXT, Parent = banner })
	for i, check in ipairs(WorldData.PortalChecks(st, planet.Id)) do
		label({ Size = UDim2.new(1, -340, 0, 18), Position = UDim2.new(0, 106, 0, 40 + i * 22), Text = (check[2] and "✔ " or "🔒 ") .. check[1], TextSize = T.Small, TextColor3 = check[2] and C.green or C.ink, TextXAlignment = Enum.TextXAlignment.Left, Parent = banner })
	end
	local why = WorldData.CanOpenPortal(st, planet.Id)
	local holder = new("Frame", { Size = UDim2.new(0, 210, 0, 44), Position = UDim2.new(1, -20, 0.5, 22), AnchorPoint = Vector2.new(1, 0.5), BackgroundTransparency = 1, Parent = banner })
	actionButton(holder, why and "Noch verschlossen" or (planet.Portal.Name .. " starten"), C.green, why == nil, function()
		result(options.Invoke("portal", planet.Id), nil, planet.Color, "Portal offen!")
	end)
	return 124
end

local function fillPlanet(w, planet, st)
	local galaxy = WorldData.GalaxyById[planet.Galaxy] or WorldData.Galaxies[1]
	new("Frame", { Name = "Planet", Size = UDim2.new(1, 0, 0, 78), BackgroundTransparency = 1, Parent = w.body }, {
		label({ Size = UDim2.new(1, 0, 0, 16), Text = GameUI.Upper(galaxy.Name .. " · " .. planet.Name) .. (galaxy.Find == "gems" and "  ·  💎 EDELSTEINE STATT MÜNZEN" or ""), TextSize = T.Tiny, TextColor3 = planet.Color, TextXAlignment = Enum.TextXAlignment.Left, Font = MONO }),
		label({ Size = UDim2.new(1, 0, 0, 30), Position = UDim2.new(0, 0, 0, 16), Text = planet.Title, Font = FONT, TextSize = T.Title, TextXAlignment = Enum.TextXAlignment.Left }),
		label({ Size = UDim2.new(1, 0, 0, 30), Position = UDim2.new(0, 0, 0, 46), Text = planet.Text, TextSize = T.Small, TextWrapped = true, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, Font = TEXT }),
	})
	local top = 86 + portalBanner(w.body, st, planet)
	local grid = scroller(w, w.body, "Welten" .. planet.Id, { Size = UDim2.new(1, 8, 1, -top), Position = UDim2.new(0, -4, 0, top) }, {
		new("UIGridLayout", { CellSize = UDim2.new(0, 200, 0, 236), CellPadding = UDim2.new(0, 12, 0, 12), HorizontalAlignment = Enum.HorizontalAlignment.Center, SortOrder = Enum.SortOrder.LayoutOrder }),
		new("UIPadding", { PaddingTop = UDim.new(0, 4), PaddingBottom = UDim.new(0, 12), PaddingLeft = UDim.new(0, 4), PaddingRight = UDim.new(0, 12) }),
	})
	local here = attr("World", "spawn")
	local n = 0
	for order, world in ipairs(WorldData.Worlds) do
		if world.Planet == planet.Id then
			if not world.ComingSoon then n = n + 1 end
			local c = worldCard(grid, st, world, n, order, here == world.Id)
			if not st.Portals[planet.Id] then
				-- Planet noch zu: Karten gedämpft
				c.BackgroundTransparency = 0.4
			end
		end
	end
end

local function fact(parent, title, value, color, order)
	return new("Frame", { BackgroundColor3 = C.bg2, LayoutOrder = order, Parent = parent }, {
		corner(R.S),
		label({ Size = UDim2.new(1, -20, 0, 16), Position = UDim2.new(0, 10, 0, 8), Text = title, TextSize = T.Tiny, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left }),
		label({ Size = UDim2.new(1, -20, 0, 26), Position = UDim2.new(0, 10, 0, 26), Text = value, Font = FONT, TextSize = T.Big, TextColor3 = color or C.ink, TextXAlignment = Enum.TextXAlignment.Left }),
	})
end

local function fillRebirth(w, st)
	local cost = WorldData.RebirthCost(st.Rebirths)
	local hero = new("Frame", { Name = "Wiedergeburten", Size = UDim2.new(0, 210, 1, 0), BackgroundColor3 = C.bg2, Parent = w.body }, {
		corner(R.L),
		stroke(C.goldHi, 2),
		gradient(C.cream, C.creamDark),
		icon("rebirth", { Size = UDim2.new(0, 56, 0, 56), Position = UDim2.new(0.5, 0, 0.5, -94), AnchorPoint = Vector2.new(0.5, 0) }),
		label({ Size = UDim2.new(1, 0, 0, 70), Position = UDim2.new(0, 0, 0.5, -34), Text = tostring(st.Rebirths), Font = FONT, TextSize = 64, TextColor3 = C.goldHi }),
		label({ Size = UDim2.new(1, 0, 0, 20), Position = UDim2.new(0, 0, 0.5, 40), Text = "Wiedergeburt" .. (st.Rebirths == 1 and "" or "en"), TextSize = T.Small, TextColor3 = C.muted }),
	})
	hero.BackgroundTransparency = 0
	local main = new("Frame", { Size = UDim2.new(1, -230, 1, 0), Position = UDim2.new(0, 230, 0, 0), BackgroundTransparency = 1, Parent = w.body })
	local facts = new("Frame", { Size = UDim2.new(1, 0, 0, 132), BackgroundTransparency = 1, Parent = main }, {
		new("UIGridLayout", { CellSize = UDim2.new(0.5, -6, 0, 60), CellPadding = UDim2.new(0, 12, 0, 12), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	local nova = WorldData.SupernovaMultiplier(st.Supernovas)
	fact(facts, "Münzwert jetzt", "×" .. decimal(WorldData.RebirthMultiplier(st.Rebirths) * nova), nil, 1)
	fact(facts, "Nach der Wiedergeburt", "×" .. decimal(WorldData.RebirthMultiplier(st.Rebirths + 1) * nova), C.green, 2)
	fact(facts, "Kosten", GameUI.Format(cost) .. " Moneten", C.goldHi, 3)
	for _, p in ipairs(WorldData.Planets) do
		if p.Portal and not p.ComingSoon and not st.Portals[p.Id] and (p.Portal.Supernovas or 0) <= st.Supernovas and p.Portal.Rebirths > st.Rebirths then
			fact(facts, p.Portal.Name, "ab " .. p.Portal.Rebirths .. " Wiedergeburt" .. (p.Portal.Rebirths > 1 and "en" or ""), nil, 4)
			break
		end
	end
	local pct = math.clamp(st.Moneten / cost, 0, 1)
	local bar = new("Frame", { Name = "Fortschritt", Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 0, 146), BackgroundColor3 = C.bg2, Parent = main }, {
		corner(R.Round),
		stroke(C.line, 1),
	})
	new("Frame", { Size = UDim2.new(math.max(pct, 0.02), 0, 1, 0), BackgroundColor3 = C.gold, Parent = bar }, { corner(R.Round), gradient(C.goldHi, C.goldDark) })
	label({ Size = UDim2.new(1, 0, 0, 18), Position = UDim2.new(0, 0, 0, 168), Text = GameUI.Format(math.floor(st.Moneten)) .. " von " .. GameUI.Format(cost) .. " Moneten", TextSize = T.Small, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, Font = MONO, Parent = main })
	local rules = {
		{ "✕ Deine Moneten sind danach weg", C.red },
		{ "✔ Welten, Portale, Münzen, Edelsteine, Eier, Level und Skills bleiben", C.ink },
		{ "✔ Jede Münze ist für immer " .. math.floor(WorldData.Rebirth.Bonus * 100 + 0.5) .. " % mehr wert", C.ink },
	}
	for i, r in ipairs(rules) do
		label({ Size = UDim2.new(1, 0, 0, 20), Position = UDim2.new(0, 0, 0, 180 + i * 24), Text = r[1], TextSize = T.Small, TextColor3 = r[2], TextXAlignment = Enum.TextXAlignment.Left, Parent = main })
	end
	local ready = st.Moneten >= cost
	local holder = new("Frame", { Size = UDim2.new(0, 320, 0, 52), Position = UDim2.new(0, 0, 1, 0), AnchorPoint = Vector2.new(0, 1), BackgroundTransparency = 1, Parent = main })
	local armed = ui.rebirthArmed and os.clock() - ui.rebirthArmed < 3
	local text = not ready and ("Noch " .. GameUI.Format(math.ceil(cost - st.Moneten)) .. " Moneten") or (armed and "Sicher? Nochmal klicken" or "Wiedergeboren werden")
	local b = actionButton(holder, text, armed and C.red or C.gold, ready, function()
		if not (ui.rebirthArmed and os.clock() - ui.rebirthArmed < 3) then
			-- erst bestätigen lassen
			ui.rebirthArmed = os.clock()
			GameUI.Refresh("welten")
			task.delay(3, function() GameUI.Refresh("welten") end)
			return
		end
		ui.rebirthArmed = nil
		result(options.Invoke("rebirth"), nil, C.goldHi, "Wiedergeboren!")
		GameUI.Refresh("welten")
	end)
	b.Size = UDim2.new(1, 0, 1, 0)
	b.Position = UDim2.new(0, 0, 0, 0)
	b.TextSize = T.Large
end

-- ── Supernova (Prestige): ab 100 Wiedergeburten, öffnet die nächste Galaxie ──
local function fillSupernova(w, st)
	local need = WorldData.Supernova.Rebirths
	local nextG = WorldData.NextGalaxy(st)
	local why = WorldData.CanSupernova(st)
	local hero = new("Frame", { Name = "Supernovas", Size = UDim2.new(0, 210, 1, 0), BackgroundColor3 = Color3.new(1, 1, 1), Parent = w.body }, {
		corner(R.L),
		stroke(C.gemHi, 2),
		new("UIGradient", { Rotation = 90, Color = ColorSequence.new({ ColorSequenceKeypoint.new(0, Color3.fromRGB(70, 20, 90)), ColorSequenceKeypoint.new(0.6, Color3.fromRGB(30, 14, 50)), ColorSequenceKeypoint.new(1, Color3.fromRGB(12, 8, 24)) }) }),
		icon("sparkle", { Size = UDim2.new(0, 56, 0, 56), Position = UDim2.new(0.5, 0, 0.5, -94), AnchorPoint = Vector2.new(0.5, 0) }),
		label({ Size = UDim2.new(1, 0, 0, 70), Position = UDim2.new(0, 0, 0.5, -34), Text = tostring(st.Supernovas), Font = FONT, TextSize = 64, TextColor3 = C.gemHi }),
		label({ Size = UDim2.new(1, 0, 0, 20), Position = UDim2.new(0, 0, 0.5, 40), Text = st.Supernovas == 1 and "Supernova" or "Supernovas", TextSize = T.Small, TextColor3 = C.muted }),
	})
	-- funkelnde Sterne im Bild
	for i = 1, 7 do
		local star = new("Frame", { Size = UDim2.new(0, 4, 0, 4), Position = UDim2.new(((i * 37) % 90 + 5) / 100, 0, ((i * 53) % 80 + 8) / 100, 0), Rotation = 45, BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.3, Parent = hero })
		if not Juice.calm() then
			TweenService:Create(star, TweenInfo.new(0.8 + i * 0.13, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { BackgroundTransparency = 0.95 }):Play()
		end
	end
	local main = new("Frame", { Size = UDim2.new(1, -230, 1, 0), Position = UDim2.new(0, 230, 0, 0), BackgroundTransparency = 1, Parent = w.body })
	local facts = new("Frame", { Size = UDim2.new(1, 0, 0, 132), BackgroundTransparency = 1, Parent = main }, {
		new("UIGridLayout", { CellSize = UDim2.new(0.5, -6, 0, 60), CellPadding = UDim2.new(0, 12, 0, 12), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	fact(facts, "Wert-Faktor jetzt", "×" .. decimal(WorldData.SupernovaMultiplier(st.Supernovas)), nil, 1)
	fact(facts, "Nach der Supernova", "×" .. decimal(WorldData.SupernovaMultiplier(st.Supernovas + 1)), C.gemHi, 2)
	fact(facts, "Braucht", need .. " Wiedergeburten", C.goldHi, 3)
	fact(facts, "Öffnet", nextG and nextG.Name or "–", nextG and nextG.Color or C.muted, 4)
	local pct = math.clamp(st.Rebirths / need, 0, 1)
	local bar = new("Frame", { Name = "Fortschritt", Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 0, 146), BackgroundColor3 = C.bg2, Parent = main }, {
		corner(R.Round),
		stroke(C.line, 1),
	})
	new("Frame", { Size = UDim2.new(math.max(pct, 0.02), 0, 1, 0), BackgroundColor3 = C.gem, Parent = bar }, { corner(R.Round), gradient(C.gemHi, C.gemDark) })
	label({ Size = UDim2.new(1, 0, 0, 18), Position = UDim2.new(0, 0, 0, 168), Text = math.min(st.Rebirths, need) .. " von " .. need .. " Wiedergeburten", TextSize = T.Small, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, Font = MONO, Parent = main })
	local rules = {
		{ "✕ Moneten und Wiedergeburten gehen auf 0", C.red },
		{ "✔ Welten, Portale, Münzen, Edelsteine, Eier, Level und Skills bleiben", C.ink },
		{ "✔ Alles ist für immer " .. decimal(WorldData.Supernova.Bonus) .. "-mal so viel wert", C.ink },
	}
	if nextG then table.insert(rules, { "✔ Neue Galaxie " .. nextG.Name .. ": Planeten, auf denen du Edelsteine statt Münzen findest", C.gemHi }) end
	if not nextG then table.insert(rules, { "Du hast alle Galaxien geöffnet. Weitere kommen mit späteren Updates.", C.muted }) end
	for i, r in ipairs(rules) do
		label({ Size = UDim2.new(1, 0, 0, 20), Position = UDim2.new(0, 0, 0, 176 + i * 24), Text = r[1], TextSize = T.Small, TextColor3 = r[2], TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = main })
	end
	local holder = new("Frame", { Size = UDim2.new(0, 340, 0, 52), Position = UDim2.new(0, 0, 1, 0), AnchorPoint = Vector2.new(0, 1), BackgroundTransparency = 1, Parent = main })
	local armed = ui.novaArmed and os.clock() - ui.novaArmed < 3
	local text = not nextG and "Alle Galaxien offen" or (why and ("Noch " .. math.max(0, need - st.Rebirths) .. " Wiedergeburten") or (armed and "Sicher? Nochmal klicken" or "Supernova auslösen"))
	local b = actionButton(holder, text, armed and C.red or C.gem, why == nil, function()
		if not (ui.novaArmed and os.clock() - ui.novaArmed < 3) then
			ui.novaArmed = os.clock()
			GameUI.Refresh("welten")
			task.delay(3, function() GameUI.Refresh("welten") end)
			return
		end
		ui.novaArmed = nil
		if result(options.Invoke("supernova"), nil, C.gemHi, "SUPERNOVA!") then
			if Juice.rays and not Juice.calm() then
				Juice.rays(Vector2.new(ui.fx.AbsoluteSize.X * 0.5, ui.fx.AbsoluteSize.Y * 0.45), C.gemHi, 760, 2.6)
			end
			-- gleich zur neuen Galaxie
			local g = WorldData.Galaxies[st.Supernovas + 2]
			local first = g and WorldData.PlanetsOf(g.Id)[1]
			if first then
				w.tab = first.Id
				if w.onTab then w.onTab(first.Id) end
			end
		end
		GameUI.Refresh("welten")
	end)
	b.Size = UDim2.new(1, 0, 1, 0)
	b.Position = UDim2.new(0, 0, 0, 0)
	b.TextSize = T.Large
	if options.DevTools then
		-- nur Vorschau: Wiedergeburten zum Ausprobieren
		local t = new("Frame", { Size = UDim2.new(0, 180, 0, 52), Position = UDim2.new(0, 352, 1, 0), AnchorPoint = Vector2.new(0, 1), BackgroundTransparency = 1, Parent = main })
		local tb = actionButton(t, "+10 Test-Wiedergeb.", C.blue, st.Rebirths < need, function()
			result(options.Invoke("testRebirths"), nil, C.blue)
		end)
		tb.Size = UDim2.new(1, 0, 1, 0)
		tb.Position = UDim2.new(0, 0, 0, 0)
		tb.TextSize = T.Small
	end
end

local function fillWorlds(w)
	clear(w.body)
	clear(w.tools)
	local st = worldState()
	if w.showGalaxy then w.showGalaxy() end
	local here = WorldData.ById[attr("World", "spawn")]
	local inHub = not here or here.Planet == "hub"
	local planet = here and WorldData.PlanetById[here.Planet]
	w.sub.Text = (inHub and "Spawn" or (planet.Name .. " · " .. here.Name)) .. " · " .. GameUI.Format(st.Moneten) .. " Moneten"
	toolButton(w.tools, inHub and "Im Spawn" or "Zum Spawn", 1, not inHub, function()
		if result(options.Invoke("teleport", "spawn")) then GameUI.Close("welten") end
	end)
	if options.DevTools then
		toolButton(w.tools, "+ Test-Moneten", 2, true, function()
			result(options.Invoke("testTaler"), nil, C.blue)
		end)
	end
	if w.tab == "wiedergeburt" then
		fillRebirth(w, st)
	elseif w.tab == "supernova" then
		fillSupernova(w, st)
	else
		fillPlanet(w, WorldData.PlanetById[w.tab] or WorldData.Planets[1], st)
	end
end

-- Reiter: die Planeten der gezeigten Galaxie, „Galaxie“ (wechselt zur nächsten), Wiedergeburt, Supernova
local function buildWorlds(playerGui)
	local tabs = {}
	for _, p in ipairs(WorldData.Planets) do
		table.insert(tabs, { p.Id, p.Name, 100 })
	end
	local several = #WorldData.Galaxies > 1
	if several then table.insert(tabs, { "galaxie", WorldData.Galaxies[2].Name, 120, "globe" }) end
	table.insert(tabs, { "wiedergeburt", "Wiedergeburt", 160, "rebirth" })
	if several then table.insert(tabs, { "supernova", "Supernova", 120, "sparkle" }) end
	local w = buildWindow(playerGui, "welten", "globe", "Welten", tabs, fillWorlds)
	local shown = WorldData.Galaxies[1].Id
	-- Nur die Planeten der gezeigten Galaxie als Reiter; der Galaxie-Reiter nennt die andere
	w.showGalaxy = function()
		local planet = WorldData.PlanetById[w.tab]
		if planet then shown = planet.Galaxy end
		local nextG
		for i, g in ipairs(WorldData.Galaxies) do
			if g.Id == shown then nextG = WorldData.Galaxies[i % #WorldData.Galaxies + 1] end
		end
		for _, p in ipairs(WorldData.Planets) do
			w.buttons[p.Id].Visible = p.Galaxy == shown
			w.buttons[p.Id].Size = UDim2.new(0, GameUI.Compact and 86 or 100, 1, 0)
		end
		if several then
			w.tabLabels.galaxie.Text = nextG.Name
			w.buttons.galaxie.Size = UDim2.new(0, GameUI.Compact and 132 or 144, 1, 0)
			w.buttons.wiedergeburt.Size = UDim2.new(0, GameUI.Compact and 160 or 184, 1, 0)
			w.buttons.supernova.Size = UDim2.new(0, GameUI.Compact and 128 or 144, 1, 0)
			-- Supernova-Reiter leuchtet, sobald sie bereit ist
			local ready = WorldData.CanSupernova(worldState()) == nil
			w.buttons.supernova.BackgroundColor3 = w.tab == "supernova" and C.gold or (ready and C.gem or C.bg2)
		end
	end
	w.onTab = function(tab)
		if tab ~= "galaxie" then return end
		-- zur nächsten Galaxie: deren erster Planet
		for i, g in ipairs(WorldData.Galaxies) do
			if g.Id == shown then
				shown = WorldData.Galaxies[i % #WorldData.Galaxies + 1].Id
				break
			end
		end
		w.tab = WorldData.PlanetsOf(shown)[1].Id
	end
	-- Standard-Reiter: Planet der aktuellen Welt
	w.defaultTab = function()
		local here = WorldData.ById[attr("World", "spawn")]
		return (here and here.Planet ~= "hub") and here.Planet or WorldData.Planets[1].Id
	end
end
function GameUI.OpenWorlds(tab) GameUI.Open("welten", tab) end
${GAME_UI_MORE}
${GAME_UI_ADMIN}

-- ══ Anordnung je nach Bildschirm: am Handy Menü unten links, „Münze suchen“ groß unten rechts,
-- Fenster fast vollflächig und etwas kleiner skaliert. Gilt bei weniger als 900 × 560 Punkten. ══
local function applyLayout()
	local camera = workspace.CurrentCamera
	local vp = camera and camera.ViewportSize or Vector2.new(1280, 720)
	local compact = vp.X < 900 or vp.Y < 560
	local tiny = vp.Y < 430
	local narrow = vp.X < 600 -- hochkant (z. B. Vorschau am Handy)
	-- Anzahl sichtbarer Menüknöpfe (7, mit Admin-Knopf 8)
	local n = 0
	for _, c in ipairs(ui.menu:GetChildren()) do
		if c:IsA("TextButton") and c.Visible then n = n + 1 end
	end
	local key = tostring(compact) .. tostring(tiny) .. tostring(narrow) .. (narrow and tostring(math.floor(vp.X)) or "") .. n .. (compact and "" or tostring(math.floor(vp.Y / 20)))
	if ui.layoutKey == key then return end
	ui.layoutKey = key
	ui.compact, ui.tiny = compact, tiny
	GameUI.Compact = compact
	-- Menü
	if compact then
		ui.menuLayout.FillDirection = Enum.FillDirection.Horizontal
		ui.menu.Size = UDim2.new(0, n * 72 + (n - 1) * 8, 0, 62)
		ui.menu.Position = UDim2.new(0, 12, 1, -10)
		ui.menu.AnchorPoint = Vector2.new(0, 1)
		ui.menuScale.Scale = tiny and 0.78 or 0.88
		if narrow then
			-- ganze Breite nutzen
			ui.menuScale.Scale = math.min(0.88, (vp.X - 24) / (n * 72 + (n - 1) * 8))
		elseif n > 7 then
			-- neben „Münze suchen“ (unten rechts) muss Platz bleiben
			ui.menuScale.Scale = math.min(ui.menuScale.Scale, (vp.X - 250) / (n * 72 + (n - 1) * 8))
		end
	else
		ui.menuLayout.FillDirection = Enum.FillDirection.Vertical
		local height = n * 62 + (n - 1) * 8 + 4
		ui.menu.Size = UDim2.new(0, 84, 0, height)
		ui.menu.Position = UDim2.new(0, 16, 0.5, 20)
		ui.menu.AnchorPoint = Vector2.new(0, 0.5)
		-- unter dem Level-Abzeichen oben links bleiben (oben fehlen dazu noch etwa 58 Punkte für die Roblox-Leiste)
		ui.menuScale.Scale = math.min(1, (vp.Y - 198) / height)
	end
	-- Münze suchen: groß unten rechts, gut mit dem Daumen erreichbar
	if narrow then
		-- über dem Menü in der Mitte
		ui.find.Size = UDim2.new(0, 220, 0, 56)
		ui.find.Position = UDim2.new(0.5, 0, 1, -(62 * ui.menuScale.Scale + 22))
		ui.find.AnchorPoint = Vector2.new(0.5, 1)
		ui.findHint.Visible = false
	elseif compact then
		ui.find.Size = UDim2.new(0, 210, 0, 60)
		ui.find.Position = UDim2.new(1, -12, 1, -10)
		ui.find.AnchorPoint = Vector2.new(1, 1)
		ui.findHint.Visible = false
	else
		ui.find.Size = UDim2.new(0, 270, 0, 64)
		ui.find.Position = UDim2.new(0.5, 0, 1, -34)
		ui.find.AnchorPoint = Vector2.new(0.5, 1)
		ui.findHint.Visible = true
	end
	ui.findLabel.TextSize = compact and T.Large or T.Title
	ui.findLabel.Position = UDim2.new(0, compact and 62 or 70, 0, 0)
	-- schmal: Welt-Name und Spieler-Feld ausblenden (das Level-Abzeichen bleibt)
	ui.world.Visible = not narrow
	ui.info.Visible = not narrow
	-- Kopfzeile schmaler
	ui.info.Size = UDim2.new(0, compact and 200 or 250, 0, 58)
	ui.xpText.Visible = not tiny
	ui.toasts.Position = compact and UDim2.new(0.5, 0, 1, -86) or UDim2.new(0.5, 0, 1, -118)
	ui.toasts.Size = UDim2.new(0, compact and 360 or 420, 0, 200)
	-- Fenster
	for _, w in pairs(windows) do
		if compact then
			w.limit.MaxSize = Vector2.new(math.huge, math.huge)
			w.baseScale = tiny and 0.78 or 0.9
			-- skaliert wird um die Mitte, also das Fenster um den Faktor größer machen
			w.win.Size = UDim2.new(1 / w.baseScale, -16 / w.baseScale, 1 / w.baseScale, -16 / w.baseScale)
		else
			w.win.Size = UDim2.new(0.84, 0, 0.84, 0)
			w.limit.MaxSize = Vector2.new(980, 640)
			w.baseScale = 1
		end
		if w.gui.Enabled and not w.closing then w.scale.Scale = w.baseScale end
	end
end
GameUI.ApplyLayout = applyLayout

-- ══ Spielgefühl: Zahlen zählen hoch, Münzen fliegen, Funde nach Seltenheit ══
local function setting(name, default)
	local v = player:GetAttribute("Set_" .. name)
	if v == nil then return default end
	return v
end
-- Zahl über die Zeit verändern (Quad Out); ein neuer Aufruf mit demselben Schlüssel ersetzt den alten
local counters = {}
local function animate(key, from, to, duration, apply)
	local token = {}
	counters[key] = token
	task.spawn(function()
		local start = os.clock()
		while counters[key] == token do
			local k = math.min(1, (os.clock() - start) / duration)
			apply(from + (to - from) * (1 - (1 - k) * (1 - k)))
			if k >= 1 then break end
			task.wait()
		end
	end)
end
local function centerOf(object)
	return object.AbsolutePosition + object.AbsoluteSize * 0.5
end


-- ══ 3D-Vorschauen: Modelle in einem ViewportFrame ══
-- Die Kamera rahmt das Modell nach seiner Größe ein. Drehen nur, wo es etwas bringt (gewählte Münze,
-- Fundkarte), damit das Spiel am Handy flüssig bleibt. Partikel zeigt ein ViewportFrame in Roblox nicht.
local builders = {}
local function builder(name)
	if builders[name] == nil then
		local module = root:FindFirstChild(name)
		local ok, result = pcall(function() return module and require(module) end)
		builders[name] = ok and result or false
	end
	return builders[name] or nil
end

-- options: Side = "X" (Münzen zeigen ihre Seite entlang X) oder "Z" (Modelle schauen nach −Z),
-- Spin = Grad pro Sekunde, Tilt = Blick von oben in Grad, Zoom = Abstand (1 = knapp)
function GameUI.ModelView(parent, props, model, opt)
	opt = opt or {}
	local base = { Name = "Vorschau", BackgroundTransparency = 1, Ambient = Color3.fromRGB(190, 185, 200), LightColor = Color3.fromRGB(255, 245, 230), LightDirection = Vector3.new(-0.4, -1, -0.6), Parent = parent }
	for k, v in pairs(props) do base[k] = v end
	local vf = new("ViewportFrame", base)
	local camera = Instance.new("Camera")
	camera.FieldOfView = 30
	camera.Parent = vf
	vf.CurrentCamera = camera
	local pivot = model:GetPivot()
	model.Parent = vf
	local box, size = model:GetBoundingBox()
	local center = box.Position
	local spin = opt.Spin and not setting("skipAnimations", false)
	-- beim Drehen zählt die Diagonale der Grundfläche
	local wide = spin and math.sqrt(size.X * size.X + size.Z * size.Z) or math.max(size.X, size.Z)
	local radius = math.max(size.Y, wide) * 0.5
	local dist = radius / math.tan(math.rad(camera.FieldOfView / 2)) * (opt.Zoom or 1.15)
	local dir = opt.Side == "X" and Vector3.new(1, 0, 0) or Vector3.new(0, 0, -1)
	local tilt = math.rad(opt.Tilt or 12)
	camera.CFrame = CFrame.lookAt(center + (dir * math.cos(tilt) + Vector3.new(0, math.sin(tilt), 0)) * dist, center)
	if spin then
		local angle = 0
		local connection
		connection = RunService.RenderStepped:Connect(function(dt)
			if not vf.Parent then
				connection:Disconnect()
				return
			end
			angle = angle + math.rad(opt.Spin) * dt
			model:PivotTo(CFrame.new(center) * CFrame.Angles(0, angle, 0) * CFrame.new(-center) * pivot)
		end)
		vf.Destroying:Connect(function() connection:Disconnect() end)
	end
	return vf
end

-- Münze aus CoinBuilder (mit Mutation), sonst die flache Münze aus Frames
function GameUI.CoinView(parent, entry, size, position, spin)
	local CoinBuilder = builder("CoinBuilder")
	local ok, model = false, nil
	if CoinBuilder then ok, model = pcall(CoinBuilder.Build, entry.Coin) end
	if not ok or not model then return coinDisc(parent, entry, size, position) end
	local MutationFx = entry.Mutation and builder("MutationFx")
	if MutationFx then pcall(MutationFx.Apply, model, entry.Mutation.Id) end
	return GameUI.ModelView(parent, { Size = UDim2.new(0, size, 0, size), Position = position, AnchorPoint = Vector2.new(0.5, 0), ZIndex = 3 }, model, { Side = "X", Spin = spin and 60 or nil, Tilt = 6, Zoom = 1.02 })
end

-- Ei aus EggBuilder (mit Sockel), sonst ein Oval
function GameUI.EggView(parent, egg, size, position, zoom, spin)
	local EggBuilder = builder("EggBuilder")
	local ok, model = false, nil
	if EggBuilder then ok, model = pcall(EggBuilder.Build, egg) end
	if ok and model then
		return GameUI.ModelView(parent, { Name = "Ei", Size = size, Position = position, AnchorPoint = Vector2.new(0.5, 0) }, model, { Tilt = 14, Zoom = zoom or 1.05, Spin = spin })
	end
	return new("Frame", { Name = "Ei", Size = UDim2.new(0, 46, 0, 58), Position = position, AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = egg.Color, Parent = parent }, {
		corner(UDim.new(0.5, 0)),
		stroke(egg.Glow, 2),
		new("UIGradient", { Rotation = 35, Color = ColorSequence.new(Color3.new(1, 1, 1), C.shade) }),
	})
end

-- Welt als kleine Insel in ihren Farben: Wiese, Erdsockel, Bäume und ein Haus (wenige Teile)
function GameUI.WorldView(parent, world)
	local model = Instance.new("Model")
	model.Name = world.Id
	local function part(props)
		local p = Instance.new("Part")
		p.Anchored = true
		p.TopSurface = Enum.SurfaceType.Smooth
		p.BottomSurface = Enum.SurfaceType.Smooth
		for k, v in pairs(props) do p[k] = v end
		p.Parent = model
		return p
	end
	local ground = world.Ground or C.green
	local accent = world.Accent or C.gold
	local round = CFrame.Angles(0, 0, math.rad(90)) -- Zylinder liegen in Roblox entlang X
	part({ Name = "Wiese", Shape = Enum.PartType.Cylinder, Size = Vector3.new(1.2, 12, 12), Color = ground, Material = Enum.Material.Grass, CFrame = CFrame.new(0, 0, 0) * round })
	part({ Name = "Erde", Shape = Enum.PartType.Cylinder, Size = Vector3.new(2.4, 10.4, 10.4), Color = ground:Lerp(Color3.fromRGB(90, 60, 40), 0.7), Material = Enum.Material.Slate, CFrame = CFrame.new(0, -1.7, 0) * round })
	part({ Name = "Fels", Shape = Enum.PartType.Cylinder, Size = Vector3.new(2, 6.4, 6.4), Color = Color3.fromRGB(80, 64, 54), Material = Enum.Material.Slate, CFrame = CFrame.new(0, -3.7, 0) * round })
	part({ Name = "Haus", Size = Vector3.new(2.4, 2, 2.4), Color = Color3.fromRGB(240, 232, 214), Material = Enum.Material.SmoothPlastic, CFrame = CFrame.new(1.4, 1.6, 0.6) })
	part({ Name = "Dach", Size = Vector3.new(2.8, 1.2, 2.8), Color = accent, Material = Enum.Material.SmoothPlastic, CFrame = CFrame.new(1.4, 3.2, 0.6) * CFrame.Angles(0, math.rad(45), 0) })
	for i, at in ipairs({ Vector3.new(-3, 0, -2), Vector3.new(-2.2, 0, 2.6), Vector3.new(3.4, 0, -3) }) do
		part({ Name = "Stamm", Size = Vector3.new(0.5, 1.6, 0.5), Color = Color3.fromRGB(110, 76, 50), Material = Enum.Material.Wood, CFrame = CFrame.new(at + Vector3.new(0, 1.4, 0)) })
		part({ Name = "Krone", Shape = Enum.PartType.Ball, Size = Vector3.new(2.2, 2.2, 2.2) * (i == 2 and 0.8 or 1), Color = i == 3 and accent or ground:Lerp(Color3.new(0, 0, 0), 0.25), Material = Enum.Material.Grass, CFrame = CFrame.new(at + Vector3.new(0, 2.9, 0)) })
	end
	model.PrimaryPart = model:FindFirstChild("Wiese")
	return GameUI.ModelView(parent, { Size = UDim2.new(1, 0, 1, 0) }, model, { Tilt = 32, Zoom = 1.0 })
end

-- Moneten: zählen hoch oder runter, bei Gewinn steigt „+1.250“ auf und das Feld wippt
function GameUI._showTaler(target)
	if ui.talerTarget == nil or setting("skipAnimations", false) then
		ui.talerTarget, ui.talerShown = target, target
		ui.taler.Text = GameUI.Format(target)
		return
	end
	if target == ui.talerTarget then return end
	local gain = target - ui.talerTarget
	ui.talerTarget = target
	local function run()
		local from = ui.talerShown or target
		animate("taler", from, target, math.abs(gain) > 0 and 0.6 or 0.01, function(v)
			ui.talerShown = v
			ui.taler.Text = GameUI.Format(v)
		end)
		if gain > 0 then
			ui.talerScale.Scale = 1
			ui.taler.TextColor3 = Color3.new(1, 1, 1)
			TweenService:Create(ui.taler, M.Slow, { TextColor3 = C.goldHi }):Play()
			TweenService:Create(ui.talerScale, M.Pop, { Scale = 1.08 + math.min(0.12, math.log10(math.max(10, gain)) * 0.015) }):Play()
			task.delay(0.25, function() TweenService:Create(ui.talerScale, M.Normal, { Scale = 1 }):Play() end)
			GameUI.FloatText("+" .. GameUI.Format(gain), ui.talerPill.AbsolutePosition + Vector2.new(-70, ui.talerPill.AbsoluteSize.Y * 0.5), C.green)
		end
	end
	-- warten, bis fliegende Münzen angekommen sind
	local wait = (ui.talerHold or 0) - os.clock()
	if wait > 0 then task.delay(wait, run) else run() end
end

-- Diamantstaub: wie die Moneten, in Eisblau
function GameUI._showDust(target)
	if ui.dustTarget == nil or setting("skipAnimations", false) then
		ui.dustTarget, ui.dustShown = target, target
		ui.dust.Text = GameUI.Format(target)
		return
	end
	if target == ui.dustTarget then return end
	local gain = target - ui.dustTarget
	ui.dustTarget = target
	animate("dust", ui.dustShown or target, target, 0.6, function(v)
		ui.dustShown = v
		ui.dust.Text = GameUI.Format(v)
	end)
	if gain > 0 then
		ui.dust.TextColor3 = Color3.new(1, 1, 1)
		TweenService:Create(ui.dust, M.Slow, { TextColor3 = C.dust }):Play()
		ui.dustScale.Scale = 1
		TweenService:Create(ui.dustScale, M.Pop, { Scale = 1.12 }):Play()
		task.delay(0.25, function() TweenService:Create(ui.dustScale, M.Normal, { Scale = 1 }):Play() end)
		GameUI.FloatText("+" .. GameUI.Format(gain), ui.dustPill.AbsolutePosition + Vector2.new(-70, ui.dustPill.AbsoluteSize.Y * 0.5), C.dust)
	end
end

-- EP-Balken gleitet; bei einem neuen Level erst voll, dann von vorn
function GameUI._showXp(fraction, level)
	fraction = math.clamp(fraction, 0.02, 1)
	local size = UDim2.new(fraction, 0, 1, 0)
	if ui.xpLevel == nil or setting("skipAnimations", false) then
		ui.xpFill.Size = size
	elseif level > ui.xpLevel then
		Juice.levelUp(level)
		TweenService:Create(ui.xpFill, M.Normal, { Size = UDim2.new(1, 0, 1, 0) }):Play()
		task.delay(0.24, function()
			ui.xpFill.Size = UDim2.new(0.02, 0, 1, 0)
			TweenService:Create(ui.xpFill, M.Slow, { Size = size }):Play()
		end)
	elseif ui.xpFraction ~= fraction then
		TweenService:Create(ui.xpFill, M.Slow, { Size = size }):Play()
	end
	ui.xpLevel, ui.xpFraction = level, fraction
end

-- Text, der aufsteigt und verblasst (Bildschirm-Punkt wie AbsolutePosition)
function GameUI.FloatText(text, at, color)
	if not ui.fx then return end
	local t = label({ Size = UDim2.new(0, 200, 0, 30), Position = UDim2.new(0, at.X, 0, at.Y), AnchorPoint = Vector2.new(0.5, 0.5), Text = text, Font = FONT, TextSize = T.Large, TextColor3 = color or C.goldHi, ZIndex = 5, Parent = ui.fx })
	stroke(C.bg, 2, Enum.ApplyStrokeMode.Contextual).Parent = t
	-- erst gut lesbar aufsteigen, dann verblassen
	TweenService:Create(t, M.Float, { Position = UDim2.new(0, at.X, 0, at.Y - 40) }):Play()
	task.delay(0.55, function()
		TweenService:Create(t, M.Normal, { TextTransparency = 1 }):Play()
	end)
	task.delay(0.8, function() t:Destroy() end)
end

-- Münzen fliegen von einem Knopf zum Moneten-Feld
function GameUI.FlyCoins(from, count)
	if not ui.fx or setting("skipAnimations", false) then return end
	local start = typeof(from) == "Vector2" and from or centerOf(from)
	local goal = centerOf(ui.talerPill) - Vector2.new(70, 0)
	count = math.clamp(count or 5, 1, 8)
	ui.talerHold = os.clock() + 0.5 + count * 0.04
	for i = 1, count do
		local offset = Vector2.new(math.random(-24, 24), math.random(-14, 14))
		local coin = new("Frame", { Name = "Muenze", Size = UDim2.new(0, 22, 0, 22), Position = UDim2.new(0, start.X + offset.X, 0, start.Y + offset.Y), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = C.goldHi, ZIndex = 6, Parent = ui.fx }, {
			corner(R.Round),
			stroke(C.goldDark, 2),
			new("UIGradient", { Rotation = 45, Color = ColorSequence.new(C.cream, C.goldDark) }),
		})
		task.delay((i - 1) * 0.04, function()
			TweenService:Create(coin, M.Fly, { Position = UDim2.new(0, goal.X, 0, goal.Y), Size = UDim2.new(0, 14, 0, 14) }):Play()
			task.delay(0.52, function() coin:Destroy() end)
		end)
	end
end

-- Kurz aufblitzen (ganzer Bildschirm)
local function flash(color, strength)
	if not ui.flashGui then return end
	local f = new("Frame", { Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = color, BackgroundTransparency = 1 - strength, BorderSizePixel = 0, Parent = ui.flashGui })
	TweenService:Create(f, M.Float, { BackgroundTransparency = 1 }):Play()
	task.delay(0.95, function() f:Destroy() end)
end
-- Funken fliegen aus der Mitte
local function burst(color, count)
	if not ui.fx then return end
	for _ = 1, count do
		local angle = math.random() * math.pi * 2
		local dist = math.random(140, 280)
		local spark = label({ Size = UDim2.new(0, 30, 0, 30), Position = UDim2.new(0.5, 0, 0.42, 0), AnchorPoint = Vector2.new(0.5, 0.5), Text = "✦", TextSize = math.random(18, 30), TextColor3 = math.random() < 0.5 and color or C.goldHi, Font = EMOJI, ZIndex = 4, Parent = ui.fx })
		TweenService:Create(spark, M.Float, { Position = UDim2.new(0.5, math.cos(angle) * dist, 0.42, math.sin(angle) * dist), Rotation = math.random(-180, 180), TextTransparency = 1 }):Play()
		task.delay(0.95, function() spark:Destroy() end)
	end
end
-- Große Ansage in der Mitte
local function banner(title, sub, color, hold)
	if not ui.fx then return end
	local box = new("Frame", { Name = "Ansage", Size = UDim2.new(0, 600, 0, 110), Position = UDim2.new(0.5, 0, 0.36, 0), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1, ZIndex = 5, Parent = ui.fx })
	local scale = new("UIScale", { Scale = 0.3, Parent = box })
	local big = label({ Size = UDim2.new(1, 0, 0, 70), Text = title, Font = FONT, TextSize = 64, TextColor3 = color, ZIndex = 5, Parent = box })
	stroke(C.bg, 4, Enum.ApplyStrokeMode.Contextual).Parent = big
	local small = label({ Size = UDim2.new(1, 0, 0, 30), Position = UDim2.new(0, 0, 0, 74), Text = sub, Font = FONT, TextSize = T.Big, TextColor3 = C.ink, ZIndex = 5, Parent = box })
	stroke(C.bg, 3, Enum.ApplyStrokeMode.Contextual).Parent = small
	TweenService:Create(scale, M.Pop, { Scale = 1 }):Play()
	task.delay(hold, function()
		TweenService:Create(scale, M.Exit, { Scale = 1.15 }):Play()
		TweenService:Create(big, M.Exit, { TextTransparency = 1 }):Play()
		TweenService:Create(small, M.Exit, { TextTransparency = 1 }):Play()
		task.delay(Theme.ExitTime + 0.05, function() box:Destroy() end)
	end)
end
-- Karte mit Münze, die über „Münze suchen“ erscheint; ein Glanz läuft darüber
local function foundCard(entry, text, value, hold)
	if not ui.fx then return end
	local card = new("Frame", { Name = "Fund", Size = UDim2.new(0, 380, 0, 84), Position = UDim2.new(0.5, 0, 1, -112), AnchorPoint = Vector2.new(0.5, 1), BackgroundColor3 = C.bg, ZIndex = 3, Parent = ui.fx }, {
		corner(R.L),
		stroke(entry.Mutation and entry.Mutation.Color or entry.Tier.Color, 3),
	})
	local scale = new("UIScale", { Scale = 0.6, Parent = card })
	GameUI.CoinView(card, entry, 72, UDim2.new(0, 46, 0, 6), true)
	label({ Size = UDim2.new(1, -200, 0, 28), Position = UDim2.new(0, 86, 0, 12), Text = entry.Coin.Name, Font = FONT, TextSize = T.Large, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 3, Parent = card })
	label({ Size = UDim2.new(1, -200, 0, 20), Position = UDim2.new(0, 86, 0, 44), Text = text, TextSize = T.Small, TextColor3 = entry.Mutation and entry.Mutation.Color or entry.Tier.Color, TextXAlignment = Enum.TextXAlignment.Left, ZIndex = 3, Parent = card })
	label({ Size = UDim2.new(0, 104, 1, 0), Position = UDim2.new(1, -116, 0, 0), Text = "+" .. GameUI.Format(value), Font = FONT, TextSize = T.Large, TextColor3 = C.goldHi, TextXAlignment = Enum.TextXAlignment.Right, ZIndex = 3, Parent = card })
	-- Glanz: heller Streifen im Verlauf, der von links nach rechts wandert
	local shine = new("Frame", { Name = "Glanz", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.new(1, 1, 1), ZIndex = 4, Parent = card }, { corner(R.L) })
	local gradient = new("UIGradient", { Rotation = 20, Offset = Vector2.new(-1, 0), Transparency = NumberSequence.new({
		NumberSequenceKeypoint.new(0, 1), NumberSequenceKeypoint.new(0.42, 1), NumberSequenceKeypoint.new(0.5, 0.55),
		NumberSequenceKeypoint.new(0.58, 1), NumberSequenceKeypoint.new(1, 1),
	}), Parent = shine })
	TweenService:Create(scale, M.Pop, { Scale = 1 }):Play()
	task.delay(0.15, function()
		animate(gradient, -1, 1, 0.7, function(x) gradient.Offset = Vector2.new(x, 0) end)
	end)
	task.delay(hold, function()
		TweenService:Create(scale, M.Exit, { Scale = 0.01 }):Play()
		task.delay(Theme.ExitTime + 0.05, function() card:Destroy() end)
	end)
end

-- ══ Juice: Wackeln, Konfetti, Strahlen, Münzregen, Zeitlupe ══
-- Alles aus Frames im Effekt-Gui; „Animationen überspringen“ schaltet es ab, „Weniger Partikel“ halbiert.
Juice.calm = function() return setting("skipAnimations", false) end
local function few() return setting("fewerParticles", false) end

-- Bildschirm wackeln: HUD-Teile und Kamera kurz versetzen, klingt schnell ab
local shakeToken
local shakeBase = {} -- Grundstellung je Teil, solange gewackelt wird (ein neues Wackeln übernimmt sie)
function Juice.shake(strength, duration)
	if Juice.calm() or not ui.hud then return end
	local token = {}
	shakeToken = token
	local items = {}
	for _, g in ipairs(ui.hud:GetChildren()) do
		if g:IsA("GuiObject") then
			shakeBase[g] = shakeBase[g] or g.Position
			table.insert(items, { G = g, P = shakeBase[g] })
		end
	end
	local cam = workspace.CurrentCamera
	task.spawn(function()
		local start = os.clock()
		while shakeToken == token do
			local k = (os.clock() - start) / duration
			if k >= 1 then break end
			local s = strength * (1 - k) * (1 - k)
			local dx, dy = (math.random() - 0.5) * 2 * s, (math.random() - 0.5) * 2 * s
			for _, e in ipairs(items) do
				-- hat die Anordnung (z. B. Handy-Layout) das Teil inzwischen verschoben, bleibt es dort
				if e.Last and e.G.Position ~= e.Last then
					e.Skip = true
					shakeBase[e.G] = nil
				end
				if not e.Skip then
					e.Last = e.P + UDim2.new(0, dx, 0, dy)
					e.G.Position = e.Last
				end
			end
			if cam and player.Character then cam.CFrame = cam.CFrame * CFrame.new(dx * 0.012, dy * 0.012, 0) end
			task.wait()
		end
		-- abgelöst von einem neuen Wackeln: das neue stellt am Ende zurück
		if shakeToken ~= token then return end
		for _, e in ipairs(items) do
			if not e.Skip and (not e.Last or e.G.Position == e.Last) then e.G.Position = e.P end
			shakeBase[e.G] = nil
		end
	end)
end

-- Konfetti fällt von oben über den Bildschirm
local CONFETTI = { Color3.fromRGB(255, 90, 165), Color3.fromRGB(255, 224, 122), Color3.fromRGB(90, 209, 255), Color3.fromRGB(125, 255, 138), Color3.fromRGB(180, 156, 255) }
function Juice.confetti(count, colors)
	if Juice.calm() or not ui.fx then return end
	colors = colors or CONFETTI
	count = few() and math.floor(count / 2) or count
	for i = 1, count do
		local x = math.random()
		local piece = new("Frame", { Name = "Konfetti", Size = UDim2.new(0, math.random(8, 14), 0, math.random(5, 9)), Position = UDim2.new(x, 0, 0, -20), BackgroundColor3 = colors[i % #colors + 1], BorderSizePixel = 0, Rotation = math.random(0, 360), ZIndex = 7, Parent = ui.fx })
		local t = 1.4 + math.random() * 1.2
		task.delay(math.random() * 0.35, function()
			TweenService:Create(piece, TweenInfo.new(t, Enum.EasingStyle.Quad, Enum.EasingDirection.In), { Position = UDim2.new(x + (math.random() - 0.5) * 0.25, 0, 1, 20), Rotation = piece.Rotation + math.random(-540, 540) }):Play()
			task.delay(t * 0.7, function() TweenService:Create(piece, TweenInfo.new(t * 0.3), { BackgroundTransparency = 1 }):Play() end)
			task.delay(t + 0.05, function() piece:Destroy() end)
		end)
	end
end

-- Strahlenkranz hinter einem Punkt (dreht sich und verblasst)
function Juice.rays(at, color, size, hold)
	if Juice.calm() or not ui.fx then return end
	local holder = new("Frame", { Name = "Strahlen", Size = UDim2.new(0, size, 0, size), Position = UDim2.new(0, at.X, 0, at.Y), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1, ZIndex = 2, Parent = ui.fx })
	local scale = new("UIScale", { Scale = 0.2, Parent = holder })
	-- GUI-Elemente drehen sich um ihre eigene Mitte: jeder Strahl geht durch die Mitte (zwei Strahlen je Frame)
	for i = 0, 5 do
		new("Frame", { Size = UDim2.new(0, size * 0.08, 0, size), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = i * 30, BackgroundColor3 = color, BackgroundTransparency = 0.6, BorderSizePixel = 0, ZIndex = 2, Parent = holder }, {
			new("UIGradient", { Rotation = 90, Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 1), NumberSequenceKeypoint.new(0.5, 0.15), NumberSequenceKeypoint.new(1, 1) }) }),
		})
	end
	TweenService:Create(scale, M.Pop, { Scale = 1 }):Play()
	TweenService:Create(holder, TweenInfo.new(hold + 0.4, Enum.EasingStyle.Linear), { Rotation = 90 }):Play()
	task.delay(hold, function()
		TweenService:Create(scale, M.Exit, { Scale = 1.3 }):Play()
		for _, r in ipairs(holder:GetChildren()) do
			if r:IsA("Frame") then TweenService:Create(r, M.Exit, { BackgroundTransparency = 1 }):Play() end
		end
		task.delay(0.3, function() holder:Destroy() end)
	end)
end

-- Münzregen: goldene Münzen fallen und drehen sich
function Juice.coinRain(count)
	if Juice.calm() or not ui.fx then return end
	count = few() and math.floor(count / 2) or count
	for i = 1, count do
		local x = math.random()
		local coin = new("Frame", { Name = "Muenzregen", Size = UDim2.new(0, 26, 0, 26), Position = UDim2.new(x, 0, 0, -30), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = C.goldHi, ZIndex = 6, Parent = ui.fx }, {
			corner(R.Round), stroke(C.goldDark, 2), new("UIGradient", { Rotation = 45, Color = ColorSequence.new(C.cream, C.goldDark) }),
		})
		local t = 1 + math.random() * 0.8
		task.delay(math.random() * 0.6, function()
			TweenService:Create(coin, TweenInfo.new(t, Enum.EasingStyle.Quad, Enum.EasingDirection.In), { Position = UDim2.new(x, 0, 1, 30), Size = UDim2.new(0, 8, 0, 26) }):Play()
			task.delay(t + 0.05, function() coin:Destroy() end)
		end)
	end
end

-- Zeitlupe: Bild wird dunkel, alles hält kurz an, dann geht es weiter
function Juice.slowmo(color, hold)
	if Juice.calm() or not ui.flashGui then return end
	local veil = new("Frame", { Name = "Zeitlupe", Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 1, BorderSizePixel = 0, Parent = ui.flashGui }, {
		new("UIGradient", { Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0), NumberSequenceKeypoint.new(0.5, 0.6), NumberSequenceKeypoint.new(1, 0) }), Rotation = 90 }),
	})
	TweenService:Create(veil, TweenInfo.new(0.25), { BackgroundTransparency = 0.45 }):Play()
	local cam = workspace.CurrentCamera
	local fov = cam and cam.FieldOfView
	if cam and player.Character then TweenService:Create(cam, TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { FieldOfView = fov - 12 }):Play() end
	task.delay(hold, function()
		TweenService:Create(veil, TweenInfo.new(0.5), { BackgroundTransparency = 1 }):Play()
		if cam and fov and player.Character then TweenService:Create(cam, TweenInfo.new(0.6, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { FieldOfView = fov }):Play() end
		task.delay(0.55, function() veil:Destroy() end)
	end)
end

-- Wippen eines Elements (UIScale vorhanden oder neu)
function Juice.punch(object, amount)
	if Juice.calm() or not object then return end
	local scale = object:FindFirstChildOfClass("UIScale") or new("UIScale", { Scale = 1, Parent = object })
	scale.Scale = 1 + (amount or 0.18)
	TweenService:Create(scale, SPRING, { Scale = 1 }):Play()
end

-- Kleiner Funkenkranz um einen Knopf beim Drücken
function Juice.tap(button)
	if not ui.fx or few() then return end
	local c = centerOf(button)
	for i = 1, 5 do
		local a = i / 5 * math.pi * 2 + math.random() * 0.6
		local d = math.max(button.AbsoluteSize.X, button.AbsoluteSize.Y) * 0.5 + 10
		local dot = new("Frame", { Size = UDim2.new(0, 6, 0, 6), Position = UDim2.new(0, c.X + math.cos(a) * d * 0.6, 0, c.Y + math.sin(a) * d * 0.6), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = C.goldHi, BorderSizePixel = 0, ZIndex = 8, Parent = ui.fx }, { corner(R.Round) })
		TweenService:Create(dot, TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), { Position = UDim2.new(0, c.X + math.cos(a) * d, 0, c.Y + math.sin(a) * d), Size = UDim2.new(0, 2, 0, 2), BackgroundTransparency = 1 }):Play()
		task.delay(0.4, function() dot:Destroy() end)
	end
end

-- Kauf geklappt: Glanz, Konfetti, bei großen Momenten Ansage, Blitz und Wackeln
function Juice.bought(color, big, text)
	if Juice.calm() then return end
	if options.Sound then options.Sound(big and "big" or "buy", big and 3 or 1) end
	if big then
		flash(color, 0.45)
		Juice.shake(10, 0.45)
		Juice.confetti(70)
		Juice.rays(Vector2.new(ui.fx.AbsoluteSize.X * 0.5, ui.fx.AbsoluteSize.Y * 0.36), color, 520, 1.6)
		banner(GameUI.Upper(big), text or "", color, 1.8)
	else
		Juice.confetti(26)
		Juice.punch(ui.talerPill, 0.12)
	end
end
-- Kauf ging nicht: Moneten-Feld schüttelt den Kopf
function Juice.denied()
	if Juice.calm() or not ui.talerPill then return end
	local p = ui.talerPill.Position
	task.spawn(function()
		for i = 1, 6 do
			ui.talerPill.Position = p + UDim2.new(0, (i % 2 == 0 and -1 or 1) * (8 - i), 0, 0)
			task.wait(0.03)
		end
		ui.talerPill.Position = p
	end)
end
-- Level-Aufstieg: Abzeichen springt, Goldregen, Konfetti
function Juice.levelUp(level)
	if Juice.calm() then return end
	if options.Sound then options.Sound("levelup", 3) end
	Juice.punch(ui.levelBadge, 0.6)
	flash(C.goldHi, 0.3)
	Juice.confetti(60, { C.goldHi, C.gold, Color3.new(1, 1, 1), C.xp })
	if ui.levelBadge then
		Juice.rays(centerOf(ui.levelBadge), C.goldHi, 220, 1.2)
	end
	if options.LevelBanner ~= false then banner("LEVEL " .. level .. "!", "Weiter so!", C.goldHi, 1.8) end
end

-- Fund anzeigen: je seltener, desto größer
--   Stufe 1 (Normal, Selten): Hinweis
--   Stufe 2 (Sehr selten, Episch): Karte mit Glanz
--   Stufe 3 (Legendär bis Engelsgleich): dazu Blitz, Funken und Ansage
--   Stufe 4 (Göttlich und seltener): alles größer und länger
--   Eine Mutation hebt um eine Stufe. „Animationen überspringen“: nur der Hinweis; „Weniger Partikel“: weniger Funken.
-- info = { CoinId, Mutation, Count, Value, Xp, Upgraded }
function GameUI.Found(info)
	local coin = CoinData.Coins[info.CoinId]
	if not coin then return end
	local tier = CoinData.TierById[coin.Tier]
	local mutation = info.Mutation and MutationData.Combo(info.Mutation) or nil
	local rank = tier.Rank or tier.Index -- Premium zählt wie Legendär
	local level = rank <= 2 and 1 or (rank <= 4 and 2 or (rank <= 7 and 3 or 4))
	if mutation then level = math.min(4, level + 1) end
	local count = info.Count or 1
	local value = (info.Value or 0) * count
	local line = tier.Name .. (mutation and (" · " .. mutation.Name) or "") .. (count > 1 and " · ×" .. count or "") .. (info.Upgraded and " · Goldene Hand!" or "") .. " · +" .. (info.Xp or 0) .. " EP"
	local color = mutation and mutation.Color or tier.Color
	if options.Sound then options.Sound("found", level) end
	if setting("skipAnimations", false) then
		GameUI.Toast(coin.Name .. " · " .. line .. " · " .. GameUI.Format(value) .. " Moneten", color)
		return
	end
	-- jeder Fund: der Knopf springt, Münzen fliegen zum Moneten-Feld, die Zahl steigt auf
	Juice.punch(ui.find, 0.14 + level * 0.05)
	GameUI.FlyCoins(ui.find, 2 + level * 2)
	if level == 1 then
		GameUI.Toast(coin.Name .. " · " .. line .. " · " .. GameUI.Format(value) .. " Moneten", color)
		GameUI.FloatText("+" .. GameUI.Format(value), centerOf(ui.find) - Vector2.new(0, 46), color)
		return
	end
	local entry = { Coin = coin, Tier = tier, Mutation = mutation }
	foundCard(entry, line, value, level == 2 and 1.8 or (level == 3 and 2.4 or 3.2))
	Juice.shake(level == 2 and 4 or (level == 3 and 10 or 16), level == 4 and 0.7 or 0.4)
	if level >= 3 then
		local few = setting("fewerParticles", false)
		flash(color, level == 3 and 0.35 or 0.6)
		burst(color, few and (level == 3 and 4 or 8) or (level == 3 and 14 or 26))
		Juice.rays(Vector2.new(ui.fx.AbsoluteSize.X * 0.5, ui.fx.AbsoluteSize.Y * 0.36), color, level == 3 and 420 or 620, level == 3 and 1.6 or 2.4)
		banner(GameUI.Upper(tier.Name) .. "!", coin.Name .. (mutation and (" · " .. mutation.Name) or ""), color, level == 3 and 1.6 or 2.4)
	end
	if level == 4 then
		-- Göttlich und seltener: kurz Zeitlupe, dann regnet es Münzen
		Juice.slowmo(color, 0.9)
		task.delay(0.5, function() Juice.coinRain(40) end)
	end
end

-- Edelstein gefunden (Juwelnebel): dieselben Stufen wie bei Münzen, mit Edelstein statt Münze
-- info = { GemId, Count, Value, Xp, Upgraded }
function GameUI.FoundGem(info)
	local gem = GemData.ById[info.GemId]
	if not gem then return end
	local tier = CoinData.TierById[gem.Tier]
	local level = tier.Index <= 2 and 1 or (tier.Index <= 4 and 2 or (tier.Index <= 7 and 3 or 4))
	local count = info.Count or 1
	local value = (info.Value or 0) * count
	local line = tier.Name .. (count > 1 and " · ×" .. count or "") .. (info.Upgraded and " · Goldene Hand!" or "") .. " · +" .. (info.Xp or 0) .. " EP"
	local color = gem.Color
	if options.Sound then options.Sound("found", level) end
	GameUI.Toast("💎 " .. gem.Name .. " · " .. line .. " · Wert " .. GameUI.Format(value) .. " Diamantstaub", tier.Color)
	if setting("skipAnimations", false) then return end
	Juice.punch(ui.find, 0.14 + level * 0.05)
	GameUI.FloatText("💎 +" .. GameUI.Format(value), centerOf(ui.find) - Vector2.new(0, 46), color)
	if level == 1 then return end
	-- Karte mit dem Stein, der kurz aufspringt
	local hold = level == 2 and 1.6 or (level == 3 and 2.2 or 3)
	local card = new("Frame", { Name = "Edelsteinfund", Size = UDim2.new(0, 300, 0, 120), Position = UDim2.new(0.5, 0, 0.62, 0), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = C.bg, Parent = ui.fx }, {
		corner(R.L),
		stroke(tier.Color, 3),
	})
	local scale = new("UIScale", { Scale = 0.4, Parent = card })
	gemIcon(card, gem, 88, { Position = UDim2.new(0, 16, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5) })
	label({ Size = UDim2.new(1, -124, 0, 18), Position = UDim2.new(0, 112, 0, 18), Text = GameUI.Upper(tier.Name), TextSize = T.Tiny, TextColor3 = tier.Color, TextXAlignment = Enum.TextXAlignment.Left, Font = MONO, Parent = card })
	label({ Size = UDim2.new(1, -124, 0, 30), Position = UDim2.new(0, 112, 0, 36), Text = gem.Name, Font = FONT, TextScaled = true, TextXAlignment = Enum.TextXAlignment.Left, Parent = card })
	label({ Size = UDim2.new(1, -124, 0, 20), Position = UDim2.new(0, 112, 0, 72), Text = GameUI.Format(value) .. " Diamantstaub", TextSize = T.Body, TextColor3 = C.dust, TextXAlignment = Enum.TextXAlignment.Left, Font = MONO, Parent = card })
	TweenService:Create(scale, TweenInfo.new(0.45, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Scale = 1 }):Play()
	task.delay(hold, function()
		TweenService:Create(scale, M.Exit, { Scale = 0.6 }):Play()
		TweenService:Create(card, M.Exit, { BackgroundTransparency = 1 }):Play()
		task.delay(0.2, function() card:Destroy() end)
	end)
	Juice.shake(level == 2 and 4 or (level == 3 and 10 or 16), level == 4 and 0.7 or 0.4)
	if level >= 3 then
		local few = setting("fewerParticles", false)
		flash(color, level == 3 and 0.35 or 0.6)
		burst(color, few and (level == 3 and 4 or 8) or (level == 3 and 14 or 26))
		Juice.rays(Vector2.new(ui.fx.AbsoluteSize.X * 0.5, ui.fx.AbsoluteSize.Y * 0.36), color, level == 3 and 420 or 620, level == 3 and 1.6 or 2.4)
		banner(GameUI.Upper(tier.Name) .. "!", gem.Name, color, level == 3 and 1.6 or 2.4)
	end
	if level == 4 then
		Juice.slowmo(color, 0.9)
	end
end

-- Standard-Verbindungen in Roblox: Käufe über RemoteFunctions, fremde Fenster als BindableEvent
-- ── Münzbaumgarten: Beete, Sachen aus Münzrollen, Rollen kaufen ──
-- Spielstand aus dem Attribut Garden (JSON, schreibt der Server). Aktionen über Invoke:
-- gardenBuy, gardenBed, gardenPlant (Beet, Baum), gardenUse (Werkzeug, Beet), gardenHarvest (Beet | "all"),
-- gardenDig (Beet), gardenFence (Zaun), gardenSell (Baum | "all"), gardenSeed (Baum),
-- openRoll (Rolle) → ok, Text, Id. Danach spielt GameUI.PlayRoll die Rollanimation.
-- Tab „Früchte“ (korb): Früchte aus der Ernte, Futter für Haustiere oder Samen ziehen (verkaufen geht nicht).
-- Name einer Seltenheit; ??? bekommt einen Regenbogen davor
local function rarityName(r)
	return (r.Rainbow and "🌈 " or "") .. r.Name
end
local GARDEN_TABS = { { "beete", "Beete", 104, "sprout" }, { "korb", "Früchte", 110, "tree" }, { "sachen", "Sachen", 110, "bag" }, { "rollen", "Rollen", 110, "coins" } }
local LOOT_ICON = { bush = "🌿", round = "🌳", oval = "🌳", cone = "🌲", spruce = "🌲", oak = "🌳", maple = "🍁", blossom = "🌸", weeping = "🌳", palm = "🌴", star = "🌌", mushroom = "🍄", cloud = "☁️", crystal = "💎", planet = "🪐", angel = "😇", rainbow = "🌈", can = "💧", sack = "🌱", bag = "💰", spade = "⚒️", chest = "💎" }
local FRUIT_ICON = { apple = "🍎", pear = "🍐", berry = "🫐", cone = "🌰", acorn = "🌰", cherry = "🍒", drop = "💧", dragon = "🐉", star = "⭐", moon = "🌕" }
local function fruitIcon(tree)
	return FRUIT_ICON[tree.FruitShape] or "🍎"
end
ui.gardenSel = nil -- ausgewählte Sache (Baum, Kanne, Dünger), die auf ein Beet soll
ui.gardenLive = {}

local function gardenState()
	local ok, g = pcall(function()
		return HttpService:JSONDecode(attr("Garden", "null"))
	end)
	return GardenData.Clean(ok and g or nil)
end
local function lootIcon(item)
	return LOOT_ICON[item.Crown or item.Model] or "🌳"
end

-- ── Inventar: Früchte und Haustiere ──
-- Früchte kommen aus dem Garten (Garden.Fruits) und sind Futter: verkaufen geht nicht.
local function petList()
	local ok, list = pcall(function() return HttpService:JSONDecode(attr("Pets", "[]")) end)
	return ok and type(list) == "table" and list or {}
end
local function fruitList()
	local g = gardenState()
	local out = {}
	for _, tree in ipairs(GardenData.Trees) do
		local n = g.Fruits[tree.Id] or 0
		if n > 0 then table.insert(out, { Tree = tree, N = n, Xp = PetData.FruitXp[tree.Rarity] or 1, R = GardenData.RarityById[tree.Rarity] }) end
	end
	return out
end

function GameUI._fillFruits(w)
	local fruits = fruitList()
	local list = scroller(w, w.body, "Fruechte", { Size = UDim2.new(1, 8, 1, -58) }, {
		new("UIGridLayout", { CellSize = UDim2.new(0, 200, 0, 150), CellPadding = UDim2.new(0, 12, 0, 12), HorizontalAlignment = Enum.HorizontalAlignment.Center, SortOrder = Enum.SortOrder.LayoutOrder }),
		new("UIPadding", { PaddingTop = UDim.new(0, 8), PaddingRight = UDim.new(0, 12), PaddingLeft = UDim.new(0, 4) }),
	})
	for i, f in ipairs(fruits) do
		local c = card(list, f.R.Color)
		c.LayoutOrder = i
		local bub = new("Frame", { Size = UDim2.new(0, 60, 0, 60), Position = UDim2.new(0.5, 0, 0, 0), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = f.R.Color, BackgroundTransparency = 0.7, Parent = c }, {
			corner(R.Round),
			stroke(f.R.Color, 2),
			label({ Size = UDim2.new(0.8, 0, 0.8, 0), Position = UDim2.new(0.1, 0, 0.1, 0), Text = fruitIcon(f.Tree), TextScaled = true, Font = EMOJI }),
		})
		if not Juice.calm() then
			TweenService:Create(bub, TweenInfo.new(0.9 + (i % 4) * 0.15, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { Position = UDim2.new(0.5, 0, 0, -5) }):Play()
		end
		label({ Size = UDim2.new(1, 0, 0, 22), Position = UDim2.new(0, 0, 0, 66), Text = f.N == 1 and f.Tree.FruitName or f.Tree.FruitPlural, Font = FONT, TextScaled = true, Parent = c })
		label({ Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 0, 90), Text = "×" .. GameUI.Format(f.N) .. " · " .. rarityName(f.R), TextSize = T.Small, TextColor3 = f.R.Color, Parent = c })
		label({ Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 0, 108), Text = "🐾 +" .. f.Xp .. " Pet-EP je Stück", TextSize = T.Small, TextColor3 = C.mint, Font = MONO, Parent = c })
	end
	if #fruits == 0 then
		label({ Size = UDim2.new(1, -40, 0, 80), Position = UDim2.new(0, 20, 0, 30), Text = "Noch keine Früchte. Ernte ausgewachsene Münzbäume im Garten, dann landen ihre Früchte hier.", TextSize = T.Body, TextWrapped = true, TextColor3 = C.muted, Font = TEXT, Parent = list })
	end
	label({ Size = UDim2.new(1, -250, 0, 44), Position = UDim2.new(0, 0, 1, -44), Text = "Früchte kann man nicht verkaufen. Sie sind Futter: Jede Frucht macht ein Haustier etwas stärker.", TextSize = T.Small, TextWrapped = true, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, Font = TEXT, Parent = w.body })
	local go = new("TextButton", { Name = "Fuettern", Size = UDim2.new(0, 230, 0, 46), Position = UDim2.new(1, 0, 1, 0), AnchorPoint = Vector2.new(1, 1), BackgroundColor3 = C.green, Text = "🐾 Haustiere füttern", Font = FONT, TextSize = T.Medium, TextColor3 = Color3.new(1, 1, 1), Parent = w.body }, { corner(R.S) })
	pressable(go, function() GameUI.Open("inventar", "tiere") end)
end

function GameUI._fillPets(w)
	local pets = petList()
	local fruits = fruitList()
	-- gewähltes Futter (Chips oben); Standard: die erste Frucht
	local sel = nil
	for _, f in ipairs(fruits) do
		if f.Tree.Id == ui.feedFruit then sel = f end
	end
	sel = sel or fruits[1]
	ui.feedFruit = sel and sel.Tree.Id or nil
	local chips = new("Frame", { Name = "Futter", Size = UDim2.new(1, 0, 0, 42), BackgroundTransparency = 1, ClipsDescendants = true, Parent = w.body }, {
		new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder, VerticalAlignment = Enum.VerticalAlignment.Center }),
	})
	label({ Size = UDim2.new(0, 60, 1, 0), Text = "Futter:", TextSize = T.Small, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 0, Parent = chips })
	for i, f in ipairs(fruits) do
		local on = sel == f
		local chip = new("TextButton", { Size = UDim2.new(0, 140, 0, 36), BackgroundColor3 = on and C.gold or C.bg2, Text = fruitIcon(f.Tree) .. " ×" .. GameUI.Format(f.N) .. "  +" .. f.Xp .. " EP", Font = BODY, TextSize = T.Small, TextColor3 = on and C.goldInk or C.ink, LayoutOrder = i, Parent = chips }, { corner(R.Round), stroke(f.R.Color, 2) })
		pressable(chip, function()
			ui.feedFruit = f.Tree.Id
			GameUI.Refresh("inventar")
		end)
	end
	if #fruits == 0 then
		label({ Size = UDim2.new(0, 420, 1, 0), Text = "Keine Früchte. Ernte Münzbäume im Garten.", TextSize = T.Small, TextColor3 = C.muted, TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 1, Parent = chips })
	end
	local list = scroller(w, w.body, "Tiere", { Size = UDim2.new(1, 8, 1, -54), Position = UDim2.new(0, 0, 0, 52) }, {
		new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
		new("UIPadding", { PaddingRight = UDim.new(0, 14), PaddingTop = UDim.new(0, 2) }),
	})
	-- stärkste zuerst
	table.sort(pets, function(a, b)
		if a.L ~= b.L then return a.L > b.L end
		return a.U > b.U
	end)
	for i, p in ipairs(pets) do
		local pet = PetData.ById[p.Id]
		if pet then
			local row = new("Frame", { Name = "Tier" .. p.U, Size = UDim2.new(1, 0, 0, 76), BackgroundColor3 = C.bg2, LayoutOrder = i, Parent = list }, {
				corner(R.M),
				stroke(pet.Glow, 2),
			})
			local orb = new("Frame", { Size = UDim2.new(0, 56, 0, 56), Position = UDim2.new(0, 12, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), BackgroundColor3 = Color3.new(1, 1, 1), Parent = row }, {
				corner(R.Round),
				new("UIGradient", { Rotation = 135, Color = ColorSequence.new(pet.Glow:Lerp(Color3.new(1, 1, 1), 0.5), pet.Glow:Lerp(Color3.new(0, 0, 0), 0.3)) }),
				stroke(pet.Glow, 2),
				icon("paw", { Size = UDim2.new(0, 30, 0, 30), Position = UDim2.new(0.5, 0, 0.5, 0), AnchorPoint = Vector2.new(0.5, 0.5) }),
			})
			new("TextLabel", { Name = "Level", Size = UDim2.new(0, 30, 0, 22), Position = UDim2.new(0, 50, 1, -26), BackgroundColor3 = C.gold, Text = tostring(p.L), Font = FONT, TextSize = T.Body, TextColor3 = C.goldInk, ZIndex = 2, Parent = row }, { corner(R.Round), stroke(C.bg, 2) })
			label({ Size = UDim2.new(1, -350, 0, 24), Position = UDim2.new(0, 92, 0, 8), Text = pet.Name, Font = FONT, TextSize = T.Large, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = row })
			label({ Size = UDim2.new(1, -350, 0, 16), Position = UDim2.new(0, 92, 0, 32), Text = pet.Rarity .. " · Level " .. p.L .. (p.L >= PetData.MaxLevel and " (max.)" or ""), TextSize = T.Small, TextColor3 = pet.Glow, TextXAlignment = Enum.TextXAlignment.Left, Parent = row })
			local need = PetData.XpFor(p.L)
			local bar = new("Frame", { Size = UDim2.new(1, -460, 0, 8), Position = UDim2.new(0, 92, 0, 56), BackgroundColor3 = C.deep, Parent = row }, { corner(R.Round) })
			new("Frame", { Size = UDim2.new(p.L >= PetData.MaxLevel and 1 or math.clamp((p.X or 0) / need, 0.03, 1), 0, 1, 0), BackgroundColor3 = C.mint, Parent = bar }, { corner(R.Round), gradient(C.greenHi, C.greenDeep) })
			label({ Size = UDim2.new(0, 100, 0, 16), Position = UDim2.new(1, -360, 0, 52), Text = p.L >= PetData.MaxLevel and "max." or ((p.X or 0) .. " / " .. need .. " EP"), TextSize = T.Tiny, TextColor3 = C.muted, Font = MONO, TextXAlignment = Enum.TextXAlignment.Left, Parent = row })
			for k, n in ipairs({ 1, 10 }) do
				local hold = new("Frame", { Size = UDim2.new(0, 112, 0, 44), Position = UDim2.new(1, k == 1 and -244 or -124, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), BackgroundTransparency = 1, Parent = row })
				local ok = sel ~= nil and p.L < PetData.MaxLevel
				local b = actionButton(hold, (sel and fruitIcon(sel.Tree) or "🍎") .. " Füttern" .. (n > 1 and (" ×" .. n) or ""), n == 1 and C.green or C.blue, ok, function()
					local done, msg = options.Invoke("feedPet", tostring(p.U), sel.Tree.Id .. "|" .. n)
					result(done, msg, pet.Glow)
					if done then
						Juice.punch(orb, 0.3)
						GameUI.FloatText("+" .. sel.Xp * math.min(n, sel.N) .. " EP", centerOf(orb) + Vector2.new(20, -30), C.mint)
					end
				end)
				b.Size = UDim2.new(1, 0, 1, 0)
				b.Position = UDim2.new(0, 0, 0, 0)
				b.TextSize = T.Small
			end
		end
	end
	if #pets == 0 then
		label({ Size = UDim2.new(1, -40, 0, 80), Position = UDim2.new(0, 20, 0, 30), Text = "Noch keine Haustiere. Kaufe ein Ei im Shop und lass es unter „Eier“ schlüpfen.", TextSize = T.Body, TextWrapped = true, TextColor3 = C.muted, Font = TEXT, Parent = list })
	end
end

-- Großer Moment beim Schlüpfen: Ansage mit Name und Seltenheit
function GameUI.PetReveal(petId)
	local pet = PetData.ById[petId or ""]
	if not pet or setting("skipAnimations", false) then return end
	local rare = pet.Epic
	flash(pet.Glow, rare and 0.55 or 0.3)
	burst(pet.Glow, rare and 22 or 10)
	Juice.rays(Vector2.new(ui.fx.AbsoluteSize.X * 0.5, ui.fx.AbsoluteSize.Y * 0.4), pet.Glow, rare and 620 or 380, rare and 2.2 or 1.4)
	banner(GameUI.Upper(pet.Rarity) .. "!", pet.Name, pet.Glow, rare and 2.2 or 1.4)
	if rare then Juice.shake(12, 0.5) end
end

-- Schlüpfen in der Welt vor dem Spieler (HatchFx): Das Fenster geht zu, das Ei bebt und platzt, das Tier springt heraus.
-- done() läuft genau einmal, wenn die Schale platzt. Ohne Figur (Webseiten-Vorschau) oder mit ausgeschalteten
-- Animationen sofort. Weitere Eier, solange noch eins schlüpft, zeigen nur die Ansage.
local hatching = false
function GameUI.PlayHatch(eggId, petId, done)
	local shown = false
	local function reveal()
		if shown then return end
		shown = true
		done()
	end
	local character = player.Character
	local hrp = character and character:FindFirstChild("HumanoidRootPart")
	local module = root:FindFirstChild("HatchFx")
	if hatching or not hrp or not module or not PetData.ById[petId or ""] or Juice.calm() or setting("skipAnimations", false) then
		reveal()
		return
	end
	hatching = true
	GameUI.Close("inventar")
	-- auf den Boden vor dem Spieler, Vorderseite (−Z) zum Spieler
	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Exclude
	params.FilterDescendantsInstances = { character }
	local front = (hrp.CFrame * CFrame.new(0, 0, -13)).Position
	local hit = workspace:Raycast(front + Vector3.new(0, 6, 0), Vector3.new(0, -24, 0), params)
	local ground = Vector3.new(front.X, hit and hit.Position.Y or hrp.Position.Y - 3, front.Z)
	local origin = CFrame.lookAt(ground, Vector3.new(hrp.Position.X, ground.Y, hrp.Position.Z))
	local holder = new("Folder", { Name = "SchluepfenAnsicht", Parent = workspace })
	task.spawn(function()
		local ok, err = pcall(function()
			require(module).Play(eggId, petId, { CFrame = origin, Parent = holder, Stage = false, OnPhase = function(phase)
				if phase == "burst" then
					Juice.shake(9, 0.4)
					reveal()
				end
			end })
		end)
		if not ok then warn("HatchFx: " .. tostring(err)) end
		reveal()
		hatching = false
		task.wait(ok and 3.5 or 0)
		holder:Destroy()
	end)
end

local function gardenSignature(g, now)
	local parts = { tostring(g.Owned), g.Beds, ui.gardenSel or "" }
	for i = 1, g.Beds do
		local p = g.Plots[tostring(i)]
		table.insert(parts, p and (p.Tree .. GardenData.PhaseOf(GardenData.Progress(p, now)) .. GardenData.Ripe(p, now) .. ((p.BoostEnd or 0) > now and "d" or "") .. (p.Golden and "g" or "")) or "-")
	end
	-- Korb: Früchte und Marktpreis-Fenster
	for _, t in ipairs(GardenData.Trees) do
		if g.Fruits[t.Id] then table.insert(parts, t.Id .. g.Fruits[t.Id]) end
	end
	table.insert(parts, tostring(math.floor(now / GardenData.Garden.MarketSlot)))
	return table.concat(parts, ",")
end
local function gardenDo(action, a, b)
	local ok, text = options.Invoke(action, a, b)
	if ok and (action == "gardenPlant" or action == "gardenUse") then
		ui.gardenSel = nil
	end
	result(ok, text, C.green)
	GameUI.Refresh("garten")
end

local fillGarden
local function gardenTick(w)
	return function()
		if w.tab == "rollen" then return end
		local now = os.time()
		if gardenSignature(gardenState(), now) ~= ui.gardenSig then
			GameUI.Refresh("garten")
		else
			for _, fn in ipairs(ui.gardenLive) do fn(now) end
		end
	end
end
fillGarden = function(w)
	ui.gardenLive = {}
	w.tick = gardenTick(w)
	clear(w.body)
	clear(w.tools)
	local g = gardenState()
	local now = os.time()
	local money = taler()
	ui.gardenSig = gardenSignature(g, now)
	w.sub.Text = GameUI.Format(money) .. " Moneten · " .. (g.Owned and (g.Beds .. " Beete") or "noch kein Garten")
	if g.Owned then
		local go = new("TextButton", { Name = "Besuchen", Size = UDim2.new(0, 150, 1, 0), BackgroundColor3 = C.blue, Text = "🚪 Zum Garten", Font = FONT, TextSize = 16, TextColor3 = Color3.new(1, 1, 1), LayoutOrder = 1, Parent = w.tools }, { corner(R.Round) })
		pressable(go, function()
			GameUI.Close("garten")
			options.OnAction("gartenBesuchen")
		end)
	end
	local list = scroller(w, w.body, "Liste", { Size = UDim2.new(1, 16, 1, 0), Position = UDim2.new(0, -8, 0, 0) }, {
		new("UIGridLayout", { CellSize = UDim2.new(0, 200, 0, 236), CellPadding = UDim2.new(0, 12, 0, 12), HorizontalAlignment = Enum.HorizontalAlignment.Center, SortOrder = Enum.SortOrder.LayoutOrder }),
		new("UIPadding", { PaddingTop = UDim.new(0, 12), PaddingBottom = UDim.new(0, 12), PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8) }),
	})
	local function text(c, y, h, t, size, color, font)
		return label({ Size = UDim2.new(1, 0, 0, h), Position = UDim2.new(0, 0, 0, y), Text = t, TextSize = size, TextColor3 = color or C.ink, TextWrapped = true, Font = font or BODY, Parent = c })
	end

	if w.tab == "rollen" then
		for i, roll in ipairs(RollData.Rolls) do
			local c = card(list, roll.Glow)
			c.LayoutOrder = i
			-- Rolle: Papier mit Banderole
			new("Frame", { Name = "Rolle", Size = UDim2.new(0, 34, 0, 64), Position = UDim2.new(0.5, 0, 0, 0), AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = roll.Paper, Parent = c }, {
				corner(R.S),
				stroke(roll.Glow, 2),
				new("Frame", { Size = UDim2.new(1, 0, 0, 18), Position = UDim2.new(0, 0, 0.5, -9), BackgroundColor3 = roll.Band, BorderSizePixel = 0 }),
			})
			text(c, 70, 22, roll.Name, 20, C.ink, FONT)
			text(c, 94, 16, roll.RankName .. " · 1 Sache", 12, roll.Glow)
			local guarantee = roll.Guarantee and ("Mindestens " .. GardenData.RarityById[roll.Guarantee].Name) or "Alles möglich"
			text(c, 114, 32, guarantee .. " · Glück ×" .. roll.Luck, 12, C.muted, TEXT)
			if roll.Price.Currency == "Coins" then
				actionButton(c, "Öffnen · " .. GameUI.Format(roll.Price.Amount), C.green, money >= roll.Price.Amount, function()
					local ok, msg, ids = options.Invoke("openRoll", roll.Id)
					if ok and ids then
						GameUI.Close("garten")
						GameUI.PlayRoll(roll.Id, ids)
					end
					result(ok, msg, roll.Glow)
				end)
			else
				actionButton(c, "R$ " .. roll.Price.Amount, C.green, true, function()
					local ok, msg, ids = options.Invoke("openRoll", roll.Id)
					if ok and ids then
						GameUI.Close("garten")
						GameUI.PlayRoll(roll.Id, ids)
					end
					result(ok, msg, roll.Glow)
				end)
			end
		end
		return
	end

	if not g.Owned then
		local c = card(list, C.gold)
		text(c, 0, 52, "🌳", 44, C.ink, EMOJI)
		text(c, 56, 22, "Münzbaumgarten", 20, C.ink, FONT)
		text(c, 80, 70, GardenData.Garden.StartBeds .. " Beete für Münzbäume aus Münzrollen. Ausgewachsen tragen sie Früchte: Futter für deine Haustiere.", 12, C.muted, TEXT)
		actionButton(c, "Kaufen · " .. GameUI.Format(GardenData.Garden.Price), C.green, money >= GardenData.Garden.Price, function()
			gardenDo("gardenBuy")
		end)
		return
	end

	if w.tab == "korb" then
		-- Früchte sind Futter für die Haustiere (verkaufen geht nicht)
		local all = new("TextButton", { Name = "Fuettern", Size = UDim2.new(0, 230, 1, 0), BackgroundColor3 = C.green, Text = "🐾 Haustiere füttern", Font = FONT, TextSize = 15, TextColor3 = Color3.new(1, 1, 1), LayoutOrder = 2, Parent = w.tools }, { corner(R.Round) })
		pressable(all, function() GameUI.Open("inventar", "tiere") end)
		local n = 0
		for _, tree in ipairs(GardenData.Trees) do
			local count = g.Fruits[tree.Id] or 0
			if count > 0 then
				n = n + 1
				local r = GardenData.RarityById[tree.Rarity]
				local c = card(list, r.Color)
				c.LayoutOrder = n
				local fname = (count == 1 and tree.FruitName or tree.FruitPlural)
				text(c, 0, 40, fruitIcon(tree), 34, C.ink, EMOJI)
				text(c, 44, 20, fname, #fname > 14 and 14 or 17, C.ink, FONT)
				text(c, 66, 16, "×" .. GameUI.Format(count) .. " · " .. rarityName(r), 12, r.Color)
				text(c, 84, 18, "🐾 +" .. (PetData.FruitXp[tree.Rarity] or 1) .. " Pet-EP/Stück", 12, C.mint, MONO)
				local cost = GardenData.SeedCost(tree)
				local seedBtn = actionButton(c, "🌱 Samen ziehen · " .. cost, C.blue, count >= cost, function() gardenDo("gardenSeed", tree.Id) end)
				seedBtn.TextSize = 14
			end
		end
		-- Hinweis: Futter für Haustiere
		local info = card(list, C.line)
		info.LayoutOrder = 1000
		text(info, 0, 46, "🐾", 38, C.ink, EMOJI)
		text(info, 50, 22, "Futter", 20, C.ink, FONT)
		text(info, 80, 110, n == 0 and "Noch keine Früchte. Ernte ausgewachsene Bäume, dann landen ihre Früchte hier und im Inventar." or "Früchte kann man nicht verkaufen: Sie sind Futter für deine Haustiere. Ein Samen kostet so viele Früchte, wie der Baum Ernten hat.", 12, C.muted, TEXT)
		return
	end

	if w.tab == "sachen" then
		local n = 0
		-- anderer Zaun angebracht: Holzzaun zum Zurückwechseln
		local items = {}
		if g.Fence ~= GardenData.StandardFence then
			table.insert(items, GardenData.ById[GardenData.StandardFence])
		end
		for _, item in ipairs(GardenData.Loot) do
			table.insert(items, item)
		end
		for _, item in ipairs(items) do
			local count = item.Standard and 1 or (g.Inv[item.Id] or 0)
			if count > 0 and item.Type == "Fence" then
				n = n + 1
				local r = GardenData.RarityById[item.Rarity]
				local on = g.Fence == item.Id
				local c = card(list, on and C.goldHi or r.Color)
				c.LayoutOrder = n
				text(c, 0, 46, "🏡", 38, C.ink, EMOJI)
				text(c, 50, 22, item.Name .. (item.Standard and "" or ("  ×" .. count)), 17, C.ink, FONT)
				text(c, 74, 16, rarityName(r) .. " · Zaun", 12, r.Color)
				text(c, 94, 48, item.Text, 12, C.muted, TEXT)
				actionButton(c, on and "Angebracht" or "Anbringen", on and C.line or C.green, not on, function() gardenDo("gardenFence", item.Id) end)
			elseif count > 0 then
				n = n + 1
				local r = GardenData.RarityById[item.Rarity]
				local c = card(list, ui.gardenSel == item.Id and C.goldHi or r.Color)
				c.LayoutOrder = n
				text(c, 0, 46, item.Type == "Tree" and "🌱" or lootIcon(item), 38, C.ink, EMOJI)
				text(c, 50, 22, GardenData.LootName(item) .. "  ×" .. count, 17, C.ink, FONT)
				text(c, 74, 16, rarityName(r) .. (item.Type == "Tree" and " · Samen" or " · Werkzeug"), 12, r.Color)
				local info = item.Type == "Tree" and ("Wächst in " .. GardenData.FormatTime(item.Grow) .. " zum " .. item.Name .. ", dann " .. item.FruitPlural .. " alle " .. GardenData.FormatTime(item.Cycle) .. ", " .. item.Harvests .. "× ernten") or item.Text
				text(c, 94, 48, info, 12, C.muted, TEXT)
				if item.Kind == "Moneten" or item.Kind == "Bed" then
					actionButton(c, "Benutzen", C.blue, true, function() gardenDo("gardenUse", item.Id) end)
				else
					local verb = item.Type == "Tree" and "Säen" or (item.Kind == "Water" and "Gießen" or "Düngen")
					actionButton(c, ui.gardenSel == item.Id and "Abwählen" or verb, ui.gardenSel == item.Id and C.line or C.green, true, function()
						if ui.gardenSel == item.Id then
							ui.gardenSel = nil
							GameUI.Refresh("garten")
						else
							ui.gardenSel = item.Id
							GameUI.Toast(GardenData.LootName(item) .. " gewählt: jetzt ein Beet antippen", r.Color)
							GameUI.Open("garten", "beete")
						end
					end)
				end
			end
		end
		if n == 0 then
			local c = card(list)
			text(c, 0, 52, "📜", 44, C.ink, EMOJI)
			text(c, 56, 22, "Noch leer", 20, C.ink, FONT)
			text(c, 80, 70, "Öffne Münzrollen, um Bäume, Gießkannen und Dünger zu bekommen.", 12, C.muted, TEXT)
			actionButton(c, "Zu den Rollen", C.green, true, function() GameUI.Open("garten", "rollen") end)
		end
		return
	end

	-- Beete
	local sel = ui.gardenSel and GardenData.ById[ui.gardenSel]
	local any = false
	for i = 1, g.Beds do
		local plot = g.Plots[tostring(i)]
		if plot and GardenData.Ripe(plot, now) > 0 then any = true end
	end
	local top = new("TextButton", { Name = "AllesErnten", Size = UDim2.new(0, 150, 1, 0), BackgroundColor3 = any and C.green or C.line, Text = "🧺 Alles ernten", Font = FONT, TextSize = 16, TextColor3 = Color3.new(1, 1, 1), LayoutOrder = 2, Parent = w.tools }, { corner(R.Round) })
	pressable(top, function() if any then gardenDo("gardenHarvest", "all") end end)
	for i = 1, g.Beds do
		local plot = g.Plots[tostring(i)]
		local tree = plot and GardenData.ById[plot.Tree]
		local r = tree and GardenData.RarityById[tree.Rarity]
		local c = card(list, r and r.Color or Color3.fromRGB(110, 80, 50))
		c.LayoutOrder = i
		text(c, 0, 16, "BEET " .. i, 12, C.muted, MONO)
		if not plot then
			text(c, 20, 52, "🟫", 40, C.ink, EMOJI)
			text(c, 76, 22, "Leer", 20, C.ink, FONT)
			if sel and sel.Type == "Tree" then
				actionButton(c, "Säen: " .. GardenData.LootName(sel), C.green, true, function() gardenDo("gardenPlant", tostring(i), sel.Id) end)
			else
				text(c, 102, 40, "Wähle unter „Sachen“ Samen zum Säen.", 12, C.muted, TEXT)
			end
		else
			local stage = GardenData.Stage(plot, now)
			local phase = GardenData.PhaseOf(GardenData.Progress(plot, now))
			local ripe = GardenData.Ripe(plot, now)
			text(c, 20, 46, (plot.Golden and "✨" or "") .. (phase <= 2 and "🌱" or lootIcon(tree)), ({ 24, 30, 36, 40, 42 })[phase], C.ink, EMOJI)
			local treeName = GardenData.TreeName(tree, plot.Golden)
			text(c, 68, 22, treeName, #treeName > 15 and 15 or 19, plot.Golden and C.goldHi or C.ink, FONT)
			local left = GardenData.HarvestsLeft(plot)
			text(c, 90, 16, rarityName(r) .. (phase < 5 and (" · " .. GardenData.PhaseNames[phase]) or ""), 12, r.Color)
			local live = text(c, 108, 16, "", 12, C.muted, MONO)
			if stage < 3 then
				local bar = new("Frame", { Size = UDim2.new(1, 0, 0, 8), Position = UDim2.new(0, 0, 0, 130), BackgroundColor3 = C.bg, Parent = c }, { corner(R.Round) })
				local fillBar = new("Frame", { Size = UDim2.new(0, 0, 1, 0), BackgroundColor3 = C.green, Parent = bar }, { corner(R.Round) })
				live.TextColor3 = C.ink
				table.insert(ui.gardenLive, function(t)
					live.Text = "⏳ " .. GardenData.FormatTime(GardenData.GrowLeft(plot, t))
					fillBar.Size = UDim2.new(math.clamp((t - plot.Planted + plot.Bonus) / tree.Grow, 0, 1), 0, 1, 0)
				end)
			else
				local dots = {}
				for k = 1, GardenData.Garden.MaxRipe do
					table.insert(dots, k <= ripe and fruitIcon(tree) or "⚪")
				end
				text(c, 128, 18, table.concat(dots, " ") .. "   noch " .. left .. "×", 14, left <= 2 and C.red or C.ink, EMOJI)
				table.insert(ui.gardenLive, function(t)
					local since = math.max(GardenData.GrownAt(plot), plot.Harvested or 0)
					local r2 = GardenData.Ripe(plot, t)
					live.Text = r2 >= GardenData.Garden.MaxRipe and "voll, bitte ernten" or ("nächste in " .. GardenData.FormatTime(tree.Cycle - (t - since) % tree.Cycle))
				end)
			end
			if (plot.BoostEnd or 0) > now then
				local boost = text(c, 148, 16, "", 12, Color3.fromRGB(184, 224, 122), MONO)
				table.insert(ui.gardenLive, function(t)
					boost.Text = "Dünger ×" .. plot.Boost .. " · " .. GardenData.FormatTime(plot.BoostEnd - t)
				end)
			end
			-- Knöpfe: Auswahl anwenden, ernten oder ausgraben
			local canUse = sel and sel.Type == "Tool" and ((sel.Kind == "Water" and stage < 3) or sel.Kind == "Boost")
			if canUse then
				actionButton(c, (sel.Kind == "Water" and "Gießen: " or "Düngen: ") .. sel.Name, C.blue, true, function() gardenDo("gardenUse", sel.Id, tostring(i)) end)
			elseif ripe > 0 then
				local b = actionButton(c, "Ernten · +" .. GardenData.FruitLabel(tree, GardenData.HarvestFruits(plot, now)), C.green, true, function() gardenDo("gardenHarvest", tostring(i)) end)
				b.TextSize = 14
			else
				local dig = actionButton(c, "Ausgraben", C.line, true, function() gardenDo("gardenDig", tostring(i)) end)
				dig.TextSize = 14
			end
		end
	end
	if g.Beds < GardenData.Garden.MaxBeds then
		local price = GardenData.BedPrice(g.Beds)
		local c = card(list, C.line)
		c.LayoutOrder = 1000
		text(c, 0, 52, "➕", 40, C.ink, EMOJI)
		text(c, 56, 22, "Neues Beet", 20, C.ink, FONT)
		text(c, 80, 40, "Beet " .. (g.Beds + 1) .. " von " .. GardenData.Garden.MaxBeds, 12, C.muted, TEXT)
		actionButton(c, "Kaufen · " .. GameUI.Format(price), C.green, money >= price, function() gardenDo("gardenBed") end)
	end
	for _, fn in ipairs(ui.gardenLive) do fn(now) end
end

local function buildGarden(playerGui)
	local w = buildWindow(playerGui, "garten", "sprout", "Garten", GARDEN_TABS, fillGarden)
	-- Neu bauen, wenn sich Garten oder Moneten ändern; jede Sekunde nur Countdowns, bei neuer Stufe oder Ernte neu
	w.deps = { "Garden", "@taler" }
end
function GameUI.OpenGarden(tab) GameUI.Open("garten", tab) end

-- Animation einer geöffneten Rolle vor dem Spieler (RollFx). ids: Sachen mit Komma.
-- In der Webseiten-Vorschau übernimmt das options.PlayRoll.
function GameUI.PlayRoll(rollId, itemId)
	-- wenn das Rollband anhält: kurz wackeln und Konfetti
	task.delay(3.2, function()
		Juice.shake(7, 0.35)
		Juice.confetti(34)
	end)
	if options.PlayRoll then
		return options.PlayRoll(rollId, itemId)
	end
	itemId = string.match(itemId or "", "[%w-]+")
	if not itemId then return end
	local character = player.Character
	local hrp = character and character:FindFirstChild("HumanoidRootPart")
	if not hrp then return end
	local RollFx = require(root:WaitForChild("RollFx"))
	-- etwas weiter weg, damit das ganze Rollband ins Bild passt
	local front = hrp.CFrame * CFrame.new(0, -3, -16)
	-- Vorderseite (−Z) der Animation zeigt zum Spieler
	local origin = CFrame.lookAt(front.Position, Vector3.new(hrp.Position.X, front.Position.Y, hrp.Position.Z))
	task.spawn(function()
		local fx = RollFx.Play(rollId, itemId, { CFrame = origin })
		task.wait(4)
		fx.Folder:Destroy()
	end)
end

local PLAYER_ACTIONS = { learn = true, resetSkills = true, daily = true, spin = true, group = true, code = true, setting = true, resetSettings = true }
local function defaultInvoke(action, a, b)
	if action == "admin" then
		local remote = root:FindFirstChild("AdminRemote")
		if remote then return remote:InvokeServer("do", a, b) end
		return false, "AdminRemote fehlt"
	end
	if action == "aura" then
		local remote = root:FindFirstChild("AuraRemote")
		if remote then return remote:InvokeServer(a, b) end
		return false, "AuraRemote fehlt"
	end
	if action == "openRoll" or action:sub(1, 6) == "garden" then
		local remote = root:FindFirstChild("GardenRemote")
		if not remote then return false, "GardenRemote fehlt" end
		-- gardenBuy → buyGarden usw. (Namen wie in GardenData.Act)
		local map = { gardenBuy = "buyGarden", gardenBed = "buyBed", gardenPlant = "plant", gardenUse = "use", gardenHarvest = "harvest", gardenDig = "dig", gardenFence = "fence", gardenSell = "sell", gardenSeed = "seed" }
		return remote:InvokeServer(map[action] or action, a, b)
	end
	if PLAYER_ACTIONS[action] then
		local remote = root:FindFirstChild("PlayerRemote")
		if remote then return remote:InvokeServer(action, a, b) end
		return false, "PlayerRemote fehlt"
	end
	local remote = root:FindFirstChild("ShopRemote")
	if not remote then return false, "ShopRemote fehlt" end
	return remote:InvokeServer(action, a, b)
end
-- Daten für Fenster: Wettervorhersage (aus der Uhrzeit, wie der Server), Ranglisten vom Server
local function defaultQuery(kind, arg)
	if kind == "forecast" then
		local Gacha = require(root:WaitForChild("Gacha"))
		return Gacha.Forecast(9, os.time())
	end
	if kind == "admin" then
		local remote = root:FindFirstChild("AdminRemote")
		if remote then return remote:InvokeServer("query", arg) end
		return nil
	end
	local remote = root:FindFirstChild("PlayerRemote")
	if remote then return remote:InvokeServer(kind, arg) end
	return nil
end
-- „Münze suchen“: der Server würfelt (ShopRemote "find"), hier wird nur das Ergebnis gezeigt.
-- Solange eine Anfrage läuft, geht keine zweite raus (kein Doppelklick-Spam).
local finding = false
local function requestFind()
	if finding then return end
	finding = true
	local ok, success, text, info = pcall(defaultInvoke, "find")
	finding = false
	if not ok then return end
	if success == true and type(info) == "table" then
		if info.Kind == "gem" then
			GameUI.FoundGem(info)
		else
			GameUI.Found(info)
			local coin = CoinData.Coins[info.CoinId]
			if info.Mystery and coin then GameUI.Toast("Mystery-Münze! Darin steckte: " .. coin.Name, Color3.fromHex("#b450ff")) end
			if (info.Feathers or 0) > 0 then GameUI.Toast("🪶 +" .. math.floor(info.Feathers + 0.5) .. " Federn gefunden!", Color3.fromHex("#9fd3ff")) end
		end
	elseif type(text) == "string" and text ~= "Zu schnell" then
		GameUI.Toast(text, Color3.fromHex("#ff8a96"))
	end
end

local function defaultAction(name, arg)
	if name == "find" then
		task.spawn(requestFind)
		return
	end
	local event = root:FindFirstChild("UIAction")
	if event then
		event:Fire(name, arg)
	end
end

function GameUI.Start(opts)
	opts = opts or {}
	options.Invoke = opts.Invoke or defaultInvoke
	options.OnAction = opts.OnAction or defaultAction
	-- Taste F: Münze suchen (nur im Spiel; die Vorschau hat eigene Tasten)
	if not opts.OnAction then
		local UserInputService = game:GetService("UserInputService")
		UserInputService.InputBegan:Connect(function(input, processed)
			if processed or UserInputService:GetFocusedTextBox() then return end
			if input.KeyCode == Enum.KeyCode.F then task.spawn(requestFind) end
		end)
	end
	options.DevTools = opts.DevTools == true
	options.Query = opts.Query or defaultQuery
	options.CodeHint = opts.CodeHint
	options.Sound = opts.Sound
	options.LevelBanner = opts.LevelBanner
	options.PlayRoll = opts.PlayRoll
	local playerGui = player:WaitForChild("PlayerGui")
	ui.hud = buildHud(playerGui)
	-- Ebenen für Effekte: über allen Fenstern; der Blitz deckt auch die Roblox-Leiste ab
	ui.flashGui = new("ScreenGui", { Name = "CoinmasterBlitz", ResetOnSpawn = false, IgnoreGuiInset = true, DisplayOrder = 19, Parent = playerGui })
	ui.fx = new("ScreenGui", { Name = "CoinmasterEffekte", ResetOnSpawn = false, DisplayOrder = 20, Parent = playerGui })
	buildShop(playerGui)
	buildInventory(playerGui)
	buildWorlds(playerGui)
	buildMore(playerGui)
	buildGarden(playerGui)
	buildAdmin(playerGui)
	local DEPS = {
		shop = { "@taler", "EggDiscount", "Egg_", "Boost_", "OwnedAuras", "Aura", "Diamantstaub", "GemBag", "BoostStock", "VIP" },
		inventar = { "Slots", "Egg_", "Gem_", "GemValue_", "GemBag", "Pets", "Garden", "@inventory" },
		welten = { "@taler", "Diamantstaub", "World", "Worlds", "Portals", "Rebirths", "Supernovas" },
		skills = { "Skills", "Level" },
		einstellungen = { "Set_" },
		wetter = { "Skills", "@weather" },
		belohnung = { "DailyDay", "DailyStreak", "WheelDay", "Group" },
		codes = { "Codes" },
		ranglisten = { "@taler", "Level", "Rebirths", "CoinsFound" },
	}
	for key, deps in pairs(DEPS) do
		if windows[key] then windows[key].deps = deps end
	end
	-- Anordnung nach Bildschirmgröße, auch beim Drehen oder Ändern der Fenstergröße
	applyLayout()
	if workspace.CurrentCamera then
		workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(applyLayout)
	end
	refreshHud()
	-- Änderungen am Spielstand: HUD und offenen Shop neu füllen
	local pending = false
	local function changed()
		if pending then return end
		pending = true
		task.defer(function()
			pending = false
			refreshHud()
			refreshWindows()
		end)
	end
	player.AttributeChanged:Connect(changed)
	ReplicatedStorage:GetAttributeChangedSignal("Weather"):Connect(changed)
	ReplicatedStorage:GetAttributeChangedSignal("Weather2"):Connect(changed)
	-- Münzen vom Server: erst alles, danach nur Änderungen
	local inventoryEvent = root:WaitForChild("InventoryEvent", 10)
	if inventoryEvent and inventoryEvent:IsA("RemoteEvent") then
		inventoryEvent.OnClientEvent:Connect(GameUI.ApplyInventory)
		inventoryEvent:FireServer("full")
	end
	local stats = player:FindFirstChild("leaderstats")
	if stats and stats:FindFirstChild("Moneten") then
		stats.Moneten.Changed:Connect(changed)
	end
	-- Countdowns jede Sekunde
	task.spawn(function()
		while true do
			task.wait(1)
			refreshHud()
			tickWindows()
		end
	end)
	return GameUI
end

return GameUI
`;

// Server: Eier und Boosts kaufen, Münzen und Edelsteine verkaufen, Welten, Portale, Wiedergeburt, Supernova (Moneten aus leaderstats.Moneten)
export const SHOP_SERVER = `-- Coinmaster Adventure · Shop, Inventar und Welten (Server)
-- Alles über die RemoteFunction ShopRemote; der Server prüft Preis, Moneten und Regeln (WorldData).
-- Ein gekauftes Ei zählt das Attribut Egg_<id> hoch, ein Boost setzt Boost_<id> auf sein Ende (os.time()).
-- Münzen liegen als Stapel im Spielstand (PlayerData), Welten und Portale als Ids mit Komma in Worlds und
-- Portals, die aktuelle Welt in World, Wiedergeburten in Rebirths, Supernovas in Supernovas.
-- Edelsteine (Juwelnebel): Gem_<id> (Anzahl) und GemValue_<id> (Gesamtwert). Wer sie im Spiel findet
-- (Fund-Skript), ruft am besten GemFound (BindableEvent unten) auf. Gespeichert wird über PlayerData.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local HttpService = game:GetService("HttpService")
local root = ReplicatedStorage:WaitForChild("CoinmasterAdventure")
local EggData = require(root:WaitForChild("EggData"))
local SpawnData = require(root:WaitForChild("SpawnData"))
local ShopData = require(root:WaitForChild("ShopData"))
local CoinData = require(root:WaitForChild("CoinData"))
local MutationData = require(root:WaitForChild("MutationData"))
local WorldData = require(root:WaitForChild("WorldData"))
local GemData = require(root:WaitForChild("GemData"))
local PetData = require(root:WaitForChild("PetData"))
local GardenData = require(root:WaitForChild("GardenData"))
local SkillData = require(root:WaitForChild("SkillData"))
local PlayerData = require(game:GetService("ServerScriptService"):WaitForChild("CoinmasterServer"):WaitForChild("PlayerData"))

local remote = root:FindFirstChild("ShopRemote")
if not remote then
	remote = Instance.new("RemoteFunction")
	remote.Name = "ShopRemote"
	remote.Parent = root
end
if not root:FindFirstChild("UIAction") then
	local e = Instance.new("BindableEvent")
	e.Name = "UIAction"
	e.Parent = root
end

local lastCall = {}
local teleport, sellCoins
-- Anzahl aus einer Client-Eingabe: ganze Zahl ab 1. NaN, unendlich, Text wie "nan" oder "inf" und alles andere
-- wird zu fallback (Clients können jeden Wert schicken, auch solche, die math.clamp und Vergleiche überlisten).
local function wholeCount(x, fallback)
	local n = tonumber(x)
	if type(n) ~= "number" or n ~= n or n == math.huge or n == -math.huge then return fallback end
	n = math.floor(n)
	if n < 1 then return fallback end
	return n
end
local function talerOf(player)
	local stats = player:FindFirstChild("leaderstats")
	local taler = stats and stats:FindFirstChild("Moneten")
	if taler and (taler:IsA("IntValue") or taler:IsA("NumberValue")) then
		return taler
	end
	return nil
end
local function pay(player, price)
	local taler = talerOf(player)
	if not taler then
		return false, "Keine Moneten gefunden (leaderstats.Moneten fehlt)"
	end
	if taler.Value < price then
		return false, "Zu wenig Moneten"
	end
	taler.Value = taler.Value - price
	return true
end

local function stateOf(player)
	local taler = talerOf(player)
	return {
		Owned = WorldData.ParseList(player:GetAttribute("Worlds")),
		Portals = WorldData.ParseList(player:GetAttribute("Portals") or "p1"),
		Moneten = taler and taler.Value or 0,
		Staub = player:GetAttribute("Diamantstaub") or 0,
		Rebirths = player:GetAttribute("Rebirths") or 0,
		Supernovas = player:GetAttribute("Supernovas") or 0,
	}
end

-- Edelsteine gutschreiben (vom Fund-Skript auf dem Server): value = Wert eines Steins in Diamantstaub
local function addGems(player, gemId, count, value)
	if not GemData.ById[gemId] then return end
	-- nur so viele, wie in die Edelstein-Tasche passen
	local have = 0
	for _, g in ipairs(GemData.Gems) do have = have + (player:GetAttribute("Gem_" .. g.Id) or 0) end
	count = math.min(count, GemData.Bag(player:GetAttribute("GemBag") or 1).Capacity - have)
	if count <= 0 then return end
	player:SetAttribute("Gem_" .. gemId, (player:GetAttribute("Gem_" .. gemId) or 0) + count)
	player:SetAttribute("GemValue_" .. gemId, (player:GetAttribute("GemValue_" .. gemId) or 0) + value * count)
end
local gemFound = root:FindFirstChild("GemFound")
if not gemFound then
	gemFound = Instance.new("BindableEvent")
	gemFound.Name = "GemFound"
	gemFound.Parent = root
end
gemFound.Event:Connect(addGems)

-- Edelsteine verkaufen: count Stück zum Durchschnittswert; gibt Anzahl und Diamantstaub zurück
local function takeGems(player, gemId, count)
	local have = player:GetAttribute("Gem_" .. gemId) or 0
	if not GemData.ById[gemId] or have <= 0 then return 0, 0 end
	if count ~= count then return 0, 0 end -- NaN
	local n = math.clamp(math.floor(count), 1, have)
	local total = player:GetAttribute("GemValue_" .. gemId) or 0
	local value = n == have and total or total / have * n
	player:SetAttribute("Gem_" .. gemId, have - n > 0 and have - n or nil)
	player:SetAttribute("GemValue_" .. gemId, have - n > 0 and total - value or nil)
	return n, value
end

-- Spieler in eine Welt setzen: Modell „Welt_<Name>“ aus der .rbxmx-Datei, dort der Spawn oder die Mitte
teleport = function(player, world)
	player:SetAttribute("World", world.Id)
	local model = workspace:FindFirstChild("Welt_" .. world.Name:gsub("%s+", ""), true)
	local character = player.Character
	local rootPart = character and character:FindFirstChild("HumanoidRootPart")
	if not model or not rootPart then return end
	local target = nil
	local spawn = model:FindFirstChild("Spawn") or model:FindFirstChild("Teleport")
	if spawn and #spawn:GetChildren() > 0 then
		target = spawn:GetChildren()[1].CFrame
	else
		target = model:GetBoundingBox()
	end
	character:PivotTo(target + Vector3.new(0, 5, 0))
end

-- Münzen verkaufen: id = Positionen in der Liste (1-basiert, mit Komma) oder sellNormal für alle normalen ohne Mutation
sellCoins = function(player, action, key, count)
	local picks = {}
	if action == "sellNormal" then
		for k, st in pairs(PlayerData.Coins(player)) do
			local coin = CoinData.Coins[st.i]
			if coin and CoinData.TierById[coin.Tier].Index == 1 and not st.m then picks[k] = st.n end
		end
	else
		picks[key] = wholeCount(count, 1)
	end
	local levels = SkillData.Parse(player:GetAttribute("Skills") or "kern:1")
	local coins = PlayerData.Coins(player)
	local total, n, spores = 0, 0, 0
	for k, c in pairs(picks) do
		local st = coins[k]
		local took, value = PlayerData.TakeCoins(player, k, c)
		n, total = n + took, total + value
		-- Pilzhain: Sporen für jede mutierte Münze (1 je Mutation, höchstens 5)
		if st and st.m and took > 0 then
			local _, count = string.gsub(tostring(st.m), "[^,]+", "")
			spores = spores + SkillData.SporesPerCoin(count, levels) * took
		end
	end
	if n == 0 then return false, "Keine Münze gewählt" end
	local taler = talerOf(player)
	if not taler then return false, "Keine Moneten gefunden (leaderstats.Moneten fehlt)" end
	total = total * (1 + SkillData.Effect(levels, "sell")) -- Händler: höherer Verkaufspreis
	-- VIP-Pass: doppelte Moneten aus jedem Verkauf
	if player:GetAttribute("VIP") == true then total = total * 2 end
	taler.Value = taler.Value + total
	player:SetAttribute("SoldTaler", (player:GetAttribute("SoldTaler") or 0) + math.floor(total + 0.5))
	if spores > 0 then SkillData.Give(player, "sporen", spores) end
	return true, n .. " Münze" .. (n > 1 and "n" or "") .. " für " .. math.floor(total + 0.5) .. " Moneten verkauft" .. (spores > 0 and (" · +" .. math.floor(spores) .. " Sporen") or "")
end

-- ── Münze suchen (Knopf „Münze suchen“, Taste F) ──
-- Der Client fragt nur. Der Server würfelt alles selbst, mit denselben Regeln wie findCoin und findGem in
-- spiel/js/state.js: Skills, eigene Boosts und Server-Boosts, Aura, Welt, Wiedergeburten und Supernovas.
-- Danach schreibt er den Fund gut (Münz-Stapel über PlayerData, Edelsteine als Gem_/GemValue_, EP als XP;
-- den Level-Aufstieg rechnet PlayerData). Zurück an den Client geht nur, was die Fund-Anzeige braucht.
local Gacha = require(root:WaitForChild("Gacha"))
local AuraData = require(root:WaitForChild("AuraData"))
local AdminData = require(root:WaitForChild("AdminData"))
local FIND_COOLDOWN = 0.5 -- Sekunden zwischen zwei Funden (gegen Auto-Klicker und Spam)
local lastFind = {}
local findRng = Random.new()

-- Stufe würfeln: Glück macht alle Stufen außer der ersten (Normal) wahrscheinlicher. Gibt Stufe und Position zurück.
local function rollTier(tiers, luck)
	local function weight(i, t) return i == 1 and t.Chance or t.Chance * (1 + luck) end
	local total = 0
	for i, t in ipairs(tiers) do total = total + weight(i, t) end
	local r = findRng:NextNumber() * total
	for i, t in ipairs(tiers) do
		r = r - weight(i, t)
		if r <= 0 then return t, i end
	end
	return tiers[1], 1
end

local function findContext(player)
	local levels = SkillData.Parse(player:GetAttribute("Skills") or "kern:1")
	local state = stateOf(player)
	local world = WorldData.ById[player:GetAttribute("World") or "spawn"]
	-- nur eine eigene Welt zählt (das Attribut setzt sonst nur der Teleport); sonst wie im Spawn
	if not world or not WorldData.Owns(state, world.Id) then world = WorldData.ById.spawn end
	local aura = player:GetAttribute("Aura")
	if aura and not AuraData.ParseOwned(player:GetAttribute("OwnedAuras"))[aura] then aura = nil end
	local function eff(key) return SkillData.Effect(levels, key) end
	local function auraBonus(kind) return AuraData.Bonus(aura, kind) end
	local prestige = (1 + (WorldData.RebirthMultiplier(state.Rebirths) - 1) * (1 + eff("rbmul"))) * WorldData.SupernovaMultiplier(state.Supernovas)
	local findBonus = (1 + eff("coin")) * (1 + eff("all")) * (1 + auraBonus("wert") / 100) * (world and world.Value or 1) * prestige
	local luck = auraBonus("glueck") / 100 + (AdminData.BoostActive(player, "glueck") and 1 or 0) + (world and world.Luck or 0)
	local xpMul = (AdminData.BoostActive(player, "xp") and 2 or 1) * (1 + auraBonus("ep") / 100)
	return { Levels = levels, World = world, Eff = eff, FindBonus = findBonus, Luck = luck, XpMul = xpMul }
end

local function findCoin(player, ctx)
	local slots = player:GetAttribute("Slots") or 30
	local space = slots - PlayerData.CoinCount(player)
	if space <= 0 then return false, "Inventar voll. Verkaufe Münzen oder lerne Taschen-Skills im Skilltree." end
	local eff = ctx.Eff
	local tier = rollTier(CoinData.Tiers, eff("rare") + ctx.Luck)
	-- innerhalb der Stufe nach Gewicht (Premium-Münzen sind unterschiedlich häufig)
	local pool, weights = {}, 0
	for _, c in ipairs(CoinData.Coins) do
		if c.Tier == tier.Id then
			table.insert(pool, c)
			weights = weights + (c.Weight or 1)
		end
	end
	if #pool == 0 then return false, "Keine Münze gefunden" end
	local w = findRng:NextNumber() * weights
	local coin = pool[#pool]
	for _, c in ipairs(pool) do
		w = w - (c.Weight or 1)
		if w <= 0 then coin = c break end
	end
	-- Mystery-Münze: verwandelt sich in eine zufällige andere Münze
	local mystery = false
	if coin.Special == "mystery" then
		mystery = true
		coin = Gacha.RollCoin(findRng, false)
		tier = CoinData.TierById[coin.Tier]
	end
	local glitch = coin.Special == "glitch" and Gacha.GlitchValue(findRng) or nil
	-- Mutation: jedes laufende Wetter kann seine geben; Skills in Prozentpunkten, Wetterglocke verdoppelt
	local mutBonus = (eff("mutch") + eff("weather")) * 100 * (AdminData.BoostActive(player, "wetter") and 2 or 1)
	local mutation = Gacha.RollMutations(Gacha.WeathersAt(os.time()), findRng, mutBonus)
	local count = findRng:NextNumber() < eff("crit") and 2 or 1
	count = math.min(count, space)
	local rank = (tier.Rank or tier.Index) - 1
	local xp = math.floor((5 + rank * rank * 4) * count * ctx.XpMul + 0.5)
	local bonus = ctx.FindBonus * (mutation and (1 + eff("mutmul")) * (1 + eff("mutval")) or 1)
	bonus = math.floor(bonus * 1000 + 0.5) / 1000
	local value = CoinData.EntryValue(coin.Id, MutationData.Multiplier(mutation), bonus, glitch)
	if not PlayerData.AddCoins(player, coin.Id, mutation, value, count) then return false, "Spielstand lädt noch" end
	player:SetAttribute("XP", (player:GetAttribute("XP") or 0) + xp)
	-- Federn (Himmelstempel): selten zusätzlich zur Münze
	local feathers = 0
	if findRng:NextNumber() < SkillData.FeatherChance then
		feathers = SkillData.FeathersPerFind(ctx.Levels)
		SkillData.Give(player, "federn", feathers)
	end
	local text = coin.Name .. " gefunden" .. (mystery and " (aus einer Mystery-Münze)" or "") .. (feathers > 0 and (" · 🪶 +" .. math.floor(feathers + 0.5) .. " Federn") or "")
	return true, text, { Kind = "coin", CoinId = coin.Id, Mutation = mutation, Count = count, Value = value, Xp = xp, Mystery = mystery, Feathers = feathers }
end

local function findGem(player, ctx)
	local have = 0
	for _, g in ipairs(GemData.Gems) do have = have + (player:GetAttribute("Gem_" .. g.Id) or 0) end
	local space = GemData.Bag(player:GetAttribute("GemBag") or 1).Capacity - have
	if space <= 0 then return false, "Edelstein-Tasche voll. Verkaufe Edelsteine oder kaufe im Shop eine größere Tasche." end
	local eff = ctx.Eff
	local tier, index = rollTier(GemData.Tiers, eff("gem") + eff("stone") + ctx.Luck)
	-- Gramm-Chance: der Stein ist eine Stufe größer
	local upgraded = false
	if findRng:NextNumber() < eff("gramm") and index < #GemData.Tiers then
		index = index + 1
		tier = GemData.Tiers[index]
		upgraded = true
	end
	-- Stein aus der Stufe; gibt es dort keinen, die nächstniedrigere
	local pool = {}
	while index >= 1 do
		for _, g in ipairs(GemData.Gems) do
			if g.Tier == GemData.Tiers[index].Id then table.insert(pool, g) end
		end
		if #pool > 0 then break end
		index = index - 1
	end
	if #pool == 0 then return false, "Kein Edelstein gefunden" end
	local gem = pool[findRng:NextInteger(1, #pool)]
	local count = (findRng:NextNumber() < eff("crit") and 2 or 1) + math.floor(eff("gemn") + 0.5)
	count = math.min(count, space)
	local xp = math.floor((5 + (index - 1) * (index - 1) * 4) * count * ctx.XpMul + 0.5)
	local value = math.floor(GemData.BaseValue(gem) * ctx.FindBonus * 100 + 0.5) / 100
	addGems(player, gem.Id, count, value)
	player:SetAttribute("XP", (player:GetAttribute("XP") or 0) + xp)
	return true, gem.Name .. " gefunden", { Kind = "gem", GemId = gem.Id, Count = count, Value = value, Xp = xp, Upgraded = upgraded }
end

local function find(player)
	local now = os.clock()
	if lastFind[player] and now - lastFind[player] < FIND_COOLDOWN then return false, "Zu schnell" end
	lastFind[player] = now
	local ctx = findContext(player)
	if ctx.World.Planet == "hub" then
		return false, "Im Spawn gibt es keine Münzen. Öffne „Welten“ und reise durch ein Portal."
	end
	if WorldData.FindsGems(ctx.World.Id) then return findGem(player, ctx) end
	return findCoin(player, ctx)
end

remote.OnServerInvoke = function(player, action, id, extra)
	if not PlayerData.IsReady(player) then return false, "Spielstand lädt noch" end
	local now = os.clock()
	if lastCall[player] and now - lastCall[player] < 0.25 then
		return false, "Zu schnell"
	end
	lastCall[player] = now
	if type(action) ~= "string" or (id ~= nil and (type(id) ~= "string" or #id > 2000)) then
		return false, "Ungültig"
	end
	id = id or ""
	if action == "find" then
		return find(player)
	elseif action == "buyEgg" then
		local egg = EggData.ById[id]
		if not egg or not egg.Price or egg.Price.Currency ~= "Coins" then
			return false, "Dieses Ei gibt es nicht für Moneten"
		end
		-- Eier-Laden: nur die aktuelle Auswahl (wechselt jede Stunde)
		if not SpawnData.EggOffered(EggData, id) then return false, "Dieses Ei gibt es gerade nicht" end
		local discount = math.clamp(player:GetAttribute("EggDiscount") or 0, 0, 90)
		-- Shop-Rabatt (Skill): Chance auf 20 % Rabatt
		local levels = SkillData.Parse(player:GetAttribute("Skills") or "kern:1")
		local deal = math.random() < SkillData.Effect(levels, "rabatt")
		-- 1×, 3× oder 10× (extra = Anzahl)
		local count = tonumber(extra) or 1
		if count ~= 3 and count ~= 10 then count = 1 end
		local ok, err = pay(player, math.floor(egg.Price.Amount * (1 - discount / 100) * (deal and 0.8 or 1) + 0.5) * count)
		if not ok then return false, err end
		player:SetAttribute("Egg_" .. id, (player:GetAttribute("Egg_" .. id) or 0) + count)
		return true, (count > 1 and (count .. "× ") or "") .. egg.Name .. " gekauft" .. (deal and " · 20 % Rabatt!" or "")
	elseif action == "buyBoost" then
		local boost = ShopData.BoostById[id]
		if not boost then
			return false, "Diesen Boost gibt es nicht"
		end
		-- Boost-Labor: 3 Boosts im Angebot, je 3 Stück pro Spieler, alle 10 Minuten neu
		local offer, window = SpawnData.Boosts(ShopData)
		local offered = false
		for _, b in ipairs(offer) do if b.Id == id then offered = true end end
		if not offered then return false, "Diesen Boost gibt es gerade nicht" end
		local stock = player:GetAttribute("BoostStock") or ""
		local bought = SpawnData.BoostBought(stock, window, id)
		if bought >= SpawnData.BOOST_STOCK then return false, "Ausverkauft – bald gibt es neuen Vorrat" end
		local ok, err = pay(player, boost.Price)
		if not ok then return false, err end
		player:SetAttribute("BoostStock", SpawnData.BoostStockText(stock, window, id, bought + 1))
		local from = math.max(os.time(), player:GetAttribute("Boost_" .. id) or 0)
		player:SetAttribute("Boost_" .. id, from + boost.Minutes * 60)
		return true, boost.Name .. " aktiv"
	elseif action == "robux" then
		return false, "Für dieses Angebot ist noch kein Developer Product eingetragen (productId in spiel/js/state.js)"
	elseif action == "sell" or action == "sellNormal" then
		return sellCoins(player, action, id, extra)
	elseif action == "buyWorld" then
		local why = WorldData.CanBuy(stateOf(player), id)
		if why then return false, why end
		local world = WorldData.ById[id]
		if world.Currency == "staub" then
			-- Juwelnebel: mit Diamantstaub bezahlen (CanBuy hat den Kontostand schon geprüft)
			player:SetAttribute("Diamantstaub", (player:GetAttribute("Diamantstaub") or 0) - world.Price)
		else
			local ok, err = pay(player, world.Price)
			if not ok then return false, err end
		end
		player:SetAttribute("Worlds", (player:GetAttribute("Worlds") or "") .. "," .. id)
		teleport(player, world)
		return true, world.Name .. " freigeschaltet!"
	elseif action == "teleport" then
		local world = WorldData.ById[id]
		if not world or not WorldData.Owns(stateOf(player), id) then
			return false, "Diese Welt hast du noch nicht"
		end
		teleport(player, world)
		return true, "Teleportiert nach " .. world.Name
	elseif action == "portal" then
		local why = WorldData.CanOpenPortal(stateOf(player), id)
		if why then return false, why end
		local planet = WorldData.PlanetById[id]
		player:SetAttribute("Portals", (player:GetAttribute("Portals") or "p1") .. "," .. id)
		return true, planet.Portal.Name .. " bereit: " .. planet.Name .. " ist offen!"
	elseif action == "sellGem" or action == "sellGems" then
		local n, total = 0, 0
		for _, gem in ipairs(GemData.Gems) do
			if action == "sellGems" or gem.Id == id then
				local took, value = takeGems(player, gem.Id, action == "sellGems" and math.huge or wholeCount(extra, 1))
				n, total = n + took, total + value
			end
		end
		if n == 0 then return false, "Kein Edelstein gewählt" end
		-- Edelsteine bringen Diamantstaub, nicht Moneten
		player:SetAttribute("Diamantstaub", (player:GetAttribute("Diamantstaub") or 0) + math.floor(total + 0.5))
		return true, n .. " Edelstein" .. (n > 1 and "e" or "") .. " für " .. math.floor(total + 0.5) .. " Diamantstaub verkauft"
	elseif action == "hatch" then
		-- Ei aus dem Inventar schlüpfen lassen: Haustier in die Liste Pets (JSON)
		local n = player:GetAttribute("Egg_" .. id) or 0
		if n <= 0 then return false, "Dieses Ei hast du nicht" end
		local rng = Random.new()
		local pet = PetData.Roll(id, rng)
		if not pet then return false, "Aus diesem Ei schlüpft noch nichts" end
		local levels = SkillData.Parse(player:GetAttribute("Skills") or "kern:1")
		-- Doppel-Egg (Skill): zwei Eier auf einmal, wenn man zwei hat
		local hatched = { pet }
		if SkillData.Effect(levels, "eggs") >= 1 and n >= 2 then table.insert(hatched, PetData.Roll(id, rng)) end
		local ok, pets = pcall(function() return HttpService:JSONDecode(player:GetAttribute("Pets") or "[]") end)
		pets = ok and type(pets) == "table" and pets or {}
		local u = 0
		for _, p in ipairs(pets) do u = math.max(u, p.U or 0) end
		local essence, scales = 0, 0
		for i, pt in ipairs(hatched) do
			table.insert(pets, { U = u + i, Id = pt.Id, L = 1, X = 0 })
			-- Essenz (Pets-Zweig) und Schuppen (Drachenhort) je Seltenheit
			local ri = SkillData.RarityIndex[pt.Rarity] or 0
			essence = essence + SkillData.HatchEssence(ri, levels)
			scales = scales + SkillData.HatchScales(ri)
		end
		player:SetAttribute("Egg_" .. id, n - #hatched)
		player:SetAttribute("Pets", HttpService:JSONEncode(pets))
		player:SetAttribute("EggsOpened", (player:GetAttribute("EggsOpened") or 0) + #hatched)
		SkillData.Give(player, "essenz", essence)
		SkillData.Give(player, "schuppen", scales)
		local extra = hatched[2] and (" und " .. hatched[2].Name .. " (" .. hatched[2].Rarity .. ")") or ""
		return true, pet.Name .. " geschlüpft! (" .. pet.Rarity .. ")" .. extra .. " · +" .. essence .. " Essenz +" .. scales .. " Schuppen", pet.Id
	elseif action == "feedPet" then
		-- Haustier mit Früchten aus dem Garten füttern: extra = "<Baum-Id>|<Anzahl>"
		local treeId, count = string.match(tostring(extra or ""), "^([%w_%-]+)|(%d+)$")
		local tree = treeId and GardenData.ById[treeId]
		if not tree then return false, "Ungültig" end
		local ok1, pets = pcall(function() return HttpService:JSONDecode(player:GetAttribute("Pets") or "[]") end)
		local ok2, garden = pcall(function() return HttpService:JSONDecode(player:GetAttribute("Garden") or "null") end)
		if not ok1 or not ok2 or type(pets) ~= "table" or type(garden) ~= "table" then return false, "Ungültig" end
		local pet
		for _, p in ipairs(pets) do
			if tostring(p.U) == id then pet = p end
		end
		if not pet then return false, "Dieses Haustier gibt es nicht" end
		if pet.L >= PetData.MaxLevel then return false, "Schon auf dem höchsten Level" end
		garden.Fruits = garden.Fruits or {}
		local have = garden.Fruits[treeId] or 0
		if have <= 0 then return false, "Keine solche Frucht im Inventar" end
		local n = math.clamp(wholeCount(count, 1), 1, have)
		garden.Fruits[treeId] = have - n > 0 and have - n or nil
		local xp = (PetData.FruitXp[tree.Rarity] or 1) * n
		local ups = PetData.AddXp(pet, xp)
		player:SetAttribute("Garden", HttpService:JSONEncode(garden))
		player:SetAttribute("Pets", HttpService:JSONEncode(pets))
		local name = PetData.ById[pet.Id] and PetData.ById[pet.Id].Name or "Haustier"
		if ups > 0 then return true, name .. " ist jetzt Level " .. pet.L .. "! (+" .. xp .. " EP)" end
		return true, name .. " frisst " .. (n == 1 and tree.FruitName or (n .. " " .. tree.FruitPlural)) .. ": +" .. xp .. " EP"
	elseif action == "buyGemBag" then
		local nr = (player:GetAttribute("GemBag") or 1) + 1
		local bag = GemData.Bags[nr]
		if not bag or tonumber(id) ~= nr then return false, "Diese Tasche gibt es nicht (der Reihe nach kaufen)" end
		local dust = player:GetAttribute("Diamantstaub") or 0
		if dust < bag.Price then return false, "Zu wenig Diamantstaub" end
		player:SetAttribute("Diamantstaub", dust - bag.Price)
		player:SetAttribute("GemBag", nr)
		return true, bag.Name .. " gekauft: Platz für " .. bag.Capacity .. " Edelsteine"
	elseif action == "supernova" then
		local state = stateOf(player)
		local why = WorldData.CanSupernova(state)
		if why then return false, why end
		local galaxy = WorldData.NextGalaxy(state)
		local taler = talerOf(player)
		if taler then taler.Value = 0 end
		-- Skilltrees: Sternenstaub; nur der Supernova-Baum bleibt, Zwischen-Währungen gehen auf 0
		local levels = SkillData.Parse(player:GetAttribute("Skills") or "kern:1")
		local rebirths = player:GetAttribute("Rebirths") or 0
		local dust = SkillData.SupernovaDust(rebirths, levels)
		local keep = math.min(rebirths, math.floor(SkillData.Effect(levels, "keeprb") + 0.5))
		SkillData.Give(player, "sternenstaub", dust)
		for _, cur in ipairs({ "essenz", "tokens", "sporen", "schuppen", "federn" }) do
			player:SetAttribute(SkillData.Currencies[cur].Attr, 0)
		end
		player:SetAttribute("Skills", SkillData.Format(SkillData.AfterSupernova(levels)))
		player:SetAttribute("Rebirths", keep)
		player:SetAttribute("Supernovas", state.Supernovas + 1)
		return true, "SUPERNOVA! " .. (galaxy and (galaxy.Name .. " ist offen. ") or "") .. "Alles ist jetzt ×" .. WorldData.SupernovaMultiplier(state.Supernovas + 1) .. " wert · +" .. dust .. " Sternenstaub"
	elseif action == "rebirth" then
		local n = player:GetAttribute("Rebirths") or 0
		local taler = talerOf(player)
		local levels = SkillData.Parse(player:GetAttribute("Skills") or "kern:1")
		local cost = math.floor(WorldData.RebirthCost(n) * (1 - math.min(0.6, SkillData.Effect(levels, "rbreq"))) + 0.5)
		if not taler or taler.Value < cost then
			return false, "Zu wenig Moneten"
		end
		-- Skilltrees: Tokens für den Rebirth-Zweig, Start-Moneten; der Zauberwald setzt sich zurück
		local tokens = SkillData.RebirthTokens(n, levels)
		taler.Value = math.floor(SkillData.Effect(levels, "start") + taler.Value * math.min(0.5, SkillData.Effect(levels, "keepcoin")) + 0.5)
		SkillData.Give(player, "tokens", tokens)
		player:SetAttribute("Skills", SkillData.Format(SkillData.AfterRebirth(levels)))
		player:SetAttribute("Rebirths", n + 1)
		return true, "Wiedergeburt " .. (n + 1) .. "! Münzwert jetzt ×" .. WorldData.RebirthMultiplier(n + 1) .. " · +" .. tokens .. " Tokens"
	end
	return false, "Ungültig"
end

Players.PlayerRemoving:Connect(function(player)
	lastCall[player] = nil
	lastFind[player] = nil
end)
`;

// Client: startet die Oberfläche
export const UI_CLIENT = `-- Coinmaster Adventure · Oberfläche (Client)
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local root = ReplicatedStorage:WaitForChild("CoinmasterAdventure")
local GameUI = require(root:WaitForChild("GameUI"))
GameUI.Start()
`;
