--!nonstrict
-- VERSION: v0.1.0 ? 2026-12-18 ? web core.js v0.5.0 ? Luau ?? (??????AI ??). ??/??? ??? ??, ?? ????? ?? ??.
-- ?? ??: ???? ? ???? ?? ?? 0(??)/1(AI). ? ???? {[0]=a,[1]=b} (GM.pair). ??? Lua ???? 1??.
-- RNG: mulberry32 ? bit32 ? ??? ?? ? ?? ???? ? ??? ?? ???(?? ???? ???? ??).
-- ??: [??] ? ??: prep(?? ??, ??) ? ?? ? review(??????????, ??) ? (pick(?? ??) ? tamper(?? ? ??, ??) ? ?? ?? ? result) ??
-- ? ??? Roblox API ? ???? ??? (?? Luau) ? Studio ???? `luau` CLI ? ??? ??.

local GM = {}
local VERSION = "v0.1.0"
GM.VERSION = VERSION
GM.WEB_CORE_VERSION = "v0.5.0"

local function pair(a, b) return { [0] = a, [1] = b } end
GM.pair = pair

-- ---------- Set (?? ?? ??) ----------
local Set = {}
Set.__index = Set
function Set.new() return setmetatable({ _l = {}, _m = {} }, Set) end
function Set:add(v) if not self._m[v] then self._m[v] = true; table.insert(self._l, v) end end
function Set:has(v) return self._m[v] == true end
function Set:size() return #self._l end
function Set:list() return table.clone(self._l) end
GM.Set = Set

-- ---------- ?? ----------
local function floor(x) return math.floor(x) end
local function clamp(x, a, b) return math.max(a, math.min(b, x)) end
local function filter(arr, fn) local out = {}; for _, v in ipairs(arr) do if fn(v) then table.insert(out, v) end end; return out end
local function map(arr, fn) local out = {}; for i, v in ipairs(arr) do out[i] = fn(v) end; return out end
local function contains(arr, x) for _, v in ipairs(arr) do if v == x then return true end end; return false end
local function slice(arr, a, b) local out = {}; for i = a, math.min(b, #arr) do table.insert(out, arr[i]) end; return out end
local function concat(a, b) local out = table.clone(a); for _, v in ipairs(b) do table.insert(out, v) end; return out end
local function stableSort(arr, cmp) -- JS Array.sort ? ?? ?? ?? (cmp(a,b) < 0 ?? a ??)
  for i = 2, #arr do
    local v, j = arr[i], i - 1
    while j >= 1 and cmp(arr[j], v) > 0 do arr[j + 1] = arr[j]; j -= 1 end
    arr[j + 1] = v
  end
  return arr
end
local function round2(x) return floor(x * 100 + 0.5) / 100 end

-- ---------- Logger: [STAGE] [TIMESTAMP] key=value ----------
local LEVELS = { DEBUG = 0, INFO = 1, WARN = 2, OFF = 3 }
local Logger = { level = LEVELS.INFO, sinks = {} }
GM.Logger = Logger
function Logger.setLevel(n) Logger.level = LEVELS[n] or LEVELS.INFO end
local function fmt(v)
  if type(v) == "table" then
    if #v > 0 or next(v) == nil then return "[" .. table.concat(map(v, fmt), ",") .. "]" end
    local keys = {}
    for k in pairs(v) do table.insert(keys, tostring(k)) end
    table.sort(keys)
    return "{" .. table.concat(map(keys, function(k) return k .. ":" .. fmt(v[k]) end), ",") .. "}"
  end
  return tostring(v)
end
function Logger.log(stage, level, kv)
  if LEVELS[level] < Logger.level then return end
  local keys = {}
  for k in pairs(kv or {}) do table.insert(keys, k) end
  table.sort(keys)
  local parts = {}
  for _, k in ipairs(keys) do table.insert(parts, k .. "=" .. fmt(kv[k])) end
  local line = ("[%s] [%s] "):format(stage, os.date("!%H:%M:%S")) .. table.concat(parts, " ")
  for _, s in ipairs(Logger.sinks) do s(level, line) end
end
local warnFn = warn or print -- Roblox ?? warn ? ??, ?? Luau CLI ?? ??
table.insert(Logger.sinks, function(lv, line) if lv == "WARN" then warnFn(line) else print(line) end end)
local function L(stage, kv, level) Logger.log(stage, level or "INFO", kv) end

-- ---------- ?? ?? (?? ???): pub=???? ??? ??, priv=??? ????? ??? ?? ----------
local function nmOf(s) return s == 0 and "\u{B098}" or "\u{C0C1}\u{B300}" end
local function ev(m, side, pub, priv, privGiven)
  local g = m.g
  local p = priv
  if not privGiven then p = pub end -- priv ??? ???? pub ? ??
  table.insert(m.feed, { game = g and g.no or 0, round = g and g.round or 0, side = side, pub = pub, priv = p })
end

-- ---------- RNG: mulberry32 (?? ??) ----------
local function imul(a, b)
  local ah, al = bit32.rshift(a, 16), bit32.band(a, 0xFFFF)
  return bit32.band(al * b + bit32.lshift(bit32.band(ah * b, 0xFFFF), 16), 0xFFFFFFFF)
end
local function mulberry32(seed)
  local a = bit32.band(seed, 0xFFFFFFFF)
  return function()
    a = bit32.band(a + 0x6D2B79F5, 0xFFFFFFFF)
    local t = imul(bit32.bxor(a, bit32.rshift(a, 15)), bit32.bor(1, a))
    t = bit32.bxor(bit32.band(t + imul(bit32.bxor(t, bit32.rshift(t, 7)), bit32.bor(61, t)), 0xFFFFFFFF), t)
    return bit32.bxor(t, bit32.rshift(t, 14)) / 4294967296
  end
end
GM.mulberry32 = mulberry32

-- ---------- ?? / ??? ??? ----------
local GAUGE_MAX, FAKE_MAX_GAUGE, DETECTS_PER_MATCH, BLIND_PER_MATCH, GAUGE_START, GAUGE_MIN = 5, 2, 2, 1, 1, 1
local BIAS_K, BIAS_CARDS, PEEK_COUNT, EXCH_PEEK, HAND_DEFAULT, MAX_SKILLS, VIS_DIV = 0.6, { 2, 3 }, 3, { 2, 3 }, 5, 2, GAUGE_MAX
local ITEM_SLOTS, ITEM_PER_ROUND = 2, 1
local WINDOWS = { "review", "tamper" }
local function isWindow(ph) return ph == "review" or ph == "tamper" end
GM.GAUGE_MAX, GM.FAKE_MAX_GAUGE, GM.DETECTS_PER_MATCH, GM.BLIND_PER_MATCH, GM.MAX_SKILLS, GM.HAND_DEFAULT, GM.ITEM_SLOTS = GAUGE_MAX, FAKE_MAX_GAUGE, DETECTS_PER_MATCH, BLIND_PER_MATCH, MAX_SKILLS, HAND_DEFAULT, ITEM_SLOTS

local CAT = {
  order = { name = "\u{C21C}\u{C11C}\u{C870}\u{C791}", action = "\u{B371}\u{C744} \u{B9CC}\u{C9C0}\u{C791}\u{AC70}\u{B9B0}\u{B2E4}" },
  peek = { name = "\u{C5FF}\u{BCF4}\u{AE30}", action = "\u{C2DC}\u{C120}\u{C774} \u{D754}\u{B4E4}\u{B9B0}\u{B2E4}" },
  swap = { name = "\u{BC14}\u{AFD4}\u{CE58}\u{AE30}", action = "\u{C18C}\u{B9E4} \u{CABD}\u{C73C}\u{B85C} \u{C190}\u{C774} \u{AC04}\u{B2E4}" },
}
-- ???(????? ??? ??) = ?? ??? ????? / 5
local CHEAT_IDS = { "bias_self", "bias_foe", "peek_exch", "peek_hand", "swap", "extra_exchange" }
local CHEATS = {
  bias_self = { id = "bias_self", name = "\u{D589}\u{C6B4} \u{C154}\u{D50C}", cat = "order", cost = 1, desc = "\u{CCAB} \u{C22B}\u{C790}\u{D328} \u{C911} 2~3\u{C7A5}\u{C5D0}\u{C11C} \u{B0B4}\u{AC00} \u{B192}\u{C740} \u{C22B}\u{C790}\u{B97C} \u{BF51}\u{C744} \u{D655}\u{B960} \u{C0C1}\u{C2B9} (\u{C154}\u{D50C} \u{C804} \u{D589}\u{B3D9} \u{C120}\u{D0DD}\u{C5D0}\u{C11C} \u{C0AC}\u{C6A9})" },
  bias_foe = { id = "bias_foe", name = "\u{B371} \u{C624}\u{C5FC}", cat = "order", cost = 1, desc = "\u{C0C1}\u{B300}\u{C758} \u{CCAB} \u{C22B}\u{C790}\u{D328} \u{C911} 2~3\u{C7A5}\u{C5D0}\u{C11C} \u{B0AE}\u{C740} \u{C22B}\u{C790}\u{B97C} \u{BF51}\u{C744} \u{D655}\u{B960} \u{C0C1}\u{C2B9} (\u{C154}\u{D50C} \u{C804} \u{D589}\u{B3D9} \u{C120}\u{D0DD}\u{C5D0}\u{C11C} \u{C0AC}\u{C6A9})" },
  peek_exch = { id = "peek_exch", name = "\u{AD50}\u{D658}\u{D328} \u{C5FF}\u{BCF4}\u{AE30}", cat = "peek", cost = 1, desc = "\u{C0C1}\u{B300}\u{AC00} \u{D328}\u{AD50}\u{D658}\u{C73C}\u{B85C} \u{C0C8}\u{B85C} \u{BC1B}\u{C740} \u{CE74}\u{B4DC} \u{C911} 2~3\u{C7A5}\u{C744} \u{BCF8}\u{B2E4} (\u{C0C1}\u{B300}\u{AC00} \u{AD50}\u{D658}\u{D55C} \u{B4A4}\u{C5D0}\u{B9CC} \u{C0AC}\u{C6A9} \u{AC00}\u{B2A5}, \u{C774}\u{BC88} \u{AC8C}\u{C784} \u{B3D9}\u{C548} \u{AE30}\u{C5B5})" },
  peek_hand = { id = "peek_hand", name = "\u{C77C}\u{BD80} \u{D328} \u{C5FF}\u{BCF4}\u{AE30}", cat = "peek", cost = 2, desc = "\u{C0C1}\u{B300}\u{AC00} \u{CE74}\u{B4DC}\u{B97C} \u{ACE0}\u{B978} \u{B4A4} \u{C0C1}\u{B300} \u{D328}(\u{C120}\u{D0DD}\u{D55C} \u{CE74}\u{B4DC} \u{D3EC}\u{D568}) \u{C911} 3\u{C7A5}\u{C744} \u{BCF8}\u{B2E4}. \u{C5FF}\u{BCF8} \u{CE74}\u{B4DC}\u{B294} \u{C774}\u{BC88} \u{AC8C}\u{C784} \u{B3D9}\u{C548} \u{AE30}\u{C5B5}" },
  swap = { id = "swap", name = "\u{BC14}\u{AFD4}\u{CE58}\u{AE30}", cat = "swap", cost = 2, desc = "\u{ACF5}\u{AC1C} \u{C9C1}\u{C804}, \u{B0B4}\u{AC00} \u{C120}\u{D0DD}\u{D55C} \u{CE74}\u{B4DC}\u{B97C} \u{D328}\u{C758} \u{B2E4}\u{B978} \u{CE74}\u{B4DC}\u{B85C} \u{BC14}\u{AFBC}\u{B2E4}" },
  extra_exchange = { id = "extra_exchange", name = "\u{C7AC}\u{AD50}\u{D658}", cat = "swap", cost = 1, desc = "\u{CE74}\u{B4DC}\u{B97C} \u{B0B4}\u{AE30} \u{C804}\u{C5D0} \u{D328}\u{AD50}\u{D658} 1\u{D68C} \u{CD94}\u{AC00}" },
}
local ALL_PH = { "prep", "review", "pick", "tamper" }
local ITEM_IDS = { "shield", "double", "scout", "cleanse", "frame", "radar", "boost", "alibi" }
local ITEMS = {
  shield = { id = "shield", name = "\u{BC29}\u{D328}", desc = "\u{C774}\u{BC88} \u{B77C}\u{C6B4}\u{B4DC}\u{C5D0} \u{B0B4} \u{C22B}\u{C790}\u{D328}\u{AC00} \u{C18C}\u{BAA8}\u{B418}\u{C9C0} \u{C54A}\u{B294}\u{B2E4} (\u{D328}\u{BC30}\u{B7}\u{BB34}\u{C2B9}\u{BD80} \u{BAA8}\u{B450}). \u{D0B9}/\u{C5D0}\u{C774}\u{C2A4}\u{B294} \u{C9C0}\u{D0A4}\u{C9C0} \u{BABB}\u{D55C}\u{B2E4}", phases = { "pick", "tamper" } },
  double = { id = "double", name = "\u{B354}\u{BE14} \u{B2E4}\u{C6B4}", desc = "\u{C774}\u{BC88} \u{B77C}\u{C6B4}\u{B4DC}\u{C5D0} \u{C774}\u{AE30}\u{BA74} \u{C0C1}\u{B300}\u{C758} \u{AC00}\u{C7A5} \u{B192}\u{C740} \u{C22B}\u{C790}\u{D328} 1\u{C7A5}\u{C744} \u{CD94}\u{AC00}\u{B85C} \u{C18C}\u{BAA8}\u{C2DC}\u{D0A8}\u{B2E4}", phases = { "pick", "tamper" } },
  scout = { id = "scout", name = "\u{C815}\u{CC30}", desc = "\u{C0C1}\u{B300} \u{C22B}\u{C790}\u{D328}\u{C758} \u{D3C9}\u{ADE0}\u{ACFC} \u{CD5C}\u{ACE0} \u{C22B}\u{C790}\u{B97C} \u{C54C}\u{C544}\u{B0B8}\u{B2E4} (\u{C18D}\u{C784}\u{C218} \u{C544}\u{B2D8})", phases = { "review", "pick", "tamper" } },
  cleanse = { id = "cleanse", name = "\u{C138}\u{D0C1}", desc = "\u{B0B4} \u{C758}\u{C2EC} \u{AC8C}\u{C774}\u{C9C0}\u{B97C} 2 \u{B0AE}\u{CD98}\u{B2E4} (\u{CD5C}\u{C800} 1)", phases = ALL_PH },
  frame = { id = "frame", name = "\u{B204}\u{BA85}", desc = "\u{C0C1}\u{B300}\u{C758} \u{C758}\u{C2EC} \u{AC8C}\u{C774}\u{C9C0}\u{B97C} 1 \u{C62C}\u{B9B0}\u{B2E4} (\u{CD5C}\u{B300} 5)", phases = ALL_PH },
  radar = { id = "radar", name = "\u{B808}\u{C774}\u{B354}", desc = "\u{C774}\u{BC88} \u{B9E4}\u{CE58} \u{D0D0}\u{C9C0} \u{D69F}\u{C218} +1", phases = ALL_PH },
  boost = { id = "boost", name = "\u{C2B9}\u{AE09}", desc = "\u{B0B4} \u{AC00}\u{C7A5} \u{B0AE}\u{C740} \u{C22B}\u{C790}\u{D328} 1\u{C7A5}\u{C744} +3 \u{C62C}\u{B9B0}\u{B2E4} (\u{CD5C}\u{B300} 9, \u{CE74}\u{B4DC}\u{B97C} \u{B0B4}\u{AE30} \u{C804}\u{C5D0}\u{B9CC})", phases = { "review", "pick" } },
  alibi = { id = "alibi", name = "\u{C54C}\u{B9AC}\u{BC14}\u{C774}", desc = "\u{C0C1}\u{B300}\u{C758} \u{D0D0}\u{C9C0}\u{AC00} \u{B0B4} \u{C18D}\u{C784}\u{C218}\u{C5D0} \u{CC98}\u{C74C} \u{C801}\u{C911}\u{D558}\u{B294} \u{C21C}\u{AC04} 1\u{D68C} \u{BB34}\u{D6A8}\u{D654}\u{D55C}\u{B2E4} (\u{BE57}\u{B098}\u{AC04} \u{AC83}\u{C73C}\u{B85C} \u{CC98}\u{B9AC})", phases = ALL_PH },
}
GM.CHEATS, GM.CHEAT_IDS, GM.CAT, GM.ITEMS, GM.ITEM_IDS, GM.WINDOWS = CHEATS, CHEAT_IDS, CAT, ITEMS, ITEM_IDS, WINDOWS

-- ---------- ?? ----------
local SUITS = { "\u{2660}", "\u{2665}", "\u{2666}", "\u{2663}" }
local function ctype(c) return type(c.r) == "number" and "N" or c.r end
local function isNum(c) return type(c.r) == "number" end
local function buildDeck()
  local d = {}
  for _, s in ipairs(SUITS) do for r = 2, 9 do table.insert(d, { id = s .. r, r = r, s = s }) end end
  return d
end
local function cname(c)
  if not c then return "-" end
  if isNum(c) then return c.s .. c.r end
  return c.r == "K" and "\u{D0B9}" or "\u{C5D0}\u{C774}\u{C2A4}"
end
-- ??<?, ?<???, ???<??. ?? 1: x ?, -1: y ?, 0: ???
local function beats(x, y)
  local a, b = ctype(x), ctype(y)
  if a == "N" and b == "N" then
    if x.r > y.r then return 1 elseif x.r < y.r then return -1 else return 0 end
  end
  local p = a .. b
  if p == "KN" or p == "AK" or p == "NA" then return 1 end
  if p == "NK" or p == "KA" or p == "AN" then return -1 end
  return 0
end
local function allCards(g, s) return concat(g.hand[s], g.special[s]) end -- ?? ?? ????? ?? (special[s]? ??)
GM.ctype, GM.cname, GM.beats, GM.allCards = ctype, cname, beats, allCards

local function shuffleArr(arr, rng)
  for i = #arr, 2, -1 do
    local j = floor(rng() * i) + 1
    arr[i], arr[j] = arr[j], arr[i]
  end
  return arr
end

-- ---------- ?? ----------
function GM.createMatch(opts)
  local seed = bit32.band(opts.seed or os.time(), 0xFFFFFFFF)
  local rng = mulberry32(seed)
  local items = opts.items or pair({}, {})
  local m = {
    seed = seed, rng = rng, goal = opts.goal or 3, wins = pair(0, 0), gameNo = 0, gauge = pair(GAUGE_START, GAUGE_START),
    detectsLeft = pair(DETECTS_PER_MATCH, DETECTS_PER_MATCH), blindUsed = pair(false, false), banned = pair(Set.new(), Set.new()),
    loadout = opts.loadouts, handSize = opts.handSize or HAND_DEFAULT, feed = {},
    skills = pair(Set.new(), Set.new()), -- ??? ???? ??? ?? ??(?? MAX_SKILLS?)
    items = pair(slice(items[0], 1, ITEM_SLOTS), slice(items[1], 1, ITEM_SLOTS)), itemsUsed = pair(Set.new(), Set.new()), alibi = pair(false, false),
    over = false, winner = nil, g = nil,
    stage = opts.first ~= nil and "play" or "coin", first = opts.first, coin = nil, coinWinner = nil,
  }
  L("MATCH", { event = "create", version = VERSION, seed = seed, goal = m.goal, handSize = m.handSize, maxExtraSkills = MAX_SKILLS, gaugeMax = GAUGE_MAX,
    gaugeStart = GAUGE_START, gaugeMin = GAUGE_MIN, detects = DETECTS_PER_MATCH, blind = BLIND_PER_MATCH, specialty0 = m.loadout[0].specialty, specialty1 = m.loadout[1].specialty,
    items0 = m.items[0], items1 = m.items[1], stage = m.stage })
  return m
end

-- ---------- ?? ??? / ?? ?? ----------
function GM.tossCoin(m, guess) -- guess: "H"(?) | "T"(?). ?? ?? ??? ???
  if m.stage ~= "coin" then return { ok = false, reason = "phase" } end
  local coin = m.rng() < 0.5 and "H" or "T"
  m.coin = coin
  m.coinWinner = guess == coin and 0 or 1
  m.stage = "order"
  ev(m, nil, ("\u{B3D9}\u{C804} \u{B358}\u{C9C0}\u{AE30}: %s \u{2192} %s\u{AC00} \u{C21C}\u{C11C}\u{B97C} \u{ACE0}\u{B978}\u{B2E4} (\u{B0B4} \u{C120}\u{D0DD}: %s)"):format(coin == "H" and "\u{C55E}\u{BA74}" or "\u{B4B7}\u{BA74}", nmOf(m.coinWinner), guess == "H" and "\u{C55E}\u{BA74}" or "\u{B4B7}\u{BA74}"))
  L("COIN", { guess = guess, coin = coin, winner = m.coinWinner })
  return { ok = true, coin = coin, winner = m.coinWinner }
end
function GM.chooseOrder(m, side, wantFirst)
  if m.stage ~= "order" or side ~= m.coinWinner then return { ok = false, reason = "phase" } end
  m.first = wantFirst and side or 1 - side
  m.stage = "play"
  ev(m, nil, ("%s\u{AC00} %s\u{C744} \u{C120}\u{D0DD} \u{2192} 1\u{AC8C}\u{C784} \u{C120}\u{ACF5}: %s (\u{C774}\u{D6C4} \u{AC8C}\u{C784}\u{B9C8}\u{B2E4} \u{AD50}\u{B300})"):format(nmOf(side), wantFirst and "\u{C120}\u{ACF5}" or "\u{D6C4}\u{ACF5}", nmOf(m.first)))
  L("ORDER", { chooser = side, wantFirst = wantFirst, first = m.first })
  return { ok = true, first = m.first }
end

local function newFx() return { shield = false, double = false } end
function GM.startGame(m)
  m.gameNo += 1
  local first = (m.first + m.gameNo - 1) % 2
  local d0 = shuffleArr(buildDeck(), m.rng)
  local d1 = shuffleArr(buildDeck(), m.rng)
  local g = {
    no = m.gameNo, first = first, phase = "prep", deck = pair(d0, d1), hand = pair({}, {}),
    special = pair({ { id = "K", r = "K" }, { id = "A", r = "A" } }, { { id = "K", r = "K" }, { id = "A", r = "A" } }),
    biasUp = pair(false, false), biasDown = pair(false, false), exchangeLeft = pair(1, 1), picks = pair(nil, nil), round = 0,
    acts = {}, usedRound = pair(Set.new(), Set.new()), known = pair(Set.new(), Set.new()), lastDrawn = pair({}, {}), swapRec = pair(nil, nil), result = nil,
    done = pair(false, false), aiTamper = pair(false, false), aiBlindTried = pair(false, false), fakeRound = pair(false, false),
    fx = pair(newFx(), newFx()), itemRound = pair(0, 0), scout = pair(nil, nil),
  }
  m.g = g
  ev(m, nil, ("\u{2501}\u{2501} \u{AC8C}\u{C784} %d \u{C2DC}\u{C791} \u{B7} \u{C120}\u{ACF5}: %s / \u{D6C4}\u{ACF5}: %s \u{B7} \u{C591}\u{CABD} \u{BAA8}\u{B450} \u{D0B9}+\u{C5D0}\u{C774}\u{C2A4} \u{BCF4}\u{C720} \u{2501}\u{2501}"):format(g.no, nmOf(first), nmOf(1 - first)))
  ev(m, nil, "\u{2500}\u{2500} \u{D589}\u{B3D9} \u{C120}\u{D0DD} (\u{B3D9}\u{C2DC} \u{C9C4}\u{D589}) \u{2500}\u{2500}")
  L("GAME", { event = "start", game = g.no, first = first, score = m.wins[0] .. ":" .. m.wins[1] })
  return g
end

-- ?? ???: ??? exp(BIAS_K * k * (r-5.5)), k = +1(? ??) -1(?? ??), ? ?? ??. ??? ??.
local function drawCards(m, side, n, nBias)
  nBias = nBias or 0
  local g = m.g
  local deck = g.deck[side]
  local k = (g.biasUp[side] and 1 or 0) - (g.biasDown[side] and 1 or 0)
  local out = {}
  local i = 0
  while i < n and #deck > 0 do
    local kk = i < nBias and k or 0
    local w, sum = {}, 0
    for idx, c in ipairs(deck) do w[idx] = math.exp(BIAS_K * kk * (c.r - 5.5)); sum += w[idx] end
    local t = m.rng() * sum
    local idx = 1
    while idx < #w do
      t -= w[idx]
      if t <= 0 then break end
      idx += 1
    end
    table.insert(out, table.remove(deck, idx))
    i += 1
  end
  return out
end
local function avg(cs)
  if #cs == 0 then return 0 end
  local sum = 0
  for _, c in ipairs(cs) do sum += c.r end
  return round2(sum / #cs)
end
local function sortedRanks(cs) -- ???: ?? ???? ???
  local r = map(cs, function(c) return c.r end)
  table.sort(r)
  return table.concat(map(r, tostring), "")
end

-- ?? ?? ?? (RNG ?? ??? ?????, ??? ?? ??)
local function shuffleBoth(m)
  local g = m.g
  for _, s in ipairs({ g.first, 1 - g.first }) do
    local net = (g.biasUp[s] and 1 or 0) - (g.biasDown[s] and 1 or 0)
    local nb = 0
    if net ~= 0 then nb = math.min(m.handSize, BIAS_CARDS[floor(m.rng() * #BIAS_CARDS) + 1]) end
    g.hand[s] = drawCards(m, s, m.handSize, nb)
    ev(m, s, ("%s \u{C154}\u{D50C} \u{2192} \u{C22B}\u{C790}\u{D328} %d\u{C7A5}"):format(nmOf(s), m.handSize), ("\u{C154}\u{D50C} \u{2192} \u{C22B}\u{C790}\u{D328} %d\u{C7A5} (\u{D3C9}\u{ADE0} %s)"):format(m.handSize, tostring(avg(g.hand[s]))), true)
    L("SHUFFLE", { game = g.no, side = s, bias = net, biasedCards = nb, avgRank = avg(g.hand[s]), hand = sortedRanks(g.hand[s]) })
  end
end
local function resetRound(g)
  g.picks = pair(nil, nil); g.usedRound = pair(Set.new(), Set.new()); g.swapRec = pair(nil, nil); g.fakeRound = pair(false, false)
  g.aiTamper = pair(false, false); g.aiBlindTried = pair(false, false); g.fx = pair(newFx(), newFx()); g.itemRound = pair(0, 0)
end

-- ---------- ?? ?? (??? ?? ??? ?? ??) ----------
local function actTxt(a) return ("\u{26A0} %s\u{C758} \u{C758}\u{C2EC}\u{D589}\u{B3D9}: %s"):format(nmOf(a.side), CAT[a.cat].action) end
local function revealActs(m) -- ?? ?? ?, ??? ??? ???? ?? + ? ?? ?? ??
  local g = m.g
  local mineNew, seenNew = {}, {}
  for _, a in ipairs(g.acts) do
    if a.visible and not a.shown then
      a.shown = true
      table.insert(seenNew, a)
      ev(m, a.side, actTxt(a), ("\u{26A0} \u{BC1C}\u{AC01}: \u{B0B4} %s \u{2192} \u{C0C1}\u{B300}\u{C5D0}\u{AC8C} \u{B178}\u{CD9C}\u{B428}"):format(CAT[a.cat].action), true)
    end
    if not a.reported then a.reported = true; table.insert(mineNew, a) end
  end
  for s = 0, 1 do
    local mine = filter(mineNew, function(a) return a.side == s end)
    if #mine > 0 then
      local vis = #filter(mine, function(a) return a.visible end)
      ev(m, s, nil, ("\u{BC1C}\u{AC01} \u{C5EC}\u{BD80}: \u{B0B4} \u{D589}\u{B3D9} %d\u{AC74} \u{C911} %d\u{AC74}\u{C774} \u{C758}\u{C2EC}\u{D589}\u{B3D9}\u{C73C}\u{B85C} \u{B178}\u{CD9C}\u{B428}"):format(#mine, vis), true)
    end
  end
  L("REVEAL", { game = g.no, round = g.round, shown = map(seenNew, function(a) return a.side .. ":" .. a.cat end) })
end
local function enterWindow(m, phase)
  local g = m.g
  g.phase = phase; g.done = pair(false, false); revealActs(m)
  ev(m, nil, phase == "review" and "\u{2500}\u{2500} \u{BC1C}\u{AC01} \u{C5EC}\u{BD80} \u{B7} \u{C758}\u{C2EC}\u{D589}\u{B3D9} \u{B7} \u{D0D0}\u{C9C0} \u{C5EC}\u{BD80} \u{2500}\u{2500}" or "\u{2500}\u{2500} \u{ACF5}\u{AC1C} \u{C804} \u{D655}\u{C778} \u{2500}\u{2500}")
  L("PHASE", { game = g.no, round = g.round, phase = phase })
end
local function beginRound(m)
  local g = m.g
  g.round += 1; g.phase = "pick"; g.done = pair(false, false); resetRound(g)
  ev(m, nil, ("\u{2500}\u{2500} \u{B77C}\u{C6B4}\u{B4DC} %d \u{B7} \u{B3D9}\u{C2DC} \u{C120}\u{D0DD} \u{2500}\u{2500}"):format(g.round))
  L("PHASE", { game = g.no, round = g.round, phase = "pick" })
end
local reveal -- ?? ??
local function checkBarrier(m)
  local g = m.g
  if not g then return end
  if g.phase == "prep" and g.done[0] and g.done[1] then shuffleBoth(m); enterWindow(m, "review")
  elseif g.phase == "review" and g.done[0] and g.done[1] then beginRound(m)
  elseif g.phase == "pick" and g.picks[0] and g.picks[1] then enterWindow(m, "tamper")
  elseif g.phase == "tamper" and g.done[0] and g.done[1] then reveal(m) end
end
function GM.confirm(m, side)
  local g = m.g
  if not g or not (g.phase == "prep" or g.phase == "review" or g.phase == "tamper") or g.done[side] then return { ok = false, reason = "phase" } end
  g.done[side] = true
  local label = g.phase == "prep" and "\u{D589}\u{B3D9} \u{C120}\u{D0DD} \u{C644}\u{B8CC}" or g.phase == "review" and "\u{D655}\u{C778} \u{C644}\u{B8CC}" or "\u{ACF5}\u{AC1C} \u{C900}\u{BE44} \u{C644}\u{B8CC}"
  ev(m, side, ("%s %s"):format(nmOf(side), label))
  L("CONFIRM", { game = g.no, round = g.round, phase = g.phase, side = side, other = g.done[1 - side] })
  checkBarrier(m)
  return { ok = true }
end
local function nudge(g, foe) if isWindow(g.phase) then g.done[foe] = false end end -- ?? ? ? ???? ? ??? ?? ???? ?

-- ---------- ??? ----------
local function isSpecialty(m, s, id) return m.loadout[s].specialty == id end
local function checkCheat(m, side, id, arg)
  local g, c, foe = m.g, CHEATS[id], 1 - side
  if not c or not g then return "unknown" end
  if not isSpecialty(m, side, id) and not m.skills[side]:has(id) and m.skills[side]:size() >= MAX_SKILLS then return "skill_limit" end
  if m.banned[side]:has(id) then return "banned" end
  if not isSpecialty(m, side, id) and m.gauge[side] >= GAUGE_MAX then return "gauge_full" end
  if g.usedRound[side]:has(id) then return "used_this_round" end
  if id == "bias_self" or id == "bias_foe" then
    if g.phase ~= "prep" or g.done[side] then return "phase" end
  elseif id == "peek_hand" then
    if not ((g.phase == "pick" and g.picks[foe] ~= nil) or g.phase == "tamper") then return "phase" end
    if g.phase == "tamper" and g.done[side] then return "phase" end
  elseif id == "swap" then
    if g.phase ~= "tamper" or g.picks[side] == nil or g.done[side] then return "phase" end
    if arg ~= nil then
      local owned = false
      for _, c2 in ipairs(allCards(g, side)) do if c2.id == arg then owned = true end end
      if arg == g.picks[side].id or not owned then return "bad_card" end
    end
  elseif id == "peek_exch" then
    if not (g.phase == "pick" or (g.phase == "tamper" and not g.done[side])) then return "phase" end
    local any = false
    for _, i in ipairs(g.lastDrawn[foe]) do for _, c2 in ipairs(allCards(g, foe)) do if c2.id == i then any = true end end end
    if not any then return "nothing_to_peek" end
  elseif id == "extra_exchange" then
    if g.phase ~= "pick" or g.picks[side] ~= nil then return "phase" end
  end
  return nil
end
GM.checkCheat = checkCheat

function GM.useCheat(m, side, id, arg)
  local why = checkCheat(m, side, id, arg)
  if why then
    L("CHEAT", { game = m.g and m.g.no, side = side, cheat = id, ok = false, reason = why }, "DEBUG")
    return { ok = false, reason = why }
  end
  local g, foe, c = m.g, 1 - side, CHEATS[id]
  local spec = isSpecialty(m, side, id)
  local win = isWindow(g.phase)
  local gBefore = m.gauge[side]
  local visP = spec and 0 or clamp(gBefore / VIS_DIV, 0, 1) -- ?? ??? ??? ?? (?? ?? ?)
  local visible = false
  if not spec then visible = m.rng() < visP end
  if not spec then m.gauge[side] = math.min(GAUGE_MAX, gBefore + c.cost) end
  g.usedRound[side]:add(id)
  if not spec then m.skills[side]:add(id) end
  local info = nil
  if id == "bias_self" then g.biasUp[side] = true
  elseif id == "bias_foe" then g.biasDown[foe] = true
  elseif id == "peek_hand" then
    local pool = slice(shuffleArr(allCards(g, foe), m.rng), 1, PEEK_COUNT)
    for _, x in ipairs(pool) do g.known[side]:add(x.id) end
    info = pool
  elseif id == "swap" then
    local orig = g.picks[side]
    local nc
    for _, x in ipairs(allCards(g, side)) do if x.id == arg then nc = x; break end end
    g.picks[side] = nc
    g.swapRec[side] = { orig = orig, nc = nc }
  elseif id == "peek_exch" then
    local held = filter(allCards(g, foe), function(x) return contains(g.lastDrawn[foe], x.id) end)
    local n = math.min(#held, EXCH_PEEK[floor(m.rng() * #EXCH_PEEK) + 1])
    local pool = slice(shuffleArr(held, m.rng), 1, n)
    for _, x in ipairs(pool) do g.known[side]:add(x.id) end
    info = pool
  elseif id == "extra_exchange" then g.exchangeLeft[side] += 1 end
  -- ????? ??(review/tamper)??? ????. ? ?? ? ??? ?? ?? ? ??(revealActs)
  local priv = "\u{C18D}\u{C784}\u{C218} \u{C0AC}\u{C6A9}: " .. c.name
  if spec then priv ..= " (\u{D2B9}\u{AE30}\u{B7}\u{C758}\u{C2EC}\u{D589}\u{B3D9} \u{C5C6}\u{C74C})" else priv ..= (" \u{B7} \u{AC8C}\u{C774}\u{C9C0} %d\u{2192}%d"):format(gBefore, m.gauge[side]) end
  if win and visible then priv ..= " \u{B7} \u{26A0} \u{C758}\u{C2EC}\u{D589}\u{B3D9}\u{C774} \u{C0C1}\u{B300}\u{C5D0}\u{AC8C} \u{B178}\u{CD9C}\u{B428}" end
  if info then priv ..= " \u{B7} \u{C5FF}\u{BCF8} \u{CE74}\u{B4DC}: " .. table.concat(map(info, cname), " ") end
  if id == "swap" then priv ..= " \u{B7} \u{C120}\u{D0DD} \u{CE74}\u{B4DC}\u{B97C} " .. cname(g.picks[side]) .. "(\u{C73C})\u{B85C} \u{AD50}\u{CCB4}" end
  ev(m, side, (win and visible) and actTxt({ side = side, cat = c.cat }) or nil, priv, true)
  table.insert(g.acts, { side = side, cheat = id, cat = c.cat, visible = visible, round = g.round, exposed = false, shown = win, reported = win })
  if win and visible then nudge(g, foe) end
  local kv = { game = g.no, round = g.round, phase = g.phase, side = side, cheat = id, specialty = spec, gauge = gBefore .. "->" .. m.gauge[side],
    visProb = round2(visP), visible = visible, shownNow = win, arg = arg or "-" }
  if info then kv.seen = map(info, cname) end
  L("CHEAT", kv)
  return { ok = true, visible = visible, revealed = win, info = info }
end
-- ????? ??(??? ??). ? ???? FAKE_MAX_GAUGE ??? ??
local function canFake(m, side)
  local g = m.g
  return g ~= nil and not g.fakeRound[side] and not g.done[side] and m.gauge[side] <= FAKE_MAX_GAUGE and (g.phase == "prep" or g.phase == "pick" or g.phase == "tamper")
end
GM.canFake = canFake
local FAKE_CATS = { "order", "peek", "swap" }
function GM.fakeAction(m, side)
  if not canFake(m, side) then return { ok = false } end
  local g = m.g
  local cat = FAKE_CATS[floor(m.rng() * 3) + 1]
  local win = isWindow(g.phase)
  g.fakeRound[side] = true
  table.insert(g.acts, { side = side, cheat = nil, cat = cat, visible = true, round = g.round, exposed = false, shown = win, reported = win })
  ev(m, side, win and actTxt({ side = side, cat = cat }) or nil, ("\u{C758}\u{C2EC}\u{D589}\u{B3D9}\u{B9CC} \u{D568}(\u{C5F0}\u{B9C9}): %s%s"):format(CAT[cat].action, win and "" or " (\u{ACF5}\u{AC1C}\u{B294} \u{D655}\u{C778} \u{AD6C}\u{AC04}\u{C5D0}\u{C11C})"), true)
  if win then nudge(g, 1 - side) end
  L("FAKE", { game = g.no, round = g.round, phase = g.phase, side = side, cat = cat, gauge = m.gauge[side], shownNow = win })
  return { ok = true, cat = cat, revealed = win }
end

-- ---------- ??? ----------
local function checkItem(m, side, id)
  local g, it, foe = m.g, ITEMS[id], 1 - side
  if not it or not g then return "unknown" end
  if not contains(m.items[side], id) then return "not_owned" end
  if m.itemsUsed[side]:has(id) then return "used" end
  if not contains(it.phases, g.phase) or (g.phase ~= "pick" and g.done[side]) then return "phase" end
  if g.itemRound[side] >= ITEM_PER_ROUND then return "round_limit" end
  if id == "boost" then
    if g.picks[side] ~= nil or #filter(g.hand[side], isNum) == 0 then return "nothing" end
  elseif id == "scout" then
    if #g.hand[foe] == 0 then return "nothing" end
  elseif id == "cleanse" then
    if m.gauge[side] <= GAUGE_MIN then return "nothing" end
  elseif id == "frame" then
    if m.gauge[foe] >= GAUGE_MAX then return "nothing" end
  elseif id == "alibi" then
    if m.alibi[side] then return "used" end
  end
  return nil
end
GM.checkItem = checkItem
function GM.useItem(m, side, id)
  local why = checkItem(m, side, id)
  if why then
    L("ITEM", { game = m.g and m.g.no, side = side, item = id, ok = false, reason = why }, "DEBUG")
    return { ok = false, reason = why }
  end
  local g, foe, it = m.g, 1 - side, ITEMS[id]
  local detail = ""
  if id == "shield" then g.fx[side].shield = true; detail = "\u{C774}\u{BC88} \u{B77C}\u{C6B4}\u{B4DC} \u{C22B}\u{C790}\u{D328} \u{BCF4}\u{D638}"
  elseif id == "double" then g.fx[side].double = true; detail = "\u{C774}\u{AE30}\u{BA74} \u{C0C1}\u{B300} \u{CD5C}\u{ACE0} \u{C22B}\u{C790}\u{D328} \u{CD94}\u{AC00} \u{C18C}\u{BAA8}"
  elseif id == "scout" then
    local hs = g.hand[foe]
    local mx = 0
    for _, c in ipairs(hs) do mx = math.max(mx, c.r) end
    g.scout[side] = { avg = avg(hs), max = mx, n = #hs, round = g.round }
    detail = ("\u{C0C1}\u{B300} \u{C22B}\u{C790}\u{D328} %d\u{C7A5} \u{B7} \u{D3C9}\u{ADE0} %s \u{B7} \u{CD5C}\u{ACE0} %d"):format(#hs, tostring(g.scout[side].avg), mx)
  elseif id == "cleanse" then
    local b = m.gauge[side]; m.gauge[side] = math.max(GAUGE_MIN, b - 2); detail = ("\u{B0B4} \u{AC8C}\u{C774}\u{C9C0} %d\u{2192}%d"):format(b, m.gauge[side])
  elseif id == "frame" then
    local b = m.gauge[foe]; m.gauge[foe] = math.min(GAUGE_MAX, b + 1); detail = ("\u{C0C1}\u{B300} \u{AC8C}\u{C774}\u{C9C0} %d\u{2192}%d"):format(b, m.gauge[foe])
  elseif id == "radar" then
    m.detectsLeft[side] += 1; detail = ("\u{D0D0}\u{C9C0} \u{D69F}\u{C218} %d\u{2192}%d"):format(m.detectsLeft[side] - 1, m.detectsLeft[side])
  elseif id == "boost" then
    local nums = stableSort(filter(g.hand[side], isNum), function(a, b) return a.r - b.r end)
    local c = nums[1]
    local before = c.r
    c.r = math.min(9, c.r + 3)
    detail = ("%s%d \u{2192} %s%d"):format(c.s, before, c.s, c.r)
  elseif id == "alibi" then m.alibi[side] = true; detail = "\u{B2E4}\u{C74C} \u{D0D0}\u{C9C0} \u{C801}\u{C911} 1\u{D68C} \u{BB34}\u{D6A8}" end
  m.itemsUsed[side]:add(id)
  g.itemRound[side] += 1
  ev(m, side, ("%s\u{AC00} \u{C544}\u{C774}\u{D15C}\u{C744} \u{C0AC}\u{C6A9}\u{D588}\u{B2E4} (\u{C885}\u{B958} \u{BE44}\u{ACF5}\u{AC1C})"):format(nmOf(side)), ("\u{C544}\u{C774}\u{D15C} \u{C0AC}\u{C6A9}: %s \u{B7} %s"):format(it.name, detail), true)
  L("ITEM", { game = g.no, round = g.round, phase = g.phase, side = side, item = id, detail = detail })
  return { ok = true, detail = detail }
end

-- ---------- ?? ----------
local function visibleFoeActs(m, side)
  return filter(m.g.acts, function(a) return a.side ~= side and a.visible and a.shown and not a.exposed end)
end
GM.visibleFoeActs = visibleFoeActs
local function canAccuse(m, side)
  local g = m.g
  if not g or not isWindow(g.phase) or g.done[side] then return "phase" end
  if m.detectsLeft[side] <= 0 then return "no_detects" end
  if #visibleFoeActs(m, side) == 0 and m.blindUsed[side] then return "blind_used" end
  return nil
end
GM.canAccuse = canAccuse
function GM.accuse(m, side, cheatId)
  local why = canAccuse(m, side)
  if why then return { ok = false, reason = why } end
  local g, foe = m.g, 1 - side
  local foeActs = filter(g.acts, function(a) return a.side == foe and not a.exposed end)
  local blind = #visibleFoeActs(m, side) == 0
  if blind then m.blindUsed[side] = true end
  -- ???? ?? ??: ??? ????? ???? ?? ?? / ??(blind) ??: ?? ???(?? ??)? ?? ??
  local hit = nil
  for _, a in ipairs(foeActs) do
    if a.cheat == cheatId and ((a.visible and a.shown) or blind) then hit = a; break end
  end
  local res
  if hit and m.alibi[foe] then
    m.alibi[foe] = false; m.detectsLeft[side] -= 1; hit = nil
    res = { ok = true, hit = false, blind = blind, alibi = true }
  elseif hit then
    hit.exposed = true; m.banned[foe]:add(cheatId)
    if cheatId == "swap" and g.swapRec[foe] and g.phase == "tamper" then g.picks[foe] = g.swapRec[foe].orig; g.swapRec[foe] = nil end
    res = { ok = true, hit = true, blind = blind }
  else
    m.detectsLeft[side] -= 1
    local fakes = filter(foeActs, function(a) return a.cheat == nil and a.visible and a.shown end)
    local gb = m.gauge[foe]
    if #fakes > 0 then m.gauge[foe] = math.max(GAUGE_MIN, gb - 2); for _, a in ipairs(fakes) do a.exposed = true end end
    res = { ok = true, hit = false, blind = blind, fakeCaught = #fakes > 0, foeGauge = gb .. "->" .. m.gauge[foe] }
  end
  local tail
  if res.hit then
    tail = ("\u{C801}\u{C911}! %s\u{C758} \u{D574}\u{B2F9} \u{C18D}\u{C784}\u{C218} \u{AE08}\u{C9C0}%s"):format(nmOf(foe), cheatId == "swap" and "(\u{BC14}\u{AFD4}\u{CE58}\u{AE30}\u{B294} \u{C6D0}\u{C0C1}\u{BCF5}\u{AD6C})" or "")
  else
    tail = ("\u{BE57}\u{B098}\u{AC10} (\u{D0D0}\u{C9C0} %d\u{D68C} \u{B0A8}\u{C74C})"):format(m.detectsLeft[side])
    if res.fakeCaught then tail ..= (" \u{B7} %s\u{C758} \u{AC00}\u{C9DC} \u{C758}\u{C2EC}\u{D589}\u{B3D9} \u{2192} \u{AC8C}\u{C774}\u{C9C0} %s"):format(nmOf(foe), res.foeGauge) end
  end
  ev(m, side, ("%s \u{D0D0}\u{C9C0}%s: '%s' \u{2192} %s"):format(nmOf(side), blind and "(\u{BB34}\u{AD00})" or "", CHEATS[cheatId].name, tail))
  local kv = { game = g.no, round = g.round, phase = g.phase, side = side, guess = cheatId, blind = blind, hit = res.hit, alibi = res.alibi == true,
    detectsLeft = m.detectsLeft[side], foeBanned = m.banned[foe]:list() }
  if res.foeGauge then kv.foeGauge = res.foeGauge end
  L("DETECT", kv)
  return res
end

-- ---------- ?? / ?? / ?? ----------
function GM.exchange(m, side, ids)
  local g = m.g
  if g.phase ~= "pick" or g.picks[side] ~= nil or g.exchangeLeft[side] <= 0 then return { ok = false, reason = "phase" } end
  local out, seenIds, dup = {}, {}, false
  for _, id in ipairs(ids) do
    if seenIds[id] then dup = true end
    seenIds[id] = true
    for _, c in ipairs(g.hand[side]) do if c.id == id then table.insert(out, c); break end end
  end
  local uniq = 0
  for _ in pairs(seenIds) do uniq += 1 end
  if #out == 0 or #out ~= uniq or dup then return { ok = false, reason = "bad_cards" } end
  local drawn = drawCards(m, side, #out) -- ?? ??, ? ? ?? (?? ? ?? ???? ??)
  g.hand[side] = concat(filter(g.hand[side], function(c) return not contains(out, c) end), drawn)
  for _, c in ipairs(out) do table.insert(g.deck[side], c) end
  shuffleArr(g.deck[side], m.rng)
  g.exchangeLeft[side] -= 1
  g.lastDrawn[side] = map(drawn, function(c) return c.id end)
  ev(m, side, ("%s \u{D328}\u{AD50}\u{D658}: %d\u{C7A5} \u{AD50}\u{D658}"):format(nmOf(side), #out), ("\u{D328}\u{AD50}\u{D658}: %s \u{2192} %s"):format(table.concat(map(out, cname), " "), table.concat(map(drawn, cname), " ")), true)
  L("EXCHANGE", { game = g.no, round = g.round, side = side, out = map(out, cname), ["in"] = map(drawn, cname), avgBefore = avg(out), avgAfter = avg(drawn),
    bias = (g.biasUp[side] and 1 or 0) - (g.biasDown[side] and 1 or 0) })
  return { ok = true, drawn = drawn }
end
function GM.pick(m, side, cardId) -- ?? ??: ?? ??, ?? ?? ?? ????
  local g = m.g
  if g.phase ~= "pick" or g.picks[side] ~= nil then return { ok = false, reason = "phase" } end
  local c
  for _, x in ipairs(allCards(g, side)) do if x.id == cardId then c = x; break end end
  if not c then return { ok = false, reason = "bad_card" } end
  g.picks[side] = c
  ev(m, side, ("%s \u{CE74}\u{B4DC} \u{C81C}\u{CD9C} (\u{BE44}\u{ACF5}\u{AC1C})"):format(nmOf(side)), "\u{CE74}\u{B4DC} \u{C81C}\u{CD9C}: " .. cname(c), true)
  L("PICK", { game = g.no, round = g.round, side = side, card = cname(c), foePicked = g.picks[1 - side] ~= nil }, "DEBUG")
  checkBarrier(m)
  return { ok = true }
end

reveal = function(m) -- ??(tamper ?? ??) ?? ? ?? ??
  local g = m.g
  if g.phase ~= "tamper" or not g.picks[0] or not g.picks[1] then return nil end
  local a, b = g.picks[0], g.picks[1]
  local r = beats(a, b)
  local out = { round = g.round, picks = { a, b }, winner = (r == 1 and 0) or (r == -1 and 1) or nil, consumed = {}, shielded = {}, doubled = nil, gameLoser = nil, gameWinner = nil, draw = false }
  local function consume(s, c)
    if isNum(c) and g.fx[s].shield then table.insert(out.shielded, s); return end
    local sp
    for i, x in ipairs(g.special[s]) do if x.id == c.id then sp = i; break end end
    if sp then table.remove(g.special[s], sp) else g.hand[s] = filter(g.hand[s], function(x) return x.id ~= c.id end) end
    table.insert(out.consumed, s)
  end
  if r == 0 then consume(0, a); consume(1, b)
  else
    local ws = r == 1 and 0 or 1
    local ls = 1 - ws
    local lc = g.picks[ls]
    consume(ls, lc)
    if ctype(lc) ~= "N" then out.gameLoser = ls end
    if g.fx[ws].double then
      local cand = stableSort(filter(g.hand[ls], function(c) return isNum(c) and c.id ~= lc.id end), function(x, y) return y.r - x.r end)
      local hi = cand[1]
      if hi then g.hand[ls] = filter(g.hand[ls], function(c) return c.id ~= hi.id end); out.doubled = { side = ls, card = hi } end
    end
  end
  if out.gameLoser == nil then -- ?? ?? ??: ??? ???? ??, ???? ??? ??
    local empty = {}
    for s = 0, 1 do if #allCards(g, s) == 0 then table.insert(empty, s) end end
    if #empty == 2 then out.draw = true elseif #empty == 1 then out.gameLoser = empty[1] end
  end
  if out.gameLoser ~= nil then
    out.gameWinner = 1 - out.gameLoser; m.wins[out.gameWinner] += 1; g.phase = "gameover"
  elseif out.draw then g.phase = "gameover"
  else g.phase = "result" end
  g.result = out
  local parts = { ("\u{25B6} \u{ACF5}\u{AC1C}: \u{B098} %s vs \u{C0C1}\u{B300} %s \u{2192} "):format(cname(a), cname(b)) }
  if out.winner == nil then table.insert(parts, "\u{BB34}\u{C2B9}\u{BD80}(\u{B458} \u{B2E4} \u{C18C}\u{BAA8})") else table.insert(parts, ("%s \u{C2B9} (%s \u{CE74}\u{B4DC} \u{C18C}\u{BAA8})"):format(nmOf(out.winner), nmOf(1 - out.winner))) end
  if #out.shielded > 0 then table.insert(parts, " \u{B7} \u{BC29}\u{D328} \u{BC1C}\u{B3D9}: " .. table.concat(map(out.shielded, nmOf), ",")) end
  if out.doubled then table.insert(parts, (" \u{B7} \u{B354}\u{BE14} \u{B2E4}\u{C6B4}: %s\u{C758} %s \u{CD94}\u{AC00} \u{C18C}\u{BAA8}"):format(nmOf(out.doubled.side), cname(out.doubled.card))) end
  if out.gameLoser ~= nil then table.insert(parts, (" \u{2014} %s \u{AC8C}\u{C784} \u{D328}\u{BC30} \u{2192} %s \u{AC8C}\u{C784} \u{C2B9}\u{B9AC} (%d:%d)"):format(nmOf(out.gameLoser), nmOf(out.gameWinner), m.wins[0], m.wins[1]))
  elseif out.draw then table.insert(parts, " \u{2014} \u{C591}\u{CABD} \u{CE74}\u{B4DC} \u{C18C}\u{C9C4}: \u{BB34}\u{C2B9}\u{BD80} \u{AC8C}\u{C784}") end
  ev(m, nil, table.concat(parts))
  L("RESULT", { game = g.no, round = g.round, card0 = cname(a), card1 = cname(b), roundWinner = out.winner or "tie", consumed = out.consumed, shielded = out.shielded,
    doubled = out.doubled and cname(out.doubled.card) or "-", gameLoser = out.gameLoser or "-", draw = out.draw, score = m.wins[0] .. ":" .. m.wins[1] })
  if out.gameWinner ~= nil and m.wins[out.gameWinner] >= m.goal then
    m.over = true; m.winner = out.gameWinner
    L("MATCH", { event = "over", winner = m.winner, score = m.wins[0] .. ":" .. m.wins[1], games = m.gameNo })
  end
  for s = 0, 1 do if #allCards(g, s) == 0 and g.phase == "result" then L("SANITY", { msg = "empty hand without game end", side = s }, "WARN") end end
  return out
end
function GM.nextRound(m)
  local g = m.g
  if g.phase ~= "result" then return false end
  beginRound(m)
  return true
end

-- ================= AI (?? ? + ??/??? ??? ??) =================
local function pr(m, arr) return arr[floor(m.rng() * #arr) + 1] end
local function has(m, s, id)
  return not m.banned[s]:has(id) and (m.loadout[s].specialty == id or m.skills[s]:has(id) or m.skills[s]:size() < MAX_SKILLS)
end
local AI = {}
GM.AI = AI
function AI.needsAct(m, s) -- ?? ? ?? ?? ? ??? ???? (?? ??: ?? ?? ?? ??)
  local g = m.g
  if not g then return false end
  local ph = g.phase
  if ph == "prep" or ph == "review" then return not g.done[s]
  elseif ph == "pick" then return g.picks[s] == nil
  elseif ph == "tamper" then return (not g.aiTamper[s]) or (not g.done[s]) end
  return false
end
function AI.items(m, s, stage) -- ???? 1? ??? core? ??
  local g, foe = m.g, 1 - s
  local own = shuffleArr(filter(m.items[s], function(id) return not m.itemsUsed[s]:has(id) end), m.rng)
  local pk = g.picks[s]
  for _, id in ipairs(own) do
    if not checkItem(m, s, id) then
      local lowest = 99
      for _, c in ipairs(g.hand[s]) do if isNum(c) then lowest = math.min(lowest, c.r) end end
      -- ?? ?? ?? ??(?? ?? ?? ??)
      local want = {}
      want.cleanse = m.gauge[s] >= 3 and m.rng() < 0.6
      want.alibi = m.gauge[s] >= 2 and m.rng() < 0.5
      want.frame = m.gauge[foe] >= 2 and m.rng() < 0.25
      want.radar = m.detectsLeft[s] <= 1 and m.rng() < 0.3
      want.scout = stage == "pick" and not g.scout[s] and m.rng() < 0.35
      want.boost = (stage == "pick" or stage == "review") and lowest <= 4 and m.rng() < 0.4
      want.shield = stage == "tamper" and pk ~= nil and isNum(pk) and m.rng() < 0.35
      want.double = stage == "tamper" and pk ~= nil and isNum(pk) and pk.r >= 6 and m.rng() < 0.45
      if want[id] then GM.useItem(m, s, id); return end
    end
  end
end
function AI.prepare(m, s) -- ?? ? ?? ??
  for _, id in ipairs({ "bias_self", "bias_foe" }) do
    if has(m, s, id) and m.rng() < 0.7 then GM.useCheat(m, s, id) end
  end
  if m.rng() < 0.12 then GM.fakeAction(m, s) end
  AI.items(m, s, "prep")
  GM.confirm(m, s)
end
function AI.turn(m, s) -- ?? ? (???) ? ??? ? ?? (??? ?? ??)
  local g, foe = m.g, 1 - s
  local nums = filter(g.hand[s], isNum)
  if g.exchangeLeft[s] == 0 and has(m, s, "extra_exchange") and #filter(nums, function(c) return c.r <= 3 end) >= 2 and m.rng() < 0.5 then GM.useCheat(m, s, "extra_exchange") end
  if g.exchangeLeft[s] > 0 and g.round <= 2 then
    local low = slice(stableSort(filter(nums, function(c) return c.r <= 3 end), function(a, b) return a.r - b.r end), 1, 3)
    if #low >= 2 and m.rng() < 0.7 then GM.exchange(m, s, map(low, function(c) return c.id end)) end
  end
  if g.picks[foe] ~= nil and has(m, s, "peek_hand") and m.rng() < 0.4 then GM.useCheat(m, s, "peek_hand") end
  if has(m, s, "peek_exch") and m.rng() < 0.4 then GM.useCheat(m, s, "peek_exch") end
  AI.items(m, s, "pick")
  local n2 = filter(g.hand[s], isNum)
  local card
  if #n2 == 0 then card = pr(m, g.special[s])
  elseif #g.special[s] > 0 and m.rng() < 0.1 then card = pr(m, g.special[s])
  else
    local sum = 0
    for _, c in ipairs(n2) do sum += c.r end
    local t = m.rng() * sum
    local i = 1
    while i < #n2 do
      t -= n2[i].r
      if t <= 0 then break end
      i += 1
    end
    card = n2[i]
  end
  if m.rng() < 0.1 then GM.fakeAction(m, s) end
  GM.pick(m, s, card.id)
end
function AI.tamper(m, s) -- ?? ?? ?, ?? ?
  local g = m.g
  if has(m, s, "peek_hand") and m.rng() < 0.25 then GM.useCheat(m, s, "peek_hand") end
  -- ?? ??? ????, ???(??? ?? ??)? ? ???? ??? ???? (?? ? ??? ??)
  if has(m, s, "swap") and g.picks[s].r == "A" and m.rng() < 0.8 then
    local nums = stableSort(filter(g.hand[s], isNum), function(a, b) return a.r - b.r end)
    if #nums > 0 then GM.useCheat(m, s, "swap", nums[floor(#nums / 2) + 1].id) end
  end
  AI.items(m, s, "tamper")
end
function AI.window(m, s) -- review/tamper ??: ?? ??? ????? ?? ?? ? ??? ?? ? ?? ??
  local g = m.g
  if g.done[s] then return end
  local vis = filter(visibleFoeActs(m, s), function(a) return not a.aiSeen end)
  for _, a in ipairs(vis) do a.aiSeen = true end
  local foe = 1 - s
  if #vis > 0 then
    if not canAccuse(m, s) and m.rng() < 0.85 then
      local cat = pr(m, vis).cat
      local cands = filter(CHEAT_IDS, function(id) return CHEATS[id].cat == cat and not m.banned[foe]:has(id) end)
      if #cands > 0 then GM.accuse(m, s, pr(m, cands)) end
    end
  elseif g.phase == "tamper" and not g.aiBlindTried[s] then
    g.aiBlindTried[s] = true
    if not canAccuse(m, s) and not m.blindUsed[s] and g.round >= 3 and m.rng() < 0.08 then
      local cands = filter(CHEAT_IDS, function(id) return not m.banned[foe]:has(id) end)
      if #cands > 0 then GM.accuse(m, s, pr(m, cands)) end
    end
  end
  GM.confirm(m, s)
end
function AI.act(m, s)
  local g = m.g
  if not AI.needsAct(m, s) then return false end
  if g.phase == "prep" then AI.prepare(m, s)
  elseif g.phase == "review" then AI.items(m, s, "review"); AI.window(m, s)
  elseif g.phase == "pick" then AI.turn(m, s)
  elseif g.phase == "tamper" then
    if not g.aiTamper[s] then g.aiTamper[s] = true; AI.tamper(m, s) end
    AI.window(m, s)
  end
  return true
end
function AI.randomLoadout(m) return { specialty = CHEAT_IDS[floor(m.rng() * #CHEAT_IDS) + 1] } end
function AI.chooseItems(m) return slice(shuffleArr(table.clone(ITEM_IDS), m.rng), 1, ITEM_SLOTS) end
function AI.guessCoin(m) return m.rng() < 0.5 and "H" or "T" end
function AI.chooseOrder(m, s) return GM.chooseOrder(m, s, m.rng() < 0.5) end

-- ================= ?: ??(side) ???? ??? ??? ??? ??? (RemoteEvent ? ??) =================
-- ??: ?? ??(?? ????? ????? ??????? ??? ??)? ?? ???? ???. ?? ???, ??? 1??(RemoteEvent ??? ??).
local function cardView(c) return { id = c.id, r = c.r, s = c.s } end
local function reasonMap(ids, fn) local t = {}; for _, id in ipairs(ids) do t[id] = fn(id) or false end; return t end
function GM.viewFor(m, side, extra)
  local foe = 1 - side
  local v = {
    version = VERSION, stage = m.stage, seed = m.seed, goal = m.goal, handSize = m.handSize, over = m.over, winner = m.winner ~= nil and (m.winner == side and "me" or "foe") or nil,
    coin = m.coin, coinWinner = m.coinWinner ~= nil and (m.coinWinner == side and "me" or "foe") or nil, first = m.first ~= nil and (m.first == side and "me" or "foe") or nil,
    wins = { me = m.wins[side], foe = m.wins[foe] }, gauge = { me = m.gauge[side], foe = m.gauge[foe] }, detects = { me = m.detectsLeft[side], foe = m.detectsLeft[foe] },
    blindUsed = m.blindUsed[side], specialty = m.loadout[side].specialty,
    skills = { me = m.skills[side]:list(), foeCount = m.skills[foe]:size() },
    banned = { me = m.banned[side]:list(), foe = m.banned[foe]:list() },
    items = { me = map(m.items[side], function(id) return { id = id, used = m.itemsUsed[side]:has(id) } end), foeLeft = #filter(m.items[foe], function(id) return not m.itemsUsed[foe]:has(id) end) },
    notice = extra and extra.notice or "",
  }
  -- ??: ? ??? priv, ?? ??? pub(??? ? null), ???? pub
  local feed = {}
  local from = math.max(1, #m.feed - 159)
  for i = from, #m.feed do
    local e = m.feed[i]
    local text
    if e.side == side then text = e.priv else text = e.pub end
    if text ~= nil then table.insert(feed, { side = e.side == nil and "sys" or (e.side == side and "me" or "foe"), text = text }) end
  end
  v.feed = feed
  local g = m.g
  if g then
    local picked = g.picks[side]
    local showFoe = g.phase == "result" or g.phase == "gameover"
    local mine = allCards(g, side)
    local known = {}
    for _, c in ipairs(allCards(g, foe)) do if g.known[side]:has(c.id) then table.insert(known, cardView(c)) end end
    local pending = {}
    for _, a in ipairs(visibleFoeActs(m, side)) do if not a.prompted then table.insert(pending, { cat = a.cat, round = a.round, action = CAT[a.cat].action }) end end
    local shown = map(visibleFoeActs(m, side), function(a) return { cat = a.cat, round = a.round, action = CAT[a.cat].action } end)
    local res
    if g.result and showFoe then
      local r = g.result
      local rel = function(s) -- nil(???/??)? nil ???, ??? ? ?? "me"/"foe"
        if s == nil then return nil end
        return s == side and "me" or "foe"
      end
      res = { winner = rel(r.winner), gameWinner = rel(r.gameWinner), gameLoser = rel(r.gameLoser), draw = r.draw,
        shielded = map(r.shielded, rel), doubled = r.doubled and { side = rel(r.doubled.side), card = cardView(r.doubled.card) } or nil,
        myCard = cardView(r.picks[side + 1]), foeCard = cardView(r.picks[foe + 1]) }
    end
    local canAcc = canAccuse(m, side)
    v.game = {
      no = g.no, round = g.round, phase = g.phase, first = g.first == side and "me" or "foe", done = { me = g.done[side], foe = g.done[foe] },
      exchangeLeft = g.exchangeLeft[side], hand = map(mine, cardView), pick = picked and cardView(picked) or nil, foePicked = g.picks[foe] ~= nil,
      foePick = (showFoe and g.picks[foe]) and cardView(g.picks[foe]) or nil, foeCount = #allCards(g, foe), known = known,
      scout = g.scout[side], shown = shown, pending = pending, result = res, canFake = canFake(m, side), accuseWhy = canAcc, blindMode = #visibleFoeActs(m, side) == 0,
      cheatWhy = reasonMap(CHEAT_IDS, function(id) return checkCheat(m, side, id) end), itemWhy = reasonMap(m.items[side], function(id) return checkItem(m, side, id) end),
      swapWhy = checkCheat(m, side, "swap"),
    }
  end
  return v
end

return GM
