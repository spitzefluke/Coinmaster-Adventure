-- Kleine Helfer für die übersetzte Spiellogik. Listen zählen in Luau ab 1, die Nummern in den Rückruf-Funktionen
-- (jedes, abbild …) zählen wie im Original ab 0.
local H = {}

-- ── Zahlen ──
function H.klemme(x, a, b)
	if x < a then return a end
	if x > b then return b end
	return x
end
function H.zwischen(a, b, t) return a + (b - a) * t end
function H.glatt(t)
	local x = H.klemme(t, 0, 1)
	return x * x * (3 - 2 * x)
end
function H.hypot(x, y, z)
	z = z or 0
	return math.sqrt(x * x + y * y + z * z)
end
function H.abstand(a, b) return H.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]) end
function H.flach(a, b) return H.hypot(a[1] - b[1], a[3] - b[3]) end
function H.rest(a, b) return ((a % b) + b) % b end

-- ── Zufall ──
function H.wuerfel(a, b) return a + math.floor(math.random() * (b - a + 1)) end
function H.einer(l) return l[1 + math.floor(math.random() * #l)] end
function H.gemischt(l)
	local r = table.clone(l)
	for i = #r, 2, -1 do
		local j = 1 + math.floor(math.random() * i)
		r[i], r[j] = r[j], r[i]
	end
	return r
end

-- ── Listen ──
function H.reihe(n, fn)
	local r = table.create(n)
	for i = 0, n - 1 do
		r[i + 1] = fn(i)
	end
	return r
end
function H.jedes(l, fn)
	for i, v in ipairs(l) do
		fn(v, i - 1)
	end
end
function H.abbild(l, fn)
	local r = table.create(#l)
	for i, v in ipairs(l) do
		r[i] = fn(v, i - 1)
	end
	return r
end
function H.nur(l, fn)
	local r = {}
	for i, v in ipairs(l) do
		if fn(v, i - 1) then table.insert(r, v) end
	end
	return r
end
function H.eins(l, fn)
	for i, v in ipairs(l) do
		if fn(v, i - 1) then return true end
	end
	return false
end
function H.alle(l, fn)
	for i, v in ipairs(l) do
		if not fn(v, i - 1) then return false end
	end
	return true
end
function H.finde(l, fn)
	for i, v in ipairs(l) do
		if fn(v, i - 1) then return v end
	end
	return nil
end
function H.findeNr(l, fn)
	for i, v in ipairs(l) do
		if fn(v, i - 1) then return i - 1 end
	end
	return -1
end
function H.stelle(l, x)
	for i, v in ipairs(l) do
		if v == x then return i - 1 end
	end
	return -1
end
function H.hat(l, x) return H.stelle(l, x) >= 0 end
-- Teil einer Liste oder eines Textes: von (ab 0) bis (ohne), negative Werte zählen von hinten
function H.teil(l, von, bis)
	local text = type(l) == "string"
	local q = if text then H.zeichen(l) else l
	local n = #q
	local a = if von == nil then 0 elseif von < 0 then math.max(0, n + von) else von
	local b = if bis == nil then n elseif bis < 0 then n + bis else math.min(n, bis)
	local r = {}
	for i = a + 1, b do
		table.insert(r, q[i])
	end
	return if text then table.concat(r) else r
end
function H.kette(...)
	local r = {}
	for i = 1, select("#", ...) do
		local l = select(i, ...)
		if l then
			for _, v in ipairs(l) do
				table.insert(r, v)
			end
		end
	end
	return r
end
function H.falte(l, fn, start)
	local r = start
	for i, v in ipairs(l) do
		r = fn(r, v, i - 1)
	end
	return r
end
function H.umgedreht(l)
	local n = #l
	for i = 1, math.floor(n / 2) do
		l[i], l[n + 1 - i] = l[n + 1 - i], l[i]
	end
	return l
end
-- Sortiert die Liste selbst; fn(a, b) liefert eine Zahl wie in JavaScript. Gleiche Werte behalten ihre Reihenfolge.
function H.sortiere(l, fn)
	for i = 2, #l do
		local v, j = l[i], i - 1
		while j >= 1 and fn(l[j], v) > 0 do
			l[j + 1] = l[j]
			j = j - 1
		end
		l[j + 1] = v
	end
	return l
end
-- Nimmt n Einträge ab Stelle i (ab 0) heraus und setzt neue ein
function H.raus(l, i, n, ...)
	local weg = {}
	for _ = 1, n or #l - i do
		if l[i + 1] == nil then break end
		table.insert(weg, table.remove(l, i + 1))
	end
	for k = 1, select("#", ...) do
		table.insert(l, i + k, (select(k, ...)))
	end
	return weg
end

-- ── Tabellen ──
function H.mische(...)
	local r = {}
	for i = 1, select("#", ...) do
		local t = select(i, ...)
		if t then
			for k, v in pairs(t) do
				r[k] = v
			end
		end
	end
	return r
end
function H.hinein(ziel, ...)
	for i = 1, select("#", ...) do
		for k, v in pairs((select(i, ...))) do
			ziel[k] = v
		end
	end
	return ziel
end
function H.kopie(o) return H.mische(o) end
function H.schluessel(o)
	local r = {}
	for k in pairs(o) do
		table.insert(r, k)
	end
	return r
end
function H.zaehle(o)
	local n = 0
	for _ in pairs(o) do
		n = n + 1
	end
	return n
end
function H.oder(a, b)
	if a == nil then return b end
	return a
end
function H.feld(o, k) return o[k] end
function H.setzeFeld(o, k, v) o[k] = v end

-- ── Text ──
function H.txt(x) return tostring(x) end
function H.zeichen(s)
	local r = {}
	for _, c in utf8.codes(s) do
		table.insert(r, utf8.char(c))
	end
	return r
end
-- 12345 → „12.345“
function H.tausender(n)
	local s = string.format("%d", math.floor(n))
	local r = ""
	for i = 1, #s do
		if i > 1 and (#s - i + 1) % 3 == 0 then r = r .. "." end
		r = r .. string.sub(s, i, i)
	end
	return r
end
function H.nummer(n, stellen) return string.format("%0" .. (stellen or 4) .. "d", n) end
function H.uhr(s)
	local t = math.max(0, math.ceil(s))
	return string.format("%d:%02d", math.floor(t / 60), t % 60)
end
-- Mischung zweier Farben als „#rrggbb“: t = 0 ist a, t = 1 ist b
function H.mischfarbe(a, b, t)
	local r = "#"
	for i = 2, 6, 2 do
		local x, y = tonumber(string.sub(a, i, i + 1), 16), tonumber(string.sub(b, i, i + 1), 16)
		r = r .. string.format("%02x", math.floor(x + (y - x) * t + 0.5))
	end
	return r
end

return H
