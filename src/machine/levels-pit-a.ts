import type { Dept } from './types';

/* Episode 2, The Pit. Chapters 1 and 2: the rig (a fighter is data) and the ring (the rules are functions).
   Parts that set `bout` replay the learner's own fighters on the stage: the referee in referee.ts runs after their code. */

const HERO = '{"name": "Mote", "hp": 30, "attack": 6, "defense": 2}';
const RIVAL = '{"name": "Rust", "hp": 24, "attack": 5, "defense": 2}';

export const PIT_A: Dept[] = [
  {
    id: 'rig', name: 'Rig Shop', job: 'Build. A fighter starts as a handful of named numbers.',
    awake: 'The bench lamp clicks on. A small pixel rig stands up, stretches its arms, and waits for a rival.',
    levels: [
      {
        id: 'rig-1', title: 'Blank Frame', concept: 'output', d: 430, bubble: { icon: 'wrench', text: 'Give it numbers.' },
        task: 'A fighter is only data. A dict is a box of named values: {"hp": 30} has one entry, the key hp and the value 30. You read it back with hero["hp"].\n\nBuild the dict hero with four entries: name "Mote", hp 30, attack 6 and defense 2. Run it and your hero steps into the Pit.',
        starter: 'hero = {"name": "Mote"}\n# add hp, attack and defense to the dict\n',
        solution: `hero = ${HERO}\n`,
        checks: [['hero name', 'hero["name"]'], ['hero hp', 'hero["hp"]'], ['hero attack', 'hero["attack"]'], ['hero defense', 'hero["defense"]']],
        bout: '__bout(hero, __dummy())',
        hints: ['Entries are written key: value and separated by commas.', 'Numbers need no quotes. Only text does.', 'hero = {"name": "Mote", "hp": 30, "attack": 6, "defense": 2}'],
        tip: 'Data first, rules later. A character is a dict now, and it can become a class later without changing what it means.',
      },
      {
        id: 'rig-2', title: 'Limbs', concept: 'dicts', d: 450, bubble: { icon: 'eye', text: 'Arms. Legs. A glow.' },
        task: 'Dicts can hold dicts. Give the hero a look, which says how the pixel body is drawn: arms and legs are lengths from 1 to 3, and tint is one of "bone", "ok", "warn", "bad" or "fog".\n\nAdd hero["look"] = a dict with arms 3, legs 2 and tint "ok". Only the hands and feet of your fighter will move, so long arms mean long punches.',
        starter: `hero = ${HERO}\n# add a look: arms 3, legs 2, tint "ok"\n`,
        solution: `hero = ${HERO}\nhero["look"] = {"arms": 3, "legs": 2, "tint": "ok"}\n`,
        checks: [['look arms', 'hero["look"]["arms"]'], ['look legs', 'hero["look"]["legs"]'], ['look tint', 'hero["look"]["tint"]'], ['stats kept', 'hero["hp"]']],
        bout: '__bout(hero, __dummy())',
        hints: ['Assign to a new key: hero["look"] = ...', 'The value is itself a dict with three entries.', 'hero["look"] = {"arms": 3, "legs": 2, "tint": "ok"}'],
        tip: 'Nested dicts read left to right: hero["look"]["arms"] means the look of the hero, then its arms.',
      },
      {
        id: 'rig-3', title: 'Stat Sheet', concept: 'strings', d: 480, bubble: { icon: 'book', text: 'One tidy line.' },
        task: 'A function is a named recipe. sheet(h) gets a fighter and returns text. Return it, do not print it, so other code can reuse it.\n\nsheet must return exactly: Mote: HP 30, ATK 6, DEF 2 (name, then hp, attack and defense of the fighter it was given). An f-string such as f"{h[\'name\']}" can read a dict value.',
        starter: `hero = ${HERO}\nhero["look"] = {"arms": 3, "legs": 2, "tint": "ok"}\n\ndef sheet(h):\n    pass\n`,
        solution: `hero = ${HERO}\nhero["look"] = {"arms": 3, "legs": 2, "tint": "ok"}\n\ndef sheet(h):\n    return f"{h['name']}: HP {h['hp']}, ATK {h['attack']}, DEF {h['defense']}"\n`,
        checks: [['sheet(hero)', 'sheet(hero)'], ['sheet(Rust)', `sheet(${RIVAL})`], ['sheet(Sandbag)', 'sheet({"name": "Sandbag", "hp": 24, "attack": 3, "defense": 1})']],
        bout: '__bout(hero, __dummy())',
        hints: ['Start with return f"..." and put the dict reads in curly braces.', 'Use single quotes inside a double quoted f-string: {h[\'hp\']}.', 'return f"{h[\'name\']}: HP {h[\'hp\']}, ATK {h[\'attack\']}, DEF {h[\'defense\']}"'],
        tip: 'Return values, then print them where you need to. A function that returns can be tested. One that prints cannot.',
      },
      {
        id: 'rig-4', title: 'Point Budget', concept: 'branching', d: 510, bubble: { icon: 'shield', text: 'Fair is a number.' },
        task: 'A fair fight needs a budget. A fighter costs hp, plus 4 for each attack point, plus 3 for each defense point.\n\ncost(h) returns that number. fair(h) returns True when the cost is 60 or less, otherwise False. Mote (30, 6, 2) costs exactly 60, so Mote is fair.',
        starter: `hero = ${HERO}\n\ndef cost(h):\n    pass\n\ndef fair(h):\n    pass\n`,
        solution: `hero = ${HERO}\n\ndef cost(h):\n    return h["hp"] + h["attack"] * 4 + h["defense"] * 3\n\ndef fair(h):\n    return cost(h) <= 60\n`,
        checks: [['cost(hero)', 'cost(hero)'], ['fair(hero)', 'fair(hero)'], ['cost(Tank)', 'cost({"hp": 40, "attack": 6, "defense": 4})'], ['fair(Tank)', 'fair({"hp": 40, "attack": 6, "defense": 4})'], ['fair(Scrapper)', 'fair({"hp": 20, "attack": 5, "defense": 1})']],
        bout: '__bout(hero, __dummy())',
        hints: ['cost is one line of arithmetic with three dict reads.', 'fair can call cost, since functions can call functions.', 'return cost(h) <= 60'],
        tip: 'A comparison already is a True or False. return cost(h) <= 60 beats an if that returns True and an else that returns False.',
      },
    ],
  },
  {
    id: 'ring', name: 'Sparring Ring', job: 'Rules. Who hits whom, how hard, and when it ends.',
    awake: 'The ropes tighten. A bell you wrote yourself rings, and two fighters trade blows until one falls.',
    levels: [
      {
        id: 'ring-1', title: 'First Blow', concept: 'functions', d: 520, bubble: { icon: 'bolt', text: 'Hit minus armour.' },
        task: 'The ring needs its first rule. A hit does the attacker\'s attack minus the defender\'s defense, but never less than 1, so even a weak punch always hurts a little.\n\nWrite damage(att, dfn). It takes two fighter dicts and returns a whole number. The referee will use your function when it runs the bout.',
        starter: `hero = ${HERO}\nrival = ${RIVAL}\n\ndef damage(att, dfn):\n    pass\n`,
        solution: `hero = ${HERO}\nrival = ${RIVAL}\n\ndef damage(att, dfn):\n    return max(1, att["attack"] - dfn["defense"])\n`,
        checks: [['hero hits rival', 'damage(hero, rival)'], ['rival hits hero', 'damage(rival, hero)'], ['armour beats it', 'damage({"attack": 3}, {"defense": 9})'], ['equal still hurts', 'damage({"attack": 4}, {"defense": 4})'], ['no armour', 'damage({"attack": 10}, {"defense": 0})']],
        bout: '__bout(hero, rival)',
        hints: ['The raw hit is att["attack"] minus dfn["defense"].', 'max(1, something) never returns less than 1.', 'return max(1, att["attack"] - dfn["defense"])'],
        tip: 'Put a rule in one function. When the rule changes, one edit changes every fight.',
      },
      {
        id: 'ring-2', title: 'Guard', concept: 'branching', d: 550, bubble: { icon: 'shield', text: 'Brace. Take half.' },
        task: 'A guarding fighter takes half damage. Give damage a third argument, guarding, with a default of False so older calls still work. When guarding is True, halve the hit with // (whole numbers), and never go below 1.\n\ndamage(hero, rival) is 4, and damage(hero, rival, True) is 2.',
        starter: `hero = ${HERO}\nrival = ${RIVAL}\n\ndef damage(att, dfn, guarding=False):\n    hit = max(1, att["attack"] - dfn["defense"])\n    # when guarding is True, halve the hit (whole numbers, never below 1)\n    return hit\n`,
        solution: `hero = ${HERO}\nrival = ${RIVAL}\n\ndef damage(att, dfn, guarding=False):\n    hit = max(1, att["attack"] - dfn["defense"])\n    if guarding:\n        hit = max(1, hit // 2)\n    return hit\n`,
        checks: [['no guard', 'damage(hero, rival)'], ['guarding', 'damage(hero, rival, True)'], ['by keyword', 'damage(hero, rival, guarding=True)'], ['floor at 1', 'damage({"attack": 2}, {"defense": 5}, True)'], ['odd hit', 'damage({"attack": 9}, {"defense": 0}, True)']],
        bout: '__bout(hero, rival)',
        hints: ['guarding is a True or False, so if guarding: is enough.', 'Inside the if, change hit and keep the floor of 1.', 'if guarding: hit = max(1, hit // 2)'],
        tip: 'A default argument adds a feature without breaking callers. Old code keeps working.',
      },
      {
        id: 'ring-3', title: 'Rounds', concept: 'loops', d: 590, bubble: { icon: 'clock', text: 'Trade blows. Count.' },
        task: 'Now the bout itself. fight(a, b) is a loop: a hits b, then b hits a, over and over, until someone reaches 0 hit points. Return the name of the winner. a always strikes first.\n\nDo not change the dicts. Copy the hit points into your own variables (ha, hb) and count those down, so the same fighters can fight again.',
        starter: `hero = ${HERO}\nrival = ${RIVAL}\n\ndef damage(att, dfn, guarding=False):\n    hit = max(1, att["attack"] - dfn["defense"])\n    if guarding:\n        hit = max(1, hit // 2)\n    return hit\n\ndef fight(a, b):\n    ha, hb = a["hp"], b["hp"]\n    # loop: a hits b, then b hits a. return the winner's name\n`,
        solution: `hero = ${HERO}\nrival = ${RIVAL}\n\ndef damage(att, dfn, guarding=False):\n    hit = max(1, att["attack"] - dfn["defense"])\n    if guarding:\n        hit = max(1, hit // 2)\n    return hit\n\ndef fight(a, b):\n    ha, hb = a["hp"], b["hp"]\n    while True:\n        hb -= damage(a, b)\n        if hb <= 0:\n            return a["name"]\n        ha -= damage(b, a)\n        if ha <= 0:\n            return b["name"]\n`,
        checks: [['Mote vs Rust', 'fight(hero, rival)'], ['first strike', 'fight({"name": "A", "hp": 5, "attack": 3, "defense": 0}, {"name": "B", "hp": 5, "attack": 3, "defense": 0})'], ['slow loses', 'fight({"name": "Slow", "hp": 10, "attack": 2, "defense": 0}, {"name": "Quick", "hp": 6, "attack": 5, "defense": 0})'], ['dicts untouched', '(fight(hero, rival), hero["hp"], rival["hp"])']],
        bout: '__bout(hero, rival)',
        hints: ['while True: keeps going. return inside it ends the function.', 'Check for a fall right after each hit, not at the end of the round.', 'hb -= damage(a, b), then if hb <= 0: return a["name"], then the same for b hitting a.'],
        tip: 'Test for the end right after the thing that can end it. Checking only at the top of the loop gives the dead one an extra swing.',
      },
      {
        id: 'ring-4', title: 'Fight Log', concept: 'lists', d: 640, bubble: { icon: 'book', text: 'Write down every blow.' },
        task: 'Every game needs a replay. fight_log(a, b) plays the same bout as fight, but returns a list of text lines, one per hit, in order:\n\nMote hits Rust for 4 (Rust 20)\n\nThat is attacker name, defender name, the damage, then the defender\'s hit points left (never below 0). When someone falls, add one last line: Rust is down',
        starter: `hero = ${HERO}\nrival = ${RIVAL}\n\ndef damage(att, dfn, guarding=False):\n    hit = max(1, att["attack"] - dfn["defense"])\n    if guarding:\n        hit = max(1, hit // 2)\n    return hit\n\ndef fight_log(a, b):\n    log = []\n    ha, hb = a["hp"], b["hp"]\n    # same loop as fight. append a line after every hit\n    return log\n`,
        solution: `hero = ${HERO}\nrival = ${RIVAL}\n\ndef damage(att, dfn, guarding=False):\n    hit = max(1, att["attack"] - dfn["defense"])\n    if guarding:\n        hit = max(1, hit // 2)\n    return hit\n\ndef fight_log(a, b):\n    log = []\n    ha, hb = a["hp"], b["hp"]\n    while True:\n        n = damage(a, b)\n        hb = max(0, hb - n)\n        log.append(f"{a['name']} hits {b['name']} for {n} ({b['name']} {hb})")\n        if hb == 0:\n            log.append(f"{b['name']} is down")\n            return log\n        n = damage(b, a)\n        ha = max(0, ha - n)\n        log.append(f"{b['name']} hits {a['name']} for {n} ({a['name']} {ha})")\n        if ha == 0:\n            log.append(f"{a['name']} is down")\n            return log\n`,
        checks: [['small bout', 'fight_log({"name": "A", "hp": 6, "attack": 3, "defense": 0}, {"name": "B", "hp": 5, "attack": 2, "defense": 0})'], ['Mote vs Rust length', 'len(fight_log(hero, rival))'], ['last line', 'fight_log(hero, rival)[-1]'], ['first line', 'fight_log(hero, rival)[0]']],
        bout: '__bout(hero, rival)',
        hints: ['Start with log = [] and append inside the loop.', 'Store the hit in n so you can use it in the line and the hit points.', 'log.append(f"{a[\'name\']} hits {b[\'name\']} for {n} ({b[\'name\']} {hb})")'],
        tip: 'A list of events is the seed of a replay, a test, and a display. Build the log first, then draw from it.',
      },
    ],
  },
];
