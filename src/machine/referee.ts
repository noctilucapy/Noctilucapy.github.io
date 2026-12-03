/** The referee. Python that runs AFTER the learner's code, in the same namespace, and turns whatever they built into a bout the Pit can play.
 *  It never replaces the learner's work: it looks for their `hero`, their `damage(att, dfn)` and their `act(me, foe, n)` by name, and falls back to
 *  plain rules for anything they have not written yet. That is how the game grows with the learner: the first fight uses two numbers,
 *  the last one uses a whole engine they wrote themselves. Everything it prints is one line starting with @@BOUT. */
export const REFEREE = `import json as __json, random as __rnd
def __g(o, k, d=None):
    return o.get(k, d) if isinstance(o, dict) else getattr(o, k, d)
def __s(o, k, v):
    if isinstance(o, dict): o[k] = v
    else: setattr(o, k, v)
def __dummy():
    return {'name': 'Sandbag', 'hp': 24, 'attack': 3, 'defense': 1, 'look': {'arms': 1, 'legs': 1, 'tint': 'fog'}}
def __side(o, i):
    lk = __g(o, 'look', None)
    lk = lk if isinstance(lk, dict) else {}
    def n(k, d):
        try: return max(1, min(3, int(lk.get(k, d))))
        except Exception: return d
    tint = lk.get('tint', 'bone' if i == 0 else 'bad')
    if tint not in ('bone', 'ok', 'warn', 'bad', 'fog'): tint = 'bone'
    return {'name': str(__g(o, 'name', 'Fighter'))[:14], 'max': max(1, int(__g(o, 'hp', 20))), 'arms': n('arms', 2), 'legs': n('legs', 2), 'tint': tint}
def __default_act(me, foe, n):
    if 'damage' in globals(): d = damage(me, foe)
    else: d = max(1, int(__g(me, 'attack', 3)) - int(__g(foe, 'defense', 0)))
    __s(foe, 'hp', __g(foe, 'hp', 0) - d)
    return 'strike'
def __bout(a, b, seed=1, limit=40):
    __rnd.seed(seed)
    fs = [__side(a, 0), __side(b, 1)]
    o = [a, b]; ev = []; win = -1
    for n in range(limit):
        i = n % 2
        h0 = [__g(o[0], 'hp', 0), __g(o[1], 'hp', 0)]
        mv = act(o[i], o[1 - i], n) if 'act' in globals() else __default_act(o[i], o[1 - i], n)
        h1 = [__g(o[0], 'hp', 0), __g(o[1], 'hp', 0)]
        ev.append({'who': i, 'move': str(mv or 'strike')[:14], 'dmg': max(0, h0[1 - i] - h1[1 - i]), 'heal': max(0, h1[i] - h0[i]), 'hp': [max(0, h1[0]), max(0, h1[1])]})
        if h1[1 - i] <= 0: win = i; break
        if h1[i] <= 0: win = 1 - i; break
    return {'f': fs, 'ev': ev, 'win': win}
`;

/** Python for the bout run: learner code, the referee, then one printed line. Returns null when the level has no bout. */
export const boutProgram = (code: string, expr: string): string => `${code}\n${REFEREE}\nprint('@@BOUT' + __json.dumps(${expr}))`;
