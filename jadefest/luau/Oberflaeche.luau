-- Oberfläche: baut aus der gemeinsamen Beschreibung echte Roblox-Instanzen (Frame, TextLabel, UIStroke …).
-- Dazu Knöpfe, Ziehen, Bilder von Modellen und die Schilder über der Welt.
local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local GuiService = game:GetService("GuiService")
local T = require(script.Parent.Takt)
local Modell = require(script.Parent.Modell)
local Bewegung = require(script.Parent.Bewegung)

local O = {}
local spieler = Players.LocalPlayer
local WEISS = Color3.new(1, 1, 1)

-- ── Werte ──
function O.ud(xs, xo, ys, yo) return UDim2.new(xs, xo, ys, yo) end
function O.o(x, y) return UDim2.fromOffset(x, y) end
function O.v2(x, y) return Vector2.new(x, y) end
function O.udim(s, o) return UDim.new(s, o) end
function O.farbe(hex) return Color3.fromHex(hex) end
function O.verlauf(l)
	local k = {}
	for i, q in ipairs(l) do
		k[i] = ColorSequenceKeypoint.new(q[1], Color3.fromHex(q[2]))
	end
	return ColorSequence.new(k)
end
function O.zfolge(l)
	local k = {}
	for i, q in ipairs(l) do
		k[i] = NumberSequenceKeypoint.new(q[1], q[2])
	end
	return NumberSequence.new(k)
end

-- ── Schriften ── fehlende Zeichen (Kanji) ergänzt Roblox selbst
local NUNITO, FONDAMENTO = "rbxasset://fonts/families/Nunito.json", "rbxasset://fonts/families/Fondamento.json"
local SCHRIFT = {
	titel = Font.new(FONDAMENTO),
	text = Font.new(NUNITO, Enum.FontWeight.Bold),
	dick = Font.new(NUNITO, Enum.FontWeight.Heavy),
	kanji = Font.new("rbxasset://fonts/families/SourceSansPro.json", Enum.FontWeight.Bold),
}

-- ── Bauen ──
local GUI = { BackgroundColor3 = WEISS, BorderSizePixel = 0, Size = UDim2.fromOffset(100, 100) }
local TEXT = { Text = "", TextColor3 = WEISS, TextSize = 20, FontFace = SCHRIFT.text }
local STD = {
	TextButton = { AutoButtonColor = false },
	ScrollingFrame = { ScrollBarThickness = 6, ScrollBarImageColor3 = Color3.fromHex("#e8b64a"), CanvasSize = UDim2.new(), ScrollingDirection = Enum.ScrollingDirection.Y, ElasticBehavior = Enum.ElasticBehavior.WhenScrollable },
	UICorner = { CornerRadius = UDim.new(0, 8) },
	UIStroke = { Color = Color3.new(0, 0, 0), Thickness = 1 },
	UIListLayout = { SortOrder = Enum.SortOrder.LayoutOrder },
	UIGridLayout = { CellSize = UDim2.fromOffset(100, 100), CellPadding = UDim2.fromOffset(5, 5), SortOrder = Enum.SortOrder.LayoutOrder },
}
-- Eigenschaften, die als Text kommen
local AUFZAEHLUNG = {
	TextXAlignment = Enum.TextXAlignment,
	TextYAlignment = Enum.TextYAlignment,
	FillDirection = Enum.FillDirection,
	HorizontalAlignment = Enum.HorizontalAlignment,
	VerticalAlignment = Enum.VerticalAlignment,
	SortOrder = Enum.SortOrder,
	AutomaticSize = Enum.AutomaticSize,
	AutomaticCanvasSize = Enum.AutomaticSize,
	ScrollingDirection = Enum.ScrollingDirection,
	ApplyStrokeMode = Enum.ApplyStrokeMode,
}
local function setze(k, liste)
	for name, wert in pairs(liste) do
		k[name] = wert
	end
end
-- Roblox zeichnet Text höchstens 100 Punkte hoch. Größere Schrift entsteht über UIScale.
local function riesig(k)
	local s = k.TextSize / 100
	if s <= 1.001 then return end
	local g = k.Size
	k.TextSize = 100
	k.Size = UDim2.new(g.X.Scale / s, g.X.Offset / s, g.Y.Scale / s, g.Y.Offset / s)
	local u = Instance.new("UIScale")
	u.Name = "Riesenschrift"
	u.Scale = s
	u.Parent = k
end
function O.E(klasse, eig, kinder)
	local k = Instance.new(klasse)
	local gui = k:IsA("GuiObject")
	local text = klasse == "TextLabel" or klasse == "TextButton"
	if gui then setze(k, GUI) end
	if text then setze(k, TEXT) end
	if STD[klasse] then setze(k, STD[klasse]) end
	local eltern, gross = nil, false
	for name, wert in pairs(eig or {}) do
		if name == "Parent" then
			eltern = wert
		elseif string.sub(name, 1, 1) == "_" then
			-- Angabe nur für die Bausteine
		elseif name == "Font" then
			k.FontFace = SCHRIFT[wert]
		elseif name == "Transparency" and type(wert) == "number" and klasse == "UIGradient" then
			k.Transparency = NumberSequence.new(wert)
		elseif name == "Color" and typeof(wert) == "Color3" and klasse == "UIGradient" then
			k.Color = ColorSequence.new(wert)
		elseif name == "TextSize" and wert > 100 then
			k.TextSize = wert
			gross = true
		else
			local a = AUFZAEHLUNG[name]
			k[name] = if a and type(wert) == "string" then a[wert] else wert
		end
	end
	local function haenge(l)
		for _, c in ipairs(l) do
			if type(c) == "table" then
				haenge(c)
			elseif c then
				if klasse == "TextButton" and c:IsA("UIStroke") then c.ApplyStrokeMode = Enum.ApplyStrokeMode.Border end
				c.Parent = k
			end
		end
	end
	if kinder then haenge(kinder) end
	if gross then riesig(k) end
	if eltern then k.Parent = eltern end
	return k
end

-- ── Wurzel ── ein ScreenGui für alles; große Bildschirme bekommen eine größere Oberfläche
local schirmGui, wurzel, mass, hoerer
function O.start()
	schirmGui = Instance.new("ScreenGui")
	schirmGui.Name = "Jadefest"
	schirmGui.IgnoreGuiInset = true
	schirmGui.ResetOnSpawn = false
	schirmGui.DisplayOrder = 60
	schirmGui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
	wurzel = Instance.new("Frame")
	wurzel.Name = "Wurzel"
	wurzel.BackgroundTransparency = 1
	wurzel.BorderSizePixel = 0
	wurzel.Size = UDim2.fromScale(1, 1)
	mass = Instance.new("UIScale")
	mass.Parent = wurzel
	wurzel.Parent = schirmGui
	schirmGui.Parent = spieler:WaitForChild("PlayerGui")
	hoerer = {}
	local function neu()
		local h = schirmGui.AbsoluteSize.Y
		local k = math.clamp(h / 1080, 1, 2.5)
		mass.Scale = k
		wurzel.Size = UDim2.fromScale(1 / k, 1 / k)
		for _, q in ipairs(table.clone(hoerer)) do
			q.fn()
		end
	end
	neu()
	T.rest(schirmGui:GetPropertyChangedSignal("AbsoluteSize"):Connect(neu))
	T.rest(schirmGui)
end
function O.gibtSchirm() return schirmGui end
local finger = UserInputService.TouchEnabled and not UserInputService.MouseEnabled
function O.schirm()
	local g, k = schirmGui.AbsoluteSize, mass.Scale
	local b, h = math.max(280, g.X / k), math.max(200, g.Y / k)
	local oben = GuiService:GetGuiInset().Y / k
	return { b = b, h = h, touch = finger, oben = oben, art = if b < 700 and h > b then "hoch" elseif h < 520 then "quer" else "gross" }
end
function O.beiGroesse(fn)
	local q = { fn = fn }
	table.insert(hoerer, q)
	fn()
	return q
end
function O.ohneGroesse(q)
	local i = q and table.find(hoerer, q)
	if i then table.remove(hoerer, i) end
end

function O.gui(name, ebene)
	return O.E("Frame", { Name = name, Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = ebene or 1, Parent = wurzel })
end
function O.weg(k)
	if k then k:Destroy() end
end
function O.leere(k)
	for _, c in ipairs(k:GetChildren()) do
		if c:IsA("GuiObject") then c:Destroy() end
	end
end
-- Alles außer der Schicht mit diesem Namen entfernen (die Türen bleiben beim Verlassen zu)
function O.nur(name)
	for _, c in ipairs(wurzel:GetChildren()) do
		if c:IsA("GuiObject") and c.Name ~= name then c:Destroy() end
	end
end
function O.lebt(k) return k ~= nil and k.Parent ~= nil end
function O.kind(k, name) return k:FindFirstChild(name) end
function O.eltern(k, p) k.Parent = p end

-- ── Eingabe auf Flächen ──
local function istKlick(e)
	local a = e.UserInputType
	return a == Enum.UserInputType.MouseButton1 or a == Enum.UserInputType.Touch
end
function O.klick(k, fn) k.Activated:Connect(function() fn() end) end
function O.ueber(k, rein, raus)
	k.MouseEnter:Connect(function()
		if UserInputService:GetLastInputType() ~= Enum.UserInputType.Touch then rein() end
	end)
	k.MouseLeave:Connect(function() raus() end)
	if k:IsA("GuiButton") then
		k.SelectionGained:Connect(function() rein() end)
		k.SelectionLost:Connect(function() raus() end)
	end
end
-- Wartet, bis genau dieser Finger oder Mausknopf losgelassen wird
local function losgelassen(e, fn)
	local c
	c = e.Changed:Connect(function()
		if e.UserInputState == Enum.UserInputState.End or e.UserInputState == Enum.UserInputState.Cancel then
			c:Disconnect()
			fn()
		end
	end)
end
function O.gedrueckt(k, runter, hoch)
	k.InputBegan:Connect(function(e)
		if istKlick(e) then
			runter()
			losgelassen(e, hoch)
		elseif e.KeyCode == Enum.KeyCode.ButtonA then
			runter()
			task.delay(0.12, hoch)
		end
	end)
end
-- Ziehen auf einer Fläche: fn(art, x, y) mit „an“, „zieh“, „aus“ oder „schweb“ (Maus ohne Knopf), x und y von 0 bis 1
function O.ziehen(k, fn)
	k.Active = true
	local an = nil
	local function wo(e)
		local p, a, g = e.Position, k.AbsolutePosition, k.AbsoluteSize
		return (p.X - a.X) / math.max(1, g.X), (p.Y - a.Y) / math.max(1, g.Y)
	end
	k.InputBegan:Connect(function(e)
		if an or not istKlick(e) then return end
		an = e
		fn("an", wo(e))
		losgelassen(e, function()
			if an ~= e then return end
			an = nil
			if k.Parent then fn("aus", wo(e)) end
		end)
	end)
	local c
	c = UserInputService.InputChanged:Connect(function(e)
		if not k.Parent then
			c:Disconnect()
			return
		end
		local maus = e.UserInputType == Enum.UserInputType.MouseMovement
		if an and ((maus and an.UserInputType == Enum.UserInputType.MouseButton1) or e == an) then
			fn("zieh", wo(e))
		elseif maus and not an then
			fn("schweb", wo(e))
		end
	end)
	T.rest(c)
	k.Destroying:Connect(function() c:Disconnect() end)
end
function O.fange(k) k.Active = true end

-- ── Umrechnen Welt ↔ Bildschirm ── ScreenGui und Kamera messen verschieden, die Leiste oben kommt dazu
local function ecke()
	local a, i = schirmGui.AbsolutePosition, GuiService:GetGuiInset()
	return a.X + i.X, a.Y + i.Y
end
function O.aufSchirm(welt)
	local v = workspace.CurrentCamera:WorldToViewportPoint(welt)
	local x, y = ecke()
	local k = mass.Scale
	return { (v.X - x) / k, (v.Y - y) / k, v.Z }
end
function O.strahlDurch(fx, fy)
	local x, y = ecke()
	local g = schirmGui.AbsoluteSize
	return workspace.CurrentCamera:ViewportPointToRay(x + fx * g.X, y + fy * g.Y)
end

-- ── Bilder von Modellen ── werte: ry, rx, weit, y, hoch, fov, dunkel; dreh = Grad je Sekunde, pendel = Ausschlag
local bilder, wartend = {}, {}
local function baueBild(q)
	local w = q.w
	local welt = Instance.new("WorldModel")
	welt.Parent = q.v
	q.ding = Modell.neu(q.name, { 0, 0, 0 }, { 0, 0, 0 }, 1, welt)
	q.ding.phase = 0
	q.ding.neu = true
	Modell.schritt(q.ding, 2.4, true)
	local kamera = Instance.new("Camera")
	kamera.FieldOfView = w.fov or 26
	kamera.Parent = q.v
	q.v.CurrentCamera = kamera
	q.kamera = kamera
	local y = w.y or 0
	q.basis = CFrame.lookAt(Vector3.new(0, y + (w.hoch or 0), w.weit or 14), Vector3.new(0, y, 0))
	q.licht = Vector3.new(-0.38, -0.5, -0.78)
end
local function stelleBild(q, ry)
	-- Statt des Modells dreht sich die Kamera, das kostet fast nichts
	local d = (CFrame.Angles(math.rad(q.w.rx or 0), 0, 0) * CFrame.Angles(0, math.rad(ry), 0)):Inverse()
	q.kamera.CFrame = d * q.basis
	q.v.LightDirection = d:VectorToWorldSpace(q.licht)
end
function O.modellbild(k, name, w)
	w = w or {}
	local v = Instance.new("ViewportFrame")
	v.Name = "Bild"
	v.BackgroundTransparency = 1
	v.BorderSizePixel = 0
	v.Size = UDim2.fromScale(1, 1)
	v.ZIndex = 0
	v.Ambient = Color3.fromRGB(150, 146, 168)
	v.LightColor = Color3.fromRGB(255, 242, 222)
	if w.dunkel then
		v.ImageColor3 = Color3.new(0, 0, 0)
		v.ImageTransparency = 0.2
	end
	v.Parent = k
	local q = { v = v, name = name, w = w, t = 0 }
	table.insert(wartend, q)
	return q
end
-- Höchstens zwei neue Bilder je Schritt, damit volle Sammlungen nicht ruckeln
local function bilderSchritt(dt)
	for _ = 1, 2 do
		local q = table.remove(wartend, 1)
		if not q then break end
		if q.v.Parent then
			baueBild(q)
			stelleBild(q, q.w.ry or 0)
			if q.w.dreh then table.insert(bilder, q) end
		end
	end
	for i = #bilder, 1, -1 do
		local q = bilder[i]
		if not q.v:IsDescendantOf(wurzel) then
			table.remove(bilder, i)
		else
			q.t += dt
			local a = if q.w.pendel then math.sin(math.rad(q.t * q.w.dreh)) * q.w.pendel else q.t * q.w.dreh
			stelleBild(q, (q.w.ry or 0) + a)
			if q.ding.plan.lebt then Modell.schritt(q.ding, q.t, true) end
		end
	end
end

-- ── Schilder über der Welt ── Rahmen mit fester Größe, Unterkante mittig über p
local tafel, schilder = nil, {}
local function macheTafel()
	if not tafel then tafel = O.gui("Schilder", 0) end
end
function O.schwebe(p, b, h, weite)
	macheTafel()
	local k = O.E("Frame", { Name = "Schild", Size = UDim2.fromOffset(b, h), AnchorPoint = Vector2.new(0.5, 1), BackgroundTransparency = 1, Visible = false, Parent = tafel })
	local s = Instance.new("UIScale")
	s.Parent = k
	table.insert(schilder, { k = k, s = s, p = p, weite = weite or 60, t = math.random() * 0.2, frei = false })
	return k
end
function O.namenAn(an)
	macheTafel()
	tafel.Visible = an
end
local function schilderSchritt(dt, ursprung, sicht)
	if not tafel or not tafel.Visible then return end
	local c = workspace.CurrentCamera.CFrame.Position
	for i = #schilder, 1, -1 do
		local q = schilder[i]
		if not q.k.Parent then
			table.remove(schilder, i)
		else
			local welt = ursprung * Vector3.new(q.p[1], q.p[2], q.p[3])
			local d = (welt - c).Magnitude
			local an = d <= q.weite
			if an then
				q.t -= dt
				if q.t <= 0 then
					q.t = 0.2
					q.frei = sicht(c, welt)
				end
				an = q.frei
			end
			if an then
				local s = O.aufSchirm(welt)
				an = s[3] > 1
				if an then
					q.k.Position = UDim2.fromOffset(s[1], s[2])
					local g = math.floor(math.clamp(26 / d, 0.55, 1.1) * 25 + 0.5) / 25
					if q.s.Scale ~= g then q.s.Scale = g end
				end
			end
			if q.k.Visible ~= an then q.k.Visible = an end
		end
	end
end
function O.schritt(dt, ursprung, sicht)
	bilderSchritt(dt)
	schilderSchritt(dt, ursprung, sicht)
end
O.cf = Bewegung.cf

return O
