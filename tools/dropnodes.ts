/** node tools/dropnodes.ts <map.bsp> <console.log> [stock] : removes the path nodes the game complained about */
import fs from 'node:fs'
import { badNodes, dropNodes } from '../src/core/repair.ts'
console.log(dropNodes(process.argv[2], badNodes(fs.readFileSync(process.argv[3], 'latin1'), !process.argv[4])))
