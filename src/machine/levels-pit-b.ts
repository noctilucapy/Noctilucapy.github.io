import type { Dept } from './types';

/* Chapters 3 and 4: the drill hall (classes, lists, inheritance) and the spell vault (dicts, comprehensions, strategy as functions). */

const FIGHTER = 'class Fighter:\n    def __init__(self, name, hp, attack, defense):\n        self.name = name\n        self.hp = hp\n        self.attack = attack\n        self.defense = defense\n\n    def alive(self):\n        return self.hp > 0\n\n    def take_hit(self, dmg):\n        lost = min(self.hp, dmg)\n        self.hp -= lost\n        return lost\n\n    def power(self):\n        return self.attack\n';
const SPELLS = 'SPELLS = {\n    "spark": {"cost": 2, "dmg": 4},\n    "fireball": {"cost": 5, "dmg": 10},\n    "bolt": {"cost": 8, "dmg": 18},\n}\n';
const TABLE = 'TABLE = {"jab": 2, "kick": 3, "sweep": 4, "uppercut": 6}\n';
const MAGE = 'hero = {"name": "Mote", "hp": 30, "mana": 12, "attack": 6, "defense": 2}\nrival = {"name": "Rust", "hp": 40, "mana": 0, "attack": 5, "defense": 2}\n';
const MAGE_ACT = 'def act(me, foe, n):\n    move = choose(me["hp"], me["mana"], foe["hp"])\n    if move == "fireball":\n        me["mana"] -= 5\n        foe["hp"] -= 10\n    elif move == "mend":\n        me["mana"] -= 3\n        me["hp"] += 8\n    else:\n        foe["hp"] -= 3\n    return move\n';
const DUEL_A = { name: 'A', hp: 10, attack: 4, defense: 0 };
const DA = JSON.stringify(DUEL_A).replace(/"(\w+)":/g, '"$1": ').replace(/,"/g, ', "');
const DB = '{"name": "B", "hp": 10, "attack": 3, "defense": 0}';
const GUARD = 'lambda me, foe: "guard"';

export const PIT_B: Dept[] = [
  {
    id: 'drill', name: 'Drill Hall', job: 'Training. Fighters become objects that know how to take a hit.',
    awake: 'Sandbags swing. A rack of weights clanks. The fighters now carry their own rules.',
    levels: [
      {
        id: 'drill-1', title: 'Fighter Class', concept: 'oop', d: 650, bubble: { icon: 'code', text: 'A mould for fighters.' },
        task: 'A dict holds data. A class holds data and the things it can do. class Fighter is a mould: __init__ runs when you make one, and self.hp is that fighter\'s own hp.\n\nFinish Fighter: __init__(self, name, hp, attack, defense) stores all four on self, and alive(self) returns True while hp is above 0.',
        starter: 'class Fighter:\n    def __init__(self, name, hp, attack, defense):\n        pass\n\n    def alive(self):\n        pass\n\ndef damage(att, dfn):\n    return max(1, att.attack - dfn.defense)\n\nhero = Fighter("Mote", 30, 6, 2)\nrival = Fighter("Rust", 24, 5, 2)\n',
        solution: 'class Fighter:\n    def __init__(self, name, hp, attack, defense):\n        self.name = name\n        self.hp = hp\n        self.attack = attack\n        self.defense = defense\n\n    def alive(self):\n        return self.hp > 0\n\ndef damage(att, dfn):\n    return max(1, att.attack - dfn.defense)\n\nhero = Fighter("Mote", 30, 6, 2)\nrival = Fighter("Rust", 24, 5, 2)\n',
        checks: [['name', 'Fighter("Mote", 30, 6, 2).name'], ['hp', 'Fighter("Mote", 30, 6, 2).hp'], ['defense', 'Fighter("Mote", 30, 6, 2).defense'], ['alive', 'Fighter("X", 1, 1, 1).alive()'], ['down', 'Fighter("X", 0, 1, 1).alive()']],
        bout: '__bout(hero, rival)',
        hints: ['Each stat becomes a line like self.name = name.', 'alive is a method, so it takes self and reads self.hp.', 'return self.hp > 0'],
        tip: 'self is the one fighter the method was called on. Two fighters, same class, separate hit points.',
      },
      {
        id: 'drill-2', title: 'Take a Hit', concept: 'oop', d: 690, bubble: { icon: 'shield', text: 'Hurt, never below zero.' },
        task: 'Let the fighter handle its own damage. take_hit(self, dmg) lowers hp by dmg but never below 0, and returns how many points were actually lost. A fighter with 10 hp hit for 25 loses 10, not 25.\n\nThe act function below calls your method, so run it and watch the bout use it.',
        starter: 'class Fighter:\n    def __init__(self, name, hp, attack, defense):\n        self.name = name\n        self.hp = hp\n        self.attack = attack\n        self.defense = defense\n\n    def alive(self):\n        return self.hp > 0\n\n    def take_hit(self, dmg):\n        pass\n\ndef damage(att, dfn):\n    return max(1, att.attack - dfn.defense)\n\ndef act(me, foe, n):\n    foe.take_hit(damage(me, foe))\n    return "strike"\n\nhero = Fighter("Mote", 30, 6, 2)\nrival = Fighter("Rust", 24, 5, 2)\n',
        solution: 'class Fighter:\n    def __init__(self, name, hp, attack, defense):\n        self.name = name\n        self.hp = hp\n        self.attack = attack\n        self.defense = defense\n\n    def alive(self):\n        return self.hp > 0\n\n    def take_hit(self, dmg):\n        lost = min(self.hp, dmg)\n        self.hp -= lost\n        return lost\n\ndef damage(att, dfn):\n    return max(1, att.attack - dfn.defense)\n\ndef act(me, foe, n):\n    foe.take_hit(damage(me, foe))\n    return "strike"\n\nhero = Fighter("Mote", 30, 6, 2)\nrival = Fighter("Rust", 24, 5, 2)\n',
        checks: [['returns the loss', '(lambda f: (f.take_hit(4), f.hp))(Fighter("A", 10, 1, 1))'], ['overkill', '(lambda f: (f.take_hit(25), f.hp))(Fighter("A", 10, 1, 1))'], ['falls', '(lambda f: (f.take_hit(10), f.alive()))(Fighter("A", 10, 1, 1))'], ['twice', '(lambda f: (f.take_hit(7), f.take_hit(7), f.hp))(Fighter("A", 10, 1, 1))']],
        bout: '__bout(hero, rival)',
        hints: ['The loss is the smaller of the hp left and the damage: min(self.hp, dmg).', 'Subtract the loss from self.hp.', 'lost = min(self.hp, dmg); self.hp -= lost; return lost'],
        tip: 'Let an object guard its own rules. Callers ask it to take a hit and never reach in to fix hp themselves.',
      },
      {
        id: 'drill-3', title: 'Combo Chain', concept: 'dicts', d: 730, bubble: { icon: 'bolt', text: 'Each link adds more.' },
        task: 'Moves live in a table: TABLE maps each move name to its damage. A chain is a list of names, such as ["jab", "kick", "sweep"].\n\ncombo_total(chain, table) adds up the damage of every move. A chain of 3 or more gets a combo bonus of 2 for each link after the first. ["jab", "kick", "sweep"] is 2 + 3 + 4 = 9, plus 4, so 13. An empty chain is 0.',
        starter: `${TABLE}\ndef combo_total(chain, table):\n    pass\n`,
        solution: `${TABLE}\ndef combo_total(chain, table):\n    total = sum(table[m] for m in chain)\n    if len(chain) >= 3:\n        total += 2 * (len(chain) - 1)\n    return total\n`,
        checks: [['two links', 'combo_total(["jab", "jab"], TABLE)'], ['three links', 'combo_total(["jab", "kick", "sweep"], TABLE)'], ['empty', 'combo_total([], TABLE)'], ['four uppercuts', 'combo_total(["uppercut"] * 4, TABLE)']],
        hints: ['sum() over a generator reads each move\'s damage: table[m] for m in chain.', 'Add the bonus only when len(chain) is 3 or more.', 'total += 2 * (len(chain) - 1) inside an if len(chain) >= 3'],
        tip: 'Keep tuning numbers in a table. Balancing the game then means editing data, not code.',
      },
      {
        id: 'drill-4', title: 'Rage', concept: 'oop', d: 780, bubble: { icon: 'flame', text: 'Hurt makes it angry.' },
        task: 'A Brawler is a Fighter that gets angrier when hurt. class Brawler(Fighter) inherits everything, then adds to it.\n\nIts __init__ calls super().__init__(...) and starts self.rage at 0. take_hit calls the parent\'s version, adds the points lost to rage (rage never above 20) and returns the loss. power() returns attack + rage // 5.',
        starter: `${FIGHTER}\nclass Brawler(Fighter):\n    pass\n\ndef act(me, foe, n):\n    foe.take_hit(max(1, me.power() - foe.defense))\n    return "rage" if getattr(me, "rage", 0) >= 10 else "strike"\n\nhero = Brawler("Mote", 30, 6, 2)\nrival = Fighter("Rust", 40, 5, 2)\n`,
        solution: `${FIGHTER}\nclass Brawler(Fighter):\n    def __init__(self, name, hp, attack, defense):\n        super().__init__(name, hp, attack, defense)\n        self.rage = 0\n\n    def take_hit(self, dmg):\n        lost = super().take_hit(dmg)\n        self.rage = min(20, self.rage + lost)\n        return lost\n\n    def power(self):\n        return self.attack + self.rage // 5\n\ndef act(me, foe, n):\n    foe.take_hit(max(1, me.power() - foe.defense))\n    return "rage" if getattr(me, "rage", 0) >= 10 else "strike"\n\nhero = Brawler("Mote", 30, 6, 2)\nrival = Fighter("Rust", 40, 5, 2)\n`,
        checks: [['starts calm', 'Brawler("B", 30, 6, 2).rage'], ['power at rest', 'Brawler("B", 30, 6, 2).power()'], ['hurt once', '(lambda b: (b.take_hit(7), b.rage, b.power()))(Brawler("B", 30, 6, 2))'], ['rage caps at 20', '(lambda b: (b.take_hit(40), b.rage, b.power()))(Brawler("B", 30, 6, 2))'], ['still a Fighter', 'isinstance(Brawler("B", 30, 6, 2), Fighter)']],
        bout: '__bout(hero, rival)',
        hints: ['super() reaches the parent class. super().__init__(name, hp, attack, defense) sets up the basics.', 'In take_hit, lost = super().take_hit(dmg) gives you the points lost.', 'self.rage = min(20, self.rage + lost), then return lost'],
        tip: 'Inheritance reuses what exists and changes only the difference. Call super() so the parent keeps doing its share.',
      },
    ],
  },
  {
    id: 'vault', name: 'Spell Vault', job: 'Magic. Costs, limits and choosing the right move.',
    awake: 'Runes turn in the dark. The vault hums with spells you priced yourself.',
    levels: [
      {
        id: 'vault-1', title: 'Spell Book', concept: 'dicts', d: 800, bubble: { icon: 'sparkle', text: 'Cost against power.' },
        task: 'SPELLS is a dict of dicts: each spell has a cost in mana and a dmg.\n\ncast(mana, name) tries to cast. If the spell exists and mana covers the cost, return a tuple (mana left, damage). If it does not exist or mana is too low, nothing happens: return (mana, 0), with the mana untouched.',
        starter: `${SPELLS}\ndef cast(mana, name):\n    pass\n`,
        solution: `${SPELLS}\ndef cast(mana, name):\n    spell = SPELLS.get(name)\n    if spell is None or mana < spell["cost"]:\n        return (mana, 0)\n    return (mana - spell["cost"], spell["dmg"])\n`,
        checks: [['fireball with 10', 'cast(10, "fireball")'], ['too little mana', 'cast(4, "bolt")'], ['exactly enough', 'cast(8, "bolt")'], ['no such spell', 'cast(3, "nope")']],
        hints: ['SPELLS.get(name) gives None instead of an error when the name is missing.', 'Handle both failures first, then cast.', 'return (mana - spell["cost"], spell["dmg"])'],
        tip: 'dict.get avoids a KeyError. Deal with the failing cases first and the main path stays flat.',
      },
      {
        id: 'vault-2', title: 'Spell Pick', concept: 'comprehensions', d: 850, bubble: { icon: 'search', text: 'What can I afford?' },
        task: 'affordable(mana) returns the names of every spell whose cost is at most mana, strongest first (highest dmg first). A list comprehension filters, and sorted(..., key=...) orders.\n\naffordable(5) is ["fireball", "spark"]. When nothing is affordable, return an empty list.',
        starter: `${SPELLS}\ndef affordable(mana):\n    pass\n`,
        solution: `${SPELLS}\ndef affordable(mana):\n    names = [n for n, s in SPELLS.items() if s["cost"] <= mana]\n    return sorted(names, key=lambda n: -SPELLS[n]["dmg"])\n`,
        checks: [['mana 5', 'affordable(5)'], ['mana 1', 'affordable(1)'], ['mana 20', 'affordable(20)'], ['mana 2', 'affordable(2)']],
        hints: ['SPELLS.items() gives name and spell together.', 'Filter with an if inside the brackets, then sort the result.', 'sorted(names, key=lambda n: -SPELLS[n]["dmg"])'],
        tip: 'A minus sign in a sort key reverses numbers. For clearer code, sorted(..., reverse=True) with a plain key also works.',
      },
      {
        id: 'vault-3', title: 'Pick a Move', concept: 'greedy', d: 900, bubble: { icon: 'target', text: 'Order of rules wins.' },
        task: 'Now the fighter has to decide. choose(hp, mana, foe_hp) returns a move name by the first rule that matches:\n\n1. foe_hp is 3 or less: "jab" (finish it, save the mana)\n2. hp is 10 or less and mana is 3 or more: "mend"\n3. mana is 5 or more: "fireball"\n4. otherwise "jab"\n\nThe act function applies your choice, so the bout shows your strategy.',
        starter: `${MAGE}\ndef choose(hp, mana, foe_hp):\n    pass\n\n${MAGE_ACT}`,
        solution: `${MAGE}\ndef choose(hp, mana, foe_hp):\n    if foe_hp <= 3:\n        return "jab"\n    if hp <= 10 and mana >= 3:\n        return "mend"\n    if mana >= 5:\n        return "fireball"\n    return "jab"\n\n${MAGE_ACT}`,
        checks: [['finish first', 'choose(10, 3, 2)'], ['mend when low', 'choose(8, 10, 20)'], ['no mana to mend', 'choose(8, 2, 20)'], ['fireball', 'choose(30, 10, 20)'], ['not enough for fireball', 'choose(30, 4, 20)']],
        bout: '__bout(hero, rival)',
        hints: ['Write the rules as separate ifs in the order listed. Each one returns.', 'Because each rule returns, the order is the priority.', 'if foe_hp <= 3: return "jab", then the mend rule, then the fireball rule, then return "jab".'],
        tip: 'A strategy is an ordered list of rules. The first match wins, so the order is part of the design.',
      },
      {
        id: 'vault-4', title: 'Duel Engine', concept: 'functional', d: 960, bubble: { icon: 'swap', text: 'Pass the brain in.' },
        task: 'Functions can be passed around. A policy is a function (me, foe) that returns "attack" or "guard". Write duel(a, b, pick_a, pick_b) that runs rounds until someone falls, or 50 rounds pass.\n\nEach round both policies choose at the same time, each given copies of the two fighters with their current hp. An attack hits the other fighter with hit(), halved by hit() when the target guards. Guarding does nothing else. Apply both hits at once. Return a tuple: (winner name, rounds played). If both fall in the same round, or 50 rounds pass, return ("draw", rounds).',
        starter: 'def hit(att, dfn, guarding):\n    n = max(1, att["attack"] - dfn["defense"])\n    return max(1, n // 2) if guarding else n\n\ndef attack(me, foe):\n    return "attack"\n\ndef duel(a, b, pick_a, pick_b, limit=50):\n    ha, hb = a["hp"], b["hp"]\n    # for each round: ask both policies, apply both hits together, then check who fell\n',
        solution: 'def hit(att, dfn, guarding):\n    n = max(1, att["attack"] - dfn["defense"])\n    return max(1, n // 2) if guarding else n\n\ndef attack(me, foe):\n    return "attack"\n\ndef duel(a, b, pick_a, pick_b, limit=50):\n    ha, hb = a["hp"], b["hp"]\n    for n in range(1, limit + 1):\n        ma = pick_a({**a, "hp": ha}, {**b, "hp": hb})\n        mb = pick_b({**b, "hp": hb}, {**a, "hp": ha})\n        da = hit(b, a, ma == "guard") if mb == "attack" else 0\n        db = hit(a, b, mb == "guard") if ma == "attack" else 0\n        ha -= da\n        hb -= db\n        if ha <= 0 and hb <= 0:\n            return ("draw", n)\n        if hb <= 0:\n            return (a["name"], n)\n        if ha <= 0:\n            return (b["name"], n)\n    return ("draw", limit)\n',
        checks: [
          ['both attack', `duel(${DA}, ${DB}, attack, attack)`],
          ['one guards', `duel(${DA}, ${DB}, attack, ${GUARD})`],
          ['both guard', `duel(${DA}, ${DB}, ${GUARD}, ${GUARD})`],
          ['fall together', 'duel({"name": "A", "hp": 4, "attack": 4, "defense": 0}, {"name": "B", "hp": 4, "attack": 4, "defense": 0}, attack, attack)'],
          ['policy sees live hp', 'duel({"name": "A", "hp": 20, "attack": 5, "defense": 0}, {"name": "B", "hp": 20, "attack": 5, "defense": 0}, lambda me, foe: "guard" if me["hp"] < foe["hp"] else "attack", attack)'],
        ],
        hints: ['Loop with for n in range(1, limit + 1) so n is the round number.', 'Work out both hits first, from the moves, then subtract them. That makes the round fair.', 'Pass {**a, "hp": ha} to the policy: a copy of a with the current hp.'],
        tip: 'Passing a function in makes the engine reusable. The same duel runs any strategy, even ones written later.',
      },
    ],
  },
];
