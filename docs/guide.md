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

**Ready scene** on the Scenario page lays out whole scenes: a long chase, a crash on the road, escape from an ambush, a breach, a convoy, a Tiger ambush, a flak tank, a bomb job. A scene is made of ordinary objects and events, so you can change every part of it afterwards.

## Vehicles: seats, convoys, chases, crashes
- **Who is inside:** pick a soldier for each seat or leave it empty. Tanks and halftracks bring their own machine gun; it goes away when the vehicle blows up.
- **Vehicle ahead in the convoy:** follows it and keeps the distance. With **Chase** on, it speeds up to catch up and does not stop.
- **When the driver dies:** drive on, flip over, spin and burn, leave the road, blow up, or stop.
- **Panzerfaust man:** when close enough, the man in the back takes aim. If nobody shoots him in time, the vehicle ahead blows up.
- **Cannot explode** makes a vehicle take no damage.
- The player gets in with F or by coming close, and sits where you say.

## Walls, doors, invisible walls
- **Breaks when a vehicle hits it** on a fence, wall or barbed wire: only the part the vehicle drives through breaks.
- Each door can be opened, locked or made breakable on its own. The action **Break, blast or lock doors** does it from the scenario.
- An **invisible wall** stops the player, soldiers or everyone, and the scenario can add or remove it. When you pick one side, that side finds no route through it. The engine has no wall that is solid for one side only, so this is a ban on the route.

## Ruins, fires, smoke
The tab **Buildings › Ruins** has ruined houses, rubble heaps, fires and smoke. Every house, and every ready building from the game, has these settings:
- **Rubble in the rooms:** spreads rubble, beams and planks inside. Soldiers walk around it.
- **Burn marks:** soot here and there, or the whole floor burnt.
- **Fires inside, Rising smoke:** a fire brings its own light and sound.
- **Not burning until the scenario lights it:** the action *Show / hide, light / put out* lights it and puts it out.
- A door of your own house set to **Blocked by rubble** lets nobody through. For a ready building, put **Rubble before a door** in front of it.

## Motion
Select a prop, press **Add a frame**, drag it to its new place with the coloured arrows and turn it with the rings. Watch it with Play. The action **Play a motion** starts it in the mission.

## Ground and caulk
- **Slopes** turns steep ground into rock, stony earth, gravel or old stone by itself.
- **K** opens the caulk brush. Faces you click or drag over are not drawn in the game but stay solid.

## Changing an original mission
**Edit an original mission** on the start screen opens any of the 27 missions, in one of two ways:

- **The whole mission:** soldiers, triggers, vehicles, scenes and scripts come along. Click an entity to see all its keys, what it is linked to and the script lines that use it.
- **Only the map:** buildings and light stay, and you fill it with your own mission.

The **Scripts** page opens the `.gsc` files of the mission. Search, jump from the function list, edit; **Restore original** undoes your changes. It names the line of a bracket that was never closed.

Your own scenario can join in with the original: *An original trigger fires*, *The original script notifies*, *Spawn an original soldier*, *Set an original flag*, *Notify the original script*.

The files of the game are not changed. The edited mission lives in the folder `fe_<map>` and runs only when you press **Play** in the editor. To start it yourself: `CoDSP.exe +set fs_game fe_dawnville +devmap dawnville`.

## Shortcuts
| Key | Action |
|---|---|
| WASD, mouse | Move in the 3D view |
| Ctrl+S / Ctrl+Shift+S | Save / save as |
| Ctrl+O | Open |
| Ctrl+Z / Ctrl+Y | Undo / redo |
| H | Open / close roofs |
| J | Show covers |
| K | Caulk brush |
| Ctrl+F | Search everything |
| Ctrl+D | Duplicate |
| F1 | Help |
| F5 | Play |

Drag the little person onto the map to walk around in it.

## When something goes wrong
- The **Check** page explains each problem in plain words. Click a line to go to the object.
- The game font has no ğ, ş, ı and İ; they appear as g, s, i.
- The game allows 2048 path nodes. On a very large map soldiers may not be able to walk in far corners.
