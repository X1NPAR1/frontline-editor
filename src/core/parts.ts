/** Long setup code is spread over several functions, because the game limits the size of one. A function starts only where
 *  no variable of the lines before is still needed: "r = spawnstruct ();" stays together with everything that is said about r. */
export function inParts(gen: string[], max = 380): string[][] {
  const def = (l: string) => /^\t([A-Za-z_]\w*) = /.exec(l)?.[1], names = new Set(gen.map(def).filter(Boolean) as string[]), free = new Array<boolean>(gen.length), live = new Set<string>()
  let depth = 0; for (let i = gen.length - 1; i >= 0; i--) {
    const l = gen[i], d = def(l), code = (d ? l.slice(l.indexOf('=') + 1) : l).replace(/"[^"]*"/g, '""')
    depth += code.split('}').length - code.split('{').length; if (d && !depth) live.delete(d)
    for (const m of code.matchAll(/(^|[^\w.\\:])([A-Za-z_]\w*)/g)) if (names.has(m[2])) live.add(m[2])
    free[i] = !live.size && !depth && /^\t[a-z]/.test(l) && !/^\telse\b/.test(l)
  }
  const R: string[][] = [[]]; gen.forEach((l, i) => { if (R.at(-1)!.length > max && free[i]) R.push([l]); else R.at(-1)!.push(l) }); return R
}
