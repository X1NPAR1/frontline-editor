# Frontline Editor guide

Make Call of Duty (2003) single player maps without writing code.

## What you need
- Your own copy of Call of Duty (2003), version 1.3 or 1.5. The program contains no game files; models, textures, sounds and buildings are read from your game.
- The official **CoD Tools** (`q3map.exe`, `flare.exe`). If they are missing, the first-run wizard opens the download page or lets you pick the file you downloaded.

## Your first mission in five steps
1. **Build the map.** Pick a building, wall, road or object on the left and click the map. For roads, walls and limits click several times and press Enter.
2. **Place the player.** Soldiers tab, Gear, Player start.
3. **Place soldiers.** Pick a type and click. Set number, weapon, health and task on the right.
4. **Link the waypoints.** One waypoint can lead to several others; a soldier picks one by the rule you choose. Add what he does on arrival, in order.
5. **Play.** Press F5. The program compiles the map, prepares the paths and starts the game.

## Scenario
Every rule has three parts: **when**, **only if**, **then**. See the same rules as a list or as a flow chart.

Example: *when the player enters the zone*, *only if 3 enemies are alive*, *bring the truck, wait 10 s, unload the men*.

## Ready scenes
**Scenes** in the Soldiers tab places scenes of the original missions with one click: a mortar team, guards playing chess, wounded men, medics, a paratrooper hanging in a tree. Set **Broken off when the player is this near** and the men are startled and start to fight.

## Changing an original map
Pick an original map on the start screen. It opens as it is and you add soldiers, events and buildings. The result is saved under a new name; the files of the game are not changed.

## Shortcuts
| Key | Action |
|---|---|
| WASD, mouse | Move in the 3D view |
| Ctrl+S / Ctrl+Shift+S | Save / save as |
| Ctrl+O | Open |
| Ctrl+Z / Ctrl+Y | Undo / redo |
| H | Open / close roofs |
| K | Show covers |
| F1 | Help |
| F5 | Play |

Drag the little person onto the map to walk around in it.

## When something goes wrong
- The **Check** page explains each problem in plain words. Click a line to go to the object.
- The game font has no ğ, ş, ı and İ; they appear as g, s, i.
- The game allows 2048 path nodes. On a very large map soldiers may not be able to walk in far corners.
