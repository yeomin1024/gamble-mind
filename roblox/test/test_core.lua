-- 코어 시뮬레이션 (Luau): AI vs AI N매치, 교착/불변식/통계. 웹 test_core.js 와 같은 점검. 실행: luau test_core.lua -a 500
local GM = require("../src/shared/GambleCore")
GM.Logger.setLevel("OFF")
local a1 = ...
local N = tonumber(a1) or 500
local errs, stuck = {}, 0
local st = { matches = 0, games = 0, rounds = 0, draws = 0, itemUses = {} }
local t0 = os.clock()
local function err(m) if #errs < 10 then table.insert(errs, m) end end
for i = 0, N - 1 do
  local seed = 1000 + i
  local tmp = { rng = GM.mulberry32(bit32.bxor(seed, 0x9e3779b9)) }
  local m = GM.createMatch({ seed = seed, handSize = 3 + (i % 6), loadouts = GM.pair(GM.AI.randomLoadout(tmp), GM.AI.randomLoadout(tmp)), items = GM.pair(GM.AI.chooseItems(tmp), GM.AI.chooseItems(tmp)) })
  if not GM.tossCoin(m, GM.AI.guessCoin(m)).ok then err("toss") end
  GM.AI.chooseOrder(m, m.coinWinner)
  if m.stage ~= "play" then err("stage") end
  GM.startGame(m)
  local steps = 0
  while not m.over and steps < 20000 do
    steps += 1
    local g = m.g
    if g.phase == "result" then GM.nextRound(m); st.rounds += 1
    elseif g.phase == "gameover" then
      if g.result.draw then st.draws += 1 end
      st.games += 1; GM.startGame(m)
    else
      local acted = false
      for s = 0, 1 do if GM.AI.act(m, s) then acted = true end end
      if not acted then stuck += 1; err("stuck seed=" .. seed .. " phase=" .. g.phase); break end
    end
    for s = 0, 1 do
      if m.gauge[s] < 1 or m.gauge[s] > 5 then err("gauge") end
      if m.detectsLeft[s] < 0 then err("detects") end
      if m.skills[s]:size() > GM.MAX_SKILLS then err("skills") end
      if m.itemsUsed[s]:size() > 2 then err("items") end
      local seen = {}
      for _, c in ipairs(m.g.hand[s]) do if seen[c.id] then err("dupcard") end; seen[c.id] = true end
    end
  end
  if steps >= 20000 then err("runaway seed=" .. seed) end
  st.matches += 1
  for s = 0, 1 do for _, id in ipairs(m.itemsUsed[s]:list()) do st.itemUses[id] = (st.itemUses[id] or 0) + 1 end end
end
print(("test_core: N=%d stuck=%d errors=%d seconds=%.2f matches=%d games=%d rounds=%d draws=%d"):format(N, stuck, #errs, os.clock() - t0, st.matches, st.games, st.rounds, st.draws))
local ids = {}
for id in pairs(st.itemUses) do table.insert(ids, id) end
table.sort(ids)
local parts = {}
for _, id in ipairs(ids) do table.insert(parts, id .. "=" .. st.itemUses[id]) end
print("  itemUses: " .. table.concat(parts, " "))
for _, e in ipairs(errs) do print("  ERR " .. e) end
if #errs > 0 then error("test_core failed") end
