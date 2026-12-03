import type { Dept } from './types';

/* Chapters 5 and 6: the bosses (read them with arithmetic, tune a build, simulate luck, spot a pattern) and the cartridge bay,
   where the learner stops following the course and ships a whole game of their own. Parts marked `free` are checked by rules, not by one answer. */

const HERO = '{"name": "Mote", "hp": 30, "attack": 6, "defense": 2, "look": {"arms": 3, "legs": 2, "tint": "ok"}}';
const TYRANT = '{"name": "Tyrant", "hp": 60, "attack": 8, "defense": 3, "look": {"arms": 3, "legs": 3, "tint": "bad"}}';
const FIGHT = 'def fight(a, b):\n    ha, hb = a["hp"], b["hp"]\n    while True:\n        hb -= max(1, a["attack"] - b["defense"])\n        if hb <= 0:\n            return a["name"]\n        ha -= max(1, b["attack"] - a["defense"])\n        if ha <= 0:\n            return b["name"]\n';
const LOOK_OK = 'all(1 <= f["look"]["arms"] <= 3 and 1 <= f["look"]["legs"] <= 3 and f["look"]["tint"] in ("bone", "ok", "warn", "bad", "fog") for f in GAME["fighters"])';
const UNIQUE = 'len({f["name"] for f in GAME["fighters"]}) == len(GAME["fighters"])';
const ROSTER4 = 'GAME = {\n    "title": "Brine Brawl",\n    "fighters": [\n        {"name": "Mote", "hp": 36, "attack": 6, "defense": 2, "look": {"arms": 3, "legs": 2, "tint": "ok"}},\n        {"name": "Rust", "hp": 39, "attack": 6, "defense": 0, "look": {"arms": 2, "legs": 3, "tint": "bad"}},\n        {"name": "Kelp", "hp": 27, "attack": 5, "defense": 4, "look": {"arms": 1, "legs": 2, "tint": "fog"}},\n        {"name": "Spark", "hp": 21, "attack": 9, "defense": 0, "look": {"arms": 3, "legs": 1, "tint": "warn"}, "rage": 3},\n    ],\n}\n';

export const PIT_C: Dept[] = [
  {
    id: 'lords', name: 'Pit Lords', job: 'Bosses. Beat each one with arithmetic before you swing.',
    awake: 'The throne room goes quiet. Every lord has been read, measured and out-thought.',
    levels: [
      {
        id: 'lords-1', title: 'Read the Boss', concept: 'numbers', d: 1000, bubble: { icon: 'eye', text: 'Count before you swing.' },
        task: 'A boss is a fight you can solve on paper. If it takes you 5 hits to drop the boss and it takes the boss 7 hits to drop you, you win, and no simulation is needed.\n\nturns_to_kill(hp, per_hit) is the number of hits needed, rounded up (40 hp at 7 a hit is 6 hits). can_win(me, boss): both hit with max(1, attack - defense), me first. You win when your hits needed are at most the boss\'s hits needed.',
        starter: `import math\n\nhero = ${HERO}\nboss = ${TYRANT}\n\ndef turns_to_kill(hp, per_hit):\n    pass\n\ndef can_win(me, boss):\n    pass\n`,
        solution: `import math\n\nhero = ${HERO}\nboss = ${TYRANT}\n\ndef turns_to_kill(hp, per_hit):\n    return math.ceil(hp / per_hit)\n\ndef can_win(me, boss):\n    mine = max(1, me["attack"] - boss["defense"])\n    theirs = max(1, boss["attack"] - me["defense"])\n    return turns_to_kill(boss["hp"], mine) <= turns_to_kill(me["hp"], theirs)\n`,
        checks: [['40 hp at 7', 'turns_to_kill(40, 7)'], ['40 hp at 8', 'turns_to_kill(40, 8)'], ['one hit', 'turns_to_kill(1, 5)'], ['Mote vs Tyrant', `can_win(${HERO}, ${TYRANT})`], ['a stronger hero', `can_win({"name": "Big", "hp": 80, "attack": 12, "defense": 4}, ${TYRANT})`], ['a tie goes to the first striker', 'can_win({"name": "A", "hp": 10, "attack": 5, "defense": 0}, {"name": "B", "hp": 10, "attack": 5, "defense": 0})']],
        bout: '__bout(hero, boss)',
        hints: ['math.ceil rounds up. hp / per_hit gives a decimal.', 'Work out each side\'s hit first, then each side\'s turns, then compare.', 'return turns_to_kill(boss["hp"], mine) <= turns_to_kill(me["hp"], theirs)'],
        tip: 'Before simulating anything, ask whether arithmetic answers it. Rounding up with math.ceil turns "how many hits" into one line.',
      },
      {
        id: 'lords-2', title: 'Tune the Build', concept: 'search', d: 1050, bubble: { icon: 'target', text: 'Spend every point.' },
        task: 'Mote has 30 hp, base attack 3 and base defense 0, plus some build points to spend. Each point buys +1 attack or +1 defense. The boss is fixed, and sim(me, boss) is given: it returns the hp Mote has left after the fight, or 0 if he loses.\n\nWrite best_split(points). Try every way to split the points (attack from 0 up to points, the rest into defense) and return the tuple (attack points, defense points) that leaves the most hp. If two splits tie, keep the first one you found.',
        starter: 'BOSS = {"name": "Tyrant", "hp": 60, "attack": 8, "defense": 3}\n\ndef sim(me, boss):\n    h, b = me["hp"], boss["hp"]\n    dm = max(1, me["attack"] - boss["defense"])\n    db = max(1, boss["attack"] - me["defense"])\n    while True:\n        b -= dm\n        if b <= 0:\n            return h\n        h -= db\n        if h <= 0:\n            return 0\n\ndef best_split(points):\n    pass\n\na, d = best_split(12) or (0, 12)\nhero = {"name": "Mote", "hp": 30, "attack": 3 + a, "defense": d, "look": {"arms": 3, "legs": 2, "tint": "ok"}}\n',
        solution: 'BOSS = {"name": "Tyrant", "hp": 60, "attack": 8, "defense": 3}\n\ndef sim(me, boss):\n    h, b = me["hp"], boss["hp"]\n    dm = max(1, me["attack"] - boss["defense"])\n    db = max(1, boss["attack"] - me["defense"])\n    while True:\n        b -= dm\n        if b <= 0:\n            return h\n        h -= db\n        if h <= 0:\n            return 0\n\ndef best_split(points):\n    best, best_hp = (0, points), -1\n    for atk in range(points + 1):\n        hero = {"name": "Mote", "hp": 30, "attack": 3 + atk, "defense": points - atk}\n        left = sim(hero, BOSS)\n        if left > best_hp:\n            best, best_hp = (atk, points - atk), left\n    return best\n\na, d = best_split(12) or (0, 12)\nhero = {"name": "Mote", "hp": 30, "attack": 3 + a, "defense": d, "look": {"arms": 3, "legs": 2, "tint": "ok"}}\n',
        checks: [['0 points', 'best_split(0)'], ['6 points', 'best_split(6)'], ['12 points', 'best_split(12)'], ['20 points', 'best_split(20)'], ['30 points', 'best_split(30)']],
        bout: '__bout(hero, dict(BOSS))',
        hints: ['A for loop over range(points + 1) walks every attack choice.', 'Build a hero dict for each split, run sim, and remember the best so far.', 'Only replace the best when left is strictly greater, so ties keep the first split.'],
        tip: 'When the search space is small, try everything. Brute force you can trust beats clever code you cannot check.',
      },
      {
        id: 'lords-3', title: 'Seeded Luck', concept: 'gt-evolution', d: 1100, bubble: { icon: 'sparkle', text: 'Roll it a thousand times.' },
        task: 'Crits add luck, and luck needs a seed so a fight can be replayed. random.Random(seed) makes a private dice-roller that repeats itself.\n\ncrit_fight(a, b, rng): a strikes first, then they alternate, with damage max(1, attack - defense). Before applying each hit call rng.random() once: below 0.25 is a crit and doubles that hit. Return the winner\'s name.\n\nwin_rate(a, b, trials, seed): make one rng = random.Random(seed), run trials fights sharing it, and return a\'s wins divided by trials, rounded to 2 places.',
        starter: 'import random\n\ndef crit_fight(a, b, rng):\n    ha, hb = a["hp"], b["hp"]\n    # one rng.random() per hit, before the damage is applied\n\ndef win_rate(a, b, trials, seed):\n    pass\n',
        solution: 'import random\n\ndef crit_fight(a, b, rng):\n    ha, hb = a["hp"], b["hp"]\n    while True:\n        n = max(1, a["attack"] - b["defense"])\n        if rng.random() < 0.25:\n            n *= 2\n        hb -= n\n        if hb <= 0:\n            return a["name"]\n        n = max(1, b["attack"] - a["defense"])\n        if rng.random() < 0.25:\n            n *= 2\n        ha -= n\n        if ha <= 0:\n            return b["name"]\n\ndef win_rate(a, b, trials, seed):\n    rng = random.Random(seed)\n    wins = sum(1 for _ in range(trials) if crit_fight(a, b, rng) == a["name"])\n    return round(wins / trials, 2)\n',
        checks: [['one fight', 'crit_fight({"name": "A", "hp": 20, "attack": 5, "defense": 1}, {"name": "B", "hp": 20, "attack": 5, "defense": 1}, random.Random(5))'], ['A first, seed 1', 'win_rate({"name": "A", "hp": 20, "attack": 5, "defense": 1}, {"name": "B", "hp": 20, "attack": 5, "defense": 1}, 400, 1)'], ['A first, seed 2', 'win_rate({"name": "A", "hp": 20, "attack": 5, "defense": 1}, {"name": "B", "hp": 20, "attack": 5, "defense": 1}, 400, 2)'], ['B first', 'win_rate({"name": "B", "hp": 20, "attack": 5, "defense": 1}, {"name": "A", "hp": 20, "attack": 5, "defense": 1}, 400, 1)'], ['a mismatch', 'win_rate({"name": "Glass", "hp": 10, "attack": 12, "defense": 0}, {"name": "Wall", "hp": 40, "attack": 3, "defense": 4}, 300, 7)']],
        hints: ['Call rng.random() once per hit and compare it with 0.25.', 'If it is a crit, multiply that hit by 2, then subtract it.', 'win_rate makes one Random(seed) and passes it into every crit_fight.'],
        tip: 'Seed your randomness in tests and sims. The same seed gives the same story, so you can debug luck.',
      },
      {
        id: 'lords-4', title: 'Counter Pattern', concept: 'gt-repeated', d: 1150, bubble: { icon: 'search', text: 'Bosses repeat themselves.' },
        task: 'Every boss runs a pattern: a short list of moves it repeats forever. COUNTER says what beats each move.\n\nplan(pattern, rounds) returns the counters for that many rounds, cycling through the pattern. spot_pattern(history) returns the shortest prefix that, repeated, produces the whole history (an empty history gives []). predict(history, n) returns the boss\'s next n moves, continuing its pattern.',
        starter: 'COUNTER = {"jab": "block", "guard": "sweep", "fireball": "dash", "sweep": "hop"}\n\ndef plan(pattern, rounds):\n    pass\n\ndef spot_pattern(history):\n    pass\n\ndef predict(history, n):\n    pass\n',
        solution: 'COUNTER = {"jab": "block", "guard": "sweep", "fireball": "dash", "sweep": "hop"}\n\ndef plan(pattern, rounds):\n    return [COUNTER[pattern[i % len(pattern)]] for i in range(rounds)]\n\ndef spot_pattern(history):\n    for p in range(1, len(history) + 1):\n        if all(history[i] == history[i % p] for i in range(len(history))):\n            return history[:p]\n    return []\n\ndef predict(history, n):\n    pat = spot_pattern(history)\n    return [pat[(len(history) + k) % len(pat)] for k in range(n)]\n',
        checks: [['plan five rounds', 'plan(["jab", "guard", "fireball"], 5)'], ['plan one move', 'plan(["sweep"], 3)'], ['spot a pair', 'spot_pattern(["jab", "guard", "jab", "guard", "jab"])'], ['spot one move', 'spot_pattern(["jab", "jab", "jab"])'], ['no repeat yet', 'spot_pattern(["jab", "guard", "fireball"])'], ['empty', 'spot_pattern([])'], ['predict', 'predict(["jab", "guard", "jab", "guard", "jab"], 3)']],
        hints: ['Index with i % len(pattern) to cycle through a list.', 'Try each period p from 1 up. The first p where every item matches history[i % p] wins.', 'predict starts where the history ended: pat[(len(history) + k) % len(pat)]'],
        tip: 'Modulo is how a repeating pattern is stored. Spotting a boss pattern is a search over short period lengths.',
      },
    ],
  },
  {
    id: 'cart', name: 'Cartridge Bay', job: 'Your own game. No more tasks, only a spec and your design.',
    awake: 'The cartridge clicks home. The screen lights with a game you designed, wrote and balanced yourself.',
    levels: [
      {
        id: 'cart-1', title: 'Blueprint', concept: 'dicts', d: 1180, free: true, bubble: { icon: 'book', text: 'Design before code.' },
        task: 'From here the course steps back. Every game is data first. Design your own roster in a dict called GAME: a "title" (not empty) and a list "fighters" with at least 3 fighters.\n\nEach fighter is a dict with a unique "name", an hp above 0, an attack above 0, a defense of 0 or more, and a "look" with arms (1 to 3), legs (1 to 3) and a tint from "bone", "ok", "warn", "bad" or "fog". Make them your own. Run it to see the first two meet.',
        starter: 'GAME = {\n    "title": "",\n    "fighters": [],\n}\n# add 3 or more fighters of your own design\n',
        solution: ROSTER4,
        checks: [['has a title', 'bool(GAME["title"])'], ['three or more fighters', 'len(GAME["fighters"]) >= 3'], ['unique names', UNIQUE], ['sane stats', 'all(f["hp"] > 0 and f["attack"] > 0 and f["defense"] >= 0 for f in GAME["fighters"])'], ['valid looks', LOOK_OK], ['at least one fighter', 'len(GAME["fighters"]) > 0']],
        bout: '__bout(GAME["fighters"][0], GAME["fighters"][1])',
        hints: ['Each fighter is a dict like the hero you built in the Rig Shop.', 'The list goes inside GAME["fighters"], separated by commas.', 'Give each fighter a different name, and keep every look value in range.'],
        tip: 'Design is a spec you can check. If you can write the rules as true or false tests, you can find mistakes early.',
      },
      {
        id: 'cart-2', title: 'Tournament', concept: 'sorting', d: 1220, bubble: { icon: 'swap', text: 'Everyone fights everyone.' },
        task: 'A game needs a league. play(game) runs a round robin: every pair of fighters meets exactly once, the one listed first strikes first, using fight() below. Return the standings: a list of (name, wins) tuples, most wins first, ties broken by name from A to Z. Every fighter appears, even with 0 wins.\n\nitertools.combinations(list, 2) gives every pair once.',
        starter: `import itertools\n\n${FIGHT}\ndef play(game):\n    pass\n`,
        solution: `import itertools\n\n${FIGHT}\ndef play(game):\n    wins = {f["name"]: 0 for f in game["fighters"]}\n    for a, b in itertools.combinations(game["fighters"], 2):\n        wins[fight(a, b)] += 1\n    return sorted(wins.items(), key=lambda kv: (-kv[1], kv[0]))\n`,
        checks: [['three fighters', 'play({"fighters": [{"name": "P", "hp": 20, "attack": 6, "defense": 1}, {"name": "Q", "hp": 30, "attack": 4, "defense": 2}, {"name": "R", "hp": 12, "attack": 9, "defense": 0}]})'], ['order decides ties', 'play({"fighters": [{"name": "X", "hp": 9, "attack": 3, "defense": 0}, {"name": "W", "hp": 9, "attack": 3, "defense": 0}]})'], ['one fighter', 'play({"fighters": [{"name": "Solo", "hp": 5, "attack": 1, "defense": 0}]})'], ['four fighters', 'play({"fighters": [{"name": "A", "hp": 10, "attack": 5, "defense": 0}, {"name": "B", "hp": 20, "attack": 3, "defense": 1}, {"name": "C", "hp": 15, "attack": 4, "defense": 2}, {"name": "D", "hp": 8, "attack": 8, "defense": 0}]})']],
        hints: ['Start a dict of wins with every name at 0.', 'for a, b in itertools.combinations(game["fighters"], 2): add one win to fight(a, b).', 'sorted(wins.items(), key=lambda kv: (-kv[1], kv[0]))'],
        tip: 'A sort key can be a tuple. (-wins, name) sorts wins high to low, then names A to Z, in one pass.',
      },
      {
        id: 'cart-3', title: 'Save File', concept: 'text', d: 1260, bubble: { icon: 'keyboard', text: 'Keep the game.' },
        task: 'Games need to be saved. JSON turns a dict into text and back, so a game can live in a file. Write save(game) that returns the JSON text of the game with keys sorted (json.dumps with sort_keys=True), and load(text) that turns the text back into a dict.\n\nAlso write roster_names(text): read a saved game and return the list of fighter names in the order they appear.',
        starter: 'import json\n\ndef save(game):\n    pass\n\ndef load(text):\n    pass\n\ndef roster_names(text):\n    pass\n',
        solution: 'import json\n\ndef save(game):\n    return json.dumps(game, sort_keys=True)\n\ndef load(text):\n    return json.loads(text)\n\ndef roster_names(text):\n    return [f["name"] for f in load(text)["fighters"]]\n',
        checks: [['keys sorted', 'save({"b": 1, "a": 2})'], ['round trip', 'load(save({"title": "T", "fighters": [{"name": "A", "hp": 3}]})) == {"title": "T", "fighters": [{"name": "A", "hp": 3}]}'], ['load gives a dict', 'type(load(\'{"x": 1}\')).__name__'], ['names in order', 'roster_names(save({"title": "T", "fighters": [{"name": "Z"}, {"name": "A"}]}))']],
        hints: ['json.dumps(game, sort_keys=True) is the whole of save.', 'json.loads(text) is the whole of load.', 'roster_names loads the text, then reads the name of each fighter.'],
        tip: 'Save in a plain text format. You can read it, diff it, and fix it by hand when something breaks.',
      },
      {
        id: 'cart-4', title: 'Your Game', concept: 'gt-mechanism', d: 1300, free: true, bubble: { icon: 'sparkle', text: 'Now it is yours.' },
        task: 'The last part has no recipe. Ship a small fighting game of your own, in one file: a GAME with at least 4 fighters (unique names, sane stats, valid looks), a play(game) that returns standings as (name, wins), and save(game) with load(text) so it can be kept.\n\nThen balance it, the way a designer would. No fighter may win every match, and no fighter may lose every match. At least one fighter needs a special: an extra key such as "rage", "spell" or "combo" that your fight code reads. Tune the numbers until the checks go green, then press Run and watch your own game play out.',
        starter: 'import itertools\nimport json\n\nGAME = {\n    "title": "",\n    "fighters": [],\n}\n\n# 1. design the fighters (4 or more, with at least one special)\n# 2. write fight(a, b) with your own rules, then play(game) as a round robin\n# 3. write save(game) and load(text)\n# 4. balance: nobody wins every match, nobody loses every match\n',
        solution: `import itertools\nimport json\n\n${ROSTER4}\ndef fight(a, b):\n    ha, hb = a["hp"], b["hp"]\n    while True:\n        hb -= max(1, a["attack"] - b["defense"] + a.get("rage", 0))\n        if hb <= 0:\n            return a["name"]\n        ha -= max(1, b["attack"] - a["defense"] + b.get("rage", 0))\n        if ha <= 0:\n            return b["name"]\n\ndef play(game):\n    wins = {f["name"]: 0 for f in game["fighters"]}\n    for a, b in itertools.combinations(game["fighters"], 2):\n        wins[fight(a, b)] += 1\n    return sorted(wins.items(), key=lambda kv: (-kv[1], kv[0]))\n\ndef save(game):\n    return json.dumps(game, sort_keys=True)\n\ndef load(text):\n    return json.loads(text)\n`,
        checks: [['four or more fighters', 'len(GAME["fighters"]) >= 4'], ['unique names', UNIQUE], ['valid looks', LOOK_OK], ['a special exists', 'any("rage" in f or "spell" in f or "combo" in f for f in GAME["fighters"])'], ['play gives standings', 'len(play(GAME)) == len(GAME["fighters"])'], ['nobody sweeps', 'max(w for _, w in play(GAME)) < len(GAME["fighters"]) - 1'], ['nobody is hopeless', 'min(w for _, w in play(GAME)) >= 1'], ['it saves and loads', 'load(save(GAME)) == GAME']],
        bout: '__bout(GAME["fighters"][0], GAME["fighters"][1])',
        hints: ['Copy the shape of what you built in the earlier parts. This is the same code, put together.', 'If one fighter wins everything, lower its attack or hp. If one wins nothing, raise it a little.', 'A special can be as small as "rage": 2 that adds to damage inside your fight function.'],
        tip: 'You can now design, code, test, balance and save a game on your own. Everything harder is the same moves, bigger.',
      },
    ],
  },
];
