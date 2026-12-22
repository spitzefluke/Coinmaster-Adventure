"""Schreibt Blender/Roblox/PetImport.lua: Befehlsleisten-Skript für Roblox Studio, das die importierten FBX-Pets
in ReplicatedStorage > Pets > <Ei>Egg > <Name> einrichtet. Aufruf: python make_roblox_import.py <Blender-ordner>"""
import json, os, sys

OUT = os.path.abspath(sys.argv[1])
rows = json.load(open(os.path.join(OUT, 'Export', '_rows.json'), encoding='utf-8'))


def s(x):
    return '"' + x.replace('\\', '\\\\').replace('"', '\\"') + '"'


def v(t):
    return 'Vector3.new(%s, %s, %s)' % tuple(t)


data = []
for r in rows:
    j = ', '.join('%s = %s' % (k, v(p)) for k, p in sorted(r['joints'].items()))
    data.append('\t{ Id = %s, Name = %s, File = %s, Folder = %s, Rarity = %s, Size = %s, Outline = %s, Float = %s, Joints = { %s } },' % (
        s(r['id']), s(r['name']), s(os.path.splitext(os.path.basename(r['fbx']))[0]), s(r['folder']), s(r['rarity']), v(r['size']),
        str(r['outline']).lower(), str(r['float']).lower(), j))

LUA = r'''-- Coinmaster Adventure · Pet-Import (Blender → Roblox Studio)
-- Automatisch erzeugt von Blender/Scripts/make_roblox_import.py für %(n)d Pets.
--
-- So geht's:
--   1. Studio: Datei > 3D importieren (File > Import 3D). Die FBX-Dateien aus Blender/Export/<Ei>/ auswählen
--      (mehrere oder alle auf einmal) und importieren. Die Modelle landen im Workspace, Name = Dateiname.
--      Statt im Workspace dürfen sie auch in einem Ordner „PetImport“ in ReplicatedStorage oder ServerStorage liegen.
--   2. Dieses ganze Skript in die Befehlsleiste kopieren (Ansicht > Befehlsleiste / View > Command Bar), Enter.
--   3. Fertig: ReplicatedStorage > Pets > <Ei>Egg > <Name>. PetBuilder findet die Modelle dort von selbst.
--      Das Skript kann beliebig oft laufen; vorhandene Pets mit gleichem Namen werden ersetzt.
--
-- Jedes Pet wird so aufgebaut:
--   Model „<Name>“ (PrimaryPart = Root, Pivot im Ursprung, Unterseite von Root auf dem Boden)
--     Root            unsichtbar, verankert, Größe = Umriss des Pets (wie im Blender-Export)
--     Body_*/Head_*/WingL_*/… MeshParts, unverankert, masselos, ohne Kollision
--     Motor6D je Teil (Body, Head, WingL, WingR, Tail, ArmL, ArmR, Tentacle1 …) an den Gelenken aus Blender
--     AnimationController > Animator   für eigene Animationen; PetAnimate nutzt die Motoren direkt
--     Attribute PetId, Egg, Rarity, Float
--     Effekte nach Seltenheit: ab Epic Licht, ab Legendary Funkeln, ab Divine Lichtkugeln, Celestial Sterne,
--     Secret Regenbogen. Cartoon-Pets mit Umriss bekommen ein Highlight (schwarze Kontur).
--   Namen der MeshParts: *_Solid (Palettentextur), *_Metal (Textur, spiegelt), *_Glow_<rrggbb> (Neon in der Farbe),
--   *_Glass_<rrggbb>_<nn> (Glas, nn = Deckkraft in Prozent).

local DATA = {
%(data)s
}

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")
local ChangeHistoryService = game:GetService("ChangeHistoryService")

local RARITY = {
	common = { 1, "#b8b3a7" }, uncommon = { 2, "#6fd36a" }, rare = { 3, "#4aa8ff" }, epic = { 4, "#b77bff" },
	legendary = { 5, "#ffb02e" }, mythic = { 6, "#ff4f7b" }, divine = { 7, "#fff1a8" }, celestial = { 8, "#5ff3ff" },
	secret = { 9, "#ff5af0" },
}
local SPARK = "rbxasset://textures/particles/sparkles_main.dds"

local function findSource(e)
	local places = { workspace, ReplicatedStorage:FindFirstChild("PetImport"), ServerStorage:FindFirstChild("PetImport") }
	for _, c in ipairs(places) do
		if c then
			for _, name in ipairs({ e.File, e.Name }) do
				local m = c:FindFirstChild(name)
				if m and m:IsA("Model") and m:FindFirstChild("Root", true) then
					return m
				end
			end
		end
	end
	return nil
end

-- „Head_Glow_ffcf3a“ -> "Head", "Glow", "ffcf3a"
local function parse(n)
	local part, rest = string.match(n, "^(%%w+)_(.+)$")
	if not part then
		return "Body", "Solid"
	end
	local hex = string.match(rest, "^Glow_(%%x%%x%%x%%x%%x%%x)")
	if hex then
		return part, "Glow", hex
	end
	local ghex, op = string.match(rest, "^Glass_(%%x%%x%%x%%x%%x%%x)_(%%d+)")
	if ghex then
		return part, "Glass", ghex, tonumber(op) / 100
	end
	if string.sub(rest, 1, 5) == "Metal" then
		return part, "Metal"
	end
	return part, "Solid"
end

local function clearTexture(p)
	if p:IsA("MeshPart") then
		p.TextureID = ""
	end
	for _, c in ipairs(p:GetChildren()) do
		if c:IsA("SurfaceAppearance") then
			c:Destroy()
		end
	end
end

local function hasTexture(p)
	return (p:IsA("MeshPart") and p.TextureID ~= "") or p:FindFirstChildOfClass("SurfaceAppearance") ~= nil
end

local function emitter(parent, props)
	local pe = Instance.new("ParticleEmitter")
	pe.Texture = SPARK
	pe.LightEmission = 1
	pe.LightInfluence = 0
	pe.SpreadAngle = Vector2.new(180, 180)
	pe.Shape = Enum.ParticleEmitterShape.Box
	pe.ShapeStyle = Enum.ParticleEmitterShapeStyle.Volume
	for k, val in pairs(props) do
		pe[k] = val
	end
	pe.Parent = parent
	return pe
end

local function effects(model, root, e)
	local r = RARITY[e.Rarity] or RARITY.common
	local ri, col = r[1], Color3.fromHex(r[2])
	local fx = Instance.new("Folder")
	fx.Name = "Effekte"
	fx.Parent = model
	if ri >= 4 then
		local l = Instance.new("PointLight")
		l.Name = "Leuchten"
		l.Color, l.Range, l.Brightness, l.Shadows = col, 5 + ri, 0.4 + ri * 0.12, false
		l.Parent = root
	end
	if ri >= 5 then
		emitter(root, { Name = "Funkeln", Color = ColorSequence.new(col, Color3.new(1, 1, 1)), Rate = ri - 1,
			Lifetime = NumberRange.new(0.8, 1.4), Speed = NumberRange.new(0.3, 1), Rotation = NumberRange.new(0, 360),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0), NumberSequenceKeypoint.new(0.3, 0.35), NumberSequenceKeypoint.new(1, 0) }),
			Transparency = NumberSequence.new(0.1, 1) })
	end
	if ri >= 7 then
		emitter(root, { Name = "Lichtkugeln", Color = ColorSequence.new(col), Rate = 1.5, Lifetime = NumberRange.new(1.5, 2.2),
			Speed = NumberRange.new(0.2, 0.5), Acceleration = Vector3.new(0, 0.8, 0),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0), NumberSequenceKeypoint.new(0.4, 0.9), NumberSequenceKeypoint.new(1, 0) }),
			Transparency = NumberSequence.new(0.55, 1) })
	end
	if ri == 8 then
		emitter(root, { Name = "Sterne", Color = ColorSequence.new(Color3.fromHex("#5ff3ff"), Color3.fromHex("#ffffff")), Rate = 4,
			Lifetime = NumberRange.new(1, 1.6), Speed = NumberRange.new(0.6, 1.4), RotSpeed = NumberRange.new(-90, 90),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0), NumberSequenceKeypoint.new(0.5, 0.45), NumberSequenceKeypoint.new(1, 0) }),
			Transparency = NumberSequence.new(0, 1) })
	elseif ri == 9 then
		local rainbow = ColorSequence.new({
			ColorSequenceKeypoint.new(0, Color3.fromHex("#ff5a5a")), ColorSequenceKeypoint.new(0.25, Color3.fromHex("#ffd23f")),
			ColorSequenceKeypoint.new(0.5, Color3.fromHex("#5aff8a")), ColorSequenceKeypoint.new(0.75, Color3.fromHex("#5ac8ff")),
			ColorSequenceKeypoint.new(1, Color3.fromHex("#ff5af0")) })
		emitter(root, { Name = "Regenbogen", Color = rainbow, Rate = 6, Lifetime = NumberRange.new(1.2, 1.8),
			Speed = NumberRange.new(0.5, 1.2), RotSpeed = NumberRange.new(-120, 120),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0), NumberSequenceKeypoint.new(0.4, 0.5), NumberSequenceKeypoint.new(1, 0) }),
			Transparency = NumberSequence.new(0, 1) })
	end
	if e.Outline then
		local h = Instance.new("Highlight")
		h.Name = "Umriss"
		h.FillTransparency, h.OutlineTransparency, h.OutlineColor = 1, 0, Color3.fromHex("#141018")
		h.DepthMode = Enum.HighlightDepthMode.Occluded
		h.Parent = model
	end
	if #fx:GetChildren() == 0 then
		fx:Destroy()
	end
end

local function build(e, src)
	local parts, root = {}, nil
	for _, d in ipairs(src:GetDescendants()) do
		if d:IsA("BasePart") then
			table.insert(parts, d)
			if d.Name == "Root" then
				root = d
			end
		end
	end
	if not root then
		return nil, "kein Teil „Root“ gefunden"
	end
	-- Größe: Root soll so hoch sein wie in Blender (Studs), egal mit welcher Einheit importiert wurde
	local tmp = Instance.new("Model")
	for _, p in ipairs(parts) do
		p.Parent = tmp
	end
	tmp.PrimaryPart = root
	local k = e.Size.Y / root.Size.Y
	if math.abs(k - 1) > 0.002 then
		tmp:ScaleTo(tmp:GetScale() * k)
	end
	local note = nil
	if math.abs(root.Size.X - e.Size.X) > 0.05 * e.Size.X + 0.02 or math.abs(root.Size.Z - e.Size.Z) > 0.05 * e.Size.Z + 0.02 then
		note = "Root hat eine andere Form als erwartet (Achsen beim Import gedreht?)"
	end
	tmp:PivotTo(CFrame.new(0, e.Size.Y / 2, 0))
	local model = Instance.new("Model")
	model.Name = e.Name
	local groups, texWarn = {}, false
	for _, p in ipairs(parts) do
		p.Anchored = (p == root)
		p.CanCollide, p.CanTouch, p.CanQuery = false, false, false
		p.Massless = (p ~= root)
		p.Locked = false
		if p == root then
			p.Transparency, p.CastShadow = 1, false
			clearTexture(p)
		else
			local part, kind, hex, op = parse(p.Name)
			if kind == "Glow" then
				clearTexture(p)
				p.Material, p.Color = Enum.Material.Neon, Color3.fromHex(hex)
				p.CastShadow = false
			elseif kind == "Glass" then
				clearTexture(p)
				p.Material, p.Color = Enum.Material.Glass, Color3.fromHex(hex)
				p.Transparency = math.clamp(1 - op, 0.2, 0.8)
				p.CastShadow = false
			else
				if not hasTexture(p) then
					texWarn = true
				end
				p.Color = Color3.new(1, 1, 1)
				p.Material = Enum.Material.SmoothPlastic
				p.Reflectance = (kind == "Metal") and 0.25 or 0
			end
			groups[part] = groups[part] or {}
			table.insert(groups[part], { p = p, kind = kind })
		end
		p.Parent = model
	end
	tmp:Destroy()
	model.PrimaryPart = root
	-- Gelenke: je Teil ein Motor6D von Root zum Hauptteil, weitere Teile daran festgeschweißt
	for name, list in pairs(groups) do
		table.sort(list, function(a, b) return (a.kind == "Solid" and 0 or 1) < (b.kind == "Solid" and 0 or 1) end)
		local main = list[1].p
		local j = e.Joints[name] or Vector3.zero
		local m = Instance.new("Motor6D")
		m.Name = name
		m.Part0, m.Part1 = root, main
		m.C0 = CFrame.new(j)
		m.C1 = main.CFrame:Inverse() * root.CFrame * CFrame.new(j)
		m.Parent = main
		for i = 2, #list do
			local w = Instance.new("WeldConstraint")
			w.Name = "An" .. name
			w.Part0, w.Part1 = main, list[i].p
			w.Parent = list[i].p
		end
	end
	local ac = Instance.new("AnimationController")
	ac.Parent = model
	Instance.new("Animator").Parent = ac
	model:SetAttribute("PetId", e.Id)
	model:SetAttribute("Egg", e.Folder)
	model:SetAttribute("Rarity", e.Rarity)
	model:SetAttribute("Float", e.Float)
	effects(model, root, e)
	model.WorldPivot = CFrame.new(0, e.Size.Y / 2, 0)
	if texWarn then
		note = (note and note .. "; " or "") .. "Palettentextur fehlt (beim Import „Texturen importieren“ anlassen)"
	end
	return model, note
end

ChangeHistoryService:SetWaypoint("Pet-Import Anfang")
local petsFolder = ReplicatedStorage:FindFirstChild("Pets") or Instance.new("Folder")
petsFolder.Name = "Pets"
petsFolder.Parent = ReplicatedStorage
local done, missing, warnings = 0, {}, {}
for i, e in ipairs(DATA) do
	local src = findSource(e)
	if not src then
		table.insert(missing, e.Name)
	else
		local ok, model, note = pcall(build, e, src)
		if ok and model then
			local folder = petsFolder:FindFirstChild(e.Folder) or Instance.new("Folder")
			folder.Name = e.Folder
			folder.Parent = petsFolder
			local old = folder:FindFirstChild(e.Name)
			if old then
				old:Destroy()
			end
			model.Parent = folder
			src:Destroy()
			done = done + 1
			print(string.format("✔ %%d/%%d %%s (%%s, %%s)", i, #DATA, e.Name, e.Folder, e.Rarity))
			if note then
				table.insert(warnings, e.Name .. ": " .. note)
			end
		else
			table.insert(warnings, e.Name .. ": " .. tostring(ok and note or model))
		end
	end
end
ChangeHistoryService:SetWaypoint("Pet-Import fertig")
print(string.format("Pet-Import: %%d von %%d Pets eingerichtet (ReplicatedStorage > Pets).", done, #DATA))
if #missing > 0 then
	print("Nicht gefunden (noch nicht importiert): " .. table.concat(missing, ", "))
end
for _, w in ipairs(warnings) do
	warn("Pet-Import · " .. w)
end
'''

os.makedirs(os.path.join(OUT, 'Roblox'), exist_ok=True)
with open(os.path.join(OUT, 'Roblox', 'PetImport.lua'), 'w', encoding='utf-8') as f:
    f.write(LUA % {'n': len(rows), 'data': '\n'.join(data)})
print('PetImport.lua:', len(rows), 'Pets')
