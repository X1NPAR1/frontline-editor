# Frontline Editor guide

Make Call of Duty (2003) single player maps without writing code.

## What you need
- Your own copy of Call of Duty (2003), version 1.3 (1.5 has not been tested yet). The program contains no game files; models, textures, sounds and buildings are read from your game.
- The official **CoD Tools** (`q3map.exe`, `flare.exe`). If they are missing, the first-run wizard opens the download page or lets you pick the file you downloaded.

## Getting started: 5 short tasks
Press **Start** when the program opens for the first time. Five tasks teach by doing, and each line is ticked when you have done it:
1. Move around the map
2. Place a building with a soldier inside
3. Give a soldier an order
4. Make a scene: a door is broken in when you arrive
5. Play

## Start screen and tabs

- **Start screen:** what you can do is on the left, your missions on the right. The last one is large and on top; press **Continue**. The pictures are taken by themselves when you save or open a mission.
- **The lists on the left have tabs:** in Build there are Houses, Walls, Doors and Ruins. A search looks through all tabs.
- **So do the settings on the right:** a building has General, Outside, Doors, Inside and Events; a soldier has Who, Task, Arrival, Combat and Events.

## Ready maps

**New mission** starts with **Empty field** selected. You can choose one of 16 ready maps instead: American 3 summer and 3 winter, Soviet 3 summer and 3 winter, British 4. The picture shows houses, roads, rivers and trees from above. The maps have villages and towns, bridges, fields, mountains and plants, but no soldiers, events or mission: those are yours to make. Everything on the map belongs to you and can be moved, deleted or changed.

## The guide: every page explained
Press **?** in the top bar. The program opens a sample mission and frames the real buttons one after the other. Your own mission waits aside and comes back exactly as it was.
- **Explain this page:** the page you are looking at.
- **Explain everything:** all 15 chapters. Move with the arrow keys, leave with Esc.
- **Learn by doing:** the 5 short tasks above, on a new map.

## Easy and Expert
The **Easy / Expert** switch at the top only changes how many settings you see, never your mission. Easy asks a few questions about each thing and tells you if an expert setting has been changed.

## Questions with two answers
Every setting with two answers shows them in words of its own where a plain yes or no would not be clear: **When shot: Cannot die | Can die**, **Doors: open | close**. The dark button is the chosen one. Sentences in the scenario read the same way: “The player gets out of Vehicle 3”.

## Fine settings
Soldiers, machine guns and vehicles have a closed section **Fine settings** below their other settings. Whatever you leave empty is decided by the game. It appears in the Expert view; in Easy you are told when something in it was changed.
- **Soldier:** courage, how much the enemy aims at him, how long he stays down under fire, space to the others, the distance he walks instead of runs, his speed, how he fights (standing, crouching, lying), whether he staggers when hit, how he dies, whether the compass shows him, whom he attacks first.
- **By difficulty:** health, accuracy and the number of men can be given for Easy, Medium, Hard and Veteran. An empty box uses the normal value above.
- **Machine gun:** length of a burst, pause between bursts, accuracy, time until it is on target, longest range, damage, how far it turns up and down.
- **Vehicle:** how quickly it picks up speed, accuracy of its machine gun.
- The scenario can change them later: **Change a fine setting of a soldier**, **of a machine gun**, **of a vehicle**.

The lists of events and conditions have a search box now.

## Make a scene
**Make a scene** on the map asks for one thing after another: **When?**, **But first** (an optional condition) and **What happens?** When a place, door, tank or soldier is needed, the things you can choose shine and you click one.

- **Example:** The player gets somewhere › draw the area › Soldiers come › American › click where they come from › Breaks a door in › click the door › Done.
- **But first:** for cases such as “the player is in the zone but the tank is not destroyed yet”. The scene waits until the condition is met.
- **Nobody fires before it:** soldiers hold their fire until the scene starts.
- **Direct orders:** select a soldier and right click the map. The orders fit what you clicked: a door, a machine gun, a vehicle, a tank or open ground.
- **Timer:** press the clock between two steps and type the seconds; the next step happens when they are over. Click the text above it to count from the **end** or from the **start** of the step before.
- **Try this scene** starts a short game with only that scene.

## Scenario

**Making a rule**
1. Press **Add event**. The window **What do you want to happen?** opens.
2. Write what you want in your own words, such as “stays in zone mortar” or “hide friends”, or click one of the cards under **Often wanted**.
3. Whatever is still open is asked for at the top of the event. **Show me on the map** lets you click it; a click on empty ground makes a new zone.

**Changing a sentence:** every yellow, underlined word can be changed. Click it and choose. The category of an event, its ties and whether it runs are behind the **…** button.

Every rule has three parts: **when**, **only if**, **then**. See the same rules as a **List** or as a **Chart**.

**Panel:** opens the scenario over the map. Press **Panel** at the top or F2.
- It starts docked at the bottom. Drag its title to make it a free window, drag the corner to resize it. A double click on the title docks it again.
- **Show on the map** selects the men and places the event is about.
- When something is selected on the map, **Events of what you selected** lists only the events about it. The box above searches the events.
- The panel turns transparent while you choose a place on the map.

**Suggested fixes:** a triangle marks an event that may not work as you think. Open it: the reason and a one-click fix are at the top. **Check** lists the same.

| Warning | What the button does |
|---|---|
| The squad takes cover and nobody calls it back | They follow you again when the fight is over |
| A man of the squad is not in the group and misses the order | Puts him in the group |
| “All dead” does not wait for those who come later | Waits until all have come |
| The last speech starts while the squad is spread out | They gather around the speaker first and wait for you |
| More than 29 soldiers at once | Only tells you; split the group over two events |

**Chart:** each box is an event, each line means “then run this”.
- **Tie:** hold the dot at the right of a box and drop it on the dot at the left of another. Dropped on empty ground it makes a new box.
- **Take apart:** press the cross on the line, or select the line and press Delete, or pull its end onto empty ground. The boxes stay.
- **Tidy up** puts the boxes in order. A double click opens the settings, a right click shows the other choices.

Example: *when the player enters the zone*, *only if 3 enemies are alive*, *bring the truck, wait 10 s, unload the men*.

**Events of a thing:** waypoints, vehicle points, zones, soldiers, vehicles, doors, flak guns, alarms and interactions have a section **Events** in their settings. Such an event belongs to that thing only.
- Press **Add an event** and choose what happens. Events run as 1, 2, 3; the next starts when the one before is over. Change the order with the arrows.
- With **At the same time as the one before** both start together (2a, 2b), and the next waits for both.
- In an event of a waypoint, **himself** is the soldier or vehicle that got there.
- **Which way a soldier looks at a waypoint:** select the waypoint and choose **Turns the way the arrow points** under **A soldier who gets here**. An arrow and a standing man appear. Turn the blue ring or type degrees under **Direction**. If his way goes on he turns first, then walks; if he sees an enemy he turns to him.
- **A living scene can be in a group too:** select a scene such as a mortar team and write the name the soldiers have under **Group**. Its men count as part of the group, and the event **when dead** waits for them as well. Figures that lie there dead from the start do not count.
- **Who can walk through leaves:** select a 2D screen, a row of bushes or trees or a hedge and choose under **Who can walk through it?** With **Only soldiers** Germans and allies walk through and the player is stopped. Bullets always go through.
- **Tie an event to an event:** use **Events tied to this one** in the scenario. *When it starts* means at once along with it, *when it is over* means in order.
- **Make an event the start of something:** open it, press **Tie it to something…** and choose the thing and its moment. **Untie** takes the tie away.
- A tied event runs once. Turn on **Every time** to run it at every arrival or entry. An event whose condition does not hold is skipped, the rest goes on.

### Sorting events into categories
Press **Add a category** below the list and type its name. Then drag an event into it.
- Dropped on another event it goes in front of it. Categories are ordered by dragging their headers.
- Events tied to it go along. The own events of a soldier, a door or a vehicle move as one piece.
- Click the header to fold a category and again to open it. The **+** adds a new event to it, the pencil renames it, the cross removes the category and keeps the events.
- Drag an event to **No category** to take it out. The settings of an event have a **Category** box too.
- Categories only tidy the list and change nothing in the game.

### The other events and actions of the original missions
They appear in the Expert view, or after **Show all** in a list.
- **When:** a soldier or vehicle comes · so many are dead · the player kills somebody · everybody is in position · a tank or gun fires · a tank has turned its gun to the target · a vehicle drives off or stops · the player gets out of a vehicle · somebody takes or leaves an MG42 · the player crouches, lies down or stands up · presses a key · gets a weapon · runs low on ammo.
- **On which condition:** the weapon, ammo and stance of the player, who is at an MG42, whether a vehicle is moving.
- **New conditions:** how many are in a zone, whether all of them are there, whether the player looks there or sits in a vehicle or at a gun, health of a soldier or vehicle, how many the player has killed, whether a prisoner is free, how a defence stands, the time since the start or since an event, whether the countdown is nearly over.
- **When these conditions are true:** turns any condition into an event. For example: “at most 2 Germans in the zone” and “60 seconds have passed”.
- **Between the actions:** **If… then this, else that**, **Wait until this is true** and **Repeat as long as this is true**.
- **Give reinforcements or soldiers another job:** reinforcements that come to you can, on a signal or any other event, take position in a house, defend a place, wait or attack from then on. Choose those here, those still to come, or both. With **Do what I list** every man gets your own list.
- **Attack:** choose with **How they advance** how the men get to the target: freely · from cover to cover, covering each other · step by step (move, stop, fire) · half of them fire while the others move up · come round from both sides · rush in without stopping. Then set **How close they come** and **When they are close** (take cover, keep closing in, stop there).
- **Defend** is set in the same way.
  - **How they get there:** in their own way · from cover to cover, covering each other · step by step · running without a stop.
  - **How they defend:** freely · take cover and hold it · keep changing from cover to cover · half hold their place, half keep changing · spread out and hold every side · line up on the side the enemy comes from.
  - **When the enemy comes close:** they do not leave their place · go at him, then return · fall back step by step. You also choose **How close he comes**.
  - A soldier whose **Task** is **Defend a point** has the same settings, and so has the action that gives another job. They need covers there to take cover.
- **Air attack:** click **What is the target** and choose the place to be hit; that is all it needs. You can also choose **Where they come from** (empty: from behind you), **Where they go then** (empty: straight on), **Do they come down at the target** (same height, slowly down, a dive) and **How high above the ground they come down**. With **Bombs first, then guns** or the other way round you give two places: the bombs fall on the target, the guns hit **What the guns hit**. For a long target like a bridge or a road give a second place under **End of a long target**. With more than one plane, **Seconds between the planes** sets how far apart they come.
- **Waypoints:** this category below the events holds what happens at the points of a route. Open one to say what somebody does there, or start a **New event for this point**.
- **Move freely:** the soldier decides for himself, in an area you choose or anywhere. You choose what he does with no enemy in sight (go from cover to cover, wander in the open, wait in the nearest cover, stand, go back) and what he does when he sees one (take cover against him, close in from cover to cover, run at him, stop and shoot, fall back into cover). The same choice is in the **Task** of a soldier: **Move freely, decide for yourself**.
- **When they see an enemy on the way:** chosen in the step that sends men to a position. They keep going, fight their way there, run without a shot, or stop and go on when it is over. When a door has to be broken in they all wait beside it and go in together with the man who broke it.
- **Go safely, from cover to cover:** in the same box. The men run to a cover close by, shoot from there until it gets quieter, then go on to the next one until they reach their place. They do not all get up at once: one runs while another shoots. It is there for taking cover, taking a position, taking a house and going somewhere; in the last two it is called **How they go while there are enemies**. Where there is no cover they go on in short runs, so put walls, crates or sandbags along the way.
- **Where are the covers?** Behind a wall one can look over they stand along all of it. A wall taller than a man has them only at its left and right end. The same goes for a deep trench. No cover hangs in the air.
- **Which doors stay shut?** Select the house and choose **Leave this door shut** under a door in the list **Doors**. Men who take the house do not touch it. A right click on the door on the map shows it too.
- **Order of cover in a house:** men who take position go to the open windows first. When those are taken they stand beside an open door, never behind its leaf. “Hold position” keeps a man where he is.
- **Open / close the windows of a house:** any event can open one window or all of them. A house without closed shutters begins with all of them closed and opens with this action; a house that is only told to close begins open.
- There is also the event **A window of a house opens or closes** and the condition **Is a window of a house open**.
- **What to do:** show a key (the player's own key is written in place of `[%s]`), take one weapon, remove an objective, allow leaning and picking up ammo, friends on the compass, jolt the player or a vehicle, a helmet flies off, throw an object, play a film. A film must always be the last thing: the game closes the level when it starts.
- With **Go on when it is over** in **Play a sound** the next action waits for the end of the sound.

## Drawing the shape of an area
Zones, battle areas, alarm areas, plants, cover areas and minefields can have any shape.
- **Before you put it down:** choose the shape above the list (round, natural, bean, square, L, T, U) and click the map or drag from corner to corner. With **Draw it myself** hold and draw its outline like with a pen, or click the corners and finish with a double click.
- **Afterwards:** select the area. Pull a yellow ball to move a corner; a small blue ball makes a new one, a double click on a yellow ball removes it.
- **Shape of the area** changes it to a ready shape or lets you draw it again. Its settings and events stay.

## Distances and rings
Distances are in metres, with a hint of what that is like. Select an alarm, a sound, a man who follows or a distance in an event and its ring shows on the map. Pull the ball on the ring to change it; **Show the ring** takes the view there. The ring goes away with the selection.

## Ready scenes
**Make a scene › Add a ready scene** holds more than fifty: tank waves, tank hunters, ambushes, freeing a prisoner, a radio, bombs, planes. Choose one, click its place and say when it starts. It does nothing by itself until that moment. Choose the end of another scene and they follow each other. Every part can be changed afterwards.

**Scenes** in the Soldiers tab places small performances: a mortar team, guards playing chess, wounded men, medics. Set **Broken off when the player is this near** and the men are startled and start to fight.

### Living scenes
The scenes under **Soldiers › Scenes** (men playing at a table, the guard at the wall, the wounded, the man hanging from his parachute …) play in the game exactly where and how the editor shows them. The table is solid.
- The men of a scene can have **tags**, health and a name on screen. With a tag the scenario gives orders to all of them.
- Put the hanging paratrooper beside a tree or a steeple and lift him with **How high up does he hang?**. His parachute and its lines come with him and swing. As in the original he is only a figure: shots do not move him and nobody walks through him.
- **When shot:** German guards, the men at the table and the mortar team stop and fight. The wounded, medics, officers and frightened men go on with their scene; choose **Can die** if they may be killed.

### Scenes from the original missions
The group **From the original missions** at the top of the list brings moments you know from the game, ready to use:

| Scene | What happens |
|---|---|
| How to move, shooting range, obstacle course | The next lesson comes when the player has done this one (it waits 60 seconds at most); bottles are counted; too slow on the course means trying again |
| Mortars for those who wait | Shells fall on whoever stays in one place for 12 seconds |
| A friend brings you grenades | A soldier runs up and hands them over |
| Bring the medic to a wounded man, Protect the freed prisoner | The mission is lost if he dies |
| From trench to trench, Fall back under attack | The squad moves up with you or runs to the next line |
| Guards having a chat, Search desk by desk | Sneaking and searching |
| Get out before it blows, Lift, Turning radar | A timed escape, a platform started with F, a bomb job |
| Germans jump from truck to truck, Keep your head down, The bridge blows up behind you | A ride in the back of a truck |
| Stop tanks with the gun, Defence with an anti-tank rifle, Tanks in ambush, Run from the tank | Four jobs against tanks |
| Advance behind a friendly tank, Blow up the bunkers, Plant the flag | Moments from Berlin and Hurtgen |
| Catch the plane, Men on the towers, Jumping from a plane on fire | Airfield and parachute moments |
| Crossing the river by barge, Flag bearer and charge, The commissar shoots deserters, Charge without a rifle | Stalingrad and Red Square |
| Sniper duel, Clear a house floor by floor | Pavlov |

You can build the same yourself. Events: **Player stays in one place**, **Everybody in a zone is dead**, **Player jumps, throws or reloads**, **Player hits somebody with the butt**. Actions: **Teach the player** and **A friend brings it**. The game does not tell scripts when the player aims, so there is no event for that.

- **Jump from vehicle to vehicle:** the men in the vehicle that catches up jump over to the other one, one after another. The event **A soldier has jumped on a vehicle** follows.
- **Show the distance to a target** writes how many metres are left and goes away on arrival.
- **Hurt the player** is for those who ignore a warning.
- **Which gun** of an MG42 nest can be an **Anti-tank rifle**. The player takes it with F.

## Capturing a place

The action **Capture a place**: choose who does it (a soldier, a group, all friends or Germans) and where (a house, building, area or point). They run from cover to cover, go in and kill the enemies there. A locked door is broken in.

- **When it is taken** they hold it, follow you or stay where they are.
- They also kick in locked doors inside that stand in their way. If they never go up, an invisible wall on the stairs may stop everyone: select it and set **Stops** to **The player**.
- The next action starts only when the place is taken, so put **Complete the objective** right after it.
- On the map: select the soldier, right click the house or area and choose **Capture this place**. **Make a scene** has it too.
- If all of them die, it still counts once you have cleared the place and stand in it.

## Zone rules: time and the fire of the commissars

- The event **Stays in a zone for some time** runs when the player has been in the zone for as long as you choose. Outside, the clock starts again or goes on later.
- The event **Everybody in a zone is dead**: choose a zone and who counts (**All Germans**, a group…). When all of them are dead, the actions below it run. A man who walks out has to die too, unless you let him count as gone.
- The action **Zone rule: a penalty for the player** says what happens when he enters or leaves a zone. With **Soldiers fire at him until he obeys** your own commissars shoot at him and stop when he obeys.
- Ready-made: **Ready scene › Forbidden zone: the commissars fire**.

## Hiding friends on the compass

**Mission › Compass** sets it for the whole mission. The action **Friends on the compass** changes it during play.

For one soldier or group select him and answer **Shown on the minimap?** His answer goes before the setting of the mission: hide everybody and show only the leader if you like. During play **Change a fine setting of a soldier › On the minimap** changes it.

## Carrying a wounded man

In **Make a scene** tell a group to **Carry a wounded man**. Then click the wounded man, or place a new one with **American**, **British** or **Soviet**, and show where he is to be brought. A soldier runs to him, takes hold of him and drags him there, round the walls.

| Setting | What happens |
|---|---|
| **Anyone / The nearest** | Who of the group goes. If you choose a single soldier, he goes |
| **The carrier cannot die** | He does not let go under fire. If he can die, another man of the group takes over |
| **The wounded man can / cannot die** | Whether he may die on the way |
| **If the wounded man dies, the other** | Goes back to the fight, stays beside him or dies as well |
| **Enemies fire at the carrier** | Whether they shoot at him |

The ready scenes have one each for an American, a British and a Soviet wounded man.

## Attack waves
**Make a scene › Attack in waves**: waves of tanks, trucks or soldiers, from one or several places.
- With **Before the last is destroyed the next one: Waits**, a wave waits for the one before it. With **Comes**, waves come at the interval you set.
- **At most at once** keeps the map from filling up.
- Each vehicle can have a star on the compass, removed when it is destroyed.
- The next step starts when all waves are over.

## Settings of areas
Battle area, Defence, Allied reinforcements, Alarm area and plain Zone are laid out alike:
- **What happens in the game?** at the top tells your choices in plain sentences.
- A **red line** names what is missing; a click opens that step.
- Below are numbered steps: when, who, from where, how many. Click one and answer its question. Details are under fine tuning.
- A spawn point tells which area uses it.

In **Allied reinforcements › Do they jump walls?** click one or more places on a wall and put the point they come from behind it. When friends fall, new ones climb over and jump down.

**High earth:** when you raise the ground beside a house with **Ground › Raise**, the earth leans on its walls; inside and in front of the doors it stays level. If you do not want that, choose **Is levelled** under **What happens to raised earth beside it?** To fill the back of a wall select it, press **Choose the side** on the right and move the mouse to one side: the part to be filled is shown in yellow, a click fills it. The earth has three shapes: a **wide slope**, a **square with sharp corners** and a **square with soft corners**. The squares get wider as you move the mouse away from the wall. **Move to the other side** swaps it. Earth you raise with the brush beside a wall stops at the wall too.

**A house beside a pit:** you can place or drag a house to the edge of a pit you dug, and the pit stays as it is. The house gets a stone base underneath; inside and in front of the doors the ground stays level. If you want the pit filled, choose **Is filled and levelled** under **What happens to a pit beside it?** Houses placed before 0.54.0 are set to **Is filled and levelled**; choose **Stays a pit** once.

**Allied reinforcements › Who comes?** takes several soldier types. Plus and minus set who comes more often.

## Defence: hold off the enemy

For “the paratroopers have taken the house, the tank is here, now Germans come from three sides to take it”.

1. Put the places the enemy comes from with **Zones › Spawn point**. Use several, away from the target.
2. Place **Zones › Defence** and click it.
3. **When does it start?** When the scenario starts it, when an event is over (the one that brings the tank, for example), when you enter a zone, or at the start of the game.
4. **Who comes?** Kar98k, MP40, STG44… Add as many types as you like. Plus and minus set who comes more often.
5. **What do they go for?** Take a place (house, zone or point), kill you, or kill the friendly soldiers.
6. **When is it over?** When a number of enemies is dead, an objective is done, the time is over, or the scenario ends it.
7. At the bottom are its **Events**: add what happens when it begins, when it is won and when the enemy takes the place.

Taking a place: the time runs while there are more of them inside than of us, and runs back when you push them out.

### Enemies jump over a wall
Click the defence, open **Do they jump walls?**, press **Pick on the map** and click a place on a wall. Every click adds one. Each attacker takes the place that suits his way; who cannot walk there comes the other way round. **How many of them jump** lets the rest walk.

### Tanks and trucks in a defence
1. Place the vehicle on the map and draw its route.
2. Click the defence, go to **Do tanks and trucks come?**, press **Pick on the map** and click the vehicle.
3. For each vehicle type after **how many dead** it comes. 0: as soon as the attack starts.

- A tank counts as 1 enemy, a truck as many as the men in it. They are part of the total: when 9 of 50 come by truck, 41 come on foot.
- When the truck stops the men get out and join the attack.
- The defence is not over while the tank lives. Remember to place a Panzerfaust or tank hunters.

### Stages: something happens when 60 are left
Click the defence and go down to **Stages** on the right.
- **Add a stage** and type the number: “60 enemies are left”. **Split into 2, 3, 4** sets them all at once.
- **Add an event** under the stage says what happens: a tank, reinforcements, somebody speaks.
- **Loop:** repeats the steps inside it at a set interval. Choose when it ends: after so many times, when a signal arrives or with the mission. The seconds are counted from start to start. A **spawn** step inside brings new soldiers or vehicles every time. To begin at the start of the mission or on a signal, put the loop into that event. One button puts all steps of an event into a loop. At most 29 soldiers live at once; the next ones wait until there is room. Soldiers of another event that is only started from the loop do not come again: put the spawn step into the loop itself.
- Type a name into **Send a signal** and that signal is sent at this moment. Another event can wait for it with “Signal arrives”.

## Soldiers do not appear before your eyes
Every soldier who comes later, and every battle zone, has the setting **How he appears**:
- **On his spot, while I am not looking:** he waits until you look elsewhere or a wall stands between. The original missions do the same, and it is the default.
- **At a hidden place nearby:** the program finds a place around him that you cannot see and that can be walked on.
- **At one of my places 1, 2, 3, out of sight:** choose **Pick on the map** under *Which places?* and click them in order; an empty place gets a new one. He appears at place 1 if you do not see it. If you see it or stand very close, at place 2, then 3. If you see them all he waits until you look away. *In which order* also offers a mixed order.
- **At once, even in plain view:** for cinematic scenes.

**Least distance from me** keeps him from appearing right behind you. When **Waits at most** is over he comes anyway; 0 waits on. Vehicles have the same setting.

## The army of the player and automatic saves
On the **Mission** page:
- **Which army is the player in?** American, British or Soviet. It changes the arms, the pictures for defeat and victory and the usual weapons. Weapons you chose yourself stay. Choose the men beside the player on the map.
- **Automatic saves › Add a save:** the game saves when the player enters a zone, when a signal arrives, when an objective is done or when enemies are dead. A badly hurt player is saved once he is better.

Short way: select a zone on the map and choose **When the player enters, the game: Is saved**. For other moments there is the action **Save the game** and the step of the same name in the scene strip.

## Stealth and alarms
Place an **Alarm area** from the Zones tab. Choose how far it reaches and who is alarmed.
- **They stay calm until then:** they guard and walk their routes and do not shoot at you.
- What raises the alarm: a shot inside the area, being seen for some seconds from a set distance, one of them being hurt. With **No alarm** for that last one, a blow with the rifle butt stays silent.
- **On alarm** they attack you, gather in the area and defend it, or fight from where they are.
- **Which sounds play:** a siren, a klaxon, a camp announcement, a radio or a sound of your own. You can add several. Each has its own settings:
  - **Where it comes from:** a loudspeaker pole, an object, a vehicle or a marker on the map.
  - **How it plays:** without a break, again each time it ends, or once.
  - **When it stops:** after a time, on a signal, whichever comes first, or never. The scenario action **Send a signal** sends it. Switching the alarm off silences the sounds too.
- The same sounds work without an alarm: the action **Siren, call or radio**.
- The **loudspeaker pole** is at the top of the Objects tab and in the Sound tab. Megaphones or speaker boxes, 1 to 4 of them. The game has no such pole, so the program builds it from the game’s own megaphone and speaker models.
- The scenario has the events “The player shoots” and “The alarm is raised”, the condition “Alarm raised” and the action “Raise or switch off an alarm”.
- **To start unarmed** choose no weapon on the Mission page and place one to be found on the map.

## Speech: Foley, Price and the others
On the Dialogue page **Speech of the game** lists every line of the game by person: Captain Foley 1, 2, 3… Click a line to hear it, read it and see its movement in 3D. **+** adds it to the dialogue. The text comes in the language of your game.
The game draws the subtitles itself, so their place, font and line breaks are those of the original missions. A player who turns subtitles off in the game options does not see yours either; use **Message on screen** or an **objective** for a text he must not miss.

- Select a soldier, vehicle, radio or object on the map and press **Make it speak**: it says the chosen lines when you come near. Change the moment on the Scenario page.
- **When is it spoken?** Choose it in the box above the lines: when the game starts, when an event starts or is over, when a soldier dies, when a tank is destroyed, when the player enters a zone. Next to it you set how many seconds later. A dialogue can have several moments.
- Anybody can say any line: change **Speaker** in the row of the dialogue.

## Vehicles: seats, convoys, chases, crashes
- **Which seat:** in the action **Get in a vehicle** choose **Which seat**: the driver's seat, beside the driver, the back or the machine gun. Left empty he takes the first free one. If the chosen seat is taken he takes another.
- **How he gets in:** the default is **The one that fits**. He climbs into the back of a truck, a driver uses the door, and he jumps into a Kübelwagen. You can also choose one of three climbs, no animation, or any animation from the list. The man runs to the vehicle and waits for his turn, and the vehicle does not leave before everybody is in.
- **Who gets out and how:** in **Unload the men** choose all of them, all but the driver, or only one soldier. The animation can be chosen as well.
- **The player gets in:** when he is near he walks to the tail and climbs into the back. **Put the player in a vehicle** has a setting for the seat. To have him in the seat at once, as before, change **How he gets in**.
- **The crew jumps out of a tank that blows up:** select a Tiger or a Panzer IV and set **The crew when it blows up** to **Jumps out** or **Stays inside**. From a new tank two men jump and die as in Trainyard. **How many get out** is one or two. You choose where each of them goes: on top of the tank, left of it or behind it. Nobody jumps out of a Soviet tank.
- **The crew survives:** set **What becomes of them** to **They survive** or **One dies, one survives**. Then choose where they run, what they do and their tag. In the scenario the event **The crew of a tank got out alive** works together with this tag.
- **Friendly vehicles on the minimap:** Soviet tanks and trucks are marked on the minimap like friendly soldiers. Set **On the minimap (compass)** to **Hidden** if you do not want that.
- **When somebody gets in a vehicle:** choose the event **The player or somebody gets in**. In **Who** take the player, a soldier, a tag or all Germans, and choose whether the first man counts or all of them. The event for getting out works the same way.
- **Unarmed soldiers:** select the soldier and set **Weapons** to **Unarmed**. His hands are empty; he goes where he is told but never fires. The action **Give or take the weapon** changes it during the mission.
- **Colour of the name:** the name of a friend turns from green to red as his health falls. A man with a health of 1 is red. **Colour of his name** makes it always red, yellow or green; his health stays the same.
- **Health of the men inside:** under the cards **Health of all** takes weak, normal, strong, very strong or a number of your own. Click a card to set only that man. The vehicle has its own health. The crew of a flak gun works the same way.
- **The player starts in a vehicle:** click one of the seats in the back and choose **The player starts here**. The player begins the mission in that seat and is free together with the men, at the end of the way or on **Unload the men**.
- **Who is inside:** pick a soldier for each seat or leave it empty. Foley, Price and the others are under **Heroes**. To put a soldier or hero from the map into a vehicle, select him and right click the vehicle: **Get in this vehicle**. They take the free seats of a truck, halftrack, Kübelwagen or motorcycle. Tanks and halftracks bring their own machine gun; it goes away when the vehicle blows up.
- **Soviet truck:** on the *Vehicles* page. Like the German one it carries a driver and eight men, Soviet soldiers by default. The game has no wreck of this truck, so it burns as it is.
- **Which weapons does it use:** select a tank: main gun and machine gun, main gun only, machine gun only, or never. **When does it fire** sets both. In Expert mode the machine gun can have a time of its own.
- **The machine gun of a tank:** only the one in the front of the hull fires, at targets in front of it. The turret turns to the target but fires only the main gun.
- **Another one after a death:** select the soldier and set *How many more come after a death?* and *How many seconds after the death?*. The new man appears out of sight and takes over the last task of the dead one: he goes to the machine gun, holds the house, attacks, walks the route or follows you. An MG42 nest with a gunner has the same two settings.
- **MG42:** click sandbags, a wall or a window. The gun rests there and the gunner stands, crouches or lies to suit it. Dragging it works the same way. He can join a **Group** like any soldier; **When his group is sent somewhere** says whether he stays.
- **Which way a door opens:** select the house and choose into the house or out of it in the list **Doors**. Where a wall is in the way it opens to the other side.
- **Which way a door breaks:** with *Break doors* the door opens away from the nearest soldier: a man inside breaks it outwards, one outside inwards. *Which way* sets it by hand.
- **A bomb from the sky:** turn on *A bomb falls from the sky* in the action *Explosion*. When the place is a breakable part of a wall, that part always breaks.
- **Events that wait for a signal:** the event that waits and the one that sends need the same signal name. You are warned when nothing sends it.
- **Orders to a tank in a scene:** *Opens fire* (the button in the box chooses the weapon), *Aims at this*, *Fires one shell*, *Ceases fire*. With a tank selected you can also right click something on the map (a house, a soldier, an object) to aim its gun or fire one shell there.
- **How it stops:** the driver sees the end of the way coming and takes the speed down bit by bit (30, 29, 28 … 10), then stops. *At once* stops like before. It also pulls away gently, and slows down before sharp bends unless **Take bends at full speed too** is on (Expert).
- **When somebody is in the way:** the vehicle can stop for its own side or for everybody. It drives on when the way is free; after 8 seconds it creeps on, so the mission cannot get stuck.
- **Smoke and slow down below half health:** a vehicle that was hit hard smokes and loses speed.
- **A called vehicle that waits:** let one event bring the vehicle and another one say “A standing vehicle drives off”. It stands at the start of its way until that order comes.
- **The trip in one line:** with a vehicle selected you see how many metres and seconds its way takes, how many bends and waits, and a button that shows where it stops. Speeds are also given in km/h.
- **Vehicle ahead in the convoy:** follows it and keeps the distance. With **Chase** on, it speeds up to catch up and does not stop.
- **Chase scene:** select the chaser, choose the vehicle of the player under **Which vehicle does it follow** and switch on the chase. **Where does it drive then** puts it behind you, on your left or on your right; once there it drives at your speed. The chaser needs no route of its own.
- **When the chase starts:** from the start, when the player enters a zone, or by an event. In an event use **Vehicle gives chase**; leave its target empty for the vehicle the player rides in. A vehicle that drives its own route can give chase too.
- **Hard turn:** click a route point while drawing or later and choose **Hard left**, **Hard right** or **Swerve left and right** below. The vehicle does not slow down there and the tyres squeal. The driver of a Kübelwagen wrenches the wheel.
- **Which way it crashes:** for **When the driver dies** and **Crash a vehicle** choose left, right, straight on or a place on the map. **Leave the road, hit something, blow up** is the crash of the Normandy road.
- **What they do after getting out:** they fight the enemy, unless you choose that they follow you, stay where they got out, or take cover. With **Take the nearest cover** nothing has to be chosen on the map: everybody runs to the nearest free cover as soon as he is out, and changes it when he is hit, when the enemy gets behind him or when he sees nobody for a while.
- **May he get out:** not before the end of the way (default), never, or whenever he likes. The action “Leave to get out” changes it during the mission.
- **A tank that pushes a wreck:** turn on **When a vehicle pushes it** on an object and place it on the route. It swings aside or slides in front. The scene of Dawnville comes ready as “Tiger pushes a wreck”.
- **One man of a truck:** right click him on the map and open his settings. Health, weapon, accuracy, grenades, cannot die and the name on the screen are his alone.
- **Arriving by truck:** you stand fixed in the back during the ride. When the truck stops you are free and jump down yourself. The event that lets you off can still put you beside the truck.
- **When the driver dies:** drive on, flip over, spin and burn, leave the road, blow up, or stop.
- **Panzerfaust man:** when close enough, the man in the back takes aim. If nobody shoots him in time, the vehicle ahead blows up.
- **Cannot explode** makes a vehicle take no damage.
- The player gets in with F or by coming close, and sits where you say.

## Flak guns

A flak panzer, an 88 mm gun and a four-barrelled gun are below the vehicles.

- **Crew:** put any German in each place or leave it empty. **Job of the crew** is firing at the sky, firing at a target you choose, or waiting. The flak panzer only fires at the sky.
- **The player can use it:** the 88 and the four-barrelled gun are taken with F. A crew has to be dead or gone first. The card “88, free for the player” comes without a crew.
- **Planting a bomb:** turn on **The player can plant a bomb with F** in the settings of the gun. In the game walk up to the pulsing pack on the gun, look at it and press F. A clock runs, then the gun blows up. The event “flak destroyed” follows.
- **Health of the gun** and **What damages it** set how much it takes. Planting a bomb with F is a separate switch.
- A crew that leaves its gun defends a point, attacks the player or follows a route.
- **What destroys it:** tank and gun shells, panzerfausts, and grenades or explosions are separate switches. Rifle and machine gun bullets never hurt a gun. For a gun that only a bomb destroys, turn the three off and leave the bomb on.
- In the scenario **Order a flak gun** starts and stops the fire, names a target, locks the gun or blows it up. Events: “flak destroyed”, “A crew leaves its gun”, “Player takes a gun”.

## Ready-made objectives: documents, radio, flak, bomb, tank

The text, star, number and end of the objective are settings of the thing itself. Do not make an event for them.

1. Open **Zones** on the left. **Ready-made objectives** is at the top.
2. Press a card and click the map. The objective gets its text, a star and the lowest free number.
3. On the right open **Is this an objective?** and write **What does the objective say?**
4. Choose **When is the objective given?** At the start of the game, when the player enters a zone, or after another objective.
5. If it comes later, choose whether the thing is there before that.
6. Press **Check**, then **Play**.

| Objective | What the player does | It is done when |
|---|---|---|
| Take the bag, set up the antenna | takes the bag with F, sets up the antenna with F | two objectives: the bag is taken, the antenna stands |
| Steal the documents | Takes them with F | they are taken |
| Destroy the radio | Holds F for 3 seconds | the radio is broken |
| Report by radio | Presses F | it is used |
| Destroy the flak | Plants a bomb on the gun | the gun blows up |
| Blow up a building or vehicle | Plants a bomb | the bomb blows up |
| Defuse the bomb | Holds F before the time is up | it is defused; it fails when the time is up |
| Throw the switch | Presses F | it is used |
| Destroy the tank | Panzerfaust, bomb, tank hunters… | the tank blows up |

- **Make an objective of something already there:** select the interaction, flak gun or tank and set **This is an objective** to **It is one**.
- **Several things, one objective:** select the flak guns, papers, radios, bombs or tanks together (with Shift) and press **Make these 4 one objective**. They may be mixed: two papers and a radio. The player reads **Destroy the flak guns [Remaining: 4]**; the number goes down with each one and the objective is done when none is left. You can also select one and answer **Which ones count?**. One objective counts 8 at most.
- **One after the other:** in the second one choose **Another objective is done**, then the first objective.
- **A bomb to defuse:** it starts ticking when the objective is given. To start it when the player comes near, choose **The player enters a zone**.
- **What is blown up:** after placing “Blow up a building or vehicle”, choose in its settings what the bomb destroys.
- **More things to happen:** add doors, enemies and the like under **What happens when it is done?**

**Check** finds these and repairs them with one press:

| Warning | Repair |
|---|---|
| The thing is off until the scenario switches it on, but no event does | Show it from the start |
| The star is on this thing, but doing it completes another objective | Let it complete this objective |
| The condition is not met at the moment of the event, so it never runs | Wait until the condition is met |
| The vehicle appears at the first point of its route, far from where it stands | Start where it stands |

### Take the bag, set up the antenna

As in the mission Pathfinder. Press the card **Take the bag, set up the antenna**, click the place of the bag, then the place of the antenna. The two objectives come linked. The place of the antenna shows, yellow and see-through, when the bag is taken. Once set up it becomes the real antenna with its sound, and its hum is heard near it.

- For an antenna alone use the card **Set up the antenna**. If the map has a bag without an antenna, it belongs to that bag.
- **Which sound goes on afterwards?** under **How is it done?** changes or removes the lasting sound. Everything used with F has this setting: an engine, a radio, a generator. It stops when the scenario switches the thing off.

## Objectives, stars and pulsing objects

The card **Give an objective** adds a line to the list and a star to the compass.

- **Where the star is:** a point, a zone, an object, a tank, a flak gun or a soldier. The star travels with a moving tank.
- **Done by itself when the target is destroyed:** the objective ends when the tank blows up. No extra event is needed.
- **Optional objective:** “(Optional)” stands in front of it and the mission can end without it. Use **Objective failed** when the chance is gone. The text in front can be changed.
- **Move the star** takes the star of an objective to a new place. There is an event “An objective is done or failed” and a condition “Is an objective done”.
- **Objective that counts down (4 left, 3 left…):** choose several flak guns, tanks, bomb points or soldiers. The list shows how many are left, each loss is also shown on screen if you choose **The number left in the middle of the screen: Is shown**, the star goes to the nearest one left, and the objective is done when none is left.
- **Name and number:** give the objective a name on its card (only you see it). **Complete an objective**, **Objective failed**, **Move the star** and the like offer it by name, or you type its number. It is shown as “Wooden house (#2)” everywhere. When its number changes, everything tied to it goes along.
- **No number twice:** a new or duplicated objective takes the lowest free number by itself. The list shows the objective next to each number, and taken numbers cannot be chosen. There can be 15 objectives.
- **Pulse as a mission object** is a setting of every object, weapon and use point: a panzerfaust box, papers, a radio. Choose colour and speed, or switch it from the scenario with **Pulse on / off**.

The ready scene **Destroy the tank mission** comes with all of this set up.

- **Weapons on a wall:** set **How it lies** of a weapon to “Leaning on a wall”, put it at the foot of the wall and turn it with the blue ring. The red and green rings set the tilt by hand. A panzerfaust can be a single one or a box.
- **My weapon takes its place:** the player takes it with F and the weapon in hand stays there with its ammunition. After firing the panzerfaust the player goes back and takes it again with F. You choose how many a box holds; 0 never runs out.
- **Panzerfaust box:** *Soldiers › Gear › Panzerfaust box*. Choose on the right how many it holds in total (1 to 20, 0 never runs out). Exactly that many are seen: four in a box, more of them in boxes stacked on each other, and the box gets emptier with every one that is taken. Close to the box the text of the game itself appears: “Press [F] to take a panzerfaust.”
- **A soldier fires a panzerfaust once:** select the soldier, right click the target (a tank, a soldier, a breakable part, any place) and choose **Hit this with a panzerfaust…**. When it is time he gets a panzerfaust, steps out of his cover or, if that is not enough, goes to the nearest place that sees the target (from outside he does not enter a house), cannot die until he has fired, and does not miss. Then he has his own weapon again and goes back to his window, machine gun or way. In a scene the step is called **Fires a panzerfaust**; the scenario page also lets you choose the place he fires from.
- **Send a soldier to a cover point:** select the soldier, right click a cover point and choose **Take this cover…**. On a wall, a crate, a window or an empty place it is **Take cover here…**, and the nearest cover is found for you. No house is needed and no door is touched. On the scenario page you can add several cover points for several men.
- **Change the health of a soldier with an event:** **His health changes** in a scene, **Change the health of a soldier** on the scenario page. For example 2500 before he fires a panzerfaust and 5 afterwards. A normal soldier has 100. While he cannot die, the new health waits until that ends.

## Several things that start one event
Under **When this happens** of an event there is the button **Add another thing that starts it**. One event can have up to 6 starters.
1. Open the event in Scenario, press **Add another thing that starts it** and choose: a door opens, a signal comes, an enemy dies and so on.
2. Say above them whether **one of them** is enough or **all of them** are needed.
- **One of them:** the event runs as soon as the first of them happens.
- **All of them:** each has to have happened once. They need not happen together, and the order does not matter.
- If something has to be **still true** at that moment (for example “the truck is alive then”), add a **condition** instead of a starter.
- The pen opens the settings of a starter, the cross takes it out.

## Open, break and lock doors
**Zones › Actions** has two parts.
- **Doors: open, break, lock:** choose a card, then click a door on the map. *F breaks it open* (pressing F breaks the door and it stays open), *F opens and closes it, Breaks when shot, Blown open with a bomb, Stays locked.* For a door of a building click the building first.
- **What opens or breaks the door?** The card asks step by step:
  - **A lever opens / breaks a door:** click the door, then the place of the lever.
  - **Opens / breaks when you enter a zone:** click the door, then the place of the zone.
  - **A soldier breaks it:** click the soldier, the door, then the place of the zone. When you enter it the soldier runs over and breaks the door.

## Breaking doors and jumping walls

- **A soldier breaks a door in:** one soldier, a tag, or any German or ally. The nearest or a random man goes. **Men who cover him** line up along the wall beside the door, and everybody goes in when it breaks. If he dies on the way, the nearest soldier of his side takes over. With **Cannot die until the door is open** he survives until then and can die again afterwards. A soldier you set to **Cannot die** (Foley or Moody, for example) stays that way.
- **The easy way:** choose the recipe **Germans over the wall** in Make a scene and show on the map where they come from and which wall they jump. **Ready scenes › Germans over the wall** brings the wall too. In a scene you already have, use **Come over a wall**. For a soldier on the map, select him and right click the wall: **Jump over it**.
- **Several places and men:** after choosing the wall press **Add another place**. Three places mean three men. **Seconds between two men** set to 0 lets them all jump at once. The green ring is the place, the arrow is the way they jump.
- **Where does he cross?** The program finds the top of the wall; the yellow ring on the map is the place and the green line is his way. Select the climb-over point and drag the blue cube up to make him jump higher. It never goes below the top of the wall, or he would pass through it.
- **Send men over a wall (Scenario):** place a **Climb-over point** from the Route tab and turn its arrow the way they jump. The card sends a unit, a tag or a team over one after another. Men who are not on the map yet appear behind the wall. Afterwards they fight, go to a place, or go there and disappear.

## Doors one by one
- **Which door gets broken?** When a scene asks for a door, the doors of the building are listed by name: Front door, Back door, Inner door... Point at a name and that door lights up on the map. You can also click the door itself.
- **No door inside?** Pick an empty doorway, marked with **+**. The program puts a door there and the soldier breaks it.
- The doors of a new house or building are **locked**, those inside of a house too, and the scenario opens them (**Open / close a door**, **Break the door**). For doors the player opens with F, change the door setting of the building. F on a locked door makes no sound. Doors of older maps stay as they were.
- **Opens, Breaks:** select the building and look at the **Doors** list on the right. Each door has two switches. With both off the door is locked: only the scenario opens or breaks it. A right click on a door shows the same switches.
- **At the start the door: Stands open:** this door is open when the mission begins, for soldiers and the player. A door that opens with F can be shut again. To keep it open for good, switch off both Opens and Breaks for it.
- **A door anywhere else:** **Build › Add a door**, then click a doorway. The door takes the size of the opening.
- **Double doors:** a wide opening gets two leaves; the left one opens to the left, the right one to the right, both face the middle.

## Make a house: draw your own

Open **Make a house** on the left and choose a start (small house, two-storey house, large house, raid house, empty shell). The house is put on the map and the workshop opens: steps on the left, the plan from above in the middle, a 3D picture on the right. A chosen part shines in all three: the wall picture, the plan and the 3D picture. You can also click a window, door, room or thing in the 3D picture. You can also select a house on the map and press **Open in the house workshop**; its walls and rooms come along.

1. **Size:** width, depth, storeys. Add the stairs, move them by clicking the plan, turn them round. Their railing can be left out.
2. **Walls** has two tabs. **Outside:** click a part of the outer wall and make it a window, door, shop window, wide gate or plain wall. For a door, *How far a door opens* sets the angle and a green slice shows it. The style and the extension are here too.
   **Inner walls:** hold and drag to draw a wall. Then choose a door, an opening, a double door, a wide opening or a hatch and click a wall. **Select and shift** lets you drag walls and doors, Delete removes them. A storey can be copied to another.
3. **Rooms and furniture** has two tabs too. **Rooms:** click a room and choose what it is; it furnishes itself. Each room can have its own walls, floor, ceiling and lamp.
   **Furniture:** choose a thing and click its place. Cupboards and couches move to the wall, vases and lamps stand on the table, pictures hang on the wall. Drag: move, **R** and **E**: turn 15 degrees (90 with Shift), arrow keys: fine steps. **Its angle** takes any degree from 0 to 359. The search box looks through all furniture. Click a thing the program placed and all furniture of that room becomes yours.
4. **Look:** shape, texture and chimney of the roof. The tab **Unseen sides** (caulk) takes sides nobody sees out of the drawing.
5. **Finish:** give it a name and keep it. You need not wait for this step: **Keep the house** stands at the top in every step. The house now stays in **Make a house** and in **Buildings › My houses** and can be placed on any map like a ready building. You can also save it as a file for a friend.

Walls shift by themselves so they never end in a window. A room nobody can enter, a thing before a door and an upper storey without stairs are marked on the plan; **Add a door** beside a closed room does it for you. A drawn house works like every other one: soldiers walk in it, open its doors and take position inside.

Limits: walls are straight and at right angles. The inside of an extension is not drawn, it furnishes itself. Windows and outer doors stand in equal parts of the wall.

### Height of the storeys, stairs and raised floors
- **The height of every storey** is set apart in step 1: ground floor, floor 1, floor 2 and floor 3. Walls, stairs, lamps, trims and the ways of the soldiers follow by themselves. The lowest value is a common house, 4.5 m has the high ceiling of a mansion or a shop.
- **Stairs:** click them on the plan to select them. Drag them anywhere, into the middle of the house too; near a wall they stand right at it. **Turn** and **Climb the other way** change the direction. The **Shape** is straight, with a landing or round a corner. **Walls right beside it** puts a wall flush with the left, the right or the back of the stairs, and it moves with them. Width and depth of the steps can be set. The program tells you when there is no room.
- **A room that is not made:** click a room in step 3 (**Rooms**) and choose **Is left out** for **Inside of the room**. Nobody gets in: its open doorways become wall, its windows are curtained and from outside the house looks whole. **Make only this room on this storey** leaves out all others, **Make every room of this storey** brings them back. You can still put a **Door** into your own wall beside it: the door is seen but stays locked. Click the room and choose **Stay locked** or **Become wall** for its doors.
- **Raised floors:** in step 1 (**Size**), step 2 (**Inner walls**) or step 3 (**Furniture**) choose **Single step**, **Raised floor** or **Platform with steps** and click the plan. Close to a wall it lies flush with it. Change its width, depth, height and texture. A high one gets steps at its front; turn it to choose the front. Things you put on it are lifted, and soldiers walk up too. The **raised floor with a railing** is like the one in the raided house of Pathfinder: a railing on its edge and narrow steps in the middle, on the left or on the right. Do you not want the steps? Set **Its steps** to **Without**: a wall and a railing take their place and soldiers cannot get up there. **Where the steps are** can be the left, the middle, the right or **At both ends**.
- **A barricade before the stairs or a door:** put a crate or a cupboard there if you like. The program does not stop you, it only says that soldiers may not get past.

### The raid house
**Raid house** on the page **Make a house** is ready to use: the front door is kicked in, and there is a low hall with raised rooms behind railings on both sides, a way out at the back and five rooms above. The ready scene **A soldier kicks the door in** places the same house with a team and Germans: the men line up on both sides of the door, one kicks it open and they rush in.

### Making a scenario inside a house
1. Press **Make a scene inside** in the workshop, or choose the house on the map and press **Go inside**. The roof opens; choose the storey with the buttons above.
2. Press **Make a scene here**. Choose **The player walks into a room** and click the room: the program measures it. **The player is on this storey** takes the whole floor.
3. Choose what happens: soldiers come, a door is broken, somebody talks, an objective… All of it without leaving the house.
4. The scenes made in this house stay in the bar above as buttons. **Change the house** takes you back to the workshop.

## Cellars and bunkers

Every building can have a cellar. Click the building and choose the way down under **Cellar**:

| Choice | The way down |
|---|---|
| **By stairs** | Stairs between two walls lead down from inside the house. At the bottom is an iron door; open it and you are in the room |
| **By a hatch** | An iron hatch lies in the floor. Open it and climb down the ladder. It opens and closes from above and from below |

For a cellar with a hatch, **Cellar hatch** says what it does: shut at first, open at first, always shut or always open. **Side of the ladder** and **Side of the hinges** set the directions. They are never on the same side: when you choose one, the other goes across. The ladder is made of wood or iron.

**Make the inside of the cellar** opens the house workshop for the cellar: draw inner walls, divide the rooms, say what each room is, place iron doors and furniture. When you are done choose **Back to the building above**.

The doors of the cellar are in the list of **Doors** too: they can start locked and be opened by an event. Soldiers use the stairs by themselves. Only the player climbs a ladder; put soldiers for such a cellar inside it.

**A larger cellar:** open the step **Shape** in the house workshop. **Add a room** draws a new room beyond the house, **Draw a tunnel** joins rooms, **Make it larger** adds open space. With **Pull one room** click a room and pull a yellow handle: only that room grows or shrinks. **Pull a whole part** changes all rooms in it together. The earth above stays as it is. **Check** tells you when it leaves the map or runs into another house.

A soldier told to leave the cellar opens the doors that open by hand. Locked ones stay shut.

**Buildings › Bunkers** has ready ones: a lookout, a bunker with a hatch, an underground bunker, a command bunker and a house with a bunker in its cellar.

There is no cellar on the map of an original mission or under a house that collapses in the game; **Check** tells you so.

## Taking position in a house
Places a soldier or a group in a house, a building or an area.

1. Press **Make a scene** and choose when it happens (for example: the player gets to the house).
2. Bring the soldiers, choose **Take position in a house** and click the house or area. Shortcut: with the soldier selected, right-click the house and choose **Take position in this house**.
3. Set the numbers if you like. Without them the program shares the men out: entrances first, then windows, inner doors and rooms.

- **Door by door:** entrance doors and inner doors are listed by name, and the names show on the map. 0 to 4 men stand beside each. With 0 nobody stands there.
- **Floors:** say how many men are on each floor. Men at the doors of that floor count too.
- **Machine gun:** choose one nearby and the nearest man takes it. With **Another one takes over when the gunner dies** the nearest man of the group follows him, as long as anyone is left.
- **Who stands exactly where?** Every man has a **Choose** button. Press it and click a blue dot (window, door), a cover point of yours or any spot in the house. He goes there and stays. The floor buttons above take you to another floor. When you enlarge the house his place goes along.
- **Changing places:** **When needed** (whoever sees the enemy stays; he moves when he sees nobody, the enemy comes from behind or his window is shut), **At intervals** (you set the seconds) or **Never**. They never leave the house; when one dies, a man without a place takes his.
- Coming from outside they open the doors of the house themselves. Doors that are locked or need a bomb stay shut.
- A man who finds no way to his place takes the nearest free one instead of standing about. A place that furniture shuts in on all sides is left out.
- You are warned when there are not enough men. Most buildings of the game have no doors that open; windows, cover and rooms are used there. An area needs cover in it (walls, sandbags, cover points).

## Groups: one order for many soldiers
Example: 7 or 8 Germans wait in a house. They stay hidden until you arrive. Then one takes the machine gun, one breaks the door and moves out, the others take cover inside.

1. Select the soldiers together: Shift click them, drag a box, or select the house and choose **Select the men inside** on the right.
2. Type a name under **Group** on the right (for example: house) and press **Add**.
3. Press **Give the group an order**. When most of them stand in one house, that house is chosen by itself; otherwise click a house or an area.
4. Choose the **machine gun**, **the one at the door** (breaks it in or opens it quietly) and **where he goes then**, and how many men stand at each door and floor.
5. Choose when it starts.

- With **Hidden until they are called** the group is not on the map at all before the scene starts.
- The man nearest to the door opens it and goes on from there. When he is shot the nearest other man takes over. The others stay where they are.
- You can give the same group more orders later: attack, go somewhere, follow me.
- Click a name under **Groups** at the top of the list **On the map** to select all its men. A soldier can be in several groups.

## Falling back
Right-click a soldier and choose **Fall back to here…**, or choose **Falls back** / **A group falls back** in a scene. Then set:

- **When:** the usual choices and **Only a few men are left** (how many of which unit).
- **Where:** one place or several. With several the men spread out.
- **On the way:** they shoot or they do not. A man who stops too long to shoot holds his fire and runs on.
- **When they are there:** they hold the place, disappear when you do not look, or disappear at once. A man who disappears counts as dead.

The Expert view also has **Nobody comes after them**, on by default.

## Following the player
Choose **Follows me** in a scene and set the distance with the button below it: **Right beside me**, **Near me** or **Around me, far off**. A soldier whose task is **Player's squad** has the same setting in the panel on the right, **How close to me?**, and men who arrive later keep to it too. The Expert view takes a number. In a fight they look for cover and may go a little beyond it.

With **Moves from cover to cover** on they behave as in the American missions of the game: they take the nearest cover beside you whether there are enemies or not, and change it as you move on. Without cover near by they walk beside you. It is on for new soldiers and off in maps made before 0.5.3; select the soldier to switch it on. In a scene the same button reads **Cover to cover / Walks beside me**.

### Moving up from area to area
In the scenario choose **Move up from area to area with the player**, say who, and give the areas in order. The men go to the first area at once and take cover there. When you enter it they move on to the next one. After the last area they stay or follow you, as you choose.

## Let the program do the surroundings
At the top of the **Ground** page the program looks at your houses, roads and walls, paints the ground, sows trees, bushes and grass and puts things beside the walls.

1. Choose the look: **Let the program choose**, **Village**, **Farm and fields**, **Wood**, **Town** or **Battlefield**.
2. Say how full it is to be and where: the whole map or only around what you selected.
3. Leave out what you do not want of ground, trees, grass, things and fences, then start it.

You can try another arrangement as often as you like. Nothing you placed is touched, and what you change of the program’s things becomes yours. One button takes the whole arrangement away again.

## Winter and ground

**Season** is at the top of the **Ground** tab. **Winter** turns the whole map into the look of the Soviet missions:

- Snow on the ground, roads, pavements and roofs; bare or snowy trees; no grass.
- Sandbags, barrels and fences wear snow. Sky, light and fog change too.
- **Clothes of the soldiers**: *Winter clothes* or *As I chose them*. A soldier type without a winter uniform keeps its own.

Nothing you placed is removed. **Spring, summer** brings everything back. Original maps can turn to winter as well; their light stays, for it is baked into the map.

Click a card under **Change the whole ground** and the whole map gets that ground. What you painted *Stays* or *Is removed*. On an original map the ground can only turn to winter.

## Buildings of every country

Your own houses have three settings:

- **Windows**: *As the building needs* gives Soviet flats large broken panes, factories steel frames, British houses white shutters and Norman houses green or brown ones. Any other kind can be chosen from the list.
- **Front and rooms**: *Dressed as in the original missions* adds bands, pillars, drain pipes and a porch outside, wallpaper, panelling and curtains inside.
- **Window glass**: none, some or all of the openings get a whole window. Nobody shoots through one. In a house with a machine gun the openings stay empty.

Houses on older maps stay as they are. **Dress them all for their country** on the *Outside* page of **Make a house** renews them in one go.

## Kinds of soldiers

The list of soldiers is grouped. Allies: American, British, Soviet. Germans: Wehrmacht, Waffen, paratroopers, navy, tank crew. Winter uniforms come last in each group.

## Your own campaign, the end screens and weather of a zone

- **After the mission (Mission tab):** choose the next mission, one of yours or an original one. Choose the next one in every mission and you have a campaign; the order is shown as boxes. Open a mission that is not built yet and press **Play** once.
- **The weapons of this map: Go along to the next map / Stay in this map.** Their ammunition goes along too. Nothing goes along to an original mission.
- The next mission starts from the victory screen, once the step **Mission complete** has run.
- **Loading screen:** on the **Mission** page, press the picture and choose one of the game or add your own. The game stretches it over the whole screen, so use the shape of your screen, such as 1920×1080. The game’s own picture may still show for a moment before the map starts to load.
- **Defeat and victory screen:** change the name at the top, the picture and the words. **Add a picture from this computer** takes a JPG or PNG of your own. The same pictures are there for the step **Full screen picture**.
- **Weather of a zone:** place a zone and answer **What is the weather in here?** with **Changes**. Fog, its colour, the background sound and the music change slowly when the player walks in, and go back or stay when he leaves. The sunlight is part of the map and cannot change in the game.
- The step **Change the fog** can change its colour too.
- The step **Change the daylight** turns the day into night, sunset, a coming storm or your own colour, and back. The game bakes its light into the map, so this is a colour in front of the picture: shadows do not move, and the compass and health bar get darker too.
- The event **Player points his gun at** starts when the player keeps his gun on a soldier, a vehicle or a place for as long as you say. The game does not tell whether he uses the sights, only the direction counts.

## Ideas: when you do not know what to build

The page **Ideas** at the top has four parts:

- **How to design a map:** short lessons with pictures about the beginning, the middle and the end, cover, sizes, light and testing.
- **Find an idea:** a place, a beginning, a job, a trouble and an end. Keep a line with **Hold this** and change the others with **Another idea**. **Place it** puts the ready scene of that line on the map.
- **My plan:** your own notes for beginning, middle and end. They are saved with the mission and never go into the game.
- **Look at my map:** what the map lacks and what is done. The button beside a line takes you to the place where you can add it. This is advice; the mission works without it.

## Mills and the stone arch

**Buildings > Buildings > Mills, well** has a stone well with a crank, a stone windmill, a wooden windmill and a water mill with a wheel. You can go into all three mills. **Start and end of a stream: stone arch** is clicked onto a stream you have drawn: it stands across it at the height of the water. Put one at the start of the stream and one at its end. Place the water mill on the bank with its wheel towards the water.

### Textures, rugs and rooms of your own
- **Walls, floor, ceiling of a room:** click the room in step 3 (**Rooms**). At the top press **Walls**, **Floor** or **Ceiling** and click a picture. **Use these textures in every room of this storey** makes them all alike.
- **One inner wall:** click the wall in step 2 (**Inner walls**). Choose a texture for **Both sides**, the front or the back.
- **Rugs:** group **Rugs** in step 3 (**Furniture**): plain, bordered, oval, round and long ones. Click a rug to change its cloth, size and angle.
- **Your own room:** furnish a room, write a name under **Your own room** and press **Keep this room**. In another house click an empty room and press your room in the list: it comes with its textures and furniture. In a smaller room things that do not fit are left out, and the program says how many.

### Making a camp
- **Huts:** eight ready ones under **Camp huts** in **Build**. They stand above the ground with wooden steps at their doors.
- **Raising your own house:** step 1 of the workshop, **Raised above the ground**: on open posts or closed with boards, and how high. Steps come by themselves; furniture and soldiers rise with the floor. A house with a cellar cannot be raised.
- **Flags, posters, signs, watchtower, barrier:** group **Flags, camp** in **Objects**. Click a wall and what hangs goes onto it. A ladder on the back leads up the tower.
- **Texture of the roof:** select the house, or go to step 4 of the workshop, and click one of the pictures. **Every texture of the game** shows the rest.

## Houses on a slope, textures of walls and rooms
- **One side in the earth?** The back, front, right or left leans on high earth that falls along the sides. Windows and doors under it become wall. When the earth is one storey high (136) a door of the upper storey leads out onto it. If no door is left below, one opens on the opposite side.
- **Wall textures:** the small pictures are ready mixes such as stone below and timber above. Under them you choose every storey, the extension and the pointed ends. **Set the sides one by one** separates front, right, back and left.
- **Inside** sets walls, floors and ceilings of all rooms. For one room click it in the house workshop; its panelling is chosen there too.
- **Look of the rooms** (Expert): with **Every room as its use needs** kitchen and bath are tiled, the living room has paper and panelling, a store bare plaster. Houses of older maps stay as they are until you choose it.

## Seeing the light on the map

- The button **Shadows / No shadows** above the map shows the shadows of the sun and the burning lamps much as in the game. Turn the sun on the *Light, sound* page and the shadows turn at once.
- Move a lamp or change its strength or colour, and the light on walls and ground follows. The six lamps nearest to where you look burn live, always with the one you selected. In the game all of them burn.
- On a slow computer the shadows hide by themselves; the button brings them back.
- Original maps are shown in their own light, so the button is not there.

## Windows and shutters
Select a building and choose glass and shutters under **Windows**. A window is there as a whole or not at all; without one an empty opening stays, and one can shoot through it. **Set windows one by one** changes each one on its own; right clicking a window on the map works too. **Glass that breaks when shot** comes with its frame: **With cross bars** or **One piece, no bars**. One sees through it, and when shot it falls into triangular pieces and leaves an opening to fire through. Only in buildings one can enter. **Frame outside** puts wood, stone or brick round the window. In a building of your own **Size and place** sets width, height and height above the floor, for all windows or for one; a single window also moves left and right. Windows of buildings from the game keep their size. Shut windows and windows with shutters can also be put on walls from **Build**.

In a house of your own **Size and place** shows the wall from outside: hold the window in the middle to move it, hold an edge or a corner to change its size. The arrows below move it a little, **+** and **−** change its size. You get this picture in the house workshop under **Outside** when you click a window, with a right click on a window on the map, and under **Set windows one by one**. A window stays inside its own piece of wall.

**A couch across the stairs:** in step 3 (**Furniture**) drop a thing onto the stairs and it lies down on the steps. Under **How it lies** choose upright, on its side, on its back, on its face or upside down, and set its height and tilt.

With **Only for show** switched on, doors and windows close and the inside is left out of the map. Use it for buildings that are only seen from outside: the map builds faster. The shutters can still be set one by one. **Check** warns you if the scenario uses the inside or a door of such a building. The editor, too, draws only the outside of such a building.

**Buildings nobody can get into:** when every way in is shut, nothing of yours stands inside and no event uses the building, the program makes it like one for show in the game and does not draw its inside. To keep the inside, answer **When nobody can get in, the inside** with **Is drawn**.

**Curtains:** select the building and pick one under **Curtain inside**: old linen, white net, red velvet and coloured kinds of them. Below choose **Drawn back**, **Half open** or **Closed**. With **Set windows one by one** every window gets its own.

## Prisoners, mortars, shutters, vehicle speed

- **Prison:** **Structures › Buildings › German** has a prison with six cells and a small one with two: guard room, iron double door, corridor, barred doors, plank bunks.
- **Prisoner:** use the ready scene **Free a prisoner**, or select a soldier and choose **He is a prisoner**. Set how he is freed (his door opens, F beside him, you come near, the scenario), where his weapon comes from (from the ground, his own, none) and what he does then (follows you, defends, goes somewhere, waits). He sits on the map as he will in the game: on the bunk near him, or on one that is put under him. With **Rescue scene › A friend helps him up** the man you choose runs to him, takes his arm and helps him up, as with Price in the castle (ready scene **Rescue Price**). **How his health shows › Red** writes his name in red and shows wounds; it can turn green when he is freed. Right-click him and choose **Set what happens when he is freed**; there are events for **on his feet** and **has his weapon** too. If the player takes the weapon first, he gets up with his own.
- Any soldier can be told to **take a weapon** or to **follow until** you enter an area, a signal comes or the time is up.
- **Mortar area:** a zone with start, number of shells, chance to hit each side and damage to the player. A shell that lands close without killing dazes the player.
- **Shutters:** nobody takes cover at a shut window. The player opens them with F, an event or a soldier can open them. There are twelve kinds.
- **A machine gun behind shutters:** in a scene pick *Shutters open on a machine gun* and click a window. The gun is put into it and stays unseen until the shutters begin to move; you can move it anywhere. Its man then comes from behind, or from the place you set under *Where the gunner comes from*. *A machine gun appears* brings a gun without shutters.
- **Vehicle speed area:** vehicles inside drive at the speed you choose and go back to their own when they leave. A vehicle point also has its own speed.
- **How far a door opens** is set from 15 to 170 degrees; such a door stays on its hinges when it is kicked.

## Planes
**Make a scene › A plane comes**: click the place, choose the plane and what it does on the card. For all settings use the action **A plane comes and performs** in the scenario: where it comes from, how many, the formation, height and damage.
- **Planes:** Stuka, C-47 transport, Condor.
- **A route of your own:** select the plane and right click the places it should pass. Every new point keeps the height of the one before it; the blue arrow changes it. **Check** names points that lie on the ground and **Lift into the air** mends them.
- **Attack:** dive bombing, a row of bombs in level flight, strafing with the machine guns, a low pass.
- **Show:** circle, figure eight, waves, loop, roll, Immelmann, split S, turning back, zigzag, steep climb.
- **Going down:** hit and leaving with smoke, spinning into the ground (parts fly off, the wreck burns), exploding in the air, a belly landing, fleeing from a fighter.
- **On the ground:** landing, takeoff, taxiing, parked. The transport also drops crates by parachute.
- **A plane on the map:** put a Stuka, C-47 or Condor on the map from the Vehicles page and choose **What does the plane do?**. During the mission **Plane performs** gives it something new.
- Planes can be shot down.

## Paratroopers
Place the card **Soldiers › Paratroopers**, or switch on **Lands by parachute** for a soldier. A plane comes and the men jump.
- **Where the plane comes from and goes to:** press the button and click the place on the map. Without it the program chooses.
- **Landing places:** click a blue ring, then drag it: that man comes down there. Or press **Add a place** and click the ground. Without any they spread around the soldier's own spot.
- Height and speed of the plane are in the same panel. How many jump is the number of men.
- **How fast the parachute comes down:** five steps from very slow to very fast, for soldiers and for the player's start.
- **The player jumps too:** select the player's start and switch on **Lands by parachute**. The mission begins as if you had just left the plane.
- To drop them during the mission use **Make a scene › Paratroopers land**.
- **Who jumps:** a card for every man, like the seats of a truck. Click a card to choose his type or take him out. **Add a man** adds one more (12 at most). All groups of soldiers have these cards.
- **Their health:** **Health of all** under the cards is for the whole group. Click a card and use **Health** to change only that man.

### When the paratroopers have landed
In the scenario choose the trigger **Paratroopers have landed** and pick your paratroopers: when **all are on the ground** or when **the first one** is. Nobody waits for men shot in the air. With the player it happens when his own parachute is down.

## Opening text, fades and the countdown

- **Opening text on a black screen** gives the start of the original missions: one row for each line, then the screen opens. The action ends when the screen is clear, so the next action starts at that moment.
- To start something after **Fade out / in**, use the event **A fade is over**.
- **Start a countdown** puts the clock at the right middle (as in the mission that rescues Ingram) or at the top right. **When the time is over** the mission can fail, or the event “Countdown ends” runs. With **Stop when this event happens** you name the event of the job: done in time, the clock goes away and “Done before the countdown ended” runs.

## Barricades, wire, tank traps, mines
**Objects › Barricades**: draw a row of crates and barrels, tank traps, barbed wire, sandbags or wood piles by clicking, double click to end. The pictures below place single ones. Typing “barricade” in the search shows them all.

A line of sandbags uses the piece that fits: long and short ones on the straight, a corner piece at corners, a bowed one in bends, end pieces where it stops.

**Minefield** is in the same place and on the **Zones** tab: hold and drag from corner to corner. For any other shape choose **Minefield, with the pen** and draw its outline. Whoever walks in, the player or a soldier, hears a click and the mine goes off. You choose who is harmed: the zone’s settings have a switch each for the **player**, the **allies** and the **enemies**. Those you switch off set off no mine and are not hurt by one next to them either. Mine signs line up just in front of all four sides by themselves. To leave them out, switch off **Put up mine signs around it** in the zone’s settings.

## Tank hunters
**Make a scene › Tank hunters blow up a tank**: click where the team comes from, choose the tank and, if you like, where they go afterwards. When and on what condition they come is chosen at the start of the scene. Two men climb on, drop a grenade through the hatch, climb off and go to that place.

- **Set up the team** in the box of the step chooses their weapons and the leader. New teams all carry Thompsons (MP40 for Germans, PPSh for Soviets, Sten for the British) and one of them is a lieutenant. An American leader has the II mark on his helmet; you can type his name. The leader opens the hatch and fires inside, the other man drops the grenade.
- The tank fights on while they come: its machine gun and its main gun keep firing, only the main gun never aims at the team. When they climb, the turret stops turning but the gun goes on firing the way it points. It falls silent when the leader fires through the hatch. If an event has switched the main gun off before, it stays off.
- Every soldier has the same two settings: **Which weapon** and **Is there a leader**.

To use men already on the map, select one, right click the tank and choose **Climb this tank and blow it up**.

## Selecting, moving, locking
- **Select first, then move.** The first click never moves anything. A selected soldier, vehicle or object is dragged by its body. Large things such as buildings, walls, roads and zones move with **Move** below or with the arrows.
- After pressing **Move** the thing waits where it is. Hold the button and drag: it goes exactly as far as the mouse. Or click once where it should go. **Esc** puts it back. It stays on the screen even when the mouse leaves the map.
- Click the same place again to select what lies beneath. **Things here** in the right click menu lists them all by name.
- **Go inside** (or a double click) opens the roof; only the inside can be clicked. **Leave** takes you out.
- A **locked** thing is not clicked or moved. Click it and press **Unlock**; zones open the same way. All locked things also stand at the top of the **On map** list on the left.

A moved thing stands on the ground, floor or crate beneath it. Hold **Shift** while dragging to keep its height.

**On a slope it sets itself:** vehicles, crates and weapons lie along the hill; trees, posts and fences stay upright. To change that use **More settings › On a slope**, or tilt it by hand with the red and green rings.

## Drawing walls and roads
1. Pick a wall in **Build** or a road in **Ground**.
2. Click two or three points on the map. **Curved** in the bar at the top runs through them like an arc, **Corners** goes straight. Hold and drag to draw as with a pen. The length is shown beside the pointer.
3. **Enter** or a double click finishes, **Backspace** removes the last point.

While it is selected the panel on the right has **Length and shape**:
- **Length:** type it in metres or drag; the line grows without losing its shape.
- **Straight, Arc, S bend, Corner, Ring:** a ready shape of the same length. **How far it turns** sets the angle.
- **Bend:** how soft the line is.
- **Points:** drag a yellow one to move it, drag a blue one between them to add a point, double click for a smooth or sharp corner, right click to remove.

**Joints are made by themselves.** Bring an end near another road: a green ring appears, the end snaps on and the mouth of the junction grows wider. Two roads that end at each other become one: their edges meet and the picture runs on, whichever way each was drawn. Going on from the end of a line of the same kind makes one line, not two. Return to the first point to close a wall.

**Look of the road:** choose it in the bar while drawing, or later under **Look of the road** on the right. The first box is the look of that kind of road.

All road textures of the game are grouped into earth, stone, asphalt and snow. A texture always runs along the road. If another one from the library lies sideways, press **Turn the texture**.

**Street with pavements:** **Ground › Draw a road › Street with pavements**. A road in the middle and a raised pavement on both sides. Any other road can have one too, under **Pavement** on the right: narrow, medium, wide; both sides, left or right only; its texture below. It opens by itself where a side road comes in and under a house. Soldiers and objects stand on top of it.

**Fences made of boards** (Build › Wall, block) are real boards, not a picture: a farm fence with three rails, posts with two rails, a crooked one, upright slats and a closed board screen. **How old and broken** tilts, breaks and drops the boards. One can see through the open ones, so soldiers do not use them as cover.

### Trenches, trench roads and roads through hills

**Trench:** choose **Trench** under **Draw**, or one of its kinds under **Build**: wickerwork, planks, stone, bare earth. Click along on the map and double click to end. It is dug into the ground by itself.
- Touch an older trench with the end of a new one: they join and the side between them opens. They may cross as well.
- Free ends come up a slope. Choose **Ends at a wall** for **Its start** or **Its end** to close them.
- **How deep?** Fire standing, fire kneeling or out of sight. With the first two, soldiers fire over the edge; the green marks show where they stand.
- The floor can have boards. **Check** tells you about a trench without a way out, one that is too short or one that runs under a house.

**A road like a trench:** click any road and choose **Wickerwork** or **Planks** for **What about its sides?** Ready ones are under **Ground > Draw a road**. The road keeps its own look and width.

**Road through a hill:** **Draw > Road through a hill**. Draw it from one side of a hill to the other: it goes straight through, with a bank on both sides. On a road you already have, choose **Cut straight through it**.

**Sunken road:** **Draw > Sunken road**. It runs below the ground and comes up at both ends. Depth, steepness and look of the banks are under all settings.

**The way behind a broken wall:** click the broken place or its wall. **Left and right of the way** can be a gentle bank, upright earth, wickerwork, planks or stone, and **The way itself** can have trodden earth, boards or cobbles.

### Dead straight lines

- Press **Freehand** above the map and it turns into **Straight**. Walls, fences, roads, trenches, rivers and areas now go at 90 degrees, piece by piece.
- The bar shown while you draw has the same setting: **Dead straight / Free**. The program remembers your choice.
- Click from corner to corner and every corner is square. Hold and pull, and you get one straight piece.
- Back at the first point the last corner lines itself up, so a rectangle closes exactly.
- A yellow point you drag snaps into line with the points beside it.
- Hold **Shift** for the opposite: a free piece while drawing straight, a straight piece while drawing freely.

## A raised floor before a building, and docks

As in the rail yard: the ground before the building is raised and you climb it by steps.

- **Raise a building:** select a house or a building, choose a look under **A raised floor before it** on the right and press **Put it on a raised floor**. The building goes up with all that stands in it, with floor and steps before its doors. Houses with a cellar do not have this button.
- **On its own:** *Build → Block* has a **Snowy brick platform**, **Concrete platform**, **Stone landing** and **Wooden dock**. Or choose **Draw → Raised floor with steps** and pull it on the map.
- **Its steps:** choose on the right which sides have them, where along the side and how wide. All four sides may have steps, or none.
- **Its look:** top, sides and edge strip are chosen one by one. Pull the yellow corners to change its size.
- **From the game:** the ready scene **Station building and its dock (Railyard)** brings a building, dock, sandbags, crates and guards. **Rail yard hall, office and dock** among the ready buildings is the building itself, with its rooms.
- The player and the soldiers walk up and down the steps; the paths are laid for you.

## The shape of the map
A map does not have to be square. The two buttons at the top of the **Ground** page are the easiest way:
- **Draw the ground myself:** draw round the map like with a pen. The ground takes exactly that shape, what lies outside is gone and trees stand along the edge.
- **Follow the roads and houses:** the program cuts the ground along your roads and houses, with no empty corners. **Narrow / Medium / Wide** sets the room beside them.
- **Adjust with the yellow points** changes the border by hand, **Make it square again** goes back.

For a ready shape choose one in **Ground › Map outline** (square, long, round, L, T, U, winding, natural) or draw your own with **Draw › Map outline**.

- **Drag a yellow point** to stretch the border. Drag a small point between them for a new corner. Double click: sharp or round. Right click: remove.
- The player cannot leave this line. The land outside rises and trees or bushes stand along the border, so nobody sees where the map ends. Both can be changed on the right.
- **Close the border:** on the *Ground* or *Plants* page press **Bushes**, **Trees** or **Bushes and trees**. The whole border is closed and the player cannot leave. Choose **Loose / Dense / Closed** below it, and **Choose the plants yourself** for other kinds. **Nothing** takes them away. A map without an outline gets a square one.
- **More ground, less ground:** on the *Ground* page **Map size** is Small, Medium or Large; **A little smaller** and **A little larger** give the sizes between. A map does not have to be a square:
  - **Add ground:** draw outside the map too, the ground reaches there. You can go further than Large (up to twice as far).
  - **Erase ground:** brush over a part and it is gone as if it had never been there; the game shows the sky. Roads, water and plants are cut as well. No caulk and no hidden wall stays there either: whoever steps off the edge falls and dies.
  - In the bar above choose the **brush** or **draw round an area**: everything inside your line is added or erased at once. **Ctrl** does the opposite, Ctrl+Z takes it back.
  - The trees and the border around the map follow the new edge by themselves. To keep the player away from the edge, use **Close the border**. A **block** or a building across the hole works as a bridge. Not available on original maps.
- **The border follows the shape:** when you erase ground, the trees around the map and the invisible border follow the edge of what is left. A border you drew by hand stays; **Fit the border to the shape of the map** moves that one too. Small holes in the middle do not change the border.
- **Flat pictures behind it:** in the same place, adds or changes the distant woods behind the plants.
- **Cross trees:** two pictures through each other, one north to south, one east to west. Choose one under **Cross-shaped flat trees** on the *Plants* page and click the map. For a row beside a road draw a **Row of cross trees**; spacing and size are on the right. The trunk of a single tree is solid.
- **Rocks:** choose a size under **Rocks** on the *Plants* page and click the map. **Larger, smaller** changes all of it together; the handles change only width, length or height. **Try another shape** carves a new one, **Which stone** changes its look. Soldiers take cover behind it.
- **Two-lane road:** on the *Ground* page or in the **Draw** list above the map. You draw one line and get two roads side by side. You can also select a road and choose **Two lanes**; the gap can be set.
- **Pavements:** while drawing a road choose **Add pavements** at the top and pick a look. For a finished road the same looks are under **Pavement** on the right.
- **Very large woods:** when sown areas hold more than 4500 plants together they are thinned out in the game, grass first. The check tells you.
- A map has one outline; drawing a new one replaces the old one.

## Trees, bushes and flat woods
- **Plants › Sow an area:** place one of the ready mixes. However dense you make it, every kind of tree keeps its share.
- **Density of a row of trees or bushes:** select the row and choose Sparse, Medium or Dense under **How dense is the row?** Expert mode has it in per cent.
- **Fill the shape you drew:** draw at least three corners with **Tree row** or **Bush row** (Build page, walls and blocks), then choose **Inside the shape: Filled**. The open side closes by itself. The inside has a density of its own. Plants keep off houses, roads and water. One shape holds up to 2000 plants.
- **Your own mix:** select the area and mark trees, bushes and grass under **Which ones?** Rows of trees and bushes and the border of the map have the same choice.
- **Flat trees and bushes:** choose one on the *Plants* page, click along the map, double click to end. Put them where they are seen from afar; close up they are plainly flat, and one can walk through them.

## Mountains

Choose a kind in **Ground › Make mountains**: green hill, rocky mountain, cliff or snowy mountain.

- **Click** for one mountain. **Hold and draw** for a range.
- Select it to change its height, the width at its foot and how rugged it is. **Try another shape** makes a different mountain in the same place.
- Rock on steep parts, earth on gentle ones and snow on a snowy top come by themselves. In winter the foot is snowy too.
- Houses and roads can stand on it: their place is levelled and its edge runs out in a natural bank. No rock grows over a road or over what you painted.
- Nobody can climb more than 45 degrees.

**What grows on it?** adds trees, bushes, grass and stones, and rows of flat trees on the far slope. New green hills come with a few trees. For older hills select one, choose what grows, and press **Use it on every mountain of this kind**.

**Mountains far away** puts mountains round the map as in the game: green hills, wooded and rocky mountains, cliffs, snowy peaks, snowy crags and snowy woods. Choose few, medium or many; the trees can be left out. Nobody gets there. If the fog is short the program thins it so they can be seen.

The **Smooth** brush takes edges and steps away and keeps the height of the hill. It leaves the ground right under a house alone.

**The brush box** opens in the upper right corner of the map as soon as you raise, lower, flatten, smooth or paint. It holds size, strength and form (round, oval, square, long strip, triangle, diamond, hexagon, star). **Turn the brush** turns it. With a sharp **edge** you get a flat top with steep sides.

## Drawing rivers, streams and canals
Pick one in **Ground › Draw a river** and draw it like a road: by clicking, or like with a pen, straight or curved. It digs its bed and banks into the ground by itself. On the right you set the width, the depth, how gentle the bank is, how far the water lies below it and the look of the bed.
- **Water surface:** runs downhill, or stays at the same height all along.
- **Fill inside:** draw at least three points and choose **Fill inside** in the bar above. The shape closes and fills with water; its shore is just the line you drew. Later the same setting is on the right.
- **Close the loop:** the water runs all around and leaves an island.
- **Deep water:** up to 1 metre soldiers wade through. In a deeper river **Soldiers and its deep part** is set to **keep out**, so nobody walks under water. Build a bridge if they should get across. Rivers of older maps stay as they were.
- **Branch:** bring one end into another river and the water meets at the same height.
- Soldiers wade through water up to 44 units deep; deeper places get no automatic path points.
- The ground of original maps cannot change, so there the water only lies on the surface and no bed is dug.
- Behind the walls of original maps the ground is often only painted. Put a soldier, vehicle or waypoint there and the program lays unseen solid ground and walking paths under it.

## Putting a lake, pond, basin or sea
In **Ground › Put a lake or a sea** choose the shape first: round, natural, bean, square, L, T, U or **Draw it myself**. Then choose the water and click the map, or drag from corner to corner to give the size yourself.
- The ground fits itself to the water: the bed is dug, the bank evened, and on a hillside it becomes an easy slope. Move or delete the water and the ground is as before.
- Shape, width and length are on the right. Drag a yellow point and the shore follows.
- Bring the end of a stream to the lake and their water meets at the same height.
- A **sea** that touches the edge of the map goes on to the horizon.
- **Canal** and **stream** are put down the same way and run along the longer side.
- **Sheet of water** does not dig: put it over a hollow of your own.

## Building a bridge
Choose one under **Ground › Draw a bridge** (wood, plank footbridge, stone, steel), draw it from bank to bank and double click to end. **Draw › Bridge** does the same.
- **Put bridges where roads cross** builds a bridge as wide as the road wherever a road runs through a river.
- Soldiers find their way across by themselves and a vehicle route can lead over it. The road stops at the deck by itself.
- Width, rise, railing and the texture of the deck can be changed on the right. **Broken in the middle** lets nobody across.

- A soldier with **How many more come after a death** is replaced each time he dies and the new one goes on with his task, such as manning the machine gun. To end that with an event add the step **Nobody new after his death**: the living man stays, but nobody follows him. **Remove** does the same and takes him away at once.

## Nobody leaves a zone
Place a **Zone** and choose under **May those inside leave?** who stays: allied soldiers, Germans or all soldiers. Once a man of that side is inside he does not go out again and fights in there. You can always leave. The action **Keep soldiers in a zone** starts or ends this in the scenario.

## Gateways and iron gates
1. Draw the wall first. Then choose a gate under **Build › Gateway in a wall** (rusty iron, iron with spear tips, wooden fence, barbed wire, wire mesh) or **Open passage** and click the wall. It opens there by itself, with a pillar on both sides and a pointed top. The gateway takes the texture and the height of the wall.
2. Select the gateway to set how the gate opens (F, kick, bomb, locked), its top (pointed, flat, only pillars), width, height and texture. Choose the width **Tank** when a tank has to pass.
- **When a vehicle hits it:** draw the way of the vehicle through the gateway. With *Falls flat* both leaves go down as with the tank in Dawnville and it drives on over them. With *Is thrown open* they fly to both sides as with the truck in the prison camp.
- **Only the gate:** choose it above the list when you want no pillars and no concrete. The wall ends flat on both sides.
- **Turn a part of a wall into a gate:** right-click the wall and choose one under **Make a gate here**. Or select the wall, choose one under **Put a gate into this wall** and click the place.
- **Look of the wall:** select the wall. On the right are brick, stone, concrete, plaster, wood and metal; one click on a picture changes the wall.
- **A soldier opens it:** select him, right-click the gate, **Break this door in**. **Bomb:** set the gate to the bomb kind or use the action **Break, blast or lock doors**.
- The gateway goes along when the wall is moved. Drag it to another wall and the old place closes while the new one opens.
- **Wire fences:** under **Wire fences and railings** on the same page are the fences of the original maps with their pictures: prison camp fence, chain-link fence, the picket fence, chicken wire and barbed wire of Normandy, the railings of Pegasus Bridge, the spear-tipped railings of the chateau, the road guardrail of the truck ride, the railings of the ship, and the barbed wire and iron railings of the Russian missions. The snowy board fence and the barbed wire on leaning stakes are further down under **Walls and fences**. Draw them like a concrete wall. You see through them and they give no cover. Gates fit into them too and use their posts.
- Height (8 to 640), texture, top texture and texture size of the wall itself are on the right when the wall is selected.

## Drawing a broken place
A wall can be broken from the start. No event and no bomb is needed.
1. Choose **Draw › Broken place** at the top, or **Build › Wall, block › Draw a broken place**.
2. Hold the mouse on a house, a wall, a block or a roof and draw round the place. As soon as you let go it is broken, and it looks the same in the game.
3. **Inside a house:** open the roof and draw on an inner wall. Or press **B** while you **walk inside**, draw on the wall and press **B** again to finish.

Click the place to set its width and height, whether rubble lies at its foot and how deep it goes. With little depth the wall is only hollowed out. Drag it elsewhere, or delete it and the wall is whole again. Soldiers walk through a hole as tall as a man. It works on what you built yourself, not on the walls of an original map.

A broken place looks like the ones in the original maps: torn stones at the edge, joists between the storeys, broken rafters in the roof and rubble at the foot. A door or shutters inside the outline go too.

**Torn wall with its wooden frame:** choose **Draw › Torn wall with its wooden frame** and draw on a wall. The plaster is gone and the studs stay.

**How deep:** while the place is selected an orange box shows how far it goes in, with the depth written beside it. The top, the front and the back are painted together; what is painted is what breaks.

**Earth behind the wall:** the earth in the opening is taken away by itself. Click the broken place and choose **Opens** or **Stays**, a level way through or a slope up to the top, and how gently the sides come down.

**Taking a part out of a wall:** select the wall and press **Take out a part**. The stretch under the mouse shines yellow; click it, or drag along the wall for as much as you want. That part then has its own type, height and earth.

**Walls inside a house:** go into the house or open the roof and draw the broken place on the inner wall. Then set **Wooden studs in the hole** to **Close** (men shoot through but cannot pass) or **Wide** (one can walk through).

## Drawing a part that breaks
1. Pick **Draw › Breakable part** at the top, or the pen under **Breakable parts** on the **Build** page. At first only bombs, tanks and the Panzerfaust break it; for bullets set **What breaks it** to **Bullets too**. Hold the button on a house, a wall or a block and draw the outline of the part. **Ready hole** and the square one are placed with one click.
2. Set it on the right: what breaks it (any explosion, only tanks and Panzerfaust, bullets too, only the scenario), how many bullets it takes, whether a vehicle breaks it by driving through, where the pieces fly, its width and height.
3. Shutters and doors inside the outline break with it. Drag it to another place on the same wall or on another one. It moves with its building and goes away when the building is deleted.

- **Around a corner:** go on around the corner with the pen and the line continues on the next wall. A **Ready hole** wraps around too when you click near a corner. Both walls and the corner between them break together.
- **Floors:** when the hole meets the floor of an upper storey, the floor behind the wall breaks too: torn boards and joists stay in the edge and the loose boards fall to the storey below. The floor under cupboards, tables and machine guns stays. Switch off **The floor behind breaks too** in the settings if you do not want it.
- A real hole opens in the wall; when it is as tall as a man, soldiers walk through it.
- **Roofs too:** draw with the same pen on a slanted or a flat roof. The pieces fall in and broken rafters stay in the edge.
- In the scenario the event **Breakable part is hit / breaks** starts what you like, and the action **Break a part of a wall** breaks it.
- The switch that keeps it whole leaves the wall standing but still tells the scenario about the hit.
- **Beams and broken boards:** not every hole needs them. Select the broken place and set **Beams and broken boards** to hidden. A plain hole is left.
- **Studs that stay:** the card **Torn wall with its wooden frame** is here as well. The plaster and the stone fall, the studs stay. **Wooden studs in the hole** changes it later.
- **How deep it breaks:** the orange box shows it. Everything painted, from the roof to the floor, breaks together.

## When the player is not looking
To keep a soldier from vanishing before the player's eyes:
1. Open **Scenario** at the top and choose your event. Add the action that removes him if it is not there yet; in Easy mode press **Show all** or search for it.
2. Click the row of the action, beside the coloured words: its settings open. Killing, teleporting and hiding have the same setting.
3. Set **If the player is looking at it** to **Waits until he looks away**.
4. With **Waits at most** at 0 it waits as long as it takes. With a number of seconds it happens in the end even if it is seen.

The actions below it in the list wait as well.

## Come, fire so many shots, throw a grenade
- **Shoot at** takes a number of shots: he fires exactly that many. With 0 he fires for the seconds you set. The target can be a point, a man, a vehicle or a part you drew.
- An example: “soldier arrives at a point” → fire 5 shots → throw a grenade → go to a point. Each action waits for the one before.
- A tank does the same: give it **One cannon shot** when it arrives, or on any event, and choose the drawn part as the target.

### What happens when the shell hits
Open the step **One cannon shot** (in the scene strip: the button **What the blast does…**). All of it is optional:
- **Which machine gun is destroyed** and **who dies:** the man at it, everybody close by, or nobody. Soldiers you made immortal live. Nobody takes over a destroyed gun.
- **Choose things on the map:** the program goes into that storey of the house. Click tables, stools or crates; the red ones disappear in the blast. Press **Done**. The furniture of ready buildings cannot be chosen.
- **Rubble on the floor** and **Fire breaks out there** (small, in several places, big with smoke).
- **Place the deadly square:** a small square appears. Move it with the arrows, set its size on the right. The player and soldiers inside die when it blows up; you choose which of them. With **Everything inside it is destroyed** machine guns, vehicles, objects and immortal soldiers go too.

The same settings work without a tank: the action **Wreck a place**.

- Both are among the **Ready scenes**: “Come, shoot, throw, fall back” and “A tank blows a hole in a wall”.

## Walls, doors, invisible walls
- **Breaks when a vehicle hits it** on a fence, wall or barbed wire: only the part the vehicle drives through breaks.
- On a door set to **Blown open with a planted bomb** the player plants a charge with F. **The door after the blast** flies off and stays on the ground, swings open on its hinges or is blown to pieces. The blast takes that door only; fuse, planting time and harm to people nearby are set door by door. The scenario can plant one too, and “A bomb is planted on a door” starts an event.
- Each door can be opened, locked or made breakable on its own. The action **Break, blast or lock doors** does it from the scenario.
- An **invisible wall** stops the player, soldiers or everyone. When you pick one side, only the soldiers of that side are stopped at the line; the others walk through.
  - **When is it there?** Choose whether the wall stands when the game starts. The buttons below set what brings it and what takes it away: the player comes to a place, or something else in the scenario.
  - **Invisible wall in a door** (Zones tab, Limits): the doors, doorways and windows of every storey shine. Click one and the wall fills it exactly; the storey below stays open. For inner doors upstairs go inside the building first and choose the storey.
  - **Draw an invisible wall**: click along the ground or an upper floor.
  - The step **Place and height** on the right changes the storey, the height above the ground and the size.

## Interactions: lever, documents, radio, bomb

Choose one in the Zones tab and click the map. On the right you first read **What happens in the game?**, then come steps in order. Whatever is missing is written in red.

- **What does it look like?** Switches, radios, telephones, papers, books and bombs are chosen from pictures. An object you placed can be used too.
- **Lever, switch** works as on / off: one press switches it on, the next one off. What happens is chosen for each.
- **How is it done?** Hold time, text on the screen, sound.
- **What happens then?** Actions, an objective that is done, saving the game.
- **When is it possible?** Something that has to be done first, and the text shown until then (example: Find the explosives first).

## A bomb hits the house and it burns
Like the house with the machine gun in Pathfinder: a bomb falls, the wall breaks and the floor turns into glowing, burnt boards.

**Ready made:** Ready scenes › **The house with the gun is bombed (Pathfinder)**. The gun opens fire once the paratroopers are down; the bomb falls when the gunner is dead or after 25 seconds.

**For your own house:**
1. In **Buildings › Ruins** choose **Floor that burns** and click a floor inside the house. For a wall choose **Wall that burns** and click the wall. For a ceiling choose **Ceiling that burns** and click the floor: it goes to the ceiling right above. Set the size on the right or pull its sides. Put as many as you like.
   - For a shape of your own choose **Draw it**: hold and draw round it on a floor or a wall, then let go. **Draw it on the ceiling** is drawn on the floor too. **Draw its shape** draws it again later.
2. Draw the part of the wall that falls with **Breakable part**.
3. In the scenario choose when it happens and add the action **A bomb hits the house: it breaks and burns**.
4. **Where the bomb hits:** the breakable part you drew. **What turns into burnt boards:** the places that burn.
5. If you like, also set the machine gun that is destroyed, things that disappear, smoke from the house and small explosions.

- A place that burns has a number and size of fires and a time. When the fires are out, the boards keep glowing.
- With **From the start** it does not wait for a bomb.
- **Set a place on fire** lights it without a bomb. A bomb from a plane that falls close to it lights it too.
- If nothing ever lights the place, **Check** tells you so.
- No burnt boards show over a hole in the floor.

## Ruins, fires, smoke
The tab **Buildings › Ruins** has ruined houses, rubble heaps, fires and smoke. Every house, and every ready building from the game, has these settings:
- **Rubble in the rooms:** spreads rubble, beams and planks inside. Soldiers walk around it.
- **Burn marks:** soot here and there, or the whole floor burnt.
- **Fires inside, Rising smoke:** a fire brings its own light and sound.
- **Not burning until the scenario lights it:** the action *Show / hide, light / put out* lights it and puts it out.
- A door of your own house set to **Blocked by rubble** lets nobody through. For a ready building, put **Rubble before a door** in front of it.

## Motion
Select a prop, press **Add a frame**, drag it to its new place with the coloured arrows and turn it with the rings. Watch it with Play. The action **Play a motion** starts it in the mission.

## Doubles

- A yellow warning appears when a job is repeated in two boxes or scenes: what it is, where, and whether it happens **at the same time**. **Remove the second one** takes the repeat away.
- Two orders for one man at the same moment are reported too.
- Scenes that start together are named in “Starts together with” and on the boxes of the chart.

## Cover by hand
Walls, crates and sandbags get their cover automatically. To add your own:
- **Cover area:** **Draw › Cover area** (or the *Routes* page). Hold and drag from corner to corner: it fills with cover. The soldiers look out over the long side, the way you drew; **Q** and **E** turn it.
- **Cover point:** one single place, on the *Routes* page.
- **Cover group:** select several cover points, type a name on the right and press **Add**. That name can then be chosen in three places:
  - On a truck, as the cover its men take when they get out.
  - On a defence, in the part about our own soldiers: they run to these covers when the defence starts.
  - In the scenario and in Make a scene, in the step that sends men to cover points. To choose none, press **Whichever cover is nearest**.
- **When does a soldier take cover?** Three choices in his settings: by himself, only when the scenario says so, only inside a zone you choose. The event **When they take cover** changes it during the game.
- **What kind of cover:** left alone, it goes by what stands in front: crouching behind something low, standing at chest height, leaning out at the end of a wall, crouching out of sight where there is nothing.
- **Who uses it:** everyone, Germans only or allies only.
- Taking position in a zone and **Defence** use these places too.
- Select a cover point and a green see-through soldier appears. He shows by turns how he hides and how he fires. Otherwise only the green ring is drawn.

### The cover of an object
Things a man can hide behind (sandbags, barrels, crates, vehicles, walls) get cover to suit their size. Helmets, weapons or chairs get none. Click the object and open **Cover** on the right:
- Touch a cover: the green soldier shows how he stands there. Slide it left or right with the arrows or the bar.
- Change its side or type, delete it, or use **Add a cover**.
- The covers stay with the object when you move or enlarge it. **Back to automatic** removes your changes.

## Ground and caulk
- **Slopes** turns steep ground into rock, stony earth, gravel or old stone by itself.
- **Draw › Paint caulk** (or **K**) opens the caulk brush. Drag over ground, walls or buildings: the game does not draw them but they stay solid and carry you. On the ground only paint what nobody sees (under a house or a block). Left in the open it looks broken in the game.
- A stroke that starts on the ground only paints ground, one that starts on a wall only paints structures. The ground of an original map cannot be changed.
- **In the house workshop:** in the step **Caulk**, **Pick a side** paints a whole side with one click (click again to undo), **Draw** paints the pieces you move over, **Erase** removes it. The left button paints, the right one turns the house. Choose **Inside this storey** for the rooms.
- Choose **Paint** or **Erase** and the size of the brush in the bar at the top. Holding **Ctrl** does the opposite. **Erase all** removes all caulk. Esc ends it.

## Changing an original mission

**The light of the map.** In an original map, or one you opened from outside, go to the *Light, sound* page and look at **Light of the map**.

1. Choose a mood (Morning, Noon, Overcast, Evening, Night) or set the sun, the shadows and the lamps one by one.
2. Press **Show the light**. The first time takes a minute or two, then you see it in the editor. **Play** uses the same light.
3. **Back to the original light** undoes it all.

**Light of a single thing.** Select an object, a wall, a block, a house, a building or a piece you cut out of the map. **Light on it** is 1 as it is, 0.5 half as bright, 2 twice as bright. **Colour of the light on it** makes it redder or bluer.
**Edit an original mission** on the start screen opens any of the 27 missions, in one of two ways:

- **The whole mission:** soldiers, triggers, vehicles, scenes and scripts come along. Click an entity to see all its keys, what it is linked to and the script lines that use it.
- **Only the map:** buildings and light stay, and you fill it with your own mission.

With **The whole mission** the pages are filled from the game's own script:
- **Scenario › Scenario:** the parts of the mission in order, as plain sentences: "when the player enters the area", "wait 8 seconds", "add objective 4". Change a time, number, name or sound inside the line; it is written when you press Enter or leave the box.
- Click a line and **all values** of the step open: time, number, text, sound, who, which area. You can **delete** a step, **duplicate** it, move it **earlier or later** with the arrows, switch it off and on, and put **an event of your own** before or after it.
- **Change** at the top of a card changes what starts the part. **Switch this part off** stops all of it. **Back to the original** restores the part as it is in the game.
- **Scenario › Chart:** the same parts as boxes, with lines for what starts what. Select a box to see all its links.
- **Scenario › Signals:** the messages scripts send each other: who sends, who waits.
- **Scenario › My own events:** here you add events of your own without writing code. The button **Add your own event** above the list leads there too. For a soldier, vehicle or zone you put on the map yourself, you can also add events in the panel on the right.
- **Speech:** the lines, their sounds and subtitles. Subtitles are changed here.
- **Mission:** objective texts, places of the stars, music.
- Click a trigger or soldier on the map and **In the scenario** appears on the right; click an area in a card and the map goes there.

Parts carry the name of their function in the script. Complicated calculations are shown as "special code" and open on the **Scripts** page. Some missions, such as the airfield, the truck ride and the train station, have almost no speech, so their Speech page stays empty.

The **Scripts** page opens the `.gsc` files of the mission. Search, jump from the function list, edit; **Restore original** undoes your changes. It names the line of a bracket that was never closed.

Your own scenario can join in with the original: *An original trigger fires*, *The original script notifies*, *Spawn an original soldier*, *Set an original flag*, *Notify the original script*.

The files of the game are not changed. The edited mission lives in the folder `fe_<map>` and runs only when you press **Play** in the editor. To play it when the game is started as usual, see **Where in the game do your changes go?** below. To start it yourself: `CoDSP.exe +set fs_game fe_dawnville +devmap dawnville`.

### Settings of an original soldier, trigger or machine gun
Click a soldier, trigger, machine gun, vehicle or way point of an original mission. Instead of the keys of the game you get questions: health, accuracy, grenades, sight range, how many times he can appear, the number he is called by.
- **Same number:** selects the trigger that brings this soldier, or the soldiers a trigger brings.
- With several soldiers selected a value goes to all of them. **differ** stands beside values that are not the same.
- The cross removes a value and leaves the decision to the game. Keys without a question stay below in **Other settings**.
- The script of a mission sets the health of some heroes again at the start. The health you enter here does not last for them; change it on the **Scripts** page or with an event of your own.

### Changing the walls, houses and fences of the map itself
In an original map or one opened from outside press **Choose a piece of the map** at the top, then click a house, wall, roof or fence. The right click menu has it too.

- **Whole building** chooses all of a house, **Single piece** only the wall you click. Everything in the yellow box is chosen; if that is too much or too little, change the size of the box on the right.
- **Move, Rotate, Duplicate, Delete** are the buttons below the map. The ground around is laid over the place a piece was taken from; switch off **Lay ground over the empty place** if you do not want that. Duplicate a piece that is still in its place and the original stays while the copy goes elsewhere.
- A red box marks the place of a deleted piece. Select it and press **Bring back** to return the piece.
- **Its textures** lists the pictures of the piece; choose another one for any of them.
- **Its size:** **Larger, smaller** on the right changes all of it together. To change only its length, width or height pull the red, green and blue cubes. From a quarter up to four times. What cannot be walked through gets the same size. **Back to the original** undoes it.
- Grass, dirt and roads stay. Switch on **The ground inside belongs to it** to take them along.
- Doors, objects and soldiers are things of their own. **Choose the … objects inside too** lets you move them together.
- A piece keeps its old light: its shadows do not change with the new place. The game works out the paths of the soldiers once more, so the first **Play** takes a little longer.

### Where in the game do your changes go?
The program asks when you save an original mission for the first time. Change it later under **File › Where in the game?**

- **A mission of its own:** the mission of the game stays as it is, you start yours with **Play** in the editor.
- **Replace the original:** start the game as usual and this mission is the one you changed. Every time you save, the mission in the game is renewed.
- The files of the game are not deleted. **Bring the original back** in the same window restores the mission of the game. The game must be closed for that.
- Old saved games of that mission may not load; start the mission anew.

### Opening a map from outside
**Open a map from outside** on the start screen opens an old map or one made by somebody else: `.bsp`, `.map` or `.pk3`.

- When there is a `.gsc` script with the map, its mission is laid out card by card on the **Scenario** page and edited like an original one.
- **Only the map** leaves the script and the soldiers out, and you fill it yourself.
- A `.map` file is built first, which can take a few minutes. The files you choose are not changed.

## Street lamps

Under **Street lamps** in the **Light, sound** tab. The lamps of the game come with their light and glow: two street lamps, a garden lamp, a wooden pole, a lantern and four wall lamps.

- Click the ground for a lamp with a post and a wall for a wall lamp. A wall lamp turns to its wall and goes along when the house moves.
- Select a lamp and choose on the right: **On / Off / Gives no light**, how bright, which colour. A lamp that is off shows the dark model of the game; the garden lamp and the large wall lantern have none, their glass stays white.
- The light is worked out when the map is built, so it cannot be switched during the game.
- On an original map the light is not worked out again: there you only see the lamp and its glow.

## Fog
The **Fog** buttons are in the **Light, sound** tab: None, Light, Hazy, Foggy, Thick fog. Soldiers cannot see through it either, so nobody shoots from beyond it. Use **Walk inside** to see it.

## Map pack
**The menu at the top left › Map pack…** or **Map packs** on the start screen publishes several of your maps together.
1. Press **New pack** and give it a name.
2. Choose your saved missions with **Add a map to the pack**. Order them with the arrows: chapter 1, 2, 3.
3. **How they are played:** with *In order, as chapters* the button on the victory screen opens the next chapter. With *Each on its own* the maps you chose only share one repository.
4. **After the last map:** the credits play, or another mission starts.
5. **Files:** with *Only the source files* whoever downloads it builds the maps with `compile.bat`. With *Maps ready to play as well* `play.bat` puts the maps into the game and starts the first one; for that, build every mission once with **Play**.
6. **Send to GitHub** puts everything into one repository. **Save to a folder** writes the same files to your computer.
- Sending the same pack again only sends what changed.
- Your missions themselves stay as they are. If they should follow each other in your own game too, press **Write this order into my missions too**.
- Two missions cannot have the same map name. A mission built on an original map does not go into a pack, because it holds files of the game.

## Sending to GitHub
**The menu at the top left › Send to GitHub…** puts your mission into your own GitHub account as plain files.
1. Choose **Log in with my GitHub account** and agree in the browser. This needs Git for Windows on the computer. Without it paste a key (API key) that you get with **Get a key**. The key is kept encrypted on this computer and only goes to GitHub.
2. Type a name for the repository, choose whether it is private and press **Send**. The next time only changed files are sent.

What is in it: the `.map` for Radiant, the `.gsc` scripts, the tables for sounds, texts and materials, your `.femap` project and **`compile.bat`** (`derleme.bat` when the program is in Turkish). Double click it and the map is built, put into the game and opened; this needs the game and the CoD Tools.
- **Save to a folder** writes the same files to your computer, without the internet.
- Changes made in Radiant do not come back into the `.femap` project.
- No files of the game are sent. If you used ready buildings of the game, their walls are in the `.map` and belong to Activision; think about that before you make the repository public. Projects on top of an original mission cannot be sent.

## Updates
At every start the program looks at the newest release on GitHub. If there is one, it downloads it, checks the download and installs it when you close the program. If you do not want to wait, press **Restart and update** at the top. Your missions and settings stay.

To stop this, turn off **Update itself** in **Settings**. Then it only updates when you press **Check for updates** and **Update**. The portable edition cannot replace itself and opens the download page instead. Versions up to 0.1.2 do not have this: install the new version by hand once.

## Play: starting quickly
- When walls, ground and light are unchanged the map is not built from the start; soldiers, events and settings get into the game within seconds.
- **When nothing changed on the map, Play builds nothing** and opens the game right away. This also holds for a map built in final quality; changing soldiers and events keeps its final light.
- When only the walking paths are missing, only they are connected.
- **The arrow beside Play › Open without building:** opens the map as it was built last, right away.

## When Play ends in an error
The program first tries to solve it: when the map is too full it thins out the plants for this build and builds again. When the paint on the ground goes over the limit of the game, it also leaves out paint that lies under other paint and hardly shows. Your project stays as it is, and the program says what it did. The next build starts with what helped. The program stays usable during a build, and **Stop** takes a few seconds at most. If that is not enough, the window shows **Why** and **What to do**. What the game's own tool wrote is folded away at the bottom.

## Shortcuts
| Key | Action |
|---|---|
| WASD, mouse | Move in the 3D view |
| Wheel, + and − | Zoom in and out (also the buttons at the bottom right) |
| 0 | Show everything, or only the selection if there is one |
| Ctrl+S / Ctrl+Shift+S | Save / save as |
| Ctrl+O | Open |
| Ctrl+Z / Ctrl+Y | Undo / redo |
| H | Open / close roofs |
| J | Show covers |
| K | Caulk brush |
| Ctrl+F | Search everything |
| F1 / F2 / F3 / F4 | With something selected, handles: move / turn / tilt / resize |
| Arrow keys | Push the selection: 8 units (Shift: 32, Ctrl: 1). With nothing selected, move over the map |
| M | Carry the selection with the mouse |
| Q / E | Rotate: 15° (Shift: 90°) |
| R / C | Raise / lower (Shift: more) |
| End | Put on the ground |
| Enter | Open the selected house in the workshop |
| V | Hide the selection for now (Shift+V: show all again) |
| L | Lock or unlock its place |
| Ctrl+C / X / V / D | Copy / cut / paste / duplicate |
| Ctrl+A / Ctrl+Shift+A | Select everything / all like it |
| Ctrl+1 … Ctrl+9 | Pages on the left: Ground, Build, Objects, Plants, Soldiers, Vehicles, Routes, Zones, Light |
| 1 – 5 | View: 3D, top, front, side, all four |
| F6 / F7 / F8 | Map / Scenario / Mission |
| F2 | Scenario panel, with nothing selected |
| ? | Help (F1 with nothing selected) |
| F5 | Play |

Drag the little person onto the map to walk around in it.

## When something goes wrong
- The **Check** page explains each problem in plain words. Click a line to go to the object.
- The game font has no ğ, ş, ı and İ; they appear as g, s, i.
- The game allows 2048 path nodes. On a very large map soldiers may not be able to walk in far corners.

## Hide for now, choose all like it
- **Hide for now:** is something in your way? Select it and press **Hide** below, or right click it and choose **Hide for now**. It disappears in the editor only and stays in the game. **Show hidden** at the top brings everything back.
- **A roof or wall of an original map:** right click it and choose **Hide this piece for now** or **Hide this building for now**.
- **All like it:** with an object, building, vehicle or soldier selected press **All like it** below. Every one of the same sort on the map is selected, so you can move, delete or change them together. Locked ones stay out.

## Add your own model
1. On the **Objects** page choose **My models**, then **Add your own model**.
2. Choose the **PK3 file** you downloaded. If the files are unpacked, choose the **folder** that has `xmodel` in it.
3. Tick what you want and press **Add**. Click the map to place it.

- The model has to be made for Call of Duty (2003). Models of Call of Duty 2 and later cannot be used; the list says so.
- Its pictures and collision come along. A model without collision is solid like a box.
- It never takes the place of a model of the game, even with the same name.
- **Play** and the shared file bring the model along. If you give somebody the `.femap` file, they have to add the same model to their program too.
- The source files sent to GitHub do not hold your own models; they may be the work of someone else.

## Let an AI do it
Write "Look at my map and put a well in the garden" and it happens on the open map. You need **Claude Desktop** or **Claude Code** on your computer. The account is yours; Frontline Editor knows nothing of it.

1. The **F** sign at the left › **Settings** › **Artificial intelligence: May connect**.
2. Press **How to connect**, choose your program, press **Copy**.
3. **Claude Desktop:** in Claude open Settings › Developer › Edit Config. Paste into the file, save it, close Claude and open it again.
   **Claude Code:** paste the copied line into the command window and press Enter.
4. With your map open in Frontline Editor tell Claude what you want.

- **It can:** read the map, take pictures of it, find and place objects, houses, vehicles, soldiers, walls and roads, move and delete them, change settings, light and weather, add events to the scenario and run **Check**.
- **It cannot:** save, delete files, send to GitHub, start the game, write script or move what you have locked.
- **Not what you wanted?** One **Undo** takes back one job.
- **Safety:** only programs on this computer can connect, and only with the secret key. Do not share the copied text. If you did, press **Change the key**. When you are done choose **May not connect**.
