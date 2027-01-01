// Frontline Editor runtime. Copyright (C) 2026 Frontline Editor contributors, GPL-3.0-or-later.
// The editor writes maps/<map>.gsc, which fills the level.fe_* tables and then calls this file.
#using_animtree ("generic_human");

// ---------------------------------------------------------------------------- start
tables()
{
	level.fe_u = [];
	level.fe_v = [];
	level.fe_air = [];
	level.fe_wp = [];
	level.fe_org = [];
	level.fe_yaw = [];
	level.fe_zone = [];
	level.fe_area = [];
	level.fe_use = [];
	level.fe_took = [];
	level.fe_down = [];
	level.fe_big = [];
	level.fe_spanids = [];
	level.fe_burn = [];
	level.fe_mg = [];
	level.fe_mgb = [];
	level.fe_gungone = [];
	level.fe_ruin = [];
	level.fe_char = [];
	level.fe_charids = [];
	level.fe_tone = [];
	level.fe_gun = [];
	level.fe_climb = [];
	level.fe_objis = [];
	level.fe_glowdef = [];
	level.fe_glowids = [];
	level.fe_rack = [];
	level.fe_gunids = [];
	level.fe_fx = [];
	level.fe_noise = [];
	level.fe_line = [];
	level.fe_full = [];
	level.fe_quote = [];
	level.fe_anim = [];
	level.fe_door = [];
	level.fe_kept = [];
	level.fe_win = [];
	level.fe_winids = [];
	level.fe_alias = [];
	level.fe_manset = [];
	level.fe_walk = [];
	level.fe_sky = [];
	level thread hands_watch();
	level.fe_looks = [];
	level.fe_siege = [];
	level.fe_stage = [];
	level.fe_places = [];
	level.fe_holes = [];
	level.fe_runs = 0;
	level.fe_brk = [];
	level.fe_brkids = [];
	level.fe_relief = [];
	level.fe_char = [];
	level.fe_var = [];
	level.fe_sig = [];
	level.fe_pulse = [];
	level.fe_seen = [];
	level.fe_alarm = [];
	level.fe_shove = [];
	level.fe_done = [];
	level.fe_when = [];
	level.fe_whens = 0;
	level.fe_off = [];
	level.fe_at = [];
	level.fe_ev = [];
	level.fe_came = [];
	level.fe_officer = [];
	level.fe_rank = [];
	if (getcvar ("fe_cheats") == "1")
		level thread cheats_on();
	level.fe_talk = [];
	level.fe_gunner = [];
	level.fe_gunwin = [];
	level.fe_gunhouse = [];
	level.fe_events = [];
	level.fe_dead = [];
	level.fe_usetext = [];
	level.fe_gunname = [];
	level.fe_unitids = [];
	level.fe_vehids = [];
	level.fe_cap = 29;
	level.fe_births = 0;
	level.fe_name = [];
	level.fe_key = [];
	level.fe_ban = [];
	level.fe_keyway = [];
	level.fe_keysoft = [];
	level.fe_last = level;
}

unit (id)
{
	u = spawnstruct();
	u.id = id;
	u.guys = [];
	u.born = 0;
	u.lost = 0;
	u.slots = 0;
	u.said = [];
	u.hits = 0;
	u.waves = 0;
	u.wavesoff = 0;
	u.vacant = [];
	u.tags = [];
	u.tk = [];
	u.tv = [];
	u.spots = [];
	u.covz = [];
	if (!isdefined (level.fe_scene))
		level.fe_scene = [];
	level.fe_u[id] = u;
	level.fe_unitids[level.fe_unitids.size] = id;
	return u;
}

veh (id)
{
	v = spawnstruct();
	v.id = id;
	v.hits = 0;
	v.lost = 0;
	v.born = 0;
	v.tags = [];
	v.more = [];
	v.sp = [];
	v.chase = 0;
	v.crash = "";
	v.pf = 0;
	v.rshoot = 0;
	v.hard = 0;
	v.bendy = 1;
	v.give = "";
	v.limp = 0;
	v.wheels = 0;
	v.spn = [];
	v.tag = [];
	v.off = [];
	v.turn = [];
	v.sit = [];
	v.out = [];
	v.gunner = [];
	v.place = [];
	v.tail = [];
	v.inby = [];
	v.inat = [];
	v.pseats = [];
	v.seatno = [];
	level.fe_v[id] = v;
	level.fe_vehids[level.fe_vehids.size] = id;
	return v;
}

way (id, org, r, pick, pace)
{
	w = spawnstruct();
	w.id = id;
	w.org = org;
	w.r = r;
	w.pick = pick;
	w.pace = pace;
	w.next = [];
	w.weight = [];
	w.turn = 0;
	w.nofight = 0;
	w.halt = 0;
	w.bend = 0;
	w.speed = 0;
	level.fe_wp[id] = w;
	level.fe_org[id] = org;
	return w;
}

link (id, weight)
{
	self.next[self.next.size] = id;
	self.weight[self.weight.size] = weight;
}

// called after maps\_load::main(), before anything is spawned
start()
{
	panes = getentarray ("fe_glass", "targetname");
	for (pane = 0; pane < panes.size; pane++)
		panes[pane] thread glass_pane();
	if (!isdefined (level.fe_whole) || level.fe_vehids.size)
	{
		if (!isdefined (level.playertank))
			level.playertank = spawn ("script_origin", (0, 0, -400));
		if (!isdefined (level.tanks))
			level.tanks = [];
	}
	level.fe_t0 = gettime();
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		u = level.fe_u[level.fe_unitids[i]];
		u.sp = getentarray (u.tn, "targetname");
		// fewer men on an easier difficulty
		if (isdefined (u.most) && u.most < u.sp.size)
		{
			l = [];
			for (k = 0; k < u.most; k++)
				l[k] = u.sp[k];
			u.sp = l;
			println ("FE MOST ", u.id, " ", u.sp.size);
		}
	}
	for (i = 0; i < level.fe_vehids.size; i++)
	{
		v = level.fe_v[level.fe_vehids[i]];
		for (k = 0; k < v.spn.size; k++)
			v.sp[k] = getent (v.spn[k], "targetname");
	}
	for (i = 0; i < level.fe_gunids.size; i++)
	{
		g = level.fe_gun[level.fe_gunids[i]];
		if (!g.crew)
			continue;
		u = level.fe_u[g.id];
		u.sp = [];
		for (k = 0; k < g.spn.size; k++)
			u.sp[k] = getent (g.spn[k], "targetname");
	}
	brks();
	things = getentarray ("fe_hide", "script_noteworthy");
	for (i = 0; i < things.size; i++)
	{
		things[i].fe_hidden = 1;
		things[i] hide();
		things[i] notsolid();
	}
	if (!isdefined (level.fe_whole))
		level.player setnormalhealth (1);
	level.fe_health = level.player.health;
	thread player_watch();
	thread zone_effects();
	thread speed_zones();
	thread keep_zones();
	thread air_zones();
	thread stand_apart();
	thread glows();
	thread run_all();
}

run_all()
{
	wait (0.05);
	for (i = 0; i < level.fe_hidguns.size; i++)
		gun_hide (level.fe_hidguns[i]);
	keys = level.fe_mgids;
	for (i = 0; i < keys.size; i++)
		thread mg_nest (keys[i]);
	for (i = 0; i < level.fe_useids.size; i++)
		thread use_point (level.fe_useids[i]);
	for (i = 0; i < level.fe_fxids.size; i++)
		thread fx_loop (level.fe_fxids[i]);
	for (i = 0; i < level.fe_charids.size; i++)
		if (level.fe_char[level.fe_charids[i]].now)
			thread char_burn (level.fe_charids[i]);
	for (i = 0; i < level.fe_noiseids.size; i++)
		noise_set (level.fe_noiseids[i], level.fe_noise[level.fe_noiseids[i]].on);
	for (i = 0; i < level.fe_unitids.size; i++)
		thread unit_start (level.fe_u[level.fe_unitids[i]]);
	for (i = 0; i < level.fe_vehids.size; i++)
	{
		v = level.fe_v[level.fe_vehids[i]];
		thread unit_start (v);
		if (isdefined (v.enter))
			thread veh_enter (v);
	}
	for (i = 0; i < level.fe_spanids.size; i++)
		span_open (level.fe_spanids[i]);
	for (i = 0; i < level.fe_gunids.size; i++)
		level.fe_gun[level.fe_gunids[i]] thread gun_run();
	for (i = 0; i < level.fe_reliefids.size; i++)
		thread relief (level.fe_reliefids[i]);
	if (isdefined (level.fe_nofriends))
		a_compass (false);
	if (isdefined (level.fe_compown))
		thread compass_men ();
	if (isdefined (level.fe_shots))
		thread shots_watch();
	for (i = 0; i < level.fe_alarmids.size; i++)
		thread alarm (level.fe_alarmids[i]);
	for (i = 0; i < level.fe_events.size; i++)
		thread [[level.fe_events[i]]]();
	println ("FE READY units ", level.fe_unitids.size, " vehicles ", level.fe_vehids.size, " events ", level.fe_events.size);
}

unit_start (u)
{
	if (u.start == "event")
		return;
	if (u.start == "timer")
		wait (u.delay);
	bring (u.id);
}

bring (id)
{
	if (isdefined (level.fe_v[id]))
		veh_spawn (level.fe_v[id]);
	else if (isdefined (level.fe_u[id]))
		unit_spawn (level.fe_u[id]);
	else
	{
		level notify ("fe_fig" + id);
		for (i = 0; i < level.fe_unitids.size; i++)
			if (isdefined (level.fe_u[level.fe_unitids[i]].tags[id]))
				level thread unit_spawn (level.fe_u[level.fe_unitids[i]]);
		for (i = 0; i < level.fe_vehids.size; i++)
			if (isdefined (level.fe_v[level.fe_vehids[i]].tags[id]))
				level thread veh_spawn (level.fe_v[level.fe_vehids[i]]);
	}
}

player_watch()
{
	while (1)
	{
		level.player waittill ("damage");
		pulse ("hurt@player");
		wait (0.05);
	}
}

// ---------------------------------------------------------------------------- references
// "s3" one unit or vehicle, "#name" a group, "@player" "@self" "@axis" "@allies"
// parts of an object; things of an original mission keep the name they had
things_of (id)
{
	if (isdefined (level.fe_name[id]))
		return getentarray (level.fe_name[id], "targetname");
	return getentarray ("fe_" + id, "targetname");
}

note_watch (name)
{
	while (1)
	{
		level waittill (name);
		println ("FE NOTE ", name);
		pulse ("note" + name);
		wait (0.05);
	}
}

trig_watch (id)
{
	list = things_of (id);
	for (i = 0; i < list.size; i++)
		list[i] thread trig_one (id);
}

trig_one (id)
{
	self endon ("death");
	while (1)
	{
		self waittill ("trigger");
		println ("FE TRIG ", id);
		pulse ("trig" + id);
		wait (0.1);
	}
}

a_onotify (name)
{
	println ("FE NOTIFY ", name);
	level notify (name);
}

a_oflag (name, on)
{
	level.flag[name] = on;
	level notify (name);
}

a_ospawn (o)
{
	list = things_of (o);
	for (i = 0; i < list.size; i++)
	{
		list[i].count = 1;
		g = list[i] stalingradspawn();
		println ("FE OSPAWN ", o, " ", isdefined (g));
	}
}

a_otrigger (o, on)
{
	list = things_of (o);
	for (i = 0; i < list.size; i++)
	{
		if (on)
			list[i] notify ("trigger", level.player);
		else
			list[i] delete();
	}
}

ents (ref)
{
	out = [];
	if (!isdefined (ref) || ref == "")
		return out;
	if (ref == "@player")
	{
		out[0] = level.player;
		return out;
	}
	if (ref == "@self")
	{
		m = self me();
		if (isdefined (m) && m != level)
			out[0] = m;
		return out;
	}
	if (ref == "@axis" || ref == "@allies")
	{
		if (ref == "@axis")
			return getaiarray ("axis");
		return getaiarray ("allies");
	}
	if (isdefined (level.fe_name[ref]))
		return getentarray (level.fe_name[ref], "targetname");
	if (isdefined (level.fe_u[ref]))
		return living (level.fe_u[ref], out);
	if (isdefined (level.fe_v[ref]))
		return living_v (level.fe_v[ref], out);
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		u = level.fe_u[level.fe_unitids[i]];
		if (isdefined (u.tags[ref]))
			out = living (u, out);
	}
	for (i = 0; i < level.fe_vehids.size; i++)
	{
		v = level.fe_v[level.fe_vehids[i]];
		if (isdefined (v.tags[ref]))
			out = living_v (v, out);
	}
	return out;
}

// orders for soldiers: a tag may also be on a truck or a tank. Then the men who got out of it are meant
men_of (ref)
{
	list = self ents (ref);
	out = [];
	// a tank that blew up: its men who got out
	if (isdefined (ref) && isdefined (level.fe_v[ref]) && isdefined (level.fe_v[ref].bailu) && isdefined (level.fe_u[level.fe_v[ref].bailu]))
		out = living (level.fe_u[level.fe_v[ref].bailu], out);
	for (i = 0; i < list.size; i++)
	{
		g = list[i];
		if (isdefined (g.fe_crew))
		{
			for (k = 0; k < g.fe_crew.size; k++)
				if (isdefined (g.fe_crew[k]) && isalive (g.fe_crew[k]) && isdefined (g.fe_crew[k].fe_out))
					out = once (out, g.fe_crew[k]);
			continue;
		}
		if (!issentient (g) || g == level.player || !isalive (g))
			continue;
		// a soldier of the original mission belongs to no unit of ours
		if (!isdefined (g.fe_unit))
		{
			u = spawnstruct();
			u.id = "";
			u.calm = 0;
			u.radius = g.goalradius;
			u.team = g.team;
			u.task = "hold";
			u.tags = [];
			g.fe_unit = u;
			g.team_fe = g.team;
		}
		out = once (out, g);
	}
	return out;
}

once (l, g)
{
	for (i = 0; i < l.size; i++)
		if (l[i] == g)
			return l;
	l[l.size] = g;
	return l;
}

living (u, out)
{
	for (i = 0; i < u.guys.size; i++)
		if (isalive (u.guys[i]))
			out[out.size] = u.guys[i];
	return out;
}

living_v (v, out)
{
	if (isdefined (v.ent) && !v.lost)
		out[out.size] = v.ent;
	for (k = 0; k < v.more.size; k++)
		if (isdefined (v.more[k].ent) && !v.more[k].lost)
			out[out.size] = v.more[k].ent;
	return out;
}

place (ref)
{
	if (isdefined (ref) && isdefined (level.fe_gun[ref]))
		return level.fe_gun[ref].org + (0, 0, 40);
	if (isdefined (ref) && isdefined (level.fe_org[ref]) && !isdefined (level.fe_u[ref]) && !isdefined (level.fe_v[ref]))
		return level.fe_org[ref];
	list = self ents (ref);
	if (list.size)
		return list[0].origin;
	if (isdefined (ref) && isdefined (level.fe_org[ref]))
		return level.fe_org[ref];
	m = self me();
	if (isdefined (m) && m != level && isdefined (m.origin))
		return m.origin;
	return level.player.origin;
}

pulse (key)
{
	if (!isdefined (level.fe_pulse[key]))
		level.fe_pulse[key] = 0;
	level.fe_pulse[key]++;
	level.fe_whens++;
	level.fe_when[key] = level.fe_whens;
}

// true once for every new pulse, separately for each event
fresh (ev, key)
{
	if (!isdefined (level.fe_pulse[key]))
		return false;
	k = ev + key;
	if (!isdefined (level.fe_seen[k]))
		level.fe_seen[k] = 0;
	if (level.fe_seen[k] >= level.fe_pulse[key])
		return false;
	level.fe_seen[k]++;
	return true;
}

cmp (a, op, b)
{
	if (op == ">=")
		return a >= b;
	if (op == "<=")
		return a <= b;
	return a == b;
}

getvar (name)
{
	if (!isdefined (level.fe_var[name]))
		level.fe_var[name] = 0;
	return level.fe_var[name];
}

inside (org, z)
{
	d = org - z.org;
	if (d[2] < -40 || d[2] > z.h)
		return false;
	x = d[0] * z.c + d[1] * z.s;
	y = d[1] * z.c - d[0] * z.s;
	if (!(x > (0 - z.w) && x < z.w && y > (0 - z.l) && y < z.l))
		return false;
	if (!isdefined (z.px))
		return true;
	// a zone drawn with the pen: how often does a line to the right cross its outline
	r = false;
	j = z.px.size - 1;
	for (i = 0; i < z.px.size; i++)
	{
		if ((z.py[i] > y) != (z.py[j] > y))
			if (x < (z.px[j] - z.px[i]) * (y - z.py[i]) / (z.py[j] - z.py[i]) + z.px[i])
				r = !r;
		j = i;
	}
	return r;
}

count_in (ref, zone)
{
	z = level.fe_zone[zone];
	n = 0;
	if (!isdefined (z))
		return 0;
	list = self ents (ref);
	for (i = 0; i < list.size; i++)
	{
		if (inside (list[i].origin, z))
		{
			n++;
			level.fe_hit = list[i];
		}
	}
	return n;
}

total_born (ref)
{
	if (isdefined (level.fe_u[ref]))
		return level.fe_u[ref].born;
	if (isdefined (level.fe_v[ref]))
		return level.fe_v[ref].born;
	n = 0;
	for (i = 0; i < level.fe_unitids.size; i++)
		if (isdefined (level.fe_u[level.fe_unitids[i]].tags[ref]))
			n += level.fe_u[level.fe_unitids[i]].born;
	for (i = 0; i < level.fe_vehids.size; i++)
		if (isdefined (level.fe_v[level.fe_vehids[i]].tags[ref]))
			n += level.fe_v[level.fe_vehids[i]].born;
	if (ref == "@axis" || ref == "@allies")
	{
		for (i = 0; i < level.fe_unitids.size; i++)
			if ("@" + level.fe_u[level.fe_unitids[i]].team == ref)
				n += level.fe_u[level.fe_unitids[i]].born;
	}
	return n;
}

// men still to come: a unit is only wiped out when no reinforcement is left either
to_come (ref)
{
	n = 0;
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		u = level.fe_u[level.fe_unitids[i]];
		if (u.id == ref || isdefined (u.tags[ref]) || "@" + u.team == ref)
		{
			if (!u.wavesoff)
				n += u.waves;
			if (isdefined (u.coming))
				n += u.coming;
			if (isdefined (u.due))
				n += u.due;
		}
	}
	for (i = 0; i < level.fe_vehids.size; i++)
	{
		v = level.fe_v[level.fe_vehids[i]];
		if (isdefined (v.due) && (v.id == ref || isdefined (v.tags[ref])))
			n += v.due;
	}
	return n;
}

// ---------------------------------------------------------------------------- soldiers
unit_spawn (u)
{
	// the gunner of a machine gun has his own way of coming
	if (isdefined (u.nest))
	{
		u.nestgo = 1;
		return;
	}
	if (isdefined (u.came))
		return;
	u.came = 1;
	u.coming = u.sp.size;
	if (isdefined (u.chute))
		u chute_stick (u.sp);
	for (i = 0; !isdefined (u.chute) && i < u.sp.size; i++)
	{
		u.sp[i].count = 1;
		if (isdefined (u.quiet) && (u.start != "begin" || u.born >= u.sp.size))
			u quiet_one (u.sp[i]);
		else
			u spawn_one (u.sp[i]);
		u.coming--;
		wait (0.05);
	}
	if (u.waves > 0 && !isdefined (u.reinf))
	{
		u.reinf = 1;
		u thread reinforce();
	}
}

// one man who must not appear before the player's eyes: he waits for a moment nobody looks
quiet_one (sp)
{
	home = sp.origin;
	turn = sp.angles;
	begin = gettime();
	end = begin + self.late * 1000;
	// places chosen by hand: he comes from one of them and from nowhere else
	fixed = self.quiet == "spots" && self.spots.size;
	org = undefined;
	while (1)
	{
		// called off while he was waiting for a moment nobody looks
		if (isdefined (self.again) && self.wavesoff)
		{
			self.waves++;
			return;
		}
		org = self quiet_place (home, gettime() - begin > 3000);
		if (isdefined (org))
			break;
		if (self.late > 0 && gettime() > end)
			break;
		// behind a wall nobody sees him, however near it is; a door or a tank may be waiting for him
		if (!fixed && (gettime() - begin > 3000 || isdefined (self.fe_door)) && self unseen_near (home, 110))
		{
			org = home;
			break;
		}
		// a scene is waiting for him at just this place: he does not keep it waiting for ever
		if (isdefined (self.fe_must) && gettime() - self.fe_must > 12000)
		{
			org = home;
			break;
		}
		if (isdefined (self.fe_hurry) && gettime() - self.fe_hurry > 5000)
		{
			if (!fixed || gettime() - self.fe_hurry > 20000)
				org = self hidden_node (home, 200);
			if (isdefined (org))
				break;
			if (gettime() - self.fe_hurry > 20000)
				break;
		}
		wait (0.25);
	}
	if (isdefined (org))
	{
		sp.origin = org;
		println ("FE QUIET ", self.id, " ", org, " d ", distance (org, level.player.origin));
	}
	else
		println ("FE QUIET ", self.id, " late");
	self spawn_one (sp);
	sp.origin = home;
	sp.angles = turn;
}

// a place out of sight: the own spot, one of the chosen points, or path nodes around the own spot
quiet_place (home, long)
{
	if (self.quiet == "wait")
	{
		if (self out_of_sight (home))
			return home;
		return undefined;
	}
	if (self.quiet == "spots")
	{
		if (!self.spots.size)
		{
			if (self out_of_sight (home))
				return home;
			return undefined;
		}
		// in the order they were chosen, unless it is to be mixed. After a while a place nobody sees may also be near
		s = 0;
		if (!isdefined (self.inorder))
			s = randomint (self.spots.size);
		away = self.away;
		if (isdefined (long) && long)
			away = 110;
		for (i = 0; i < self.spots.size; i++)
		{
			org = level.fe_org[self.spots[(s + i) % self.spots.size]];
			if (isdefined (org) && self unseen_near (org + (0, 0, 4), away) && roomy (org))
				return org + (0, 0, 4);
		}
		return undefined;
	}
	return self hidden_node (home, self.away);
}

// every path point of the map, asked for once
all_nodes()
{
	if (!isdefined (level.fe_allnodes))
		level.fe_allnodes = getallnodes();
	return level.fe_allnodes;
}

// the places of the map where a man hides
all_covers()
{
	if (isdefined (level.fe_allcovers))
		return level.fe_allcovers;
	all = all_nodes();
	list = [];
	for (i = 0; i < all.size; i++)
	{
		n = all[i];
		if (!isdefined (n.type) || n.type != "Cover Left" && n.type != "Cover Right" && n.type != "Cover Stand" && n.type != "Cover Crouch" && n.type != "Cover Crouch Window" && n.type != "Cover Prone" && n.type != "Conceal Stand" && n.type != "Conceal Crouch" && n.type != "Conceal Prone")
			continue;
		list[list.size] = n;
	}
	level.fe_allcovers = list;
	return list;
}

// the path points of the map in squares of 350 units, one list for everybody. A list for every man was too much for the
// memory of the game as soon as twenty of them came at the same time
node_squares()
{
	if (isdefined (level.fe_nsq))
		return;
	all = all_nodes();
	level.fe_nsq = [];
	level.fe_ninn = [];
	for (i = 0; i < all.size; i++)
	{
		k = square_of (all[i].origin[0], all[i].origin[1]);
		if (!isdefined (level.fe_nsq[k]))
			level.fe_nsq[k] = [];
		level.fe_nsq[k][level.fe_nsq[k].size] = i;
	}
}

square_of (x, y)
{
	return (int) ((x + 70000) / 350) * 1000 + (int) ((y + 70000) / 350);
}

// near: one of a few tries, so the search stays cheap
hidden_node (home, away)
{
	node_squares();
	all = all_nodes();
	if (!isdefined (self.fe_looked) || !isdefined (self.fe_nhome) || self.fe_nhome != home)
	{
		self.fe_nhome = home;
		self.fe_looked = 0;
		self.fe_inn = indoors (home);
	}
	self.fe_looked++;
	// near ones first: a man who is awaited at a door must not come from the other end of the village.
	// Every third search looks one ring further out
	reach = 350 * (1 + (int) (self.fe_looked / 3));
	if (reach > 1400)
		reach = 1400;
	p = level.player.origin;
	side = (home[0] - p[0], home[1] - p[1], 0);
	apart = distance (side, (0, 0, 0));
	n = 0;
	for (i = 0; i < 60 && n < 24; i++)
	{
		k = square_of (home[0] - reach + randomfloat (reach * 2), home[1] - reach + randomfloat (reach * 2));
		if (!isdefined (level.fe_nsq[k]))
			continue;
		id = level.fe_nsq[k][randomint (level.fe_nsq[k].size)];
		org = all[id].origin;
		if (distance (org, home) > reach)
			continue;
		n++;
		// never in the back of the player: he comes from the side where his own place is
		if (apart > 300 && (org[0] - p[0]) * side[0] + (org[1] - p[1]) * side[1] < apart * 100)
			continue;
		// from outside he comes from outside, from inside from inside: the doors between may be shut, and he would kick them from the wrong side
		if (!isdefined (level.fe_ninn[id]))
			level.fe_ninn[id] = indoors (org);
		if (level.fe_ninn[id] != self.fe_inn || level.fe_ninn[id] && distance (org, home) > 350)
			continue;
		if (self unseen_near (org, away) && roomy (org))
			return org + (0, 0, 4);
	}
	return undefined;
}

indoors (org)
{
	tr = bullettrace (org + (0, 0, 60), org + (0, 0, 500), false, undefined);
	return tr["fraction"] < 1;
}

// a task waits for these men: they may not wait for ever themselves
hurry (u)
{
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if ((q.id == u || isdefined (q.tags[u])) && !isdefined (q.crew) && !isdefined (q.fe_hurry))
			q.fe_hurry = gettime();
	}
}

// nobody stands on it
roomy (org)
{
	men = getaiarray ("axis", "allies");
	for (i = 0; i < men.size; i++)
		if (distance (men[i].origin, org) < 44)
			return false;
	return true;
}

// feet, chest and head are all behind something or outside the view
out_of_sight (org) { return self unseen_near (org, self.away); }

unseen_near (org, away)
{
	if (distance (org, level.player.origin) < away)
		return false;
	if (player_sees (org + (0, 0, 12), 9000))
		return false;
	if (player_sees (org + (0, 0, 44), 9000))
		return false;
	return !player_sees (org + (0, 0, 72), 9000);
}

spawn_one (sp)
{
	for (i = 0; i < 100; i++)
	{
		ai = getaiarray ("axis", "allies");
		if (ai.size + level.fe_births < level.fe_cap)
			break;
		wait (0.5);
	}
	level.fe_births++;
	guy = undefined;
	for (i = 0; i < 6; i++)
	{
		sp.count = 1;
		guy = sp stalingradspawn();
		if (isdefined (guy) && !maps\_utility::spawn_failed (guy))
			break;
		guy = undefined;
		wait (0.25);
	}
	level.fe_births--;
	if (!isdefined (guy))
	{
		println ("FE WARN no spawn ", self.id);
		return undefined;
	}
	self.guys[self.guys.size] = guy;
	self.born++;
	guy.fe_land = sp.fe_land;
	// health of this one man, where it differs from that of his group
	if (isdefined (sp.script_startinghealth))
		guy.fe_hp = sp.script_startinghealth;
	if (isdefined (sp.script_friendname))
		guy.fe_name = sp.script_friendname;
	if (isdefined (sp.script_noteworthy) && isdefined (level.fe_looks[sp.script_noteworthy]))
		guy.fe_look = level.fe_looks[sp.script_noteworthy];
	if (isdefined (self.lead) && isdefined (sp.script_noteworthy) && sp.script_noteworthy == "fe_lead")
		guy.fe_lead = 1;
	if (isdefined (level.fe_manset) && isdefined (sp.targetname) && isdefined (level.fe_manset[sp.targetname]))
		guy.fe_manset = level.fe_manset[sp.targetname];
	guy thread dress (self);
	return guy;
}

dress (u)
{
	self.fe = u.id;
	self.fe_yaw = self.angles[1];
	self.fe_unit = u;
	self.fe_alive = 1;
	hp = u.hp;
	if (isdefined (self.fe_hp))
		hp = self.fe_hp;
	self full_health (hp);
	if (isdefined (u.namec))
		self thread name_color (u.namec);
	self.accuracy = u.acc;
	self.grenadeammo = u.nades;
	self.goalradius = u.radius;
	self.team_fe = u.team;
	if (isdefined (self.fe_look))
	{
		self character\_utility::new();
		self [[self.fe_look]]();
		println ("FE HERO ", u.id, " ", self.fe_name);
	}
	else if (isdefined (u.look) && !isdefined (self.fe_lead))
	{
		self character\_utility::new();
		self [[u.look]]();
	}
	// what was chosen for this one man of a crew
	if (isdefined (self.fe_manset))
	{
		if (isdefined (self.fe_manset.acc))
			self.accuracy = self.fe_manset.acc;
		if (isdefined (self.fe_manset.nades))
			self.grenadeammo = self.fe_manset.nades;
		if (isdefined (self.fe_manset.gun))
			self arm_with (self.fe_manset.gun);
	}
	if (isdefined (u.sight))
		self.maxsightdistsqrd = u.sight * u.sight;
	self thread fog_sight();
	self thread turn_round();
	if (isdefined (u.still))
		self.goalradius = 8;
	if (isdefined (u.covm))
		self cover_rule (u.covm, u.covz);
	if (isdefined (u.first))
		self.favoriteenemy = level.player;
	if (isdefined (u.unseen))
		self.ignoreme = true;
	if (isdefined (u.tough))
		self.suppressionwait = 0;
	if (isdefined (u.keepgun))
		self.dropweapon = 0;
	for (i = 0; i < u.tk.size; i++)
		self fine (u.tk[i], u.tv[i]);
	// the game names every ally after the campaign of its own mission: here that would be American
	if (isdefined (u.nat) && isdefined (self.name))
		self nation_name (u.nat);
	// the game calls every man with a Thompson a lieutenant; here only officers are
	else if (isdefined (self.name) && self.weapon == "thompson" && !isdefined (level.fe_officer[self.classname]) && u.team == "allies")
	{
		if (!isdefined (game["americannames"]))
			game["americannames"] = randomint (130);
		self.weapon = "m1garand";
		self maps\_names::get_american_name();
		self.weapon = "thompson";
	}
	// an American beside a British or Soviet player
	else if (isdefined (self.name) && u.team == "allies" && isdefined (level.campaign) && level.campaign != "american")
	{
		if (!isdefined (game["americannames"]))
			game["americannames"] = randomint (130);
		self maps\_names::get_american_name();
	}
	if (u.uname != "")
		self.name = u.uname;
	if (isdefined (self.fe_lead))
	{
		self.name = u.lead + " " + u.lname;
		println ("FE LEADER ", u.id, " ", self.name, " ", self.weapon);
	}
	if (isdefined (self.fe_name))
		self.name = self.fe_name;
	if (isdefined (self.name) && u.team == "allies")
		println ("FE NAME ", u.id, " ", self.name, " ", self.weapon);
	if (u.calm)
		self.pacifist = true;
	if (isdefined (u.unarmed) && !(isdefined (self.fe_manset) && isdefined (self.fe_manset.gun)))
		self go_unarmed();
	if (isdefined (u.spare))
		self thread spare_player();
	if (isdefined (self.fe_manset))
		println ("FE OWN ", self.fe_manset.id, " hp ", self.health, " gun ", self.weapon, " acc ", self.accuracy, " god ", isdefined (self.fe_manset.god));
	if (u.god || isdefined (self.fe_manset) && isdefined (self.fe_manset.god))
		self thread maps\_utility::magic_bullet_shield();
	if (isdefined (u.red))
		self thread red_health (u.red);
	self thread guy_death (u);
	self thread guy_hurt (u);
	if (isdefined (u.crew))
		return;
	if (isdefined (u.sc))
	{
		self thread scene_role (u);
		return;
	}
	if (isdefined (u.chute))
		self chute_down (u);
	if (isdefined (u.form))
	{
		self.fe_slot = u.slots;
		u.slots++;
	}
	if (isdefined (u.fe_covnext) && !isdefined (u.cap))
	{
		self setgoalpos (self.origin);
		self thread cover_new (u.fe_covnext);
	}
	else
		self thread task (u);
	if (isdefined (u.reinf) && u.vacant.size)
	{
		d = u.vacant[0];
		u.vacant = without (u.vacant, 0);
		self thread take_over (d);
	}
}

// the last order this man got; whoever comes in his place after his death gets it too
did (kind, a, b, c, d)
{
	q = spawnstruct();
	q.kind = kind;
	q.a = a;
	q.b = b;
	q.c = c;
	q.d = d;
	q.since = gettime();
	self.fe_did = q;
}

take_over (q)
{
	self endon ("death");
	wait (0.2);
	println ("FE AGAIN ", self.fe, " ", q.kind);
	if (q.kind == "mg")
	{
		// somebody else may have gone to the gun in the meantime
		g = level.fe_gunner[q.a];
		if (!isdefined (g) || !isalive (g) || !isdefined (g.fe_did) || g.fe_did.kind != "mg" || g.fe_did.a != q.a)
			self a_mg ("@self", q.a);
	}
	else if (q.kind == "go")
	{
		self thread walk (q.a, q.b, 0, q.press);
		self.fe_did = q;
	}
	else if (q.kind == "attack")
		self a_attack ("@self", q.a, q.b, q.c, q.d);
	else if (q.kind == "defend")
		self a_defend ("@self", q.a, q.b, q.go, q.how, q.near, q.close, q.slot, q.many);
	else if (q.kind == "follow")
		self a_follow ("@self", q.a, q.b, q.c, q.d);
	else if (q.kind == "roam")
	{
		self newtask();
		self.fe_did = q;
		self thread roam_life (q.a);
	}
	else if (q.kind == "near")
	{
		self newtask();
		self.fe_did = q;
		self thread near_cover (q.a);
	}
	else if (q.kind == "at")
	{
		self newtask();
		self.fe_did = q;
		self.goalradius = q.b;
		self setgoalpos (q.a);
	}
	else if (q.kind == "post")
		self post_again (q);
}

// goes to a free place of the house the dead man held, or to his gun when nobody is at it
post_again (q)
{
	gun = q.d;
	self newtask();
	self.fe_did = q;
	self.fe_gar = q.mark;
	self.fe_press = q.press;
	one = [];
	one[0] = self;
	if (gun != "" && isdefined (getent ("fe_" + gun, "targetname")))
	{
		g = level.fe_gunner[gun];
		if (!isdefined (g) || !isalive (g) || !isdefined (g.fe_gar) || g.fe_gar != q.mark)
		{
			level thread gun_keep (gun, q.mark, self, one, 0, q.b);
			level thread gun_way (q.b, one);
			return;
		}
	}
	list = [];
	if (isdefined (level.fe_posts) && isdefined (level.fe_posts[q.a]))
		list = level.fe_posts[q.a].list;
	men = getaiarray ("axis", "allies");
	for (i = 0; i < list.size; i++)
	{
		used = false;
		for (k = 0; k < men.size; k++)
			if (men[k] != self && isdefined (men[k].fe_post) && men[k].fe_post == list[i])
				used = true;
		if (used || post_side (list[i]) == "leaf")
			continue;
		self.fe_way = 1;
		self thread post_hold (list[i], q.c, list, q.b);
		level thread post_doors (q.b, one);
		return;
	}
	self.fe_way = 1;
	self thread way_mid();
	level thread post_doors (q.b, one);
	self thread post_spare (list, q.c, q.b);
}

// more men than places: he waits in the middle and takes the place of the first one who falls
post_spare (list, stay, o)
{
	self endon ("death");
	self endon ("fe_newtask");
	self.goalradius = 80;
	if (list.size && !isdefined (level.fe_org[o]))
	{
		// more men than covers: he does not stay behind, he goes with the others and keeps near one of them
		self.goalradius = 160;
		self setgoalpos (list[randomint (list.size)].org);
	}
	else
		self setgoalpos (self place (o));
	while (list.size)
	{
		wait (2 + randomfloat (1));
		if (!stay && isdefined (self.fe_did) && self.fe_did.kind == "post" && isdefined (level.fe_posts[self.fe_did.a]))
		{
			best = self post_best (level.fe_posts[self.fe_did.a], undefined);
			if (isdefined (best))
			{
				self.fe_post = best;
				best.man = self;
				println ("FE POST fights ", self.fe, " ", best.kind, " ", best.fl, " ", best.org);
				self post_go (best);
				self thread post_rove (list, o);
				return;
			}
		}
		for (i = 0; i < list.size; i++)
		{
			if (!isdefined (list[i].man) || !post_free (list[i], self))
				continue;
			println ("FE POST spare ", self.fe, " ", list[i].name);
			self thread post_hold (list[i], stay, list, o);
			return;
		}
	}
}

// The game's own lists call nearly every Soviet and British man a private, officers too.
// The rank follows the kind of soldier here: commissar, officer, sergeant; the rest are mixed.
nation_name (nat)
{
	if (!isdefined (level.fe_sur))
	{
		level.fe_sur = [];
		level.fe_sur["russian"][0] = "Volkov";
		level.fe_sur["russian"][1] = "Sokolov";
		level.fe_sur["russian"][2] = "Morozov";
		level.fe_sur["russian"][3] = "Orlov";
		level.fe_sur["russian"][4] = "Belov";
		level.fe_sur["russian"][5] = "Titov";
		level.fe_sur["russian"][6] = "Karpov";
		level.fe_sur["russian"][7] = "Zaitsev";
		level.fe_sur["russian"][8] = "Popov";
		level.fe_sur["russian"][9] = "Lebedev";
		level.fe_sur["russian"][10] = "Kozlov";
		level.fe_sur["russian"][11] = "Novikov";
		level.fe_sur["russian"][12] = "Egorov";
		level.fe_sur["russian"][13] = "Pavlenko";
		level.fe_sur["russian"][14] = "Gusev";
		level.fe_sur["russian"][15] = "Makarenko";
		level.fe_sur["russian"][16] = "Nikitin";
		level.fe_sur["russian"][17] = "Zakharov";
		level.fe_sur["russian"][18] = "Baranov";
		level.fe_sur["russian"][19] = "Frolov";
		level.fe_sur["russian"][20] = "Kalinin";
		level.fe_sur["russian"][21] = "Melnikov";
		level.fe_sur["russian"][22] = "Danilov";
		level.fe_sur["russian"][23] = "Tarasov";
		level.fe_sur["russian"][24] = "Gromov";
		level.fe_sur["russian"][25] = "Sidorov";
		level.fe_sur["russian"][26] = "Antonov";
		level.fe_sur["russian"][27] = "Bykov";
		level.fe_sur["russian"][28] = "Komarov";
		level.fe_sur["russian"][29] = "Yudin";
		level.fe_sur["russian"][30] = "Rybakov";
		level.fe_sur["russian"][31] = "Savchenko";
		level.fe_sur["british"][0] = "Hughes";
		level.fe_sur["british"][1] = "Barnes";
		level.fe_sur["british"][2] = "Lloyd";
		level.fe_sur["british"][3] = "Palmer";
		level.fe_sur["british"][4] = "Webb";
		level.fe_sur["british"][5] = "Shaw";
		level.fe_sur["british"][6] = "Carter";
		level.fe_sur["british"][7] = "Mason";
		level.fe_sur["british"][8] = "Ellis";
		level.fe_sur["british"][9] = "Grant";
		level.fe_sur["british"][10] = "Fletcher";
		level.fe_sur["british"][11] = "Doyle";
		level.fe_sur["british"][12] = "Bennett";
		level.fe_sur["british"][13] = "Harding";
		level.fe_sur["british"][14] = "Turner";
		level.fe_sur["british"][15] = "Whitfield";
		level.fe_sur["british"][16] = "Marsh";
		level.fe_sur["british"][17] = "Cole";
		level.fe_sur["british"][18] = "Preston";
		level.fe_sur["british"][19] = "Dawson";
		level.fe_sur["british"][20] = "Pike";
		level.fe_sur["british"][21] = "Holloway";
		level.fe_sur["british"][22] = "Reeves";
		level.fe_sur["british"][23] = "Norton";
		level.fe_sur["british"][24] = "Baxter";
		level.fe_sur["british"][25] = "Finch";
		level.fe_sur["british"][26] = "Gibson";
		level.fe_sur["british"][27] = "Hale";
		level.fe_sur["british"][28] = "Lowe";
		level.fe_sur["british"][29] = "Sutton";
		level.fe_sur["british"][30] = "Thorne";
		level.fe_sur["british"][31] = "Wilkes";
	}
	n = level.fe_sur[nat].size;
	if (!isdefined (game["fe_" + nat]))
		game["fe_" + nat] = randomint (n);
	game["fe_" + nat]++;
	if (game["fe_" + nat] >= n)
		game["fe_" + nat] = 0;
	r = level.fe_rank[self.classname];
	if (!isdefined (r))
	{
		r = "Pvt.";
		k = randomint (100);
		if (k < 15)
			r = "Sgt.";
		else if (k < 40)
			r = "Cpl.";
	}
	self.name = r + " " + level.fe_sur[nat][game["fe_" + nat]];
}

guy_death (u)
{
	self waittill ("death", by);
	u.lost++;
	if (isdefined (by) && by == level.player)
		pulse ("mykill" + u.id);
	if (isdefined (u.reinf) && isdefined (self) && isdefined (self.fe_did))
		u.vacant[u.vacant.size] = self.fe_did;
	pulse ("dead" + u.id);
	if (!isdefined (self) || !u.dropmed || u.team != "axis")
		return;
	r = randomint (100);
	if (r >= 25)
		return;
	org = self.origin;
	spawn ("item_health", org + (0, 0, 12));
	if (r < 5)
		spawn ("item_health", org + (18, 10, 12));
}

guy_hurt (u)
{
	self endon ("death");
	while (1)
	{
		self waittill ("damage", n, by);
		u.hits++;
		level.fe_hit = self;
		pulse ("hurt" + u.id);
		if (isdefined (level.fe_butt) && gettime() - level.fe_butt < 700 && isdefined (by) && by == level.player && distance (by.origin, self.origin) < 110)
			pulse ("bash" + u.id);
	}
}

task (u)
{
	self endon ("death");
	if (isdefined (u.cap) && !isdefined (self.fe_wasfreed))
	{
		self thread captive (u.cap, u);
		return;
	}
	self setgoalpos (self.origin);
	if (isdefined (level.fe_relief) && isdefined (level.fe_relief[u.id]) && level.fe_relief[u.id].hops.size && !isdefined (self.fe_relshut))
	{
		self.fe_relshut = 1;
		self thread relief_shut (level.fe_relief[u.id]);
	}
	if (isdefined (u.job))
	{
		println ("FE JOB new man ", self.fe);
		self thread [[u.job]]();
		return;
	}
	if (u.task == "route" && isdefined (level.fe_wp[u.wp]))
	{
		if (isdefined (u.gait))
			self thread walk (u.wp, u.gait, 0);
		else
			self thread walk (u.wp, "", 0);
	}
	else if (u.task == "patrol" && isdefined (level.fe_wp[u.wp]))
	{
		if (isdefined (u.gait))
			self thread walk (u.wp, u.gait, 0);
		else
			self thread walk (u.wp, "walk", 0);
	}
	else if (u.task == "attack")
		self thread hunt ("@player");
	else if (u.task == "relief" && isdefined (level.fe_relief[u.id]))
		self thread relief_man (level.fe_relief[u.id]);
	else if (u.task == "squad")
		self thread follow_player();
	else if (u.task == "roam" && isdefined (u.roam))
		self thread roam_life (u.roam);
	else if (u.task == "guard" && isdefined (u.dhow))
	{
		if (!isdefined (u.dslot))
			u.dslot = 0;
		self thread a_defend ("@self", u.post, u.radius, u.dgo, u.dhow, u.dnear, u.dclose, u.dslot % u.dmany, u.dmany);
		u.dslot++;
	}
	else if (u.task == "guard")
		self setgoalpos (self place (u.post));
	else if (u.task == "siege" && isdefined (level.fe_siege[u.id]))
		self thread siege_man (level.fe_siege[u.id]);
}

// The game stops with an error when a man picks up a grenade to throw it back and something stops him half way:
// a climb, a door he kicks, another order, a throw of his own. So our men never pick one up. Men of an original
// mission keep their habit, except while the weapon is in the left hand, as in every throw.
hands_watch()
{
	while (1)
	{
		wait (0.05);
		m = getaiarray ("axis", "allies");
		for (i = 0; i < m.size; i++)
		{
			if (isdefined (m[i].fe))
			{
				if (m[i].grenadeawareness != 0)
					m[i].grenadeawareness = 0;
			}
			else if (isdefined (m[i].anim_gunhand) && m[i].anim_gunhand == "left")
			{
				if (!isdefined (m[i].fe_aware))
				{
					m[i].fe_aware = m[i].grenadeawareness;
					m[i].grenadeawareness = 0;
				}
				m[i].fe_hands = gettime() + 400;
			}
			else if (isdefined (m[i].fe_aware) && gettime() > m[i].fe_hands)
			{
				m[i].grenadeawareness = m[i].fe_aware;
				m[i].fe_aware = undefined;
			}
		}
	}
}

// a man who listens to his leader fights back as soon as he is hit
circle_hit()
{
	self endon ("death");
	self endon ("fe_newtask");
	self waittill ("damage");
	self.pacifist = false;
}

// his rifle was put away for a motion. A man who fights without one breaks the scripts of the game, so it is back in his
// hands before he may fight again
bare()
{
	self.fe_bare = 1;
	// a man who has an enemy before him goes on shooting, also when he is peaceful: he sees nobody
	self eyes_shut();
	self animscripts\shared::putguninhand ("none");
	self thread bare_watch();
}

// a man who sees an enemy stands and shoots instead of running where he should
eyes_shut()
{
	if (isdefined (self.fe_sight))
		return;
	self.fe_sight = self.maxsightdistsqrd;
	self.fe_bareeyes = 1;
	self.maxsightdistsqrd = 1;
}

eyes_open()
{
	if (!isdefined (self.fe_bareeyes))
		return;
	self.fe_bareeyes = undefined;
	self.maxsightdistsqrd = self.fe_sight;
	self.fe_sight = undefined;
}

// gives him his weapon back into his hand, unless he has none
gun_back()
{
	if (!isdefined (self.fe_unarmed))
		self animscripts\shared::putguninhand ("right");
}

// a soldier without a weapon, as the ones at Stalingrad: he goes where he is told, runs and hides, and never fights
go_unarmed()
{
	if (isdefined (self.fe_unarmed))
		return;
	if (!isdefined (self.fe_ownweapon))
		self.fe_ownweapon = self.weapon;
	self.fe_unarmed = 1;
	self.hasweapon = false;
	self.grenadeammo = 0;
	self.dropweapon = 0;
	self animscripts\shared::putguninhand ("none");
	self thread unarmed_keep();
	println ("FE UNARMED ", self.fe);
}

unarmed_keep()
{
	self endon ("death");
	self endon ("fe_armed");
	while (1)
	{
		self eyes_shut();
		self.maxsightdistsqrd = 1;
		self.pacifist = true;
		self.hasweapon = false;
		wait (0.05);
	}
}

a_arms (u, how, w)
{
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
	{
		if (how == "drop")
		{
			list[i] go_unarmed();
			continue;
		}
		if (w == "" && isdefined (list[i].fe_ownweapon))
			list[i] arm_with (list[i].fe_ownweapon);
		else if (w != "")
			list[i] arm_with (w);
	}
}

rearm()
{
	if (isdefined (self.fe_unarmed))
	{
		self.fe_bare = undefined;
		return;
	}
	self eyes_open();
	if (!isdefined (self.fe_bare))
		return;
	self.fe_bare = undefined;
	self notify ("fe_rearm");
	if (issentient (self) && isalive (self))
		self gun_back();
}

// whatever wakes him in the middle of it: no rifle means no fight
bare_watch()
{
	self notify ("fe_barewatch");
	self endon ("fe_barewatch");
	self endon ("fe_rearm");
	self endon ("death");
	while (1)
	{
		if (!self.pacifist)
		{
			println ("FE REARM ", self.fe);
			self thread rearm();
			return;
		}
		wait (0.05);
	}
}

newtask()
{
	// an order for a prisoner frees him first; he carries it out when he is on his feet
	if (isdefined (self.fe_captive))
		self.fe_letgo = 1;
	self notify ("fe_newtask");
	self.fe_folout = undefined;
	self unlook ();
	if (isdefined (self.fe_dragging))
	{
		self.fe_dragging = undefined;
		self stopanimscripted();
	}
	self rearm();
	self fled();
	self post_level();
	self.fe_did = undefined;
	self.fe_close = undefined;
	self.fe_sortie = undefined;
	if (isdefined (self.fe_suppwas))
		self.suppressionwait = self.fe_suppwas;
	self.fe_suppwas = undefined;
	self.fe_gar = undefined;
	self.fe_way = undefined;
	self.fe_press = undefined;
	self.fe_safe = undefined;
	self eyes_open();
	self.fe_halt = undefined;
	self.fe_gate = undefined;
	self.fe_to = undefined;
	self.fe_busy = undefined;
	self.fe_covmine = undefined;
	self.fe_covrun = undefined;
	self gait ("run");
	if (isdefined (self.fe_unit) && !self.fe_unit.calm && !isdefined (self.fe_hold) && !isdefined (self.fe_captive))
	{
		self.pacifist = false;
		self.ignoreme = false;
	}
}

reinforce()
{
	due = 0;
	while (self.waves > 0)
	{
		wait (0.25);
		if (self.wavesoff || living (self, []).size >= self.minalive)
		{
			due = 0;
			continue;
		}
		// the time counts from the death
		if (!due)
		{
			due = 1;
			wait (self.gap);
			continue;
		}
		if (isdefined (self.chute))
		{
			self.waves--;
			self.coming = 1;
			one = [];
			one[0] = self next_sp();
			self chute_stick (one);
			self.coming = 0;
			due = 0;
			continue;
		}
		if (isdefined (self.quiet))
		{
			self.waves--;
			self.coming = 1;
			self.again = 1;
			self quiet_one (self next_sp());
			self.again = undefined;
			self.coming = 0;
			due = 0;
			continue;
		}
		sp = self hidden_spawn();
		if (!isdefined (sp))
			continue;
		due = 0;
		self.waves--;
		self.coming = 1;
		self spawn_one (sp);
		self.coming = 0;
	}
}

// a group has one leader at a time: his spawner rests while he lives
led (sp)
{
	if (!isdefined (self.lead) || self.sp.size < 2 || !isdefined (sp.script_noteworthy) || sp.script_noteworthy != "fe_lead")
		return false;
	for (i = 0; i < self.guys.size; i++)
		if (isalive (self.guys[i]) && isdefined (self.guys[i].fe_lead))
			return true;
	return false;
}

next_sp()
{
	s = randomint (self.sp.size);
	if (self led (self.sp[s]))
		s = (s + 1) % self.sp.size;
	return self.sp[s];
}

// a spawner the player cannot see and that is not right next to him
hidden_spawn()
{
	s = randomint (self.sp.size);
	for (i = 0; i < self.sp.size; i++)
	{
		sp = self.sp[(s + i) % self.sp.size];
		if (self led (sp))
			continue;
		if (distance (sp.origin, level.player.origin) < 350)
			continue;
		if (!player_sees (sp.origin + (0, 0, 50), 6000))
			return sp;
	}
	return undefined;
}

player_sees (org, range)
{
	eye = level.player.origin + (0, 0, 60);
	d = distance (eye, org);
	if (d > range)
		return false;
	f = anglestoforward (level.player.angles);
	v = vectornormalize (org - eye);
	if (f[0] * v[0] + f[1] * v[1] < 0.6)
		return false;
	t = bullettrace (eye, org, false, level.player);
	return t["fraction"] > 0.97;
}

// is this place on his screen; "near": a wall or a vehicle stops the look this far before its middle
on_screen (org, near)
{
	eye = level.player.origin + (0, 0, 60);
	if (distance (eye, org) < 24)
		return true;
	// only the way he faces counts, not how high he looks
	if (distance ((eye[0], eye[1], 0), (org[0], org[1], 0)) > 40 && ahead (eye, level.player.angles[1], org) < 0.6)
		return false;
	t = bullettrace (eye, org, false, level.player);
	return distance (t["position"], org) < near;
}
// does he see any of them
eyes_on (ref)
{
	if (ref == "" || ref == "@player")
		return false;
	list = self ents (ref);
	for (i = 0; i < list.size; i++)
	{
		if (list[i] == level.player)
			continue;
		o = list[i].origin;
		if (issentient (list[i]))
		{
			if (on_screen (o + (0, 0, 10), 8) || on_screen (o + (0, 0, 40), 8) || on_screen (o + (0, 0, 66), 8))
				return true;
			continue;
		}
		if (on_screen (o + (0, 0, 50), 170) || on_screen (o + (90, 0, 50), 60) || on_screen (o - (90, 0, -50), 60) || on_screen (o + (0, 90, 50), 60) || on_screen (o - (0, 90, -50), 60))
			return true;
	}
	if (list.size)
		return false;
	if (isdefined (level.fe_gun[ref]))
		return on_screen (level.fe_gun[ref].org + (0, 0, 40), 60);
	if (!isdefined (level.fe_org[ref]))
		return false;
	o = level.fe_org[ref];
	return on_screen (o + (0, 0, 20), 90) || on_screen (o + (70, 0, 40), 60) || on_screen (o - (70, 0, -40), 60) || on_screen (o + (0, 70, 40), 60) || on_screen (o - (0, 70, -40), 60);
}
// the action behind this line waits for a moment in which the player looks elsewhere
a_unseen (a, b, late)
{
	end = gettime() + late * 1000;
	quiet = 0;
	while (quiet < 3)
	{
		if (self eyes_on (a) || self eyes_on (b))
			quiet = 0;
		else
			quiet++;
		if (late > 0 && gettime() > end)
			return;
		wait (0.1);
	}
}

// 1: straight ahead of this direction, -1: right behind it
ahead (org, yaw, to)
{
	v = vectornormalize ((to[0], to[1], 0) - (org[0], org[1], 0));
	f = anglestoforward ((0, yaw, 0));
	return f[0] * v[0] + f[1] * v[1];
}
// the nearest enemy he can see is behind his cover
foe_behind (n)
{
	foe = self foe_near (1800);
	if (!isdefined (foe) || !(self cansee (foe)))
		return false;
	return ahead (n.origin, n.angles[1], foe.origin) < 0 - 0.1;
}
// Nobody stays in a cover with his back to the enemy, and nobody only watches: after a few failed tries to aim the engine
// takes the cover for useless, and a man who may not go anywhere else then stands there idle with the enemy before his eyes.
turn_round ()
{
	self endon ("death");
	n = undefined;
	turned = 0;
	idle = 0;
	while (1)
	{
		wait (0.5 + randomfloat (0.4));
		if (self.pacifist || isdefined (self.fe_busy) || isdefined (self.fe_way))
		{
			turned = 0;
			idle = 0;
			continue;
		}
		if (isdefined (self.node) && isdefined (self.node.type) && self.node.type != "Path" && distance (self.origin, self.node.origin) < 40)
			n = self.node;
		else if (isdefined (n) && distance (self.origin, n.origin) > 40)
			n = undefined;
		if (isdefined (self.node) && isdefined (n) && self.node == n && self foe_behind (n))
			turned++;
		else
			turned = 0;
		if (isdefined (self.anim_script) && self.anim_script == "stop")
		{
			foe = self foe_near (2500);
			if (isdefined (foe) && self cansee (foe))
				idle++;
			else
				idle = 0;
		}
		else
			idle = 0;
		// twice in a row, so that nobody jumps at every shadow
		if (turned < 2 && idle < 3)
			continue;
		println ("FE TURN ", self.fe, " turned ", turned, " idle ", idle, " ", self.goalradius);
		if (self.goalradius <= 64 || idle >= 3)
		{
			if (idle >= 3)
			{
				// the engine aims at one he cannot hit: now at the one he sees, with a little room to find a line
				foe = self foe_near (2500);
				if (isdefined (foe) && foe != level.player && self cansee (foe))
				{
					self.favoriteenemy = foe;
					self thread favor_over (foe);
				}
				// one who may change his place takes another window
				self.fe_stuck = 1;
				if (isdefined (self.fe_post))
					self.fe_post.shut = gettime();
				self.goalradius = 90;
			}
			self setgoalpos (self.origin);
			if (isdefined (n))
				self thread turn_back (n);
		}
		else
		{
			// for a moment the place is bad for his side: the engine looks for one that faces the enemy
			if (!isdefined (level.fe_turns))
				level.fe_turns = 0;
			level.fe_turns++;
			badplace_cylinder ("fe_turn" + (level.fe_turns % 6), 4, n.origin + (0, 0, -10), 24, 90, self.team);
		}
		turned = 0;
		idle = 0;
		wait (2);
	}
}
favor_over (foe)
{
	self endon ("death");
	for (i = 0; i < 12 && isdefined (foe) && isalive (foe) && self cansee (foe); i++)
		wait (0.5);
	if (isdefined (self.fe_unit) && isdefined (self.fe_unit.first))
	{
		self.favoriteenemy = level.player;
		return;
	}
	// the engine does not let a favourite go: the nearest one is next
	foe = self foe_near (2500);
	if (isdefined (foe))
		self.favoriteenemy = foe;
}
// back into the cover he was given, once he sees nobody any more
turn_back (n)
{
	self endon ("death");
	self endon ("fe_newtask");
	self notify ("fe_turnback");
	self endon ("fe_turnback");
	calm = 0;
	while (calm < 4)
	{
		wait (1);
		if (distance (self.origin, n.origin) > 60)
			return;
		foe = self foe_near (2500);
		if (isdefined (foe) && self cansee (foe))
			calm = 0;
		else
			calm++;
	}
	self.goalradius = 20;
	self setgoalnode (n);
}
// stays about this far from the player, each man on a side of his own, and takes cover there
follow_player (dist, cov, how, n)
{
	self endon ("death");
	self endon ("fe_newtask");
	self.followmin = 0;
	if (!isdefined (dist))
	{
		dist = 280;
		if (isdefined (self.fe_unit) && isdefined (self.fe_unit.fdist))
			dist = self.fe_unit.fdist;
	}
	if (!isdefined (level.fe_follow))
		level.fe_follow = 0;
	num = level.fe_follow;
	side = 140 + (num % 5) * 55;
	level.fe_follow++;
	if (side > 360)
		side = side - 360;
	if (!isdefined (how))
		how = "";
	if (!isdefined (cov))
		cov = isdefined (self.fe_unit) && isdefined (self.fe_unit.fcov);
	self thread catch_up (dist);
	if (cov)
		self follow_covers (dist, how, num, side);
	// told to go to cover only when the scenario says so: behind or ahead of him as before
	if (how != "")
	{
		self thread follow_ref ("@player", how, dist, n);
		return;
	}
	last = (0, 0, -9999);
	fight = false;
	while (1)
	{
		// with an enemy in sight he stands and shoots; only when the player is far off he goes after him
		foe = self foe_near (2500);
		if (isdefined (foe) && self cansee (foe) && distance (self.origin, level.player.origin) < dist * 1.6 + 250)
		{
			if (!fight)
			{
				println ("FE FOLLOW fights ", self.fe);
				self.goalradius = 180;
				self setgoalpos (self.origin);
			}
			fight = true;
			quiet = gettime() + 3500;
			last = level.player.origin;
			wait (0.6 + randomfloat (0.4));
			continue;
		}
		if (fight && gettime() < quiet && distance (self.origin, level.player.origin) < dist * 1.6 + 250)
		{
			wait (0.4);
			continue;
		}
		if (fight)
			last = (0, 0, -9999);
		fight = false;
		if (distance (last, level.player.origin) > dist * 0.6)
		{
			last = level.player.origin;
			self.goalradius = dist * 0.45;
			if (self.goalradius < 48)
				self.goalradius = 48;
			self setgoalpos (beside (level.player, side, dist * 0.7));
		}
		wait (1 + randomfloat (1));
	}
}

// He is left behind and gets no nearer, because no way leads on from there or somebody holds him up: when the player sees
// neither him nor the place, he goes on from a path point behind the player
catch_up (dist)
{
	self endon ("death");
	self endon ("fe_newtask");
	far = dist * 1.6 + 500;
	if (far < 1100)
		far = 1100;
	best = distance (self.origin, level.player.origin);
	since = gettime();
	while (1)
	{
		wait (1.5 + randomfloat (1));
		d = distance (self.origin, level.player.origin);
		if (d < far || d < best - 60 || isdefined (self.fe_aside) || isdefined (self.fe_busy) || isdefined (self.fe_captive))
		{
			best = d;
			since = gettime();
			continue;
		}
		// the player walks on: only a man who himself does not move is stuck
		if (!isdefined (was) || distance (was, self.origin) > 90)
		{
			was = self.origin;
			best = d;
			since = gettime();
			continue;
		}
		if (gettime() < since + 9000 || player_sees (self.origin + (0, 0, 50), 6000))
			continue;
		n = spot_behind (dist);
		if (!isdefined (n))
			continue;
		println ("FE CATCHUP ", self.fe, " ", self.origin, " -> ", n.origin, " player ", level.player.origin);
		at = self.origin;
		self teleport (n.origin + (0, 0, 4));
		wait (0.05);
		// the game may refuse that: then he is carried there, high over everything
		if (distance (self.origin, at) < 40)
		{
			m = spawn ("script_origin", self.origin);
			self linkto (m);
			m moveto (n.origin + (0, 0, 4), 0.05);
			wait (0.15);
			self unlink();
			m delete();
			println ("FE CATCHUP carried ", self.fe, " ", self.origin);
		}
		self setgoalpos (self.origin);
		self notify ("fe_turnback");
		self.fe_recov = 1;
		best = 0;
		was = undefined;
		since = gettime();
	}
}

// a free path point near the player that he cannot see. It stands on his own network: the one the men with him use
spot_behind (dist)
{
	all = all_nodes();
	ai = getaiarray ("axis", "allies");
	p = level.player.origin;
	f = anglestoforward ((0, level.player.angles[1], 0));
	best = undefined;
	mark = 100000;
	for (i = 0; i < all.size; i++)
	{
		if (i % 400 == 399)
			wait (0.05);
		o = all[i].origin;
		d = distance (o, p);
		if (d < 260 || d > 1000 || o[2] - p[2] > 60 || p[2] - o[2] > 60)
			continue;
		if (all[i].type != "Path")
			continue;
		v = vectornormalize (o - p);
		if (v[0] * f[0] + v[1] * f[1] > 0.2)
			continue;
		if (d > mark)
			continue;
		if (player_sees (o + (0, 0, 50), 2000))
			continue;
		free = true;
		for (k = 0; k < ai.size && free; k++)
			if (isalive (ai[k]) && (distance (ai[k].origin, o) < 70 || ai[k].team == "axis" && distance (ai[k].origin, o) < 500))
				free = false;
		if (!free)
			continue;
		// a way goes from there to the player: nothing but a step between them is in the way, or a friend already stands close by
		t = bullettrace (o + (0, 0, 30), p + (0, 0, 30), false, level.player);
		if (t["fraction"] < 0.97)
		{
			near = false;
			for (k = 0; k < ai.size && !near; k++)
				if (isalive (ai[k]) && ai[k].team == "allies" && ai[k] != self && distance (ai[k].origin, p) < 700)
				{
					t = bullettrace (o + (0, 0, 30), ai[k].origin + (0, 0, 30), false, ai[k]);
					near = t["fraction"] > 0.97;
				}
			if (!near)
				continue;
		}
		best = all[i];
		mark = d;
	}
	return best;
}

// As in the missions of the game: from cover to cover beside the player, whether there are enemies or not. One man is a little
// ahead, the others beside and behind him; nobody takes the place of another one
follow_covers (dist, how, num, side)
{
	turn = 25;
	if (num % 5 == 1)
		turn = 290;
	else if (num % 5 == 2)
		turn = 110;
	else if (num % 5 == 3)
		turn = 230;
	else if (num % 5 == 4)
		turn = 175;
	if (how == "back")
		turn = 180 + (num % 3 - 1) * 40;
	else if (how == "front")
		turn = (num % 3 - 1) * 40;
	step = dist * 0.45;
	if (step < 80)
		step = 80;
	if (step > 240)
		step = 240;
	last = level.player.origin;
	yaw = level.player.angles[1];
	due = 0;
	tried = 0;
	n = undefined;
	bad = [];
	under = indoors (last);
	println ("FE FOLLOW covers ", self.fe, " ", dist);
	wait (randomfloat (0.6));
	while (!isdefined (self.fe_covm) || self.fe_covm == "")
	{
		if (isdefined (self.fe_aside))
		{
			wait (0.5);
			continue;
		}
		p = level.player.origin;
		far = distance (last, p);
		if (isdefined (self.fe_recov))
		{
			self.fe_recov = undefined;
			due = 0;
		}
		// far behind he first runs up to the player and looks for cover when he is there
		if (distance (self.origin, p) > dist * 1.6 + 400)
		{
			if (!isdefined (run) || distance (run, p) > 200)
			{
				if (!isdefined (run))
					println ("FE FOLRUN ", self.fe, " ", distance (self.origin, p));
				run = p;
				n = undefined;
				self.fe_covmine = undefined;
				self.fe_covrun = undefined;
				self notify ("fe_turnback");
				self.goalradius = dist * 0.8;
				self setgoalpos (p);
			}
			due = 0;
			wait (0.4 + randomfloat (0.4));
			continue;
		}
		run = undefined;
		// he has left the house, or gone into one: they come along
		roof = indoors (p);
		if (roof != under)
		{
			under = roof;
			due = 0;
		}
		foe = self foe_near (2500);
		sees = isdefined (foe) && self cansee (foe);
		if (sees && due && due < gettime() + 5000)
			due = gettime() + 5000;
		if (!due || far > step || gettime() > due)
		{
			if (far > 50)
			{
				a = vectortoangles (p - last);
				yaw = a[1];
			}
			f = anglestoforward ((0, yaw + turn, 0));
			self.fe_folout = undefined;
			if (!roof)
				self.fe_folout = 1;
			q = cover_pick (p + (f[0] * dist * 0.55, f[1] * dist * 0.55, 0), yaw, p, dist * 1.25 + 90, n, bad);
			last = p;
			due = gettime() + 12000 + randomint (12000);
			if (isdefined (q))
			{
				n = q;
				self cover_take (n);
				println ("FE FOLCOV ", self.fe, " ", n.type, " ", n.origin, " player ", p);
			}
			else if (!isdefined (n) || distance (n.origin, p) > dist * 1.25 + 90 || !roof && (cover_roof (n) || cover_apart (n, p)))
			{
				// nothing to hide behind here: a place on his own side
				n = undefined;
				self.fe_covmine = undefined;
				self.fe_covrun = undefined;
				self notify ("fe_turnback");
				self.goalradius = dist * 0.45;
				if (self.goalradius < 48)
					self.goalradius = 48;
				// out in the open with him, not just as far as the doorway
				if (!roof && self.goalradius > 110)
					self.goalradius = 110;
				self setgoalpos (beside (level.player, side, dist * 0.7));
			}
			tried = 0;
			was = self.origin;
		}
		else if (isdefined (n))
		{
			// far behind he does not stay for an enemy he sees from there
			if (self cover_stuck (n, was, sees && distance (self.origin, p) < dist * 1.6 + 250))
				tried++;
			else
				tried = 0;
			was = self.origin;
			if (tried > 5)
			{
				println ("FE FOLCOV no way ", self.fe, " ", n.origin);
				bad[bad.size % 8] = n;
				cover_shut (n);
				due = 0;
			}
		}
		wait (0.4 + randomfloat (0.4));
	}
	self.fe_covmine = undefined;
	self.fe_covrun = undefined;
}

// From the place where he stands into the nearest cover. He leaves it when the enemy is behind it, when he is hit there,
// or after a while without anybody in sight, then a little nearer to the enemy
near_cover (zone, press, far)
{
	self endon ("death");
	self endon ("fe_newtask");
	self endon ("fe_act");
	home = self.origin;
	yaw = self.angles[1];
	reach = 1100;
	if (isdefined (zone) && isdefined (level.fe_zone[zone]))
	{
		// the covers of that area, and the men spread over it
		z = level.fe_zone[zone];
		home = level.fe_org[zone];
		a = vectortoangles (home - self.origin);
		yaw = a[1];
		reach = z.w;
		if (z.l > reach)
			reach = z.l;
		reach = reach + 90;
	}
	else
		zone = undefined;
	if (isdefined (far))
		reach = far;
	n = undefined;
	bad = [];
	tried = 0;
	behind = 0;
	quiet = gettime();
	due = 0;
	why = "first";
	self.fe_covrun = 1;
	wait (randomfloat (0.3));
	while (1)
	{
		if (isdefined (self.fe_aside))
		{
			wait (0.5);
			continue;
		}
		foe = self foe_near (3500);
		sees = isdefined (foe) && self cansee (foe);
		if (sees)
			quiet = gettime();
		if (isdefined (foe))
		{
			a = vectortoangles (foe.origin - self.origin);
			yaw = a[1];
		}
		else if (isdefined (self.fe_threat))
		{
			a = vectortoangles (self.fe_threat - self.origin);
			yaw = a[1];
		}
		if (isdefined (n) && why == "")
		{
			if (self cover_stuck (n, was, sees))
				tried++;
			else
				tried = 0;
			was = self.origin;
			if (distance (self.origin, n.origin) < 60)
			{
				if (!isdefined (hp))
				{
					hp = self.health;
					came = gettime();
				}
				if (sees && ahead (n.origin, n.angles[1], foe.origin) < 0 - 0.1)
					behind++;
				else
					behind = 0;
				if (behind > 2)
					why = "behind";
				else if (self.health < hp && gettime() > came + 2500)
					why = "hit";
				else if (isdefined (foe) && gettime() > due && gettime() > quiet + 7000)
					why = "nearer";
				else if (isdefined (press) && isdefined (foe) && gettime() > came + press && distance (self.origin, foe.origin) > 380)
				{
					why = "nearer";
					press = 4000 + randomint (4000);
				}
			}
			if (tried > 5)
			{
				println ("FE COVNEAR no way ", self.fe, " ", n.origin);
				bad[bad.size % 8] = n;
				cover_shut (n);
				why = "stuck";
			}
		}
		else if (!isdefined (n) && gettime() > due)
			why = "first";
		if (why != "")
		{
			to = self.origin;
			if (isdefined (zone) && why == "first" && !isdefined (self.fe_roaming))
				for (i = 0; i < 12; i++)
				{
					x = randomfloat (z.w * 2) - z.w;
					y = randomfloat (z.l * 2) - z.l;
					to = home + (x * z.c - y * z.s, x * z.s + y * z.c, 0);
					if (inside ((to[0], to[1], z.org[2]), z))
						break;
				}
			if (why == "nearer")
			{
				f = anglestoforward ((0, yaw, 0));
				to = to + (f[0] * 260, f[1] * 260, 0);
			}
			q = cover_pick (to, yaw, home, reach, n, bad);
			due = gettime() + 14000 + randomint (12000);
			if (isdefined (q))
			{
				n = q;
				hp = undefined;
				self cover_take (n);
				println ("FE COVNEAR ", self.fe, " ", why, " ", n.type, " ", n.origin);
			}
			else if (!isdefined (n) || why == "stuck")
			{
				// no cover near: he fights where he is and looks again later
				if (why == "first")
					println ("FE COVNEAR none ", self.fe);
				n = undefined;
				self.fe_covmine = undefined;
				self.fe_covrun = undefined;
				self.goalradius = 300;
				if (isdefined (zone))
					self setgoalpos (home);
				else
					self setgoalpos (self.origin);
			}
			quiet = gettime();
			behind = 0;
			tried = 0;
			was = self.origin;
			why = "";
		}
		wait (0.4 + randomfloat (0.3));
	}
}

cover_take (n)
{
	self notify ("fe_turnback");
	self.fe_covmine = n;
	self.fe_covrun = 1;
	self.goalradius = 24;
	self setgoalnode (n);
	if (isdefined (self.fe_roaming))
	{
		self thread push_on();
		self thread roam_way (n);
	}
}

// he is not there and does not get on, and it is not because he shoots at somebody
cover_stuck (n, was, sees)
{
	if (distance (self.origin, n.origin) < 60)
	{
		self.fe_covrun = undefined;
		return false;
	}
	return !sees && distance (self.origin, was) < 6;
}

// nobody got there: after the second man it is no longer offered to anybody
cover_shut (n)
{
	all = all_covers();
	if (!isdefined (level.fe_covbad))
		level.fe_covbad = [];
	for (i = 0; i < all.size; i++)
	{
		if (all[i] != n)
			continue;
		if (!isdefined (level.fe_covbad[i]))
			level.fe_covbad[i] = 0;
		level.fe_covbad[i]++;
	}
}

// the best free cover near "to", not further than "far" from "mid"; one that looks the way "yaw" comes first
// "win" behind a window, "open" "shut" "leaf" beside a door, "" for all other covers
cover_room (n)
{
	if (!isdefined (level.fe_covroom))
	{
		level.fe_covroom = [];
		level.fe_covdoor = [];
	}
	key = n.origin[0] + "," + n.origin[1] + "," + n.origin[2];
	if (!isdefined (level.fe_covroom[key]))
	{
		level.fe_covroom[key] = "";
		t = bullettrace (n.origin + (0, 0, 40), n.origin + (0, 0, 260), false, undefined);
		if (t["fraction"] < 1)
		{
			if (n.type == "Cover Left" || n.type == "Cover Right")
			{
				p = spawnstruct();
				p.kind = "door";
				p.org = n.origin;
				post_side (p);
				if (p.leaves.size)
				{
					level.fe_covroom[key] = "door";
					level.fe_covdoor[key] = p.leaves;
				}
			}
			else if (n.type == "Cover Stand" || n.type == "Cover Crouch" || n.type == "Cover Crouch Window")
				level.fe_covroom[key] = "win";
		}
	}
	if (level.fe_covroom[key] != "door")
		return level.fe_covroom[key];
	return leaves_side (level.fe_covdoor[key], n.origin);
}

cover_pick (to, yaw, mid, far, old, bad)
{
	all = all_covers();
	list = [];
	mark = [];
	f = anglestoforward ((0, yaw, 0));
	for (i = 0; i < all.size; i++)
	{
		if (isdefined (level.fe_covbad) && isdefined (level.fe_covbad[i]) && level.fe_covbad[i] > 1)
			continue;
		o = all[i].origin;
		if (distance (o, mid) > far || o[2] - mid[2] > 100 || mid[2] - o[2] > 100)
			continue;
		if (isdefined (old) && all[i] == old || distance (o, level.player.origin) < 64)
			continue;
		d = distance (o, to) + distance (o, self.origin) * 0.15;
		g = anglestoforward ((0, all[i].angles[1], 0));
		k = f[0] * g[0] + f[1] * g[1];
		// in a house the windows come first, then the open doors; behind an open leaf nobody hides
		h = cover_room (all[i]);
		if (h == "leaf")
			continue;
		// he follows somebody who is out in the open: he does not stay behind in a house
		if (isdefined (self.fe_folout) && cover_roof (all[i]))
			continue;
		if (h == "win")
			d = d - 160;
		else if (h == "open")
			d = d - 60;
		if (k < 0.2)
			d = d + 120;
		if (k < 0 - 0.4)
			d = d + 240;
		// under fire a cover that is open to the enemy is no cover
		if (k < 0 && isdefined (self.fe_threat))
			d = d + 600;
		mark[list.size] = d;
		list[list.size] = all[i];
	}
	ai = getaiarray ("axis", "allies");
	second = undefined;
	seen = 0;
	for (t = 0; t < list.size && t < 24 && seen < 6; t++)
	{
		b = 0;
		for (i = 1; i < list.size; i++)
			if (mark[i] < mark[b])
				b = i;
		if (mark[b] > 90000)
			break;
		mark[b] = 100000;
		n = list[b];
		free = true;
		for (i = 0; i < bad.size && free; i++)
			if (bad[i] == n)
				free = false;
		for (i = 0; i < ai.size && free; i++)
			if (isalive (ai[i]) && ai[i] != self && (distance (ai[i].origin, n.origin) < 60 || isdefined (ai[i].fe_covmine) && distance (ai[i].fe_covmine.origin, n.origin) < 72 || isdefined (ai[i].fe_covnode) && distance (ai[i].fe_covnode.origin, n.origin) < 72 || isdefined (ai[i].fe_post) && distance (ai[i].fe_post.org, n.origin) < 60))
				free = false;
		if (!free)
			continue;
		// one on this side of the wall comes before one behind it
		seen++;
		c = bullettrace (mid + (0, 0, 60), n.origin + (0, 0, 60), false, undefined);
		if (c["fraction"] > 0.95)
			return n;
		// far off on the other side of a house he would be left behind
		if (!isdefined (second) && !(isdefined (self.fe_folout) && distance (mid, n.origin) > 360))
			second = n;
	}
	return second;
}

// something is over it, whatever kind of cover it is
cover_roof (n)
{
	if (!isdefined (level.fe_covroof))
		level.fe_covroof = [];
	key = n.origin[0] + "," + n.origin[1] + "," + n.origin[2];
	if (!isdefined (level.fe_covroof[key]))
		level.fe_covroof[key] = indoors (n.origin);
	return level.fe_covroof[key];
}

// the cover lies far from the player with a wall between them
cover_apart (n, p)
{
	if (distance (p, n.origin) <= 360)
		return false;
	c = bullettrace (p + (0, 0, 60), n.origin + (0, 0, 60), false, undefined);
	return c["fraction"] <= 0.95;
}

// goes with somebody else, or with the player on one side of him. When that one is gone he returns to his task
follow_ref (ref, how, dist, n)
{
	self endon ("death");
	self endon ("fe_newtask");
	side = 140 + (n % 5) * 55;
	if (how == "back")
		side = 180 + ((n + 1) % 3 - 1) * 28;
	else if (how == "front")
		side = ((n + 1) % 3 - 1) * 28;
	last = (0, 0, -9999);
	seen = 0;
	while (1)
	{
		list = self ents (ref);
		e = undefined;
		for (i = 0; i < list.size; i++)
			if (list[i] != self && (!issentient (list[i]) || isalive (list[i])))
			{
				e = list[i];
				break;
			}
		if (!isdefined (e))
		{
			if (seen)
				break;
		}
		else
		{
			if (!seen)
				println ("FE FOLLOW ", self.fe, " ", ref);
			seen = 1;
			// an enemy in sight comes first, as long as the other one is not far off
			foe = self foe_near (2500);
			if (isdefined (foe) && foe != e && self cansee (foe) && distance (self.origin, e.origin) < dist * 1.6 + 250)
			{
				if (!isdefined (quiet) || gettime() > quiet)
				{
					self.goalradius = 180;
					self setgoalpos (self.origin);
				}
				quiet = gettime() + 3500;
				last = (0, 0, -9999);
			}
			else if (isdefined (quiet) && gettime() < quiet && distance (self.origin, e.origin) < dist * 1.6 + 250)
				last = (0, 0, -9999);
			else if (distance (last, e.origin) > dist * 0.4)
			{
				last = e.origin;
				self.goalradius = dist * 0.3;
				if (self.goalradius < 48)
					self.goalradius = 48;
				self setgoalpos (beside (e, side, dist * 0.7 + (n / 3) * 40));
			}
		}
		wait (0.7 + randomfloat (0.5));
	}
	self thread task (self.fe_unit);
}

// a place on this side of somebody; walls and drops bring it nearer to him
beside (e, side, far)
{
	org = e.origin;
	f = anglestoforward ((0, e.angles[1] + side, 0));
	t = bullettrace (org + (0, 0, 40), org + (f[0] * far, f[1] * far, 40), false, e);
	k = far * t["fraction"];
	if (t["fraction"] < 1)
		k = k - 30;
	for (; k > 50; k = k * 0.6)
	{
		p = org + (f[0] * k, f[1] * k, 0);
		g = bullettrace (p + (0, 0, 60), p - (0, 0, 120), false, undefined);
		if (g["fraction"] < 1 && g["fraction"] > 0)
			return g["position"];
	}
	return org;
}

// the nearest living one of these
prey (ref)
{
	foe = undefined;
	list = self ents (ref);
	for (i = 0; i < list.size; i++)
	{
		if (issentient (list[i]) && !isalive (list[i]))
			continue;
		if (!isdefined (foe) || distance (self.origin, list[i].origin) < distance (self.origin, foe.origin))
			foe = list[i];
	}
	return foe;
}

// an attack that is led: from cover to cover, in steps, by halves, round the sides or straight on
assault (ref, how, close, there, n, team)
{
	self endon ("death");
	self endon ("fe_newtask");
	if (ref == "@player" && self.team != "axis")
		ref = "@axis";
	println ("FE ASSAULT ", self.fe, " ", how, " ", n);
	side = 1;
	if (n % 2)
		side = -1;
	if (how == "half" && n % 2)
	{
		// this half fires from where it is until the others are close
		self fight_cover (450);
		for (t = 0; t < 30 && !(team half_there()); t++)
			wait (1);
		println ("FE ASSAULT second half ", self.fe);
	}
	if (how == "flank")
		self flank_way (ref, close, side);
	old = self.origin;
	still = 0;
	while (1)
	{
		wait (0.05);
		foe = self prey (ref);
		if (isdefined (foe))
			to = foe.origin;
		else if (isdefined (level.fe_org[ref]))
			to = level.fe_org[ref];
		else
		{
			self eyes_open();
			self.fe_safe = undefined;
			wait (2);
			continue;
		}
		if (distance (self.origin, to) <= close + 40)
		{
			self eyes_open();
			self.fe_safe = undefined;
			if (isdefined (self.fe_suppwas))
				self.suppressionwait = self.fe_suppwas;
			if (!isdefined (self.fe_close))
				println ("FE ASSAULT close ", self.fe, " ", distance (self.origin, to));
			self.fe_close = 1;
			if (there == "on")
			{
				self.goalradius = 120;
				self setgoalpos (to);
				wait (2);
				continue;
			}
			if (there == "hold")
			{
				self.goalradius = 40;
				self setgoalpos (self.origin);
			}
			else
				self fight_cover (260);
			// he stays until that one is dead or has gone away
			while (1)
			{
				wait (1);
				if (isdefined (foe))
				{
					if (issentient (foe) && !isalive (foe) || distance (self.origin, foe.origin) > close * 1.4 + 300)
						break;
				}
				else if (isdefined (self prey (ref)))
					break;
			}
			continue;
		}
		if (how == "rush")
		{
			if (!isdefined (self.fe_suppwas))
				self.fe_suppwas = self.suppressionwait;
			self.suppressionwait = 0;
			self eyes_shut();
			self.goalradius = 48;
			self setgoalpos (to);
			wait (0.5);
			if (distance (old, self.origin) < 8)
				still++;
			else
				still = 0;
			old = self.origin;
			// something holds him: he looks around and fights for a moment
			if (still > 7)
			{
				self eyes_open();
				wait (3);
				still = 0;
			}
		}
		else if (how == "step")
		{
			self.goalradius = 48;
			self eyes_shut();
			self setgoalpos (to);
			wait (2.6 + randomfloat (1.2));
			self eyes_open();
			see = self foe_near (3000);
			self.goalradius = 40;
			self setgoalpos (self.origin);
			wait (0.4);
			if (isdefined (see) && self cansee (see))
				wait (1.2 + randomfloat (1.2));
		}
		else
			self safe_way (to, close, 1);
	}
}

// the first half has come close, or nobody of it is left
half_there()
{
	for (i = 0; i < self.men.size; i = i + 2)
		if (isdefined (self.men[i]) && isalive (self.men[i]) && !isdefined (self.men[i].fe_close))
			return 0;
	return 1;
}

// the nearest free cover within this reach; without one he stays where he is
fight_cover (r)
{
	z = spawnstruct();
	z.org = self.origin;
	z.c = 1;
	z.s = 0;
	z.w = r;
	z.l = r;
	z.h = 72;
	n = self cover_in (z);
	self.goalradius = 40;
	if (!isdefined (n))
	{
		self setgoalpos (self.origin);
		return;
	}
	self.fe_covmine = n;
	self.goalradius = 24;
	self setgoalnode (n);
	for (i = 0; i < 24 && distance (self.origin, n.origin) > 40; i++)
		wait (0.25);
	println ("FE ASSAULT cover ", self.fe, " ", distance (self.origin, n.origin));
}

// to a place at the side of the enemy, each half on its own side
flank_way (ref, close, side)
{
	foe = self prey (ref);
	if (isdefined (foe))
		to = foe.origin;
	else if (isdefined (level.fe_org[ref]))
		to = level.fe_org[ref];
	else
		return;
	a = vectortoangles (self.origin - to);
	far = close + 250;
	if (far < 600)
		far = 600;
	if (distance (self.origin, to) < far)
		return;
	f = anglestoforward ((0, a[1] + side * 75, 0));
	p = to + (f[0] * far, f[1] * far, 0);
	all = all_nodes();
	best = undefined;
	near = 420;
	for (i = 0; i < all.size; i++)
	{
		d = distance (all[i].origin, p);
		if (d < near)
		{
			near = d;
			best = all[i];
		}
	}
	if (!isdefined (best))
		return;
	println ("FE ASSAULT flank ", self.fe, " ", side, " ", best.origin);
	self.goalradius = 80;
	old = self.origin;
	still = 0;
	for (i = 0; i < 160 && still < 12 && distance (self.origin, best.origin) > 110; i++)
	{
		// he runs past the enemy and fights only when that one is near
		if (isdefined (self foe_near (420)))
			self eyes_open();
		else
			self eyes_shut();
		self setgoalpos (best.origin);
		wait (0.25);
		if (distance (self.origin, old) < 4)
			still++;
		else
			still = 0;
		old = self.origin;
	}
	self eyes_open();
	println ("FE ASSAULT side ", self.fe, " ", distance (self.origin, best.origin));
}

hunt (ref)
{
	self endon ("death");
	self endon ("fe_newtask");
	// a friend never hunts the player: "attack" means the enemy for him
	if (ref == "@player" && self.team != "axis")
		ref = "@axis";
	while (1)
	{
		// the nearest one who is alive. With nobody left he stays where he is
		foe = undefined;
		list = self ents (ref);
		for (i = 0; i < list.size; i++)
		{
			if (issentient (list[i]) && !isalive (list[i]))
				continue;
			if (!isdefined (foe) || distance (self.origin, list[i].origin) < distance (self.origin, foe.origin))
				foe = list[i];
		}
		self.goalradius = 420;
		if (isdefined (foe))
			self setgoalpos (foe.origin);
		else if (isdefined (level.fe_org[ref]))
			self setgoalpos (level.fe_org[ref]);
		wait (4 + randomfloat (3));
	}
}

next_way (w, who)
{
	if (!w.next.size)
		return undefined;
	if (w.next.size == 1)
		return w.next[0];
	if (w.pick == "order")
	{
		n = w.next[w.turn % w.next.size];
		w.turn++;
		return n;
	}
	if (w.pick == "weight")
	{
		sum = 0;
		for (i = 0; i < w.next.size; i++)
			sum += w.weight[i];
		if (sum > 0)
		{
			r = randomfloat (sum);
			for (i = 0; i < w.next.size; i++)
			{
				r -= w.weight[i];
				if (r <= 0)
					return w.next[i];
			}
		}
	}
	if (w.pick == "near" || w.pick == "empty")
	{
		best = 0;
		bestn = 999999;
		for (i = 0; i < w.next.size; i++)
		{
			o = level.fe_wp[w.next[i]].org;
			if (w.pick == "near")
				n = distance (who.origin, o);
			else
				n = crowd (w.next[i]);
			if (n < bestn)
			{
				bestn = n;
				best = i;
			}
		}
		return w.next[best];
	}
	return w.next[randomint (w.next.size)];
}

crowd (id)
{
	n = 0;
	ai = getaiarray ("axis", "allies");
	for (i = 0; i < ai.size; i++)
		if (isdefined (ai[i].fe_to) && ai[i].fe_to == id)
			n++;
	return n + randomfloat (0.5);
}

// every way of walking that the original missions use
gaits()
{
	level.fe_gait["w_bounce"] = %patrolwalk_bounce;
	level.fe_gait["w_tired"] = %patrolwalk_tired;
	level.fe_gait["w_swagger"] = %patrolwalk_swagger;
	level.fe_gait["w_combat"] = %stand_walk_combat_loop_01;
	level.fe_gait["w_leader"] = %leaderwalk_cocky_idle;
	level.fe_gait["w_stiff"] = %soldierwalk_stiff_idle;
	level.fe_gait["w_dazed"] = %soldierwalk_dazed_idle;
	level.fe_gait["w_cower"] = %soldierwalk_cower_idle;
	level.fe_gait["w_unarmed"] = %standunarmed_walk_plain;
	level.fe_gait["w_wounded"] = %wounded_walk_loop;
	level.fe_gait["sprint"] = %sprint1_loop;
	level.fe_gait["jog"] = %training_soldier_jogging_loop;
}

gait (p)
{
	if (!isdefined (level.fe_gait))
		gaits();
	// a goal nearer than this is walked to: the original missions use 16, more makes a runner stroll
	self.walkdist = 16;
	if (self fined ("walk"))
		self.walkdist = self.fe_fine["walk"];
	self.walk_noncombatanim = undefined;
	self.walk_noncombatanim2 = undefined;
	self.run_noncombatanim = undefined;
	if (isdefined (self.fe_keepwalk))
	{
		self.fe_keepwalk = undefined;
		self.walk_combatanim = undefined;
		self.walk_combatanim2 = undefined;
	}
	if (p == "walk")
	{
		if (!isdefined (self.fe_walk))
		{
			r = randomint (3);
			self.fe_walk = "w_swagger";
			if (r == 0)
				self.fe_walk = "w_bounce";
			else if (r == 1)
				self.fe_walk = "w_tired";
		}
		p = self.fe_walk;
	}
	if (p == "w_unarmed" && !isdefined (self.fe_nogun))
	{
		self.fe_nogun = 1;
		self.pacifist = true;
		self bare();
	}
	else if (p != "w_unarmed" && isdefined (self.fe_nogun))
	{
		self.fe_nogun = undefined;
		self rearm();
		if (isdefined (self.fe_unit))
			self.pacifist = self.fe_unit.calm;
	}
	if (!isdefined (level.fe_gait[p]))
		return;
	if (p == "sprint" || p == "jog")
	{
		self.run_noncombatanim = level.fe_gait[p];
		return;
	}
	self.walkdist = 9999;
	self.walk_noncombatanim = level.fe_gait[p];
	self.walk_noncombatanim2 = level.fe_gait[p];
	// the game drops the walk as soon as he knows of an enemy; a man who does not fight keeps it
	if (isdefined (self.fe_unit) && self.fe_unit.calm)
	{
		self.fe_keepwalk = 1;
		self.walk_combatanim = level.fe_gait[p];
		self.walk_combatanim2 = level.fe_gait[p];
	}
}

// place of a man in the formation of his group when it reaches a point
slot_at (w, from)
{
	u = self.fe_unit;
	k = self.fe_slot % u.formn;
	v = vectornormalize ((w.org[0] - from[0], w.org[1] - from[1], 0));
	back = 0;
	side = 0;
	if (u.form == "file")
		back = k * 64;
	else if (u.form == "column")
	{
		back = (int)(k / 2) * 72;
		side = 34 - (k % 2) * 68;
	}
	else if (u.form == "line")
		side = k * 60 - (u.formn - 1) * 30;
	else
	{
		back = (int)((k + 1) / 2) * 60;
		side = back;
		if (k % 2)
			side = 0 - back;
	}
	return ground_at ((w.org[0] - v[0] * back + v[1] * side, w.org[1] - v[1] * back - v[0] * side, w.org[2] + 30));
}

// a formation stays together: the first man decides the way for all
group_way (w)
{
	u = self.fe_unit;
	if (!isdefined (self.fe_pass))
		self.fe_pass = 0;
	self.fe_pass++;
	key = w.id + "_" + self.fe_pass;
	if (!isdefined (u.said[key]))
	{
		n = next_way (w, self);
		if (!isdefined (n))
			n = "";
		u.said[key] = n;
	}
	if (u.said[key] == "")
		return undefined;
	return u.said[key];
}

walk (id, pace, quiet, press)
{
	self newtask();
	self.fe_press = press;
	self endon ("death");
	self endon ("fe_newtask");
	old = self.goalradius;
	came = self.origin;
	while (isdefined (id) && isdefined (level.fe_wp[id]))
	{
		w = level.fe_wp[id];
		self.fe_to = id;
		p = pace;
		// "as he walks himself": his own way of walking comes before that of the point
		if (p == "" && isdefined (self.fe_unit.gait) && (self.fe_unit.task == "route" || self.fe_unit.task == "patrol"))
			p = self.fe_unit.gait;
		if (p == "")
			p = w.pace;
		self gait (p);
		if (p == "crouch")
			self allowedstances ("crouch");
		else if (p == "prone")
			self allowedstances ("prone");
		else
			self free_stance ();
		if (w.nofight || quiet)
			self.pacifist = true;
		self.goalradius = w.r;
		spot = undefined;
		if (isdefined (self.fe_unit.form) && isdefined (self.fe_slot))
		{
			self.goalradius = 32;
			spot = self slot_at (w, came);
			came = w.org;
		}
		self unlook ();
		self go_there (w, spot);
		if (isdefined (w.look) && distance (self.origin, w.org) < w.r + 160)
		{
			self thread look_way (w.look);
			// the way goes on: he is seen turning first
			if (w.next.size && !isdefined (w.acts))
				wait (0.8);
		}
		if (w.nofight || quiet)
			self.pacifist = self.fe_unit.calm;
		pulse ("at" + self.fe + ">" + id);
		pulse ("at>" + id);
		self came (id);
		println ("FE AT ", self.fe, " ", id);
		self.fe_in = id;
		if (isdefined (w.acts) && (!isdefined (w.only) || w.only == self.fe))
			self [[w.acts]]();
		if (isdefined (self.fe_unit.form) && isdefined (self.fe_slot))
			id = self group_way (w);
		else
			id = next_way (w, self);
	}
	self.fe_to = undefined;
	if (self.goalradius < 128)
		self.goalradius = old;
	self free_stance ();
}

// he looks where the arrow of the point shows, until he goes on, gets another order or sees an enemy
look_way (yaw)
{
	self notify ("fe_unlook");
	self endon ("fe_unlook");
	self endon ("death");
	self.fe_look = yaw;
	println ("FE LOOK ", self.fe, " ", yaw);
	was = 0;
	while (1)
	{
		foe = 0;
		if (isdefined (self.enemy) && !self.pacifist && self cansee (self.enemy))
			foe = 1;
		if (!foe)
			self orientmode ("face angle", yaw);
		else if (!was)
			self orientmode ("face default");
		was = foe;
		wait (0.25);
	}
}

unlook ()
{
	if (!isdefined (self.fe_look))
		return;
	self notify ("fe_unlook");
	self.fe_look = undefined;
	self orientmode ("face default");
}

go_there (w, spot)
{
	n = getnode ("fe_" + w.id, "targetname");
	org = w.org;
	if (isdefined (spot))
		org = spot;
	if (self is_safe())
	{
		r = self.goalradius;
		self safe_way (org, w.r + 160);
		self.goalradius = r;
	}
	if (isdefined (n) && !isdefined (spot))
		self setgoalnode (n);
	else
		self setgoalpos (org);
	still = 0;
	last = self.origin;
	while (distance (self.origin, org) > w.r + 40)
	{
		wait (0.25);
		if (distance (last, self.origin) < 6)
			still++;
		else
			still = 0;
		last = self.origin;
		// no way there: shut doors may be in between. He opens those that open by hand
		if (still == 6 || still == 48)
		{
			println ("FE GO doors ", self.fe);
			self thread doors_for (org, 1100);
			wait (0.1);
			self setgoalpos (org);
		}
		if (still == 24 || still == 60)
			self setgoalpos (org);
		// still no way and nobody to fight: as long as nobody looks he goes on from a place near the point
		if (still > 60 && still % 8 == 0 && !(isdefined (self.enemy) && isalive (self.enemy) && self cansee (self.enemy)) && self go_past (org))
		{
			still = 0;
			last = self.origin;
			self setgoalpos (org);
		}
		if (still > 120)
		{
			println ("FE WARN stuck ", self.fe, " ", w.id, " ", distance (self.origin, org));
			break;
		}
	}
}

a_spawn (u) { self thread bring (u); }

// the round of a loop: everybody of a reference comes, also those who came before
a_spawnagain (u)
{
	m = self me();
	if (u == "@self" && isdefined (m) && isdefined (m.fe))
		u = m.fe;
	if (isdefined (level.fe_v[u]))
	{
		level thread again_veh (u);
		return;
	}
	list = [];
	if (isdefined (level.fe_u[u]))
		list[0] = u;
	else
	{
		level notify ("fe_fig" + u);
		for (i = 0; i < level.fe_unitids.size; i++)
		{
			q = level.fe_u[level.fe_unitids[i]];
			if (isdefined (q.tags[u]) && !isdefined (q.crew))
				list[list.size] = level.fe_unitids[i];
		}
		for (i = 0; i < level.fe_vehids.size; i++)
			if (isdefined (level.fe_v[level.fe_vehids[i]].tags[u]))
				level thread again_veh (level.fe_vehids[i]);
	}
	for (i = 0; i < list.size; i++)
		again_unit (level.fe_u[list[i]]);
}

again_unit (u)
{
	if (isdefined (u.nest))
	{
		u.nestgo = 1;
		if (isdefined (u.nestend))
			level thread mg_nest (u.id);
		return;
	}
	// those of the last round are still on their way
	while (isdefined (u.coming) && u.coming > 0)
		wait (0.1);
	if (isdefined (u.came))
	{
		// the game holds only so many men: the round waits until there is room
		need = u.sp.size;
		if (need > level.fe_cap)
			need = level.fe_cap;
		while (getaiarray ("axis", "allies").size + level.fe_births + need > level.fe_cap)
			wait (0.25);
		// the dead of earlier rounds are forgotten
		if (u.guys.size > 40 && (!isdefined (level.fe_siege) || !isdefined (level.fe_siege[u.id])))
			u.guys = living (u, []);
		u.came = undefined;
	}
	println ("FE AGAIN ", u.id, " ", gettime());
	level thread unit_spawn (u);
}

again_veh (id)
{
	if (!isdefined (level.fe_again))
		level.fe_again = [];
	if (!isdefined (level.fe_again[id]))
	{
		w = spawnstruct();
		w.list = [];
		level.fe_again[id] = w;
	}
	w = level.fe_again[id];
	while (isdefined (w.busy))
		wait (0.25);
	w.busy = 1;
	println ("FE AGAIN ", id, " ", gettime());
	w.list[w.list.size] = wave_bring (id, w);
	w.busy = undefined;
}

// how often a signal has been sent
sig_n (name)
{
	if (!isdefined (level.fe_pulse["sig" + name]))
		return 0;
	return level.fe_pulse["sig" + name];
}

// the pause of a loop counts from the start of the round; the signal that ends the loop ends it too
loop_rest (from, gap, rnd, sig, n)
{
	end = from + gap * 1000;
	if (rnd > 0)
		end += randomfloat (rnd) * 1000;
	wait (0.05);
	while (gettime() < end)
	{
		if (sig != "" && sig_n (sig) > n)
			return;
		wait (0.05);
	}
}

a_go (u, w, pace, press)
{
	self till_born (u);
	list = self movers (u);
	for (i = 0; i < list.size; i++)
	{
		list[i] thread walk (w, pace, 0, press);
		if (isdefined (list[i]) && isalive (list[i]))
		{
			list[i] did ("go", w, pace);
			list[i].fe_did.press = press;
		}
	}
}

a_attack (u, t, how, close, there)
{
	if (!isdefined (how))
		how = "";
	team = spawnstruct();
	team.men = [];
	self till_born (u);
	cars = self ents (u);
	for (i = 0; i < cars.size; i++)
		if (isdefined (cars[i].fe_crew))
			cars[i].fe_crewjob = t;
	list = self order_men (u);
	for (i = 0; i < list.size; i++)
	{
		list[i] newtask();
		if (t != "@self")
			list[i] did ("attack", t, how, close, there);
		if (how == "")
			list[i] thread hunt (t);
		else
		{
			team.men[i] = list[i];
			list[i] thread assault (t, how, close, there, i, team);
		}
		foe = list[i] ents (t);
		if (foe.size == 1 && foe[0] != level.player)
			list[i].favoriteenemy = foe[0];
	}
}

// ---- a place is taken: from cover to cover up to it, in, and nobody of the enemy is left there
area (id, org, c, s, w, l, h)
{
	z = spawnstruct();
	z.org = org;
	z.c = c;
	z.s = s;
	z.w = w;
	z.l = l;
	z.h = h;
	level.fe_area[id] = z;
}

area_of (o)
{
	if (isdefined (level.fe_area[o]))
		return level.fe_area[o];
	if (isdefined (level.fe_zone[o]))
		return level.fe_zone[o];
	if (!isdefined (level.fe_org[o]))
		return undefined;
	area (o, level.fe_org[o], 1, 0, 350, 350, 200);
	return level.fe_area[o];
}

// the enemies who hold the place
cap_foes (z, team)
{
	list = [];
	if (team == "allies")
		all = getaiarray ("axis");
	else
	{
		all = getaiarray ("allies");
		all[all.size] = level.player;
	}
	for (i = 0; i < all.size; i++)
		if (isalive (all[i]) && !isdefined (all[i].fe_captive) && inside (all[i].origin, z))
			list[list.size] = all[i];
	return list;
}

// all doors that stand in the place and nobody has to break in
cap_doors (z)
{
	all = getentarray ("script_brushmodel", "classname");
	list = [];
	for (i = 0; i < all.size; i++)
		if (isdefined (all[i].target) && isdefined (level.fe_door[all[i].target]) && isdefined (level.fe_door[all[i].target].org) && inside (level.fe_door[all[i].target].org, z))
			list[list.size] = all[i];
	return list;
}

cap_open (z, o, men, more)
{
	z.fe_doors = 1;
	post_doors (o, men, undefined, more);
	z.fe_doors = undefined;
}

a_capture (u, id, o, then, call, sec, press)
{
	z = area_of (o);
	if (!isdefined (z))
	{
		println ("FE CAPTURE no place ", o);
		return;
	}
	if (call)
		self bring_men (u);
	self till_born (u);
	if (!isdefined (level.fe_caps))
		level.fe_caps = 0;
	level.fe_caps++;
	mark = level.fe_caps;
	reach = z.w;
	if (z.l > reach)
		reach = z.l;
	spots = [];
	if (isdefined (level.fe_posts) && isdefined (level.fe_posts[id]))
		spots = level.fe_posts[id].list;
	more = undefined;
	if (!door_list (o).size)
		more = cap_doors (z);
	begin = gettime();
	quiet = begin;
	free = 0;
	was = 0 - 1;
	best = 999999;
	broke = 0;
	moved = begin;
	tried = [];
	z.fe_house = o;
	// they were sent into it before and nobody is left in there: who has another order by now is not called back
	if (!isdefined (level.fe_capof))
		level.fe_capof = [];
	clean = isdefined (level.fe_capof[o + "/" + u]) && !cap_foes (z, "allies").size;
	level.fe_capof[o + "/" + u] = 1;
	println ("FE CAPTURE ", o, " by ", u, " foes ", cap_foes (z, "allies").size);
	while (1)
	{
		men = self free_men (u);
		mine = [];
		inn = 0;
		near = 0;
		for (i = 0; i < men.size; i++)
		{
			if (isdefined (men[i].fe_lame))
				continue;
			if (clean && isdefined (men[i].fe_did) && men[i].fe_did.kind != "capture" && men[i].team == "allies")
				continue;
			// he was busy at a door when this began and has been told something else since
			if (isdefined (men[i].fe_did) && men[i].fe_did.kind != "capture" && isdefined (men[i].fe_did.since) && men[i].fe_did.since > begin)
				continue;
			// also those who come later; who got another order in the meantime keeps that one, and of two such orders the newer one has him
			if (!isdefined (men[i].fe_captop) || men[i].fe_captop < mark || men[i].fe_captop == mark && isdefined (men[i].fe_capre))
			{
				men[i].fe_captop = mark;
				men[i].fe_capre = undefined;
				men[i] newtask();
				men[i].fe_press = press;
				men[i] did ("capture", o);
				men[i].fe_cap = mark;
				men[i] thread cap_man (z, spots, mark, mine.size);
			}
			if (!isdefined (men[i].fe_did) || men[i].fe_did.kind != "capture")
				continue;
			mine[mine.size] = men[i];
			if (!isdefined (men[i].fe_capat) || distance (men[i].origin, men[i].fe_capat) > 40 || isdefined (men[i].enemy) && men[i] cansee (men[i].enemy))
			{
				men[i].fe_capat = men[i].origin;
				moved = gettime();
			}
			if (inside (men[i].origin, z))
				inn++;
			d = distance (men[i].origin, z.org);
			if (d < reach + 500)
				near++;
			if (d < best - 40)
			{
				best = d;
				quiet = gettime();
			}
		}
		team = "allies";
		if (mine.size)
			team = mine[0].team;
		foes = cap_foes (z, team);
		if (foes.size != was)
		{
			println ("FE CAPTURE ", o, " foes ", foes.size, " men ", mine.size, " in ", inn);
			was = foes.size;
			quiet = gettime();
		}
		// every door is locked: one of them breaks it in
		if (near && !broke && !isdefined (more))
		{
			q = shut_in (o, mine);
			broke = 1;
			if (isdefined (q))
			{
				println ("FE CAPTURE breaks ", q);
				self a_kick (u, q, "near", "kick", u, 3, "auto", "", 0, 0);
				cap_again (mine);
				continue;
			}
		}
		// they stand still and nobody is in sight: a locked door inside is between them and the last ones. They break that in too
		if (near && foes.size && mine.size && !isdefined (more) && gettime() - moved > 7000)
		{
			moved = gettime();
			q = undefined;
			if (!inn)
			{
				d = cap_gate (o, mine[0]);
				if (isdefined (d))
					q = d.ref;
			}
			if (!isdefined (q))
				q = cap_inner (o, mine[0], tried);
			if (isdefined (q))
			{
				tried[tried.size] = q;
				println ("FE CAPTURE breaks inside ", q);
				self a_kick (u, q, "near", "kick", u, 3, "auto", "", 0, 0);
				cap_again (mine);
				continue;
			}
		}
		if (near && !isdefined (z.fe_doors))
		{
			for (i = 0; i < mine.size; i++)
				mine[i].fe_way = 1;
			level thread cap_open (z, o, mine, more);
		}
		if (!foes.size && (inn || !mine.size || inside (level.player.origin, z) && team == "allies"))
		{
			free++;
			if (free > 3 && (mine.size || !to_come (u)))
				break;
		}
		else
			free = 0;
		// the last ones sit where nobody gets at them: they come out and fight
		if (foes.size && inn && gettime() - quiet > 60000)
			for (i = 0; i < foes.size; i++)
				if (foes[i] != level.player && !isdefined (foes[i].fe_rout))
				{
					println ("FE CAPTURE comes out ", foes[i].fe);
					foes[i] newtask();
					foes[i].fe_rout = 1;
					if (foes[i].health > 40)
						foes[i].health = 40;
					foes[i].goalradius = 64;
					foes[i] setgoalpos (mine[0].origin);
				}
		if (gettime() - quiet > 150000 || sec > 0 && gettime() - begin > sec * 1000)
		{
			println ("FE CAPTURE late ", o);
			break;
		}
		wait (0.4);
	}
	println ("FE CAPTURED ", o, " after ", (gettime() - begin) / 1000);
	list = [];
	men = self free_men (u);
	for (i = 0; i < men.size; i++)
		if (isdefined (men[i].fe_did) && men[i].fe_did.kind == "capture")
		{
			men[i] newtask();
			men[i].goalradius = 200;
			men[i] setgoalpos (men[i].origin);
			list[list.size] = men[i];
		}
	if (!list.size)
		return;
	if (then == "follow")
		self a_follow (u, "@player", "", 280, 1);
	else if (then == "hold" && spots.size)
		self a_garrison (u, id, o, "", 1, 0, 0, "", "kick", "", 0, undefined, list);
	else if (then == "hold")
		self a_defend (u, o, 300);
}

// the door is broken in: they go on, but not those who were called away meanwhile
cap_again (men)
{
	for (i = 0; i < men.size; i++)
		if (isalive (men[i]) && (!isdefined (men[i].fe_did) || men[i].fe_did.kind == "capture"))
			men[i].fe_capre = 1;
}

// the door from outside that is nearest to him, as long as every one of them is shut for good; also one that somebody else was to break in, he may be dead
cap_gate (o, man)
{
	if (isdefined (level.fe_walk[o]) || isdefined (level.fe_zone[o]))
		return undefined;
	list = door_list (o);
	best = undefined;
	far = 1000000;
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i].target) || !isdefined (level.fe_door[list[i].target]))
			continue;
		d = level.fe_door[list[i].target];
		if (!isdefined (d.inn))
			continue;
		if (isdefined (list[i].fe_gone) || isdefined (list[i].fe_open) && list[i].fe_open)
			return undefined;
		k = list[i] door_kind();
		if (k == "bomb")
			continue;
		if (k != "locked")
			return undefined;
		k = distance (d.org, man.origin);
		if (k < far && !isdefined (d.keepshut))
		{
			far = k;
			best = d;
		}
	}
	return best;
}

// the locked door inside of the house that is nearest to him, on his own floor
cap_inner (o, man, tried)
{
	list = door_list (o);
	best = undefined;
	far = 1000000;
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i].target) || !isdefined (level.fe_door[list[i].target]) || isdefined (list[i].fe_gone) || isdefined (list[i].fe_open) && list[i].fe_open)
			continue;
		d = level.fe_door[list[i].target];
		if (isdefined (d.inn) || isdefined (d.keepshut) || list[i] door_kind() != "locked")
			continue;
		was = false;
		for (k = 0; k < tried.size; k++)
			if (tried[k] == d.ref)
				was = true;
		if (was)
			continue;
		h = d.org[2] - man.origin[2];
		if (h < 0)
			h = 0 - h;
		// one on another floor waits until he is up there
		if (h > 80)
			continue;
		k = distance (d.org, man.origin);
		if (k < far)
		{
			far = k;
			best = d.ref;
		}
	}
	return best;
}

// one man on his way: a short run into the next cover, some shots from there, the next run; the last bit straight at the enemy
cap_man (z, spots, mark, turn)
{
	self endon ("death");
	self endon ("fe_newtask");
	bad = [];
	n = undefined;
	stuck = 0;
	stood = undefined;
	since = gettime();
	wait (0.05 + (turn % 4) * 0.4);
	while (1)
	{
		foes = cap_foes (z, self.team);
		foe = undefined;
		least = 0;
		for (i = 0; i < foes.size; i++)
		{
			k = distance (foes[i].origin, self.origin);
			// behind a locked door: the others first
			if (isdefined (foes[i].fe_capno) && isdefined (foes[i].fe_capno[self getentitynumber()]) && gettime() < foes[i].fe_capno[self getentitynumber()])
				k = k + 20000;
			if (!isdefined (foe) || k < least)
			{
				foe = foes[i];
				least = k;
			}
		}
		if (!isdefined (stood) || distance (stood, self.origin) > 24 || !isdefined (foe) || self cansee (foe))
		{
			stood = self.origin;
			since = gettime();
		}
		else if (gettime() - since > 2500)
		{
			if (!isdefined (foe.fe_capno))
				foe.fe_capno = [];
			foe.fe_capno[self getentitynumber()] = gettime() + 15000;
			since = gettime();
			if (foes.size > 1)
				continue;
		}
		to = z.org;
		if (isdefined (foe))
			to = foe.origin;
		else if (spots.size)
			to = spots[(turn * 3) % spots.size].org;
		// every door is locked: no way leads in, so he goes up to the door first
		if (isdefined (z.fe_house) && !inside (self.origin, z))
		{
			gate = cap_gate (z.fe_house, self);
			if (isdefined (gate))
			{
				to = gate.org - (gate.inn[0] * 60, gate.inn[1] * 60, 0);
				foe = undefined;
			}
		}
		d = distance (self.origin, to);
		if (d < 420 || inside (self.origin, z) && !isdefined (foe))
		{
			self.fe_covmine = undefined;
			self.fe_covrun = undefined;
			self.goalradius = 100;
			if (isdefined (foe) && foe != level.player)
			{
				self.favoriteenemy = foe;
				if (self cansee (foe))
					self.goalradius = 240;
			}
			self setgoalpos (to);
			wait (0.8 + randomfloat (0.6));
			continue;
		}
		// carefully: no step before it is quiet at the last cover
		if (self is_safe())
		{
			self safe_way (to, 420, 1);
			continue;
		}
		// half of them run while the others shoot
		if (isdefined (self.enemy) && self cansee (self.enemy) && cap_running (mark, self) > cap_count (mark) / 2)
		{
			wait (0.4 + randomfloat (0.4));
			continue;
		}
		a = vectortoangles (to - self.origin);
		k = 400;
		if (k > d - 250)
			k = d - 250;
		if (k < 150)
			k = 150;
		mid = self.origin + maps\_utility::vectormultiply (vectornormalize (to - self.origin), k);
		q = self cover_pick (mid, a[1], mid, 340, n, bad);
		if (isdefined (q) && distance (q.origin, to) < d - 90)
		{
			n = q;
			self cover_take (n);
			println ("FE CAPTURE cover ", self.fe, " ", n.origin, " left ", d);
			// he runs with his head down, and shoots when he is there
			near = self foe_near (450);
			if (!isdefined (near))
				self eyes_shut();
			still = 0;
			for (t = 0; t < 60 && still < 9 && distance (self.origin, n.origin) > 48; t++)
			{
				was = self.origin;
				wait (0.25);
				if (distance (was, self.origin) < 5)
					still++;
				else
					still = 0;
			}
			self eyes_open();
			self.fe_covrun = undefined;
			if (distance (self.origin, n.origin) > 48)
			{
				bad[bad.size % 8] = n;
				continue;
			}
			if (isdefined (self.enemy) && self cansee (self.enemy))
				wait (1.5 + randomfloat (2.5));
			else
				wait (0.2 + randomfloat (0.8));
			continue;
		}
		// open ground: a run straight on
		self.fe_covmine = undefined;
		self.fe_covrun = 1;
		self.goalradius = 80;
		self setgoalpos (to);
		wait (1.6 + randomfloat (0.6));
		self.fe_covrun = undefined;
	}
}

cap_count (mark)
{
	n = 0;
	all = getaiarray ("axis", "allies");
	for (i = 0; i < all.size; i++)
		if (isdefined (all[i].fe_cap) && all[i].fe_cap == mark)
			n++;
	return n;
}

cap_running (mark, but)
{
	n = 0;
	all = getaiarray ("axis", "allies");
	for (i = 0; i < all.size; i++)
		if (all[i] != but && isdefined (all[i].fe_cap) && all[i].fe_cap == mark && isdefined (all[i].fe_covrun))
			n++;
	return n;
}

// ---- free men: they decide for themselves. Nobody near: they wander, wait in cover or stand; an enemy: what was chosen for that;
// and when he is lost for a while they go back to what they did before
a_roam (u, z, idle, see, out, look, lost, pace)
{
	self till_born (u);
	q = roam_set (z, idle, see, out, look, lost, pace);
	list = self order_men (u);
	println ("FE ROAM ", u, " men ", list.size, " ", z, " ", idle, " ", see);
	for (i = 0; i < list.size; i++)
	{
		list[i] newtask();
		list[i] did ("roam", q);
		list[i] thread roam_life (q);
	}
}

roam_set (z, idle, see, out, look, lost, pace)
{
	q = spawnstruct();
	q.z = z;
	q.idle = idle;
	q.see = see;
	q.out = out;
	q.look = look;
	q.lost = lost;
	q.pace = pace;
	return q;
}

roam_life (q)
{
	self endon ("death");
	self endon ("fe_newtask");
	zone = undefined;
	home = self.origin;
	if (q.z != "" && isdefined (level.fe_zone[q.z]))
	{
		zone = level.fe_zone[q.z];
		home = level.fe_org[q.z];
	}
	self.fe_roaming = 1;
	self thread roam_over();
	start = self.origin;
	mode = "";
	seen = 0 - 1000000;
	last = undefined;
	hp = self.health;
	wait (randomfloat (0.4));
	while (1)
	{
		foe = undefined;
		if (isdefined (self.enemy) && isalive (self.enemy) && self cansee (self.enemy))
			foe = self.enemy;
		else
		{
			foe = self foe_near (3500);
			if (isdefined (foe) && !(self cansee (foe)))
			{
				// he does not see him, but he feels him
				if (self.health < hp)
				{
					seen = gettime();
					last = foe.origin;
				}
				foe = undefined;
			}
		}
		hp = self.health;
		self.fe_sees = undefined;
		if (isdefined (foe) && !self.pacifist)
		{
			self.fe_sees = foe.origin;
			seen = gettime();
			last = foe.origin;
		}
		else if (gettime() - seen > 2000)
		{
			// somebody of his own beside him sees one
			all = getaiarray (self.team);
			for (i = 0; i < all.size; i++)
				if (all[i] != self && isdefined (all[i].fe_sees) && distance (all[i].origin, self.origin) < 700)
				{
					seen = gettime();
					last = all[i].fe_sees;
				}
		}
		want = "calm";
		if (gettime() - seen < q.lost * 1000)
			want = "fight";
		else if (mode == "fight" && q.look == "look" && isdefined (last))
			want = "look";
		else if (mode == "look" && isdefined (self.fe_looks))
			want = "look";
		if (want != mode)
		{
			mode = want;
			self notify ("fe_act");
			self notify ("fe_push");
			self fled();
			self.fe_covmine = undefined;
			self.fe_covrun = undefined;
			self.fe_looks = undefined;
			self.pacifist = self.fe_unit.calm;
			self gait ("run");
			println ("FE ROAM ", self.fe, " ", mode, " ", self.origin);
			self.fe_threat = undefined;
			if (mode == "fight")
				self.fe_threat = last;
			if (mode == "fight")
				self thread roam_fight (q, zone, home, last);
			else if (mode == "look")
			{
				self.fe_looks = 1;
				self thread roam_look (q, zone, last);
			}
			else
				self thread roam_calm (q, zone, home, start);
		}
		wait (0.35);
	}
}

roam_over()
{
	self endon ("death");
	self waittill ("fe_newtask");
	self.fe_roaming = undefined;
	self.fe_threat = undefined;
	self.fe_sees = undefined;
	self.fe_looks = undefined;
}

roam_fight (q, zone, home, last)
{
	self endon ("death");
	self endon ("fe_newtask");
	self endon ("fe_act");
	z = undefined;
	if (isdefined (zone))
		z = q.z;
	free = !isdefined (zone) || q.out == "free";
	if (q.see == "hold")
	{
		self.goalradius = 40;
		self setgoalpos (self.origin);
		return;
	}
	if (q.see == "charge")
	{
		while (1)
		{
			foe = self foe_near (6000);
			self.goalradius = 260;
			if (isdefined (foe) && (free || inside (foe.origin, zone)))
				self setgoalpos (foe.origin);
			else if (isdefined (foe))
			{
				// as far as the edge of his zone
				p = self roam_spot (q, zone, foe.origin);
				if (isdefined (p))
					self setgoalpos (p);
			}
			wait (3 + randomfloat (2));
		}
	}
	if (q.see == "back")
	{
		v = vectornormalize ((self.origin[0] - last[0], self.origin[1] - last[1], 0));
		a = vectortoangles (last - self.origin);
		reach = 1500;
		mid = self.origin;
		if (!free)
		{
			mid = home;
			reach = roam_reach (zone);
		}
		none = [];
		n = cover_pick (self.origin + (v[0] * 700, v[1] * 700, 0), a[1], mid, reach, undefined, none);
		if (isdefined (n))
		{
			println ("FE ROAM back ", self.fe, " ", n.origin);
			self cover_take (n);
			for (i = 0; i < 40 && distance (self.origin, n.origin) > 60; i++)
				wait (0.4);
		}
	}
	if (free)
	{
		if (q.see == "advance")
			self near_cover (undefined, 3500, 5000);
		else
			self near_cover();
	}
	else if (q.see == "advance")
		self near_cover (z, 3500);
	else
		self near_cover (z);
}

roam_reach (zone)
{
	if (zone.l > zone.w)
		return zone.l + 90;
	return zone.w + 90;
}

// to the place where he saw the enemy last, weapon ready
roam_look (q, zone, last)
{
	self endon ("death");
	self endon ("fe_newtask");
	self endon ("fe_act");
	to = last;
	if (isdefined (zone) && q.out != "free" && !inside (last, zone))
		to = self roam_spot (q, zone, last);
	if (isdefined (to))
	{
		self.goalradius = 90;
		self setgoalpos (to);
		for (i = 0; i < 40 && distance (self.origin, to) > 130; i++)
			wait (0.5);
		wait (2 + randomfloat (2));
	}
	self.fe_looks = undefined;
}

roam_calm (q, zone, home, start)
{
	self endon ("death");
	self endon ("fe_newtask");
	self endon ("fe_act");
	if (q.idle == "hop")
	{
		self roam_hop (q, zone, home);
		return;
	}
	if (q.idle == "cover")
	{
		if (isdefined (zone))
			self near_cover (q.z);
		else
			self near_cover();
		return;
	}
	if (q.idle == "hold")
	{
		self.goalradius = 40;
		self setgoalpos (self.origin);
		return;
	}
	if (q.idle == "home")
	{
		self gait (q.pace);
		self.goalradius = 40;
		self setgoalpos (start);
		return;
	}
	while (1)
	{
		p = self roam_spot (q, zone, undefined);
		if (isdefined (p))
		{
			self gait (q.pace);
			self.goalradius = 48;
			self setgoalpos (p);
			self arrive (p);
			println ("FE ROAM at ", self.fe, " ", distance (self.origin, p));
		}
		wait (2 + randomfloat (6));
	}
}

// a point somebody can walk to: anywhere in his zone, or around him; `near`: the one of the zone nearest to that place
// the shut doors around the cover he goes to and around himself: he opens them on his way, as the men who take position do
roam_way (n) { self doors_for (n.origin, 420); }

// shut doors within `reach` of him or of the place he goes to
doors_for (org, reach)
{
	self notify ("fe_roamway");
	self endon ("fe_roamway");
	self endon ("death");
	self endon ("fe_newtask");
	near = [];
	list = getentarray ("fe_door", "script_noteworthy");
	for (i = 0; i < list.size; i++)
	{
		e = list[i];
		if (isdefined (e.fe_gone) || isdefined (e.fe_open) && e.fe_open || !isdefined (e.target) || !isdefined (level.fe_door[e.target]))
			continue;
		d = level.fe_door[e.target];
		if (isdefined (d.lid) || distance (d.org, org) > reach && distance (d.org, self.origin) > reach)
			continue;
		near[near.size] = e;
	}
	if (!near.size)
		return;
	one = [];
	one[0] = self;
	self.fe_way = 1;
	level thread post_doors ("", one, undefined, near);
	for (i = 0; i < 100 && distance (self.origin, org) > 60; i++)
		wait (0.3);
	self.fe_way = undefined;
}

// from cover to cover through his area, a while behind each
roam_hop (q, zone, home)
{
	self endon ("death");
	self endon ("fe_newtask");
	self endon ("fe_act");
	n = undefined;
	goal = undefined;
	hops = 0;
	bad = [];
	b = 0;
	while (1)
	{
		if (!isdefined (goal) || hops > 5 || distance (self.origin, goal) < 350)
		{
			goal = self roam_spot (q, zone, undefined);
			hops = 0;
		}
		hops++;
		if (!isdefined (goal))
		{
			wait (3);
			continue;
		}
		// far places are reached over the covers on the way
		to = goal;
		if (distance (self.origin, goal) > 500)
		{
			v = vectornormalize (goal - self.origin);
			to = self.origin + (v[0] * 450, v[1] * 450, v[2] * 450);
		}
		a = vectortoangles (to - self.origin);
		mid = self.origin;
		reach = 1100;
		if (isdefined (zone))
		{
			mid = home;
			reach = roam_reach (zone);
		}
		c = undefined;
		for (t = 0; t < 4 && !isdefined (c); t++)
		{
			c = cover_pick (to, a[1], mid, reach, n, bad);
			if (isdefined (c) && isdefined (zone) && !inside (c.origin, zone))
			{
				bad[b % 12] = c;
				b++;
				c = undefined;
				wait (0.05);
			}
		}
		self gait (q.pace);
		if (!isdefined (c))
		{
			// no free cover: a walk to the place itself
			self.fe_covmine = undefined;
			self.goalradius = 48;
			self setgoalpos (goal);
			self arrive (goal);
			wait (2 + randomfloat (4));
			continue;
		}
		n = c;
		self.fe_covmine = n;
		self.fe_covrun = 1;
		self.goalradius = 24;
		self setgoalnode (n);
		self thread roam_way (n);
		self arrive (n.origin);
		self.fe_covrun = undefined;
		println ("FE ROAM hop ", self.fe, " ", n.type, " ", n.origin, " ", distance (self.origin, n.origin));
		if (distance (self.origin, n.origin) > 70)
		{
			bad[b % 12] = n;
			b++;
			wait (0.5);
			continue;
		}
		wait (4 + randomfloat (7));
	}
}

roam_spot (q, zone, near)
{
	if (!isdefined (level.fe_roam))
		level.fe_roam = [];
	if (!isdefined (level.fe_roam[q.z]))
	{
		g = spawnstruct();
		g.list = [];
		level.fe_roam[q.z] = g;
		all = all_nodes();
		for (i = 0; i < all.size; i++)
		{
			if (i % 250 == 249)
				wait (0.05);
			if (isdefined (all[i].type) && all[i].type != "Path" && !isdefined (cover_type (all[i])))
				continue;
			if (!isdefined (zone) || inside (all[i].origin, zone))
				g.list[g.list.size] = all[i].origin;
		}
		g.done = 1;
		println ("FE ROAM places ", q.z, " ", g.list.size);
	}
	g = level.fe_roam[q.z];
	while (!isdefined (g.done))
		wait (0.05);
	if (!g.list.size)
		return undefined;
	if (isdefined (near))
	{
		best = g.list[0];
		for (i = 1; i < g.list.size; i++)
			if (distance (g.list[i], near) < distance (best, near))
				best = g.list[i];
		return best;
	}
	for (t = 0; t < 80; t++)
	{
		p = g.list[randomint (g.list.size)];
		d = distance (p, self.origin);
		if (d < 160 || !isdefined (zone) && d > 1500 || positive (p[2] - self.origin[2]) > 200)
			continue;
		return p;
	}
	return undefined;
}

cover_type (n)
{
	if (n.type == "Cover Left" || n.type == "Cover Right" || n.type == "Cover Stand" || n.type == "Cover Crouch" || n.type == "Cover Crouch Window")
		return true;
	return undefined;
}

// go: how they get there; how: what they do there; near: what follows when the enemy is closer than this. Without these: as always
a_defend (u, p, r, go, how, near, close, slot, many)
{
	self till_born (u);
	org = self place (p);
	list = self order_men (u);
	team = spawnstruct();
	team.men = [];
	if (!isdefined (go))
		go = "";
	if (!isdefined (how))
		how = "";
	if (!isdefined (near))
		near = "";
	if (!isdefined (close))
		close = 350;
	if (!isdefined (many))
		many = list.size;
	for (i = 0; i < list.size; i++)
	{
		list[i] newtask();
		list[i] did ("defend", p, r);
		if (go == "" && how == "")
		{
			list[i].goalradius = r;
			list[i] setgoalpos (org);
			continue;
		}
		n = i;
		if (isdefined (slot))
			n = slot;
		q = list[i].fe_did;
		q.go = go;
		q.how = how;
		q.near = near;
		q.close = close;
		q.slot = n;
		q.many = many;
		team.men[i] = list[i];
		list[i] thread defend_man (org, r, go, how, near, close, n, many, team);
	}
}

// a defence that is led: the way there, then a place of his own that he holds, changes or leaves for a moment
defend_man (org, r, go, how, near, close, n, many, team)
{
	self endon ("death");
	self endon ("fe_newtask");
	println ("FE DEFEND ", self.fe, " ", n, " go ", go, " how ", how, " near ", near);
	self defend_way (org, r, go);
	if (how == "")
	{
		self.goalradius = r;
		self setgoalpos (org);
		return;
	}
	hops = how == "hop" || how == "half" && n % 2;
	a = vectortoangles (self.origin - org);
	yaw = a[1];
	if (how == "round")
		yaw = 360 * n / many;
	bad = [];
	c = undefined;
	why = "first";
	behind = 0;
	turned = 0;
	deep = 0;
	rest = 0;
	next = 0;
	calm = gettime();
	was = yaw;
	while (1)
	{
		foe = self foe_near (6000);
		sees = isdefined (foe) && self cansee (foe);
		if (isdefined (foe))
		{
			a = vectortoangles (foe.origin - org);
			yaw = a[1];
			if (distance (foe.origin, self.origin) < close * 1.5)
				calm = gettime();
		}
		if (why == "" && near != "" && sees && gettime() > rest && distance (foe.origin, self.origin) < close)
		{
			if (near == "back" && deep < 3)
			{
				deep++;
				why = "back";
				rest = gettime() + 5000;
			}
			else if (near == "out" && team defend_out() * 2 < many)
			{
				self defend_charge (foe, org, r + close);
				rest = gettime() + 6000;
				why = "home";
			}
		}
		// it has been quiet for a while: forward again
		if (why == "" && deep && gettime() > calm + 15000)
		{
			deep = 0;
			why = "forward";
		}
		if (why == "" && isdefined (c) && sees && how != "round" && ahead (c.origin, c.angles[1], foe.origin) < 0 - 0.1)
			behind++;
		else
			behind = 0;
		if (behind > 5)
			why = "behind";
		if (how == "front" && isdefined (foe) && turned_away (yaw, was))
			turned++;
		else
			turned = 0;
		if (why == "" && turned > 5)
			why = "turn";
		if (why == "" && next && gettime() > next)
		{
			// half of them at most are on the move at the same time
			if (team defend_moving() * 2 < many)
				why = "hop";
		}
		if (why != "")
		{
			next = 0;
			wide = r * (1 - deep * 0.28);
			if (wide < 130)
				wide = 130;
			if (wide > r)
				wide = r;
			to = self.origin;
			look = yaw;
			if (how == "round")
			{
				look = 360 * n / many;
				f = anglestoforward ((0, look, 0));
				to = org + (f[0] * wide * 0.7, f[1] * wide * 0.7, 0);
			}
			else if (how == "front")
			{
				f = anglestoforward ((0, yaw, 0));
				side = (n - (many - 1) / 2) * 100;
				if (side > wide * 0.75)
					side = wide * 0.75;
				if (side < 0 - wide * 0.75)
					side = 0 - wide * 0.75;
				to = org + (f[0] * wide * 0.6 - f[1] * side, f[1] * wide * 0.6 + f[0] * side, 0);
			}
			else if (hops)
			{
				f = anglestoforward ((0, randomfloat (360), 0));
				k = wide * randomfloat (1);
				to = org + (f[0] * k, f[1] * k, 0);
			}
			else if (deep || distance (self.origin, org) > wide)
				to = org;
			was = yaw;
			old = c;
			if (why == "home" || why == "first")
				old = undefined;
			q = self cover_pick (to, look, org, wide, old, bad);
			if (!isdefined (q) && isdefined (c) && distance (c.origin, org) <= wide)
				q = c;
			if (isdefined (q))
			{
				c = q;
				println ("FE DEFEND ", why, " ", self.fe, " ", c.type, " ", c.origin, " off ", distance (c.origin, org));
				if (!(self defend_to (c)))
				{
					bad[bad.size % 8] = c;
					c = undefined;
					self.fe_covmine = undefined;
					foe = self foe_near (1200);
					if (!isdefined (foe))
					{
						why = "stuck";
						wait (0.5);
						continue;
					}
					// the enemy holds him here: he fights where he is and tries again later
					println ("FE DEFEND here ", self.fe);
					self.goalradius = 60;
					self setgoalpos (self.origin);
					next = gettime() + 4000 + randomint (3000);
					why = "";
					continue;
				}
			}
			else
			{
				// no cover here: he fights from open ground at his place
				c = undefined;
				self.fe_covmine = undefined;
				p = open_place (to, org, wide);
				println ("FE DEFEND open ", self.fe, " ", p);
				self.goalradius = 60;
				self setgoalpos (p);
				next = gettime() + 12000 + randomint (5000);
				bad = [];
			}
			if (hops)
				next = gettime() + 5000 + randomint (5000);
			why = "";
		}
		wait (0.4 + randomfloat (0.2));
	}
}

// the way to the place that is defended
defend_way (org, r, go)
{
	far = r * 0.8;
	if (far < 100)
		far = 100;
	if (go == "" || distance (self.origin, org) <= far)
		return;
	if (go == "cover")
	{
		self safe_way (org, far);
		return;
	}
	still = 0;
	for (t = 0; t < 90 && still < 6 && distance (self.origin, org) > far; t++)
	{
		old = self.origin;
		self.goalradius = 48;
		self eyes_shut();
		self setgoalpos (org);
		if (go == "rush")
			wait (1);
		else
			wait (2.6 + randomfloat (1.2));
		if (distance (old, self.origin) < 12)
			still++;
		else
			still = 0;
		if (go == "rush")
			continue;
		self eyes_open();
		self.goalradius = 40;
		self setgoalpos (self.origin);
		wait (0.4);
		see = self foe_near (3000);
		if (isdefined (see) && self cansee (see))
			wait (1.2 + randomfloat (1.2));
	}
	self eyes_open();
	println ("FE DEFEND there ", self.fe, " ", distance (self.origin, org));
}

// runs to this cover; false when he cannot get there
defend_to (n)
{
	self cover_take (n);
	self thread roam_way (n);
	if (!isdefined (self foe_near (300)))
		self eyes_shut();
	slow = 0;
	for (t = 0; t < 60 && slow < 9 && distance (self.origin, n.origin) > 40; t++)
	{
		old = self.origin;
		wait (0.25);
		if (distance (old, self.origin) < 5)
			slow++;
		else
			slow = 0;
	}
	self eyes_open();
	self.fe_covrun = undefined;
	return distance (self.origin, n.origin) <= 60;
}

// at the enemy who has come too close, and back as soon as he is dead or too far away
defend_charge (foe, org, far)
{
	println ("FE DEFEND out ", self.fe);
	self.fe_sortie = gettime() + 9000;
	self.fe_covmine = undefined;
	self.goalradius = 90;
	for (t = 0; t < 16; t++)
	{
		if (!isdefined (foe) || !isalive (foe) || distance (self.origin, org) > far || distance (foe.origin, org) > far + 200)
			break;
		self setgoalpos (foe.origin);
		wait (0.5);
	}
	self.fe_sortie = undefined;
}

defend_out()
{
	k = 0;
	for (i = 0; i < self.men.size; i++)
		if (isdefined (self.men[i]) && isalive (self.men[i]) && isdefined (self.men[i].fe_sortie) && self.men[i].fe_sortie > gettime())
			k++;
	return k;
}

defend_moving()
{
	k = 0;
	for (i = 0; i < self.men.size; i++)
		if (isdefined (self.men[i]) && isalive (self.men[i]) && isdefined (self.men[i].fe_covrun))
			k++;
	return k;
}

// these two directions are far apart
turned_away (a, b)
{
	f = anglestoforward ((0, a, 0));
	g = anglestoforward ((0, b, 0));
	return f[0] * g[0] + f[1] * g[1] < 0.57;
}

// a place he can stand on near this one, inside the ring
open_place (to, org, wide)
{
	all = all_nodes();
	best = org;
	far = 100000;
	for (i = 0; i < all.size; i++)
	{
		o = all[i].origin;
		if (distance (o, org) > wide || positive (o[2] - org[2]) > 100)
			continue;
		d = distance (o, to);
		if (d < far)
		{
			far = d;
			best = o;
		}
	}
	return best;
}

// they run to their places whatever happens; fire: they shoot on the way
// end: "" they hold the place, "gone" they disappear there, "unseen" they do so when the player does not see it
a_retreat (u, p, more, fire, end, stop)
{
	self till_born (u);
	spots = [];
	spots[0] = self place (p);
	if (isdefined (more))
		for (i = 0; i < more.size; i++)
			spots[spots.size] = self place (more[i]);
	if (stop)
		no_more (u);
	list = self movers (u);
	near = [];
	for (i = 0; i < list.size; i++)
	{
		// the men are spread over the places, each takes the nearest one that still has room
		best = -1;
		room = (list.size + spots.size - 1) - (list.size + spots.size - 1) % spots.size;
		room = room / spots.size;
		for (k = 0; k < spots.size; k++)
		{
			if (!isdefined (near[k]))
				near[k] = 0;
			if (near[k] < room && (best < 0 || distance (list[i].origin, spots[k]) < distance (list[i].origin, spots[best])))
				best = k;
		}
		if (best < 0)
			best = 0;
		n = near[best];
		near[best]++;
		list[i] thread fall_back (spots[best], fire, end, n);
	}
}

// nobody comes after the men who leave
no_more (u)
{
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if (q.id == u || isdefined (q.tags[u]))
			q.waves = 0;
	}
}

// the retreat is over, or another order came on the way: he fights like before
fled()
{
	if (!isdefined (self.fe_fled))
		return;
	self.fe_fled = undefined;
	self.fe_pushing = undefined;
	self pushplayer (isdefined (self.fe_shoves));
	self.ignoreme = self.fe_washid;
	self free_stance ();
	if (!isdefined (self.fe_unit.tough))
		self.suppressionwait = 0.75;
	if (self fined ("supp"))
		self.suppressionwait = self.fe_fine["supp"];
}

fall_back (org, fire, end, n)
{
	self newtask();
	self did ("at", org, 256);
	self endon ("death");
	self endon ("fe_newtask");
	self.fe_to = "back";
	self.fe_way = 1;
	// he gets up and no fire pins him down: a man who lies there would never leave
	self allowedstances ("stand");
	self.suppressionwait = 0;
	self.fe_washid = self.ignoreme;
	self.fe_fled = 1;
	lost = false;
	self.pacifist = !fire;
	self.goalradius = 64 + n * 24;
	self setgoalpos (org);
	println ("FE RETREAT ", self.fe, " ", org, " fire ", fire, " end ", end);
	old = self.origin;
	since = gettime();
	still = 0;
	calm = 0;
	while (distance (self.origin, org) > self.goalradius + 60)
	{
		wait (0.5);
		if (distance (self.origin, old) < 12)
			still++;
		else
			still = 0;
		old = self.origin;
		// he stopped to fight: he holds his fire for a while and runs on
		if (still >= 3)
		{
			self.pacifist = true;
			calm = gettime() + 6000;
			// still there: for a moment nobody shoots at him
			if (still >= 8)
				self.ignoreme = true;
			if (still % 3 == 0)
				self setgoalpos (org);
		}
		else if (calm && gettime() > calm)
		{
			self.pacifist = !fire;
			self.ignoreme = self.fe_washid;
			calm = 0;
		}
		// no way leads there: he ends it where he is
		if (still >= 60 || gettime() - since > 120000)
		{
			println ("FE RETREAT stuck ", self.fe, " ", distance (self.origin, org));
			lost = true;
			break;
		}
	}
	println ("FE RETREAT there ", self.fe, " ", distance (self.origin, org));
	self.fe_way = undefined;
	self.ignoreme = self.fe_washid;
	if (end == "gone" || end == "unseen")
	{
		for (i = 0; (end == "unseen" || lost) && i < 240 && !(self unseen_near (self.origin, 200)); i++)
			wait (0.25);
		println ("FE RETREAT gone ", self.fe);
		self.fe_to = undefined;
		self delete();
		return;
	}
	self.fe_to = undefined;
	self fled();
	self.pacifist = self.fe_unit.calm;
	self.goalradius = 256;
}

a_follow (u, t, how, dist, cov)
{
	self till_born (u);
	list = self order_men (u);
	for (i = 0; i < list.size; i++)
	{
		list[i] newtask();
		if (t != "@self")
			list[i] did ("follow", t, how, dist, cov);
		if (t == "@player" && (how == "" || isdefined (cov) && cov))
			list[i] thread follow_player (dist, cov, how, i);
		else
			list[i] thread follow_ref (t, how, dist, i);
	}
}

a_stay (u)
{
	list = self order_men (u);
	for (i = 0; i < list.size; i++)
	{
		if (list[i] != self)
			list[i] newtask();
		list[i] did ("at", list[i].origin, 32);
		list[i].goalradius = 32;
		list[i] setgoalpos (list[i].origin);
	}
}

a_stance (u, m)
{
	self till_born (u);
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
	{
		if (m == "any")
			list[i] free_stance ();
		else
			list[i] allowedstances (m);
	}
}

a_look (u, p, sec)
{
	o = spawn ("script_origin", self place (p) + (0, 0, 50));
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
	{
		list[i] gaze (o, sec + 0.5);
		list[i] orientmode ("face direction", o.origin - list[i].origin);
	}
	wait (sec + 0.1);
	for (i = 0; i < list.size; i++)
		if (isalive (list[i]))
			list[i] orientmode ("face default");
	o delete();
}

a_fire (u, p, sec, n)
{
	if (n > 0)
	{
		self fire_count (u, p, n);
		return;
	}
	foe = self ents (p);
	org = self place (p);
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
		list[i] thread fire_at (foe, org, sec);
	wait (sec);
}

// every man fires n shots, the block is over when the last one is done
fire_count (u, p, n)
{
	list = self men_of (u);
	b = spawnstruct();
	b.left = 0;
	for (i = 0; i < list.size; i++)
		if (isalive (list[i]) && list[i] != level.player)
		{
			b.left++;
			list[i] thread fire_told (b);
			list[i] thread fire_n (self aim_spot (p, list[i]), n, b);
		}
	for (t = 0; t < 1200 && b.left > 0; t++)
		wait (0.1);
}

aim_spot (p, who)
{
	list = self ents (p);
	for (i = 0; i < list.size; i++)
		if (list[i] != who)
			return list[i].origin + (0, 0, 40);
	return self place (p);
}

fire_told (b)
{
	self waittill_either_shot();
	b.left--;
}

waittill_either_shot()
{
	self endon ("death");
	self waittill ("fe_shotsdone");
}

fire_n (org, n, b)
{
	self endon ("death");
	calm = self.pacifist;
	self.pacifist = true;
	yaw = vectortoangles ((org[0], org[1], 0) - (self.origin[0], self.origin[1], 0));
	self orientmode ("face direction", org - self.origin);
	self animscripted ("fe_fire", self.origin, yaw, %stand_aim_straight_loop1);
	wait (0.6);
	slow = 0.14;
	if (isdefined (anim.AIWeapon[self.weapon]) && anim.AIWeapon[self.weapon]["type"] == "bolt")
		slow = 1.3;
	for (i = 0; i < n; i++)
	{
		self shoot (1, org);
		wait (slow);
		if (slow < 0.5 && i % 4 == 3)
			wait (0.35);
	}
	println ("FE SHOTS ", self.fe, " ", n);
	wait (0.3);
	self stopanimscripted();
	self orientmode ("face default");
	self.pacifist = calm;
	self notify ("fe_shotsdone");
}

fire_at (foe, org, sec)
{
	self endon ("death");
	if (foe.size && foe[0] != self)
	{
		self.pacifist = false;
		self.favoriteenemy = foe[randomint (foe.size)];
		wait (sec);
		// the game does not let a favourite be taken away again, so the nearest enemy takes his place
		if (self.team == "axis")
			list = getaiarray ("allies");
		else
			list = getaiarray ("axis");
		best = undefined;
		for (i = 0; i < list.size; i++)
			if (isalive (list[i]) && (!isdefined (best) || distance (self.origin, list[i].origin) < distance (self.origin, best.origin)))
				best = list[i];
		if (isdefined (best))
			self.favoriteenemy = best;
		self.pacifist = self.fe_unit.calm;
		return;
	}
	self orientmode ("face direction", org - self.origin);
	self animscripted ("fe_fire", self.origin, vectortoangles ((org[0], org[1], 0) - (self.origin[0], self.origin[1], 0)), %stand_aim_straight_loop1);
	wait (0.4);
	end = gettime() + sec * 1000;
	while (gettime() < end)
	{
		n = 2 + randomint (4);
		for (i = 0; i < n; i++)
		{
			self shoot();
			wait (0.12);
		}
		wait (0.5 + randomfloat (0.7));
	}
	self stopanimscripted();
	self orientmode ("face default");
}

a_nade (u, p)
{
	self till_born (u);
	org = self place (p);
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
		list[i] thread nade_at (org);
	wait (2);
}

nade_at (org)
{
	self endon ("death");
	yaw = vectortoangles ((org[0], org[1], 0) - (self.origin[0], self.origin[1], 0));
	self animscripted ("fe_nade", self.origin, yaw, %stand_grenade_throw);
	self thread hear ("fe_nade");
	wait (1.1);
	from = self.origin + (0, 0, 62);
	t = distance (from, org) / 700;
	if (t < 0.7)
		t = 0.7;
	if (t > 2.2)
		t = 2.2;
	d = org - from;
	self magicgrenademanual (from, (d[0] / t, d[1] / t, d[2] / t + 400 * t), t + 0.8);
}

a_mg (u, m)
{
	self till_born (u);
	list = self movers (u);
	if (!list.size)
		return;
	list[0] newtask_soft (self);
	g = list[0];
	g did ("mg", m);
	g.fe_manned = undefined;
	g thread man_gun_run (m);
	// an endon in a called function would end the event when the man dies on his way
	while (isalive (g) && !isdefined (g.fe_manned))
		wait (0.1);
}

// one place of a worked out position, in the order in which they are filled
post (id, name, org, yaw, kind, fl, eye)
{
	if (!isdefined (level.fe_posts))
		level.fe_posts = [];
	if (!isdefined (level.fe_posts[id]))
	{
		if (!isdefined (level.fe_postids))
			level.fe_postids = [];
		level.fe_postids[level.fe_postids.size] = id;
		level.fe_posts[id] = spawnstruct();
		level.fe_posts[id].list = [];
		level.fe_posts[id].who = [];
		level.fe_posts[id].all = [];
		level.fe_posts[id].eyes = [];
		level.fe_posts[id].id = id;
	}
	p = place_new (name);
	p.org = org;
	p.eye = eye;
	p.yaw = yaw;
	p.kind = kind;
	p.fl = fl;
	level.fe_posts[id].list[level.fe_posts[id].list.size] = p;
	level.fe_posts[id].all[level.fe_posts[id].all.size] = p;
}

// waits until the men stand at their places in the house
a_posted (u, sec)
{
	end = gettime() + sec * 1000;
	wait (0.5);
	while (gettime() < end)
	{
		list = self men_of (u);
		n = 0;
		for (i = 0; i < list.size; i++)
			if (isdefined (list[i].fe_did) && list[i].fe_did.kind == "post" && (!isdefined (list[i].fe_post) || distance (list[i].origin, list[i].fe_post.org) > 90))
				n++;
		if (!n)
			break;
		wait (0.2);
	}
	println ("FE POSTED ", u);
}

// two orders for the same house share its places, so two men never get the same one
// this place belongs to a man of that unit
post_own (id, i, who)
{
	level.fe_posts[id].who[i] = who;
}
// the men (as numbers in the list) who have no place of their own
not_own (men, id)
{
	owned = [];
	rest = [];
	n = 0;
	if (isdefined (id) && isdefined (level.fe_posts) && isdefined (level.fe_posts[id]))
		n = level.fe_posts[id].list.size;
	for (i = 0; i < n; i++)
		owned[i] = level.fe_posts[id].who[i];
	for (i = 0; i < men.size; i++)
	{
		hit = false;
		for (j = 0; j < n; j++)
			if (!hit && isdefined (owned[j]) && owned[j] == men[i].fe)
			{
				hit = true;
				owned[j] = undefined;
			}
		if (!hit)
			rest[rest.size] = i;
	}
	return rest;
}
// a man for a job: one without a place of his own, when there is any
near_free (men, org, id)
{
	rest = not_own (men, id);
	if (!rest.size)
		return near_man (men, org);
	best = rest[0];
	for (i = 1; i < rest.size; i++)
		if (distance (men[rest[i]].origin, org) < distance (men[best].origin, org))
			best = rest[i];
	return best;
}
place_new (name)
{
	if (name != "" && isdefined (level.fe_places) && isdefined (level.fe_places[name]))
		return level.fe_places[name];
	p = spawnstruct();
	p.name = name;
	p.seen = [];
	if (name != "")
		level.fe_places[name] = p;
	return p;
}

// one more place to fight from: nobody is sent there at first, it is taken when the enemy can be seen from it
spot (id, name, org, yaw, kind, fl, eye)
{
	if (!isdefined (level.fe_posts) || !isdefined (level.fe_posts[id]))
		return;
	p = place_new (name);
	p.org = org;
	p.eye = eye;
	p.yaw = yaw;
	p.kind = kind;
	p.fl = fl;
	level.fe_posts[id].all[level.fe_posts[id].all.size] = p;
}

// finds out again and again which places of the house see an enemy: open windows, doors, holes in the wall. A window that is shut never does
post_eyes (id, team, o)
{
	g = level.fe_posts[id];
	if (isdefined (g.eyes[team]))
		return;
	g.eyes[team] = 1;
	other = "axis";
	if (team == "axis")
		other = "allies";
	mid = level place (o);
	while (1)
	{
		men = getaiarray (team);
		n = 0;
		for (i = 0; i < men.size; i++)
			if (isalive (men[i]) && isdefined (men[i].fe_did) && men[i].fe_did.kind == "post" && men[i].fe_did.a == id)
				n++;
		if (!n)
			break;
		// the four nearest to the house
		all = getaiarray (other);
		if (other == "allies" && !level.player.ignoreme)
			all[all.size] = level.player;
		foes = [];
		for (k = 0; k < 4; k++)
		{
			far = 3500;
			b = -1;
			for (i = 0; i < all.size; i++)
				if (isdefined (all[i]) && isalive (all[i]) && distance (all[i].origin, mid) < far)
				{
					far = distance (all[i].origin, mid);
					b = i;
				}
			if (b < 0)
				break;
			foes[foes.size] = all[b];
			all = without (all, b);
		}
		if (!foes.size)
		{
			wait (1);
			continue;
		}
		for (i = 0; i < g.all.size; i++)
		{
			p = g.all[i];
			for (k = 0; k < foes.size; k++)
			{
				if (!isdefined (foes[k]) || !isalive (foes[k]))
					continue;
				// from a window or a door he only fights what is in front of it
				if (p.kind != "room" && ahead (p.org, p.yaw, foes[k].origin) < 0.35)
					continue;
				t = bullettrace (p.eye + (0, 0, 58), foes[k].origin + (0, 0, 50), false, undefined);
				if (t["fraction"] > 0.98)
				{
					p.seen[team] = gettime();
					break;
				}
			}
			if (i % 4 == 3)
				wait (0.05);
		}
		wait (0.3);
	}
	g.eyes[team] = undefined;
}

// the best free place that sees an enemy: a window before a door, a door before the middle of a room, and not too far away
post_best (g, home)
{
	best = undefined;
	top = -1000;
	for (i = 0; i < g.all.size; i++)
	{
		p = g.all[i];
		if (isdefined (home) && p == home || !post_free (p, self) || !isdefined (p.seen[self.team]) || gettime() - p.seen[self.team] > 3500)
			continue;
		// he could not get there a moment ago
		if (isdefined (p.shut) && gettime() - p.shut < 20000)
			continue;
		side = post_side (p);
		if (side == "leaf")
			continue;
		w = 0 - distance (self.origin, p.org) / 150;
		if (p.org[2] - self.origin[2] > 60 || self.origin[2] - p.org[2] > 60)
			w = w - 2;
		if (p.kind == "win")
			w = w + 4;
		else if (p.kind == "door" && side != "shut")
			w = w + 2;
		else if (p.kind == "near")
			w = w + 1;
		if (w > top)
		{
			top = w;
			best = p;
		}
	}
	return best;
}

// men take position in a house or an area; one of them may work a machine gun
a_garrison (u, id, o, m, relief, stay, call, dr, dhow, dw, turn, press, only)
{
	if (call)
		self bring_men (u);
	men = self free_men (u);
	if (isdefined (only))
		men = only;
	if (!men.size)
	{
		println ("FE POST nobody");
		return;
	}
	// all doors locked and none chosen: they line up at the nearest one, break it in and go on from there
	if (dr == "" && !all_out (men, id, o))
	{
		q = shut_in (o, men);
		if (isdefined (q))
		{
			println ("FE POST shut in ", q);
			self a_kick (u, q, "near", "kick", u, 3, "auto", "", 0, 0);
			men = self free_men (u);
			if (!men.size)
				return;
		}
	}
	if (!isdefined (level.fe_garn))
		level.fe_garn = 0;
	level.fe_garn++;
	mark = level.fe_garn;
	for (i = 0; i < men.size; i++)
	{
		men[i] newtask();
		men[i] did ("post", id, o, stay, m);
		men[i].fe_did.mark = mark;
		men[i].fe_did.turn = turn;
		men[i].fe_did.press = press;
		men[i].fe_press = press;
		men[i].fe_gar = mark;
		men[i].fe_post = undefined;
	}
	// one of them opens a door and goes on from there; he is no longer one of those who stay
	skip = undefined;
	gate = undefined;
	if (men.size)
		gate = shut_gate (o, men, dr);
	if (dr != "" && men.size)
	{
		skip = door_list (dr);
		if (skip.size)
		{
			k = near_free (men, skip[0] getorigin(), id);
			if (isdefined (level.fe_door[skip[0].target]))
				k = near_free (men, level.fe_door[skip[0].target].org, id);
			guy = men[k];
			men = without (men, k);
			println ("FE POST door man ", guy.fe, " ", dhow);
			// they all come from outside: he takes a place in there like the others
			if (isdefined (gate) && dw == "")
				level thread kick_join (gate, guy.fe_did, guy, men);
			if (dhow == "open")
				level thread door_out (guy, men, skip, dw);
			else
				guy thread a_kick ("@self", dr, "near", "kick", "", 0, "auto", dw, 0, 0);
		}
	}
	for (i = 0; i < men.size; i++)
		men[i].fe_gate = gate;
	all = men;
	if (men.size && m != "" && isdefined (getent ("fe_" + m, "targetname")))
	{
		g = getent ("fe_" + m, "targetname");
		// somebody else is at it already: they take places in the house, and one of them follows him when he falls
		if (gun_held (m, men))
		{
			println ("FE POST gun taken ", m);
			if (relief)
				level thread gun_next (m, mark, all, o, id);
		}
		else
		{
			k = gun_choice (men, g.origin, id);
			level thread gun_keep (m, mark, men[k], all, relief, o);
			men[k].fe_way = 1;
			men = without (men, k);
		}
	}
	list = [];
	if (isdefined (level.fe_posts) && isdefined (level.fe_posts[id]))
	{
		// nothing was asked for: the open windows first, then beside the open doors
		if (!isdefined (level.fe_posts[id].asked) && !isdefined (level.fe_zone[o]))
			level.fe_posts[id].list = post_order (level.fe_posts[id].list);
		list = level.fe_posts[id].list;
	}
	// first the men with a place of their own: they go there and stay
	given = [];
	for (i = 0; i < list.size && men.size; i++)
	{
		if (!isdefined (level.fe_posts[id].who[i]))
			continue;
		k = -1;
		for (j = 0; j < men.size; j++)
			if (k < 0 && men[j].fe == level.fe_posts[id].who[i])
				k = j;
		if (k < 0)
			continue;
		given[i] = true;
		println ("FE POST own ", men[k].fe, " ", list[i].name);
		men[k].fe_way = 1;
		men[k] thread post_hold (list[i], true, list, o);
		men = without (men, k);
	}
	for (i = 0; i < list.size && men.size; i++)
	{
		// a place held by a man who came earlier stays his
		if (isdefined (given[i]) || !post_free (list[i], men[0]) || post_side (list[i]) == "leaf" || post_awaited (id, i))
			continue;
		k = near_man (men, list[i].org);
		men[k].fe_way = 1;
		men[k] thread post_hold (list[i], stay, list, o);
		men = without (men, k);
	}
	// also the man at the gun and those without a place come through the doors
	for (i = 0; i < men.size; i++)
		men[i] thread way_mid();
	level thread post_doors (o, all, skip);
	if (!stay && list.size && all.size)
		level thread post_eyes (id, all[0].team, o);
	println ("FE POST ", id, " men ", all.size, " places ", list.size, " left ", men.size);
	// more men than places: they stay in the middle
	for (i = 0; i < men.size; i++)
	{
		men[i] thread post_spare (list, stay, o);
	}
}

// men go to cover points and fight from there, everybody at the nearest free one
// everybody takes the nearest free cover, whatever there is, and looks for another one when the fight asks for it
a_covnear (u, call)
{
	if (call)
	{
		q = spawnstruct();
		q.near = 1;
		cover_call (u, q);
	}
	list = self free_men (u);
	if (!list.size)
		println ("FE COVNEAR nobody");
	for (i = 0; i < list.size; i++)
	{
		list[i] newtask();
		list[i] did ("near");
		list[i] thread near_cover();
	}
}

// As the friendly chains of the original missions: they take the covers of the first area, and as soon as the player is in it those of
// the next one. In the last area they stay, or go on beside the player
a_chain (u, l, last)
{
	level thread chain_run (u, l, last);
}

chain_run (u, l, last)
{
	level notify ("fe_chain" + u);
	level endon ("fe_chain" + u);
	level till_born (u);
	for (k = 0; k < l.size; k++)
	{
		if (!isdefined (level.fe_zone[l[k]]))
			continue;
		// somebody who runs ahead skips the areas behind him
		if (k + 1 < l.size && count_in ("@player", l[k]) > 0)
			continue;
		list = level free_men (u);
		println ("FE CHAIN ", u, " ", l[k], " men ", list.size, " ", gettime());
		for (i = 0; i < list.size; i++)
			list[i] chain_go (l[k]);
		while (count_in ("@player", l[k]) < 1)
		{
			wait (0.5);
			// those who join later go where the others are
			list = level free_men (u);
			for (i = 0; i < list.size; i++)
				if (!isdefined (list[i].fe_did))
					list[i] chain_go (l[k]);
		}
	}
	println ("FE CHAIN end ", u, " ", last);
	if (last == "follow")
		level a_follow (u, "@player", "", 280, 1);
}

chain_go (z)
{
	self newtask();
	self did ("near", z);
	self thread near_cover (z);
}

a_cover (u, id, o, call, press)
{
	if (call)
	{
		q = spawnstruct();
		q.id = id;
		q.o = o;
		q.press = press;
		cover_call (u, q);
	}
	self a_garrison (u, id, o, "", 0, 1, 0, "", "kick", "", 0, press);
}

// Nobody waits for the last one of them: who is there goes to his cover at once, and who comes later goes there the moment he is born.
// Before, the first ones walked about until the last one had found a moment to appear unseen, and the next steps waited too
cover_call (u, q)
{
	list = [];
	hurry (u);
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		k = level.fe_u[level.fe_unitids[i]];
		if ((k.id == u || isdefined (k.tags[u])) && !isdefined (k.crew) && (!isdefined (k.came) || isdefined (k.coming) && k.coming > 0))
		{
			k.fe_covnext = q;
			list[list.size] = k;
		}
	}
	for (i = 0; i < list.size; i++)
		if (!isdefined (list[i].came))
			level thread unit_spawn (list[i]);
	if (list.size)
		level thread cover_called (list, q);
}

cover_called (list, q)
{
	for (t = 0; t < 1800; t++)
	{
		wait (0.1);
		n = 0;
		for (i = 0; i < list.size; i++)
			if (!isdefined (list[i].came) || isdefined (list[i].coming) && list[i].coming > 0)
				n++;
		if (!n)
			break;
	}
	// those of a later wave do what their own settings say
	wait (0.5);
	for (i = 0; i < list.size; i++)
		if (isdefined (list[i].fe_covnext) && list[i].fe_covnext == q)
			list[i].fe_covnext = undefined;
}

cover_new (q)
{
	self endon ("death");
	println ("FE COVER new man ", self.fe);
	if (isdefined (q.near))
		self a_covnear ("@self", 0);
	else
		self a_garrison ("@self", q.id, q.o, "", 0, 1, 0, "", "kick", "", 0, q.press);
}

// the place belongs to somebody who is still on his way into the level
post_awaited (id, i)
{
	if (!isdefined (level.fe_posts[id].who[i]) || !isdefined (level.fe_u[level.fe_posts[id].who[i]]))
		return false;
	k = level.fe_u[level.fe_posts[id].who[i]];
	return isdefined (k.fe_covnext) && isdefined (k.fe_covnext.id) && k.fe_covnext.id == id && isdefined (k.coming) && k.coming > 0;
}

// somebody who is just being brought gets the order too
till_born (u)
{
	for (t = 0; t < 100; t++)
	{
		n = 0;
		for (i = 0; i < level.fe_unitids.size; i++)
		{
			q = level.fe_u[level.fe_unitids[i]];
			if ((level.fe_unitids[i] == u || isdefined (q.tags[u]) || level.fe_unitids[i] == u + "_b") && isdefined (q.coming) && q.coming > 0)
				n++;
		}
		if (!n)
			return;
		wait (0.1);
	}
}

// men on their way into a house open the doors that open at all; a locked one stays shut
other_way (list, n)
{
	for (i = 0; i < list.size; i++)
	{
		if (i == n || !isdefined (list[i].target) || !isdefined (level.fe_door[list[i].target]) || !isdefined (level.fe_door[list[i].target].inn))
			continue;
		if (isdefined (list[i].fe_gone) || isdefined (list[i].fe_open) && list[i].fe_open)
			return true;
		k = list[i] door_kind();
		if (k != "locked" && k != "bomb" && !isdefined (level.fe_kept[list[i].target]))
			return true;
	}
	return false;
}

// is this place inside the house? undefined for a house whose walls are not known
in_house (o, org)
{
	list = door_list (o);
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i].target) || !isdefined (level.fe_door[list[i].target]) || !isdefined (level.fe_door[list[i].target].inn))
			continue;
		d = level.fe_door[list[i].target];
		v = org - d.bc;
		if (positive (v[0] * d.bx[0] + v[1] * d.bx[1]) < d.bw && positive (v[1] * d.bx[0] - v[0] * d.bx[1]) < d.bl)
			return true;
		known = 1;
	}
	if (isdefined (known))
		return false;
	return undefined;
}

outside (o, org)
{
	k = in_house (o, org);
	return isdefined (k) && !k;
}

// every one of them has a place of his own, and it is outside the house, like the corner of a barn: the house stays as it is
all_out (men, id, o)
{
	if (!isdefined (level.fe_posts) || !isdefined (level.fe_posts[id]) || not_own (men, id).size)
		return false;
	g = level.fe_posts[id];
	for (i = 0; i < g.list.size; i++)
		for (k = 0; k < men.size; k++)
			if (isdefined (g.who[i]) && g.who[i] == men[k].fe && !outside (o, g.list[i].org))
				return false;
	for (k = 0; k < men.size; k++)
		if (!outside (o, men[k].origin))
			return false;
	return true;
}

post_doors (o, men, skip, more)
{
	// nobody goes in or comes out: no door is touched
	need = 0;
	for (i = 0; i < men.size; i++)
		if (isalive (men[i]) && !(isdefined (men[i].fe_post) && outside (o, men[i].fe_post.org) && outside (o, men[i].origin)))
			need = 1;
	if (!need)
	{
		println ("FE POST doors stay shut ", o);
		return;
	}
	list = door_list (o);
	if (isdefined (more))
		list = more;
	way = [];
	for (i = 0; i < list.size; i++)
	{
		mine = false;
		if (isdefined (skip))
			for (k = 0; k < skip.size; k++)
				if (skip[k] == list[i])
					mine = true;
		if (mine)
			continue;
		k = list[i] door_kind();
		if (k == "locked" || k == "bomb" || isdefined (list[i].fe_gone) || isdefined (list[i].fe_open) && list[i].fe_open)
			continue;
		// somebody else is going to break this one in: hands off as long as there is another way
		if (isdefined (list[i].target) && isdefined (level.fe_kept[list[i].target]) && other_way (list, i))
			continue;
		list[i] connectpaths();
		way[way.size] = list[i];
	}
	if (!way.size)
		return;
	// as long as the way through is free for them nobody may walk through a shut leaf, whoever he is
	for (t = 0; t < 900; t++)
	{
		wait (0.05);
		going = 0;
		for (i = 0; i < men.size; i++)
			if (isalive (men[i]) && isdefined (men[i].fe_way))
			{
				going++;
				men[i] leaf_press (way);
			}
		all = getaiarray ("axis", "allies");
		for (i = 0; i < all.size; i++)
			all[i] door_ahead (way);
		if (!going)
			break;
	}
	for (k = 0; k < way.size; k++)
		if (!isdefined (way[k].fe_gone) && !(isdefined (way[k].fe_open) && way[k].fe_open))
			way[k] disconnectpaths();
}

way_mid()
{
	self endon ("death");
	self.fe_way = 1;
	wait (0.1);
	self waittill_any_sec (30);
	self.fe_way = undefined;
}

// a man who walks up to a shut door opens it before he is there, away from himself
door_ahead (way)
{
	old = self.fe_step0;
	self.fe_step0 = self.origin;
	if (!isalive (self) || !isdefined (old))
		return;
	s = self.origin - old;
	s = (s[0], s[1], 0);
	if (distance (s, (0, 0, 0)) < 1.5)
		return;
	s = vectornormalize (s);
	for (k = 0; k < way.size; k++)
	{
		if (!isdefined (way[k]) || isdefined (way[k].fe_gone) || isdefined (way[k].fe_moving) || isdefined (way[k].fe_open) && way[k].fe_open)
			continue;
		mid = way[k] getorigin();
		if (isdefined (way[k].target) && isdefined (level.fe_door[way[k].target]))
			mid = level.fe_door[way[k].target].org;
		v = mid - self.origin;
		if (v[2] > 70 || v[2] < -70)
			continue;
		v = (v[0], v[1], 0);
		far = distance (v, (0, 0, 0));
		if (far > 150)
			continue;
		v = vectornormalize (v);
		if (far > 45 && s[0] * v[0] + s[1] * v[1] < 0.7)
			continue;
		println ("FE POST door opened by ", self.fe, " ", far);
		way[k] thread door_pushed (self.origin);
	}
}

// opened by hand by somebody who comes from a point
door_pushed (from)
{
	if (isdefined (self.fe_moving) || isdefined (self.fe_gone) || isdefined (self.fe_open) && self.fe_open)
		return;
	self.fe_open = 1;
	self.fe_moving = 1;
	m = self door_mate();
	if (isdefined (m))
		m thread door_pushed (from);
	turn = 95;
	if (isdefined (self.target) && isdefined (level.fe_door[self.target]))
	{
		d = level.fe_door[self.target];
		v = from - self.origin;
		if (cos (d.leaf) * v[1] - sin (d.leaf) * v[0] > 0)
			turn = -95;
		turn = door_room (d, turn);
	}
	self playsound (self door_sound());
	self rotateyaw (turn, 0.4, 0.05, 0.1);
	wait (0.45);
	self leaf_open();
	self.fe_turned = turn;
	self.fe_moving = undefined;
}

// a man goes to a door, opens it and moves on. When he falls the nearest of the others does it
door_out (guy, rest, leaves, w)
{
	best = leaves[0];
	while (1)
	{
		mid = best getorigin();
		n = undefined;
		if (isdefined (best.target) && isdefined (level.fe_door[best.target]))
		{
			mid = level.fe_door[best.target].org;
			n = kick_side (level.fe_door[best.target], guy.origin);
		}
		spot = mid;
		if (isdefined (n))
			spot = floor_by (mid + (n[0] * 46, n[1] * 46, 20));
		guy newtask();
		guy.fe_busy = 1;
		guy.goalradius = 16;
		guy setgoalpos (spot);
		guy arrive (spot);
		if (isalive (guy))
			break;
		left = [];
		for (i = 0; i < rest.size; i++)
			if (isalive (rest[i]))
				left[left.size] = rest[i];
		if (!left.size)
			return;
		guy = left[near_man (left, mid)];
		println ("FE POST door man ", guy.fe, " takes over");
	}
	for (i = 0; i < leaves.size; i++)
		if (!isdefined (leaves[i].fe_gone))
		{
			leaves[i] thread door_pushed (guy.origin);
		}
	println ("FE POST door open by ", guy.fe, " ", distance (guy.origin, mid));
	wait (0.8);
	if (isalive (guy))
	{
		guy after_job (w);
		guy.fe_kicked = 1;
	}
}

near_man (men, org)
{
	best = 0;
	far = 1000000;
	for (i = 0; i < men.size; i++)
		if (distance (men[i].origin, org) < far)
		{
			far = distance (men[i].origin, org);
			best = i;
		}
	return best;
}

without (men, k)
{
	out = [];
	for (i = 0; i < men.size; i++)
		if (i != k)
			out[out.size] = men[i];
	return out;
}

// Carefully to a place that is under fire: into the next cover on the way, there he fights until nobody aims at him any more,
// then on to the one after it, and the last of them is the place itself. With no enemy about he simply walks on
safe_way (to, near, one)
{
	bad = [];
	n = undefined;
	hops = 0;
	still = 0;
	start = gettime();
	self.fe_safe = 1;
	wait (randomfloat (0.4));
	while (distance (self.origin, to) > near && gettime() < start + 180000 && still < 14)
	{
		d = distance (self.origin, to);
		foe = self foe_near (2600);
		if (!isdefined (foe) || !(self cansee (foe)) && distance (self.origin, foe.origin) > 1100 && !isdefined (hurt))
		{
			self.fe_covmine = undefined;
			self.fe_covrun = undefined;
			n = undefined;
			was = self.origin;
			self.goalradius = 48;
			self setgoalpos (to);
			wait (0.6);
			if (distance (was, self.origin) < 6)
				still++;
			else
				still = 0;
			continue;
		}
		hurt = undefined;
		// half of them stay down and shoot while the others run
		run = 0;
		all = 0;
		ai = getaiarray (self.team);
		for (i = 0; i < ai.size; i++)
			if (isalive (ai[i]) && isdefined (ai[i].fe_safe) && distance (ai[i].origin, self.origin) < 1200)
			{
				all++;
				if (ai[i] != self && isdefined (ai[i].fe_covrun))
					run++;
			}
		if (isdefined (n) && all > 1 && run * 2 >= all)
		{
			wait (0.4 + randomfloat (0.4));
			continue;
		}
		a = vectortoangles (foe.origin - self.origin);
		q = undefined;
		for (g = 0; g < 2 && !isdefined (q); g++)
		{
			k = 340 + g * 260;
			if (k > d - 60)
				k = d - 60;
			mid = self.origin + maps\_utility::vectormultiply (vectornormalize (to - self.origin), k);
			q = self cover_pick (mid, a[1], mid, 330 + g * 200, n, bad);
			if (isdefined (q) && distance (q.origin, to) > d - 70)
				q = undefined;
		}
		if (!isdefined (q))
		{
			// open ground: a short run straight on
			println ("FE SAFE open ", self.fe, " left ", d);
			self.fe_covmine = undefined;
			self.fe_covrun = 1;
			was = self.origin;
			self.goalradius = 60;
			self setgoalpos (to);
			wait (1.4 + randomfloat (0.5));
			self.fe_covrun = undefined;
			if (distance (was, self.origin) < 24)
				still = still + 3;
			if (isdefined (one))
				break;
			continue;
		}
		n = q;
		still = 0;
		hops++;
		self cover_take (n);
		println ("FE SAFE ", hops, " ", self.fe, " ", n.origin, " left ", d);
		if (!isdefined (self foe_near (450)))
			self eyes_shut();
		slow = 0;
		for (t = 0; t < 60 && slow < 9 && distance (self.origin, n.origin) > 48; t++)
		{
			was = self.origin;
			wait (0.25);
			if (distance (was, self.origin) < 5)
				slow++;
			else
				slow = 0;
		}
		self eyes_open();
		self.fe_covrun = undefined;
		if (distance (self.origin, n.origin) > 48)
		{
			bad[bad.size % 8] = n;
			continue;
		}
		// he is there: down, and he shoots until it gets quieter
		came = gettime();
		quiet = gettime();
		hp = self.health;
		wait (0.8 + randomfloat (0.6));
		while (gettime() < came + 14000 && gettime() < quiet + 2200)
		{
			foe = self foe_near (2600);
			if (isdefined (foe) && self cansee (foe))
				quiet = gettime();
			if (self.health < hp)
			{
				hp = self.health;
				hurt = 1;
				quiet = gettime();
			}
			wait (0.35);
		}
		println ("FE SAFE on ", self.fe, " after ", gettime() - came);
		if (isdefined (one))
			break;
	}
	self.fe_covmine = undefined;
	self.fe_covrun = undefined;
	if (!isdefined (one))
	{
		self.fe_safe = undefined;
		println ("FE SAFE end ", self.fe, " hops ", hops, " left ", distance (self.origin, to));
	}
}

is_safe() { return isdefined (self.fe_press) && self.fe_press == "safe"; }

post_hold (p, stay, list, o)
{
	self endon ("death");
	self endon ("fe_newtask");
	if (isdefined (self.fe_press) && self.fe_press == "stop")
		self thread press_stop (o);
	self.fe_post = p;
	self.fe_stays = stay;
	self.fe_nopush = undefined;
	p.man = self;
	if (self is_safe())
		self safe_way (p.org, 230);
	if (!isdefined (self.fe_press) || self.fe_press != "stop")
		self thread push_on (self.fe_press);
	if (isdefined (self.fe_gate))
	{
		self gate_wait();
		if (!isdefined (self.fe_press) || self.fe_press != "stop")
			self thread push_on (self.fe_press);
	}
	self.goalradius = 20;
	n = getnode (p.name, "targetname");
	if (isdefined (n))
		self setgoalnode (n);
	else
		self setgoalpos (p.org);
	self arrive (p.org);
	// the way may still be shut: he tries again until he is there
	still = 0;
	tries = 0;
	old = self.origin;
	for (t = 0; t < 40 && distance (self.origin, p.org) > 90; t++)
	{
		wait (1);
		// he may stop for the enemy: that is no time lost on the way
		if (isdefined (self.fe_halt))
		{
			while (isdefined (self.fe_halt))
				wait (0.3);
			t = 0;
			still = 0;
			old = self.origin;
		}
		else if (!isdefined (self.fe_pushing) && !isdefined (self.fe_nopush) && !(isdefined (self.fe_press) && self.fe_press == "stop"))
			self thread push_on (self.fe_press);
		if (distance (self.origin, old) < 8)
			still++;
		else
		{
			still = 0;
			self.fe_nopush = undefined;
		}
		old = self.origin;
		// he does not get there and has nobody to shoot at: another free place, instead of standing about.
		// It is no enemy that holds him when he did not move with his eyes shut either: then the way is shut
		if ((!stay || still > 1) && still && distance (self.origin, p.org) > 90 && (isdefined (self.fe_nopush) || !(isdefined (self.enemy) && isalive (self.enemy) && self cansee (self.enemy))))
		{
			q = undefined;
			if (tries < 6)
				q = self post_other (list, p);
			if (isdefined (q))
			{
				tries++;
				println ("FE POST other ", self.fe, " from ", self.origin, " no way to ", p.org, " now ", q.org);
				p.shut = gettime();
				p.man = undefined;
				p = q;
				self.fe_post = p;
				p.man = self;
				n = undefined;
				if (p.name != "")
					n = getnode (p.name, "targetname");
				still = 0;
			}
		}
		if (!stay && still >= 6)
		{
			self post_here (p);
			break;
		}
		// he may not go anywhere else: he fights where he is and tries again a little later
		if (stay && still >= 6)
		{
			self setgoalpos (self.origin);
			wait (4);
			still = 0;
			old = self.origin;
		}
		if (isdefined (n))
			self setgoalnode (n);
		else
			self setgoalpos (p.org);
		self arrive (p.org);
	}
	self.fe_way = undefined;
	println ("FE POST at ", self.fe, " ", p.name, " ", p.kind, " ", p.fl, " ", distance (self.origin, p.org));
	self thread post_awake();
	if (!stay)
		self post_rove (list, o);
}

// how far beside the front of this place he is, in degrees
post_off (p, foe)
{
	a = vectortoangles (foe.origin - p.org);
	d = a[1] - p.yaw;
	while (d > 180)
		d = d - 360;
	while (d < -180)
		d = d + 360;
	if (d < 0)
		return 0 - d;
	return d;
}

// he can hit him from here
post_clear (org, foe)
{
	t = bullettrace (org + (0, 0, 60), foe.origin + (0, 0, 50), false, self);
	return t["fraction"] > 0.97;
}

post_forget()
{
	self.pacifist = true;
	wait (0.2);
	self.pacifist = false;
}

post_level()
{
	if (!isdefined (self.fe_upright))
		return;
	self.fe_upright = undefined;
	self free_stance();
}

// Somebody he learns of before he can see him leaves a man at a post staring for ever: he does not take his cover and does not shoot,
// even when the enemy stands in front of the window (measured in the game). For a moment he forgets him, then he takes his cover and fights.
// At a window he keeps to, he also steps to the other side of it when that is the only way to see him
post_awake()
{
	self notify ("fe_awake");
	self endon ("fe_awake");
	self endon ("death");
	self endon ("fe_newtask");
	idle = 0;
	blind = 0;
	mute = 0;
	clip = 0;
	steep = undefined;
	aside = undefined;
	while (1)
	{
		wait (0.5);
		p = self.fe_post;
		if (!isdefined (p) || p.name == "" || isdefined (self.fe_halt) || isdefined (self.fe_captive))
			continue;
		foe = self.enemy;
		if (!isdefined (aside) && !isdefined (steep) && (self.pacifist || !isdefined (foe) || !isalive (foe) || distance (self.origin, p.org) > 40))
		{
			idle = 0;
			blind = 0;
			continue;
		}
		n = getnode (p.name, "targetname");
		if (!isdefined (n))
			continue;
		sees = isdefined (foe) && isalive (foe) && self post_clear (p.org, foe);
		// from behind a cover he shoots only at what is before it. Who comes at him from the side is fought standing free
		if (isdefined (steep))
		{
			if (sees && !self.pacifist && post_off (p, foe) > 33)
			{
				blind = 0;
				continue;
			}
			blind++;
			if (blind < 3)
				continue;
			println ("FE POST front ", self.fe);
			steep = undefined;
			blind = 0;
			mute = 0;
			self post_level();
			self.goalradius = 20;
			self setgoalnode (n);
			continue;
		}
		if (isdefined (aside))
		{
			// back to his cover as soon as that one does as well, or when this place is no good any more
			if (isdefined (foe) && isalive (foe) && !sees && !self.pacifist && self post_clear (aside, foe))
			{
				blind = 0;
				idle++;
				if (!isdefined (self.anim_script) || self.anim_script != "stop" && self.anim_script != "reacquire")
					idle = 0;
				if (idle > 3)
				{
					idle = 0;
					self post_forget();
				}
				continue;
			}
			blind++;
			if (blind < 4 && !sees)
				continue;
			println ("FE POST back ", self.fe);
			aside = undefined;
			self post_level();
			blind = 0;
			self.goalradius = 20;
			self setgoalnode (n);
			continue;
		}
		if (sees)
		{
			blind = 0;
			if (isdefined (self.node))
			{
				idle = 0;
				if (self.bulletsinclip < clip || post_off (p, foe) < 40)
					mute = 0;
				else
					mute++;
				clip = self.bulletsinclip;
				if (mute < 4)
					continue;
				println ("FE POST side ", self.fe, " ", post_off (p, foe));
				steep = 1;
				mute = 0;
				if (p.kind == "win")
				{
					self.fe_upright = 1;
					self allowedstances ("stand");
				}
				self.goalradius = 16;
				self setgoalpos (self.origin);
				self post_forget();
				continue;
			}
			idle++;
			if (idle < 3)
				continue;
			idle = 0;
			println ("FE POST wakes ", self.fe);
			self post_forget();
			self setgoalnode (n);
			wait (3);
			continue;
		}
		idle = 0;
		if (p.kind != "win" || !(isdefined (self.fe_stays) && self.fe_stays) && (!isdefined (foe) || distance (foe.origin, self.origin) > 700))
			continue;
		blind++;
		if (blind < 3)
			continue;
		blind = 0;
		f = anglestoforward ((0, p.yaw, 0));
		most = 0;
		for (i = 0; i < 12; i++)
		{
			side = 10 + 5 * (i - i % 2) / 2;
			if (i % 2)
				side = 0 - side;
			q = (p.org[0] - f[1] * side, p.org[1] + f[0] * side, self.origin[2]);
			// the barrel needs room beside the frame, not only his eye
			w = 0;
			for (k = -8; k < 9; k = k + 4)
				if (self post_clear (q + (0 - f[1] * k, f[0] * k, 0), foe))
					w++;
			if (w > most && self post_clear (q, foe) && self maymovetopoint (q))
			{
				most = w;
				aside = q;
			}
		}
		if (!isdefined (aside))
			continue;
		println ("FE POST aside ", self.fe, " ", aside, " ", most);
		// he fires over the sill only on his feet
		self.fe_upright = 1;
		self allowedstances ("stand");
		self.goalradius = 8;
		self setgoalpos (aside);
		for (t = 0; t < 15 && distance (self.origin, aside) > 9; t++)
			wait (0.1);
		self post_forget();
	}
}

in_list (list, p)
{
	for (i = 0; i < list.size; i++)
		if (list[i] == p)
			return true;
	return false;
}

// the free place nearest to him that nobody failed to reach lately
post_other (list, p)
{
	all = list;
	if (isdefined (self.fe_did) && self.fe_did.kind == "post" && isdefined (level.fe_posts[self.fe_did.a]))
		all = level.fe_posts[self.fe_did.a].all;
	best = undefined;
	far = 1000000;
	for (i = 0; i < all.size; i++)
	{
		if (all[i] == p || !post_free (all[i], self) || isdefined (all[i].shut) && gettime() - all[i].shut < 60000)
			continue;
		side = post_side (all[i]);
		if (side == "leaf")
			continue;
		d = distance (self.origin, all[i].org);
		if (side == "shut")
			d = d + 250;
		if (all[i].kind == "room")
			d = d + 300;
		// the planned places before those that are only for a change
		if (!in_list (list, all[i]))
			d = d + 500;
		// on his own floor first
		up = self.origin[2] - all[i].org[2];
		if (up > 70 || up < -70)
			d = d + 400;
		if (d < far)
		{
			far = d;
			best = all[i];
		}
	}
	return best;
}

// nearest living enemy up to a distance, one he can see before all others
foe_near (range)
{
	if (self.team == "allies")
		all = getaiarray ("axis");
	else
	{
		all = getaiarray ("allies");
		if (!level.player.ignoreme)
			all[all.size] = level.player;
	}
	best = undefined;
	far = range;
	for (i = 0; i < all.size; i++)
	{
		if (!isalive (all[i]))
			continue;
		d = distance (self.origin, all[i].origin);
		if (d >= range)
			continue;
		if (!(self cansee (all[i])))
			d = d + range;
		if (!isdefined (best) || d < far)
		{
			best = all[i];
			far = d;
		}
	}
	return best;
}

// Where a place beside a door stands: "leaf" is behind the open leaf, where nobody sees or shoots through the door,
// "shut" beside a closed door, "open" beside an open or broken one, "" when no door is near it
post_side (p)
{
	if (p.kind != "door")
		return "";
	if (!isdefined (p.leaves))
	{
		p.leaves = [];
		list = getentarray ("fe_door", "script_noteworthy");
		for (i = 0; i < list.size; i++)
		{
			if (!isdefined (list[i].target) || !isdefined (level.fe_door[list[i].target]))
				continue;
			d = level.fe_door[list[i].target];
			if (isdefined (d.lid) || !isdefined (d.leaf) || positive (d.org[2] - p.org[2]) > 60 || distance ((d.org[0], d.org[1], 0), (p.org[0], p.org[1], 0)) > 110)
				continue;
			p.leaves[p.leaves.size] = list[i];
		}
	}
	return leaves_side (p.leaves, p.org);
}

leaves_side (list, org)
{
	how = "";
	for (i = 0; i < list.size; i++)
	{
		e = list[i];
		if (!isdefined (e))
			continue;
		if (isdefined (e.fe_gone))
		{
			how = "open";
			continue;
		}
		if (!isdefined (e.fe_open) || !e.fe_open)
		{
			if (how == "")
				how = "shut";
			continue;
		}
		how = "open";
		d = level.fe_door[e.target];
		turn = 95;
		if (isdefined (d.right))
			turn = -95;
		if (isdefined (e.fe_turned))
			turn = e.fe_turned;
		// the hinge, along the closed leaf and across it
		v = org - e.origin;
		along = v[0] * cos (d.leaf) + v[1] * sin (d.leaf);
		across = v[1] * cos (d.leaf) - v[0] * sin (d.leaf);
		if (along < 14 && across * sin (turn) > 0)
			return "leaf";
	}
	return how;
}

// the same list with the best places in front; what stands behind an open leaf goes last
post_order (list)
{
	out = [];
	for (k = 0; k < 5; k++)
		for (i = 0; i < list.size; i++)
		{
			r = 3;
			if (list[i].kind == "win" && isdefined (list[i].dark))
				r = 2;
			else if (list[i].kind == "win")
				r = 0;
			else if (list[i].kind == "door")
			{
				side = post_side (list[i]);
				r = 1;
				if (side == "shut")
					r = 2;
				else if (side == "leaf")
					r = 4;
			}
			if (r == k)
				out[out.size] = list[i];
		}
	return out;
}

post_free (p, me)
{
	if (level.fe_holes.size && over_hole (p.org))
		p.dark = 1;
	if (isdefined (p.dark))
		return false;
	return !isdefined (p.man) || p.man == me || !isalive (p.man) || !isdefined (p.man.fe_post) || p.man.fe_post != p;
}

// how good a place is against somebody: looks his way, sees him, is not far
post_worth (p, foe)
{
	v = vectornormalize ((foe.origin[0], foe.origin[1], 0) - (p.org[0], p.org[1], 0));
	f = anglestoforward ((0, p.yaw, 0));
	w = (f[0] * v[0] + f[1] * v[1]) * 2 - distance (self.origin, p.org) / 400;
	t = bullettrace (p.eye + (0, 0, 58), foe.origin + (0, 0, 50), false, undefined);
	if (t["fraction"] > 0.96)
		w = w + 3;
	return w;
}

// defends the house on the move: changes to the window or cover that looks at the enemy, goes at those who come close and returns
post_rove (list, o)
{
	self endon ("death");
	self endon ("fe_newtask");
	home = self.fe_post;
	home.man = self;
	g = undefined;
	if (isdefined (self.fe_did) && self.fe_did.kind == "post" && isdefined (level.fe_posts[self.fe_did.a]))
		g = level.fe_posts[self.fe_did.a];
	// 0: he changes his place only when he has to; otherwise about every so many seconds
	turn = 0;
	if (isdefined (self.fe_did) && isdefined (self.fe_did.turn))
		turn = self.fe_did.turn;
	blind = 0;
	at = gettime();
	since = gettime();
	came = since;
	self.goalradius = 40;
	while (1)
	{
		wait (1.2 + randomfloat (1.3));
		hold = 20000;
		if (turn > 0)
			hold = turn * (800 + randomint (400));
		// he has just made room for somebody else
		if (isdefined (self.fe_newhome))
		{
			home = self.fe_newhome;
			self.fe_newhome = undefined;
			since = gettime();
			came = since;
			continue;
		}
		// somebody closed the shutters before him or opened a door onto him: he looks for another place
		if (isdefined (home.dark) || post_side (home) == "leaf")
		{
			best = undefined;
			far = 1000000;
			all = list;
			if (isdefined (g))
				all = g.all;
			for (i = 0; i < all.size; i++)
				if (all[i] != home && post_free (all[i], self) && distance (self.origin, all[i].org) + 300 * (all[i].kind == "room") < far && post_side (all[i]) != "leaf")
				{
					far = distance (self.origin, all[i].org) + 300 * (all[i].kind == "room");
					best = all[i];
				}
			if (isdefined (best))
			{
				home = best;
				self.fe_post = home;
				home.man = self;
				println ("FE POST dark ", self.fe, " to ", home.kind);
				self post_go (home);
				since = gettime();
				continue;
			}
		}
		foe = self foe_near (3500);
		if (!isdefined (foe))
		{
			blind = 0;
			if (distance (self.origin, home.org) > 120)
				self post_go (home);
			continue;
		}
		// when needed only: he has somebody before his gun and nobody stands right behind him, so he stays
		if (!turn && isdefined (self.enemy) && isalive (self.enemy) && self cansee (self.enemy) && (foe == self.enemy || distance (self.origin, foe.origin) > 500))
		{
			blind = 0;
			self.fe_stuck = undefined;
			continue;
		}
		back = home.kind != "room" && distance (self.origin, home.org) < 70 && ahead (home.org, home.yaw, foe.origin) < 0 - 0.1;
		if (back)
			came = 0;
		// no shot of his hits: only after a good while does he look for another place
		stuck = isdefined (self.fe_stuck) && gettime() - since > hold;
		self.fe_stuck = undefined;
		if (stuck)
		{
			back = true;
			came = 0;
		}
		if (self cansee (foe) && !back)
		{
			blind = 0;
			// he shoots from here; now and then he changes his place
			if (!turn || gettime() - since < hold)
				continue;
		}
		else
			blind++;
		// an enemy out of sight for a moment is no need yet: about 15 seconds without one are
		if (!turn && blind && !back && blind < 8)
			continue;
		// there is a fight and he sees nothing from here: to a place that does
		if (blind && isdefined (g))
		{
			if (!back && isdefined (home.seen[self.team]) && gettime() - home.seen[self.team] < 3500 && blind < 5)
				continue;
			// just arrived: he looks around first
			if (!back && gettime() - came < hold || back && gettime() - since < 8000)
				continue;
			best = self post_best (g, home);
			if (isdefined (best))
			{
				home = best;
				self.fe_post = home;
				home.man = self;
				since = gettime();
				println ("FE POST fights ", self.fe, " ", home.kind, " ", home.fl, " ", home.org, " why back ", back, " stuck ", stuck, " blind ", blind, " after ", gettime() - at);
				at = gettime();
				self post_go (home);
				came = gettime();
				blind = 0;
				continue;
			}
		}
		if (blind == 1 || blind && !back && gettime() - since < hold)
			continue;
		best = undefined;
		top = -100;
		if (!blind)
			top = 1;
		for (i = 0; i < list.size; i++)
		{
			if (list[i] == home || !post_free (list[i], self))
				continue;
			if (post_side (list[i]) == "leaf")
				continue;
			w = self post_worth (list[i], foe);
			if (list[i].kind == "win")
				w = w + 0.5;
			if (w > top)
			{
				top = w;
				best = list[i];
			}
		}
		since = gettime();
		if (isdefined (best) && top > 1)
		{
			home = best;
			self.fe_post = home;
			home.man = self;
			println ("FE POST moves ", self.fe, " ", home.name, " why back ", back, " stuck ", stuck, " blind ", blind, " after ", gettime() - at);
			at = gettime();
			self post_go (home);
			blind = 0;
			continue;
		}
		// no place sees him: to the free one nearest to him, never out of the house
		if (blind >= 3)
		{
			best = undefined;
			far = distance (home.org, foe.origin) - 60;
			for (i = 0; i < list.size; i++)
			{
				if (list[i] == home || !post_free (list[i], self) || distance (list[i].org, foe.origin) >= far)
					continue;
				far = distance (list[i].org, foe.origin);
				best = list[i];
			}
			blind = 0;
			if (isdefined (best))
			{
				home = best;
				self.fe_post = home;
				home.man = self;
				println ("FE POST nearer ", self.fe, " ", home.name, " why back ", back, " stuck ", stuck, " blind ", blind, " after ", gettime() - at);
				at = gettime();
				self post_go (home);
			}
		}
	}
}

// Whoever sees an enemy stops and shoots, also when he has been sent somewhere. On his way he then holds his fire for a moment and runs on
// the door by which men who are all outside will get into a house that has no open one; undefined: there is a way in
shut_gate (o, men, dr)
{
	if (isdefined (level.fe_walk[o]) || isdefined (level.fe_zone[o]))
		return undefined;
	list = door_list (o);
	gate = undefined;
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i].target) || !isdefined (level.fe_door[list[i].target]))
			continue;
		d = level.fe_door[list[i].target];
		if (!isdefined (d.inn))
			continue;
		if (isdefined (list[i].fe_gone) || isdefined (list[i].fe_open) && list[i].fe_open)
			return undefined;
		k = list[i] door_kind();
		kept = isdefined (level.fe_kept[list[i].target]);
		if (k != "locked" && k != "bomb" && !kept)
			return undefined;
		for (m = 0; m < men.size; m++)
		{
			v = men[m].origin - d.bc;
			if (positive (v[0] * d.bx[0] + v[1] * d.bx[1]) < d.bw && positive (v[1] * d.bx[0] - v[0] * d.bx[1]) < d.bl)
				return undefined;
		}
		if (kept)
			gate = list[i];
	}
	if (dr != "")
	{
		list = door_list (dr);
		if (list.size && isdefined (list[0].target) && isdefined (level.fe_door[list[0].target]) && isdefined (level.fe_door[list[0].target].inn))
			return list[0];
	}
	return gate;
}

gate_open (e)
{
	return !isdefined (e) || isdefined (e.fe_gone) || isdefined (e.fe_open) && e.fe_open;
}

// the door is still to be broken in: he waits near it instead of giving his place up
gate_wait()
{
	e = self.fe_gate;
	d = level.fe_door[e.target];
	spot = d.org - (d.inn[0] * 130, d.inn[1] * 130, 0);
	side = randomint (160) - 80;
	spot = spot + (d.inn[1] * side, 0 - d.inn[0] * side, 0);
	since = gettime();
	while (!gate_open (e) && gettime() - since < 120000)
	{
		if (!isdefined (self.fe_halt))
		{
			self.goalradius = 110;
			self setgoalpos (spot);
		}
		wait (0.4);
	}
	self.fe_gate = undefined;
	wait (0.3 + randomfloat (0.9));
	println ("FE POST gate ", self.fe, " after ", gettime() - since);
	self.goalradius = 20;
	n = getnode (self.fe_post.name, "targetname");
	if (isdefined (n))
		self setgoalnode (n);
	else
		self setgoalpos (self.fe_post.org);
}

// whoever broke the door in, the first man or the one who took over from him, goes in and takes a place
kick_join (e, q, guy, men)
{
	men[men.size] = guy;
	for (t = 0; t < 1300 && !gate_open (e); t++)
		wait (0.1);
	d = level.fe_door[e.target];
	for (t = 0; t < 100 && isdefined (d.kicking); t++)
		wait (0.1);
	wait (0.1);
	for (t = 0; t < 30; t++)
	{
		for (i = 0; i < men.size; i++)
			if (isalive (men[i]) && isdefined (men[i].fe_kicked))
			{
				men[i].fe_kicked = undefined;
				println ("FE POST door man in ", men[i].fe);
				men[i] thread post_again (q);
			}
		wait (0.1);
	}
}

// on his way to his place he stops for every enemy he sees, fights, and goes on when it is quiet
press_stop (o)
{
	self endon ("death");
	self endon ("fe_newtask");
	while (!isdefined (self.fe_post) || distance (self.origin, self.fe_post.org) > 90)
	{
		wait (0.3);
		if (!isdefined (self.enemy) || !isalive (self.enemy) || !(self cansee (self.enemy)))
			continue;
		println ("FE PRESS stops ", self.fe, " ", self.origin);
		self.fe_halt = 1;
		quiet = gettime();
		while (gettime() - quiet < 3000)
		{
			self.goalradius = 120;
			self setgoalpos (self.origin);
			if (isdefined (self.enemy) && isalive (self.enemy) && self cansee (self.enemy))
				quiet = gettime();
			wait (0.4);
		}
		println ("FE PRESS goes on ", self.fe);
		// the doors may be shut again by now
		one = [];
		one[0] = self;
		self.fe_way = 1;
		if (isdefined (o))
			level thread post_doors (o, one);
		if (isdefined (self.fe_post))
		{
			self.goalradius = 20;
			self setgoalpos (self.fe_post.org);
		}
		self.fe_halt = undefined;
	}
}

// how: undefined: he runs on as soon as something stops him; "fire": he shoots for a while first; "calm": not a shot before he is there
push_on (how)
{
	self notify ("fe_push");
	self endon ("fe_push");
	self endon ("death");
	self endon ("fe_newtask");
	if (!isdefined (self.fe_fled))
	{
		self.fe_washid = self.ignoreme;
		self.fe_fled = 1;
	}
	self.suppressionwait = 0;
	self.fe_pushing = 1;
	since = gettime();
	old = self.origin;
	still = 0;
	calm = 0;
	first = 2;
	rest = 3500;
	if (isdefined (how) && how == "fire")
	{
		first = 7;
		rest = 2500;
	}
	hold = isdefined (how) && how == "calm";
	if (hold)
	{
		println ("FE PRESS calm ", self.fe);
		self.pacifist = true;
	}
	while (gettime() - since < 40000)
	{
		wait (0.4);
		if (!isdefined (self.fe_post) && !isdefined (self.fe_covmine))
			break;
		// the player stands in the doorway: he is pushed aside, or the whole squad stays outside
		self pushplayer (isdefined (self.fe_shoves) || distance (self.origin, level.player.origin) < 110);
		if (isdefined (self.fe_covmine))
			to = self.fe_covmine.origin;
		else
			to = self.fe_post.org;
		if (distance (self.origin, to) < 64)
			break;
		if (isdefined (self.fe_gate) && isdefined (self.fe_gate.target) && distance (self.origin, level.fe_door[self.fe_gate.target].org) < 260)
			break;
		if (distance (self.origin, old) < 8)
			still++;
		else
			still = 0;
		old = self.origin;
		if (still >= first)
		{
			if (!calm)
				println ("FE PUSH ", self.fe, " ", distance (self.origin, to));
			self.pacifist = true;
			calm = gettime() + rest;
			if (still >= first + 4)
				self.ignoreme = true;
			// it is no enemy that holds him
			if (still >= first + 12)
			{
				self.fe_nopush = 1;
				break;
			}
		}
		else if (calm && gettime() > calm)
		{
			if (!hold)
				self.pacifist = self.fe_unit.calm;
			self.ignoreme = self.fe_washid;
			calm = 0;
		}
	}
	self.pacifist = self.fe_unit.calm;
	self fled();
}

post_go (p)
{
	self thread push_on();
	self.goalradius = 40;
	n = undefined;
	if (p.name != "")
		n = getnode (p.name, "targetname");
	if (isdefined (n))
		self setgoalnode (n);
	else
		self setgoalpos (p.org);
	still = 0;
	old = self.origin;
	for (t = 0; t < 40 && distance (self.origin, p.org) > 60; t++)
	{
		wait (0.5);
		if (distance (self.origin, old) < 8)
			still++;
		else
			still = 0;
		old = self.origin;
		if (still >= 6)
			break;
	}
	self.goalradius = 40;
	if (distance (self.origin, p.org) > 60)
		self post_here (p);
}

// the way there is shut, or somebody to shoot at holds him up: with a goal he cannot reach a man just stands, so he fights from where he is
post_here (p)
{
	p.shut = gettime();
	println ("FE POST here ", self.fe, " ", p.kind, " ", p.fl, " ", distance (self.origin, p.org));
	self setgoalpos (self.origin);
}

// the nearest one who is not immortal; if all are, simply the nearest
gun_choice (men, org, id)
{
	best = -1;
	far = 1000000;
	if (!isdefined (id))
		id = "";
	rest = not_own (men, id);
	for (i = 0; i < rest.size; i++)
		if (!isdefined (men[rest[i]].magic_bullet_shield) && distance (men[rest[i]].origin, org) < far)
		{
			far = distance (men[rest[i]].origin, org);
			best = rest[i];
		}
	if (best < 0)
		best = near_free (men, org, id);
	return best;
}

// somebody of the group is always at the gun, as long as one lives and nobody gave them another task
gun_keep (m, mark, guy, all, relief, o)
{
	while (1)
	{
		guy.fe_post = undefined;
		guy.fe_way = undefined;
		guy notify ("fe_newtask");
		guy.fe_gar = mark;
		guy thread man_gun (m);
		while (isalive (guy) && isdefined (guy.fe_gar) && guy.fe_gar == mark)
			wait (0.3);
		if (isalive (guy) || !relief)
			return;
		wait (1 + randomfloat (1));
		free = [];
		for (i = 0; i < all.size; i++)
			if (isalive (all[i]) && isdefined (all[i].fe_gar) && all[i].fe_gar == mark)
				free[free.size] = all[i];
		g = getent ("fe_" + m, "targetname");
		if (!free.size || !isdefined (g))
			return;
		pid = "";
		if (isdefined (guy) && isdefined (guy.fe_did) && isdefined (guy.fe_did.a))
			pid = guy.fe_did.a;
		guy = free[gun_choice (free, g.origin, pid)];
		one = [];
		one[0] = guy;
		level thread gun_way (o, one);
		println ("FE POST gun ", guy.fe, " takes over");
	}
}

gun_way (o, one)
{
	wait (0.05);
	one[0].fe_way = 1;
	post_doors (o, one);
}

man_gun_run (m)
{
	self endon ("death");
	self man_gun (m);
	self.fe_manned = 1;
}

newtask_soft (who)
{
	if (self != who)
		self newtask();
}

man_gun (m)
{
	self endon ("death");
	g = getent ("fe_" + m, "targetname");
	if (!isdefined (g))
		return;
	level.fe_gunner[m] = self;
	if (!isdefined (g.fe_watched))
	{
		g.fe_watched = 1;
		g thread gun_quiet (m);
	}
	g gun_bursts (m);
	self.fe_guntok = m;
	self thread gun_drop();
	self gun_mount (g, m);
	self thread gun_stay (g, m);
}

// The game lets a gun go on firing when its man is shot in the middle of a burst. Nobody at it: it falls silent
gun_quiet (m)
{
	manned = 0;
	while (isdefined (self))
	{
		wait (0.1);
		if (!isdefined (self))
			return;
		g = level.fe_gunner[m];
		if (isdefined (g) && isalive (g) && isdefined (g getturret()))
		{
			if (g at_gun (self))
			{
				manned = 1;
				continue;
			}
			g stopuseturret();
			manned = 1;
		}
		if (manned)
			println ("FE MG silent ", m);
		// the player may stand at it himself: then only the end of the old burst counts
		if (manned || self isfiringturret() && distance (level.player.origin, self.origin) > 130)
		{
			self stopfiring();
			self setmode ("manual");
			// ends the burst that is still running
			self notify ("turretstatechange");
			// only in this mode the game lets the butt of an empty gun sink, as in its own missions
			wait (0.2);
			if (!isdefined (self))
				return;
			if (!isdefined (self.fe_absent))
				self setmode ("auto_ai");
		}
		manned = 0;
	}
}

// how long the gun fires and rests; without a wish the game does it its own way.
// The gunner reads these four when he takes the gun, and the most has to be more than the least
gun_bursts (m)
{
	b = level.fe_mgb[m];
	if (!isdefined (b))
		return;
	self.script_burst_min = b.a;
	self.script_burst_max = b.b;
	self.script_delay_min = b.c;
	self.script_delay_max = b.d;
	if (b.b < b.a + 0.05)
		self.script_burst_max = b.a + 0.05;
	if (b.d < b.c + 0.05)
		self.script_delay_max = b.c + 0.05;
}

// a fine setting of a machine gun changed on the way
a_mgtune (m, k, a, b)
{
	g = getent ("fe_" + m, "targetname");
	if (!isdefined (g))
		return;
	if (k == "acc")
		g setturretaccuracy (a * 0.01);
	else if (k == "conv")
		g.convergencetime = a;
	else if (k == "range")
		g.maxrange = a;
	else if (k == "burst" || k == "rest")
	{
		q = spawnstruct();
		q.a = 0.5;
		q.b = 2;
		q.c = 0.1;
		q.d = 0.6;
		if (isdefined (level.fe_mgb[m]))
			q = level.fe_mgb[m];
		if (k == "burst")
		{
			q.a = a;
			q.b = b;
		}
		else
		{
			q.c = a;
			q.d = b;
		}
		level.fe_mgb[m] = q;
		g gun_bursts (m);
		// he lets go and takes it again at once: only then he reads them
		man = level.fe_gunner[m];
		if (isdefined (man) && isalive (man) && isdefined (man getturret()) && man getturret() == g)
		{
			man stopuseturret();
			wait (0.1);
			if (isdefined (g) && isalive (man) && man gun_mine (m))
				man thread gun_mount (g, m);
		}
	}
	println ("FE MGTUNE ", m, " ", k, " ", a);
}

a_vtune (v, k, n)
{
	veh_ready (v);
	list = self ents (v);
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i].fe_v))
			continue;
		if (k == "rate")
			list[i].fe_v.rate = n;
		else if (k == "miss")
			list[i].fe_v.miss = n;
		else if (k == "pull")
			list[i].fe_v.pull = n;
		else if (k == "mgacc")
		{
			list[i].fe_v.mgacc = n * 0.01;
			if (isdefined (list[i].mgturret))
				list[i].mgturret setturretaccuracy (n * 0.01);
		}
	}
	println ("FE VTUNE ", v, " ", k, " ", n);
}

// another task ends his duty at the gun
gun_drop()
{
	self notify ("fe_gundrop");
	self endon ("fe_gundrop");
	self endon ("death");
	self waittill ("fe_newtask");
	self.fe_guntok = undefined;
}

at_gun (g)
{
	z = g.origin[2] - self.origin[2];
	return (distance ((self.origin[0], self.origin[1], 0), (g.origin[0], g.origin[1], 0)) < 130 && z > -40 && z < 110);
}

clear_line (a, b)
{
	tr = bullettrace (a + (0, 0, 50), (b[0], b[1], a[2] + 50), false, undefined);
	return tr["fraction"] == 1;
}

jump_to (p)
{
	s = spawn ("script_origin", self.origin);
	self linkto (s);
	s moveto (p, 0.05);
	wait (0.15);
	if (isdefined (self))
		self unlink();
	s delete();
}

last_steps (p, d)
{
	s = spawn ("script_origin", self.origin);
	self linkto (s);
	sec = d / 150;
	if (sec < 0.1)
		sec = 0.1;
	z = p[2] + 1;
	if (z - self.origin[2] > 40 || self.origin[2] - z > 40)
		z = self.origin[2];
	s moveto ((p[0], p[1], z), sec);
	wait (sec + 0.05);
	if (isdefined (self))
		self unlink();
	s delete();
	println ("FE MG steps ", d);
}

// the path point number n around a gun, the nearest first
gun_node (g, back, n)
{
	last = -1;
	best = back;
	all = all_nodes();
	for (k = 0; k < n; k++)
	{
		near = 130;
		found = false;
		for (i = 0; i < all.size; i++)
		{
			o = all[i].origin;
			z = g.origin[2] - o[2];
			d = distance ((o[0], o[1], 0), (back[0], back[1], 0));
			if (z < -10 || z > 90 || d <= last || d >= near)
				continue;
			near = d;
			spot = o;
			found = true;
		}
		if (!found)
			return best;
		last = near;
		best = spot;
	}
	return best;
}

// is the gun in the hands of a living man, or is he on his way to it; those who get a new order do not count
gun_held (m, men)
{
	guy = level.fe_gunner[m];
	if (!isdefined (guy) || !isalive (guy) || !(guy gun_mine (m)))
		return false;
	for (i = 0; i < men.size; i++)
		if (men[i] == guy)
			return false;
	return true;
}

// waits beside a gun of others until nobody is left for it
gun_next (m, mark, all, o, id)
{
	none = [];
	free = 0;
	while (1)
	{
		wait (0.8 + randomfloat (0.5));
		men = [];
		for (i = 0; i < all.size; i++)
			if (isalive (all[i]) && isdefined (all[i].fe_gar) && all[i].fe_gar == mark)
				men[men.size] = all[i];
		g = getent ("fe_" + m, "targetname");
		if (!men.size || !isdefined (g))
			return;
		if (gun_held (m, none))
			free = 0;
		else
			free++;
		// the comrades of the dead man come first
		if (free < 5)
			continue;
		guy = men[gun_choice (men, g.origin, id)];
		println ("FE POST gun ", guy.fe, " follows");
		one = [];
		one[0] = guy;
		level thread gun_way (o, one);
		level thread gun_keep (m, mark, guy, all, 1, o);
		return;
	}
}

gun_mine (m) { return isdefined (self.fe_guntok) && self.fe_guntok == m; }

// A man who sees an enemy on his way stops and fights with the pistol. So he does not look at anybody until he has the
// gun, and he tries again until it is really in his hands
gun_mount (g, m)
{
	self endon ("death");
	f = anglestoforward (g.angles);
	back = g.origin - (f[0] * 40, f[1] * 40, 0);
	// on the floor the gun stands on, not below it
	tr = bullettrace (back + (0, 0, 10), back - (0, 0, 90), false, undefined);
	if (tr["fraction"] < 1)
		back = tr["position"];
	// the gun is in a house and he comes from outside or from another room: the doors on his way open
	if (isdefined (level.fe_gunhouse[m]) && !isdefined (self.fe_gar) && !(self at_gun (g)))
	{
		self.fe_way = 1;
		one = [];
		one[0] = self;
		level thread post_doors (level.fe_gunhouse[m], one);
	}
	// the gun is not there yet: he waits at the place, and what comes next in the scenario goes on
	if (isdefined (g.fe_absent))
	{
		self.goalradius = 16;
		self setgoalpos (back);
		self arrive (back);
		self.fe_manned = 1;
		while (isdefined (g) && isdefined (g.fe_absent) && self gun_mine (m))
			wait (0.1);
	}
	moved = 0;
	for (t = 0; t < 8 && isdefined (g) && self gun_mine (m); t++)
	{
		was = self.origin;
		self.pacifist = true;
		self.goalradius = 16;
		// nobody can walk straight to that spot: the path points around the gun will do, one after the other
		spot = back;
		if (t > 0)
			spot = gun_node (g, back, t);
		self setgoalpos (spot);
		self arrive (spot);
		if (!isdefined (g) || !(self gun_mine (m)))
			return;
		d = distance ((self.origin[0], self.origin[1], 0), (back[0], back[1], 0));
		// born where no way leads out: as long as nobody looks he starts again from another place
		if (d > 300 && moved < 5 && distance (was, self.origin) < 16 && isdefined (self.fe_unit) && !player_sees (self.origin + (0, 0, 40), 6000))
		{
			org = self.fe_unit hidden_node (g.origin, 200);
			if (isdefined (org))
			{
				moved++;
				t = -1;
				self jump_to (org);
				println ("FE MG elsewhere ", self.fe, " ", org);
				continue;
			}
		}
		// in the same room, but furniture or a missing path point keeps him a few steps away: those are taken for him
		if (d > 14 && (d < 90 || t > 0 && d < 190) && self.origin[2] < g.origin[2] && g.origin[2] - self.origin[2] < 70 && clear_line (self.origin, back))
			self last_steps (back, d);
		// the game lets a man fire a gun from the other end of the map: only somebody who stands at it gets it
		if (!(self at_gun (g)))
		{
			println ("FE MG far ", self.fe, " ", m, " d ", d, " at ", self.origin);
			wait (0.5);
			continue;
		}
		g setmode ("auto_ai");
		self useturret (g);
		wait (0.5);
		if (isdefined (self getturret()))
			break;
		println ("FE MG again ", self.fe, " ", m, " d ", d);
	}
	if (!(self gun_mine (m)))
		return;
	self.fe_way = undefined;
	self.pacifist = isdefined (self.fe_unit) && self.fe_unit.calm;
	if (isdefined (self getturret()))
		println ("FE MG ", self.fe, " ", m);
	else
		println ("FE MG not reached ", self.fe, " ", m);
}

// hit or driven off he goes back to it, unless an enemy stands before him
gun_stay (g, m)
{
	self endon ("death");
	while (isdefined (g) && self gun_mine (m))
	{
		wait (1);
		if (!isdefined (g) || !(self gun_mine (m)) || isdefined (self getturret()))
			continue;
		// whoever comes near, his place is at the gun
		wait (0.3);
		if (isdefined (g) && self gun_mine (m) && !isdefined (self getturret()))
			self gun_mount (g, m);
	}
}

// The scripts of the game still work with a gun for a moment after its man has left it or died: a gun that is deleted at
// once ends the mission with an error. So it is out of sight first and deleted when nobody holds it any more
gun_away()
{
	self.fe_absent = 1;
	self.targetname = "fe_gone";
	self stopfiring();
	self setmode ("manual");
	self maketurretunusable();
	self hide();
	self notify ("turretstatechange");
	men = getaiarray ("axis", "allies");
	for (i = 0; i < men.size; i++)
	{
		if (!isalive (men[i]))
			continue;
		t = men[i] getturret();
		if (isdefined (t) && t == self)
			men[i] stopuseturret();
	}
	wait (0.1);
	self notify ("turretstatechange");
	wait (1.5);
	if (isdefined (self))
		self delete();
}

// the gun is gone for good; who: "gun" its man dies too, "near" everybody beside it, "none" he lives
mg_down (m, who)
{
	g = getent ("fe_" + m, "targetname");
	if (!isdefined (g))
		return;
	org = g.origin;
	playfx (level._effect["fe_boom"], org);
	o = spawn ("script_origin", org);
	o playsound ("fe_snd_boom");
	o thread late_remove();
	guy = level.fe_gunner[m];
	if (isdefined (guy) && isalive (guy) && guy gun_mine (m))
	{
		at = guy at_gun (g);
		if (isdefined (guy getturret()))
			guy stopuseturret();
		guy.fe_guntok = undefined;
		guy.pacifist = isdefined (guy.fe_unit) && guy.fe_unit.calm;
		guy.goalradius = 350;
		if (at && who != "none")
			guy blown_dead (org);
	}
	level.fe_gungone[m] = 1;
	g thread gun_away();
	if (who == "near")
		near_dead (org);
	println ("FE MG destroyed ", m, " ", who);
}

// what a shot or a blast leaves behind. from: where the shot came from
a_ruin (p, key) { self ruin_go (p, key, undefined); }

ruin_go (p, key, from)
{
	if (!isdefined (level.fe_ruin[key]))
		return;
	r = level.fe_ruin[key];
	m = r.m;
	if (m == "" && !isdefined (level.fe_brk[p]))
	{
		g = getent ("fe_" + p, "targetname");
		if (isdefined (g) && g.classname == "misc_mg42")
			m = p;
	}
	// the place in the room, not in the wall
	if (m != "" && isdefined (getent ("fe_" + m, "targetname")))
	{
		g = getent ("fe_" + m, "targetname");
		f = anglestoforward (g.angles);
		spot = g.origin - (f[0] * 50, f[1] * 50, 0);
	}
	else if (isdefined (level.fe_brk[p]))
	{
		b = level.fe_brk[p];
		side = -1;
		if (isdefined (from) && b.n0[0] * (from[0] - b.org[0]) + b.n0[1] * (from[1] - b.org[1]) < 0)
			side = 1;
		spot = b.org + (b.n0[0] * side * 60, b.n0[1] * side * 60, 0);
	}
	else
		spot = self place (p) + (0, 0, 20);
	if (r.kz != "" && isdefined (level.fe_zone[r.kz]))
		ruin_kill (level.fe_zone[r.kz], r, spot);
	if (m != "")
		mg_down (m, r.die);
	for (i = 0; i < r.gone.size; i++)
		self a_toggle (r.gone[i], 0);
	floor = ruin_floor (spot);
	heap = getent ("fe_ruin_" + key, "targetname");
	if (isdefined (heap))
	{
		heap.origin = floor;
		heap show();
		playfx (level._effect["fe_dust"], floor + (0, 0, 30));
	}
	if (r.fire != "" && !isdefined (r.burns))
	{
		r.burns = 1;
		for (i = 0; i < r.fn; i++)
		{
			at = floor;
			if (i > 0)
			{
				a = i * 110 + randomint (40);
				at = spot + (cos (a) * 70, sin (a) * 70, 0);
				t = bullettrace (spot, at, false, undefined);
				at = ruin_floor (spot + maps\_utility::vectormultiply (at - spot, t["fraction"] * 0.8));
			}
			level thread ruin_fire (r, at);
		}
		o = spawn ("script_origin", floor + (0, 0, 20));
		o playloopsound ("fe_snd_fire");
	}
	println ("FE RUIN ", key, " at ", floor, " gone ", r.gone.size, " fires ", r.fn);
}

// a bomb on a house, the way pathfinder does it: the wall breaks out, the floor behind catches fire bit by bit, smoke rises
a_raid (p, key, fall, brks, chars, r, dmg, smoke, pops)
{
	org = self place (p);
	if (fall)
		bomb_fall (org);
	boom (org, r, dmg);
	println ("FE RAID ", p, " breaks ", brks.size, " burns ", chars.size);
	if (isdefined (level.fe_brk[p]))
		brk_down (p, undefined);
	for (i = 0; i < brks.size; i++)
		if (isdefined (level.fe_brk[brks[i]]))
			brk_down (brks[i], undefined);
	if (key != "")
		self ruin_go (p, key, undefined);
	// the nearest one catches fire first
	left = [];
	for (i = 0; i < chars.size; i++)
		if (isdefined (level.fe_char[chars[i]]))
			left[left.size] = chars[i];
	n = left.size;
	for (k = 0; k < n; k++)
	{
		best = 0;
		for (i = 1; i < left.size; i++)
			if (distance (level.fe_char[left[i]].org, org) < distance (level.fe_char[left[best]].org, org))
				best = i;
		c = level.fe_char[left[best]];
		c.from = org;
		level thread char_burn (left[best]);
		if (pops)
			level thread char_pops (c, 1.5 + k * 1.3);
		next = [];
		for (i = 0; i < left.size; i++)
			if (i != best)
				next[next.size] = left[i];
		left = next;
		wait (0.1);
	}
	if (smoke)
		level thread raid_smoke (org);
}

raid_smoke (org)
{
	wait (1.4);
	for (i = 0; i < 400; i++)
	{
		if (distance (level.player.origin, org) < 7000)
			playfx (level._effect["smoke/windowsmoke_col1"], org + (0, 0, 40));
		wait (0.4);
	}
}

// things in the burning rooms go off, without harm to anybody
char_pops (c, late)
{
	wait (late);
	for (i = 0; i < 2; i++)
	{
		at = c.org;
		if (c.at.size)
			at = c.at[randomint (c.at.size)];
		playfx (level._effect["fe_boom"], at + (0, 0, 10));
		o = spawn ("script_origin", at);
		o playsound ("fe_snd_boom");
		o thread late_remove();
		earthquake (0.2, 0.8, at, 1200);
		wait (1.5 + randomfloat (3));
	}
}

a_char (o) { level thread char_burn (o); }

char_burn (id)
{
	c = level.fe_char[id];
	if (!isdefined (c) || isdefined (c.burns))
		return;
	c.burns = 1;
	list = getentarray ("fe_" + id, "targetname");
	for (i = 0; i < list.size; i++)
	{
		list[i].fe_hidden = undefined;
		list[i] show();
		list[i] notsolid();
	}
	println ("FE CHAR ", id, " burns, fires ", c.at.size, " sheets ", list.size);
	if (!c.at.size)
	{
		if (c.kill)
			radiusdamage (c.org + (0, 0, 10), 100, 1000, 1000);
		return;
	}
	o = spawn ("script_origin", c.org);
	o playloopsound ("fe_snd_fire");
	// along the floor, away from the bomb
	done = [];
	for (k = 0; k < c.at.size; k++)
	{
		best = -1;
		for (i = 0; i < c.at.size; i++)
		{
			if (isdefined (done[i]))
				continue;
			if (best < 0 || isdefined (c.from) && distance (c.at[i], c.from) < distance (c.at[best], c.from))
				best = i;
		}
		done[best] = 1;
		if (c.kill)
			radiusdamage (c.at[best] + (0, 0, 10), 100, 1000, 1000);
		level thread char_fire (c, c.at[best]);
		wait (0.1);
	}
	if (c.sec <= 0)
		return;
	wait (c.sec);
	c.out = 1;
	o stoploopsound();
	wait (0.2);
	o delete();
	println ("FE CHAR ", id, " out");
}

char_fire (c, at)
{
	while (!isdefined (c.out))
	{
		if (distance (level.player.origin, at) < 7000)
			playfx (level._effect[c.fx], at);
		wait (c.every);
	}
}

ruin_floor (p)
{
	t = bullettrace (p + (0, 0, 10), p - (0, 0, 260), false, undefined);
	return t["position"];
}

ruin_fire (r, at)
{
	while (1)
	{
		if (distance (level.player.origin, at) < 7000)
			playfx (level._effect[r.fire], at);
		wait (r.fsec);
	}
}

// whoever stands in the small area at that moment
ruin_kill (z, r, org)
{
	if (r.kmen || r.kall)
	{
		men = getaiarray ("axis", "allies");
		for (i = 0; i < men.size; i++)
			if (isalive (men[i]) && inside (men[i].origin, z))
			{
				if (r.kall && isdefined (men[i].magic_bullet_shield))
				{
					men[i] notify ("stop magic bullet shield");
					men[i].magic_bullet_shield = undefined;
				}
				men[i] blown_dead (org);
			}
	}
	if (r.kall)
	{
		for (i = 0; i < r.guns.size; i++)
			mg_down (r.guns[i], "gun");
		cars = getentarray ("script_vehicle", "classname");
		for (i = 0; i < cars.size; i++)
			if (isdefined (cars[i].fe_v) && !cars[i].fe_v.lost && inside (cars[i].origin, z))
			{
				cars[i].fe_v.god = 0;
				cars[i].health = 1;
				radiusdamage (cars[i].origin + (0, 0, 40), 60, 5000, 5000);
				cars[i] thread force_dead();
			}
	}
	if ((r.kme || r.kall) && inside (level.player.origin, z))
	{
		println ("FE RUIN player dies");
		level.player dodamage (level.player.health * 20 + 2000, org);
	}
}

// a man made immortal stays alive
blown_dead (org)
{
	if (isdefined (self.magic_bullet_shield))
	{
		println ("FE MG man is immortal ", self.fe);
		return;
	}
	self.allowdeath = 1;
	println ("FE MG man dies ", self.fe);
	self dodamage (self.health + 50, org);
}

near_dead (org)
{
	men = getaiarray ("axis", "allies");
	for (i = 0; i < men.size; i++)
	{
		z = men[i].origin[2] - org[2];
		if (isalive (men[i]) && z > -110 && z < 80 && distance ((men[i].origin[0], men[i].origin[1], 0), (org[0], org[1], 0)) < 170)
			men[i] blown_dead (org);
	}
}

// a gun nobody sees or uses until it is brought
gun_hide (m)
{
	g = getent ("fe_" + m, "targetname");
	if (!isdefined (g) || isdefined (g.fe_absent))
		return;
	g.fe_absent = 1;
	guy = level.fe_gunner[m];
	if (isdefined (guy) && isalive (guy) && isdefined (guy.fe_guntok) && guy.fe_guntok == m)
	{
		if (isdefined (guy getturret()))
			guy stopuseturret();
		guy what_then ("stay", "");
	}
	g setmode ("manual");
	g maketurretunusable();
	g hide();
	println ("FE MG hidden ", m);
}

gun_show (m)
{
	g = getent ("fe_" + m, "targetname");
	if (!isdefined (g) || !isdefined (g.fe_absent))
		return;
	g.fe_absent = undefined;
	g setmode ("auto_ai");
	g show();
	g maketurretusable();
	println ("FE MG appears ", m, " ", gettime());
}

a_mgshow (m, on)
{
	if (on)
		gun_show (m);
	else
		gun_hide (m);
}

mg_nest (id)
{
	m = level.fe_mg[id];
	g = getent ("fe_" + id, "targetname");
	if (!isdefined (g) || !isdefined (level.fe_u[id]))
		return;
	u = level.fe_u[id];
	u.came = 1;
	u.nestend = undefined;
	while (isdefined (m.called) && !isdefined (u.nestgo))
		wait (0.05);
	// a gun that is not there yet: its man comes when it is, from his own place or from one nobody sees
	if (isdefined (g.fe_absent))
	{
		while (isdefined (g) && isdefined (g.fe_absent))
			wait (0.05);
		wait (m.late);
		if (!isdefined (g))
			return;
		if (!m.from)
		{
			org = u hidden_node (g.origin, 200);
			if (isdefined (org))
				u.sp[0].origin = org;
		}
	}
	left = m.refill + 1;
	while (left > 0)
	{
		if (left <= m.refill)
		{
			wait (m.gap);
			while (player_sees (u.sp[0].origin + (0, 0, 40), 6000) || distance (level.player.origin, u.sp[0].origin) < 300)
				wait (1);
		}
		while (left <= m.refill && u.wavesoff)
			wait (0.5);
		if (isdefined (level.fe_gungone[id]))
		{
			// nobody comes to a gun that is gone: his group does not wait for him
			u.waves = 0;
			return;
		}
		left--;
		u.waves = left;
		guy = u spawn_one (u.sp[0]);
		if (!isdefined (guy))
			continue;
		guy thread man_gun (id);
		guy waittill ("death");
	}
	u.nestend = 1;
}

a_anim (u, an, sec)
{
	a = level.fe_anim[an];
	list = self men_of (u);
	if (!isdefined (a) || !list.size)
		return;
	for (i = 0; i < list.size; i++)
		list[i] thread play_anim (a, sec);
	who = list[0];
	who thread anim_guard (sec);
	who waittill ("fe_animend");
}

anim_guard (sec)
{
	self waittill ("death");
	if (isdefined (self))
		self notify ("fe_animend");
}

// the marks inside an animation: which hand holds the gun, steps, falls, shots
hear (flag)
{
	self notify ("fe_hear");
	self endon ("fe_hear");
	self endon ("death");
	self animscripts\shared::DoNoteTracks (flag, ::own_note);
}

own_note (note)
{
	if (note == "fire" && isdefined (self.fe_bang))
	{
		playfxontag (level._effect["fe_pistol"], self, "tag_flash");
		self playsound (self.fe_bang);
		if (isdefined (self.fe_hunter))
			self.fe_shotin = 1;
		println ("FE NOTE fire");
	}
	else if (note == "grenade attach" && isdefined (self.fe_egg))
	{
		self attach (self.fe_egg, "tag_weapon_right");
		self.fe_held = 1;
		println ("FE NOTE grenade");
	}
	else if (note == "attach shell = left" && !isdefined (self.fe_shell))
	{
		self.fe_shell = "xmodel/scripted_granatwerfer_shell";
		self attach (self.fe_shell, "tag_weapon_left");
		println ("FE NOTE shell");
	}
	else if (note == "detach shell = left")
		self shell_gone();
	else if (note == "attach gun left")
	{
		if (isdefined (self.gun_on_ground))
			self maps\_anim::gun_pickup_left();
		println ("FE NOTE gun left");
	}
	else if (note == "grenade throw")
	{
		self egg_gone();
		println ("FE NOTE throw");
	}
}

shell_gone()
{
	if (!isdefined (self.fe_shell))
		return;
	self detach (self.fe_shell, "tag_weapon_left");
	self.fe_shell = undefined;
}

egg_gone()
{
	if (!isdefined (self.fe_held))
		return;
	self detach (self.fe_egg, "tag_weapon_right");
	self.fe_held = undefined;
}

play_anim (a, sec)
{
	self endon ("death");
	end = gettime() + sec * 1000;
	self.fe_hold = 1;
	hand = self.anim_gunhand;
	while (1)
	{
		self animscripted ("fe_anim", self.origin, self.angles, a);
		self thread hear ("fe_anim");
		self waittillmatch ("fe_anim", "end");
		if (gettime() >= end)
			break;
	}
	self.fe_hold = undefined;
	self stopanimscripted();
	self notify ("fe_hear");
	if (isdefined (hand) && isdefined (self.anim_gunhand) && hand != self.anim_gunhand)
		self animscripts\shared::putguninhand (hand);
	self notify ("fe_animend");
}

// when these men use cover: "" by themselves, "order" only when told to, "zone" only inside a zone
a_covmode (u, m, z)
{
	self till_born (u);
	list = self movers (u);
	for (i = 0; i < list.size; i++)
	{
		if (!issentient (list[i]) || list[i] == level.player || !isalive (list[i]) || !isdefined (list[i].fe_unit))
			continue;
		q = [];
		if (z != "")
			q[0] = z;
		// who comes later keeps it
		list[i].fe_unit.covm = m;
		list[i].fe_unit.covz = q;
		list[i] cover_rule (m, q);
	}
}

cover_rule (m, z)
{
	self notify ("fe_covrule");
	self.fe_covm = m;
	println ("FE COVMODE ", self.fe, " ", m);
	if (m == "")
	{
		if (isdefined (self.fe_covold) && self.goalradius <= 24)
		{
			old = self.fe_covold;
			self.fe_covold = undefined;
			self thread cover_now (old);
		}
		return;
	}
	self thread cover_rules (m, z);
}
// allowed again: he does not wait until the fight moves him, he goes to the cover next to him
cover_now (r)
{
	self endon ("death");
	self endon ("fe_covrule");
	self endon ("fe_newtask");
	z = spawnstruct();
	z.org = self.origin;
	z.c = 1;
	z.s = 0;
	z.w = r;
	if (z.w > 500)
		z.w = 500;
	z.l = z.w;
	z.h = 72;
	n = self cover_in (z);
	if (isdefined (n))
	{
		println ("FE COVNOW ", self.fe, " ", n.type, " ", n.origin);
		self.goalradius = 24;
		self setgoalnode (n);
		for (i = 0; i < 40 && distance (self.origin, n.origin) > 40; i++)
			wait (0.25);
	}
	self.goalradius = r;
}

// a man fights from cover because his goal is wide; with a small one around his feet he stands his ground
cover_rules (m, z)
{
	self endon ("death");
	self endon ("fe_covrule");
	still = 0;
	taken = false;
	was = self.origin;
	while (1)
	{
		wait (0.25);
		if (distance (was, self.origin) < 6)
			still++;
		else
			still = 0;
		was = self.origin;
		if (isdefined (self.fe_busy) || isdefined (self.fe_way) || isdefined (self.fe_guntok) || isdefined (self.fe_seat) || isdefined (self.fe_aside) || isdefined (self.fe_captive) || isdefined (self.fe_post) || isdefined (self getturret()))
			continue;
		here = false;
		for (i = 0; m == "zone" && i < z.size && !here; i++)
			if (isdefined (level.fe_zone[z[i]]) && inside (self.origin, level.fe_zone[z[i]]))
			{
				here = true;
				in = level.fe_zone[z[i]];
			}
		if (here)
		{
			// he has come here: the nearest free cover of this zone
			if (!taken && still >= 3)
			{
				taken = true;
				n = self cover_in (in);
				if (isdefined (n))
				{
					self.goalradius = 24;
					self setgoalnode (n);
					self.fe_covold = undefined;
					self.fe_covnode = n;
					println ("FE COVZONE ", self.fe, " ", n.type, " ", n.origin);
				}
				else if (isdefined (self.fe_covold))
				{
					self.goalradius = self.fe_covold;
					self.fe_covold = undefined;
				}
			}
			continue;
		}
		if (taken)
			println ("FE COVZONE out ", self.fe);
		taken = false;
		self.fe_covnode = undefined;
		if (self.goalradius <= 48)
			continue;
		stay = !isdefined (self.fe_did) && self.fe_unit.task == "hold";
		if (!stay)
		{
			foe = self foe_near (2500);
			stay = isdefined (foe) && self cansee (foe);
		}
		if (!stay)
			continue;
		self.fe_covold = self.goalradius;
		self.goalradius = 24;
		self setgoalpos (self.origin);
	}
}

cover_in (z)
{
	all = all_covers();
	ai = getaiarray ("axis", "allies");
	best = undefined;
	far = 100000;
	for (i = 0; i < all.size; i++)
	{
		n = all[i];
		if (!inside (n.origin, z))
			continue;
		d = distance (n.origin, self.origin);
		if (d >= far)
			continue;
		free = true;
		for (k = 0; k < ai.size && free; k++)
			if (isalive (ai[k]) && ai[k] != self && (distance (ai[k].origin, n.origin) < 48 || isdefined (ai[k].fe_covnode) && ai[k].fe_covnode == n || isdefined (ai[k].fe_covmine) && ai[k].fe_covmine == n || isdefined (ai[k].fe_post) && distance (ai[k].fe_post.org, n.origin) < 48))
				free = false;
		if (!free)
			continue;
		far = d;
		best = n;
	}
	return best;
}

a_calm (u, on)
{
	self till_born (u);
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
	{
		list[i].pacifist = !on;
		if (isdefined (list[i].fe_unit))
			list[i].fe_unit.calm = !on;
		if (on && isdefined (list[i].fe_keepwalk))
		{
			list[i].fe_keepwalk = undefined;
			list[i].walk_combatanim = undefined;
			list[i].walk_combatanim2 = undefined;
		}
	}
}

// nobody of them fires until it is lifted, not even men who come later; "" is everybody
a_truce (u, on, back)
{
	level notify ("fe_truce" + u);
	println ("FE TRUCE ", u, " ", on);
	if (on)
	{
		level thread truce_keep (u, back);
		return;
	}
	list = truce_men (u);
	for (i = 0; i < list.size; i++)
		list[i] truce_end();
	list = truce_cars (u);
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i].fe_kept))
			continue;
		list[i].fe_gun = list[i].fe_kept;
		if (isdefined (list[i].mgturret) && isdefined (list[i].fe_keptmg))
			list[i] mg_set (list[i].fe_keptmg);
		list[i].fe_kept = undefined;
		list[i].fe_keptmg = undefined;
	}
}

truce_men (u)
{
	if (u == "")
		return getaiarray ("axis", "allies");
	return level men_of (u);
}

truce_cars (u)
{
	out = [];
	for (i = 0; i < level.fe_vehids.size; i++)
	{
		v = level.fe_v[level.fe_vehids[i]];
		if (isdefined (v.ent) && !v.lost && isdefined (v.ready) && (u == "" || v.id == u || isdefined (v.tags[u]) || "@" + v.team == u))
			out[out.size] = v.ent;
	}
	return out;
}

truce_keep (u, back)
{
	level endon ("fe_truce" + u);
	while (1)
	{
		list = truce_men (u);
		for (i = 0; i < list.size; i++)
		{
			g = list[i];
			if (!issentient (g) || !isalive (g) || g == level.player || isdefined (g.fe_angry))
				continue;
			if (!isdefined (g.fe_quiet))
			{
				g.fe_quiet = 1;
				if (back)
					g thread truce_hit (u);
			}
			g.pacifist = true;
		}
		list = truce_cars (u);
		for (i = 0; i < list.size; i++)
		{
			if (!isdefined (list[i].fe_kept))
			{
				list[i].fe_kept = 0;
				if (isdefined (list[i].mgturret))
				{
					list[i].fe_keptmg = 0;
					if (isdefined (list[i].fe_mgwant))
						list[i].fe_keptmg = list[i].fe_mgwant;
					list[i] mg_set (0);
				}
			}
			if (list[i].fe_gun)
				list[i].fe_kept = list[i].fe_gun;
			list[i].fe_gun = 0;
		}
		wait (0.1);
	}
}

truce_end()
{
	self.fe_quiet = undefined;
	self.pacifist = false;
	if (isdefined (self.fe_unit) && self.fe_unit.calm)
		self.pacifist = true;
	self notify ("fe_truceover");
}

// who is shot at calls his side to arms
truce_hit (u)
{
	self endon ("death");
	self endon ("fe_truceover");
	self waittill ("damage");
	team = self.team;
	list = truce_men (u);
	for (i = 0; i < list.size; i++)
	{
		if (!issentient (list[i]) || list[i] == level.player || list[i].team != team)
			continue;
		list[i].fe_angry = 1;
		if (list[i] != self)
			list[i] truce_end();
	}
	self truce_end();
}

// goes on when they have come and done what they were told, or when the time is over
a_until (u, sec)
{
	hurry (u);
	end = gettime() + sec * 1000;
	wait (0.1);
	while (gettime() < end && working (u))
		wait (0.1);
	if (gettime() >= end)
		println ("FE UNTIL late ", u);
	else
		println ("FE UNTIL ", u);
}

working (u)
{
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if ((q.id == u || isdefined (q.tags[u])) && isdefined (q.came) && isdefined (q.coming) && q.coming > 0)
			return true;
	}
	for (i = 0; i < level.fe_vehids.size; i++)
	{
		v = level.fe_v[level.fe_vehids[i]];
		if (v.id != u && !isdefined (v.tags[u]))
			continue;
		if (v.lost || !isdefined (v.came))
			continue;
		if (!isdefined (v.ready))
			return true;
		if (isdefined (v.ent) && v.route != "" && !isdefined (v.ent.fe_parked) && !v.ent.fe_hold)
			return true;
	}
	list = level ents (u);
	for (i = 0; i < list.size; i++)
		if (issentient (list[i]) && list[i] != level.player && (isdefined (list[i].fe_to) || isdefined (list[i].fe_busy) || isdefined (list[i].fe_covrun) || list[i] post_way() || isdefined (list[i].fe_wasfreed) && isdefined (list[i].fe_captive)))
			return true;
	return false;
}

// still on his way to the place he was told to hold
post_way()
{
	if (!isdefined (self.fe_way) || !isdefined (self.fe_did) || self.fe_did.kind != "post" || !isdefined (self.fe_post))
		return false;
	return distance (self.origin, self.fe_post.org) > 90;
}

// one behaviour of a unit on or off, also for men who come later
a_trait (u, what, on)
{
	self till_born (u);
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
	{
		g = list[i];
		if (!issentient (g) || g == level.player)
			continue;
		if (what == "push")
		{
			g pushplayer (on);
			g.fe_shoves = undefined;
			if (on)
				g.fe_shoves = 1;
		}
		if (what == "move")
		{
			if (on)
				g.goalradius = 200;
			else
			{
				g.goalradius = 8;
				g setgoalpos (g.origin);
			}
		}
		else if (what == "seen")
			g.ignoreme = !on;
		else if (what == "first")
		{
			if (on)
				g.favoriteenemy = level.player;
			else if (isdefined (g.enemy))
				g.favoriteenemy = g.enemy;
		}
		else if (what == "pinned")
		{
			g.suppressionwait = 0;
			if (on)
				g.suppressionwait = 0.75;
		}
		else if (what == "gun")
			g.dropweapon = on;
		else if (what == "nades")
		{
			g.grenadeammo = 0;
			if (on)
				g.grenadeammo = 3;
		}
		else if (what == "blind")
		{
			g.maxsightdistsqrd = 67108864;
			if (on)
				g.maxsightdistsqrd = 9;
		}
	}
}

a_god (u, on)
{
	list = self ents (u);
	for (i = 0; i < list.size; i++)
	{
		if (isdefined (list[i].fe_v))
			list[i].fe_v.god = on;
		else if (list[i] == level.player)
		{
			level.fe_godp = on;
			if (on)
				level thread keep_player();
		}
		else if (on)
		{
			// one shield is enough, and one lent for a door becomes his own
			list[i].fe_lent = undefined;
			if (!isdefined (list[i].magic_bullet_shield))
				list[i] thread maps\_utility::magic_bullet_shield();
		}
		else
		{
			list[i].fe_lent = undefined;
			list[i] notify ("stop magic bullet shield");
			list[i].health = 100;
		}
	}
}

a_sethp (u, n)
{
	self till_born (u);
	// who has not come yet arrives with it
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if ((q.id == u || isdefined (q.tags[u])) && !isdefined (q.came))
			q.hp = n;
	}
	list = self ents (u);
	for (i = 0; i < list.size; i++)
		if (list[i] != level.player)
			list[i] thread hp_set (n);
	println ("FE HP ", u, " ", n, " men ", list.size);
}

// as long as he cannot die the shield holds his health: the new one counts when it ends
hp_set (n)
{
	self notify ("fe_hpset");
	self endon ("fe_hpset");
	self endon ("death");
	if (isdefined (self.magic_bullet_shield))
	{
		self waittill ("stop magic bullet shield");
		wait (0.05);
	}
	self full_health (n);
}

// the game draws the name of a friend by the part of his health that is left. A man who comes with little health is a
// wounded man, not a whole one: his name is red
full_health (n)
{
	self.health = n;
	self.maxhealth = n;
	if (n < 100)
		self.maxhealth = 100;
	self.fe_full = n;
}

// one colour for good: only the full mark moves, he stands as much as before
name_color (c)
{
	self endon ("death");
	self notify ("fe_namec");
	self endon ("fe_namec");
	k = 1;
	if (c == "red")
		k = 16;
	else if (c == "yellow")
		k = 2;
	while (1)
	{
		if (!isdefined (self.fe_red) && self.maxhealth != self.health * k)
			self.maxhealth = self.health * k;
		wait (0.25);
	}
}

// ---- fine settings: what the author wants of a man goes before what an order would set
by_skill (a, b, c, d)
{
	n = getcvarint ("g_gameskill");
	if (n <= 0)
		return a;
	if (n == 1)
		return b;
	if (n == 2)
		return c;
	return d;
}

fined (k) { return isdefined (self.fe_fine) && isdefined (self.fe_fine[k]); }

free_stance ()
{
	if (self != level.player && self fined ("stand"))
		self allowedstances (self.fe_fine["stand"]);
	else
		self allowedstances ("stand", "crouch", "prone");
}

fine_now (k)
{
	if (k == "brave")
		return self.bravery;
	if (k == "bias")
		return self.threatbias;
	if (k == "supp")
		return self.suppressionwait;
	if (k == "stat")
		return self.accuracystationarymod;
	if (k == "gap")
		return self.interval;
	if (k == "walk")
		return self.walkdist;
	if (k == "rate")
		return self.animplaybackrate;
	if (k == "comp")
		return self.drawoncompass;
	return undefined;
}

// v undefined: as it was before
fine (k, v)
{
	if (!isdefined (self.fe_fine))
	{
		self.fe_fine = [];
		self.fe_fwas = [];
	}
	if (!isdefined (self.fe_fwas[k]))
		self.fe_fwas[k] = self fine_now (k);
	self.fe_fine[k] = v;
	if (!isdefined (v))
		v = self.fe_fwas[k];
	if (k == "stand")
		self free_stance ();
	else if (k == "die")
	{
		self.deathanim = undefined;
		self.script_balcony = undefined;
		if (isdefined (v) && v == "balcony")
			self.script_balcony = 1;
		else if (isdefined (v) && v == "spin")
			self.deathanim = %stand_death_frontspin;
		else if (isdefined (v) && v == "crumple")
			self.deathanim = %death_run_forward_crumple;
		else if (isdefined (v))
			self.deathanim = %death_run_stumble;
	}
	else if (k == "pain")
		self.playpainanim = v;
	else if (k == "fav")
	{
		self notify ("fe_fav");
		if (isdefined (v))
			self thread fine_fav (v);
	}
	else if (!isdefined (v))
		return;
	else if (k == "brave")
		self.bravery = v;
	else if (k == "bias")
		self.threatbias = v;
	else if (k == "supp")
		self.suppressionwait = v;
	else if (k == "stat")
		self.accuracystationarymod = v;
	else if (k == "gap")
		self.interval = v;
	else if (k == "walk")
		self.walkdist = v;
	else if (k == "rate")
		self.animplaybackrate = v;
	else if (k == "comp")
		self.drawoncompass = v;
}

// he keeps to this enemy while he can see him
fine_fav (ref)
{
	self endon ("death");
	self endon ("fe_fav");
	while (1)
	{
		best = undefined;
		list = level ents (ref);
		for (i = 0; i < list.size; i++)
			if (issentient (list[i]) && isalive (list[i]) && list[i] != self && (!isdefined (best) || distance (list[i].origin, self.origin) < distance (best.origin, self.origin)))
				best = list[i];
		if (isdefined (best) && (!isdefined (self.enemy) || self.enemy != best) && self cansee (best))
			self.favoriteenemy = best;
		wait (0.7 + randomfloat (0.4));
	}
}

a_tune (u, k, v)
{
	self till_born (u);
	// who has not come yet arrives with it
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if (q.id != u && !isdefined (q.tags[u]) && "@" + q.team != u)
			continue;
		tk = [];
		tv = [];
		for (j = 0; j < q.tk.size; j++)
		{
			if (q.tk[j] == k)
				continue;
			n = tk.size;
			tk[n] = q.tk[j];
			tv[n] = q.tv[j];
		}
		if (isdefined (v))
		{
			n = tk.size;
			tk[n] = k;
			tv[n] = v;
		}
		q.tk = tk;
		q.tv = tv;
	}
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
		if (issentient (list[i]) && list[i] != level.player)
			list[i] fine (k, v);
	println ("FE TUNE ", u, " ", k, " ", list.size);
}

a_acc (u, n)
{
	self till_born (u);
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
		list[i].accuracy = n * 0.01;
}

a_teleport (u, p)
{
	org = self place (p);
	list = self ents (u);
	for (i = 0; i < list.size; i++)
	{
		o = org + ((i % 4) * 44, (int) (i / 4) * 44, 4);
		if (list[i] == level.player)
		{
			list[i] setorigin (o);
			if (isdefined (level.fe_yaw[p]))
				list[i] setplayerangles ((0, level.fe_yaw[p], 0));
		}
		else if (isdefined (list[i].fe_v))
			continue;
		else
		{
			list[i] teleport (o);
			list[i] setgoalpos (o);
		}
	}
}

a_kill (u)
{
	list = self ents (u);
	for (i = 0; i < list.size; i++)
	{
		if (isdefined (list[i].fe_v))
		{
			list[i].fe_v.god = 0;
			list[i].health = 1;
			radiusdamage (list[i].origin + (0, 0, 40), 60, 5000, 5000);
			list[i] thread force_dead();
		}
		else
		{
			list[i] notify ("stop magic bullet shield");
			list[i].allowdeath = 1;
			list[i] dodamage (list[i].health + 50, list[i].origin);
		}
	}
}

force_dead()
{
	wait (0.3);
	if (isdefined (self) && isdefined (self.fe_v) && !self.fe_v.lost)
		self notify ("death", level.player);
}

a_remove (u)
{
	// who is removed does not come back either
	for (i = 0; i < level.fe_unitids.size; i++)
		if ((level.fe_unitids[i] == u || isdefined (level.fe_u[level.fe_unitids[i]].tags[u])) && isdefined (level.fe_u[level.fe_unitids[i]].came))
			level.fe_u[level.fe_unitids[i]].wavesoff = 1;
	list = self ents (u);
	for (i = 0; i < list.size; i++)
	{
		if (list[i] == level.player)
			continue;
		if (isdefined (list[i].fe_v))
		{
			list[i].fe_v.gone = 1;
			list[i].fe_v.lost = 1;
			if (isdefined (list[i].mgturret))
				list[i].mgturret delete();
			list[i] tiger_bare();
			if (isdefined (list[i].fe_snd))
				list[i].fe_snd delete();
			for (k = 0; k < list[i].fe_crew.size; k++)
				if (isalive (list[i].fe_crew[k]) && !isdefined (list[i].fe_crew[k].fe_out))
					list[i].fe_crew[k] delete();
		}
		list[i] delete();
	}
}

// whether somebody new comes for the dead; ref: a unit, a tag or a machine gun with its own gunner
a_waves (ref, on)
{
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		u = level.fe_u[level.fe_unitids[i]];
		if (u.id == ref || isdefined (u.tags[ref]))
		{
			u.wavesoff = !on;
			println ("FE WAVES ", u.id, " on ", on, " left ", u.waves);
		}
	}
	if (isdefined (level.fe_u[ref]))
		level.fe_u[ref].wavesoff = !on;
}

keep_player()
{
	while (level.fe_godp)
	{
		level.player setnormalhealth (1);
		wait (0.05);
	}
}

// ---------------------------------------------------------------------------- vehicles
// a vehicle that was called but waits until the player looks away: orders to it wait as well
veh_ready (v)
{
	if (!isdefined (level.fe_v[v]) || !isdefined (level.fe_v[v].came))
		return;
	for (i = 0; i < 130 && !isdefined (level.fe_v[v].ready); i++)
		wait (0.1);
}

veh_spawn (v)
{
	if (isdefined (v.came))
		return;
	v.came = 1;
	org = v.org;
	ang = (v.pitch, v.yaw, v.roll);
	n = undefined;
	if (v.route != "")
	{
		n = getvehiclenode ("fe_" + v.route, "targetname");
		org = n.origin;
		ang = n.angles;
	}
	if (v.hidden && !v.air)
	{
		end = gettime() + v.late * 1000;
		while (player_sees (org + (0, 0, 60), 9000))
		{
			if (v.late > 0 && gettime() > end)
				break;
			wait (0.25);
		}
	}
	t = spawnvehicle (v.model, "fe_" + v.id, v.type, org, ang);
	v.ent = t;
	v.born = 1;
	t.fe_v = v;
	t.fe = v.id;
	t.fe_crew = [];
	t.fe_hold = 0;
	t.script_team = v.team;
	t.nospawning = true;
	t.fe_gun = 0;
	if (isdefined (n))
		t attachpath (n);
	if (v.mod == "truck" && v.dead == "")
	{
		// the Soviet truck has no wreck of its own, and the stock script would turn it into a German one
		t maps\_truck::life();
		t thread maps\_truck::bulletregenpercent();
		t thread maps\_treads::main();
	}
	else if (v.mod == "halftrack")
	{
		// what maps\_truck::init does for it: it knows the halftrack by the name of its model, and ours is a copy
		t maps\_truck::life ("nodeath");
		t thread maps\_treads::main();
	}
	else if (v.mod == "truck")
		t maps\_truck::init();
	else if (v.mod == "tiger")
		setup_tiger (t);
	else if (v.mod == "panzeriv")
		setup_panzeriv (t);
	else if (v.mod == "t34")
		setup_t34 (t);
	if (v.mod == "halftrack" && v.mg)
		setup_halftrack_mg (t);
	if (!v.mg && isdefined (t.mgturret))
	{
		// a Tiger keeps its gun to look at, silent
		if (v.mod == "tiger")
			t.fe_hullmg = t.mgturret;
		else
			t.mgturret delete();
		t.mgturret = undefined;
	}
	wait (0.05);
	t.health = v.hp + 100000;
	t thread veh_life (v);
	if (isdefined (v.comp))
		t thread veh_compass (v);
	if (v.sp.size)
		t load_crew (v);
	if (isdefined (v.pman))
		t thread player_seat (v);
	if (v.sound != "")
	{
		s = spawn ("script_origin", t.origin + (0, 0, 40));
		s linkto (t);
		t.fe_snd = s;
	}
	if (v.gun)
	{
		t.fe_target = v.target;
		if (!v.mg && isdefined (t.fe_front))
		{
			t.fe_front delete();
			t.fe_front = undefined;
		}
		t thread gun_loop (v);
		if (isdefined (t.mgturret))
			t thread mg_loop (v);
		t thread permission (v);
	}
	else if (isdefined (t.mgturret))
	{
		t.fe_target = "@player";
		t thread permission (v);
	}
	v.ready = 1;
	println ("FE VEH ", v.id, " ", v.type, " crew ", t.fe_crew.size);
	if (isdefined (v.move) && v.move != "")
	{
		level thread sky_placed (v, v.move, v.mto, v.mside, v.mh, v.msec, v.mdmg);
		return;
	}
	// an event tells him when to leave: until then he stands at the start of his route
	if (isdefined (n) && isdefined (v.parked))
	{
		t.fe_hold = 1;
		while (isdefined (t) && t.fe_hold)
			wait (0.1);
		if (!isdefined (t) || v.lost)
			return;
	}
	if (isdefined (n))
		t thread drive (v, v.route);
	else
	{
		wait (0.2);
		t disconnectpaths();
	}
}

load_crew (v)
{
	u = level.fe_u[v.id + "_c"];
	u.crew = 1;
	u.came = 1;
	for (i = 0; i < v.sp.size; i++)
	{
		g = u spawn_one (v.sp[i]);
		if (!isdefined (g))
			continue;
		g.pacifist = true;
		g.ignoreme = true;
		g.fe_seat = i;
		self.fe_crew[self.fe_crew.size] = g;
	}
	if (!self.fe_crew.size)
		return;
	if (!v.stock)
	{
		self take_seats (v);
		return;
	}
	self thread maps\_truck::handle_attached_guys (self.fe_crew);
	wait (0.5);
	for (i = 0; i < self.fe_crew.size; i++)
	{
		g = self.fe_crew[i];
		if (!isalive (g) || !isdefined (g.exittag))
			continue;
		// the stock list has the place of the seventh man twice, and its pose holds him there
		if (i == 8)
		{
			g.exittag = "tag_guy08";
			g stopanimscripted();
		}
		g unlink();
		if (i == 8)
			g teleport (self gettagorigin (g.exittag), self gettagangles (g.exittag));
		g linkto (self, g.exittag, (0, 0, 0), (0, 0, 0));
		if (i == 8)
			g animscripted ("movetospot", self gettagorigin (g.exittag), self gettagangles (g.exittag), level.fe_anim["stand_alert_1"]);
	}
	self.fe_loaded = 1;
}

setup_tiger (t)
{
	t.treaddist = 16;
	// this one waits for the death of the tank before it gets to the part that fires, so that part is started here
	t thread maps\_tiger::init_noattack();
	t thread maps\_tiger::shoot();
	t thread maps\_treads::main();
	// one gun in the front of the hull, as in the original missions. The plate of the Tiger is thicker: 6 forward and it stands out as far as on a Panzer IV
	t maps\_tankgun::mginit ("mg42_panzerIV_tank");
	t.mgturret unlink();
	t.mgturret linkto (t, "tag_turret2", (6, 0, 0), (0, 0, 0));
	t maps\_tankgun::mgoff();
	t front_gun();
}

// a silent gun goes with its Tiger
tiger_bare()
{
	if (isdefined (self.fe_hullmg))
		self.fe_hullmg delete();
}

setup_panzeriv (t)
{
	t.treaddist = 16;
	t thread maps\_panzeriv::init_noattack();
	t thread maps\_panzeriv::shoot();
	t thread maps\_treads::main();
	t maps\_tankgun::mginit ("mg42_panzerIV_tank");
	t maps\_tankgun::mgoff();
}

setup_t34 (t)
{
	t.treaddist = 16;
	t thread maps\_t34::init_noattack();
	t thread maps\_treads::main();
	t maps\_tankgun::mginit ("mg42_panzerIV_tank");
	t maps\_tankgun::mgoff();
	t front_gun();
}

// The machine gun of a tank is the one in its hull, and only that one: nothing but the main gun fires from the turret.
// The turret looks at the nearest enemy in sight
mg_loop (v)
{
	self endon ("death");
	aimed = 0;
	fires = 0;
	while (isdefined (self.mgturret))
	{
		wait (0.25);
		if (!isdefined (self.mgturret))
			break;
		was = fires;
		fires = self.mgturret isfiringturret();
		if (fires && !was)
			println ("FE HULL fires ", v.id);
		foe = undefined;
		if (isdefined (self.fe_mgwant) && self.fe_mgwant && !isdefined (self.fe_quiet) && !isdefined (self.fe_order))
			foe = self mg_foe (v, 0);
		if (!isdefined (foe))
		{
			if (aimed && !isdefined (self.fe_shooting) && !isdefined (self.fe_still))
				self clearturrettarget();
			aimed = 0;
			continue;
		}
		if (isdefined (self.fe_front) && !isdefined (self.fe_burst))
		{
			near = foe;
			if (!self hull_reach (near))
				near = self mg_foe (v, 1);
			if (isdefined (near))
				self hull_shoot (near);
		}
		// a shot of the main gun goes first, and nobody climbs a turret that turns
		if (isdefined (self.fe_shooting) || isdefined (self.fe_still))
			continue;
		self setturrettargetent (foe, (0, 0, 40));
		aimed = 1;
	}
}

// is he within the arc of the gun in the hull
hull_reach (foe)
{
	a = vectortoangles (foe.origin - self.origin);
	y = a[1] - self.angles[1];
	while (y > 180)
		y = y - 360;
	while (y < -180)
		y = y + 360;
	return (y < 38 && y > -38);
}

// The gun in the hull of a Tiger or a T-34 looks at the plate of its own tank and never picks anybody by itself. So another one
// at the first free point before it fires in its place, in bursts
front_gun()
{
	f = anglestoforward (self.angles);
	p = self gettagorigin ("tag_turret2");
	for (k = 6; k < 90; k = k + 4)
	{
		a = p + (f[0] * k, f[1] * k, f[2] * k);
		tr = bullettrace (a, a + (f[0] * 60, f[1] * 60, f[2] * 60), false, undefined);
		if (tr["fraction"] > 0.98)
			break;
	}
	println ("FE HULLGUN free at ", k);
	m = spawnturret ("misc_turret", p, "mg42_panzerIV_tank");
	m setmodel ("xmodel/vehicle_tank_panzeriv_machinegun");
	m linkto (self, "tag_turret2", (k, 0, 0), (0, 0, 0));
	m.angles = self.angles;
	m maketurretunusable();
	m setmode ("manual");
	if (k > 10)
		m hide();
	self.fe_front = m;
	level thread front_end (self, m);
}

front_end (t, m)
{
	while (isdefined (t) && isdefined (t.fe_front) && t.health > 0 && (!isdefined (t.fe_v) || !t.fe_v.lost))
		wait (0.1);
	if (isdefined (m))
		m delete();
}

hull_shoot (foe)
{
	if (isdefined (self.fe_burst))
		return;
	self.fe_burst = 1;
	self thread hull_burst (foe);
}

hull_burst (foe)
{
	self endon ("death");
	m = self.fe_front;
	m settargetentity (foe);
	wait (0.3);
	n = 8 + randomint (12);
	println ("FE HULL burst ", n);
	for (i = 0; i < n && isdefined (m) && isdefined (foe) && isalive (foe) && self.fe_mgwant && !isdefined (self.fe_quiet) && self hull_reach (foe); i++)
	{
		m shootturret();
		wait (0.1);
	}
	wait (0.5 + randomfloat (0.9));
	self.fe_burst = undefined;
}

// the nearest enemy in sight; with "front" only one the gun in the hull can reach
mg_foe (v, front)
{
	if (v.team == "axis")
	{
		list = getaiarray ("allies");
		list[list.size] = level.player;
	}
	else
		list = getaiarray ("axis");
	best = 3500;
	if (level.fe_fog * 0.8 < best)
		best = level.fe_fog * 0.8;
	foe = undefined;
	from = self gettagorigin ("tag_turret") + (0, 0, 50);
	for (i = 0; i < list.size; i++)
	{
		g = list[i];
		// the turret never looks at the men who come to blow up the tank
		if (!isalive (g) || g.ignoreme || isdefined (g.fe_hunter))
			continue;
		d = distance (g.origin, self.origin);
		if (d >= best || d < 150)
			continue;
		if (front && !(self hull_reach (g)))
			continue;
		tr = bullettrace (from, g.origin + (0, 0, 44), false, self);
		if (tr["fraction"] < 0.97)
			continue;
		best = d;
		foe = g;
	}
	return foe;
}

// the gun over the cab, where the halftrack of burnville has it
setup_halftrack_mg (t)
{
	m = spawnturret ("misc_turret", (0, 0, 0), "mg42_tiger_tank");
	m setmodel ("xmodel/mg42_bipod");
	m linkto (t, "tag_body", (38, 0, 95), (0, 0, 0));
	m.angles = t.angles;
	m thread maps\_mg42::burst_fire_unmanned();
	m maketurretunusable();
	t.mgturret = m;
	t maps\_tankgun::mgoff();
	s = spawn ("script_model", t.origin);
	s setmodel ("xmodel/vehicle_halftrack_shield");
	s linkto (t, "tag_body", (43, 0, 93), (0, 0, 0));
	t.fe_shield = s;
}

// everybody on his own place: the vehicle carries a point for each seat
take_seats (v)
{
	for (i = 0; i < self.fe_crew.size; i++)
		self take_seat (v, self.fe_crew[i]);
	self.fe_loaded = 1;
}

take_seat (v, g)
{
	f = anglestoforward (self.angles);
	r = anglestoright (self.angles);
	k = g.fe_seat;
	s = spawn ("script_origin", self.origin);
	if (v.tag[k] != "")
	{
		s.origin = self gettagorigin (v.tag[k]);
		s.angles = self gettagangles (v.tag[k]);
	}
	else
	{
		o = v.off[k];
		s.origin = self.origin + (f[0] * o[0] - r[0] * o[1], f[1] * o[0] - r[1] * o[1], o[2]);
		s.angles = (0, self.angles[1] + v.turn[k], 0);
	}
	s linkto (self);
	g.fe_place = s;
	g teleport (s.origin, s.angles);
	g linkto (s);
	if (v.gunner[k])
		g animscripts\shared::putguninhand ("none");
	else if (v.tag[k] == "tag_driver")
	{
		// a driver who sees an enemy must not reach for the rifle he does not hold
		g.pacifist = true;
		g bare();
	}
	g thread sit_there (v.sit[k]);
	if (v.gunner[k] && isdefined (self.mgturret))
		self thread gunner_gone (g);
}

sit_there (a)
{
	self endon ("death");
	self endon ("fe_standup");
	self endon ("fe_wrench");
	while (isdefined (self.fe_place))
	{
		self animscripted ("sitdone", self.fe_place.origin, self.fe_place.angles, level.fe_anim[a]);
		self.allowdeath = 1;
		self thread sit_again (a);
		wait (0.05);
		self waittillmatch ("sitdone", "end");
		self notify ("fe_sat");
	}
}

// something may break the pose off, and its end never comes: he would stand up in his seat for good
sit_again (a)
{
	self endon ("death");
	self endon ("fe_sat");
	self endon ("fe_standup");
	self endon ("fe_wrench");
	if (!isdefined (level.fe_sitlen) || !isdefined (level.fe_sitlen[a]))
		return;
	wait (level.fe_sitlen[a] + 0.3);
	self notify ("sitdone", "end");
}

gunner_gone (g)
{
	self endon ("death");
	g waittill ("fe_standup");
	if (!isdefined (self.mgturret))
		return;
	self maps\_tankgun::mgoff();
	self.fe_oldmg = self.mgturret;
	self.mgturret = undefined;
}

stand_up (t, late, how, an)
{
	self endon ("death");
	wait (late);
	v = t.fe_v;
	k = self.fe_seat;
	self notify ("fe_standup");
	s = self.fe_place;
	a = v.out[k];
	if (isdefined (how) && how == "step")
		a = "";
	else if (isdefined (how) && how == "own" && an != "")
		a = an;
	if (a != "")
	{
		self unlink();
		self animscripted ("outdone", s.origin, s.angles, level.fe_anim[a]);
		if (a == "germantruck_driver_climbout")
			t thread truck_door (v, "germantruck_truck_climbout");
		self thread hear ("outdone");
		self waittillmatch ("outdone", "end");
	}
	else
	{
		// over the side or out of the back door, to the first free place on the ground
		f = anglestoforward (t.angles);
		r = anglestoright (t.angles);
		self stopanimscripted();
		self unlink();
		o = v.off[k];
		side = 80;
		if (o[1] > 0)
			side = -80;
		if (v.mod == "halftrack" && o[0] < -10)
			to = t.origin - (f[0] * (150 + late * 40), f[1] * (150 + late * 40), 0) + (r[0] * side * 0.4, r[1] * side * 0.4, 0);
		else
			to = t.origin + (f[0] * o[0] + r[0] * side, f[1] * o[0] + r[1] * side, 0);
		self step_down (t, to);
	}
	if (isdefined (self.fe_bare))
	{
		self rearm();
		self.pacifist = isdefined (self.fe_unit) && self.fe_unit.calm;
	}
	else
		self gun_back();
	s delete();
	self.fe_place = undefined;
	self.fe_going = undefined;
	self notify ("jumpedout");
}

// the game refuses to put a man where the player looks: then he is moved there, over the side of the vehicle
step_down (t, to)
{
	a = self.origin;
	to = ground_at (to + (0, 0, 40));
	self teleport (to);
	wait (0.05);
	if (distance (self.origin, a) > 40)
		return;
	// not all to one spot
	list = getaiarray();
	for (n = 0; n < 8; n++)
	{
		near = 0;
		for (i = 0; i < list.size; i++)
			if (isalive (list[i]) && list[i] != self && distance (list[i].origin, to) < 36)
				near = 1;
		if (!near)
			break;
		y = t.angles[1] + 180 + n * 47;
		to = ground_at (t.origin + (cos (y) * 175, sin (y) * 175, 40));
	}
	m = spawn ("script_origin", self.origin);
	m.angles = self.angles;
	self linkto (m);
	top = (self.origin[0] * 0.5 + to[0] * 0.5, self.origin[1] * 0.5 + to[1] * 0.5, self.origin[2] + 20);
	m moveto (top, 0.25);
	wait (0.25);
	m moveto (to + (0, 0, 2), 0.25);
	wait (0.3);
	self unlink();
	m delete();
	println ("FE STEP down ", t.fe, " ", distance (self.origin, a));
}

// the gun has turned to its target
veh_aimed (v)
{
	self endon ("death");
	while (1)
	{
		self waittill ("turret_on_target");
		pulse ("aimed" + v.id);
		wait (0.05);
	}
}

// own damage count: the stock health threads are different for every vehicle
veh_life (v)
{
	left = v.hp;
	self thread veh_death (v);
	self thread veh_aimed (v);
	while (left > 0 && !v.lost && !isdefined (v.gone))
	{
		self waittill ("damage", amount, attacker);
		if (!isdefined (self) || v.lost)
			return;
		v.hits++;
		level.fe_hit = self;
		pulse ("hurt" + v.id);
		self.health = v.hp + 100000;
		if (isdefined (attacker) && isdefined (attacker.fe_v) && attacker == self)
			continue;
		if (v.gun && amount < 90)
			continue;
		if (!v.god)
			left -= amount;
		if (v.limp && left > 0 && left < v.hp * 0.5 && !isdefined (self.fe_limp))
			self thread limp_on (v);
	}
	if (isdefined (v.gone))
		return;
	self.health = 1;
	self notify ("death", level.player);
}

// the crew of a tank that blew up climbs out of the hatch and throws itself off, as in the original missions
bail_out (v)
{
	if (v.hatch == "")
	{
		org = self veh_point ((-20, 0, 50));
		ang = self.angles;
	}
	else
	{
		org = self gettagorigin (v.hatch);
		ang = self gettagangles (v.hatch);
	}
	way[0] = v.bailw1;
	way[1] = v.bailw2;
	luck = randomint (v.bailn);
	u = level.fe_u[v.bailu];
	if (isdefined (u))
		u.coming = v.bailn;
	v.bailed = 0;
	v.bailing = v.bailn;
	wait (0.3);
	for (i = 0; i < v.bailn; i++)
	{
		dies = v.bail == "die" || (v.bail == "" && randomint (2));
		if (v.bail == "some")
			dies = (i + luck) % v.bailn > 0;
		level thread bail_man (v, i, way[i], org, ang, dies);
		wait (2 + randomfloat (1));
	}
}

// one man; the last of them tells the events whether anybody stands on the ground
bail_man (v, i, way, org, ang, dies)
{
	if (dies)
		level thread bail_one (v, i, way, org, ang, dies);
	else
	{
		s = spawnstruct();
		s.up = 0;
		level thread bail_one (v, i, way, org, ang, dies, s);
		for (k = 0; k < 120 && !s.up && !isdefined (s.out); k++)
			wait (0.1);
		if (s.up)
			v.bailed++;
	}
	if (isdefined (level.fe_u[v.bailu]))
		level.fe_u[v.bailu].coming--;
	v.bailing--;
	if (!v.bailing && v.bailed)
	{
		println ("FE CREWOUT ", v.id, " ", v.bailed);
		pulse ("crewout" + v.id);
	}
}

bail_gone (g, s)
{
	g waittill ("death");
	s.out = 1;
}

bail_one (v, i, way, org, ang, dies, s)
{
	u = level.fe_u[v.bailu];
	if (!dies)
	{
		u.crew = 1;
		u.came = 1;
		sp = u.sp[i];
		sp.origin = org;
		sp.count = 1;
		g = sp stalingradspawn();
		if (isdefined (g) && issentient (g))
		{
			g dress (u);
			u.guys[u.guys.size] = g;
			g.pacifist = true;
			g.ignoreme = true;
			g animscripted ("fe_bail", org, ang, level.fe_anim[way]);
			g.allowdeath = 1;
			println ("FE BAIL ", v.id, " ", way, " lives");
			level thread bail_gone (g, s);
			g endon ("death");
			g waittillmatch ("fe_bail", "end");
			s.up = 1;
			g.pacifist = false;
			g.ignoreme = false;
			// an order that came while he climbed out counts
			if (isdefined (g.fe_did))
				return;
			if (v.bailwp != "")
			{
				g did ("go", v.bailwp, "");
				g thread walk (v.bailwp, "", 0);
				return;
			}
			if (v.baildo == "follow")
			{
				g did ("follow", "@player");
				g thread follow_player();
				return;
			}
			if (v.baildo == "stay")
			{
				g did ("at", g.origin, 32);
				g setgoalpos (g.origin);
				return;
			}
			if (v.baildo == "near" || v.baildo == "" && g.team == "allies")
			{
				g did ("near");
				g thread near_cover();
				return;
			}
			g.goalradius = 600;
			g thread hunt ("@player");
			return;
		}
	}
	if (isdefined (s))
		s.out = 1;
	d = spawn ("script_model", org - (0, 0, 128));
	d.angles = ang;
	d [[level.fe_char[v.bailai]]]();
	d [[v.bailtree]]();
	d animscripted ("fe_bail", org, ang, level.fe_anim[way + "death"]);
	println ("FE BAIL ", v.id, " ", way, " dies");
	wait (25);
	for (k = 0; k < 240 && isdefined (d) && player_sees (d.origin, 3000); k++)
		wait (0.25);
	if (isdefined (d))
		d delete();
}

// a friendly vehicle on the minimap, as long as it lives and the friends are shown
veh_compass (v)
{
	on = false;
	while (isdefined (self))
	{
		want = !v.lost && !isdefined (v.gone) && !(isdefined (level.fe_compoff) && level.fe_compoff);
		if (want && !on)
		{
			self addvehicletocompass();
			println ("FE COMPASS ", v.id, " on");
		}
		else if (!want && on)
		{
			self removevehiclefromcompass();
			println ("FE COMPASS ", v.id, " off");
		}
		on = want;
		if (v.lost || isdefined (v.gone))
			return;
		wait (0.25);
	}
}

veh_death (v)
{
	self waittill ("death");
	if (isdefined (v.gone) || v.lost)
		return;
	v.lost = 1;
	pulse ("dead" + v.id);
	println ("FE DEAD ", v.id);
	if (isdefined (self.fe_snd))
		self.fe_snd delete();
	// a plane does not stop in the air
	if (isdefined (self.fe_sky))
	{
		self.fe_sky thread sky_down();
		return;
	}
	if (isdefined (self.fe_flipped))
		return;
	if (isdefined (v.bail))
		self thread bail_out (v);
	playfx (level._effect["fe_boom"], self.origin + (0, 0, 40));
	self playsound ("fe_snd_boom");
	earthquake (0.3, 1.5, self.origin, 1500);
	if (v.dead != "")
		self setmodel (v.dead);
	radiusdamage (self.origin + (0, 0, 30), 260, 220, 40);
	self setspeed (0, 40);
	if (isdefined (self.mgturret))
	{
		self.mgturret delete();
		self.mgturret = undefined;
	}
	self tiger_bare();
	if (isdefined (self.fe_oldmg))
		self.fe_oldmg thread gun_away();
	if (isdefined (self.fe_shield))
		self.fe_shield delete();
	self thread smoke_on();
	// nobody walks out of a burning wreck
	for (i = 0; i < self.fe_crew.size; i++)
	{
		g = self.fe_crew[i];
		if (!isdefined (g) || !isalive (g) || isdefined (g.fe_out))
			continue;
		g notify ("fe_standup");
		g.allowdeath = 1;
		g unlink();
		g dodamage (g.health + 200, self.origin);
	}
}

smoke_on()
{
	for (i = 0; i < 90; i++)
	{
		if (!isdefined (self))
			return;
		playfx (level._effect["fe_smoke"], self.origin + (0, 0, 60));
		wait (1.2);
	}
}

engine (on)
{
	if (!isdefined (self.fe_snd))
		return;
	if (on)
		self.fe_snd playloopsound (self.fe_v.sound);
	else
		self.fe_snd stoploopsound();
}

go_speed (mph)
{
	if (isdefined (self.fe_mph) && mph == 0)
		mph = self.fe_mph;
	if (mph == 0)
		mph = self.fe_v.speed;
	// in a speed area its speed counts; outside again the last one asked for
	self.fe_own = mph;
	if (isdefined (self.fe_area))
		mph = level.fe_zone[self.fe_area].smph;
	// on the ground nothing goes faster than this
	if (!self.fe_v.air && mph > 100)
		mph = 100;
	if (isdefined (self.fe_limp))
		mph = mph * 0.6;
	self.fe_want = mph;
	if (isdefined (self.fe_yield))
		return;
	// a fast car has a strong engine: a hundred in about seven seconds
	if (mph > 50)
		self pace (mph, mph * 0.15);
	else
		self pace (mph, 8);
}

// every ordinary speed goes through here: near a stop or a sharp bend the way that is left allows only so much
pace (mph, acc)
{
	if (isdefined (self.fe_cap) && mph > self.fe_cap)
	{
		mph = self.fe_cap;
		if (acc < 16)
			acc = 16;
	}
	// from standing he pulls away gently
	else if (mph > 0 && !isdefined (self.fe_sky) && self getspeedmph() < 6 && acc == 8)
		acc = 5;
	if (mph > 0 && isdefined (self.fe_v) && isdefined (self.fe_v.pull))
		acc = self.fe_v.pull;
	// a fast plane comes flying, it does not have to pick up speed first
	else if (mph > 60 && isdefined (self.fe_v) && self.fe_v.air)
		acc = 120;
	self setspeed (mph, acc);
}

// the driver looks ahead: before the end of the way, a stop or a sharp bend he takes the speed down mile by mile
look_ahead (v)
{
	self endon ("death");
	self endon ("fe_hunt");
	self endon ("fe_parkednow");
	self endon ("fe_flip");
	last = 1000;
	loud = 0;
	held = 0;
	free = 0;
	while (1)
	{
		wait (0.1);
		if (isdefined (self.fe_flipped) || isdefined (self.fe_parked))
			return;
		if (!isdefined (self.fe_next) || self.fe_hold)
		{
			self.fe_cap = undefined;
			last = 1000;
			continue;
		}
		// at a high speed the brakes are pressed harder, or a short road never lets him get there
		hard = 1;
		if (!v.air && self.fe_want > 50)
			hard = 1 + (self.fe_want - 50) / 25;
		cap = 1000;
		stop = 0;
		id = self.fe_next;
		at = self.origin;
		far = 0;
		for (k = 0; k < 12 && (far < 3600 || far < 17000 && self.fe_want > 60); k++)
		{
			w = level.fe_wp[id];
			far = far + distance (at, w.org);
			at = w.org;
			m = 1000;
			end = !w.next.size || w.halt;
			if (end)
			{
				// down to ten on the way, the last bit at a crawl
				m = brake_speed ((far - 130) * hard, 10);
				if (far < 130)
					m = 4 + 6 * far / 130;
			}
			else if (w.bend && v.bendy)
				m = brake_speed ((far - 60) * hard, w.bend);
			if (m < cap)
			{
				cap = m;
				stop = end;
			}
			if (end || w.next.size > 1)
				break;
			id = w.next[0];
		}
		// somebody stands in the way: brake, wait, and after a while creep on
		least = 4;
		if (free > 0)
			free = free - 0.1;
		if (v.give != "")
		{
			gap = self who_ahead (v);
			if (gap >= 0 && free <= 0)
			{
				m = brake_speed (gap - 70, 0);
				if (gap <= 90)
					m = 0;
				if (m < cap)
				{
					cap = m;
					stop = 1;
					least = 0;
				}
				if (self getspeedmph() < 1)
				{
					if (!held)
						println ("FE GIVE ", v.id, " waits ", gap);
					held = held + 0.1;
				}
				if (held > 8)
				{
					println ("FE GIVE ", v.id, " creeps on");
					held = 0;
					free = 5;
				}
			}
			else if (gap >= 0 && cap > 4)
				cap = 4;
			else if (gap < 0)
				held = 0;
		}
		if (cap >= self.fe_want)
		{
			if (isdefined (self.fe_cap))
			{
				self.fe_cap = undefined;
				if (!isdefined (self.fe_yield))
					self pace (self.fe_want, 8);
			}
			last = 1000;
			loud = 0;
			continue;
		}
		// whole miles, as on a speedometer
		n = (int)(cap);
		if (n < least)
			n = least;
		self.fe_cap = n;
		if (n == last)
			continue;
		last = n;
		now = self getspeedmph();
		if (stop && !loud && now > 16)
		{
			loud = 1;
			println ("FE BRAKE ", v.id, " from ", now, " left ", far);
			if (v.wheels)
				self playsound ("fe_snd_brake");
		}
		println ("FE MPH ", v.id, " ", n, " ", now, " left ", far);
		if (!isdefined (self.fe_yield))
			self setspeed (n, 16);
	}
}

// how far ahead the next man on the way is, seen from the bumper; -1: nobody
who_ahead (v)
{
	f = anglestoforward (self.angles);
	r = anglestoright (self.angles);
	mph = self getspeedmph();
	// the way he needs to stop, and a little more
	see = 140 + mph * mph * 1.7;
	best = -1;
	list = [];
	if (v.give == "all")
		list = getaiarray();
	else
		list = getaiarray (v.team);
	if (v.give == "all" || v.team == "allies")
		list[list.size] = level.player;
	for (i = 0; i < list.size; i++)
	{
		g = list[i];
		if (!isdefined (g) || !isalive (g))
			continue;
		d = g.origin - self.origin;
		if (d[2] > 90 || d[2] < -90)
			continue;
		x = d[0] * f[0] + d[1] * f[1] - v.front;
		if (x < 0 || x > see)
			continue;
		y = d[0] * r[0] + d[1] * r[1];
		if (y > v.half + 22 || y < 0 - v.half - 22)
			continue;
		if (best < 0 || x < best)
			best = x;
	}
	return best;
}

// badly hit: thin smoke from the bonnet, and he does not get up to speed any more
limp_on (v)
{
	self endon ("death");
	self.fe_limp = 1;
	println ("FE LIMP ", v.id);
	if (isdefined (self.fe_own) && !isdefined (self.fe_parked) && !self.fe_hold)
		self go_speed (self.fe_own);
	while (!isdefined (self.fe_flipped))
	{
		f = anglestoforward (self.angles);
		playfx (level._effect["fe_limp"], self.origin + (f[0] * v.front * 0.7, f[1] * v.front * 0.7, 55));
		wait (0.45);
	}
}

// how fast he may still be so far from the place where he wants to have only that much left
brake_speed (far, low)
{
	if (far <= 0)
		return low;
	return sqrt_of (low * low + far * 0.62);
}

sqrt_of (x)
{
	r = 20;
	for (i = 0; i < 6; i++)
		r = (r + x / r) * 0.5;
	return r;
}

// told to stop on the open road: he brakes, he does not freeze
brake (acc)
{
	if (isdefined (self.fe_v) && self.fe_v.hard)
		acc = 40;
	self setspeed (0, acc);
}

// keeps the distance to the vehicle ahead; when that one has parked or burns, the column is at its end
convoy_keep (v)
{
	self endon ("death");
	self endon ("fe_parkednow");
	while (1)
	{
		wait (0.25);
		l = level.fe_v[v.lead];
		if (!isdefined (l) || !isdefined (l.ent) || self.fe_hold)
			continue;
		d = distance (l.ent.origin, self.origin);
		if (d < v.space && !isdefined (self.fe_yield))
		{
			self.fe_yield = 1;
			self brake (12);
		}
		else if (d > v.space * 1.15 && isdefined (self.fe_yield))
		{
			self.fe_yield = undefined;
			self go_speed (self.fe_own);
		}
		if (isdefined (self.fe_yield) && (l.lost || isdefined (l.ent.fe_parked)))
			break;
	}
	self wait_stop();
	println ("FE CONVOY ", v.id);
	self.fe_parked = 1;
	self engine (0);
	if (isdefined (self.fe_loaded))
		self thread get_out();
}

// hunts the vehicle ahead: fast from afar, then holds its distance, never stops while the other one drives
chase_keep (v)
{
	self endon ("death");
	self endon ("fe_parkednow");
	near = 0;
	while (1)
	{
		wait (0.1);
		l = level.fe_v[v.lead];
		if (!isdefined (l) || l.lost || !isdefined (l.ent) || isdefined (l.ent.fe_parked))
			break;
		self.fe_yield = 1;
		d = distance (l.ent.origin, self.origin);
		if (isdefined (v.cpos))
		{
			// seen along the road: he wants to be level with him, or his distance behind him
			f = anglestoforward (l.ent.angles);
			o = l.ent.origin - self.origin;
			d = o[0] * f[0] + o[1] * f[1];
			if (v.cpos == "back")
				d = d - v.space;
			now = l.ent getspeedmph();
			// the other one stands: so does he, once he has reached him
			if (now < 1 && d < 60)
				self setspeed (0, 20);
			else
			{
				m = now + d * 0.035;
				if (m < now * 0.5)
					m = now * 0.5;
				if (m > now * 1.8 + 14)
					m = now * 1.8 + 14;
				if (m > 100)
					m = 100;
				self setspeed (m, 18);
			}
			if (!near && d < 170 && now >= 1)
			{
				near = 1;
				println ("FE CHASE ", v.id);
				pulse ("chase" + v.id);
			}
			continue;
		}
		m = l.speed;
		if (isdefined (l.ent.fe_want))
			m = l.ent.fe_want;
		if (d < v.space * 0.8)
			self setspeed (m * 0.6, 14);
		else if (d < v.space * 1.1)
			self setspeed (m, 12);
		else if (d < v.space * 1.8)
			self setspeed (m * 1.35, 12);
		else
			self setspeed (m * 1.8 + 6, 24);
		if (!near && d < v.space * 1.5)
		{
			near = 1;
			println ("FE CHASE ", v.id);
			pulse ("chase" + v.id);
		}
	}
	self.fe_yield = undefined;
	self setspeed (0, 14);
	self wait_stop();
	self.fe_parked = 1;
	self engine (0);
	if (isdefined (self.fe_loaded))
		self thread get_out();
}

// the men in the back stand up and fight while the vehicle drives
riders_shoot (v)
{
	self endon ("death");
	wait (1.5);
	println ("FE RIDERS ", v.id, " ", self.fe_crew.size);
	for (i = 0; i < self.fe_crew.size; i++)
	{
		g = self.fe_crew[i];
		if (!isdefined (g) || !isalive (g) || i == 0)
			continue;
		k = i;
		if (k > 7)
			k = 7;
		tag = "tag_guy0" + k;
		if (isdefined (g.exittag))
			tag = g.exittag;
		println ("FE RIDER ", i, " ", tag);
		g notify ("stop_loop");
		g notify ("fe_standup");
		g stopanimscripted();
		g.pacifist = false;
		g.ignoreme = false;
		g.goalradius = 32;
		g allowedstances ("stand", "crouch");
		g thread rider_hold (self, tag);
	}
}

rider_hold (t, tag)
{
	self endon ("death");
	self unlink();
	self linkto (t, tag, (0, 0, 0), (0, 0, 0));
	self setgoalpos (self.origin);
	while (isdefined (t.fe_loaded) && !isdefined (self.fe_out))
	{
		wait (0.5);
		self setgoalpos (self.origin);
	}
}

flip_watch (v)
{
	self endon ("death");
	wait (1);
	g = undefined;
	for (i = 0; i < self.fe_crew.size; i++)
		if (isdefined (self.fe_crew[i]) && (self.fe_crew[i].fe_seat == 0 || self.fe_crew[i].fe_seat == 100))
			g = self.fe_crew[i];
	if (!isdefined (g))
		return;
	g.allowdeath = 1;
	while (isalive (g))
		wait (0.1);
	if (isdefined (self.fe_loaded) && !isdefined (self.fe_parked))
		level thread a_flip (v.id, v.crash, v.cdir, v.cto);
}

// the floor beside a door: looked for from below the ceiling, else it is the roof of the house
floor_by (p)
{
	t = bullettrace (p + (0, 0, 30), p - (0, 0, 600), false, undefined);
	return t["position"];
}

floor_at (p)
{
	t = bullettrace (p + (0, 0, 160), p - (0, 0, 600), false, undefined);
	return t["position"];
}

// nobody steers any more: off the road over the grass, until something stands in the way (as on the way through Normandy)
off_road (v, mph, yaw, r, goal)
{
	fast = mph * 17.6;
	if (fast < 420)
		fast = 420;
	if (fast > 1100)
		fast = 1100;
	step = fast * 0.1;
	f = anglestoforward ((0, yaw, 0));
	want = vectortoangles (f + maps\_utility::vectormultiply (r, 0.62));
	left = 1300;
	if (isdefined (goal))
		left = distance (goal, self.origin) + 400;
	at = self.origin;
	self playsound ("fe_snd_skid");
	n = 0;
	while (left > 0)
	{
		if (isdefined (goal))
		{
			o = (goal[0] - at[0], goal[1] - at[1], 0);
			if (distance ((0, 0, 0), o) < step + v.front * 0.5)
				break;
			want = vectortoangles (o);
		}
		d = want[1] - yaw;
		while (d > 180)
			d = d - 360;
		while (d < -180)
			d = d + 360;
		if (d > 9)
			d = 9;
		if (d < -9)
			d = -9;
		yaw = yaw + d;
		f = anglestoforward ((0, yaw, 0));
		eye = at + (0, 0, 34);
		t = bullettrace (eye, eye + maps\_utility::vectormultiply (f, v.front + step), false, self);
		if (t["fraction"] < 1 && t["normal"][2] < 0.6)
		{
			println ("FE CRASHHIT ", v.id);
			break;
		}
		at = floor_at (at + maps\_utility::vectormultiply (f, step));
		a = floor_at (at + maps\_utility::vectormultiply (f, 60));
		b = floor_at (at - maps\_utility::vectormultiply (f, 60));
		lean = vectortoangles (a - b);
		self moveto (at + (0, 0, 2), 0.1);
		self rotateto ((lean[0], yaw, d * -0.8 + randomfloat (5) - 2.5), 0.1);
		if (n % 4 == 0)
			playfx (level._effect["fe_smoke"], at);
		n++;
		left = left - step;
		wait (0.1);
	}
	self rotateto ((7, yaw + 10, 9), 0.12);
	earthquake (0.35, 0.6, at, 900);
	wait (0.12);
	println ("FE CRASHEND ", v.id, " ", at);
	return at;
}

// skids to the right, takes off, turns over and lies burning across the road
// ways to lose a vehicle: flip, spin, ditch, blow, halt
a_flip (id, how, dir, to)
{
	v = level.fe_v[id];
	if (!isdefined (v) || !isdefined (v.ent) || v.lost || isdefined (v.ent.fe_flipped))
		return;
	t = v.ent;
	println ("FE CRASH ", id, " ", how);
	if (how == "halt")
	{
		t notify ("fe_parkednow");
		t.fe_hold = 1;
		t.fe_parked = 1;
		t setspeed (0, 12);
		t wait_stop();
		t engine (0);
		if (isdefined (t.fe_loaded))
			t thread get_out();
		return;
	}
	t.fe_flipped = 1;
	yaw = t.angles[1];
	f = anglestoforward ((0, yaw, 0));
	r = anglestoright ((0, yaw, 0));
	from = t.origin;
	mph = t getspeedmph();
	goal = undefined;
	if (isdefined (dir) && dir == "left")
		r = maps\_utility::vectormultiply (r, -1);
	else if (isdefined (dir) && dir == "front")
		r = (0, 0, 0);
	else if (isdefined (dir) && dir == "to" && isdefined (to) && isdefined (level.fe_org[to]))
	{
		goal = level.fe_org[to];
		o = goal - from;
		if (o[0] * r[0] + o[1] * r[1] < 0)
			r = maps\_utility::vectormultiply (r, -1);
	}
	else if (how == "tree" && randomint (2) == 0)
		r = maps\_utility::vectormultiply (r, -1);
	println ("FE FLIP ", id);
	m = spawn ("script_model", from);
	m setmodel (v.model);
	m.angles = t.angles;
	if (isdefined (t.mgturret))
		t.mgturret delete();
	t tiger_bare();
	if (isdefined (t.fe_shield))
		t.fe_shield delete();
	if (isdefined (t.fe_snd))
		t.fe_snd delete();
	men = t.fe_crew;
	for (i = 0; i < men.size; i++)
	{
		if (!isalive (men[i]) || isdefined (men[i].fe_out))
			continue;
		men[i] unlink();
		men[i] linkto (m);
	}
	t hide();
	t setspeed (0, 200);
	m playsound ("fe_snd_roll");
	if (how == "tree")
		b = m off_road (v, mph, yaw, r, goal);
	else if (how == "spin")
	{
		b = floor_at (from + maps\_utility::vectormultiply (f, 620) + maps\_utility::vectormultiply (r, 60));
		m moveto (b, 2.2, 0, 1.6);
		m rotateyaw (500, 2.2, 0, 1.6);
		for (i = 0; i < 5; i++)
		{
			playfx (level._effect["fe_smoke"], m.origin + (0, 0, 20));
			wait (0.44);
		}
	}
	else if (how == "ditch")
	{
		b = floor_at (from + maps\_utility::vectormultiply (f, 520) + maps\_utility::vectormultiply (r, 330)) + (0, 0, 22);
		m rotateto ((0, yaw - 38, 0), 0.5, 0.1, 0.1);
		m moveto (floor_at (from + maps\_utility::vectormultiply (f, 280) + maps\_utility::vectormultiply (r, 120)) + (0, 0, 12), 0.6);
		wait (0.6);
		m rotateto ((34, yaw - 52, 24), 0.55, 0.1, 0.05);
		m moveto (b, 0.55, 0.1, 0);
		wait (0.55);
		m rotateto ((20, yaw - 56, 30), 0.35, 0.05, 0.2);
	}
	else if (how == "blow")
	{
		b = floor_at (from + maps\_utility::vectormultiply (f, 340)) + (0, 0, 44);
		playfx (level._effect["fe_boom"], from + (0, 0, 20));
		m rotatevelocity ((-150, 40, 100), 1.7);
		m moveto (maps\_utility::vectormultiply (from + b, 0.5) + (0, 0, 260), 0.8, 0, 0.6);
		wait (0.8);
		m moveto (b, 0.85, 0.7, 0);
		wait (0.85);
		m.angles = (0, yaw + 40, 180);
		m.origin = b + (0, 0, 50);
	}
	else
	{
		a = floor_at (from + maps\_utility::vectormultiply (f, 230) + maps\_utility::vectormultiply (r, 85)) + (0, 0, 6);
		m moveto (a, 0.6);
		m rotatevelocity ((0, -38, 14), 0.6);
		wait (0.55);
		b = floor_at (from + maps\_utility::vectormultiply (f, 560)) + (0, 0, 44);
		m rotatevelocity ((0, 72, 260), 1.6);
		m moveto (maps\_utility::vectormultiply (a + b, 0.5) + (0, 0, 120), 0.75, 0, 0.35);
		wait (0.75);
		m moveto (b, 0.8, 0.45, 0);
		wait (0.8);
		m.angles = (0, yaw + 90, 90);
	}
	if (v.dead != "")
		m setmodel (v.dead);
	boom (b, 260, 200);
	m thread smoke_on();
	for (i = 0; i < men.size; i++)
	{
		if (!isalive (men[i]) || isdefined (men[i].fe_out))
			continue;
		men[i] unlink();
		men[i].allowdeath = 1;
		men[i] dodamage (men[i].health + 100000, b);
	}
	t.health = 1;
	t notify ("death");
}

// ---------------------------------------------------------------------------- motions made of frames
key (id, i, org, ang, sec)
{
	k = spawnstruct();
	k.org = org;
	k.ang = ang;
	k.sec = sec;
	if (!isdefined (level.fe_key[id]))
		level.fe_key[id] = spawnstruct();
	if (i == 0)
		level.fe_key[id].k = [];
	level.fe_key[id].k[i] = k;
}

a_play (id, on)
{
	level notify ("fe_keys" + id);
	level notify ("fe_keysdone" + id); // an event that waits for the motion before goes on
	if (!on || !isdefined (level.fe_key[id]))
		return;
	level thread play_keys (id);
	if (level.fe_keyway[id] == "once")
		level waittill ("fe_keysdone" + id);
}

play_keys (id)
{
	level endon ("fe_keys" + id);
	wait (0.05);
	k = level.fe_key[id].k;
	println ("FE KEYS ", id, " ", k.size);
	way = level.fe_keyway[id];
	while (1)
	{
		for (i = 1; i < k.size; i++)
			key_go (id, k[i], k[i].sec);
		level notify ("fe_keysdone" + id);
		pulse ("keys" + id);
		pulse ("moved" + id);
		if (way == "once")
			break;
		if (way == "swing")
		{
			for (i = k.size - 2; i >= 0; i--)
				key_go (id, k[i], k[i + 1].sec);
		}
		else
			key_go (id, k[0], 0.05);
	}
	println ("FE KEYSEND ", id);
}

key_go (id, k, sec)
{
	e = 0;
	if (level.fe_keysoft[id] && sec > 0.2)
		e = sec * 0.3;
	list = things_of (id);
	for (i = 0; i < list.size; i++)
	{
		list[i] moveto (k.org, sec, e, e);
		list[i] rotateto (k.ang, sec, e, e);
	}
	level.fe_org[id] = k.org;
	wait (sec);
}

ban (id, i, org, r, h, team)
{
	if (i == 0)
		level.fe_ban[id] = [];
	b = spawnstruct();
	b.org = org;
	b.r = r;
	b.h = h;
	b.team = team;
	list = level.fe_ban[id];
	list[i] = b;
	level.fe_ban[id] = list;
}

// the line of a one-sided wall, piece by piece
ban_line (id, i, a, b)
{
	if (i == 0)
		level.fe_banline[id] = [];
	q = spawnstruct();
	q.a = a;
	q.b = b;
	list = level.fe_banline[id];
	list[i] = q;
	level.fe_banline[id] = list;
}

// bad places only make a way dear; this holds the men of that side at the line: who steps over it is put back
ban_guard (o)
{
	level endon ("fe_ban" + o);
	b = level.fe_ban[o];
	line = level.fe_banline[o];
	lo = line[0].a;
	hi = line[0].a;
	for (i = 0; i < line.size; i++)
	{
		p = line[i].b;
		if (p[0] < lo[0])
			lo = (p[0], lo[1], 0);
		if (p[1] < lo[1])
			lo = (lo[0], p[1], 0);
		if (p[0] > hi[0])
			hi = (p[0], hi[1], 0);
		if (p[1] > hi[1])
			hi = (hi[0], p[1], 0);
	}
	while (1)
	{
		ai = getaiarray (b[0].team);
		for (k = 0; k < ai.size; k++)
		{
			a = ai[k];
			if (!isalive (a))
				continue;
			p = a.origin;
			if (!isdefined (a.fe_free) || !isdefined (a.fe_free[o]) || isdefined (a.fe_veh) || p[0] < lo[0] - 200 || p[0] > hi[0] + 200 || p[1] < lo[1] - 200 || p[1] > hi[1] + 200)
			{
				a.fe_free[o] = p;
				continue;
			}
			q = a.fe_free[o];
			over = false;
			for (i = 0; i < line.size && !over; i++)
			{
				u = line[i].a;
				v = line[i].b;
				if (p[2] < u[2] - 60 || p[2] > u[2] + b[0].h)
					continue;
				// both ends of his step on different sides of the line, and both ends of the line on different sides of his step
				s1 = (v[0] - u[0]) * (q[1] - u[1]) - (v[1] - u[1]) * (q[0] - u[0]);
				s2 = (v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]);
				if ((s1 > 0) == (s2 > 0))
					continue;
				s1 = (p[0] - q[0]) * (u[1] - q[1]) - (p[1] - q[1]) * (u[0] - q[0]);
				s2 = (p[0] - q[0]) * (v[1] - q[1]) - (p[1] - q[1]) * (v[0] - q[0]);
				if ((s1 > 0) == (s2 > 0))
					continue;
				over = true;
			}
			if (over)
				a teleport (q);
			else
				a.fe_free[o] = p;
		}
		wait (0.05);
	}
}

// pieces that break under a vehicle, and doors in its way
crusher (v)
{
	self endon ("death");
	if (v.air)
		return;
	list = getentarray ("fe_crush", "script_noteworthy");
	doors = getentarray ("fe_door", "script_noteworthy");
	if (level.fe_shoveids.size)
		self thread shover (v);
	if (level.fe_brkids.size)
		self thread brk_drive();
	if (!list.size && !doors.size)
		return;
	while (!isdefined (self.fe_flipped))
	{
		wait (0.05);
		if (self getspeedmph() < 2)
			continue;
		f = anglestoforward (self.angles);
		p = self.origin + maps\_utility::vectormultiply (f, 95);
		for (i = 0; i < list.size; i++)
		{
			if (!isdefined (list[i]) || isdefined (list[i].fe_gone))
				continue;
			o = list[i].origin;
			if (distance ((o[0], o[1], 0), (p[0], p[1], 0)) < 92)
			{
				println ("FE CRUSH ", list[i].targetname);
				pulse ("crush" + list[i].targetname);
				list[i] thread piece_hit (f, self getspeedmph());
			}
		}
		for (i = 0; i < doors.size; i++)
		{
			if (!isdefined (doors[i]) || isdefined (doors[i].fe_gone))
				continue;
			if (doors[i] is_gate())
			{
				if (gate_hit (doors[i], p))
					doors[i] thread door_smash (self.origin);
			}
			else if (distance (doors[i] getorigin(), p) < 100)
				doors[i] thread door_smash (self.origin);
		}
	}
}

// a heavy thing in the way is pushed aside, as the Tiger in Dawnville does with the wreck
shover (v)
{
	self endon ("death");
	last = self.origin;
	while (!isdefined (self.fe_flipped))
	{
		wait (0.05);
		step = self.origin - last;
		last = self.origin;
		if (distance (step, (0, 0, 0)) < 0.2)
			continue;
		f = anglestoforward (self.angles);
		for (i = 0; i < level.fe_shoveids.size; i++)
		{
			s = level.fe_shove[level.fe_shoveids[i]];
			if (isdefined (s.busy) || distance (self.origin, s.org) > v.front + v.back + s.w + s.l)
				continue;
			// touched by the front, not brushed by the side
			if (push_need (self, v, step, s, f) <= 0)
				continue;
			d = s.org - self.origin;
			if (d[0] * f[0] + d[1] * f[1] < 0)
				continue;
			s.busy = 1;
			level thread shove (level.fe_shoveids[i], s, self, v);
		}
	}
}

positive (x)
{
	if (x < 0)
		return 0 - x;
	return x;
}

// how far the thing has to move along u until its body and the body of the vehicle no longer overlap, 0 when they do not
push_need (tank, v, step, s, u)
{
	f = anglestoforward (tank.angles);
	r = anglestoright (tank.angles);
	m = tank.origin + step + maps\_utility::vectormultiply (f, (v.front - v.back) * 0.5);
	hl = (v.front + v.back) * 0.5;
	d = s.org - m;
	ax[0] = f;
	ax[1] = r;
	ax[2] = (s.c, s.s, 0);
	ax[3] = (0 - s.s, s.c, 0);
	best = 100000;
	for (i = 0; i < 4; i++)
	{
		n = ax[i];
		reach = hl * positive (f[0] * n[0] + f[1] * n[1]) + v.half * positive (r[0] * n[0] + r[1] * n[1]);
		reach = reach + s.w * positive (ax[2][0] * n[0] + ax[2][1] * n[1]) + s.l * positive (ax[3][0] * n[0] + ax[3][1] * n[1]);
		at = d[0] * n[0] + d[1] * n[1];
		if (at >= reach || at <= 0 - reach)
			return 0;
		k = u[0] * n[0] + u[1] * n[1];
		if (k > 0.05)
			t = (reach - at) / k;
		else if (k < -0.05)
			t = (reach + at) / (0 - k);
		else
			continue;
		if (t < best)
			best = t;
	}
	return best;
}

// the thing gives way exactly as far as the vehicle comes: it is never moved through it
shove (id, s, tank, v)
{
	list = things_of (id);
	println ("FE SHOVE ", id, " ", list.size);
	pulse ("crushfe_" + id);
	r = anglestoright (tank.angles);
	// which side of the way the thing stands on: it goes to that side
	d = s.org - tank.origin;
	side = 1;
	if (d[0] * r[0] + d[1] * r[1] < 0)
		side = -1;
	if (s.side == "right")
		side = 1;
	if (s.side == "left")
		side = -1;
	arm = s.w;
	if (s.l > arm)
		arm = s.l;
	most = s.deg;
	rate = 0.8;
	if (s.how != "turn")
	{
		most = s.deg * 0.4;
		rate = 0.25;
	}
	h = spawn ("script_origin", s.org);
	h.angles = (0, 0, 0);
	for (i = 0; i < list.size; i++)
	{
		if (list[i].classname == "script_brushmodel")
			list[i] connectpaths();
		list[i] linkto (h);
	}
	h playsound ("fe_snd_break");
	h thread shove_dust();
	c0 = s.c;
	s0 = s.s;
	ang = 0;
	gone = 0;
	still = 0;
	idle = 0;
	hurt = 0;
	last = tank.origin;
	while (isdefined (tank) && still < 0.8 && idle < 3)
	{
		step = tank.origin - last;
		last = tank.origin;
		adv = distance (step, (0, 0, 0));
		h.fe_moving = undefined;
		if (adv < 0.2)
			idle = idle + 0.05;
		else
		{
			idle = 0;
			f = anglestoforward (tank.angles);
			r = anglestoright (tank.angles);
			phi = 8;
			if (s.how == "turn")
			{
				phi = 45;
				if (most > 0)
					phi = 15 + 30 * ang / most;
			}
			else if (gone > s.dist)
				phi = 45;
			u = maps\_utility::vectormultiply (f, cos (phi)) + maps\_utility::vectormultiply (r, side * sin (phi));
			if (push_need (tank, v, step, s, u) > 0)
			{
				still = 0;
				h.fe_moving = 1;
				turn = adv * rate * 57.3 / arm;
				if (turn > 4)
					turn = 4;
				if (ang + turn > most)
					turn = most - ang;
				ang = ang + turn;
				yaw = (0 - side) * ang;
				s.c = c0 * cos (yaw) - s0 * sin (yaw);
				s.s = s0 * cos (yaw) + c0 * sin (yaw);
				t = push_need (tank, v, step, s, u) + 0.5;
				gone = gone + t;
				s.org = s.org + maps\_utility::vectormultiply (u, t) + (0, 0, step[2]);
				h moveto (s.org, 0.05);
				h rotateto ((0, yaw, 0), 0.05);
			}
			else
				still = still + 0.05;
		}
		// whoever stands in between is hurt
		hurt++;
		if (hurt % 2 == 0 && isdefined (h.fe_moving) && distance (level.player.origin, h.origin) < arm * 2 && level.player istouching_any (list))
			level.player dodamage (12, h.origin);
		wait (0.05);
	}
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i]))
			continue;
		list[i] unlink();
		if (list[i].classname == "script_brushmodel")
			list[i] disconnectpaths();
	}
	h notify ("fe_still");
	h delete();
	println ("FE SHOVED ", id, " deg ", ang, " way ", gone);
	s.busy = undefined;
	if (!isdefined (s.told))
		pulse ("shoved" + id);
	s.told = 1;
}

istouching_any (list)
{
	for (i = 0; i < list.size; i++)
		if (list[i].classname == "script_brushmodel" && self istouching (list[i]))
			return true;
	return false;
}

shove_dust()
{
	self endon ("fe_still");
	while (1)
	{
		if (isdefined (self.fe_moving))
			earthquake (0.18, 0.8, self.origin, 700);
		wait (0.7);
	}
}

e_shoved (ev, o) { return fresh (ev, "shoved" + o); }

piece_hit (f, mph)
{
	self.fe_gone = 1;
	self playsound ("fe_snd_break");
	if (self.classname == "script_brushmodel")
	{
		self notsolid();
		self connectpaths();
	}
	k = 120 + mph * 9;
	self movegravity ((f[0] * k + randomint (120) - 60, f[1] * k + randomint (120) - 60, 170 + randomint (140)), 1.5);
	self rotatevelocity ((randomint (300) - 150, randomint (360) - 180, randomint (300) - 150), 1.5);
	wait (1.5);
	self hide();
}

e_crushed (ev, o) { return fresh (ev, "crushfe_" + o); }

e_doorbomb (ev, o)
{
	list = door_list (o);
	for (i = 0; i < list.size; i++)
		if (isdefined (list[i].fe_charge))
			return 1;
	return 0;
}

e_dooropen (ev, o)
{
	list = door_list (o);
	for (i = 0; i < list.size; i++)
		if (isdefined (list[i].fe_gone) || (isdefined (list[i].fe_open) && list[i].fe_open))
			return 1;
	return 0;
}

// Where the one stands who breaks this door: the nearest man, also one who is just about to come. The leaf flies away
// from him, so men who are in the house break it outwards. "side" sets it by hand
door_from (d, side)
{
	if (!isdefined (d.target) || !isdefined (level.fe_door[d.target]))
		return undefined;
	q = level.fe_door[d.target];
	if (!isdefined (q.inn))
		return undefined;
	if (side == "out")
		return q.org + (q.inn[0] * 100, q.inn[1] * 100, 0);
	if (side == "in")
		return q.org - (q.inn[0] * 100, q.inn[1] * 100, 0);
	best = undefined;
	far = 500;
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		u = level.fe_u[level.fe_unitids[i]];
		if (!isdefined (u.coming) || u.coming < 1 || !isdefined (u.sp))
			continue;
		for (k = 0; k < u.sp.size; k++)
		{
			z = u.sp[k].origin[2] - q.org[2];
			if (z > 90 || z < -90 || distance (u.sp[k].origin, q.org) >= far)
				continue;
			far = distance (u.sp[k].origin, q.org);
			best = u.sp[k].origin;
		}
	}
	if (isdefined (best))
		return best;
	men = getaiarray ("axis", "allies");
	for (i = 0; i < men.size; i++)
	{
		z = men[i].origin[2] - q.org[2];
		if (!isalive (men[i]) || z > 90 || z < -90 || distance (men[i].origin, q.org) >= far)
			continue;
		far = distance (men[i].origin, q.org);
		best = men[i].origin;
	}
	return best;
}

a_breakdoor (o, how, side)
{
	if (!isdefined (side))
		side = "";
	list = door_list (o);
	println ("FE DOOR ", o, " ", how, " ", list.size);
	for (i = 0; i < list.size; i++)
	{
		d = list[i];
		if (how == "kick")
			d thread door_kicked (door_from (d, side));
		else if (how == "smash")
			d thread door_smash (door_from (d, side));
		else if (how == "blast")
		{
			boom (d getorigin() + (0, 0, 50), 150, 90);
			d door_blown();
		}
		else if (how == "charge")
			d thread door_charge();
		else if (how == "bomb")
		{
			if (isdefined (d.target) && isdefined (level.fe_door[d.target]))
			{
				level.fe_door[d.target].kind = "bomb";
				d thread door_glow();
			}
		}
		else if (isdefined (d.target) && isdefined (level.fe_door[d.target]))
		{
			if (how == "lock")
				level.fe_door[d.target].kind = "locked";
			else
				level.fe_door[d.target].kind = "open";
		}
	}
}

// one man in the back aims a panzerfaust at the vehicle ahead
pf_man (v)
{
	self endon ("death");
	while (1)
	{
		wait (0.2);
		l = level.fe_v[v.lead];
		if (!isdefined (l) || l.lost || !isdefined (l.ent))
			return;
		if (distance (l.ent.origin, self.origin) < 1400)
			break;
	}
	g = undefined;
	for (i = self.fe_crew.size - 1; i > 0; i--)
		if (isalive (self.fe_crew[i]))
			g = self.fe_crew[i];
	if (!isdefined (g))
		return;
	println ("FE PF AIM ", v.id);
	pulse ("sigpanzerfaust");
	g.fe_pf = 1;
	g notify ("stop_loop");
	g stopanimscripted();
	g.pacifist = true;
	g bare();
	g attach ("xmodel/weapon_panzerfaust", "tag_weapon_right");
	for (i = 0; i < v.pf * 10; i++)
	{
		wait (0.1);
		if (!isalive (g) || isdefined (self.fe_flipped))
		{
			println ("FE PF STOPPED ", v.id);
			pulse ("sigpanzerfaust_vuruldu");
			return;
		}
	}
	level thread rocket_at (g.origin + (0, 0, 55), v.lead);
}

a_rocket (p, o)
{
	level thread rocket_at (place (p) + (0, 0, 40), o);
}

rocket_at (from, o)
{
	r = spawn ("script_model", from);
	r setmodel ("xmodel/weapon_panzerfaust_rocket");
	r playsound ("fe_snd_incoming");
	println ("FE ROCKET ", o);
	v = level.fe_v[o];
	for (i = 0; i < 160; i++)
	{
		if (isdefined (v) && isdefined (v.ent))
			h = v.ent.origin + (0, 0, 55);
		else if (o == "@player")
			h = level.player.origin + (0, 0, 40);
		else
			h = place (o) + (0, 0, 20);
		if (distance (r.origin, h) < 125)
			break;
		y = vectornormalize (h - r.origin);
		r.angles = vectortoangles (y);
		r moveto (r.origin + maps\_utility::vectormultiply (y, 105), 0.05);
		playfx (level._effect["fe_trail"], r.origin);
		wait (0.05);
	}
	at = r.origin;
	r delete();
	println ("FE ROCKET HIT ", o);
	if (isdefined (v) && isdefined (v.ent) && !v.god)
	{
		aboard = distance (level.player.origin, v.ent.origin) < 160;
		if (aboard)
			level.player unlink();
		level thread a_flip (o, "blow");
		if (aboard)
			level.player dodamage (level.player.health + 1000, at);
		return;
	}
	boom (at, 200, 160, "rocket");
}

// ---- one shot with a panzerfaust: a soldier gets it into his hands, goes where he has a clear shot, hits, and is again who he was
a_faust (u, p, w, safe, kill, call)
{
	if (call)
		self bring_men (u);
	else
		self till_born (u);
	list = self free_men (u);
	if (!list.size)
	{
		println ("FE FAUST nobody");
		return;
	}
	near = self faust_aim (p);
	if (w != "")
		near = self place (w);
	guy = list[near_man (list, near)];
	b = spawnstruct();
	b.org = near;
	b.who = self ents (p);
	guy thread faust_go (self, p, w, safe, kill, b, u == "@self");
	while (isalive (guy) && !isdefined (b.done))
		wait (0.1);
}

faust_aim (p)
{
	if (isdefined (level.fe_brk[p]))
		return self place (p);
	list = self ents (p);
	if (!list.size)
		return self place (p) + (0, 0, 12);
	if (isdefined (level.fe_v[p]))
		return list[0].origin + (0, 0, 55);
	if (issentient (list[0]))
		return list[0].origin + (0, 0, 36);
	return self place (p);
}

// a rocket from here arrives there
faust_clear (org, aim, room)
{
	if (distance (org, aim) < 260)
		return false;
	t = bullettrace (org + (0, 0, 46), aim, false, undefined);
	return distance (t["position"], aim) < room;
}

// the nearest place with a clear shot: where he stands, the places of the house he holds, then the path points around him
faust_spot (aim, room, bad)
{
	if (!bad.size && faust_clear (self.origin, aim, room))
		return self.origin;
	// a step out of his cover is better than a walk
	best = self faust_step (aim, room, bad);
	if (isdefined (best))
		return best;
	inn = indoors (self.origin);
	all = [];
	if (isdefined (self.fe_fjob) && self.fe_fjob.kind == "post" && isdefined (level.fe_posts[self.fe_fjob.a]))
	{
		list = level.fe_posts[self.fe_fjob.a].all;
		for (i = 0; i < list.size; i++)
			if (!isdefined (list[i].dark) && post_free (list[i], self))
				all[all.size] = list[i].org;
	}
	best = self faust_best (all, 0, 3000, aim, room, bad, inn);
	if (isdefined (best))
		return best;
	nodes = all_nodes();
	// first where it is like here, inside or outside, then anywhere
	for (n = 0; n < 2; n++)
	{
		from = 0;
		for (r = 300; r < 1300; r += 300)
		{
			all = [];
			for (i = 0; i < nodes.size; i++)
			{
				d = distance (nodes[i].origin, self.origin);
				if (d >= from && d < r)
					all[all.size] = nodes[i].origin;
			}
			best = self faust_best (all, from, r, aim, room, bad, inn);
			if (isdefined (best))
				return best;
			wait (0.05);
			from = r;
		}
		inn = !inn;
	}
	return undefined;
}

// beside him, up to five steps away: nothing between, the same floor, room to kneel
faust_step (aim, room, bad)
{
	for (r = 32; r <= 160; r += 32)
	{
		best = undefined;
		far = 1000000;
		for (a = 0; a < 360; a += 30)
		{
			q = self.origin + (cos (a) * r, sin (a) * r, 0);
			t = bullettrace (self.origin + (0, 0, 30), q + (0, 0, 30), false, undefined);
			if (t["fraction"] < 1)
				continue;
			q = floor_at (q - (0, 0, 120));
			if (q[2] - self.origin[2] > 18 || self.origin[2] - q[2] > 18)
				continue;
			skip = false;
			for (k = 0; k < bad.size; k++)
				if (distance (bad[k], q) < 28)
					skip = true;
			for (k = 0; k < 360 && !skip; k += 90)
			{
				t = bullettrace (q + (0, 0, 30), q + (cos (k) * 18, sin (k) * 18, 30), false, undefined);
				if (t["fraction"] < 1)
					skip = true;
			}
			if (skip || !faust_clear (q, aim, room) || distance (q, aim) >= far)
				continue;
			far = distance (q, aim);
			best = q;
		}
		if (isdefined (best))
		{
			println ("FE FAUST steps out ", r);
			return best;
		}
		wait (0.05);
	}
	return undefined;
}

// inn: a man who stands outside does not go into a house for it, and one inside does not leave
faust_best (all, from, to, aim, room, bad, inn)
{
	best = undefined;
	far = to;
	n = 0;
	for (i = 0; i < all.size; i++)
	{
		d = distance (all[i], self.origin);
		if (d >= far)
			continue;
		skip = false;
		for (k = 0; k < bad.size; k++)
			if (distance (bad[k], all[i]) < 60)
				skip = true;
		if (skip)
			continue;
		n++;
		if (n % 40 == 0)
			wait (0.05);
		// the floor he would stand on, not the roof above it
		q = floor_at (all[i] - (0, 0, 120));
		if (!faust_clear (q, aim, room) || indoors (q) != inn)
			continue;
		far = d;
		best = q;
	}
	return best;
}

faust_go (who, p, w, safe, kill, b, own)
{
	self endon ("death");
	was = self.fe_did;
	post = self.fe_post;
	stays = self.fe_stays;
	wide = self.goalradius;
	if (!own)
		self newtask();
	self.fe_fjob = was;
	self.fe_busy = 1;
	calm = self.pacifist;
	self.pacifist = true;
	// a man who has an enemy before him goes on shooting his rifle, also when he is peaceful: he sees nobody until he has fired
	eyes = undefined;
	if (!isdefined (self.fe_sight))
	{
		eyes = self.maxsightdistsqrd;
		self.fe_sight = eyes;
		self.maxsightdistsqrd = 1;
	}
	if (safe && !isdefined (self.magic_bullet_shield))
	{
		self.fe_lent = 1;
		self thread maps\_utility::magic_bullet_shield();
	}
	wait (0.1);
	self bare();
	self attach ("xmodel/weapon_panzerfaust", "tag_weapon_right");
	println ("FE FAUST ", self.fe, " ", self.weapon, " at ", self.origin);
	room = 70;
	if (isdefined (level.fe_v[p]))
		room = 170;
	bad = [];
	for (t = 0; t < 4; t++)
	{
		aim = who faust_aim (p);
		if (w != "")
			spot = floor_at (who place (w) + (0, 0, 20));
		else
			spot = self faust_spot (aim, room, bad);
		if (!isdefined (spot))
			break;
		if (distance (spot, self.origin) < 30)
			break;
		self.goalradius = 16;
		self setgoalpos (spot);
		self arrive (spot);
		if (distance (self.origin, spot) < 60 && (w != "" || faust_clear (self.origin, who faust_aim (p), room + 30)))
			break;
		println ("FE FAUST no way ", spot, " stands ", self.origin);
		bad[bad.size] = spot;
		// the place was chosen by hand and cannot be reached: the nearest one that will do
		w = "";
	}
	self setgoalpos (self.origin);
	aim = who faust_aim (p);
	println ("FE FAUST aims ", self.fe, " from ", self.origin, " to ", aim, " clear ", faust_clear (self.origin, aim, room));
	at = self.origin;
	self bare();
	self faust_pose (at, aim, "panzerfaust_standidle2crouchaim");
	wait (0.9);
	for (t = 0; t < 3; t++)
	{
		aim = who faust_aim (p);
		self faust_pose (at, aim, "panzerfaust_crouchaim_" + faust_high (at, aim));
		wait (0.4);
	}
	aim = who faust_aim (p);
	self faust_pose (at, aim, "panzerfaust_crouchshoot_" + faust_high (at, aim));
	wait (0.05);
	y = vectornormalize (aim - (at + (0, 0, 46)));
	from = at + (y[0] * 34, y[1] * 34, 48 + y[2] * 34);
	self playsound ("fe_snd_faust");
	playfx (level._effect["fe_faust"], from, y);
	level thread faust_fly (who, from, p, kill, b);
	wait (1.1);
	self detach ("xmodel/weapon_panzerfaust", "tag_weapon_right");
	self stopanimscripted();
	self rearm();
	self.fe_fjob = undefined;
	self.fe_busy = undefined;
	self.pacifist = calm;
	if (isdefined (eyes))
	{
		self.maxsightdistsqrd = eyes;
		self.fe_sight = undefined;
	}
	if (isdefined (self.fe_lent))
	{
		self.fe_lent = undefined;
		self notify ("stop magic bullet shield");
		self.ignoreme = (self.fe_unit.calm || isdefined (self.fe_unit.unseen));
	}
	self.goalradius = wide;
	println ("FE FAUST back ", self.fe, " ", self.weapon, " shield ", isdefined (self.magic_bullet_shield));
	b.done = 1;
	if (own)
		return;
	if (isdefined (was) && was.kind == "post" && isdefined (post) && isdefined (level.fe_posts[was.a]) && post_free (post, self))
	{
		println ("FE FAUST home ", self.fe, " ", post.org);
		self newtask();
		self.fe_did = was;
		self.fe_gar = was.mark;
		self.fe_way = 1;
		one = [];
		one[0] = self;
		self thread post_hold (post, isdefined (stays) && stays, level.fe_posts[was.a].list, was.b);
		level thread post_doors (was.b, one);
	}
	else if (isdefined (was))
		self thread take_over (was);
	else
		self after_job ("");
}

faust_high (at, aim)
{
	d = distance ((at[0], at[1], 0), (aim[0], aim[1], 0));
	up = aim[2] - at[2] - 46;
	if (up > d * 0.36)
		return "up";
	if (up < d * -0.36)
		return "down";
	return "straight";
}

faust_pose (at, aim, a)
{
	yaw = vectortoangles ((aim[0], aim[1], 0) - (at[0], at[1], 0));
	self animscripted ("fe_faust", at, (0, yaw[1], 0), level.fe_anim[a]);
	self.allowdeath = 1;
}

// the rocket follows its target to the end, so it never misses
faust_fly (who, from, p, kill, b)
{
	r = spawn ("script_model", from);
	r setmodel ("xmodel/weapon_panzerfaust_rocket");
	aim = b.org;
	for (i = 0; i < 200; i++)
	{
		if (!b.who.size || isdefined (b.who[0]))
			aim = who faust_aim (p);
		if (distance (r.origin, aim) < 150)
			break;
		y = vectornormalize (aim - r.origin);
		r.angles = vectortoangles (y);
		r moveto (r.origin + maps\_utility::vectormultiply (y, 130), 0.05);
		playfx (level._effect["fe_trail"], r.origin);
		wait (0.05);
	}
	r moveto (aim, 0.05);
	wait (0.05);
	r delete();
	println ("FE FAUST HIT ", p, " ", aim);
	v = level.fe_v[p];
	if (kill && isdefined (v) && isdefined (v.ent) && !v.god)
	{
		aboard = distance (level.player.origin, v.ent.origin) < 160;
		if (aboard)
			level.player unlink();
		level thread a_flip (p, "blow");
		if (aboard)
			level.player dodamage (level.player.health + 1000, aim);
		return;
	}
	man = undefined;
	if (b.who.size && isdefined (b.who[0]) && issentient (b.who[0]) && b.who[0] != level.player)
		man = b.who[0];
	if (isdefined (level.fe_brk[p]))
		brk_hit (p, "tank", from, 1);
	boom (aim, 200, 160, "rocket");
	if (isdefined (man) && isalive (man) && !isdefined (man.magic_bullet_shield))
		man dodamage (man.health + 500, from);
}

// a wall that comes while the player is in it would hold him: it waits until he is through
wall_solid()
{
	self endon ("fe_wall");
	self solid();
	while (level.player istouching (self))
	{
		self notsolid();
		wait (0.1);
		self solid();
	}
	self disconnectpaths();
}

a_wallon (o, on)
{
	println ("FE WALL ", o, " ", on);
	if (isdefined (level.fe_ban) && isdefined (level.fe_ban[o]))
	{
		b = level.fe_ban[o];
		for (i = 0; i < b.size; i++)
		{
			// only a hint for the way; the line itself is held by ban_guard. The engine stops the game at 33 bad places
			if (!isdefined (level.fe_bans))
				level.fe_bans = 0;
			if (on && !isdefined (b[i].put) && level.fe_bans < 7)
			{
				badplace_cylinder ("fe_ban" + o + "_" + i, -1, b[i].org, b[i].r, b[i].h, b[i].team);
				b[i].put = 1;
				level.fe_bans++;
			}
			else if (!on && isdefined (b[i].put))
			{
				badplace_delete ("fe_ban" + o + "_" + i);
				b[i].put = undefined;
				level.fe_bans--;
			}
		}
		level notify ("fe_ban" + o);
		if (on)
			level thread ban_guard (o);
		return;
	}
	list = things_of (o);
	for (i = 0; i < list.size; i++)
	{
		list[i] notify ("fe_wall");
		if (on)
			list[i] thread wall_solid();
		else
		{
			list[i] connectpaths();
			list[i] notsolid();
		}
	}
}

a_attach (o, v, on)
{
	list = things_of (o);
	t = undefined;
	if (on)
	{
		who = self ents (v);
		if (who.size)
			t = who[0];
	}
	level notify ("fe_keys" + o);
	for (i = 0; i < list.size; i++)
	{
		list[i] unlink();
		if (isdefined (t))
			list[i] linkto (t);
	}
}

drive (v, id)
{
	self endon ("death");
	self engine (1);
	self connectpaths();
	self startpath();
	self go_speed (level.fe_wp[id].speed);
	if (v.lead != "" && isdefined (level.fe_v[v.lead]))
	{
		if (v.chase)
			self thread chase_keep (v);
		else
			self thread convoy_keep (v);
	}
	if (v.rshoot)
		self thread riders_shoot (v);
	if (!v.air && !v.chase && !v.hard)
		self thread look_ahead (v);
	self thread crusher (v);
	if (v.pf > 0)
		self thread pf_man (v);
	if (v.crash != "")
		self thread flip_watch (v);
	first = 1;
	while (1)
	{
		w = level.fe_wp[id];
		if (!first)
		{
			pulse ("at" + v.id + ">" + id);
			pulse ("at>" + id);
			self came (id);
			println ("FE AT ", v.id, " ", id);
		}
		self notify ("fe_at_" + id);
		self.fe_in = id;
		self go_speed (w.speed);
		if (isdefined (w.acts))
		{
			if (w.halt)
				self brake (15);
			self [[w.acts]]();
			if (w.halt && !self.fe_hold)
				self go_speed (w.speed);
		}
		while (self.fe_hold)
			wait (0.1);
		n = next_way (w, self);
		if (!isdefined (n))
			break;
		here = getvehiclenode ("fe_" + id, "targetname");
		there = getvehiclenode ("fe_" + n, "targetname");
		if (n != w.next[0])
			self setswitchnode (here, there);
		self.fe_next = n;
		self go_speed (w.speed);
		if (isdefined (level.fe_wp[n].steer))
			self thread hard_turn (level.fe_wp[n]);
		self setwaitnode (there);
		self waittill ("reached_wait_node");
		id = n;
		first = 0;
	}
	if (v.air)
	{
		wait (0.5);
		self a_remove ("@self");
		return;
	}
	self notify ("fe_parkednow");
	self.fe_parked = 1;
	self brake (15);
	self wait_stop();
	self engine (0);
	self disconnectpaths();
	if (isdefined (self.fe_loaded))
		self thread get_out();
}

// the driver wrenches the wheel round just before the bend, as on the way through Normandy
hard_turn (w)
{
	self endon ("death");
	self notify ("fe_hardturn");
	self endon ("fe_hardturn");
	while (distance (self.origin, w.org) > 40 + self getspeedmph() * 6)
		wait (0.05);
	if (w.steer == "lr")
	{
		self wrench ("left");
		wait (1);
		self wrench ("right");
		wait (1);
		self wrench ("left");
		return;
	}
	self wrench (w.steer);
}

wrench (side)
{
	v = self.fe_v;
	println ("FE STEER ", v.id, " ", side, " ", self getspeedmph());
	if (self getspeedmph() > 8)
	{
		self playsound ("fe_snd_skid");
		if (distance (level.player.origin, self.origin) < 160)
			earthquake (0.22, 0.7, self.origin, 400);
	}
	if (v.type != "kubelwagon")
		return;
	self thread wheel_turn (side);
	for (i = 0; i < self.fe_crew.size; i++)
	{
		g = self.fe_crew[i];
		if (isdefined (g) && isalive (g) && isdefined (g.fe_place) && v.tag[g.fe_seat] == "tag_driver")
			g thread driver_turn (side, v.sit[g.fe_seat]);
	}
}

driver_turn (side, a)
{
	self notify ("fe_wrench");
	self endon ("fe_wrench");
	self endon ("death");
	self endon ("fe_standup");
	if (side == "left")
		self animscripted ("turndone", self.fe_place.origin, self.fe_place.angles, %kubelwagon_elder_drivehardleft);
	else
		self animscripted ("turndone", self.fe_place.origin, self.fe_place.angles, %kubelwagon_elder_drivehardright);
	self.allowdeath = 1;
	wait (0.05);
	self waittillmatch ("turndone", "end");
	self thread sit_there (a);
}

#using_animtree ("kubelwagon");
wheel_turn (side)
{
	self useanimtree (#animtree);
	if (side == "left")
		self setanimknobrestart (%kubelwagon_wheel_drivehardleft);
	else
		self setanimknobrestart (%kubelwagon_wheel_drivehardright);
}

#using_animtree ("generic_human");
wait_stop()
{
	for (i = 0; i < 80 && self getspeedmph() > 0.3; i++)
		wait (0.1);
}

// an event sets a vehicle on another one; nobody named: the one the player sits in
a_vchase (v, lead, pos)
{
	list = self vehs (v);
	if (!isdefined (lead) || lead == "")
		lead = ridden();
	if (lead == "")
		return;
	if (!isdefined (pos) || pos == "")
		pos = "back";
	for (i = 0; i < list.size; i++)
	{
		q = list[i];
		if (q.id == lead || q.lost)
			continue;
		println ("FE HUNT ", q.id, " ", lead, " ", pos);
		had = q.chase;
		q.cpos = pos;
		q.lead = lead;
		q.chase = 1;
		if (!isdefined (q.came))
			level thread veh_spawn (q);
		level thread set_on (q, had);
	}
}

set_on (q, had)
{
	veh_ready (q.id);
	t = q.ent;
	if (!isdefined (t))
		return;
	t.fe_hold = 0;
	t engine (1);
	if (had)
		return;
	t notify ("fe_hunt");
	t thread chase_keep (q);
	if (!q.rshoot)
		t thread riders_shoot (q);
}

// the vehicle the player sits in; not aboard yet: one he may get into
ridden()
{
	may = "";
	for (i = 0; i < level.fe_vehids.size; i++)
	{
		v = level.fe_v[level.fe_vehids[i]];
		if (v.lost)
			continue;
		if (isdefined (v.pin))
			return v.id;
		if (isdefined (v.enter) && may == "")
			may = v.id;
	}
	return may;
}

vehs (ref)
{
	out = [];
	if (isdefined (ref) && isdefined (level.fe_v[ref]))
		out[0] = level.fe_v[ref];
	else if (isdefined (ref) && ref == "@self")
	{
		l = self ents (ref);
		for (i = 0; i < l.size; i++)
			if (isdefined (l[i].fe_v))
				out[out.size] = l[i].fe_v;
	}
	else if (isdefined (ref))
	{
		for (i = 0; i < level.fe_vehids.size; i++)
			if (isdefined (level.fe_v[level.fe_vehids[i]].tags[ref]))
				out[out.size] = level.fe_v[level.fe_vehids[i]];
	}
	return out;
}

a_vgo (v)
{
	veh_ready (v);
	// it does not leave without those who are just getting in
	if (isdefined (level.fe_v[v]))
		for (i = 0; i < 950 && isdefined (level.fe_v[v].boarding) && level.fe_v[v].boarding > 0; i++)
			wait (0.1);
	list = self ents (v);
	for (i = 0; i < list.size; i++)
	{
		list[i].fe_hold = 0;
		list[i] engine (1);
		list[i] go_speed (0);
	}
}

a_vstop (v)
{
	veh_ready (v);
	list = self ents (v);
	for (i = 0; i < list.size; i++)
	{
		list[i].fe_hold = 1;
		list[i] brake (9);
		list[i] engine (0);
	}
}

a_vspeed (v, n)
{
	veh_ready (v);
	list = self ents (v);
	for (i = 0; i < list.size; i++)
	{
		list[i].fe_mph = n;
		list[i] go_speed (n);
	}
}

a_unload (v, who, u, how, an)
{
	veh_ready (v);
	list = self ents (v);
	men = [];
	if (who == "pick")
		men = self men_of (u);
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i].fe_loaded))
			continue;
		list[i] brake (9);
		list[i] get_out (who, men, how, an);
	}
}

// does this man of the crew get out with an order for some of them only
out_too (v, who, men)
{
	if (!isdefined (who) || who == "")
		return true;
	if (who == "stay")
	{
		k = self.fe_seat;
		if (k >= 100)
			k = k - 100;
		else
			k = v.seatno[k];
		return (k != 0);
	}
	for (i = 0; i < men.size; i++)
		if (men[i] == self)
			return true;
	return false;
}

get_out (who, men, how, an)
{
	some = isdefined (who) && who != "";
	if (!some)
		self.fe_loaded = undefined;
	self wait_stop();
	if (!some)
		self notify ("unload");
	// the player who came with them is free as well
	if (!some && isdefined (self.fe_v.pman))
		self.fe_v.pman = undefined;
	self.fe_left = 0;
	for (i = 0; i < self.fe_crew.size; i++)
		if (isalive (self.fe_crew[i]) && !isdefined (self.fe_crew[i].fe_out) && self.fe_crew[i] out_too (self.fe_v, who, men))
		{
			self.fe_crew[i].fe_going = 1;
			self.fe_crew[i] thread crew_out (self);
			if (isdefined (self.fe_crew[i].fe_place))
				self.fe_crew[i] thread stand_up (self, i * 0.35, how, an);
		}
	for (i = 0; i < 100; i++)
	{
		wait (0.1);
		n = 0;
		for (k = 0; k < self.fe_crew.size; k++)
			if (isalive (self.fe_crew[k]) && !isdefined (self.fe_crew[k].fe_out) && isdefined (self.fe_crew[k].fe_going))
				n++;
		if (!n)
			break;
	}
	println ("FE UNLOADED ", self.fe);
	if (self.fe_v.crewdo == "cover" && !isdefined (self.fe_crewjob) && isdefined (self.fe_v.crewplan))
		self thread a_cover (self.fe, self.fe_v.crewplan, self.fe_v.crewcov, 0);
}

// a friend who got wedged where he left the truck never comes, and as a living man he keeps the reinforcements away.
// As long as nobody looks he is put on the next place from which one can walk; when that does not help, near the player
out_free()
{
	self endon ("death");
	if (self.team != "allies")
		return;
	wait (6);
	old = self.origin;
	same = 0;
	tries = 0;
	while (tries < 8)
	{
		wait (4);
		if (distance (self.origin, old) < 10)
			same++;
		else
			same = 0;
		old = self.origin;
		if (same < 3 || isdefined (self.fe_busy) || !isdefined (self.fe_did))
			continue;
		to = undefined;
		if (self.fe_did.kind == "follow" && self.fe_did.a == "@player")
			to = level.player.origin;
		else if (self.fe_did.kind == "post" && isdefined (self.fe_post))
			to = self.fe_post.org;
		if (!isdefined (to) || distance (self.origin, to) < 700 || man_seen (self.origin))
			continue;
		if (isdefined (self.enemy) && isalive (self.enemy) && self cansee (self.enemy))
			continue;
		p = self out_place (tries);
		tries++;
		same = 0;
		if (!isdefined (p))
			continue;
		println ("FE FREED ", self.fe, " from ", self.origin, " to ", p);
		self jump_to (p + (0, 0, 2));
		old = self.origin;
	}
}

out_place (tries)
{
	mid = self.origin;
	near = 60 + tries * 90;
	far = 900;
	if (tries > 2)
	{
		mid = level.player.origin;
		near = 500;
		far = 1600;
	}
	all = all_nodes();
	men = getaiarray ("axis", "allies");
	bad = [];
	for (t = 0; t < 12; t++)
	{
		best = undefined;
		d0 = far;
		for (i = 0; i < all.size; i++)
		{
			d = distance (all[i].origin, mid);
			if (d < near || d >= d0 || isdefined (bad[i]) || positive (all[i].origin[2] - mid[2]) > 100)
				continue;
			d0 = d;
			best = i;
		}
		if (!isdefined (best))
			return undefined;
		bad[best] = 1;
		free = !man_seen (all[best].origin);
		for (i = 0; i < men.size && free; i++)
			if (men[i] != self && isalive (men[i]) && distance (men[i].origin, all[best].origin) < 50)
				free = false;
		if (free)
			return all[best].origin;
		wait (0.05);
	}
	return undefined;
}

crew_out (t)
{
	self endon ("death");
	self thread out_guard();
	self waittill ("jumpedout");
	if (!isdefined (self.fe_out))
		self rode ("out", t.fe_v.id);
	self.fe_out = 1;
	self unlink();
	self.pacifist = false;
	self.ignoreme = false;
	self.allowdeath = 1;
	self free_stance ();
	self.goalradius = 600;
	self thread out_free();
	if (isdefined (t.fe_crewjob))
		self thread hunt (t.fe_crewjob);
	else if (t.fe_v.crewwp != "")
		self thread walk (t.fe_v.crewwp, "", 0);
	else if (t.fe_v.crewdo == "follow")
		self thread follow_player();
	else if (t.fe_v.crewdo == "near")
	{
		self did ("near");
		self thread near_cover();
	}
	else if (t.fe_v.crewdo == "stay" || t.fe_v.crewdo == "cover")
		self setgoalpos (self.origin);
	else
		self thread hunt ("@player");
}

out_guard()
{
	self endon ("death");
	self endon ("jumpedout");
	wait (8);
	self stopanimscripted();
	self unlink();
	self notify ("jumpedout");
}

// ---- tank guns
mg_set (on)
{
	if (!isdefined (self.mgturret))
		return;
	self.fe_mgwant = on;
	// in a Tiger and a T-34 the gun of front_gun fires in its place
	if (on && !isdefined (self.fe_quiet) && !isdefined (self.fe_front))
	{
		self maps\_tankgun::mgon();
		if (isdefined (self.fe_v) && isdefined (self.fe_v.mgacc))
			self.mgturret setturretaccuracy (self.fe_v.mgacc);
	}
	else
		self maps\_tankgun::mgoff();
}

permission (v)
{
	self endon ("death");
	if (v.fire == "begin")
		self.fe_gun = 1;
	if (v.mgfire == "begin" && isdefined (self.mgturret))
		self mg_set (1);
	if (v.fire == "wp" || v.mgfire == "wp")
	{
		self waittill ("fe_at_" + v.firewp);
		if (v.fire == "wp")
			self.fe_gun = 1;
		if (v.mgfire == "wp" && isdefined (self.mgturret))
			self mg_set (1);
		println ("FE FIRE ALLOWED ", v.id);
	}
	if (v.fire != "zone" && v.mgfire != "zone")
		return;
	was = 0;
	while (1)
	{
		now = (level count_in (self.fe_target, v.firezone) > 0);
		if (now != was)
		{
			was = now;
			println ("FE ZONE FIRE ", v.id, " ", now);
			if (v.fire == "zone")
				self.fe_gun = now;
			if (v.mgfire == "zone" && isdefined (self.mgturret))
			{
				if (now)
					self mg_set (1);
				else
					self mg_set (0);
			}
		}
		wait (0.25);
	}
}

// the nearest target of the main gun, never one of the men who come to blow up the tank
tank_foe()
{
	list = self ents (self.fe_target);
	best = 7000;
	if (level.fe_fog * 0.8 < best)
		best = level.fe_fog * 0.8;
	foe = undefined;
	for (i = 0; i < list.size; i++)
	{
		if (isdefined (list[i].fe_hunter))
			continue;
		d = distance (list[i].origin, self.origin);
		if (d < best && d > 150)
		{
			best = d;
			foe = list[i];
		}
	}
	return foe;
}

gun_loop (v)
{
	self endon ("death");
	while (1)
	{
		wait (0.25);
		if (!self.fe_gun || isdefined (self.fe_quiet))
			continue;
		foe = self tank_foe();
		if (isdefined (self.fe_still))
		{
			// men are on the turret: it keeps its direction and the gun goes on firing that way
			if (!isdefined (self.fe_aimspot) || !isdefined (foe) && !isdefined (level.fe_org[self.fe_target]))
				continue;
			self notify ("turret_fire");
			pulse ("shot" + self.fe);
			println ("FE SHOT still ", self.fe);
		}
		else if (!isdefined (foe))
		{
			list = self ents (self.fe_target);
			if (!isdefined (level.fe_org[self.fe_target]) || list.size)
				continue;
			foe = spawn ("script_origin", level.fe_org[self.fe_target]);
			self shot (foe, v.miss, 1);
			foe delete();
			if (isdefined (level.fe_brk[self.fe_target]))
				brk_hit (self.fe_target, "tank", self.origin, 1);
		}
		else
			self shot (foe, v.miss, 0);
		wait (v.rate * 0.75 + randomfloat (v.rate * 0.5));
	}
}

// The turret stops turning so that men can climb it. It stays on the enemy it has now and may go on firing at that place
turret_still()
{
	self.fe_still = 1;
	p = self gettagorigin ("tag_turret");
	foe = undefined;
	if (self.fe_v.gun)
		foe = self tank_foe();
	if (isdefined (foe))
		at = foe.origin + (0, 0, 40);
	else if (self.fe_v.gun && isdefined (level.fe_org[self.fe_target]))
		at = level.fe_org[self.fe_target];
	else
	{
		f = anglestoforward (self gettagangles ("tag_turret"));
		at = p + (f[0] * 2000, f[1] * 2000, f[2] * 2000);
	}
	o = spawn ("script_origin", at);
	if (isdefined (foe) || self.fe_v.gun && isdefined (level.fe_org[self.fe_target]))
		self.fe_aimspot = o;
	self setturrettargetent (o, (0, 0, 0));
	return o;
}

shot (foe, miss, force)
{
	self endon ("death");
	off = (0, 0, 40);
	if (miss > 0)
		off = (randomfloat (miss * 2) - miss, randomfloat (miss * 2) - miss, 20 + randomfloat (40));
	self.fe_shooting = 1;
	self setturrettargetent (foe, off);
	self.fe_aimed = undefined;
	self thread aim_wait();
	for (i = 0; i < 50 && !isdefined (self.fe_aimed) && !isdefined (self.fe_still); i++)
		wait (0.1);
	self notify ("fe_aimstop");
	// an ordered shot goes first
	if (!force && isdefined (self.fe_order))
		return;
	if (!isdefined (foe) || isdefined (self.fe_still) || (!self.fe_gun && !force))
	{
		if (!isdefined (self.fe_still))
			self clearturrettarget();
		self.fe_shooting = undefined;
		return;
	}
	self notify ("turret_fire");
	self.fe_shotdone = 1;
	pulse ("shot" + self.fe);
	println ("FE SHOT ", self.fe, " ", distance (self.origin, foe.origin), " ", gettime());
	wait (0.6);
	if (!isdefined (self.fe_still))
		self clearturrettarget();
	self.fe_shooting = undefined;
}

aim_wait()
{
	self endon ("death");
	self endon ("fe_aimstop");
	self waittill ("turret_on_vistarget");
	self.fe_aimed = 1;
}

a_vfire (v, on)
{
	veh_ready (v);
	list = self ents (v);
	for (i = 0; i < list.size; i++)
		list[i].fe_gun = on;
}

a_vmg (v, on)
{
	veh_ready (v);
	list = self ents (v);
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i].mgturret))
			continue;
		if (on)
			list[i] mg_set (1);
		else
			list[i] mg_set (0);
	}
}

a_vtarget (v, p)
{
	veh_ready (v);
	list = self ents (v);
	for (i = 0; i < list.size; i++)
		list[i].fe_target = p;
}

shot_run (o)
{
	self endon ("death");
	self shot (o, 0, 1);
	// also when it could not fire: nobody waits for it any longer
	self.fe_shotover = 1;
}

a_vshot (v, p, key)
{
	veh_ready (v);
	o = spawn ("script_origin", self place (p));
	list = self ents (v);
	for (i = 0; i < list.size; i++)
		if (list[i].fe_v.gun)
		{
			k = list[i];
			// a shot of its own may still be on the way
			for (j = 0; j < 20 && isdefined (k) && isdefined (k.fe_shooting); j++)
				wait (0.05);
			if (!isdefined (k))
				continue;
			k.fe_shotdone = undefined;
			k.fe_shotover = undefined;
			k.fe_order = 1;
			k thread shot_run (o);
			for (j = 0; j < 160 && isdefined (k) && k.health > 0 && !isdefined (k.fe_shotdone) && !isdefined (k.fe_shotover); j++)
				wait (0.05);
			// the shell flies 10000 units a second: all happens when it strikes
			if (isdefined (k) && isdefined (k.fe_shotdone))
			{
				far = distance (k.origin, o.origin) / 10000;
				if (far > 0.05)
					wait (far);
			}
			if (isdefined (level.fe_brk[p]) && isdefined (k) && isdefined (k.fe_shotdone))
				brk_hit (p, "tank", k.origin, 1);
			if (isdefined (k) && isdefined (k.fe_shotdone))
				self ruin_go (p, key, k.origin);
			println ("FE STRIKE ", p, " ", gettime());
			for (j = 0; j < 20 && isdefined (k) && k.health > 0 && !isdefined (k.fe_shotover); j++)
				wait (0.05);
			if (isdefined (k))
				k.fe_order = undefined;
		}
	wait (0.5);
	o delete();
}

// 100 + number: a place that somebody takes during the mission
free_seat (v, want)
{
	for (s = 0; s < v.seats; s++)
	{
		if (want == "" && v.gunner[100 + s])
			continue;
		if (want != "" && v.place[100 + s] != want)
			continue;
		if (!(self seat_taken (v, s)))
			return 100 + s;
	}
	if (want == "")
		return -1;
	println ("FE WARN the place is taken: ", want, " ", v.id);
	return self free_seat (v, "");
}

// a point of the vehicle in the world: forward, left, up; and back again
veh_point (p)
{
	return self.origin + maps\_utility::vectormultiply (anglestoforward (self.angles), p[0]) - maps\_utility::vectormultiply (anglestoright (self.angles), p[1]) + maps\_utility::vectormultiply (anglestoup_of (self.angles), p[2]);
}

veh_local (org)
{
	d = org - self.origin;
	f = anglestoforward (self.angles);
	r = anglestoright (self.angles);
	u = anglestoup_of (self.angles);
	return (d[0] * f[0] + d[1] * f[1] + d[2] * f[2], 0 - (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]), d[0] * u[0] + d[1] * u[1] + d[2] * u[2]);
}

// carries somebody to a point of the vehicle, also when it drives
veh_carry (t, p, speed)
{
	a = t veh_local (self.origin);
	sec = distance (a, p) / speed;
	if (sec < 0.1)
		sec = 0.1;
	n = (int) (sec * 10 + 0.5);
	if (n < 1)
		n = 1;
	if (t getspeedmph() < 1)
	{
		self moveto (t veh_point (p), n * 0.1);
		wait (n * 0.1);
		return;
	}
	for (i = 1; i <= n && isdefined (t); i++)
	{
		k = i / (n * 1.0);
		self moveto (t veh_point ((a[0] + (p[0] - a[0]) * k, a[1] + (p[1] - a[1]) * k, a[2] + (p[2] - a[2]) * k)), 0.1);
		wait (0.1);
	}
}

// the player walks round the vehicle and climbs in, instead of standing in it all at once
ride_walk (t, v, seat)
{
	a = t veh_local (level.player.origin);
	o = spawn ("script_origin", level.player.origin);
	level.player playerlinkto (o);
	side = v.half + 32;
	if (a[1] < 0)
		side = 0 - side;
	way = [];
	if (isdefined (v.bed))
	{
		tail = 0 - v.back - 30;
		if (a[0] > tail)
		{
			if (a[0] > v.front || (a[1] < v.half + 20 && a[1] > 0 - v.half - 20))
				way[way.size] = (a[0], side, 0);
			way[way.size] = (tail, side, 0);
		}
		way[way.size] = (tail, 0, 0);
		up = (tail, 0, v.bed[2] + 6);
		over = (0 - v.back + 20, 0, v.bed[2] + 6);
	}
	else
	{
		way[way.size] = (seat[0], side, 0);
		up = (seat[0], side, seat[2] * 0.6);
		over = (seat[0], side * 0.4, seat[2] + 4);
	}
	for (i = 0; i < way.size && isdefined (t); i++)
	{
		g = floor_by (t veh_point ((way[i][0], way[i][1], 40)));
		q = t veh_local (g);
		o veh_carry (t, (way[i][0], way[i][1], q[2] + 1), 200);
	}
	if (isdefined (t))
		o veh_carry (t, up, 85);
	if (isdefined (t))
		o veh_carry (t, over, 110);
	if (isdefined (t))
		o veh_carry (t, seat, 110);
	level.player unlink();
	o delete();
	println ("FE RIDE in ", v.id, " ", gettime());
}

// where a man stands before he climbs in
seat_taken (v, s)
{
	for (i = 0; i < self.fe_crew.size; i++)
	{
		g = self.fe_crew[i];
		if (!isdefined (g) || !isalive (g) || isdefined (g.fe_out))
			continue;
		k = g.fe_seat;
		if (k >= 100)
			k = k - 100;
		else
			k = v.seatno[k];
		if (k == s)
			return true;
	}
	// kept for a man who is still on his way
	if (isdefined (v.kept) && isdefined (v.kept[s]) && isalive (v.kept[s]) && isdefined (v.kept[s].fe_boards))
		return true;
	return false;
}

// where he stands before he gets in, and the motion with the point it was made round
board_way (q, s, how, an)
{
	w = spawnstruct();
	w.mo = "";
	w.here = 0;
	w.key = "seat" + s;
	tail = q.tail[s];
	if (tail)
		w.key = "tail";
	a = q.inby[s];
	at = q.inat[s];
	if (tail && q.mod == "truck" && how == "c2")
		a = "germantruck_guyA_climbin";
	else if (tail && q.mod == "truck" && how == "c3")
		a = "germantruck_guyB_climbin";
	else if (how == "step" || how == "own")
		a = "";
	if (a != "")
	{
		w.org = self gettagorigin (at);
		w.ang = self gettagangles (at);
		w.mo = a;
		w.pos = floor_by (getstartorigin (w.org, w.ang, level.fe_anim[a]) + (0, 0, 20));
		return w;
	}
	if (tail)
		p = self veh_point ((0 - q.back - 34, 0, 10));
	else
	{
		side = q.half + 30;
		if (q.off[s][1] < 0)
			side = 0 - side;
		p = self veh_point ((q.off[s][0], side, 10));
	}
	w.pos = floor_by (p + (0, 0, 20));
	if (how == "own" && an != "")
	{
		w.mo = an;
		w.here = 1;
	}
	return w;
}

// the door of the German truck moves with its driver, as in the original missions
truck_door (v, a)
{
	if (!isdefined (v.doortree))
		return;
	self [[v.doortree]]();
	self setanimknobrestart (level.fe_anim[a]);
	maps\_utility::playsoundinspace (v.doorsnd, self gettagorigin ("tag_driver"));
}

// one man runs to the vehicle, waits for his turn and climbs in. He does not stop to fight on the way
board_man (t, q, want, how, an)
{
	self endon ("death");
	t0 = gettime();
	still = 0;
	put = 0;
	at = self.origin;
	s = t free_seat (q, want);
	if (s < 0)
	{
		println ("FE WARN no free place in ", q.id);
		self board_off ();
		return;
	}
	q.kept[s - 100] = self;
	while (1)
	{
		if (!isdefined (t) || q.lost)
		{
			self board_off ();
			return;
		}
		self.pacifist = true;
		self.ignoreme = true;
		self.fe_busy = 1;
		w = t board_way (q, s, how, an);
		p = w.pos;
		d = distance (self.origin, p);
		free = !isdefined (q.climber) || !isdefined (q.climber[w.key]) || !isalive (q.climber[w.key]) || q.climber[w.key] == self;
		if (d < 130 && free)
			break;
		self.goalradius = 70;
		self setgoalpos (p);
		wait (0.25);
		if (distance (self.origin, at) > 6)
		{
			still = 0;
			at = self.origin;
			continue;
		}
		still++;
		if (d < 130)
			continue;
		// wedged on the way: he comes on where nobody looks, and only after a long time in sight of the player
		late = gettime() - t0;
		if (still > 12 && d < 420)
		{
			self walk_through (p);
			still = 0;
		}
		else if ((still > 24 && !man_seen (self.origin) && !man_seen (p)) || late > 45000)
		{
			println ("FE BOARD put ", self.fe, " from ", self.origin);
			self jump_to (p + (0, 0, 2));
			still = 0;
			put++;
		}
	}
	q.climber[w.key] = self;
	self.fe_out = undefined;
	self.fe_seat = s;
	// one who got out before and comes back is in the list already
	old = 0;
	for (k = 0; k < t.fe_crew.size; k++)
		if (isdefined (t.fe_crew[k]) && t.fe_crew[k] == self)
			old = 1;
	if (!old)
		t.fe_crew[t.fe_crew.size] = self;
	self.goalradius = 16;
	self setgoalpos (p);
	for (k = 0; k < 15 && distance ((self.origin[0], self.origin[1], 0), (p[0], p[1], 0)) > 26; k++)
		wait (0.1);
	self walk_through (p);
	if (!isdefined (t))
		return;
	m = spawn ("script_origin", self.origin);
	w = t board_way (q, s, how, an);
	if (w.mo != "")
	{
		self linkto (t);
		if (w.here)
			self animscripted ("fe_climb", self.origin, (0, vectortoangles (t.origin - self.origin)[1], 0), level.fe_anim[w.mo]);
		else
			self animscripted ("fe_climb", w.org, w.ang, level.fe_anim[w.mo]);
		if (w.mo == "germantruck_driver_climbin")
			t thread truck_door (q, "germantruck_truck_climbin");
		self.allowdeath = 1;
		self waittillmatch ("fe_climb", "end");
		self unlink();
		m.origin = self.origin;
		self linkto (m);
	}
	else
	{
		self linkto (m);
		a = t veh_local (self.origin);
		if (q.tail[s])
		{
			// over the tail and down to the floor of the bed
			top = 54;
			if (q.mod == "halftrack")
				top = 84;
			m veh_carry (t, (a[0], a[1], top), 110);
			m veh_carry (t, (0 - q.back + 24, 0, top), 110);
		}
		else
			m veh_carry (t, (a[0], a[1], 22), 90);
	}
	// the next one may come up while he goes to his place
	q.climber[w.key] = undefined;
	if (isdefined (t))
	{
		if (q.tag[s] != "")
			to = t veh_local (t gettagorigin (q.tag[s]));
		else
			to = q.off[s];
		if (q.tail[s])
			to = (to[0], to[1], 44);
		m veh_carry (t, to, 110);
	}
	self unlink();
	m delete();
	if (!isdefined (t))
		return;
	t take_seat (q, self);
	self.fe_boards = undefined;
	self rode ("in", q.id);
	println ("FE BOARD ", q.id, " seat ", s - 100, " ", w.mo, " ", self.name, " after ", gettime() - t0, " put ", put);
}

// the last steps at a walk, through whatever holds him
walk_through (p)
{
	d = distance (self.origin, p);
	if (d < 6)
		return;
	m = spawn ("script_origin", self.origin);
	self linkto (m);
	m moveto (p + (0, 0, 1), d / 150 + 0.05);
	wait (d / 150 + 0.1);
	self unlink();
	m delete();
}

board_off ()
{
	self.fe_boards = undefined;
	self.fe_busy = undefined;
	self.pacifist = self.fe_unit.calm;
	self.ignoreme = self.fe_unit.calm;
}

a_board (u, v, want, how, an)
{
	veh_ready (v);
	t = level.fe_v[v].ent;
	if (!isdefined (t))
		return;
	q = level.fe_v[v];
	if (!isdefined (q.seats))
	{
		println ("FE WARN nobody can get into ", v);
		return;
	}
	if (!isdefined (q.boarding))
		q.boarding = 0;
	if (!isdefined (q.kept))
	{
		q.kept = [];
		q.climber = [];
	}
	q.boarding++;
	list = self movers (u);
	for (i = 0; i < list.size; i++)
	{
		// the same order twice: he goes on with the first, and one who sits there already stays
		if (isdefined (list[i].fe_boards))
			continue;
		seated = 0;
		for (k = 0; k < t.fe_crew.size; k++)
			if (isdefined (t.fe_crew[k]) && t.fe_crew[k] == list[i] && !isdefined (list[i].fe_out))
				seated = 1;
		if (seated)
			continue;
		list[i] newtask_soft (self);
		list[i].fe_boards = 1;
		list[i] thread board_man (t, q, want, how, an);
		wait (0.05);
	}
	for (k = 0; k < 360; k++)
	{
		wait (0.25);
		n = 0;
		for (i = 0; i < list.size; i++)
			if (isalive (list[i]) && isdefined (list[i].fe_boards))
				n++;
		if (!n || !isdefined (t) || q.lost)
			break;
	}
	q.boarding--;
	if (isdefined (t) && list.size)
		t.fe_loaded = 1;
	wait (0.5);
}

anglestoup_of (a)
{
	f = anglestoforward (a);
	r = anglestoright (a);
	return (r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]);
}

// fights everybody but the player
spare_player()
{
	self endon ("death");
	acc = self.accuracy;
	self.accuracy = 0;
	self.pacifist = true;
	quiet = 1;
	while (1)
	{
		wait (0.1);
		// a man who must not shoot at anybody does not look for another enemy either
		if (self.fe_unit.calm)
		{
			if (!quiet)
				self.pacifist = true;
			quiet = 1;
			continue;
		}
		best = undefined;
		d = 4000;
		foe = "allies";
		if (self.team == "allies")
			foe = "axis";
		list = getaiarray (foe);
		for (i = 0; i < list.size; i++)
		{
			n = distance (list[i].origin, self.origin);
			if (isalive (list[i]) && n < d)
			{
				d = n;
				best = list[i];
			}
		}
		if (!isdefined (best))
		{
			self.pacifist = true;
			quiet = 1;
			continue;
		}
		if (quiet)
		{
			self.pacifist = false;
			quiet = 0;
		}
		self.favoriteenemy = best;
		if (isdefined (self.enemy) && self.enemy != level.player)
			self.accuracy = acc;
		else
			self.accuracy = 0;
	}
}

// The mission starts with the player on one of the seats. He stays there until the men get out, the vehicle is lost or the scenario lets him go
player_seat (v)
{
	self.fe_loaded = 1;
	v.pin = 1;
	self seat_link (v);
	level.player setplayerangles ((0, self.angles[1], 0));
	pulse ("entered" + v.id);
	println ("FE PSTART ", v.id, " ", level.player.origin);
	while (isdefined (self) && self.health > 0 && !v.lost && isdefined (v.pin) && isdefined (v.pman))
		wait (0.1);
	v.pman = undefined;
	if (!isdefined (v.pin))
		return;
	if (isdefined (self))
		level a_ride (v.id, 0);
	else
	{
		v.pin = undefined;
		level.player unlink();
	}
	println ("FE PSTART free ", v.id, " ", level.player.origin);
}

// a point of the vehicle that carries the player
seat_link (v)
{
	o = v.pseat;
	f = anglestoforward (self.angles);
	r = anglestoright (self.angles);
	u = anglestoup_of (self.angles);
	s = spawn ("script_origin", self.origin + maps\_utility::vectormultiply (f, o[0]) - maps\_utility::vectormultiply (r, o[1]) + maps\_utility::vectormultiply (u, o[2]));
	s.angles = self.angles;
	s linkto (self);
	self.fe_pseat = s;
	level.player setorigin (s.origin);
	level.player playerlinkto (s);
}

a_ride (v, on, pl, go, how)
{
	veh_ready (v);
	t = level.fe_v[v].ent;
	if (!isdefined (t))
		return;
	level.fe_v[v].pin = undefined;
	if (on)
	{
		q = level.fe_v[v];
		q.pin = 1;
		if (isdefined (pl) && pl != "" && isdefined (q.pseats) && isdefined (q.pseats[pl]))
			q.pseat = q.pseats[pl];
		if (isdefined (q.pseat))
			seat = q.pseat;
		else
			seat = t veh_local (t gettagorigin ("tag_player"));
		// from far away, as at the start of a scene, he is put there
		d = distance (level.player.origin, t.origin);
		if (!(isdefined (go) && go == "put") && !q.air && d < 600 && distance (t veh_local (level.player.origin), seat) > 40)
		{
			if (!isdefined (q.boarding))
				q.boarding = 0;
			q.boarding++;
			ride_walk (t, q, seat);
			q.boarding--;
			if (!isdefined (t))
				return;
		}
		pulse ("entered" + v);
		if (isdefined (level.fe_v[v].pseat))
		{
			o = level.fe_v[v].pseat;
			t seat_link (level.fe_v[v]);
			println ("FE PSEAT ", v, " ", o);
			return;
		}
		level.player setorigin (t gettagorigin ("tag_player"));
		level.player playerlinkto (t, "tag_player", (0.1, 0.6, 0.9));
	}
	else
	{
		pulse ("exited" + v);
		was = level.player.origin;
		level.player unlink();
		if (isdefined (t.fe_pseat))
			t.fe_pseat delete();
		// he stands free in the open back and jumps down when he likes
		if (isdefined (level.fe_v[v].bed) && t.health > 0 && !(isdefined (how) && how == "side"))
		{
			b = level.fe_v[v].bed;
			f = anglestoforward (t.angles);
			r = anglestoright (t.angles);
			u = anglestoup_of (t.angles);
			d = was - t.origin;
			x = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
			y = d[0] * r[0] + d[1] * r[1] + d[2] * r[2];
			if (x < b[0])
				x = b[0];
			if (x > b[1])
				x = b[1];
			if (y < -20)
				y = -20;
			if (y > 20)
				y = 20;
			level.player setorigin (t.origin + maps\_utility::vectormultiply (f, x) + maps\_utility::vectormultiply (r, y) + maps\_utility::vectormultiply (u, b[2] + 3));
			println ("FE RIDE free ", v, " ", level.player.origin);
			return;
		}
		r = maps\_utility::vectormultiply (anglestoright (t.angles), 90);
		level.player setorigin (t.origin + r + (0, 0, 20));
	}
}

// may the player get out by himself
a_leave (v, how)
{
	if (isdefined (level.fe_v[v]))
		level.fe_v[v].leave = how;
}

// ---------------------------------------------------------------------------- speech, sound, text
// the game draws the subtitles itself, the text is in the sound table (column "subtitle").
// quiet: a silent sound that only carries a text
a_say (u, snd, quiet, sec, face)
{
	list = self ents (u);
	who = undefined;
	if (list.size)
		who = list[0];
	level.fe_saying = undefined;
	if (snd != "")
	{
		if (isdefined (who) && who != level.player && issentient (who))
		{
			f = undefined;
			if (isdefined (face) && face != "")
				f = level.fe_anim[face];
			who thread animscripts\face::sayspecificdialogue (f, snd, 1.0, "fe_said");
			who thread said_wait();
		}
		else
		{
			// a radio, a loudspeaker, a vehicle: the voice comes from there
			if (u != "" && u != "@self" && u != "@player")
				level thread voice_at (self place (u), snd);
			else
				level.player thread plain_sound (snd);
		}
		limit = 12;
		if (sec > 0)
			limit = sec;
		for (i = 0; i < limit * 10 && !isdefined (level.fe_saying); i++)
			wait (0.1);
	}
	else
	{
		a_sub (quiet);
		wait (sec);
	}
	println ("FE SAID ", snd, quiet);
}

said_wait()
{
	self endon ("death");
	self waittill ("fe_said");
	level.fe_saying = 1;
}

voice_at (org, snd)
{
	o = spawn ("script_origin", org + (0, 0, 30));
	o playsound (snd, "fe_done");
	o waittill ("fe_done");
	level.fe_saying = 1;
	o delete();
}

plain_sound (snd)
{
	o = spawn ("script_origin", self.origin + (0, 0, 60));
	o playsound (snd, "fe_done");
	o waittill ("fe_done");
	level.fe_saying = 1;
	o delete();
}

a_sub (quiet)
{
	if (quiet == "")
		return;
	println ("FE SUB ", quiet);
	level thread sub_play (quiet);
}

sub_play (quiet)
{
	o = spawn ("script_origin", level.player.origin + (0, 0, 60));
	o playsound (quiet, "fe_done");
	o waittill ("fe_done");
	o delete();
}

a_talk (id)
{
	self [[level.fe_talk[id]]]();
	pulse ("talk" + id);
	println ("FE TALKED ", id);
}

// hold: the next step waits until the sound is over
a_sound (snd, p, hold)
{
	o = spawn ("script_origin", self place (p) + (0, 0, 40));
	o thread sound_gone (snd);
	if (!isdefined (hold) || !hold || snd == "")
		return;
	end = gettime() + 60000;
	while (isdefined (o) && gettime() < end)
		wait (0.05);
}

sound_gone (snd)
{
	self playsound (snd, "fe_done");
	self thread late_delete (60);
	self waittill ("fe_done");
	self delete();
}

late_delete (sec)
{
	self endon ("fe_done");
	wait (sec);
	if (isdefined (self))
		self notify ("fe_done");
}

a_music (m)
{
	if (m == "")
		musicstop (2);
	else
		musicplay (m);
}

a_ambient (m)
{
	level.fe_amb = m;
	ambientplay (m, 2);
}

// ---------------------------------------------------------------------------- weather of a zone
// fog, background sound and music go over slowly when the player walks in, and back when he leaves
air_zones ()
{
	if (!isdefined (level.fe_airids))
		return;
	cur = "";
	was = undefined;
	while (1)
	{
		wait (0.25);
		if (!isdefined (level.player))
			continue;
		now = "";
		for (i = 0; i < level.fe_airids.size; i++)
			if (inside (level.player.origin, level.fe_zone[level.fe_airids[i]]))
				now = level.fe_airids[i];
		if (now == cur)
			continue;
		if (cur == "" || !isdefined (was))
		{
			was = spawnstruct();
			was.fog = level.fe_fog;
			was.fogc = level.fe_fogc;
			was.amb = level.fe_amb;
		}
		old = undefined;
		if (cur != "")
			old = level.fe_zone[cur];
		cur = now;
		println ("FE AIR ", now);
		if (now != "")
		{
			z = level.fe_zone[now];
			air_to (z.afog, z.afogc, z.asec);
			if (z.aamb != "")
				ambientplay (z.aamb, z.asec);
			else if (isdefined (old) && old.aamb != "" && was.amb != "")
				ambientplay (was.amb, z.asec);
			if (z.amus != "")
				level thread air_music (z.amus, z.asec);
			continue;
		}
		if (!old.aback)
			continue;
		air_to (was.fog, was.fogc, old.asec);
		if (old.aamb != "" && was.amb != "")
			ambientplay (was.amb, old.asec);
		else if (old.aamb != "")
			ambientstop (old.asec);
		if (old.amus != "")
			musicstop (old.asec);
	}
}

air_to (n, c, sec)
{
	level.fe_fog = n;
	level.fe_fogc = c;
	setcullfog (0, n, c[0], c[1], c[2], sec);
}

air_music (m, sec)
{
	level notify ("fe_airmusic");
	level endon ("fe_airmusic");
	musicstop (sec / 2);
	wait (sec / 2 + 0.1);
	musicplay (m);
}

// ---------------------------------------------------------------------------- mission
// star: main (the only one), also (next to the others) or none; the star travels with its target
a_obj (n, key, p, star, opt, pre, auto)
{
	level notify ("fe_obj" + n);
	if (p != "")
		objective_add (n, "active", level.fe_full[key], self place (p));
	else
		objective_add (n, "active", level.fe_full[key]);
	level.fe_objis[n] = "open";
	if (star == "main")
		objective_current (n);
	else if (star == "also")
		objective_state (n, "current");
	level.player playsound ("fe_snd_note");
	println ("FE OBJ ", n, " ", star, " ", p);
	if (p != "")
		self thread obj_follow (n, p, auto);
}

// is there something behind this name that can move or die
obj_target (p)
{
	if (isdefined (level.fe_gun[p]))
		return !level.fe_gun[p].lost;
	l = self ents (p);
	return l.size;
}

obj_mortal (p)
{
	if (p == "@self" || isdefined (level.fe_gun[p]) || isdefined (level.fe_u[p]) || isdefined (level.fe_v[p]))
		return true;
	for (i = 0; i < level.fe_unitids.size; i++)
		if (isdefined (level.fe_u[level.fe_unitids[i]].tags[p]))
			return true;
	for (i = 0; i < level.fe_vehids.size; i++)
		if (isdefined (level.fe_v[level.fe_vehids[i]].tags[p]))
			return true;
	return false;
}

obj_follow (n, p, auto)
{
	level endon ("fe_obj" + n);
	last = (0, 0, 0);
	seen = 0;
	while (!obj_mortal (p))
	{
		// a thing that may be carried or moved
		l = things_of (p);
		if (!l.size)
			return;
		if (distance (l[0].origin, last) > 8)
		{
			last = l[0].origin;
			if (seen)
				objective_position (n, last);
			seen = 1;
		}
		wait (0.2);
	}
	while (1)
	{
		if (self obj_target (p))
		{
			seen = 1;
			at = self place (p);
			if (distance (at, last) > 8)
			{
				last = at;
				objective_position (n, at);
			}
		}
		else if (seen && !(level to_come (p)))
			break;
		wait (0.1);
	}
	println ("FE OBJ gone ", n);
	if (auto)
		thread a_objdone (n);
}

obj_close (n, how)
{
	if (isdefined (level.fe_objis[n]) && level.fe_objis[n] != "open")
		return;
	level.fe_objis[n] = how;
	objective_state (n, how);
	pulse ("obj" + n + how);
	println ("FE OBJ ", how, " ", n);
	level notify ("fe_obj" + n);
}

a_objdone (n) { obj_close (n, "done"); }
a_objfail (n) { obj_close (n, "failed"); }
e_objend (ev, n, how) { return fresh (ev, "obj" + n + how); }
c_objis (n, how)
{
	if (!isdefined (level.fe_objis[n]))
		return false;
	return level.fe_objis[n] == how;
}

// ---------------------------------------------------------------------------- waves: tanks or squads one after the other
// "a" is a list of names; every coming of a vehicle is a vehicle of its own that keeps the name of the first
names (a, b, c, d, e, f, g, h)
{
	out = [];
	if (isdefined (a)) out[out.size] = a;
	if (isdefined (b)) out[out.size] = b;
	if (isdefined (c)) out[out.size] = c;
	if (isdefined (d)) out[out.size] = d;
	if (isdefined (e)) out[out.size] = e;
	if (isdefined (f)) out[out.size] = f;
	if (isdefined (g)) out[out.size] = g;
	if (isdefined (h)) out[out.size] = h;
	return out;
}

a_vwaves (l, n, order, hold, gap, most, o, key, star)
{
	if (!l.size)
		return;
	for (k = 0; k < l.size; k++)
		wave_due (l[k], 1);
	w = spawnstruct();
	w.list = [];
	w.over = 0;
	w.o = o;
	if (o > 0)
	{
		level notify ("fe_obj" + o);
		objective_add (o, "active", level.fe_full[key], self place (l[0]));
		level.fe_objis[o] = "open";
		level.player playsound ("fe_snd_note");
	}
	if (star)
		level thread wave_stars (w);
	last = -1;
	for (i = 0; i < n; i++)
	{
		if (i > 0)
		{
			// either the next one waits for the end of the others, or it comes when its time is up
			if (hold)
			{
				while (wave_alive (w).size)
					wait (0.25);
			}
			if (gap > 0)
				wait (gap);
			while (!hold && wave_alive (w).size >= most)
				wait (0.25);
		}
		k = i % l.size;
		if (order == "random" && l.size > 1)
		{
			k = randomint (l.size);
			if (k == last)
				k = (k + 1) % l.size;
		}
		last = k;
		q = wave_bring (l[k], w);
		if (isdefined (q))
			w.list[w.list.size] = q;
		println ("FE WAVE ", i + 1, " ", l[k], " at ", gettime(), " alive ", wave_alive (w).size);
	}
	for (k = 0; k < l.size; k++)
		wave_due (l[k], 0);
	while (wave_alive (w).size)
		wait (0.25);
	w.over = 1;
	println ("FE WAVES OVER ", gettime());
	if (o > 0)
		a_objdone (o);
}

// while waves are on their way nobody counts as wiped out
wave_due (id, on)
{
	if (isdefined (level.fe_v[id]))
		level.fe_v[id].due = on;
	else if (isdefined (level.fe_u[id]))
		level.fe_u[id].due = on;
}

wave_alive (w)
{
	out = [];
	for (i = 0; i < w.list.size; i++)
		if (isdefined (wave_who (w.list[i])))
			out[out.size] = w.list[i];
	return out;
}

// the tank; of a truck the men too, they still fight when they have got out
wave_who (q)
{
	if (isdefined (q.v))
	{
		if (isdefined (q.v.ent) && !q.v.lost && (q.v.gun || !q.v.sp.size))
			return q.v.ent;
		men = 0;
		if (isdefined (q.v.ent))
		{
			if (!isdefined (q.v.ready) && !q.v.lost)
				return q.v.ent;
			for (i = 0; i < q.v.ent.fe_crew.size; i++)
			{
				g = q.v.ent.fe_crew[i];
				if (!isdefined (g) || !isalive (g))
					continue;
				if (!q.v.lost && !isdefined (g.fe_out))
					return q.v.ent;
				return g;
			}
		}
		return undefined;
	}
	for (i = 0; i < q.men.size; i++)
		if (isalive (q.men[i]))
			return q.men[i];
	return undefined;
}

wave_bring (id, w)
{
	q = spawnstruct();
	if (isdefined (level.fe_v[id]))
	{
		v = level.fe_v[id];
		if (isdefined (v.came))
		{
			c = veh_copy (v);
			v.more[v.more.size] = c;
			v = c;
		}
		wave_room (v, w);
		level thread veh_spawn (v);
		while (!isdefined (v.ent))
			wait (0.05);
		v.ent.fe_wave = 1;
		if (v.route != "" && !v.air)
			v.ent thread wave_keep (v);
		q.v = v;
		return q;
	}
	u = level.fe_u[id];
	if (!isdefined (u))
		return undefined;
	while (isdefined (u.coming) && u.coming > 0)
		wait (0.1);
	old = u.guys.size;
	u.came = undefined;
	unit_spawn (u);
	q.men = [];
	for (i = old; i < u.guys.size; i++)
		q.men[q.men.size] = u.guys[i];
	return q;
}

veh_copy (v)
{
	c = spawnstruct();
	c.id = v.id;
	c.hits = 0;
	c.lost = 0;
	c.born = 0;
	c.more = [];
	c.parked = v.parked;
	c.early = v.early;
	c.model = v.model;
	c.type = v.type;
	c.front = v.front;
	c.back = v.back;
	c.half = v.half;
	c.mod = v.mod;
	c.dead = v.dead;
	c.org = v.org;
	c.pitch = v.pitch;
	c.roll = v.roll;
	c.yaw = v.yaw;
	c.route = v.route;
	c.sky = v.sky;
	c.move = v.move;
	c.mto = v.mto;
	c.mside = v.mside;
	c.mh = v.mh;
	c.msec = v.msec;
	c.mdmg = v.mdmg;
	c.speed = v.speed;
	c.hp = v.hp;
	c.god = v.god;
	c.enter = v.enter;
	c.leave = v.leave;
	c.truck = v.truck;
	c.near = v.near;
	c.team = v.team;
	c.air = v.air;
	c.gun = v.gun;
	c.stock = v.stock;
	c.mg = v.mg;
	c.auto = v.auto;
	c.pseat = v.pseat;
	c.pman = v.pman;
	c.bed = v.bed;
	c.chase = v.chase;
	c.crash = v.crash;
	c.cdir = v.cdir;
	c.cto = v.cto;
	c.cpos = v.cpos;
	c.pf = v.pf;
	c.rshoot = v.rshoot;
	c.hard = v.hard;
	c.bendy = v.bendy;
	c.give = v.give;
	c.limp = v.limp;
	c.wheels = v.wheels;
	c.lead = v.lead;
	c.space = v.space;
	c.spn = v.spn;
	c.seatno = v.seatno;
	c.seats = v.seats;
	c.tag = v.tag;
	c.off = v.off;
	c.turn = v.turn;
	c.sit = v.sit;
	c.out = v.out;
	c.gunner = v.gunner;
	c.place = v.place;
	c.tail = v.tail;
	c.inby = v.inby;
	c.inat = v.inat;
	c.pseats = v.pseats;
	c.doortree = v.doortree;
	c.doorsnd = v.doorsnd;
	c.bail = v.bail;
	c.bailn = v.bailn;
	c.bailw1 = v.bailw1;
	c.bailw2 = v.bailw2;
	c.bailwp = v.bailwp;
	c.comp = v.comp;
	c.baildo = v.baildo;
	c.bailu = v.bailu;
	c.bailai = v.bailai;
	c.bailtree = v.bailtree;
	c.hatch = v.hatch;
	c.crewwp = v.crewwp;
	c.crewdo = v.crewdo;
	c.crewplan = v.crewplan;
	c.crewcov = v.crewcov;
	c.start = v.start;
	c.delay = v.delay;
	c.hidden = v.hidden;
	c.late = v.late;
	c.tags = v.tags;
	c.sound = v.sound;
	c.fire = v.fire;
	c.firewp = v.firewp;
	c.firezone = v.firezone;
	c.mgfire = v.mgfire;
	c.miss = v.miss;
	c.rate = v.rate;
	c.target = v.target;
	c.sp = v.sp;
	c.pull = v.pull;
	c.mgacc = v.mgacc;
	return c;
}

// nothing may stand where the next one appears: a wreck there is cleared, a living one drives on first
wave_room (v, w)
{
	org = v.org;
	if (v.route != "")
		org = getvehiclenode ("fe_" + v.route, "targetname").origin;
	for (t = 0; t < 120; t++)
	{
		near = 0;
		for (i = 0; i < w.list.size; i++)
		{
			e = undefined;
			if (isdefined (w.list[i].v))
				e = w.list[i].v.ent;
			if (!isdefined (e) || distance (e.origin, org) > 420)
				continue;
			if (w.list[i].v.lost)
				wreck_clear (e);
			else
				near = 1;
		}
		if (!near)
			return;
		wait (0.25);
	}
}

wreck_clear (e)
{
	println ("FE WRECK gone ", e.fe);
	if (player_sees (e.origin + (0, 0, 60), 9000))
	{
		playfx (level._effect["fe_boom"], e.origin + (0, 0, 40));
		e playsound ("fe_snd_boom");
	}
	e connectpaths();
	e delete();
}

// keeps its distance: behind a living one it stops and fires from there, a wreck on its way is blown aside
wave_keep (v)
{
	self endon ("death");
	stuck = 0;
	while (!isdefined (self.fe_parked))
	{
		wait (0.25);
		if (!isdefined (self.fe_want))
			continue;
		f = anglestoforward (self.angles);
		cars = getentarray ("script_vehicle", "classname");
		ahead = undefined;
		for (i = 0; i < cars.size; i++)
		{
			if (cars[i] == self || !isdefined (cars[i].fe_wave))
				continue;
			far = distance (cars[i].origin, self.origin);
			if (far > 460 || far < 1)
				continue;
			d = vectornormalize (cars[i].origin - self.origin);
			if (f[0] * d[0] + f[1] * d[1] > 0.6)
				ahead = cars[i];
		}
		if (isdefined (ahead))
		{
			if (!isdefined (self.fe_yield))
			{
				self.fe_yield = 1;
				self brake (20);
			}
			stuck++;
			if (stuck == 12 && !ahead.fe_v.lost && v.fire == "wp")
				self.fe_gun = 1;
			if (stuck == 12 && !ahead.fe_v.lost && v.mgfire == "wp" && isdefined (self.mgturret))
				self mg_set (1);
			if (stuck > 12 && ahead.fe_v.lost)
				wreck_clear (ahead);
		}
		else if (isdefined (self.fe_yield))
		{
			stuck = 0;
			self.fe_yield = undefined;
			self go_speed (self.fe_own);
		}
	}
}

// one star for each: the first uses the objective itself, the others free numbers without a text
wave_stars (w)
{
	slots = [];
	slots[0] = w.o;
	shown = [];
	at = [];
	while (!w.over)
	{
		live = wave_alive (w);
		// give back the stars of the dead
		for (s = 0; s < slots.size; s++)
		{
			if (!isdefined (shown[s]) || isdefined (wave_who (shown[s])))
				continue;
			shown[s].star = undefined;
			shown[s] = undefined;
			if (s == 0 && w.o > 0)
				objective_state (w.o, "active");
			else
				star_back (slots[s]);
		}
		for (i = 0; i < live.size; i++)
		{
			q = live[i];
			if (!isdefined (q.star))
			{
				for (s = 0; s < slots.size; s++)
					if (!isdefined (shown[s]))
						break;
				if (s >= slots.size || (s == 0 && w.o <= 0) || (s > 0 && !isdefined (shown[s])))
				{
					n = star_free();
					if (!n)
						continue;
					slots[s] = n;
					objective_add (n, "active", "", wave_who (q).origin);
				}
				shown[s] = q;
				q.star = s;
				at[s] = (0, 0, 0);
				objective_state (slots[s], "current");
				println ("FE STAR ", slots[s], " on ", i);
			}
			org = wave_who (q).origin;
			if (distance (org, at[q.star]) > 8)
			{
				at[q.star] = org;
				objective_position (slots[q.star], org);
			}
		}
		wait (0.1);
	}
	for (s = 0; s < slots.size; s++)
		if (isdefined (shown[s]) && (s > 0 || w.o <= 0))
			star_back (slots[s]);
}

star_free()
{
	if (!isdefined (level.fe_stars))
		level.fe_stars = [];
	for (n = 15; n > 0; n--)
		if (!isdefined (level.fe_objis[n]) && !isdefined (level.fe_stars[n]))
		{
			level.fe_stars[n] = 1;
			return n;
		}
	return 0;
}

star_back (n)
{
	level.fe_stars[n] = undefined;
	objective_delete (n);
}

a_objstar (n, p)
{
	level notify ("fe_obj" + n);
	objective_position (n, self place (p));
	objective_state (n, "current");
	self thread obj_follow (n, p, 0);
}

// ---- things that pulse: a shining skin laid over the thing itself
rack (id)
{
	q = level.fe_rack[id];
	q.id = id;
	q.mode = "take";
	q.said = "";
	rack_put (q);
	while (!isdefined (level.player))
		wait (0.05);
	while (1)
	{
		wait (0.05);
		at = q.org;
		if (!isdefined (q.ent) && !isdefined (q.gave))
		{
			use_hint (q, 0);
			return;
		}
		if (distance (level.player.origin, at) > q.reach || looks_at (at) < 0.4 && distance (level.player.origin, at) > 40)
		{
			use_hint (q, 0);
			continue;
		}
		// a second one is not possible while he holds one
		if (!isdefined (q.gave) && level.player getcurrentweapon() == q.gun)
		{
			use_hint (q, 0);
			continue;
		}
		use_say (q, "take");
		if (!pressing())
			continue;
		use_hint (q, 0);
		held = rack_slot();
		// with the thing itself in hand the player wants his own weapon back
		// box and weapon side by side: the one he looks at
		if (isdefined (q.gave) && (!isdefined (q.ent) || held.weapon == q.gun || looks_at (q.restorg) > looks_at (q.org)))
			rack_back (q, held);
		else if (isdefined (q.ent) && held.weapon != q.gun && (!isdefined (q.gave) || hands_free()))
			rack_take (q, held);
		while (pressing())
			wait (0.05);
		wait (0.3);
	}
}

// the thing on its place; a full box shows what is in it: the boxes below are full, the upper one holds the rest
rack_put (q)
{
	if (!isdefined (q.fill))
	{
		q.ent = spawn ("script_model", q.org);
		q.ent.angles = q.ang;
		q.ent setmodel (q.model);
		return;
	}
	if (isdefined (q.parts))
		for (i = 0; i < q.parts.size; i++)
			q.parts[i] delete();
	q.parts = [];
	n = q.left;
	if (n > 1000)
		n = q.slot.size;
	boxes = 1;
	while (n > q.slot.size)
	{
		n -= q.slot.size;
		boxes++;
	}
	at = q.org;
	for (i = 0; i < boxes; i++)
	{
		g = spawn ("script_model", at);
		g.angles = q.ang;
		g setmodel (q.model);
		q.parts[q.parts.size] = g;
		top = g;
		if (i < boxes - 1)
			at += q.step;
	}
	for (i = 0; i < n; i++)
	{
		g = spawn ("script_model", q.slot[i] + (at - q.org));
		g.angles = q.slang[i];
		g setmodel ("xmodel/prop_panzerfaust");
		q.parts[q.parts.size] = g;
	}
	for (i = 0; i < 5; i++)
	{
		c = getent ("fe_" + q.id + "_b" + i, "targetname");
		if (!isdefined (c))
			break;
		if (i < boxes)
			c solid();
		else
			c notsolid();
	}
	// an empty box stays where it is, there is nothing to take from it any more
	q.ent = undefined;
	if (q.left > 0)
		q.ent = top;
	println ("FE RACK box ", q.id, " left ", q.left, " boxes ", boxes, " shown ", n);
}

// the weapon the player would lay down: the one in his hands, or his first one while he holds a pistol or a grenade
rack_slot()
{
	s = spawnstruct();
	s.slot = "primary";
	a = level.player getweaponslotweapon ("primary");
	b = level.player getweaponslotweapon ("primaryb");
	now = level.player getcurrentweapon();
	if (b != "none" && (now == b || a == "none"))
		s.slot = "primaryb";
	s.weapon = level.player getweaponslotweapon (s.slot);
	s.ammo = level.player getweaponslotammo (s.slot);
	s.clip = level.player getweaponslotclipammo (s.slot);
	return s;
}

hands_free() { return level.player getweaponslotweapon ("primary") == "none" || level.player getweaponslotweapon ("primaryb") == "none"; }

rack_give (w, ammo, clip)
{
	if (!level.player hasweapon (w))
		make_room (w);
	level.player giveweapon (w);
	slot = "";
	if (level.player getweaponslotweapon ("primary") == w)
		slot = "primary";
	else if (level.player getweaponslotweapon ("primaryb") == w)
		slot = "primaryb";
	if (slot != "" && isdefined (ammo))
	{
		level.player setweaponslotammo (slot, ammo);
		level.player setweaponslotclipammo (slot, clip);
	}
	level.player switchtoweapon (w);
}

rack_show (q)
{
	g = spawn ("script_model", q.restorg);
	g.angles = q.restang;
	g setmodel (getweaponmodel (q.gave.weapon));
	q.gun_ent = g;
}

rack_take (q, held)
{
	if (q.left < 1000)
		q.left--;
	if (isdefined (q.fill))
		rack_put (q);
	else if (q.left <= 0 || !q.box)
	{
		// a single one leaves its place, more of them come back when the place is free again
		if (q.left <= 0 || q.swap && held.weapon != "none" && !isdefined (q.gave))
		{
			q.ent delete();
			q.ent = undefined;
		}
	}
	println ("FE RACK take ", q.id, " leaves ", held.weapon, " ", held.clip, " ", held.ammo);
	if (q.swap && held.weapon != "none" && !isdefined (q.gave))
	{
		level.player takeweapon (held.weapon);
		q.gave = held;
		rack_show (q);
	}
	rack_give (q.gun, undefined, undefined);
	pulse ("used" + q.id);
	level.player playsound ("fe_snd_note");
}

rack_back (q, held)
{
	w = q.gave;
	q.gun_ent delete();
	q.gun_ent = undefined;
	q.gave = undefined;
	a = level.player getweaponslotweapon ("primary");
	b = level.player getweaponslotweapon ("primaryb");
	println ("FE RACK back ", q.id, " ", w.weapon, " ", w.clip, " ", w.ammo, " for ", held.weapon);
	if (held.weapon == q.gun)
	{
		level.player takeweapon (q.gun);
		q.left++;
	}
	else if (a != "none" && b != "none")
	{
		// both hands full: the two weapons change places
		level.player takeweapon (held.weapon);
		q.gave = held;
		rack_show (q);
	}
	rack_give (w.weapon, w.ammo, w.clip);
	if (!isdefined (q.gave) && !isdefined (q.ent) && q.left > 0)
		rack_put (q);
	else if (isdefined (q.fill))
		rack_put (q);
}

glow_def (id, model, on)
{
	q = spawnstruct();
	q.id = id;
	q.model = model;
	q.on = on;
	level.fe_glowdef[id] = q;
	level.fe_glowids[level.fe_glowids.size] = id;
}

glows()
{
	wait (0.3);
	for (i = 0; i < level.fe_glowids.size; i++)
		thread glow_run (level.fe_glowdef[level.fe_glowids[i]]);
}

glow_src (q)
{
	u = level.fe_use[q.id];
	if (isdefined (u))
	{
		if (!u.on || isdefined (u.over))
			return undefined;
		if (isdefined (u.stick))
			return u.stick;
		return u.ent;
	}
	if (isdefined (level.fe_rack[q.id]))
		return level.fe_rack[q.id].ent;
	l = things_of (q.id);
	for (i = 0; i < l.size; i++)
		if (l[i].classname != "script_brushmodel" && !isdefined (l[i].fe_hidden))
			return l[i];
	return undefined;
}

glow_run (q)
{
	g = undefined;
	had = undefined;
	while (1)
	{
		s = undefined;
		if (q.on)
			s = glow_src (q);
		if (isdefined (g) && (!isdefined (s) || !isdefined (had) || s != had))
		{
			g delete();
			g = undefined;
			println ("FE GLOW off ", q.id);
		}
		if (isdefined (s) && !isdefined (g))
		{
			g = spawn ("script_model", s.origin);
			g.angles = s.angles;
			g setmodel (q.model);
			if (s.classname == "script_model")
				g linkto (s);
			had = s;
			println ("FE GLOW on ", q.id);
		}
		if (isdefined (g) && isdefined (s) && s.classname != "script_model")
		{
			g.origin = s.origin;
			g.angles = s.angles;
		}
		wait (0.1);
	}
}

a_glow (o, on)
{
	if (isdefined (level.fe_glowdef[o]))
		level.fe_glowdef[o].on = on;
}

a_hint (key) { iprintlnbold (level.fe_full[key]); }

a_title (key, sec)
{
	level thread title (key, sec);
	wait (sec);
}

title (key, sec)
{
	lines = level.fe_line[key];
	for (i = 0; i < lines.size; i++)
	{
		h = newhudelem();
		h.x = 320;
		h.y = 180 + i * 28;
		h.alignx = "center";
		h.aligny = "middle";
		h.fontscale = 2;
		h.alpha = 0;
		h settext (lines[i]);
		h fadeovertime (0.7);
		h.alpha = 1;
		h thread title_out (sec);
		wait (0.4);
	}
}

title_out (sec)
{
	wait (sec);
	self fadeovertime (1);
	self.alpha = 0;
	wait (1.1);
	self destroy();
}

// place: "right" is where the original rescue mission shows it. until: when that event happens in time the clock stops
a_timer (sec, key, spot, fail, fkey, until)
{
	a_timerstop();
	h = newhudelem();
	h.sort = 12;
	if (spot == "right")
	{
		// the text ends beside the time and grows to the left: never glued to it, never over the edge
		h.x = 598;
		h.y = 150;
		h.alignx = "left";
		h.aligny = "middle";
		h.fontscale = 1.2;
	}
	else
	{
		h.x = 615;
		h.y = 60;
		h.alignx = "right";
		h.fontscale = 1.8;
	}
	h settimer (sec);
	level.fe_clock = h;
	if (key != "")
	{
		t = newhudelem();
		t.sort = 12;
		t.alignx = "right";
		if (spot == "right")
		{
			t.x = 590;
			t.y = 150;
			t.aligny = "middle";
			t.fontscale = 1.2;
		}
		else
		{
			t.x = 615;
			t.y = 42;
			t.fontscale = 1.1;
		}
		t settext (level.fe_full[key]);
		level.fe_clocktext = t;
	}
	level thread clock (sec, fail, fkey, until);
}

clock (sec, fail, fkey, until)
{
	level endon ("fe_clockstop");
	end = gettime() + sec * 1000;
	level.fe_clockend = end;
	while (gettime() < end)
	{
		if (until != "" && c_done (until))
		{
			println ("FE TIMEOK");
			pulse ("timeok");
			a_timerstop();
			return;
		}
		wait (0.05);
	}
	println ("FE TIMEUP");
	pulse ("timeup");
	if (fail == "lose")
		level thread a_lose (fkey);
	a_timerstop();
}

a_timerstop()
{
	level.fe_clockend = undefined;
	if (isdefined (level.fe_clock))
		level.fe_clock destroy();
	if (isdefined (level.fe_clocktext))
		level.fe_clocktext destroy();
	level notify ("fe_clockstop");
}

a_save()
{
	if (!isdefined (level.fe_saves))
		level.fe_saves = 1;
	level.fe_saves++;
	level thread save_when();
}

// the game refuses to save a badly hurt player: then it waits for him to get better
save_when()
{
	level notify ("fe_savewhen");
	level endon ("fe_savewhen");
	for (i = 0; i < 120 && isalive (level.player) && level.player.health * 10 <= level.player.maxhealth * 4; i++)
		wait (0.5);
	if (!isalive (level.player))
		return;
	println ("FE SAVE ", level.fe_saves, " ", gettime());
	thread maps\_autosave::healthchecksave (level.fe_saves, level.fe_savetext, "levelshots/" + level.script);
}

a_win (map)
{
	println ("FE WIN ", map);
	if (map == "" && isdefined (level.fe_next))
		map = level.fe_next;
	keep = isdefined (level.fe_carry) && level.fe_carry;
	if (map == "")
		map = "credits";
	if (keep)
		carry_put (map);
	missionsuccess (map, false); // true would leave the old weapons in the hands and the stock loadout stops at them
}

// the weapons the player has now, for the mission that comes next
carry_put (map)
{
	slot = carry_slots();
	for (i = 0; i < slot.size; i++)
	{
		w = level.player getweaponslotweapon (slot[i]);
		if (!isdefined (w) || w == "none")
			w = "";
		setcvar ("fe_c_w" + i, w);
		if (w == "")
			continue;
		setcvar ("fe_c_a" + i, level.player getweaponslotammo (slot[i]));
		setcvar ("fe_c_c" + i, level.player getweaponslotclipammo (slot[i]));
	}
	setcvar ("fe_c_now", level.player getcurrentweapon());
	setcvar ("fe_c_map", map);
	println ("FE CARRY ", getcvar ("fe_c_w0"), " ", getcvar ("fe_c_w1"), " ", getcvar ("fe_c_w2"), " ", getcvar ("fe_c_w3"));
}

carry_slots ()
{
	slot[0] = "primary";
	slot[1] = "primaryb";
	slot[2] = "pistol";
	slot[3] = "grenade";
	return slot;
}

// before anything is loaded: the game must know every weapon at the start
carry_pre ()
{
	if (getcvar ("fe_c_map") != getcvar ("mapname"))
		return;
	for (i = 0; i < 4; i++)
		if (getcvar ("fe_c_w" + i) != "")
			precacheitem (getcvar ("fe_c_w" + i));
}

// the weapons brought along from the mission before
carried ()
{
	if (getcvar ("fe_c_map") != level.script)
		return;
	setcvar ("fe_c_map", "");
	level.player takeallweapons();
	slot = carry_slots();
	for (i = 0; i < slot.size; i++)
	{
		w = getcvar ("fe_c_w" + i);
		if (w == "")
			continue;
		level.player giveweapon (w);
		level.player setweaponslotammo (slot[i], getcvarint ("fe_c_a" + i));
		level.player setweaponslotclipammo (slot[i], getcvarint ("fe_c_c" + i));
	}
	if (getcvar ("fe_c_now") != "" && getcvar ("fe_c_now") != "none")
		level.player switchtoweapon (getcvar ("fe_c_now"));
	println ("FE CARRIED ", level.player getweaponslotweapon ("primary"), " ", level.player getweaponslotweapon ("primaryb"));
}

// the game chooses a saying of its own at the moment of death: ours goes in after it
deadquote (q)
{
	level.player waittill ("death");
	wait (0.05);
	if (getcvar ("ui_deadquote") != "@MINEFIELDS_MINEDIED")
		setcvar ("ui_deadquote", q);
}

a_lose (key)
{
	println ("FE LOSE");
	if (key != "" && isdefined (level.fe_quote) && isdefined (level.fe_quote[key]))
		setcvar ("ui_deadquote", level.fe_quote[key]);
	else if (key != "")
		iprintlnbold (level.fe_full[key]);
	missionfailed();
}

a_give (w)
{
	if (!level.player hasweapon (w))
	{
		make_room (w);
		level.player giveweapon (w);
	}
	level.player givemaxammo (w);
	level.player switchtoweapon (w);
}

// the game stops with an error when a weapon is given and its slot is full:
// the one in the player's hands is laid on the ground first, he can pick it up again
make_room (w)
{
	slot = "";
	if (w == "colt" || w == "luger")
		slot = "pistol";
	else if (w == "fraggrenade" || w == "stielhandgranate" || w == "Stielhandgranate" || w == "mk1britishfrag" || w == "MK1britishfrag" || w == "rgd-33russianfrag" || w == "RGD-33russianfrag")
		slot = "grenade";
	if (slot != "")
	{
		old = level.player getweaponslotweapon (slot);
		if (old != "none")
			level.player takeweapon (old);
		return;
	}
	if (hands_free())
		return;
	held = rack_slot();
	level.player takeweapon (held.weapon);
	f = anglestoforward ((0, level.player.angles[1], 0));
	from = level.player.origin + (0, 0, 40);
	t = bullettrace (from, from + maps\_utility::vectorScale (f, 50), false, level.player);
	org = from + maps\_utility::vectorScale (f, 50 * t["fraction"] - 8);
	t = bullettrace (org, org - (0, 0, 300), false, level.player);
	spawn ("weapon_" + held.weapon, t["position"] + (0, 0, 6));
	println ("FE LAID ", held.weapon);
}

a_strip() { level.player takeallweapons(); }

a_heal()
{
	level.player setnormalhealth (1);
	full_ammo();
}

full_ammo()
{
	for (i = 0; i < level.fe_weapons.size; i++)
		if (level.player hasweapon (level.fe_weapons[i]))
			level.player givemaxammo (level.fe_weapons[i]);
}

a_freeze (on)
{
	if (on)
		level.player freezecontrols (true);
	else
		level.player freezecontrols (false);
}

a_black (on, sec)
{
	// words still stand on the black screen: it opens after them
	while (!on && isdefined (level.fe_introing))
		wait (0.05);
	level.fe_clearing = undefined;
	if (!on)
		level.fe_clearing = 1;
	h = black_get (!on);
	if (sec > 0)
	{
		h fadeovertime (sec);
		h.alpha = on;
		wait (sec);
	}
	// somebody else may have opened it in the meantime
	if (isdefined (level.fe_black))
	{
		level.fe_black.alpha = on;
		if (!on)
			black_off();
	}
	if (!on)
		pulse ("fadeclear");
	else
		pulse ("fadedark");
	pulse ("fadeany");
	println ("FE FADED ", on);
}

black_get (a)
{
	if (!isdefined (level.fe_black))
	{
		h = newhudelem();
		h.x = 0;
		h.y = 0;
		h setshader ("black", 640, 480);
		h.alpha = a;
		level.fe_black = h;
	}
	return level.fe_black;
}

black_off()
{
	if (isdefined (level.fe_black))
		level.fe_black destroy();
	level.fe_black = undefined;
}

// the words on the black screen before a mission, timed as in _introscreen
a_intro (key, how, sec, out, freeze, open)
{
	while (isdefined (level.fe_introing))
		wait (0.05);
	level.fe_introing = 1;
	b = black_get (1);
	b.alpha = 1;
	if (freeze)
		level.player freezecontrols (true);
	h = [];
	if (key != "")
	{
		lines = level.fe_line[key];
		for (i = 0; i < lines.size; i++)
		{
			t = newhudelem();
			t.sort = 11;
			t.fontscale = 1.75;
			t.alpha = 0;
			if (how == "corner")
			{
				t.x = 30;
				t.y = 430 - (lines.size - 1 - i) * 24;
				t.alignx = "left";
				t.fontscale = 1.4;
			}
			else
			{
				t.x = 320;
				t.y = 290 - (lines.size - 1) * 15 + i * 30;
				t.alignx = "center";
			}
			t.aligny = "middle";
			t settext (lines[i]);
			h[i] = t;
		}
		for (i = 0; i < h.size; i++)
		{
			h[i] fadeovertime (1.2);
			h[i].alpha = 1;
			if (how != "stock")
				wait (1.2);
		}
	}
	wait (1.2 + sec);
	if (open)
	{
		b = black_get (1);
		b fadeovertime (out + 0.05);
		b.alpha = 0;
		level.fe_clearing = 1;
		wait (out + 0.05);
		black_off();
	}
	level.fe_introing = undefined;
	for (i = 0; i < h.size; i++)
	{
		h[i] fadeovertime (1.5);
		h[i].alpha = 0;
	}
	level thread intro_off (h);
	if (open)
		pulse ("fadeclear");
	else
		pulse ("fadedark");
	pulse ("fadeany");
	println ("FE INTRO");
	if (freeze && open)
	{
		wait (0.5);
		level.player freezecontrols (false);
	}
}

intro_off (h)
{
	wait (1.6);
	for (i = 0; i < h.size; i++)
		h[i] destroy();
}

// ---------------------------------------------------------------------------- world
a_boom (p, r, dmg, fall)
{
	org = self place (p);
	if (fall)
		bomb_fall (org);
	boom (org, r, dmg);
	// a breakable part of a wall that was chosen as the place breaks for certain
	if (isdefined (level.fe_brk) && isdefined (level.fe_brk[p]))
		brk_down (p, undefined);
}

// a bomb out of the sky, from the free side of a wall
bomb_fall (org)
{
	b = spawn ("script_model", org + (0, 0, 1800));
	b setmodel ("xmodel/ship_38cm_shell");
	b.angles = (180, 0, 0);
	b playsound ("fe_snd_incoming");
	b moveto (org, 1.3, 0.5, 0);
	println ("FE BOMB falls ", org);
	wait (1.3);
	b delete();
}

boom (org, r, dmg, kind)
{
	playfx (level._effect["fe_boom"], org);
	o = spawn ("script_origin", org);
	o playsound ("fe_snd_boom");
	if (dmg > 0 && r > 0)
	{
		radiusdamage (org + (0, 0, 20), r, dmg, dmg * 0.1);
		if (!isdefined (kind))
			kind = "blast";
		guns_boom (org, r, dmg, kind);
	}
	earthquake (0.35, 1.5, org, 1500);
	o thread late_remove();
}

late_remove()
{
	wait (6);
	self delete();
}

a_fx (p, fx) { playfx (level._effect[fx], self place (p)); }
a_quake (n, sec) { earthquake (n * 0.08, sec, level.player.origin, 4000); }

a_toggle (o, on)
{
	own = false; // fires of a house or a rubble heap
	for (i = 0; i < level.fe_fxids.size; i++)
	{
		f = level.fe_fx[level.fe_fxids[i]];
		if (!isdefined (f.own) || f.own != o)
			continue;
		f.on = on;
		own = true;
	}
	if (own)
	{
		if (isdefined (level.fe_noise[o + "_s"]))
			noise_set (o + "_s", on);
		return;
	}
	if (isdefined (level.fe_fx[o]))
	{
		level.fe_fx[o].on = on;
		return;
	}
	if (isdefined (level.fe_noise[o]))
	{
		noise_set (o, on);
		return;
	}
	if (isdefined (level.fe_use[o]))
	{
		level.fe_use[o].on = on;
		use_look (level.fe_use[o]);
		if (!on)
			use_hum (level.fe_use[o], 0);
		return;
	}
	list = things_of (o);
	for (i = 0; i < list.size; i++)
	{
		if (on)
		{
			list[i].fe_hidden = undefined;
			list[i] show();
			if (list[i].classname != "script_model")
				list[i] solid();
		}
		else
		{
			list[i].fe_hidden = 1;
			list[i] hide();
			if (list[i].classname != "script_model")
				list[i] notsolid();
		}
	}
}

a_move (o, p, sec)
{
	org = self place (p);
	list = things_of (o);
	if (!list.size)
		return;
	d = org - level.fe_org[o];
	level.fe_org[o] = org;
	for (i = 0; i < list.size; i++)
		list[i] moveto (list[i].origin + d, sec, 0, 0);
	wait (sec);
	pulse ("moved" + o);
}

a_turn (o, deg, sec)
{
	list = things_of (o);
	for (i = 0; i < list.size; i++)
		list[i] rotateyaw (deg, sec, 0, 0);
	wait (sec);
	pulse ("moved" + o);
}

a_wreck (o)
{
	boom (level.fe_org[o] + (0, 0, 20), 200, 150);
	list = things_of (o);
	for (i = 0; i < list.size; i++)
	{
		if (isdefined (level.fe_dead[o]) && list[i].classname == "script_model")
			list[i] setmodel (level.fe_dead[o]);
		else
		{
			list[i] hide();
			list[i] notsolid();
			if (list[i].classname == "script_brushmodel")
				list[i] connectpaths();
		}
	}
}

a_door (o, on)
{
	list = door_list (o);
	for (i = 0; i < list.size; i++)
		list[i] thread door_set (on);
}

door_set (on)
{
	if (isdefined (self.fe_moving))
		return;
	if (!isdefined (self.fe_open))
		self.fe_open = 0;
	if (self.fe_open == on)
		return;
	if (isdefined (self.target) && isdefined (level.fe_door[self.target]) && isdefined (level.fe_door[self.target].lid))
	{
		self thread lid_set (on);
		return;
	}
	self.fe_moving = 1;
	self.fe_open = on;
	self.fe_kicked = undefined;
	m = self door_mate();
	if (isdefined (m) && !isdefined (m.fe_gone))
		m thread door_set (on);
	a = 95;
	if (isdefined (self.target) && isdefined (level.fe_door[self.target]) && isdefined (level.fe_door[self.target].right))
		a = -95;
	self playsound (self door_sound());
	if (!on && isdefined (self.fe_turned))
	{
		self rotateyaw (0 - self.fe_turned, 0.6, 0.1, 0.3);
		self.fe_turned = undefined;
		wait (0.65);
		self disconnectpaths();
		self.fe_moving = undefined;
		return;
	}
	if (on)
	{
		a = self door_angle (a);
		self.fe_turned = a;
		self rotateyaw (a, 0.6, 0.1, 0.3);
	}
	else
		self rotateyaw (0 - a, 0.6, 0.1, 0.3);
	wait (0.65);
	if (on)
		self connectpaths();
	else
		self disconnectpaths();
	self.fe_moving = undefined;
}

// how far a door turns when it is opened: as far as its setting says and walls allow
door_angle (a)
{
	if (!isdefined (self.target) || !isdefined (level.fe_door[self.target]))
		return a;
	n = door_room (level.fe_door[self.target], a);
	if (positive (n) < 12)
		return a;
	return n;
}

// a door that stands open from the start; where a wall is in its way it opens to the other side
door_stand()
{
	d = level.fe_door[self.target];
	a = 95;
	if (isdefined (d.right))
		a = -95;
	n = self door_angle (a);
	if (!isdefined (d.sided) && positive (door_room (d, a)) < 40 && positive (door_room (d, 0 - a)) > 40)
		n = door_room (d, 0 - a);
	self.fe_moving = 1;
	self.fe_open = 1;
	self.fe_turned = n;
	self rotateyaw (n, 0.05);
	wait (0.1);
	self connectpaths();
	self.fe_moving = undefined;
	println ("FE STAND ", self.target, " ", n);
}

// a hatch in the floor swings up on its hinges. It waits while somebody is in the opening
lid_set (on)
{
	d = level.fe_door[self.target];
	self.fe_moving = 1;
	while (!on && lid_busy (d))
		wait (0.2);
	self.fe_open = on;
	println ("FE LID ", self.target, " ", on);
	self playsound (self door_sound());
	if (on)
		self rotateto ((-104, d.yaw, 0), 0.8, 0.15, 0.3);
	else
		self rotateto ((0, d.yaw, 0), 0.8, 0.3, 0.1);
	wait (0.85);
	self.fe_moving = undefined;
}

lid_busy (d)
{
	list = getaiarray();
	list[list.size] = level.player;
	for (i = 0; i < list.size; i++)
	{
		o = list[i].origin;
		if (isalive (list[i]) && o[2] > d.org[2] - 90 && o[2] < d.org[2] + 30 && distance ((o[0], o[1], 0), (d.org[0], d.org[1], 0)) < 44)
			return 1;
	}
	return 0;
}

doors()
{
	list = getentarray ("fe_door", "script_noteworthy");
	if (!list.size)
		return;
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i].target) || !isdefined (level.fe_door[list[i].target]))
			continue;
		if (!isdefined (level.fe_door[list[i].target].lid))
		{
			if (isdefined (level.fe_door[list[i].target].up))
				list[i] thread door_stand();
			continue;
		}
		list[i].angles = (0, level.fe_door[list[i].target].yaw, 0);
		if (level.fe_door[list[i].target].up)
			list[i] thread lid_set (1);
	}
	door_damage();
	for (i = 0; i < list.size; i++)
		if ((list[i] door_kind()) == "bomb")
			list[i] thread door_glow();
	u = spawnstruct();
	u.mode = "bomb";
	u.hint = "";
	u.said = "bomb";
	u.reach = 100;
	while (1)
	{
		near = undefined;
		best = 1000;
		for (i = 0; i < list.size; i++)
		{
			d = list[i] getorigin();
			k = distance (level.player.origin, d);
			ok = k < 84 && looks_at (d + (0, 0, 40)) > 0.5;
			if (!ok && isdefined (list[i].target) && isdefined (level.fe_door[list[i].target]))
			{
				d = level.fe_door[list[i].target].org; // the middle of a wide door
				k = distance (level.player.origin, d);
				ok = k < 78 && looks_at (d) > 0.6;
				// a hatch over the head: whoever stands under it reaches it as well
				if (!ok && isdefined (level.fe_door[list[i].target].lid))
				{
					v = d - level.player.origin;
					ok = v[2] > 60 && v[2] < 150 && v[0] * v[0] + v[1] * v[1] < 1600;
				}
			}
			if (ok && k < best)
			{
				best = k;
				near = list[i];
			}
		}
		hot = 0;
		if (isdefined (near) && !isdefined (near.fe_gone) && !isdefined (near.fe_charge) && (near door_kind()) == "bomb")
			hot = 1;
		use_hint (u, hot);
		if (isdefined (near) && pressing())
		{
			if (!isdefined (near.fe_open))
				near.fe_open = 0;
			k = near door_kind();
			if (k == "bomb")
			{
				if (hot)
				{
					u.at = level.player.origin;
					u.hold = level.fe_door[near.target].hold;
					u.over = undefined;
					if (u use_hold())
						near thread door_charge();
				}
			}
			else if (k == "locked" || (k == "break" && !near.fe_open) || (isdefined (near.fe_kicked) && near.fe_open))
			{
				// shut for the player, or broken in and open for good: nothing moves, so nothing is heard
			}
			else if (k == "kick" && !near.fe_open)
			{
				level.player viewkick (12, near.origin);
				near thread door_kicked (level.player.origin);
			}
			else if (!isdefined (near.fe_gone))
				near thread door_set (!near.fe_open);
			while (pressing())
				wait (0.05);
		}
		wait (0.05);
	}
}

// shutters on hinges. Closed at first; while they are, no way leads to the cover behind them
shutters()
{
	for (i = 0; i < level.fe_winids.size; i++)
	{
		w = level.fe_win[level.fe_winids[i]];
		w.open = 0;
		w.leaf = getentarray ("fe_w_" + level.fe_winids[i], "target");
		w.lid = getentarray ("fe_lid_" + level.fe_winids[i], "targetname");
		w shut_lid (0);
		// the scenario only closes this one: it stands open at first
		if (isdefined (w.begin))
			w thread shut_set (1);
	}
	level.fe_shutok = 1;
	while (1)
	{
		wait (0.05);
		if (!pressing())
			continue;
		best = undefined;
		top = 0.75;
		for (i = 0; i < level.fe_winids.size; i++)
		{
			w = level.fe_win[level.fe_winids[i]];
			z = w.org[2] - level.player.origin[2] - 40;
			if (!w.play || isdefined (w.gone) || z > 70 || z < -70)
				continue;
			if (distance ((w.org[0], w.org[1], 0), (level.player.origin[0], level.player.origin[1], 0)) > 76)
				continue;
			k = looks_at (w.org);
			if (k > top)
			{
				top = k;
				best = w;
			}
		}
		// a door he looks at more goes first
		if (isdefined (best))
		{
			list = getentarray ("fe_door", "script_noteworthy");
			for (i = 0; i < list.size; i++)
				if (!isdefined (list[i].fe_gone) && distance (level.player.origin, list[i] getorigin()) < 84 && looks_at (list[i] getorigin()) > top)
					best = undefined;
		}
		if (isdefined (best))
			best thread shut_set (!best.open);
		while (pressing())
			wait (0.05);
	}
}

shut_lid (on)
{
	for (i = 0; i < self.lid.size; i++)
	{
		if (on)
			self.lid[i] connectpaths();
		else
		{
			self.lid[i] solid();
			self.lid[i] disconnectpaths();
		}
		self.lid[i] notsolid();
		// a place behind closed shutters is no post
		c = self.lid[i] getorigin();
		for (k = 0; isdefined (level.fe_postids) && k < level.fe_postids.size; k++)
		{
			g = level.fe_posts[level.fe_postids[k]];
			for (j = 0; j < g.all.size; j++)
			{
				d = c - g.all[j].org;
				if (d[2] < -20 || d[2] > 70 || distance ((c[0], c[1], 0), (g.all[j].org[0], g.all[j].org[1], 0)) > 22)
					continue;
				g.all[j].dark = undefined;
				if (!on)
					g.all[j].dark = 1;
			}
		}
	}
}

// a soldier walks to a window and opens its shutters: no breaking and no animation, they swing open as he gets there
// the cover at the window he has opened: he takes it and lives in the house like all who hold a place there
shut_post (w, did)
{
	if (!isdefined (level.fe_posts))
		return false;
	for (g = 0; g < level.fe_postids.size; g++)
	{
		id = level.fe_postids[g];
		// a man with an order of his own keeps to the places of that order
		if (isdefined (did) && did.a != id || isdefined (level.fe_posts[id].asked) && !isdefined (did))
			continue;
		list = level.fe_posts[id].all;
		if (!isdefined (list))
			list = level.fe_posts[id].list;
		for (i = 0; i < list.size; i++)
		{
			v = list[i].org - w.org;
			if (list[i].kind != "win" || distance ((v[0], v[1], 0), (0, 0, 0)) > 70 || positive (v[2]) > 80 || !post_free (list[i], self))
				continue;
			self newtask();
			if (isdefined (did))
			{
				self.fe_did = did;
				self.fe_gar = did.mark;
			}
			else
				self did ("post", id, w.house, 0, "");
			println ("FE SHUTMAN holds ", self.fe, " ", list[i].org);
			self thread post_hold (list[i], isdefined (did) && did.c, level.fe_posts[id].list, w.house);
			return true;
		}
	}
	return false;
}

a_shutman (u, o, w, stay, call)
{
	while (!isdefined (level.fe_shutok))
	{
		if (!level.fe_winids.size)
			return;
		wait (0.05);
	}
	if (call)
		self bring_men (u);
	list = self free_men (u);
	guy = undefined;
	best = undefined;
	far = 1000000;
	for (k = 0; k < level.fe_winids.size; k++)
	{
		q = level.fe_win[level.fe_winids[k]];
		if (level.fe_winids[k] != o && q.house != o || q.open || isdefined (q.gone) || isdefined (q.taken))
			continue;
		for (i = 0; i < list.size; i++)
			if (distance (list[i].origin, q.org) < far)
			{
				far = distance (list[i].origin, q.org);
				guy = list[i];
				best = q;
			}
	}
	if (!isdefined (guy))
	{
		println ("FE SHUTMAN nobody or open already");
		return;
	}
	best.taken = 1;
	// from inside; a window that stands alone from the side he is on
	s = -1;
	v = guy.origin - best.org;
	if (!best.inner && v[0] * best.out[0] + v[1] * best.out[1] > 0)
		s = 1;
	// on his own floor: from further up the look would end on the floor above
	spot = floor_by (best.org + (best.out[0] * 40 * s, best.out[1] * 40 * s, -30));
	// the place he holds in the house is his again afterwards
	did = undefined;
	if (isdefined (guy.fe_did) && guy.fe_did.kind == "post")
		did = guy.fe_did;
	guy newtask();
	guy.fe_busy = 1;
	guy.goalradius = 16;
	guy setgoalpos (spot);
	guy arrive (spot);
	best.taken = undefined;
	// he fell on the way: the next one goes
	if (!isalive (guy))
	{
		println ("FE SHUTMAN fell");
		self a_shutman (u, o, w, stay, 0);
		return;
	}
	println ("FE SHUTMAN ", guy.fe, " ", distance (guy.origin, spot));
	best shut_set (1);
	if (!isalive (guy))
		return;
	if (w == "" && stay && s < 0 && guy shut_post (best, did))
		return;
	if (w == "" && isdefined (did))
	{
		println ("FE SHUTMAN back to his place ", guy.fe);
		guy post_again (did);
		return;
	}
	if (w != "" || !stay || s > 0)
	{
		guy after_job (w);
		return;
	}
	// he stays there and fights from the window
	guy newtask();
	guy.goalradius = 24;
	if (best.lid.size)
		spot = best.lid[0] getorigin() - (0, 0, 28);
	guy setgoalpos (spot);
}

shut_set (on)
{
	while (isdefined (self.busy))
		wait (0.05);
	if (self.open == on || isdefined (self.gone))
		return;
	self.busy = 1;
	self.open = on;
	// the guns behind these shutters are there as soon as the leaves move
	for (i = 0; on && i < level.fe_hidguns.size; i++)
	{
		w = level.fe_gunwin[level.fe_hidguns[i]];
		if (w != "" && (w == self.house || isdefined (level.fe_win[w]) && level.fe_win[w] == self))
			gun_show (level.fe_hidguns[i]);
	}
	for (i = 0; i < self.leaf.size; i++)
	{
		a = 0;
		if (self.leaf[i].script_noteworthy == "l" && isdefined (self.tl))
			a = self.tl;
		else if (isdefined (self.tr))
			a = self.tr;
		if (!on)
			a = 0 - a;
		if (!i && !isdefined (self.begin))
			self.leaf[i] playsound ("fe_snd_door");
		// open leaves lie on the wall: nobody shall get stuck in them
		self.leaf[i] notsolid();
		self.leaf[i] rotateyaw (a, 0.5, 0.1, 0.2);
	}
	wait (0.55);
	if (!on)
		for (i = 0; i < self.leaf.size; i++)
			self.leaf[i] solid();
	self shut_lid (on);
	self.begin = undefined;
	println ("FE SHUT ", self.house, " ", on);
	self.busy = undefined;
}

// one of these windows is open, or none
shut_now (o)
{
	for (i = 0; i < level.fe_winids.size; i++)
	{
		w = level.fe_win[level.fe_winids[i]];
		if ((level.fe_winids[i] == o || w.house == o) && isdefined (w.open) && w.open)
			return "open";
	}
	return "shut";
}

c_shutis (o, how) { return shut_now (o) == how; }

e_shutopen (ev, o, how)
{
	if (!isdefined (level.fe_shutok))
		return false;
	return turned (ev, shut_now (o), how);
}

// one window ("house:window"), or every window of a house
a_shutter (o, on)
{
	while (!isdefined (level.fe_shutok))
	{
		if (!level.fe_winids.size)
			return;
		wait (0.05);
	}
	for (i = 0; i < level.fe_winids.size; i++)
		if (level.fe_winids[i] == o || level.fe_win[level.fe_winids[i]].house == o)
			level.fe_win[level.fe_winids[i]] thread shut_set (on);
}

looks_at (org)
{
	f = anglestoforward (level.player.angles);
	v = vectornormalize ((org[0], org[1], 0) - (level.player.origin[0], level.player.origin[1], 0));
	return f[0] * v[0] + f[1] * v[1];
}

// nobody shoots through fog the player cannot see through
fog_sight()
{
	self endon ("death");
	was = 60000;
	while (1)
	{
		if (isdefined (level.fe_fog) && level.fe_fog != was && !isdefined (self.fe_sight) && self.maxsightdistsqrd > 100)
		{
			if (!isdefined (self.fe_clear))
				self.fe_clear = self.maxsightdistsqrd;
			was = level.fe_fog;
			far = was * 0.8;
			if (was >= 6000 || far * far > self.fe_clear)
				self.maxsightdistsqrd = self.fe_clear;
			else
				self.maxsightdistsqrd = far * far;
		}
		wait (1);
	}
}

// the baked light cannot change: a veil of colour lies in front of the picture, behind the words on the screen
a_daylight (c, much, sec)
{
	level notify ("fe_daylight");
	level thread daylight_run (c, much, sec);
}

daylight_run (c, much, sec)
{
	level endon ("fe_daylight");
	h = level.fe_day;
	if (!isdefined (h))
	{
		if (much <= 0)
			return;
		h = newhudelem();
		h.x = 0;
		h.y = 0;
		h.sort = -20;
		h.alpha = 0;
		h.color = c;
		h setshader ("white", 640, 480);
		level.fe_day = h;
		wait (0.05);
	}
	if (sec < 0.05)
		sec = 0.05;
	h fadeovertime (sec);
	if (much > 0)
		h.color = c;
	h.alpha = much;
	println ("FE DAYLIGHT ", much);
	if (much > 0)
		return;
	wait (sec);
	h destroy();
	level.fe_day = undefined;
}

a_fog (n, sec, c)
{
	level.fe_fog = n;
	if (isdefined (c))
		level.fe_fogc = (c[0], c[1], c[2]);
	setcullfog (0, n, level.fe_fogc[0], level.fe_fogc[1], level.fe_fogc[2], sec);
}

fx_loop (id)
{
	f = level.fe_fx[id];
	while (1)
	{
		if (f.on && distance (level.player.origin, f.org) < 7000)
			playfx (level._effect[f.fx], f.org);
		wait (f.every);
	}
}

noise_set (id, on)
{
	n = level.fe_noise[id];
	if (n.gap > 0)
	{
		n.on = on;
		if (!isdefined (n.ent))
			level thread noise_random (id);
		return;
	}
	if (!isdefined (n.ent))
		n.ent = spawn ("script_origin", n.org);
	if (on)
		n.ent playloopsound (n.snd);
	else
		n.ent stoploopsound();
	n.on = on;
}

// a zone may leave the player, the allies or the enemies alone
spares (who)
{
	if (who == level.player)
		return isdefined (self.safe_me);
	if (who.team == "allies")
		return isdefined (self.safe_allies);
	return isdefined (self.safe_axis);
}

// the way of the stock minefields: a click, a breath, and whoever still stands among the mines is blown up
step_on_mine (z)
{
	self.fe_onmine = 1;
	self playsound ("fe_snd_mine");
	wait (0.4 + randomfloat (0.3));
	if (isdefined (self) && isalive (self) && inside (self.origin, z))
	{
		org = self.origin;
		println ("FE MINE ", org);
		playfx (level._effect["impacts/newimps/minefield"], org);
		o = spawn ("script_origin", org);
		o playsound ("fe_snd_mineboom");
		o thread late_remove();
		earthquake (0.4, 1, org, 1200);
		if (self == level.player)
			setcvar ("ui_deadquote", "@MINEFIELDS_MINEDIED");
		if (!isdefined (z.safe_me) && !isdefined (z.safe_allies) && !isdefined (z.safe_axis))
			radiusdamage (org, 300, 2000, 50);
		else
		{
			// the blast must not touch those the author has spared either
			all = getaiarray ("axis", "allies");
			all[all.size] = level.player;
			for (i = 0; i < all.size; i++)
			{
				d = distance (all[i].origin, org);
				if (all[i] == self || !isalive (all[i]) || d > 300 || z spares (all[i]))
					continue;
				all[i] dodamage (2000 - d * 6.5, org);
			}
			self dodamage (2000, org);
		}
		wait (1);
	}
	if (isdefined (self))
		self.fe_onmine = undefined;
}

// who of that side is inside once does not come out again
keep_zones()
{
	if (!level.fe_keepids.size)
		return;
	while (1)
	{
		wait (0.05);
		for (i = 0; i < level.fe_keepids.size; i++)
		{
			id = level.fe_keepids[i];
			z = level.fe_zone[id];
			if (!z.kept)
				continue;
			if (z.keep == "ai")
				ai = getaiarray ("axis", "allies");
			else
				ai = getaiarray (z.keep);
			for (k = 0; k < ai.size; k++)
				if (isalive (ai[k]))
					ai[k] keep_in (id, z);
		}
	}
}

keep_in (id, z)
{
	if (isdefined (self.fe_seat) && !isdefined (self.fe_out) && !isdefined (self.fe_kin))
		return;
	if (!isdefined (self.fe_kin) || !isdefined (self.fe_kin[id]))
	{
		if (inside (self.origin, z))
		{
			self.fe_kin[id] = self.origin;
			println ("FE KEEP in ", id, " ", self.fe);
		}
		return;
	}
	// a storey higher or lower he is still there
	if (flat_in (self.origin, z))
	{
		self.fe_kin[id] = self.origin;
		return;
	}
	old = self.fe_kin[id];
	// an order or a scene has put him far away: that counts
	if (distance (old, self.origin) > 200)
	{
		self.fe_kin[id] = undefined;
		return;
	}
	self teleport (old);
	if (isdefined (self.fe_kback) && gettime() - self.fe_kback < 2500)
		return;
	self.fe_kback = gettime();
	println ("FE KEEP back ", id, " ", self.fe);
	// not on the spot against the edge: a little way in
	d = (z.org[0] - old[0], z.org[1] - old[1], 0);
	n = distance (d, (0, 0, 0));
	to = old;
	if (n > 1)
	{
		far = 140;
		if (far > n)
			far = n;
		p = old + maps\_utility::vectormultiply (d, far / n);
		if (flat_in (p, z))
			to = floor_at (p + (0, 0, 40));
	}
	self.goalradius = 120;
	self setgoalpos (to);
}

a_zkeep (o, who, on)
{
	z = level.fe_zone[o];
	if (!isdefined (z))
		return;
	println ("FE KEEP ", o, " ", who, " ", on);
	if (who != "")
		z.keep = who;
	z.kept = on;
	if (on)
		return;
	ai = getaiarray ("axis", "allies");
	for (i = 0; i < ai.size; i++)
		if (isdefined (ai[i].fe_kin))
			ai[i].fe_kin[o] = undefined;
}

speed_zones()
{
	if (!level.fe_speedids.size)
		return;
	while (1)
	{
		wait (0.15);
		list = [];
		for (i = 0; i < level.fe_vehids.size; i++)
			list = living_v (level.fe_v[level.fe_vehids[i]], list);
		for (i = 0; i < list.size; i++)
		{
			t = list[i];
			if (!isdefined (t.fe_v) || !isdefined (t.fe_want))
				continue;
			now = undefined;
			for (k = 0; k < level.fe_speedids.size; k++)
				if (speed_for (t, level.fe_zone[level.fe_speedids[k]]) && flat_in (t.origin, level.fe_zone[level.fe_speedids[k]]))
					now = level.fe_speedids[k];
			if (!isdefined (now) && !isdefined (t.fe_area) || isdefined (now) && isdefined (t.fe_area) && now == t.fe_area)
				continue;
			if (isdefined (t.fe_area) && level.fe_zone[t.fe_area].skeep)
				t.fe_mph = level.fe_zone[t.fe_area].smph;
			mph = t.fe_own;
			if (isdefined (t.fe_area) && level.fe_zone[t.fe_area].skeep)
				mph = t.fe_mph;
			t.fe_area = now;
			println ("FE SPEED ", t.fe_v.id, " ", mph, " in ", isdefined (now));
			if (isdefined (t.fe_parked) || isdefined (t.fe_hold) && t.fe_hold)
				t.fe_own = mph;
			else
				t go_speed (mph);
		}
	}
}

speed_for (t, z)
{
	if (!z.sveh.size)
		return true;
	for (i = 0; i < z.sveh.size; i++)
		if (z.sveh[i] == t.fe_v.id)
			return true;
	return false;
}

// ---- two men at one place: one of them looks for another
stand_apart()
{
	while (1)
	{
		wait (0.8);
		ai = getaiarray ("axis", "allies");
		for (i = 0; i < ai.size; i++)
		{
			if (!isalive (ai[i]))
				continue;
			ai[i].fe_calmly = isdefined (ai[i].fe_was) && distance (ai[i].fe_was, ai[i].origin) < 6;
			ai[i].fe_was = ai[i].origin;
		}
		for (i = 0; i < ai.size; i++)
		{
			a = ai[i];
			if (!(a may_move()) || !a.fe_calmly)
				continue;
			other = undefined;
			for (k = 0; k < ai.size && !isdefined (other); k++)
				if (k != i && isalive (ai[k]) && ai[k].team == a.team && ai[k].fe_calmly && !isdefined (ai[k].fe_aside) && distance (ai[k].origin, a.origin) < 50)
					other = ai[k];
			if (!isdefined (other))
			{
				a.fe_crowd = 0;
				continue;
			}
			// the one whose place it is stays: he who stands nearer to it, or came first
			if (other may_move() && !(a comes_second (other)))
				continue;
			if (!isdefined (a.fe_crowd))
				a.fe_crowd = 0;
			a.fe_crowd++;
			if (a.fe_crowd < 2)
				continue;
			a.fe_crowd = 0;
			a thread step_aside (ai);
		}
	}
}

// men in a scene, a vehicle, at a gun, at a door or told to stand still are left alone
may_move()
{
	if (!isalive (self) || !isdefined (self.fe_unit) || isdefined (self.fe_busy) || isdefined (self.fe_way) || isdefined (self.fe_guntok) || isdefined (self.fe_seat) || isdefined (self.fe_aside) || isdefined (self.fe_captive))
		return false;
	if (isdefined (self.fe_unit.still) || isdefined (self getturret()))
		return false;
	if (!isdefined (self.fe_did))
		return self.fe_unit.task != "route" && self.fe_unit.task != "patrol" && self.fe_unit.task != "hold" || !self.fe_unit.calm;
	k = self.fe_did.kind;
	return k == "post" || k == "follow" || k == "near" || k == "attack" || k == "defend";
}

comes_second (other)
{
	if (isdefined (self.fe_post) != isdefined (other.fe_post))
		return !isdefined (self.fe_post);
	if (isdefined (self.fe_post))
		return distance (self.origin, self.fe_post.org) > distance (other.origin, other.fe_post.org);
	return self getentitynumber() > other getentitynumber();
}

// the nearest path point on this floor where nobody stands and nobody is about to stand
step_aside (ai)
{
	self endon ("death");
	home = undefined;
	if (isdefined (self.fe_did) && self.fe_did.kind == "post" && isdefined (self.fe_did.b) && self.fe_did.b != "" && !outside (self.fe_did.b, self.origin))
		home = self.fe_did.b;
	all = all_nodes();
	best = undefined;
	far = 520;
	for (i = 0; i < all.size; i++)
	{
		o = all[i].origin;
		z = o[2] - self.origin[2];
		d = distance (o, self.origin);
		if (d < 64 || d >= far || z > 70 || z < -70)
			continue;
		// who holds a house does not make room by leaving it
		if (isdefined (home) && outside (home, o))
			continue;
		free = distance (o, level.player.origin) > 60;
		for (k = 0; k < ai.size && free; k++)
			if (isalive (ai[k]) && ai[k] != self && (distance (ai[k].origin, o) < 72 || isdefined (ai[k].fe_post) && distance (ai[k].fe_post.org, o) < 60))
				free = false;
		if (!free)
			continue;
		far = d;
		best = all[i];
	}
	if (!isdefined (best))
		return;
	println ("FE APART ", self.fe, " ", far);
	self.fe_aside = 1;
	// a man who holds a house makes this his place
	if (isdefined (self.fe_post))
	{
		p = spawnstruct();
		p.org = best.origin;
		p.eye = best.origin;
		p.yaw = self.fe_post.yaw;
		p.kind = "near";
		p.fl = self.fe_post.fl;
		p.name = self.fe_post.name;
		p.seen = [];
		p.man = self;
		self.fe_post = p;
		self.fe_newhome = p;
	}
	self.goalradius = 24;
	self setgoalnode (best);
	for (t = 0; t < 40 && distance (self.origin, best.origin) > 40; t++)
		wait (0.15);
	wait (2);
	self.fe_aside = undefined;
}

zone_effects()
{
	while (1)
	{
		wait (0.5);
		for (i = 0; i < level.fe_hurtids.size; i++)
		{
			z = level.fe_zone[level.fe_hurtids[i]];
			ai = getaiarray ("axis", "allies");
			ai[ai.size] = level.player;
			for (k = 0; k < ai.size; k++)
			{
				if (!isalive (ai[k]) || z spares (ai[k]) || !inside (ai[k].origin, z))
					continue;
				if (z.fx == "hurt")
					ai[k] dodamage (12, ai[k].origin);
				else if (!isdefined (ai[k].fe_onmine))
					ai[k] thread step_on_mine (z);
			}
		}
	}
}

// ---------------------------------------------------------------------------- F key points and bombs
use_look (u)
{
	if (!isdefined (u.ent))
		return;
	if (u.on)
		u.ent show();
	else
		u.ent hide();
}

use_point (id)
{
	u = level.fe_use[id];
	u.id = id;
	u.stick = undefined;
	if (u.obj != "")
	{
		list = things_of (u.obj);
		for (i = 0; i < list.size; i++)
			if (list[i].classname == "script_model")
				u.stick = list[i];
	}
	if (u.model != "")
	{
		// its lowest point rests on the table or the floor
		if (!isdefined (u.low))
			u.low = 0;
		u.ent = spawn ("script_model", u.org + (0, 0, u.low));
		u.ent.angles = (0, u.yaw, 0);
		u.ent setmodel (u.model);
		use_look (u);
	}
	if (u.mode == "shoot")
	{
		thread use_shot (u);
		return;
	}
	if (u.mode == "defuse")
		thread use_ticking (u);
	while (1)
	{
		wait (0.05);
		if (isdefined (u.over))
			return;
		if (isdefined (u.stick))
			u.at = u.stick.origin + (0, 0, 20);
		else
			u.at = u.org;
		if (!u.on || distance (level.player.origin, u.at) > u.reach)
			continue;
		if (looks_at (u.at) < 0.4 && distance (level.player.origin, u.at) > 40)
			continue;
		if (u.need != "" && !isdefined (level.fe_took[u.need]))
		{
			use_say (u, "need");
			u thread hint_out();
			continue;
		}
		use_say (u, u.mode);
		if (pressing() && u use_hold())
		{
			use_hint (u, 0);
			use_done (u);
			if (!u.again || u.mode == "take" || u.mode == "bomb" || u.mode == "defuse")
				return;
			while (pressing())
				wait (0.05);
		}
		if (!u.on || distance (level.player.origin, u.at) > u.reach)
			use_hint (u, 0);
		else
			u thread hint_out();
	}
}

// what happens when the player has done it
use_done (u)
{
	id = u.id;
	println ("FE USED ", id);
	level.fe_took[id] = 1;
	pulse ("used" + id);
	if (u.snd != "")
	{
		o = spawn ("script_origin", u.org);
		o playsound (u.snd);
		o thread late_remove();
	}
	if (u.mode == "take")
	{
		if (isdefined (u.ent))
			u.ent delete();
		if (isdefined (u.stick))
		{
			list = things_of (u.obj);
			for (i = 0; i < list.size; i++)
			{
				list[i] hide();
				if (list[i].classname == "script_brushmodel")
					list[i] notsolid();
			}
		}
		u.on = 0;
	}
	if (u.mode == "bomb")
	{
		u.on = 0;
		bomb (u, id);
		return;
	}
	if (u.mode == "defuse")
	{
		u.over = 1;
		u.on = 0;
	}
	if (u.flip && isdefined (u.down))
	{
		// switched off again: the old look and its own actions
		u.down = undefined;
		println ("FE SWITCH ", id, " off");
		use_look_as (u, u.base);
		use_hum (u, 0);
		if (isdefined (u.back))
			level thread [[u.back]] ();
		return;
	}
	if (u.flip)
	{
		u.down = 1;
		println ("FE SWITCH ", id, " on");
	}
	use_change (u);
	use_hum (u, 1);
	use_end (u);
	if (!u.flip && !u.again)
		a_glow (id, 0); // used up: nothing calls the player to it any more
	if (isdefined (u.acts))
		level thread [[u.acts]] ();
}

// a sound that goes on where it was done: the antenna hums, the engine runs
use_hum (u, on)
{
	u notify ("fe_hum");
	if (isdefined (u.hum))
	{
		u.hum stoploopsound();
		u.hum delete();
		u.hum = undefined;
	}
	if (on && isdefined (u.loop) && u.loop != "")
		u thread use_hums();
}

use_hums()
{
	self endon ("fe_hum");
	// the sound of setting it up is heard out first
	if (self.snd != "")
		wait (1.25);
	self.hum = spawn ("script_origin", self.at);
	self.hum playloopsound (self.loop);
	println ("FE HUM ", self.id, " ", self.loop);
}

// the objective this was for, and the game saved
use_end (u)
{
	if (isdefined (u.ended))
		return;
	u.ended = 1;
	if (u.odone > 0)
		a_objdone (u.odone);
	if (u.save)
		a_save();
}

// the thing at the point turns into its broken or switched look
use_change (u)
{
	use_look_as (u, u.after);
}

use_look_as (u, m)
{
	if (m == "")
		return;
	if (isdefined (u.stick))
		u.stick setmodel (m);
	else if (isdefined (u.ent))
		u.ent setmodel (m);
}

// broken by bullets or a blast
// guns, grenades and blasts reach a damage trigger under different names
hit_by (what)
{
	while (isdefined (self))
	{
		self waittill (what);
		if (isdefined (self.fe_last) && gettime() - self.fe_last < 40)
			continue;
		self.fe_last = gettime();
		println ("FE HIT ", what);
		self notify ("fe_hit");
	}
}

use_shot (u)
{
	trig = getentarray ("fe_shoot", "targetname");
	t = undefined;
	for (i = 0; i < trig.size; i++)
		if (trig[i].target == "fe_shoot_" + u.id)
			t = trig[i];
	if (!isdefined (t))
	{
		println ("FE WARN shoot trigger ", u.id);
		return;
	}
	hits = 0;
	t enablegrenadetouchdamage();
	t thread hit_by ("damage");
	t thread hit_by ("trigger");
	while (hits < u.hits)
	{
		t waittill ("fe_hit");
		if (u.on)
			hits++;
	}
	playfx (level._effect["fe_spark"], u.org);
	use_done (u);
	if (u.dmg > 0 && u.blow)
	{
		boom (u.org, u.r, u.dmg);
		use_targets (u);
	}
	t delete();
}

// a live charge: somebody has to stop it
use_ticking (u)
{
	while (!u.on)
		wait (0.1);
	o = spawn ("script_origin", u.org);
	o playloopsound ("fe_snd_tick");
	end = gettime() + u.fuse * 1000;
	clock = stopwatch (u.fuse);
	while (gettime() < end && !isdefined (u.over))
		wait (0.05);
	clock destroy();
	o stoploopsound();
	o delete();
	if (isdefined (u.over))
		return;
	u.over = 1;
	u.on = 0;
	use_hint (u, 0);
	if (isdefined (u.ent))
		u.ent delete();
	blast (u);
}

stopwatch (sec)
{
	c = newhudelem();
	c.x = 36;
	c.y = 240;
	c.alignx = "center";
	c.aligny = "middle";
	c setclock (sec, 60, "hudStopwatch", 64, 64);
	return c;
}

use_say (u, what)
{
	if (isdefined (u.said) && u.said != what)
		use_hint (u, 0);
	u.said = what;
	use_hint (u, 1);
}

hint_out()
{
	self notify ("fe_hintkeep");
	self endon ("fe_hintkeep");
	wait (0.2);
	use_hint (self, 0);
}

use_hold()
{
	n = self.hold * 20;
	if (n < 2)
		return true;
	back = newhudelem();
	back.x = 260;
	back.y = 326;
	back.alpha = 0.5;
	back.color = (0, 0, 0);
	back setshader ("white", 120, 7);
	bar = newhudelem();
	bar.x = 261;
	bar.y = 327;
	bar.color = (0.95, 0.8, 0.35);
	bar setshader ("white", 1, 5);
	bar scaleovertime (self.hold, 118, 5);
	ok = true;
	for (i = 0; i < n && ok; i++)
	{
		if (!pressing() || distance (level.player.origin, self.at) > self.reach + 12 || isdefined (self.over))
			ok = false;
		wait (0.05);
	}
	bar destroy();
	back destroy();
	return ok;
}

// the prompt of the game itself: a real trigger_use stands where the player is and carries the text,
// so the key, the icon, the place and the letters are those of the original missions
use_hint (u, on)
{
	if (!isdefined (level.fe_prompt))
	{
		level.fe_prompt = getent ("fe_prompt", "targetname");
		if (!isdefined (level.fe_prompt))
			return;
		level.fe_promptkey = "";
		level.fe_prompt.origin = (0, 0, -20000);
	}
	if (!on)
	{
		if (isdefined (level.fe_promptof) && level.fe_promptof == u)
		{
			level.fe_promptof = undefined;
			level.fe_prompt.origin = (0, 0, -20000);
		}
		return;
	}
	if (isdefined (level.fe_promptof) && level.fe_promptof != u && gettime() - level.fe_promptat < 150)
		return;
	level.fe_promptof = u;
	level.fe_promptat = gettime();
	key = u.mode;
	if (isdefined (u.stock) && u.stock != "")
		key = u.stock;
	if (isdefined (u.said) && (u.said == "need" || u.said == "out"))
		key = u.said;
	own = u.hint;
	if (key == "need" && isdefined (u.nhint))
		own = u.nhint;
	else if (key == "need")
		own = "";
	if (own != "" && key != "out")
		key = "own" + own;
	if (key != level.fe_promptkey)
	{
		level.fe_promptkey = key;
		if (key == "own" + own)
			level.fe_prompt sethintstring (level.fe_full[own]);
		else
			level.fe_prompt sethintstring (level.fe_usetext[key]);
		println ("FE PROMPT ", key, " ", level.player.angles);
	}
	// right before his eyes: the game only counts a trigger the player looks at
	f = anglestoforward (level.player.angles);
	level.fe_prompt.origin = level.player geteye() + (f[0] * 20, f[1] * 20, f[2] * 20);
}

bomb (u, id)
{
	if (isdefined (u.ent))
	{
		if (u.pack != "")
			u.ent setmodel (u.pack);
	}
	o = spawn ("script_origin", u.org);
	o playsound ("fe_snd_plant");
	o playloopsound ("fe_snd_tick");
	clock = stopwatch (u.fuse);
	wait (u.fuse);
	clock destroy();
	o stoploopsound();
	o delete();
	if (isdefined (u.ent))
		u.ent delete();
	blast (u);
}

blast (u)
{
	boom (u.org + (0, 0, 10), u.r, u.dmg);
	use_targets (u);
	pulse ("blown" + u.id);
	println ("FE BLOWN ", u.id);
	if (u.mode != "bomb")
		return;
	use_end (u);
	if (isdefined (u.acts))
		level thread [[u.acts]] ();
}

use_targets (u)
{
	for (i = 0; i < u.kills.size; i++)
		level thread a_collapse (u.kills[i], u.how);
}

// ---------------------------------------------------------------------------- things that come down
// how: auto, fall, fly, burn, wreck, topple, gone
a_collapse (o, how)
{
	if (isdefined (level.fe_v[o]))
	{
		level a_kill (o);
		return;
	}
	list = things_of (o);
	if (!list.size || isdefined (level.fe_down[o]))
		return;
	println ("FE DOWN ", o, " ", list.size);
	big = level.fe_big[o];
	if (how == "auto")
	{
		if (isdefined (big))
			how = "fall";
		else if (isdefined (level.fe_dead[o]))
			how = "wreck";
		else
			how = "fly";
	}
	org = level.fe_org[o];
	if (how == "burn")
	{
		level thread burning (o, org, big);
		return;
	}
	level.fe_down[o] = 1;
	if (how == "wreck")
	{
		level a_wreck (o);
		return;
	}
	if (how == "topple" && !isdefined (big))
	{
		level a_topple (o);
		return;
	}
	size = 120;
	drop = 400;
	if (isdefined (big))
	{
		size = big.r;
		drop = big.h + 80;
		collapse_dust (org, big);
		radiusdamage (org + (0, 0, 40), size, 400, 60);
		doors = getentarray ("fe_door_" + o, "targetname");
		for (i = 0; i < doors.size; i++)
		{
			doors[i] notsolid();
			doors[i] hide();
			doors[i] connectpaths();
		}
		doors = getentarray ("fe_leaf_" + o, "targetname");
		for (i = 0; i < doors.size; i++)
		{
			doors[i] notsolid();
			doors[i] hide();
		}
		for (i = 0; i < level.fe_winids.size; i++)
			if (level.fe_win[level.fe_winids[i]].house == o)
				level.fe_win[level.fe_winids[i]].gone = 1;
		heap = getentarray ("fe_" + o + "_r", "targetname");
		for (i = 0; i < heap.size; i++)
		{
			heap[i] show();
			heap[i] solid();
		}
	}
	else
		boom (org + (0, 0, 20), 160, 60);
	// nobody tries to walk over a bridge that is gone
	if (isdefined (big) && isdefined (big.span))
		for (i = 0; i < list.size; i++)
		{
			if (list[i].classname != "script_brushmodel")
				continue;
			at = list[i].origin;
			list[i].origin = at + (0, 0, 40);
			list[i] disconnectpaths();
			list[i].origin = at;
		}
	for (i = 0; i < list.size; i++)
	{
		if (list[i].classname == "script_brushmodel")
			list[i] notsolid();
		if (how == "gone")
			list[i] hide();
		else
			list[i] thread piece_down (how, org, drop, size);
	}
}

// a bridge that can fall is made of moving parts, and the game starts with the way over them shut
span_open (o)
{
	list = things_of (o);
	for (i = 0; i < list.size; i++)
		if (list[i].classname == "script_brushmodel")
			list[i] connectpaths();
}

piece_down (how, org, drop, size)
{
	if (how == "fly")
	{
		out = vectornormalize (self.origin - org + (randomfloat (40) - 20, randomfloat (40) - 20, 30));
		self rotatevelocity ((randomint (500) - 250, randomint (400) - 200, randomint (500) - 250), 3, 0, 0);
		self movegravity ((out[0] * 260, out[1] * 260, 480 + randomint (260)), 3);
		wait (3);
	}
	else
	{
		wait (randomfloat (0.5) + distance (self.origin, org) / (size * 3 + 1));
		t = 1.1 + randomfloat (0.6);
		self rotateto (self.angles + (randomint (36) - 18, randomint (16) - 8, randomint (36) - 18), t, t * 0.6, 0);
		self moveto (self.origin - (0, 0, drop), t + 0.6, t * 0.9, 0);
		wait (t + 0.6);
	}
	self hide();
}

collapse_dust (org, big)
{
	o = spawn ("script_origin", org);
	o playsound ("fe_snd_fall");
	o thread late_remove();
	playfx (level._effect["fe_boom"], org + (0, 0, 60));
	earthquake (0.45, 2.5, org, 2500);
	for (x = -1; x <= 1; x = x + 1)
		for (y = -1; y <= 1; y = y + 1)
		{
			px = x * big.w * 0.42;
			py = y * big.l * 0.42;
			playfx (level._effect["fe_dust"], org + (px * big.c - py * big.s, px * big.s + py * big.c, 40 + randomint (100)));
		}
}

burning (o, org, big)
{
	level.fe_burn[o] = 1;
	s = spawn ("script_origin", org + (0, 0, 40));
	s playloopsound ("fe_snd_fire");
	if (!isdefined (big))
	{
		while (level.fe_burn[o])
		{
			playfx (level._effect["fe_fire"], org + (0, 0, 10));
			wait (0.35);
		}
		s delete();
		return;
	}
	n = 0;
	while (level.fe_burn[o])
	{
		// flames out of the four walls and through the roof
		k = n % 8;
		e = 0.25;
		if (k >= 4)
			e = -0.25;
		k = k % 4;
		if (k < 2)
		{
			px = e * big.w;
			py = (k * 2 - 1) * (big.l * 0.5 + 6);
		}
		else
		{
			px = (k * 2 - 5) * (big.w * 0.5 + 6);
			py = e * big.l;
		}
		z = 60;
		if (big.h > 200 && n % 16 > 7)
			z = 200;
		playfx (level._effect["fe_fire"], org + (px * big.c - py * big.s, px * big.s + py * big.c, z));
		if (n % 4 == 0)
			playfx (level._effect["fe_fire"], org + (px * 0.4 * big.c, px * 0.4 * big.s, big.h + 30));
		if (n % 8 == 0)
			playfx (level._effect["fe_smoke"], org + (0, 0, big.h + 40));
		n++;
		wait (0.06);
	}
	s delete();
}

// the player gets in and out of a vehicle with F
veh_enter (v)
{
	u = spawnstruct();
	u.mode = "enter";
	if (isdefined (v.truck) && v.truck)
		u.mode = "truck";
	u.hint = "";
	inside = false;
	while (1)
	{
		wait (0.05);
		t = v.ent;
		if (!isdefined (t))
			continue;
		if (v.enter == "drive")
		{
			if (isdefined (v.fe_usable))
				continue;
			if (t.health > 0)
				t makevehicleusable();
			v.fe_usable = 1;
			continue;
		}
		if (t.health <= 0)
		{
			use_hint (u, 0);
			if (inside)
				level a_ride (v.id, 0);
			return;
		}
		inside = isdefined (v.pin);
		if (inside)
		{
			// the player stays aboard until the setting or the scenario lets him go
			if (v.leave == "never" || v.leave == "end" && v.route != "" && !isdefined (t.fe_parked))
				continue;
			if (v.leave == "end")
				use_say (u, "out");
			u thread hint_out();
		}
		if (!inside && distance (level.player.origin, t.origin) > v.near)
			continue;
		if (!inside)
		{
			use_say (u, u.mode);
			u thread hint_out();
		}
		if (!inside && isdefined (v.auto) && isdefined (v.rode))
			if (!pressing())
				continue;
		if ((inside || !isdefined (v.auto)) && !pressing())
			continue;
		use_hint (u, 0);
		inside = !inside;
		if (inside && v.leave == "end" && isdefined (t.fe_parked))
			v.leave = "free"; // boarded at the end of the way
		v.rode = 1;
		level a_ride (v.id, inside);
		if (inside)
		{
			println ("FE ENTER ", v.id);
		}
		while (pressing())
			wait (0.05);
	}
}

// ---------------------------------------------------------------------------- events: true when the moment has come
e_start (ev) { return true; }
e_time (ev, sec) { return gettime() - level.fe_t0 >= sec * 1000; }
e_enter (ev, u, z, n) { return count_in (u, z) >= n; }

e_leave (ev, u, z)
{
	k = ev + "in";
	n = count_in (u, z);
	if (n > 0)
		level.fe_seen[k] = 1;
	return (n == 0 && isdefined (level.fe_seen[k]) && level.fe_seen[k] == 1);
}

e_enterveh (ev, v, u, how)
{
	if (!isdefined (u) || u == "" || u == "@player")
		return fresh (ev, "entered" + v);
	if (how == "all")
		return became (ev, level sit_all (v, u));
	return fresh_of (ev, "in " + v + " ", u);
}

// does every living man of u sit in the vehicle
sit_all (v, u)
{
	t = level.fe_v[v].ent;
	l = self men_of (u);
	n = 0;
	for (i = 0; i < l.size; i++)
		if (isdefined (t) && l[i] sits_in (t))
			n++;
	return n && n == l.size;
}

sit_any (v, u)
{
	t = level.fe_v[v].ent;
	l = self men_of (u);
	for (i = 0; i < l.size; i++)
		if (isdefined (t) && l[i] sits_in (t))
			return true;
	return false;
}

// true at the moment something becomes so; what is so from the start does not count
became (ev, now)
{
	if (!isdefined (level.fe_wasso))
		level.fe_wasso = [];
	old = true;
	if (isdefined (level.fe_wasso[ev]))
		old = level.fe_wasso[ev];
	level.fe_wasso[ev] = now;
	return now && !old;
}

sits_in (t)
{
	if (isdefined (self.fe_out) || isdefined (self.fe_boards))
		return false;
	for (k = 0; k < t.fe_crew.size; k++)
		if (isdefined (t.fe_crew[k]) && t.fe_crew[k] == self)
			return true;
	return false;
}

// tells the events that this man got in or out
rode (what, v)
{
	if (isdefined (self.fe_unit))
		pulse (what + " " + v + " " + self.fe_unit.id);
	println ("FE RODE ", what, " ", v);
}

e_near (ev, u, p, d)
{
	// a vehicle that has not come yet is not near, unless this very event calls it
	if (isdefined (level.fe_v[p]) && !isdefined (level.fe_v[p].ready) && !isdefined (level.fe_v[p].early))
		return false;
	org = level place (p);
	list = level ents (u);
	for (i = 0; i < list.size; i++)
	{
		if (distance (list[i].origin, org) < d)
		{
			level.fe_hit = list[i];
			return true;
		}
	}
	return false;
}

// the script never learns whether he uses the sights; what the middle of his view rests on it does
e_aimat (ev, p, sec, d)
{
	k = ev + "aimat";
	if (!level aims_on (p, d))
	{
		level.fe_seen[k] = undefined;
		return false;
	}
	if (!isdefined (level.fe_seen[k]))
		level.fe_seen[k] = gettime();
	return (gettime() - level.fe_seen[k] >= sec * 1000);
}

aims_on (p, d)
{
	if (level.player getcurrentweapon() == "none")
		return false;
	list = self ents (p);
	for (i = 0; i < list.size; i++)
	{
		e = list[i];
		if (!isdefined (e) || e == level.player || distance (e.origin, level.player.origin) > d)
			continue;
		if (issentient (e) && !isalive (e))
			continue;
		if (level.player islookingat (e))
			return true;
	}
	// a car is low: the middle of the view goes over it, so its direction counts
	if (list.size && list[0].classname == "script_vehicle")
	{
		org = list[0].origin + (0, 0, 40);
		eye = level.player.origin + (0, 0, 60);
		if (distance (org, eye) > d || looks_at (org) < 0.985)
			return false;
		t = bullettrace (eye, org, false, level.player);
		return (t["fraction"] > 0.9 || isdefined (t["entity"]) && t["entity"] == list[0] || distance (t["position"], org) < 160);
	}
	if (list.size && issentient (list[0]))
		return false;
	if (isdefined (level.fe_u[p]) && !list.size)
		return false;
	org = level place (p);
	eye = level.player.origin + (0, 0, 60);
	if (distance (org, eye) > d || looks_at (org) < 0.995)
		return false;
	t = bullettrace (eye, org + (0, 0, 20), false, level.player);
	return (t["fraction"] > 0.9);
}

e_look (ev, p, d)
{
	org = level place (p) + (0, 0, 40);
	eye = level.player.origin + (0, 0, 60);
	if (distance (org, eye) > d || looks_at (org) < 0.97)
		return false;
	t = bullettrace (eye, org, false, level.player);
	return (t["fraction"] > 0.9);
}

e_dead (ev, u)
{
	if (u == "@player")
		return false;
	return (total_born (u) > 0 && !level to_come (u) && !level count_alive (u));
}

e_left (ev, u, n) { return (total_born (u) > n && level count_alive (u) + to_come (u) <= n); }

count_alive (u)
{
	list = level ents (u);
	return list.size;
}

e_hurt (ev, u)
{
	if (fresh (ev, "hurt" + u))
		return true;
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if ((isdefined (q.tags[u]) || "@" + q.team == u) && fresh (ev, "hurt" + q.id))
			return true;
	}
	return false;
}

// ---------------------------------------------------------------------------- stealth: shots of the player and alarm areas
// a shot is seen by the clip getting smaller; a change of weapon or loading is not a shot
shots_watch()
{
	level.fe_shotn = 0;
	level.fe_shotorg = (0, 0, -99999);
	names[0] = "primary";
	names[1] = "primaryb";
	names[2] = "pistol";
	names[3] = "grenade";
	for (i = 0; i < names.size; i++)
	{
		was[i] = level.player getweaponslotweapon (names[i]);
		clip[i] = level.player getweaponslotclipammo (names[i]);
	}
	while (1)
	{
		wait (0.05);
		for (i = 0; i < names.size; i++)
		{
			w = level.player getweaponslotweapon (names[i]);
			c = level.player getweaponslotclipammo (names[i]);
			if (w == was[i] && w != "none" && c < clip[i])
			{
				level.fe_shotn++;
				level.fe_shotorg = level.player.origin;
			}
			was[i] = w;
			clip[i] = c;
		}
	}
}

e_shot (ev, p, d)
{
	if (!isdefined (level.fe_shotn))
		return false;
	k = ev + "shot";
	if (!isdefined (level.fe_seen[k]))
		level.fe_seen[k] = level.fe_shotn;
	if (level.fe_seen[k] == level.fe_shotn)
		return false;
	level.fe_seen[k] = level.fe_shotn;
	if (p == "")
		return true;
	return distance (level.fe_shotorg, level place (p)) < d;
}

alarm (id)
{
	a = level.fe_alarm[id];
	seen = 0;
	n = 0;
	if (isdefined (level.fe_shotn))
		n = level.fe_shotn;
	while (!isdefined (a.on))
	{
		wait (0.2);
		// an event raised the alarm meanwhile: do not calm the men again
		if (isdefined (a.on))
			break;
		if (isdefined (a.off))
			continue;
		list = alarm_men (a);
		if (a.quiet)
			for (i = 0; i < list.size; i++)
			{
				list[i].pacifist = true;
				// a calm guard does not sense a player behind his back; the alarm area watches his eyes itself
				if (!isdefined (list[i].fe_sight))
				{
					list[i].fe_sight = list[i].maxsightdistsqrd;
					list[i].maxsightdistsqrd = 1;
					list[i].fe_was = list[i].origin;
				}
				// he keeps looking the way he was placed, or the way he walks
				if (isdefined (list[i].fe_look))
					list[i].fe_yaw = list[i].fe_look;
				else if (distance (list[i].origin, list[i].fe_was) > 3)
				{
					list[i] orientmode ("face default");
					list[i].fe_yaw = list[i].angles[1];
				}
				else if (isdefined (list[i].fe_yaw))
					list[i] orientmode ("face angle", list[i].fe_yaw);
				list[i].fe_was = list[i].origin;
			}
		why = "";
		if (isdefined (level.fe_shotn) && level.fe_shotn != n)
		{
			n = level.fe_shotn;
			if (a.shot && alarm_in (a, level.fe_shotorg))
				why = "shot";
		}
		look = false;
		for (i = 0; i < list.size; i++)
		{
			g = list[i];
			if (a.hurt && isdefined (g.fe_hp) && g.health < g.fe_hp)
				why = "hurt";
			g.fe_hp = g.health;
			if (a.see > 0 && distance (g.origin, level.player.origin) < a.see && in_front (g, level.player.origin) && eye_to_eye (g))
				look = true;
		}
		if (look)
			seen = seen + 0.2;
		else
			seen = 0;
		if (a.see > 0 && seen >= a.long)
			why = "seen";
		if (why != "")
			level thread alarm_on (id, why);
	}
}

eye_to_eye (g)
{
	t = bullettrace (g.origin + (0, 0, 62), level.player geteye(), false, g);
	return t["fraction"] > 0.98;
}

in_front (g, org)
{
	f = anglestoforward (g.angles);
	v = vectornormalize (org - g.origin);
	return f[0] * v[0] + f[1] * v[1] > 0.35;
}

// the area of an alarm is a circle, or the outline that was drawn; it reaches down a slope as well
alarm_in (a, org)
{
	if (!isdefined (a.z))
		return distance (org, a.org) < a.r;
	return inside ((org[0], org[1], a.org[2]), a.z);
}

alarm_men (a)
{
	list = level ents (a.who);
	out = [];
	for (i = 0; i < list.size; i++)
		if (issentient (list[i]) && list[i] != level.player && isalive (list[i]) && (a.all || alarm_in (a, list[i].origin)))
			out[out.size] = list[i];
	return out;
}

alarm_on (id, why)
{
	a = level.fe_alarm[id];
	if (isdefined (a.on))
		return;
	a.on = 1;
	println ("FE ALARM ", id, " ", why);
	list = alarm_men (a);
	pulse ("alarm" + id);
	for (i = 0; i < a.tones.size; i++)
		level thread tone_play (a.tones[i], id);
	for (i = 0; i < list.size; i++)
	{
		g = list[i];
		// he may have died and gone while the ones before him were told
		if (!isalive (g))
			continue;
		if (isdefined (g.fe_unit))
			g.fe_unit.calm = 0;
		if (isdefined (g.fe_sight))
			g.maxsightdistsqrd = g.fe_sight;
		g orientmode ("face default");
		g newtask();
		g.pacifist = false;
		g.ignoreme = false;
		if (a.then == "attack")
			g thread hunt ("@player");
		else if (a.then == "zone")
		{
			g.goalradius = 320;
			g setgoalpos (a.org);
		}
		if (i % 3 == 2)
			wait (0.15);
	}
}

// ---- sirens, calls and radios
a_tone (id) { level thread tone_play (id, ""); }

// own: the alarm it belongs to
tone_play (id, own)
{
	if (!isdefined (level.fe_tone[id]))
		return;
	t = level.fe_tone[id];
	n = 0;
	k = "sig" + t.sig;
	if (t.sig != "" && isdefined (level.fe_pulse[k]))
		n = level.fe_pulse[k];
	if (t.late > 0)
		wait (t.late);
	if (isdefined (t.org))
		o = spawn ("script_origin", t.org);
	else
	{
		o = spawn ("script_origin", level.player.origin + (0, 0, 40));
		o linkto (level.player);
	}
	println ("FE TONE on ", id, " ", t.snd, " ", gettime());
	if (t.sig != "")
		o thread tone_signal (k, n);
	if (t.sec > 0)
		o thread tone_time (t.sec);
	if (own != "")
		o thread tone_hush (own);
	if (t.how == "loop")
		o playloopsound (t.snd);
	else
		o thread tone_say (t);
	o waittill ("fe_quiet", why);
	if (t.how == "loop")
		o stoploopsound();
	println ("FE TONE off ", id, " ", why, " ", gettime());
	wait (0.1);
	o delete();
}

tone_signal (k, n)
{
	self endon ("fe_quiet");
	while (1)
	{
		wait (0.1);
		if (isdefined (level.fe_pulse[k]) && level.fe_pulse[k] > n)
			self notify ("fe_quiet", "signal");
	}
}

tone_time (sec)
{
	self endon ("fe_quiet");
	wait (sec);
	self notify ("fe_quiet", "time");
}

tone_hush (own)
{
	self endon ("fe_quiet");
	level waittill ("fe_hush" + own);
	self notify ("fe_quiet", "alarm off");
}

// a call: once, or again after a pause
tone_say (t)
{
	self endon ("fe_quiet");
	while (1)
	{
		self playsound (t.snd, "fe_said");
		self thread tone_late();
		self waittill ("fe_said");
		if (t.how == "once")
			break;
		wait (t.gap);
	}
	self notify ("fe_quiet", "over");
}

// the game does not always tell the end of a sound
tone_late()
{
	self endon ("fe_said");
	self endon ("fe_quiet");
	wait (60);
	self notify ("fe_said");
}

a_alarm (o, on)
{
	if (!isdefined (level.fe_alarm[o]))
		return;
	if (on)
		level thread alarm_on (o, "scenario");
	else
	{
		level.fe_alarm[o].off = 1;
		level notify ("fe_hush" + o);
	}
}

e_alarmed (ev, o) { return fresh (ev, "alarm" + o); }
c_isalarm (o) { return isdefined (level.fe_alarm[o]) && isdefined (level.fe_alarm[o].on); }

e_spot (ev, u)
{
	list = level ents (u);
	for (i = 0; i < list.size; i++)
	{
		if (issentient (list[i]) && isdefined (list[i].enemy) && list[i] cansee (list[i].enemy))
		{
			level.fe_hit = list[i];
			return true;
		}
	}
	return false;
}

// keeps who got to a place, also when several get there in one moment
came (w) { level.fe_came[w + "#" + (level.fe_pulse["at>" + w] % 16)] = self; }

e_arrive (ev, u, w)
{
	if (u == "@any")
	{
		if (!fresh (ev, "at>" + w))
			return false;
		level.fe_hit = level.fe_came[w + "#" + (level.fe_seen[ev + "at>" + w] % 16)];
		return true;
	}
	if (u == "@axis" || u == "@allies")
		return fresh (ev, "at>" + w);
	if (fresh (ev, "at" + u + ">" + w))
		return true;
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if (isdefined (q.tags[u]) && fresh (ev, "at" + q.id + ">" + w))
			return true;
	}
	return false;
}

e_used (ev, o) { return fresh (ev, "used" + o); }
e_blown (ev, o) { return fresh (ev, "blown" + o); }
e_onote (ev, name) { return fresh (ev, "note" + name); }
e_otrig (ev, o) { return fresh (ev, "trig" + o); }
e_signal (ev, name) { return fresh (ev, "sig" + name); }
e_count (ev, v, op, n) { return cmp (getvar (v), op, n); }
e_talked (ev, t) { return fresh (ev, "talk" + t); }
e_gunleft (ev, o) { return fresh (ev, "gunleft" + o); }
// ---- what the original missions wait for as well
// true once when it has just become "how", not when it was so from the beginning
turned (ev, now, how)
{
	if (!isdefined (level.fe_turn))
		level.fe_turn = [];
	old = level.fe_turn[ev];
	level.fe_turn[ev] = now;
	return isdefined (old) && old != now && now == how;
}

fresh_of (ev, what, u)
{
	if (fresh (ev, what + u))
		return true;
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if ((isdefined (q.tags[u]) || "@" + q.team == u) && fresh (ev, what + q.id))
			return true;
	}
	return false;
}

e_born (ev, u)
{
	n = total_born (u);
	if (!isdefined (level.fe_turn))
		level.fe_turn = [];
	old = 0;
	if (isdefined (level.fe_turn[ev]))
		old = level.fe_turn[ev];
	level.fe_turn[ev] = n;
	return n > old;
}

e_killed (ev, u, n) { return total_born (u) - level count_alive (u) >= n; }
e_mykill (ev, u) { return fresh_of (ev, "mykill", u); }
e_fired (ev, o) { return fresh (ev, "shot" + o); }
e_aimed (ev, v) { return fresh (ev, "aimed" + v); }
e_exitveh (ev, v, u, how)
{
	if (!isdefined (u) || u == "" || u == "@player")
		return fresh (ev, "exited" + v);
	if (how != "all")
		return fresh_of (ev, "out " + v + " ", u);
	return became (ev, !(level sit_any (v, u)));
}
e_crewout (ev, v) { return fresh (ev, "crewout" + v); }

car_moves (v)
{
	if (!isdefined (level.fe_v[v]) || !isdefined (level.fe_v[v].ent))
		return "";
	e = level.fe_v[v].ent;
	if (e.classname == "script_vehicle")
	{
		if (e getspeedmph() > 1)
			return "go";
		return "stop";
	}
	now = "stop";
	if (isdefined (e.fe_wasat) && distance (e.fe_wasat, e.origin) > 1)
		now = "go";
	e.fe_wasat = e.origin;
	return now;
}

e_vmove (ev, v, how) { return turned (ev, car_moves (v), how); }
c_vmoves (v, how) { return car_moves (v) == how; }

gun_user (m)
{
	g = getent ("fe_" + m, "targetname");
	if (!isdefined (g) || isdefined (g.fe_absent))
		return "empty";
	o = g getturretowner();
	if (!isdefined (o) || !isalive (o))
		return "empty";
	if (o == level.player)
		return "me";
	return "man";
}

e_mguser (ev, m, how) { return turned (ev, gun_user (m), how); }
c_mguser (m, how) { return gun_user (m) == how; }

// all of them stand where they were told to
settled (u)
{
	list = level movers (u);
	n = 0;
	for (i = 0; i < list.size; i++)
	{
		g = list[i];
		if (!issentient (g) || g == level.player || !isalive (g))
			continue;
		at = undefined;
		if (isdefined (g.fe_post))
			at = g.fe_post.org;
		else if (isdefined (g.fe_covmine))
			at = g.fe_covmine.origin;
		if (!isdefined (at) || distance ((at[0], at[1], 0), (g.origin[0], g.origin[1], 0)) > 90)
			return "no";
		n++;
	}
	if (n)
		return "yes";
	return "no";
}

e_settled (ev, u) { return turned (ev, settled (u), "yes"); }
e_pose (ev, m) { return turned (ev, level.player getstance(), m); }
c_pose (m) { return level.player getstance() == m; }

// a short press is over before an event looks: the keys are watched in every frame
keys_watch()
{
	while (1)
	{
		key_state ("use", level.player usebuttonpressed());
		key_state ("fire", level.player attackbuttonpressed());
		key_state ("melee", level.player meleebuttonpressed());
		wait (0.05);
	}
}

key_state (k, down)
{
	if (down && !isdefined (level.fe_keydown[k]))
		pulse ("key" + k);
	level.fe_keydown[k] = undefined;
	if (down && k == "melee")
		level.fe_butt = gettime();
	if (down)
		level.fe_keydown[k] = 1;
}

e_pressed (ev, k)
{
	if (!isdefined (level.fe_keydown))
	{
		level.fe_keydown = [];
		level thread keys_watch();
	}
	return fresh (ev, "key" + k);
}

// what the player does with his body and hands, watched in every frame
deeds_watch()
{
	// the first weapon is still coming into his hands
	wait (1);
	up = 0;
	z = level.player.origin[2];
	nades = nades_left();
	clip = clip_left();
	gun = level.player getcurrentweapon();
	while (1)
	{
		wait (0.05);
		air = !(level.player isonground());
		// a jump leaves the ground upwards, a fall does not
		if (air && !up && level.player.origin[2] - z > 2 && !isdefined (level.player.fe_ride))
			pulse ("did jump");
		up = air;
		z = level.player.origin[2];
		if (level.player attackbuttonpressed())
			level.fe_trigger = gettime();
		n = nades_left();
		if (n < nades && isdefined (level.fe_trigger) && gettime() - level.fe_trigger < 6000)
			pulse ("did grenade");
		nades = n;
		w = level.player getcurrentweapon();
		c = clip_left();
		if (w != gun && w != "none")
			pulse ("did switch");
		else if (w == gun && c > clip)
			pulse ("did reload");
		gun = w;
		clip = c;
	}
}

deeds()
{
	if (isdefined (level.fe_deeds))
		return;
	level.fe_deeds = 1;
	level thread deeds_watch();
}

nades_left()
{
	if (level.player getweaponslotweapon ("grenade") == "none")
		return 0;
	return level.player getweaponslotclipammo ("grenade") + level.player getweaponslotammo ("grenade");
}

// how many rounds are in the gun he holds
clip_left()
{
	w = level.player getcurrentweapon();
	slots[0] = "primary";
	slots[1] = "primaryb";
	slots[2] = "pistol";
	for (i = 0; i < 3; i++)
		if (level.player getweaponslotweapon (slots[i]) == w)
			return level.player getweaponslotclipammo (slots[i]);
	return 0;
}

e_did (ev, what)
{
	deeds();
	return fresh (ev, "did " + what);
}

// somebody has been in a zone for so long; the clock starts again or goes on when he comes back
e_stay (ev, u, z, sec, keep)
{
	k = ev + "stay";
	now = gettime();
	s = level.fe_seen[k];
	if (!isdefined (s))
	{
		s = spawnstruct();
		s.had = 0;
		s.t = now;
		level.fe_seen[k] = s;
	}
	step = now - s.t;
	s.t = now;
	if (!count_in (u, z))
	{
		if (!keep)
			s.had = 0;
		s.in = undefined;
		return false;
	}
	// the moment he comes in counts from here and not from the last look
	if (isdefined (s.in))
		s.had += step;
	s.in = 1;
	if (s.had < sec * 1000)
		return false;
	s.had = 0;
	return true;
}

// the player has not left a small place for so long; it counts again from there
e_idle (ev, sec, r, z)
{
	k = ev + "idle";
	p = level.player.origin;
	s = level.fe_seen[k];
	if (!isdefined (s))
	{
		s = spawnstruct();
		s.org = p;
		s.t = gettime();
		level.fe_seen[k] = s;
	}
	if (distance (s.org, p) > r || z != "" && isdefined (level.fe_zone[z]) && !inside (p, level.fe_zone[z]))
	{
		s.org = p;
		s.t = gettime();
		return false;
	}
	if (gettime() - s.t < sec * 1000)
		return false;
	s.t = gettime();
	return true;
}

// somebody was in there and now nobody is, for a moment longer than a man needs to step back in
// dead: who was in there has to die, walking out does not count; also those who are just coming to a place in there
e_cleared (ev, u, z, sec, dead)
{
	k = ev + "clear";
	s = level.fe_seen[k];
	if (!isdefined (s))
	{
		s = spawnstruct();
		s.men = [];
		level.fe_seen[k] = s;
	}
	n = level count_in (u, z);
	if (isdefined (dead) && dead && isdefined (level.fe_zone[z]))
		n = level cleared_left (s, u, level.fe_zone[z]);
	if (n > 0)
	{
		s.had = 1;
		s.t = gettime();
		return false;
	}
	if (!isdefined (s.had) || gettime() - s.t < sec * 1000)
		return false;
	s.had = undefined;
	s.men = [];
	println ("FE CLEARED ", z);
	return true;
}

cleared_left (s, u, z)
{
	left = [];
	for (i = 0; i < s.men.size; i++)
		if (isdefined (s.men[i]) && (!issentient (s.men[i]) || isalive (s.men[i])))
			left[left.size] = s.men[i];
	list = self ents (u);
	for (i = 0; i < list.size; i++)
	{
		if (issentient (list[i]) && !isalive (list[i]) || !inside (list[i].origin, z))
			continue;
		known = false;
		for (k = 0; k < left.size && !known; k++)
			if (left[k] == list[i])
				known = true;
		if (!known)
			left[left.size] = list[i];
	}
	s.men = left;
	n = left.size;
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if ((q.id == u || isdefined (q.tags[u]) || "@" + q.team == u) && isdefined (q.coming) && q.coming > 0 && isdefined (q.sp) && isdefined (q.sp[0]) && inside (q.sp[0].origin, z))
			n += q.coming;
	}
	return n;
}

// hit by the butt: hurt from close by right after the key for it
e_bashed (ev, u)
{
	if (!isdefined (level.fe_keydown))
	{
		level.fe_keydown = [];
		level thread keys_watch();
	}
	return fresh_of (ev, "bash", u);
}

// a hint that comes again until the player has done it
a_teach (what, key, max, snd)
{
	deeds();
	if (!isdefined (level.fe_keydown))
	{
		level.fe_keydown = [];
		level thread keys_watch();
	}
	bind = what;
	if (what == "jump")
		bind = "stand";
	else if (what == "grenade")
		bind = "weaponslot grenade";
	else if (what == "fire")
		bind = "+attack";
	else if (what == "use")
		bind = "+activate";
	else if (what == "melee")
		bind = "+melee";
	else if (what == "reload")
		bind = "+reload";
	else if (what == "switch")
		bind = "weapnext";
	else if (what == "walk")
		bind = "+forward";
	k = "did " + what;
	if (what == "fire" || what == "use" || what == "melee")
		k = "key" + what;
	n = 0;
	if (isdefined (level.fe_pulse[k]))
		n = level.fe_pulse[k];
	from = level.player.origin;
	t = gettime();
	next = 0;
	done = 0;
	while (!done && (max <= 0 || gettime() - t < max * 1000))
	{
		if (gettime() >= next)
		{
			a_keyhint (bind, key);
			next = gettime() + 5000;
		}
		wait (0.05);
		if (what == "crouch" || what == "prone" || what == "stand")
			done = (level.player getstance() == what);
		else if (what == "walk")
			done = (distance (level.player.origin, from) > 90);
		else
			done = (isdefined (level.fe_pulse[k]) && level.fe_pulse[k] > n);
	}
	println ("FE TEACH ", what, " ", done);
	if (done && snd)
		level.player playsound ("fe_snd_good");
}

// ---- from one vehicle to another: each man flies in an arc over to the open back of the other one and fights on there
a_leapon (u, v, d, max, gap)
{
	veh_ready (v);
	t = level.fe_v[v].ent;
	men = [];
	if (isdefined (level.fe_v[u]))
	{
		veh_ready (u);
		c = level.fe_v[u].ent;
		if (isdefined (c) && isdefined (c.fe_crew))
			for (i = 0; i < c.fe_crew.size; i++)
				if (isdefined (c.fe_crew[i]) && isdefined (c.fe_crew[i].fe_seat) && c.fe_crew[i].fe_seat != 0 && c.fe_crew[i].fe_seat != 100)
					men[men.size] = c.fe_crew[i];
	}
	else
		men = self movers (u);
	n = 0;
	for (i = 0; i < men.size; i++)
	{
		g = men[i];
		if (!isdefined (g) || !isalive (g) || g == level.player)
			continue;
		end = gettime() + max * 1000;
		while (isalive (g) && isdefined (t) && t.health > 0 && distance (g.origin, t.origin) > d && gettime() < end)
			wait (0.05);
		if (!isalive (g) || !isdefined (t) || t.health <= 0 || distance (g.origin, t.origin) > d)
			continue;
		tag = t leap_tag();
		g.fe_leaping = 1;
		g thread leap (t, tag);
		end = gettime() + 4000;
		while (isdefined (g) && isalive (g) && isdefined (g.fe_leaping) && gettime() < end)
			wait (0.05);
		if (isalive (g))
			n++;
		if (i < men.size - 1)
			wait (0.4 + gap);
	}
	println ("FE LEAP ", v, " men ", n);
	if (n)
		pulse ("leapt" + v);
}

// the place in the back that is farthest from the player and still free
leap_tag()
{
	best = "tag_guy01";
	far = -1;
	list = getaiarray();
	for (k = 1; k < 8; k++)
	{
		tag = "tag_guy0" + k;
		p = self gettagorigin (tag);
		d = distance (p, level.player.origin);
		for (i = 0; i < list.size; i++)
			if (isalive (list[i]) && distance (list[i].origin, p) < 30)
				d = -1;
		if (d > far)
		{
			far = d;
			best = tag;
		}
	}
	return best;
}

leap (t, tag)
{
	self endon ("death");
	from = undefined;
	cars = getentarray ("script_vehicle", "classname");
	for (i = 0; i < cars.size; i++)
	{
		q = cars[i];
		if (q != t && isdefined (q.fe_crew))
			for (k = 0; k < q.fe_crew.size; k++)
				if (isdefined (q.fe_crew[k]) && q.fe_crew[k] == self)
					from = q;
	}
	a = self.origin;
	off = (0, 0, 0);
	if (isdefined (from))
		off = a - from.origin;
	self.fe_out = 1;
	if (isdefined (from) && isdefined (from.fe_v))
		self rode ("out", from.fe_v.id);
	self notify ("stop_loop");
	self notify ("fe_standup");
	self stopanimscripted();
	self unlink();
	m = spawn ("script_origin", a);
	to = t gettagorigin (tag);
	m.angles = (0, vectortoangles (to - a)[1], 0);
	self linkto (m);
	self.allowdeath = 1;
	self animscripted ("fe_leap", self.origin, m.angles, level.fe_anim["jump_across_72"]);
	self.allowdeath = 1;
	for (i = 1; i <= 18; i++)
	{
		if (isdefined (from) && from.health > 0)
			a = from.origin + off;
		to = t gettagorigin (tag);
		k = i / 18.0;
		z = 4 * 46 * k * (1 - k);
		m moveto ((a[0] + (to[0] - a[0]) * k, a[1] + (to[1] - a[1]) * k, a[2] + (to[2] - a[2]) * k + z), 0.05);
		wait (0.05);
	}
	self stopanimscripted();
	self unlink();
	m delete();
	self.fe_seat = undefined;
	self.pacifist = false;
	self.ignoreme = false;
	self.goalradius = 32;
	self allowedstances ("stand", "crouch");
	self linkto (t, tag, (0, 0, 0), (0, 0, 0));
	self setgoalpos (self.origin);
	self.favoriteenemy = level.player;
	self.accuracy = 0.2;
	self thread leap_hold (t, tag);
	self.fe_leaping = undefined;
}

leap_hold (t, tag)
{
	self endon ("death");
	wait (0.3);
	println ("FE LEAPT ", self.fe, " ", tag, " ", distance (self.origin, t gettagorigin (tag)));
	while (isdefined (t) && t.health > 0)
	{
		wait (0.5);
		self setgoalpos (self.origin);
	}
	self unlink();
}

// paratroopers on the ground; a man shot in the air is not waited for
e_landed (ev, u, how)
{
	if (u == "@player")
		return fresh (ev, "landed@player");
	if (how == "first")
		return fresh_of (ev, "landed", u);
	return fresh_of (ev, "landall", u) && chute_all (u);
}

// all men of this unit are down, and one of them at least is alive
chute_done (u)
{
	if (u.coming <= 0 && u.hanging <= 0 && isdefined (u.landed))
		pulse ("landall" + u.id);
}

// has everybody of them come down, with at least one alive to tell of it
chute_all (ref)
{
	down = 0;
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if (!isdefined (q.chute) || !(q.id == ref || isdefined (q.tags[ref]) || "@" + q.team == ref))
			continue;
		// a unit that was not called yet does not count for a whole side or a tag
		if (!isdefined (q.came))
			continue;
		if (q.coming > 0 || isdefined (q.hanging) && q.hanging > 0)
			return false;
		if (isdefined (q.landed))
			down += q.landed;
	}
	return down > 0;
}

e_leapt (ev, v) { return fresh_of (ev, "leapt", v); }

// ---- how far it still is: a line on the screen that counts down in metres and goes away with the thing it tells about
a_range (p, on, key, near)
{
	level notify ("fe_range");
	if (isdefined (level.fe_rangehud))
		level.fe_rangehud destroy();
	level.fe_rangehud = undefined;
	if (on)
		level thread range (key, p, near);
}

range (key, p, near)
{
	level endon ("fe_range");
	h = newhudelem();
	h.sort = 12;
	h.x = 320;
	h.y = 92;
	h.alignx = "center";
	h.aligny = "middle";
	h.fontscale = 1.2;
	if (key != "")
		h.label = level.fe_full[key];
	level.fe_rangehud = h;
	last = -1;
	while (1)
	{
		if ((isdefined (level.fe_v[p]) || isdefined (level.fe_u[p]) || isdefined (level.fe_gun[p])) && !(level left_of (p)))
			break;
		n = (int)(distance (level place (p), level.player.origin) * 0.0254);
		if (n != last)
		{
			h setvalue (n);
			if (last < 0)
				println ("FE RANGE ", p, " ", n);
			last = n;
		}
		if (n <= near)
			break;
		wait (0.2);
	}
	println ("FE RANGE end ", last);
	h destroy();
	level.fe_rangehud = undefined;
}

// a blow to the player that never needs somebody to shoot him
a_hurtme (n, kill)
{
	p = level.player;
	if (!kill && p.health - n < 1)
		n = p.health - 1;
	println ("FE HURTME ", n, " of ", p.health);
	if (n > 0)
		p dodamage (n, p.origin + (0, 0, 40));
}


// a friend brings something: he comes to the player, looks at him and hands it over
a_handover (u, w, max)
{
	list = self men_of (u);
	for (i = 0; i < 50 && !list.size; i++)
	{
		wait (0.1);
		list = self men_of (u);
	}
	if (!list.size)
		return;
	man = list[0];
	man newtask();
	man.fe_busy = 1;
	calm = man.pacifist;
	sight = man.maxsightdistsqrd;
	seen = man.ignoreme;
	pin = man.suppressionwait;
	// a man in a fight stays in it: for this errand he sees nobody and nobody aims at him
	man.pacifist = true;
	man.ignoreme = true;
	man.maxsightdistsqrd = 1;
	man.suppressionwait = 0;
	t = gettime();
	to = undefined;
	while (isalive (man) && distance (man.origin, level.player.origin) > 95 && gettime() - t < max * 1000)
	{
		// a new goal in every moment would keep him from starting at all
		if (!isdefined (to) || distance (to, level.player.origin) > 60)
		{
			to = level.player.origin;
			man.goalradius = 48;
			man setgoalpos (to);
		}
		wait (0.25);
	}
	if (!isalive (man))
		return;
	near = distance (man.origin, level.player.origin) < 160;
	if (near)
	{
		man setgoalpos (man.origin);
		man orientmode ("face direction", level.player.origin - man.origin);
		man gaze (level.player, 2);
		wait (0.8);
	}
	// too far away and out of time: the player still gets it, a mission must not wait for a man who is stuck
	a_give (w);
	println ("FE HANDOVER ", w, " near ", near);
	wait (0.8);
	if (!isalive (man))
		return;
	man orientmode ("face default");
	man.maxsightdistsqrd = sight;
	man.suppressionwait = pin;
	man.pacifist = calm;
	man.ignoreme = seen;
	man newtask();
	if (isdefined (man.fe_unit))
		man thread task (man.fe_unit);
}

has_gun (w)
{
	if (level.player hasweapon (w))
		return "yes";
	return "no";
}

e_gotgun (ev, w) { return turned (ev, has_gun (w), "yes"); }
c_hasgun (w) { return level.player hasweapon (w); }

// how full the weapon in hand is, in percent; without one it counts as full
ammo_left()
{
	w = level.player getcurrentweapon();
	if (!isdefined (w) || w == "none" || w == "")
		return 100;
	return level.player getfractionmaxammo (w) * 100;
}

low_ammo (n)
{
	if (ammo_left() <= n)
		return "yes";
	return "no";
}

e_lowammo (ev, n) { return turned (ev, low_ammo (n), "yes"); }
c_ammo (op, n) { return cmp (ammo_left(), op, n); }

e_timeok (ev) { return fresh (ev, "timeok"); }
e_faded (ev, how) { return fresh (ev, "fade" + how); }
e_freed (ev, u) { return fresh (ev, "freed" + u); }
e_stood (ev, u) { return fresh (ev, "stood" + u); }
e_armed (ev, u) { return fresh (ev, "armed" + u); }
e_called (ev) { return false; }
e_timeup (ev) { return fresh (ev, "timeup"); }
e_health (ev, n) { return (level.player.health * 100 <= n * level.fe_health); }

// ---------------------------------------------------------------------------- conditions
c_alive (u, op, n) { return cmp (level count_alive (u), op, n); }
c_inzone (u, z, n) { return count_in (u, z) >= n; }
c_close (u, p, d) { return e_near ("", u, p, d); }

c_sees (u, t)
{
	a = self ents (u);
	b = self ents (t);
	for (i = 0; i < a.size; i++)
		for (k = 0; k < b.size; k++)
			if (issentient (a[i]) && a[i] cansee (b[k]))
				return true;
	return false;
}

c_countis (v, op, n) { return cmp (getvar (v), op, n); }
c_wiped (u) { return e_dead ("", u); }
c_wasused (o) { return isdefined (level.fe_pulse["used" + o]); }
c_wasblown (o) { return isdefined (level.fe_pulse["blown" + o]); }
c_wasopen (o) { return e_dooropen ("", o); }
c_wastalk (t) { return isdefined (level.fe_pulse["talk" + t]); }
c_wassig (name) { return isdefined (level.fe_pulse["sig" + name]); }
c_done (e) { return isdefined (level.fe_done[e]); }
c_chance (n) { return randomint (100) < n; }
c_skill (op, n) { return cmp (getcvarint ("g_gameskill"), op, n); }
c_holding (w) { return level.player getcurrentweapon() == w; }
c_hp (op, n) { return cmp (level.player.health * 100 / level.fe_health, op, n); }

// a man or a vehicle in percent of what it began with
hp_part (e)
{
	if (e == level.player)
		return e.health * 100 / level.fe_health;
	if (isdefined (e.fe_full))
	{
		if (e.health >= e.fe_full)
			return 100;
		return e.health * 100 / e.fe_full;
	}
	if (isdefined (e.fe_red))
		return e.health / (e.maxhealth * 0.000625);
	if (isdefined (e.maxhealth) && e.maxhealth > 0)
		return e.health * 100 / e.maxhealth;
	if (!isdefined (e.fe_hpmost) || e.health > e.fe_hpmost)
		e.fe_hpmost = e.health;
	if (e.fe_hpmost < 1)
		return 100;
	return e.health * 100 / e.fe_hpmost;
}

c_looking (p, d) { return e_look ("", p, d); }
c_elapsed (sec) { return gettime() - level.fe_t0 >= sec * 1000; }
c_since (e, sec) { return isdefined (level.fe_done[e]) && gettime() - level.fe_done[e] >= sec * 1000; }
c_clockis (sec) { return isdefined (level.fe_clockend) && level.fe_clockend - gettime() <= sec * 1000; }
c_zcount (u, z, op, n) { return cmp (self count_in (u, z), op, n); }
c_wasbroken (o) { return isdefined (level.fe_pulse["brkdown" + o]); }
c_isfree (u) { return isdefined (level.fe_pulse["freed" + u]); }
c_mykills (u, op, n) { return cmp (my_kills (u), op, n); }

// the last of the two things that happened to it was this one
c_riding (v)
{
	if (!isdefined (level.fe_when["entered" + v]))
		return false;
	return !isdefined (level.fe_when["exited" + v]) || level.fe_when["exited" + v] < level.fe_when["entered" + v];
}

c_siegeis (o, how)
{
	if (how != "on")
		return isdefined (level.fe_pulse["siege" + how + o]);
	return isdefined (level.fe_pulse["siegeon" + o]) && !isdefined (level.fe_pulse["siegewon" + o]) && !isdefined (level.fe_pulse["siegelost" + o]);
}

c_uhp (u, op, n)
{
	list = self ents (u);
	for (i = 0; i < list.size; i++)
		if (cmp (hp_part (list[i]), op, n))
			return true;
	return false;
}

// every one of them is there, not only the first
c_allnear (u, p, d)
{
	org = self place (p);
	list = self ents (u);
	for (i = 0; i < list.size; i++)
		if (distance (list[i].origin, org) > d)
			return false;
	return list.size > 0;
}

my_kills (u)
{
	n = 0;
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if ((q.id == u || isdefined (q.tags[u]) || "@" + q.team == u) && isdefined (level.fe_pulse["mykill" + q.id]))
			n += level.fe_pulse["mykill" + q.id];
	}
	return n;
}

// something that has to be so first: true when it was so before and is not any more
turned_off (ev, now)
{
	if (now)
		level.fe_seen[ev + "was"] = 1;
	else if (isdefined (level.fe_seen[ev + "was"]) && level.fe_seen[ev + "was"])
	{
		level.fe_seen[ev + "was"] = 0;
		return true;
	}
	return false;
}

e_far (ev, u, p, d, first)
{
	if (!(level ents (u)).size)
		return false;
	near = e_near ("", u, p, d);
	if (!first)
		return !near;
	return turned_off (ev, near);
}

e_unlook (ev, p, d)
{
	org = level place (p);
	if (e_look ("", p, d))
		level.fe_seen[ev + "was"] = 1;
	return looks_at (org) < 0.5 && turned_off (ev, false);
}

e_moved (ev, o) { return fresh (ev, "moved" + o); }
e_mykills (ev, u, n) { return my_kills (u) >= n; }
e_uhp (ev, u, n) { return level c_uhp (u, "<=", n); }

// time runs slower for a moment
a_slowmo (n, sec)
{
	if (!isdefined (level.fe_slow))
		level.fe_slow = 0;
	level.fe_slow++;
	mine = level.fe_slow;
	k = n * 0.01;
	setcvar ("timescale", k);
	println ("FE SLOW ", k);
	wait (sec * k);
	// a later one goes on
	if (level.fe_slow != mine)
		return;
	setcvar ("timescale", 1);
	println ("FE SLOW off");
}

// ---------------------------------------------------------------------------- flow
a_wait (sec, rnd)
{
	if (rnd > 0)
		sec += randomfloat (rnd);
	if (sec > 0)
		wait (sec);
}

a_signal (name) { pulse ("sig" + name); }

a_waitsig (name, past)
{
	k = "sig" + name;
	n = 0;
	if (!past && isdefined (level.fe_pulse[k]))
		n = level.fe_pulse[k];
	while (!isdefined (level.fe_pulse[k]) || level.fe_pulse[k] <= n)
		wait (0.1);
}

a_setvar (v, m, n)
{
	if (m == "set")
		level.fe_var[v] = n;
	else
		level.fe_var[v] = getvar (v) + n;
}

// started with "Play" in the editor: the console cheats stay allowed, also after a saved game is loaded
cheats_on()
{
	println ("FE CHEATS ", getcvar ("sv_cheats"));
	while (1)
	{
		if (getcvar ("sv_cheats") != "1")
		{
			setcvar ("sv_cheats", "1");
			println ("FE CHEATS again ", getcvar ("sv_cheats"));
		}
		wait (1);
	}
}

a_runev (e, w)
{
	if (w)
		self [[level.fe_ev[e]]]();
	else
		self thread [[level.fe_ev[e]]]();
}

// one of several events that start together
part_run (f, s)
{
	self [[f]]();
	s.left--;
}
a_setev (e, on) { level.fe_off[e] = !on; }

ev_on (e) { return (!isdefined (level.fe_off[e]) || !level.fe_off[e]); }

ev_ran (e)
{
	level.fe_done[e] = gettime();
	level.fe_seen[e + "in"] = 0;
	println ("FE EVENT ", e);
}

// an event that needs several things: each of them counts from the moment it happened
kept (e, i, now)
{
	k = e + "kept" + i;
	s = level.fe_seen[k];
	if (!isdefined (s))
		s = 0;
	// 0 waits, 1 has happened, 2 has been used and must be over before it counts again
	if (s == 2 && !now)
		s = 0;
	else if (!s && now)
	{
		s = 1;
		println ("FE KEPT ", e, " ", i);
	}
	level.fe_seen[k] = s;
	return s == 1;
}

kept_new (e, n)
{
	for (i = 0; i < n; i++)
		level.fe_seen[e + "kept" + i] = 2;
}

// who caused the event; actions use it as "@self"
who()
{
	if (isdefined (level.fe_hit))
		return level.fe_hit;
	return level;
}

// while an event waited, the man it is about may have died and been cleared away: nothing can be asked of him any more
still (who)
{
	if (isdefined (who))
		return who;
	return level;
}

// an event runs on a stand-in, not on the man himself: it goes on when he dies
actor (who)
{
	if (who == level)
		return level;
	s = spawnstruct();
	s.fe_actor = 1;
	s.fe_self = who;
	return s;
}

me()
{
	if (self != level && isdefined (self.fe_actor))
		return self.fe_self;
	return self;
}

// ---------------------------------------------------------------------------- taken from the original missions
ground_at (org)
{
	t = bullettrace (org + (0, 0, 300), org - (0, 0, 3000), false, undefined);
	return t["position"];
}

// shells that fall around a place, never on the player
a_mortar (p, r, n, gap, dmg) { level thread mortars (self place (p), r, n, gap, dmg); }

// ---- a mortar area: the shells fall inside it, on the player, on men, on chosen things or anywhere, each as often as asked for
a_barrage (o, on)
{
	z = level.fe_zone[o];
	if (!isdefined (z) || !isdefined (z.mgap))
		return;
	if (on)
		level thread barrage (o, z);
	else
		z.halt = 1;
}

barrage (id, z)
{
	z.halt = undefined;
	if (isdefined (z.firing))
		return;
	z.firing = 1;
	println ("FE BARRAGE ", id, " ", z.mn);
	for (i = 0; (z.mn == 0 || i < z.mn) && !isdefined (z.halt); i++)
	{
		level thread barrage_shell (barrage_spot (z), z);
		wait (z.mgap * (0.7 + randomfloat (0.6)));
	}
	z.firing = undefined;
	println ("FE BARRAGE end ", id, " ", i);
}

flat_in (org, z)
{
	return inside ((org[0], org[1], z.org[2] + 1), z);
}

barrage_spot (z)
{
	all = z.cme + z.cally + z.caxis + z.caim;
	if (all < 100)
		all = 100;
	r = randomint (all);
	list = [];
	if (r < z.cme)
		list[0] = level.player;
	else if (r < z.cme + z.cally)
		list = getaiarray ("allies");
	else if (r < z.cme + z.cally + z.caxis)
		list = getaiarray ("axis");
	else if (r < z.cme + z.cally + z.caxis + z.caim && z.maim.size)
	{
		// a chosen thing may also stand outside the area
		org = level place (z.maim[randomint (z.maim.size)]);
		println ("FE SHELL at chosen");
		return near_spot (org, z.mscat);
	}
	men = [];
	for (i = 0; i < list.size; i++)
		if (isalive (list[i]) && flat_in (list[i].origin, z))
			men[men.size] = list[i];
	if (men.size)
	{
		m = men[randomint (men.size)];
		if (m == level.player)
			println ("FE SHELL at player");
		else
			println ("FE SHELL at ", m.team);
		return near_spot (m.origin, z.mscat);
	}
	println ("FE SHELL anywhere");
	p = z.org;
	for (k = 0; k < 30; k++)
	{
		x = (randomfloat (2) - 1) * z.w;
		y = (randomfloat (2) - 1) * z.l;
		p = z.org + (x * z.c - y * z.s, x * z.s + y * z.c, 0);
		if (flat_in (p, z))
			break;
	}
	return p;
}

near_spot (org, far)
{
	a = randomfloat (360);
	d = randomfloat (far + 1);
	return org + (cos (a) * d, sin (a) * d, 0);
}

barrage_shell (p, z)
{
	// it comes from above: a roof stops it
	t = bullettrace (p + (0, 0, 700), p - (0, 0, 3000), false, undefined);
	org = t["position"];
	if (t["fraction"] == 0)
		org = ground_at (p);
	o = spawn ("script_origin", org);
	o playsound ("fe_snd_incoming");
	wait (0.8);
	playfx (level._effect["fe_mortar"], org);
	o playsound ("fe_snd_mortar");
	earthquake (0.3, 1.2, org, 1600);
	me = level.player;
	d = distance (org, me.origin);
	// the player has a damage of his own: the common one must not reach him
	h = me.health;
	if (d < z.mrad + 60 && isalive (me))
		me.health = 100000;
	if (z.mdmen > 0)
		radiusdamage (org + (0, 0, 16), z.mrad, z.mdmen, z.mdmen * 0.15);
	if (d < z.mrad + 60 && h > 0)
	{
		me.health = h;
		if (d < z.mrad && z.mdme > 0)
		{
			k = 1 - 0.75 * d / z.mrad;
			// behind a wall most of it stays outside
			t = bullettrace (org + (0, 0, 24), me.origin + (0, 0, 40), false, undefined);
			if (t["fraction"] < 1)
				k = k * 0.35;
			dmg = (int) (me.maxhealth * z.mdme * 0.01 * k);
			if (dmg > 0)
				me dodamage (dmg, org + (0, 0, 16));
			println ("FE SHELL hurts ", dmg, " of ", h, " at ", d);
		}
	}
	level shell_shock (org, z.mrad * 1.5, z.mshock);
	wait (5);
	o delete();
}

// whoever survives a shell close by is dazed: the closer the longer
shell_shock (org, far, sec)
{
	me = level.player;
	d = distance (org, me.origin);
	if (d >= far || sec <= 0 || !isalive (me) || me.health <= 0)
		return;
	sec = sec * (1 - 0.5 * d / far);
	// a shorter one does not cut off a longer one
	if (isdefined (level.fe_dazed) && level.fe_dazed > gettime() + sec * 1000)
		return;
	level.fe_dazed = gettime() + sec * 1000;
	me viewkick (60, org);
	me shellshock ("default", sec);
	println ("FE DAZED ", sec, " at ", d);
}

mortars (org, r, n, gap, dmg)
{
	for (i = 0; i < n; i++)
	{
		for (k = 0; k < 12; k++)
		{
			a = randomfloat (360);
			d = randomfloat (r + 1);
			q = org + (cos (a) * d, sin (a) * d, 0);
			if (distance (q, level.player.origin) > 260)
				break;
		}
		if (k < 12)
			level thread shell (ground_at (q), dmg);
		wait (gap * (0.6 + randomfloat (0.8)));
	}
}

shell (org, dmg)
{
	o = spawn ("script_origin", org);
	o playsound ("fe_snd_incoming");
	wait (0.8);
	playfx (level._effect["fe_mortar"], org);
	o playsound ("fe_snd_mortar");
	earthquake (0.3, 1.2, org, 1600);
	if (dmg > 0)
		radiusdamage (org + (0, 0, 16), 260, dmg, dmg * 0.1);
	level shell_shock (org, 400, 5);
	wait (5);
	o delete();
}

a_shock (sec)
{
	earthquake (0.6, 1.5, level.player.origin, 2000);
	level.player viewkick (100, level.player.origin);
	level.player shellshock ("default", sec);
}

// trees, poles, statues: fall away from the player
a_topple (o)
{
	list = things_of (o);
	if (!list.size)
		return;
	org = level.fe_org[o];
	h = spawn ("script_origin", org);
	v = vectortoangles ((level.player.origin[0], level.player.origin[1], 0) - (org[0], org[1], 0));
	h.angles = (0, v[1], 0);
	h playsound ("fe_snd_fall");
	for (i = 0; i < list.size; i++)
	{
		if (list[i].classname == "script_brushmodel")
		{
			list[i] notsolid();
			list[i] connectpaths();
		}
		list[i] linkto (h);
	}
	h rotatepitch (-88, 1.3, 0.9, 0.1);
	wait (1.35);
	h rotatepitch (4, 0.2, 0.05, 0.1);
	wait (0.25);
	h rotatepitch (-4, 0.25, 0.1, 0.1);
	wait (0.3);
	for (i = 0; i < list.size; i++)
		list[i] unlink();
	h delete();
}

// how far the leaf can turn that way before it would stand in a wall
door_room (d, turn)
{
	n = 95;
	if (isdefined (d) && turn > 0 && isdefined (d.tl))
		n = d.tl;
	else if (isdefined (d) && isdefined (d.tr) && turn < 0)
		n = d.tr;
	if (turn < 0)
		return 0 - n;
	return n;
}

door_kicked (from)
{
	if (isdefined (self.fe_open) && self.fe_open)
		return;
	self.fe_open = 1;
	self.fe_kicked = 1;
	self.fe_moving = 1;
	m = self door_mate();
	if (isdefined (m) && !isdefined (m.fe_gone))
		m thread door_kicked (from);
	turn = 100;
	d = undefined;
	if (isdefined (self.target))
		d = level.fe_door[self.target];
	// nobody in particular did it: as if from outside
	if (isdefined (d) && !isdefined (from) && isdefined (d.inn))
		from = d.org - (d.inn[0] * 100, d.inn[1] * 100, 0);
	if (isdefined (d) && isdefined (from))
	{
		// the leaf always flies away from the one who kicks
		v = from - d.org;
		if (cos (d.leaf) * v[1] - sin (d.leaf) * v[0] > 0)
			turn = -100;
		if (isdefined (d.inn))
		{
			a = d.leaf + turn;
			if (cos (a) * d.inn[0] + sin (a) * d.inn[1] > 0)
				println ("FE DOOR ", self.target, " opens inwards");
			else
				println ("FE DOOR ", self.target, " opens outwards");
		}
	}
	self playsound ("fe_snd_kick");
	iron = self is_gate();
	if (iron)
		self thread gate_creak();
	turn = door_room (d, turn);
	println ("FE DOOR ", self.target, " turns ", turn);
	// no room to open: it comes off its hinges
	if (positive (turn) < 50 && !isdefined (self.fe_gone) && !(isdefined (d) && isdefined (d.keep)))
	{
		self.fe_gone = 1;
		self.fe_moving = undefined;
		if (isdefined (from))
			d.from = from;
		if (iron)
		{
			self thread gate_fall (from, false);
			return;
		}
		self notsolid();
		self connectpaths();
		self thread door_land (d);
		return;
	}
	// an iron gate is heavier than a door
	if (iron)
	{
		self rotateyaw (turn, 0.75, 0.15, 0.2);
		wait (0.45);
	}
	else
		self rotateyaw (turn, 0.3, 0.05, 0.05);
	wait (0.32);
	self rotateyaw (turn * -0.06, 0.25, 0.05, 0.1);
	wait (0.27);
	self leaf_open();
	self.fe_turned = turn * 0.94;
	self.fe_moving = undefined;
}

door_kind()
{
	if (isdefined (self.target) && isdefined (level.fe_door[self.target]))
		return level.fe_door[self.target].kind;
	return "open";
}

// where the charge sits: in the middle of the door, on the side of the player
door_side (d)
{
	a = d.leaf + 90;
	v = level.player.origin - d.org;
	if (v[0] * cos (a) + v[1] * sin (a) < 0)
		a = a + 180;
	self.origin = d.org + (cos (a) * (d.half + 0.4), sin (a) * (d.half + 0.4), 46);
	self.angles = (0, a, 0);
}

// the shining outline that shows where the bomb goes
door_glow()
{
	if (isdefined (self.fe_glow))
		return;
	self.fe_glow = 1;
	d = level.fe_door[self.target];
	g = undefined;
	while (d.kind == "bomb" && !isdefined (self.fe_gone) && !isdefined (self.fe_charge))
	{
		if (!isdefined (g))
		{
			g = spawn ("script_model", d.org);
			g setmodel ("xmodel/explosivepack_objective");
		}
		g door_side (d);
		wait (0.2);
	}
	if (isdefined (g))
		g delete();
	self.fe_glow = undefined;
}

// a charge on this door: the blast takes the door (both wings) and nothing else
door_charge()
{
	if (isdefined (self.fe_gone) || isdefined (self.fe_charge) || !isdefined (self.target) || !isdefined (level.fe_door[self.target]))
		return;
	self.fe_charge = 1;
	d = level.fe_door[self.target];
	println ("FE CHARGE ", self.target, " ", d.fuse);
	p = spawn ("script_model", d.org);
	p setmodel ("xmodel/explosivepack");
	p door_side (d);
	p playsound ("fe_snd_plant");
	p playloopsound ("fe_snd_tick");
	clock = stopwatch (d.fuse);
	for (i = 0; i < d.fuse * 20 && !isdefined (self.fe_gone); i++)
		wait (0.05);
	clock destroy();
	p stoploopsound();
	org = p.origin;
	p delete();
	if (isdefined (self.fe_gone))
		return;
	boom (org, 0, 0);
	if (d.hurt)
		door_hurt (org);
	self door_blown();
	if (d.mate != "")
	{
		list = getentarray (d.mate, "target");
		for (i = 0; i < list.size; i++)
			if (list[i].classname == "script_brushmodel" && !isdefined (list[i].fe_gone))
				list[i] door_blown();
	}
	println ("FE DOORBLOWN ", self.target);
}

door_hurt (org)
{
	ai = getaiarray ("axis", "allies");
	ai[ai.size] = level.player;
	for (i = 0; i < ai.size; i++)
	{
		k = distance (ai[i].origin + (0, 0, 40), org);
		if (isalive (ai[i]) && k < 170)
			ai[i] dodamage (260 - k, org);
	}
}

door_blown()
{
	self.fe_gone = 1;
	self.fe_open = 1;
	self notsolid();
	self connectpaths();
	d = undefined;
	if (isdefined (self.target))
		d = level.fe_door[self.target];
	if (!isdefined (d))
		self thread piece_down ("fly", self.origin - (0, 0, 60), 0, 0);
	else if (self is_gate())
		self thread gate_fall (level.player.origin, true);
	else if (d.fall == "gone")
	{
		self hide();
		playfx (level._effect["fe_dust"], d.org + (0, 0, 50));
	}
	else if (d.fall == "swing")
	{
		self.fe_open = undefined;
		self thread door_kicked (level.player.origin);
	}
	else
		self thread door_land (d);
}

// thrown out of the frame, turns flat in the air, hits the ground and stays there
door_land (d)
{
	a = d.leaf + 90;
	out = (cos (a), sin (a), 0);
	from = level.player.origin;
	if (isdefined (d.from))
		from = d.from;
	v = from - d.org;
	if (v[0] * out[0] + v[1] * out[1] > 0)
		out = (0 - out[0], 0 - out[1], 0);
	mid = d.org + (0, 0, 50);
	far = 110 + randomint (90);
	side = (0 - out[1], out[0], 0);
	// the whole panel has to fit: ahead with its length and the last slide, and on both sides
	for (i = -1; i < 2; i++)
	{
		b = mid + (out[0] * 14 + side[0] * 24 * i, out[1] * 14 + side[1] * 24 * i, 0);
		t = bullettrace (b, b + (out[0] * (far + 62), out[1] * (far + 62), 0), false, self);
		free = 14 + (far + 62) * t["fraction"] - 76;
		if (free < far)
			far = free;
	}
	if (far < 6)
		far = 6;
	p = mid + (out[0] * far, out[1] * far, 0);
	spin = randomint (50) - 25;
	t = bullettrace (p, p + (side[0] * 48, side[1] * 48, 0), false, self);
	l = 48 * t["fraction"];
	t = bullettrace (p, p - (side[0] * 48, side[1] * 48, 0), false, self);
	r = 48 * t["fraction"];
	if (l < 47 || r < 47)
		spin = 0;
	if (l < 29 && r > l)
		p = p - (side[0] * (29 - l), side[1] * (29 - l), 0);
	else if (r < 29 && l > r)
		p = p + (side[0] * (29 - r), side[1] * (29 - r), 0);
	t = bullettrace (p, p - (0, 0, 500), false, self);
	floor = t["position"] + (0, 0, 2);
	h = spawn ("script_origin", mid);
	h.angles = (0, d.leaf, 0);
	self linkto (h);
	turn = 90;
	if (randomint (2))
		turn = -90;
	up = mid + (out[0] * far * 0.5, out[1] * far * 0.5, 34);
	h rotateto ((0, d.leaf + spin, turn), 0.85, 0.1, 0);
	h moveto (up, 0.38, 0, 0.2);
	wait (0.38);
	h moveto (floor, 0.47, 0.3, 0);
	wait (0.47);
	h playsound ("fe_snd_break");
	h moveto (floor + (out[0] * 10, out[1] * 10, 7), 0.1, 0, 0.05);
	wait (0.1);
	h moveto (floor + (out[0] * 18, out[1] * 18, 0), 0.12, 0.06, 0);
	wait (0.15);
	println ("FE DOORLAND ", self.target, " ", h.origin, " ", h.angles);
	self unlink();
	h delete();
}

// ---- the iron gate between two walls
is_gate()
{
	return isdefined (self.target) && isdefined (level.fe_door[self.target]) && isdefined (level.fe_door[self.target].gate);
}

door_sound()
{
	if (self is_gate())
		return "fe_snd_gateopen";
	return "fe_snd_door";
}

gate_creak()
{
	o = spawn ("script_origin", level.fe_door[self.target].org + (0, 0, 60));
	o playsound ("fe_snd_gateopen");
	wait (5);
	o delete();
}

// does the front of a vehicle at p run into this leaf. An open gate is driven through
gate_hit (leaf, p)
{
	d = level.fe_door[leaf.target];
	if (!d.gate || isdefined (leaf.fe_open) && leaf.fe_open)
		return false;
	v = p - d.gorg;
	return positive (v[0] * d.gn[0] + v[1] * d.gn[1]) < 90 && positive (v[1] * d.gn[0] - v[0] * d.gn[1]) < d.gw + 20 && positive (v[2]) < 120;
}

// thrown open by a truck and swinging back a little, as in the prison camp
gate_swing (from)
{
	d = level.fe_door[self.target];
	if (isdefined (self.fe_open) && self.fe_open)
		return;
	turn = 125;
	v = from - d.org;
	if (cos (d.leaf) * v[1] - sin (d.leaf) * v[0] > 0)
		turn = -125;
	if (positive (door_room (d, turn)) < 80)
	{
		self gate_fall (from, false);
		return;
	}
	self.fe_open = 1;
	self.fe_moving = 1;
	self notsolid();
	self connectpaths();
	if (!isdefined (d.right))
		self playsound ("fe_snd_gateram");
	self rotateyaw (turn, 0.5, 0.2, 0);
	wait (0.5);
	self rotateyaw (turn * -0.1, 0.5, 0, 0.4);
	wait (0.55);
	self.fe_turned = turn * 0.9;
	self.fe_moving = undefined;
	println ("FE GATE open ", self.target, " ", self.angles);
	// solid again when nobody stands in it
	for (i = 0; i < 40 && self istouching (level.player); i++)
		wait (0.25);
	self solid();
	self disconnectpaths();
}

// the leaf falls flat around its foot, away from what hit it, and lies there. A blast throws it further
gate_fall (from, blast)
{
	d = level.fe_door[self.target];
	self.fe_gone = 1;
	self.fe_open = 1;
	self.fe_moving = undefined;
	if (!isdefined (from))
		from = level.player.origin;
	self notsolid();
	self connectpaths();
	v = from - d.gorg;
	out = d.gn;
	if (v[0] * d.gn[0] + v[1] * d.gn[1] > 0)
		out = (0 - out[0], 0 - out[1], 0);
	turn = 85;
	if (sin (d.leaf) * out[0] - cos (d.leaf) * out[1] < 0)
		turn = -85;
	h = spawn ("script_origin", d.foot);
	h.angles = (0, d.leaf, 0);
	self linkto (h);
	// one sound for both leaves
	if (!isdefined (d.right))
		h playsound ("fe_snd_gate");
	if (blast)
	{
		far = 90 + randomint (60);
		b = d.org + (0, 0, 40);
		t = bullettrace (b, b + (out[0] * (far + 130), out[1] * (far + 130), 0), false, self);
		k = (far + 130) * t["fraction"] - 130;
		if (k < far)
			far = k;
		if (far < 0)
			far = 0;
		h moveto (d.foot + (out[0] * far, out[1] * far, 1), 0.6, 0, 0.3);
		h rotateto ((0, d.leaf + randomint (24) - 12, turn), 0.6, 0.1, 0);
	}
	else
		h rotateto ((0, d.leaf, turn), 0.6, 0, 0.4); // the very movement of the gate in Dawnville
	wait (0.7);
	println ("FE GATE down ", self.target, " ", h.angles, " ", h.origin);
	self unlink();
	wait (6);
	h delete();
}

door_smash (from)
{
	if (isdefined (self.fe_gone))
		return;
	self.fe_gone = 1;
	m = self door_mate();
	if (isdefined (m))
		m thread door_smash (from);
	if (self is_gate())
	{
		if (level.fe_door[self.target].gate == 2)
		{
			self.fe_gone = undefined;
			self gate_swing (from);
		}
		else
			self gate_fall (from, false);
		return;
	}
	self playsound ("fe_snd_break");
	self door_kicked (from);
	self notsolid();
}

// brings the units of a name or a tag that still wait hidden
bring_men (u)
{
	list = [];
	hurry (u);
	// also those who were called before and still look for a place to appear
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if ((level.fe_unitids[i] == u || isdefined (q.tags[u])) && !isdefined (q.crew) && (!isdefined (q.came) || isdefined (q.coming) && q.coming > 0))
			list[list.size] = q;
	}
	for (i = 0; i < list.size; i++)
		if (!isdefined (list[i].came))
			level thread unit_spawn (list[i]);
	for (t = 0; list.size && t < 900; t++)
	{
		wait (0.1);
		n = 0;
		for (i = 0; i < list.size; i++)
			if (!isdefined (list[i].came) || isdefined (list[i].coming) && list[i].coming > 0)
				n++;
		if (!n)
			break;
	}
	return list.size;
}

// men of a reference who are free for a job
// those of a group who are sent somewhere: the gunner of a machine gun stays there, unless he alone is meant
movers (u)
{
	list = self men_of (u);
	if (isdefined (level.fe_u[u]) || u == "@self" || u == "@axis" || u == "@allies")
		return list;
	out = [];
	for (i = 0; i < list.size; i++)
		if (!isdefined (list[i].fe_guntok) || !isdefined (list[i].fe_unit) || !isdefined (list[i].fe_unit.gunpost))
			out[out.size] = list[i];
	return out;
}

free_men (u)
{
	list = self movers (u);
	out = [];
	for (i = 0; i < list.size; i++)
		if (issentient (list[i]) && list[i] != level.player && isalive (list[i]) && isdefined (list[i].fe_unit) && !isdefined (list[i].fe_busy) && !isdefined (list[i].fe_captive) && (!isdefined (list[i].fe_unit.crew) || isdefined (list[i].fe_out)))
			out[out.size] = list[i];
	return out;
}

// men called to a door need not wait until the player is far away: it is enough that he does not see them
door_ready (u, on)
{
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		q = level.fe_u[level.fe_unitids[i]];
		if (level.fe_unitids[i] != u && !isdefined (q.tags[u]))
			continue;
		q.fe_door = undefined;
		if (on)
			q.fe_door = 1;
	}
}

// one man breaks the door, the others wait beside it in a row and go in after him
a_kick (u, o, pick, how, cover, cn, side, w, call, safe)
{
	doors = door_list (o);
	if (!doors.size)
		return;
	best = doors[0];
	new = 0;
	t0 = gettime();
	if (call)
	{
		door_ready (u, true);
		new = self bring_men (u);
		door_ready (u, false);
		if (cover != "")
			self bring_men (cover);
	}
	mid = level.fe_door[best.target].org;
	list = self free_men (u);
	guy = undefined;
	if (pick == "random" && list.size)
		guy = list[randomint (list.size)];
	else
	{
		far = 1000000;
		for (i = 0; i < list.size; i++)
		{
			d = distance (list[i].origin, mid);
			if (d < far)
			{
				far = d;
				guy = list[i];
			}
		}
	}
	if (!isdefined (guy))
	{
		println ("FE KICK nobody");
		return;
	}
	// of several doors the one nearest to him
	for (i = 1; i < doors.size; i++)
		if (distance (level.fe_door[doors[i].target].org, guy.origin) < distance (level.fe_door[best.target].org, guy.origin))
			best = doors[i];
	// nobody kicks at a door that is open already
	if (isdefined (best.fe_gone) || isdefined (best.fe_open) && best.fe_open)
	{
		println ("FE KICK open already");
		if (w != "")
		{
			for (i = 0; i < list.size; i++)
				list[i] after_job (w);
		}
		return;
	}
	d = level.fe_door[best.target];
	// several men may get this order one after the other: the first one does it, the others wait for him
	if (isdefined (d.kicking))
	{
		println ("FE KICK already on");
		for (t = 0; t < 300 && isdefined (d.kicking); t++)
			wait (0.1);
		if (isalive (guy) && w != "")
			guy after_job (w);
		return;
	}
	d.kicking = 1;
	mid = d.org;
	n = kick_side (d, guy.origin);
	along = (0 - n[1], n[0], 0); // to the right of a man who faces the door
	spot = floor_by (mid + (n[0] * 46, n[1] * 46, 20));
	team = guy.team;
	guy kick_go (spot, safe);
	// who has only just come and is not seen stands at the door already
	if (new && distance (guy.origin, spot) > 20 && !man_seen (guy.origin) && !man_seen (spot) && distance (level.player.origin, spot) > 60)
	{
		guy teleport (spot + (0, 0, 2), vectortoangles ((0 - n[0], 0 - n[1], 0)));
		wait (0.05);
	}
	men = [];
	if (cover != "")
	{
		list = self free_men (cover);
		while (men.size < cn)
		{
			next = undefined;
			far = 1000000;
			for (i = 0; i < list.size; i++)
			{
				if (isdefined (list[i].fe_busy) || distance (list[i].origin, mid) >= far)
					continue;
				far = distance (list[i].origin, mid);
				next = list[i];
			}
			if (!isdefined (next))
				break;
			next newtask();
			next.fe_busy = 1;
			men[men.size] = next;
		}
		right = room_beside (mid, n, along, 1);
		left = room_beside (mid, n, along, -1);
		if (side == "right")
			left = -1;
		else if (side == "left")
			right = -1;
		else if (side == "auto")
		{
			if (right >= left)
				left = -1;
			else
				right = -1;
		}
		r = 0;
		l = 0;
		for (i = 0; i < men.size; i++)
		{
			if (left < 0 || right >= 0 && r <= l)
			{
				s = 1;
				k = r;
				r++;
			}
			else
			{
				s = -1;
				k = l;
				l++;
			}
			out = s * (58 + k * 40);
			p = floor_by (mid + (n[0] * 26 + along[0] * out, n[1] * 26 + along[1] * out, 20));
			men[i] thread stack_up (p, mid);
		}
		for (t = 0; t < 300; t++)
		{
			busy = 0;
			for (i = 0; i < men.size; i++)
				if (isalive (men[i]) && !isdefined (men[i].fe_set))
					busy++;
			if (!busy)
				break;
			// whoever is late covers from where he is
			if (t > 45 && isalive (guy) && distance (guy.origin, spot) < 70)
				break;
			wait (0.1);
		}
	}
	while (1)
	{
		if (!isalive (guy))
		{
			// he fell: the nearest man of his side does it, also one of those who stand beside the door
			guy = kick_next (team, mid, men);
			if (!isdefined (guy))
			{
				println ("FE KICK lost");
				break;
			}
			println ("FE KICK takeover ", guy.fe, " ", guy.team);
			rest = [];
			for (i = 0; i < men.size; i++)
				if (isalive (men[i]) && men[i] != guy)
					rest[rest.size] = men[i];
			men = rest;
			guy notify ("fe_unstack");
			guy stopanimscripted();
			if (!men.size)
			{
				n = kick_side (d, guy.origin);
				spot = floor_by (mid + (n[0] * 46, n[1] * 46, 20));
			}
			guy kick_go (spot, safe);
		}
		guy.goalradius = 16;
		guy setgoalpos (spot);
		guy arrive (spot);
		if (!isalive (guy))
			continue;
		if (distance (guy.origin, spot) > 160)
		{
			// he cannot get there: he tries on, and as soon as nobody looks he stands before the door
			println ("FE KICK far ", guy.fe, " ", guy.origin, " to ", spot);
			moved = false;
			for (t = 0; t < 60 && isalive (guy) && !moved; t++)
			{
				if (t % 8 == 7)
					guy setgoalpos (spot);
				wait (0.25);
				if (distance (guy.origin, spot) < 40)
					moved = true;
				else if (!man_seen (guy.origin) && !man_seen (spot) && distance (level.player.origin, spot) > 60)
				{
					guy jump_to (spot + (0, 0, 2));
					println ("FE KICK put ", guy.fe, " ", spot);
					moved = true;
				}
			}
			if (moved || !isalive (guy))
				continue;
			// the player watches him all the time: the door gives way all the same, so the mission goes on
			println ("FE KICK stuck ", distance (guy.origin, spot));
			best thread door_kicked (d.org + (n[0] * 46, n[1] * 46, 0));
			break;
		}
		println ("FE KICK ", guy.fe, " cover ", men.size, " after ", gettime() - t0);
		ang = vectortoangles ((0 - n[0], 0 - n[1], 0));
		at = guy.origin;
		if (distance (at, spot) < 60)
			at = (spot[0], spot[1], at[2]);
		guy animscripted ("fe_kick", at, (0, ang[1], 0), level.fe_anim["chateau_kickdoor1"]);
		guy.allowdeath = 1;
		// the foot meets the door 0.43 seconds in
		wait (0.45);
		// shot in the middle of the kick: the door is still shut and somebody else has to do it
		if (!isalive (guy))
			continue;
		if (how == "smash")
			best thread door_smash (at);
		else
			best thread door_kicked (at);
		wait (0.8);
		// the engine moves a man who touches the leaf out of the way, now and then through the ceiling
		if (isalive (guy) && (guy.origin[2] - at[2] > 50 || guy.origin[2] - at[2] < -50))
		{
			println ("FE KICK back ", guy.fe, " from ", guy.origin, " to ", at);
			guy stopanimscripted();
			guy teleport (at + (0, 0, 2));
		}
		break;
	}
	d.kicking = undefined;
	if (isalive (guy))
	{
		guy kick_unguard();
		guy.fe_kicked = 1;
		men[men.size] = guy;
	}
	for (i = men.size - 1; i >= 0; i--)
	{
		if (!isalive (men[i]))
			continue;
		men[i] notify ("fe_unstack");
		men[i] stopanimscripted();
		// told something else while he was at the door: that order counts, not what he did before
		if (w == "" && isdefined (men[i].fe_did))
			println ("FE KICK keeps ", men[i].fe, " ", men[i].fe_did.kind);
		else
			men[i] after_job (w);
		wait (0.35);
	}
}

// the way out of a door on the side of a point
kick_side (d, org)
{
	// an outer door: whoever stands in the house kicks from inside, everybody else from outside
	if (isdefined (d.inn))
	{
		v = org - d.bc;
		if (positive (v[0] * d.bx[0] + v[1] * d.bx[1]) < d.bw && positive (v[1] * d.bx[0] - v[0] * d.bx[1]) < d.bl)
			return d.inn;
		return (0 - d.inn[0], 0 - d.inn[1], 0);
	}
	n = (cos (d.leaf + 90), sin (d.leaf + 90), 0);
	v = org - d.org;
	if (v[0] * n[0] + v[1] * n[1] < 0)
		n = (0 - n[0], 0 - n[1], 0);
	return n;
}

// a man gets the job at a door. When asked for he cannot die until it is open
kick_go (spot, safe)
{
	self newtask();
	self.fe_busy = 1;
	self.goalradius = 16;
	self setgoalpos (spot);
	// who cannot die anyway (a hero, "cannot die", a script of the game) stays as he is, also afterwards
	if (safe && !isdefined (self.magic_bullet_shield))
	{
		self.fe_lent = 1;
		self thread maps\_utility::magic_bullet_shield();
	}
	println ("FE KICK guard ", self.fe, " lent ", isdefined (self.fe_lent), " shield ", isdefined (self.magic_bullet_shield));
}

kick_unguard()
{
	if (isdefined (self.fe_lent))
	{
		self.fe_lent = undefined;
		self notify ("stop magic bullet shield");
		// the shield may end in the seconds in which nobody aims at him
		self.ignoreme = (self.fe_unit.calm || isdefined (self.fe_unit.unseen));
	}
	println ("FE KICK after ", self.fe, " shield ", isdefined (self.magic_bullet_shield));
}

// the nearest living man of a side who is free, or who only covers this door
kick_next (team, mid, men)
{
	list = getaiarray (team);
	guy = undefined;
	far = 1000000;
	for (i = 0; i < list.size; i++)
	{
		m = list[i];
		// never a prisoner: the order would free him before his time
		if (!isalive (m) || !isdefined (m.fe_unit) || isdefined (m.fe_captive) || (isdefined (m.fe_unit.crew) && !isdefined (m.fe_out)) || isdefined (m.fe_unit.sc))
			continue;
		if (isdefined (m.fe_busy))
		{
			ours = false;
			for (k = 0; k < men.size; k++)
				if (isalive (men[k]) && men[k] == m)
					ours = true;
			if (!ours)
				continue;
		}
		if (distance (m.origin, mid) < far)
		{
			far = distance (m.origin, mid);
			guy = m;
		}
	}
	return guy;
}

// the player has some part of a man who stands here in his view
man_seen (org)
{
	return player_sees (org + (0, 0, 12), 9000) || player_sees (org + (0, 0, 44), 9000) || player_sees (org + (0, 0, 66), 9000);
}

// how much free wall there is beside a door, up to 200
room_beside (mid, n, along, s)
{
	a = mid + (n[0] * 26, n[1] * 26, 40);
	b = a + (along[0] * 200 * s, along[1] * 200 * s, 0);
	t = bullettrace (a, b, false, undefined);
	return distance (a, t["position"]);
}

// until he is there, or as close as he gets
go_past (org)
{
	if (man_seen (self.origin))
		return false;
	all = all_nodes();
	best = undefined;
	far = 420;
	for (i = 0; i < all.size; i++)
	{
		o = all[i].origin;
		d = distance (o, org);
		if (d >= far || o[2] - org[2] > 60 || org[2] - o[2] > 60 || distance (o, self.origin) < 200 || !roomy (o) || man_seen (o))
			continue;
		far = d;
		best = o;
	}
	if (!isdefined (best))
		return false;
	println ("FE GO past ", self.fe, " ", self.origin, " -> ", best);
	self jump_to (best + (0, 0, 4));
	return true;
}

arrive (p)
{
	still = 0.0;
	for (t = 0; t < 600 && still < 5; t++)
	{
		was = self.origin;
		wait (0.1);
		if (!isalive (self))
			return;
		d = distance ((self.origin[0], self.origin[1], 0), (p[0], p[1], 0));
		up = self.origin[2] - p[2];
		if (up > 70 || up < -70)
			d = d + 200;
		if (d < 24)
			return;
		// close by he gives up soon, on the way only after five seconds without a step
		if (distance (was, self.origin) >= 1)
			still = 0.0;
		else if (d < 90)
			still = still + 1.0;
		else
			still = still + 0.1;
	}
}

stack_up (p, door)
{
	self endon ("death");
	self endon ("fe_unstack");
	self.fe_set = undefined;
	self.goalradius = 12;
	self setgoalpos (p);
	self arrive (p);
	self.fe_set = 1;
	a = vectortoangles (door - self.origin);
	while (1)
	{
		self animscripted ("fe_stack", self.origin, (0, a[1], 0), level.fe_anim["crouch_alert_a_idle"]);
		self.allowdeath = 1;
		self waittillmatch ("fe_stack", "end");
	}
}

// back to work: to a place, or to the task of the unit
// ---- prisoners: like Price in the castle and Ingram in the camp
captive (c, u)
{
	self endon ("death");
	self.fe_captive = 1;
	self.pacifist = true;
	self.ignoreme = true;
	self.dropweapon = 0;
	self.goalradius = 8;
	self setgoalpos (self.origin);
	own = self.weapon;
	self unarm();
	home = self.origin;
	if (isdefined (c.z))
		home = (home[0], home[1], c.z);
	self thread captive_wait (c, home);
	println ("FE CAPTIVE ", u.id, " ", c.by, " ", c.door, " ", home);
	hand = spawnstruct();
	hand.mode = "press";
	hand.hint = c.hint;
	while (!isdefined (self.fe_letgo))
	{
		wait (0.1);
		d = distance (level.player.origin, self.origin);
		if (c.by == "door" && c.door != "" && e_dooropen ("", c.door))
			break;
		if (c.by == "near" && d < 130)
			break;
		if (c.by != "use")
			continue;
		if (d < 90 && looks_at (self.origin + (0, 0, 40)) > 0.4)
		{
			use_say (hand, "press");
			hand thread hint_out();
			if (pressing())
				break;
		}
	}
	if (c.by == "use")
		use_hint (hand, 0);
	self.fe_wasfreed = 1;
	self.fe_letgo = undefined;
	println ("FE FREED ", u.id, " ", gettime());
	pulse ("freed" + u.id);
	wait (c.sec);
	if (c.pose == "sit" && isdefined (c.scene))
		self helped_up (c, sit_node (home, self.fe_yaw), (0, self.fe_yaw + 180, 0));
	else if (c.pose == "sit")
	{
		self notify ("fe_sitend");
		n = sit_node (home, self.fe_yaw);
		self animscripted ("fe_up", n, (0, self.fe_yaw + 180, 0), level.fe_anim["levelchateau_woundedpickup_wounded"]);
		self.allowdeath = 1;
		wait (0.05);
		self waittillmatch ("fe_up", "end");
	}
	else
	{
		self notify ("fe_sitend");
		self stopanimscripted();
	}
	pulse ("stood" + u.id);
	self unarm();
	self bare_moves (1);
	told = isdefined (self.fe_letgo);
	if (c.arm == "ground")
		self take_gun (c.gun, own);
	else if (c.arm == "own")
		self arm_with (own);
	self.fe_captive = undefined;
	self.fe_letgo = undefined;
	if (c.arm != "none")
	{
		self bare_moves (0);
		self.pacifist = false;
		self.ignoreme = false;
	}
	println ("FE ARMED ", u.id, " ", self.weapon, " ", gettime());
	pulse ("armed" + u.id);
	if (!told)
		self what_then (c.next, c.at);
}

// his name is red as that of a wounded man, and he shows his wounds: the game draws the name by the health that is left.
// He stands as much as before, only the full mark is set higher
red_health (how)
{
	self endon ("death");
	wait (0.1);
	self.fe_red = 1;
	self animscripts\shared::UpdateWounds();
	println ("FE RED ", self.fe, " ", self.health);
	while (how != "free" || !isdefined (self.fe_wasfreed) || isdefined (self.fe_captive))
	{
		if (self.maxhealth < self.health * 8)
			self.maxhealth = self.health * 16;
		wait (0.25);
	}
	self.fe_red = undefined;
	self.maxhealth = self.health;
	println ("FE GREEN ", self.fe, " ", self.health);
}

// Price in the castle: he looks up and speaks, a friend comes and helps him to his feet
helped_up (c, n, ang)
{
	self endon ("death");
	self notify ("fe_sitend");
	self animscripted ("fe_up", n, ang, level.fe_anim["levelchateau_price_008_wellgoodness"]);
	self.allowdeath = 1;
	if (isdefined (c.say1))
		self thread animscripts\face::SaySpecificDialogue (level.fe_anim["Chateau_facial_Price_008_well"], c.say1, 1.0);
	wait (0.05);
	self waittillmatch ("fe_up", "end");
	self thread looks_round (n, ang);
	man = self helper (c.help);
	there = 0;
	if (isdefined (man))
	{
		spot = getstartorigin (n, ang, level.fe_anim["levelchateau_woundedpickup_helper"]);
		man newtask();
		man.fe_busy = 1;
		man.goalradius = 12;
		man setgoalpos (spot);
		last = man.origin;
		still = 0;
		for (i = 0; i < 400 && still < 40 && isalive (man) && distance (man.origin, spot) > 28; i++)
		{
			wait (0.1);
			if (!isalive (man))
				break;
			still++;
			if (distance (man.origin, last) > 6)
			{
				last = man.origin;
				still = 0;
			}
		}
		there = isalive (man) && distance (man.origin, spot) < 60;
		println ("FE HELPER ", man.fe, " there ", there, " ", man.origin, " to ", spot, " after ", i);
	}
	self notify ("fe_sitend");
	if (there)
	{
		man animscripted ("fe_up", n, ang, level.fe_anim["levelchateau_woundedpickup_helper"]);
		man.allowdeath = 1;
	}
	self animscripted ("fe_up", n, ang, level.fe_anim["levelchateau_woundedpickup_wounded"]);
	self.allowdeath = 1;
	if (isdefined (c.say2))
		self thread animscripts\face::SaySpecificDialogue (level.fe_anim["Chateau_facial_Price_008_goodone"], c.say2, 1.0);
	wait (0.05);
	self waittillmatch ("fe_up", "end");
	if (isdefined (man) && isalive (man))
		man after_job ("");
}

// until somebody is with him he looks around
looks_round (n, ang)
{
	self endon ("death");
	self endon ("fe_sitend");
	while (1)
	{
		self animscripted ("fe_sit", n, ang, level.fe_anim["levelchateau_price_lookarond_idle"]);
		self.allowdeath = 1;
		wait (0.05);
		self waittillmatch ("fe_sit", "end");
	}
}

// the friend who helps him up: the one that was chosen, else the nearest who has his hands free
helper (id)
{
	best = undefined;
	far = 1500;
	if (id != "")
		far = 5000;
	list = getaiarray (self.team);
	for (i = 0; i < list.size; i++)
	{
		m = list[i];
		if (m == self || !isalive (m) || !isdefined (m.fe_unit) || isdefined (m.fe_captive) || isdefined (m.fe_seat) || isdefined (m.fe_dragging))
			continue;
		if (id != "" && m.fe != id || id == "" && isdefined (m.fe_busy))
			continue;
		d = distance (m.origin, self.origin);
		if (d < far)
		{
			far = d;
			best = m;
		}
	}
	return best;
}

// where the picture of the sitting man has its origin, so that he sits with his feet at this place
sit_node (org, yaw)
{
	f = anglestoforward ((0, yaw + 180, 0));
	return org - (f[0] * 30.2 - f[1] * 6.4, f[1] * 30.2 + f[0] * 6.4, 0);
}

captive_wait (c, home)
{
	self endon ("death");
	self endon ("fe_sitend");
	k = 0;
	while (1)
	{
		a = "unarmed_standidle_officer";
		n = home;
		yaw = self.fe_yaw;
		if (c.pose == "sit")
		{
			n = sit_node (home, yaw);
			yaw = yaw + 180;
			a = "levelchateau_sitidle_wounded";
			if (k % 3 == 2)
				a = "levelchateau_price_lookarond_idle";
		}
		self animscripted ("fe_sit", n, (0, yaw, 0), level.fe_anim[a]);
		self.allowdeath = 1;
		wait (0.05);
		self waittillmatch ("fe_sit", "end");
		k++;
	}
}

unarm()
{
	self.hasweapon = false;
	self.weapon = "none";
	self animscripts\shared::PutGunInHand ("none");
}

arm_with (w)
{
	if (w == "none")
	{
		self go_unarmed();
		return;
	}
	if (isdefined (self.fe_unarmed))
	{
		self.fe_unarmed = undefined;
		self notify ("fe_armed");
		self eyes_open();
		self.pacifist = isdefined (self.fe_unit) && self.fe_unit.calm;
	}
	self.weapon = w;
	self.primaryweapon = w;
	self.hasweapon = true;
	self.dropweapon = 1;
	self animscripts\shared::PutGunInHand ("right");
	self notify ("fe_armed");
}

// without a weapon he runs and stands like the unarmed men of the ship mission
bare_moves (on)
{
	if (!on)
	{
		self.anim_combatrunanim = self.fe_oldrun;
		self.run_noncombatanim = undefined;
		self.walk_noncombatanim = undefined;
		self.walk_noncombatanim2 = undefined;
		self.standanim = undefined;
		self free_stance ();
		return;
	}
	run = level.fe_anim["unarmed_run_officer"];
	self.fe_oldrun = self.anim_combatrunanim;
	self.anim_combatrunanim = run;
	self.run_noncombatanim = run;
	self.walk_noncombatanim = run;
	self.walk_noncombatanim2 = run;
	self.standanim = level.fe_anim["unarmed_standidle_officer"];
	self allowedstances ("stand");
}

// he runs to a weapon that lies on the map and takes it; when it is gone he gets the one he had
// a weapon that leans on a wall: he stands where he has room, else the game finds no way there
off_walls (p)
{
	for (n = 0; n < 2; n++)
		for (i = 0; i < 8; i++)
		{
			f = anglestoforward ((0, i * 45, 0));
			a = p + (0, 0, 24);
			t = bullettrace (a, a + (f[0] * 26, f[1] * 26, 0), false, undefined);
			if (t["fraction"] < 1)
			{
				k = 26 * (1 - t["fraction"]);
				p = p - (f[0] * k, f[1] * k, 0);
			}
		}
	return p;
}

take_gun (id, own)
{
	g = getent ("fe_" + id, "targetname");
	org = level.fe_org[id];
	if (isdefined (g))
		org = g.origin;
	if (!isdefined (org))
	{
		self arm_with (own);
		return;
	}
	spot = off_walls (floor_at (org + (0, 0, -130)));
	self.goalradius = 20;
	self.fe_busy = 1;
	self setgoalpos (spot);
	self arrive (spot);
	if (!isalive (self))
		return;
	println ("FE TAKE ", id, " ", distance (self.origin, spot), " there ", isdefined (g));
	wait (0.3);
	if (!isalive (self))
		return;
	self.fe_busy = undefined;
	if (isdefined (level.fe_gunname[id]) && (isdefined (g) || isdefined (level.fe_rack) && isdefined (level.fe_rack[id])))
		own = level.fe_gunname[id];
	self playsound ("weap_pickup");
	if (isdefined (g) && g.classname == "misc_mg42")
		g thread gun_away();
	else if (isdefined (g))
		g delete();
	self arm_with (own);
}

what_then (how, p)
{
	if (how == "")
		return;
	self newtask();
	if (how == "follow")
	{
		self did ("follow", "@player", "", 280);
		self thread follow_player (280);
	}
	else if (how == "attack")
	{
		self did ("attack", "@axis");
		t = "@axis";
		if (self.team == "axis")
			t = "@player";
		self thread hunt (t);
	}
	else if (how == "go" && p != "" && isdefined (level.fe_wp[p]))
		self thread walk (p, "", 0);
	else if (how != "stay" && p != "")
	{
		self did ("defend", p, 200);
		self.goalradius = 200;
		if (how == "go")
			self.goalradius = 48;
		self setgoalpos (level place (p));
	}
	else
	{
		self did ("at", self.origin, 48);
		self.goalradius = 48;
		self setgoalpos (self.origin);
	}
}

a_free (u)
{
	self till_born (u);
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
		if (isdefined (list[i].fe_captive))
			list[i].fe_letgo = 1;
}

a_takegun (u, o, how, p)
{
	self till_born (u);
	list = self free_men (u);
	if (!list.size || !isdefined (level.fe_org[o]))
	{
		println ("FE TAKE nobody");
		return;
	}
	guy = list[near_man (list, level.fe_org[o])];
	guy newtask();
	guy take_gun (o, guy.weapon);
	if (!isalive (guy))
		return;
	pulse ("armed" + guy.fe);
	guy what_then (how, p);
}

a_followtill (u, dist, end, z, sig, sec, how, p, cov)
{
	self a_follow (u, "@player", "", dist, cov);
	k = "sig" + sig;
	n = 0;
	if (isdefined (level.fe_pulse[k]))
		n = level.fe_pulse[k];
	last = gettime() + sec * 1000;
	while (1)
	{
		wait (0.1);
		if (end == "zone" && count_in ("@player", z) > 0)
			break;
		if (end == "signal" && isdefined (level.fe_pulse[k]) && level.fe_pulse[k] > n)
			break;
		if (end == "sec" && gettime() > last)
			break;
	}
	println ("FE FOLLOWTILL over ", u, " ", end, " ", how);
	list = self movers (u);
	for (i = 0; i < list.size; i++)
		if (isalive (list[i]) && isdefined (list[i].fe_did) && list[i].fe_did.kind == "follow")
			list[i] what_then (how, p);
}

after_job (w)
{
	self.fe_set = undefined;
	self newtask();
	self.goalradius = self.fe_unit.radius;
	if (w != "" && isdefined (level.fe_wp[w]))
		self thread walk (w, "", 0);
	else if (w != "")
		self setgoalpos (self place (w));
	else
		self thread task (self.fe_unit);
}

// ---- men who jump over a wall or a fence, one after the other
// more: other places; the men take them in turn. gap: from one jump to the next
a_hop (u, o, n, gap, then, w, call, more)
{
	at = [];
	if (isdefined (level.fe_climb[o]))
		at[0] = level.fe_climb[o];
	if (isdefined (more))
		for (i = 0; i < more.size; i++)
			if (isdefined (level.fe_climb[more[i]]))
				at[at.size] = level.fe_climb[more[i]];
	if (!at.size)
		return;
	q = spawnstruct();
	q.gap = gap * 1000;
	q.next = 0;
	new = 0;
	if (call)
		new = self bring_men (u);
	men = self free_men (u);
	if (n > 0 && men.size > n)
	{
		few = [];
		for (i = 0; i < n; i++)
			few[i] = men[i];
		men = few;
	}
	println ("FE HOP ", o, " ", men.size, " places ", at.size);
	level.fe_hopping = men.size;
	for (i = 0; i < men.size; i++)
	{
		if (!isalive (men[i]))
			continue;
		men[i] newtask();
		men[i].fe_busy = 1;
		c = at[i % at.size];
		men[i] thread hop_one (c, then, w, new, q, i >= at.size);
		if (i < men.size - 1)
			wait (0.2);
	}
	for (t = 0; t < 400; t++)
	{
		busy = 0;
		for (i = 0; i < men.size; i++)
			if (isalive (men[i]) && isdefined (men[i].fe_busy))
				busy++;
		if (!busy)
			return;
		wait (0.1);
	}
}

hop_one (c, then, w, new, q, late)
{
	self endon ("death");
	calm = self.pacifist;
	self.pacifist = true;
	self.goalradius = 16;
	f = anglestoforward ((0, c.yaw, 0));
	if (!new)
	{
		self setgoalpos (c.org);
		// those who are not the first at their place wait behind him
		near = 40;
		if (late)
			near = 110;
		was = self.origin;
		back = 0;
		for (t = 0; t < 150 && distance (self.origin, c.org) > near; t++)
		{
			wait (0.1);
			// right against a wall no way ends: he runs to a place one step before it
			if (t % 10 == 9)
			{
				if (distance (self.origin, was) < 8 && back < 96)
				{
					back = back + 24;
					near = near + 24;
					self setgoalpos (c.org - (f[0] * back, f[1] * back, 0));
					println ("FE HOP back ", self.fe, " ", back);
				}
				was = self.origin;
			}
		}
	}
	// everybody gets his moment when he is ready
	t = gettime();
	if (q.next > t)
		t = q.next;
	q.next = t + q.gap;
	while (gettime() < t)
		wait (0.05);
	// one man at a time on the same spot
	while (isdefined (c.busy))
		wait (0.05);
	println ("FE HOP jump ", self.fe, " ", gettime(), " at ", c.org);
	c.busy = 1;
	self thread hop_free (c);
	// the last steps on foot: nobody can be put there while the player looks
	if (distance (self.origin, c.org) > 14)
	{
		self setgoalpos (c.org);
		for (t = 0; t < 30 && distance (self.origin, c.org) > 14; t++)
			wait (0.05);
	}
	if (distance (self.origin, c.org) > 60)
	{
		self teleport (c.org, (0, c.yaw, 0));
		wait (0.05);
	}
	if (distance (self.origin, c.org) > 130)
	{
		// he found no way to the wall: better no jump than one in the open field
		println ("FE HOP lost ", self.fe, " ", distance (self.origin, c.org));
		self.fe_hoplost = 1;
		c.busy = undefined;
		self notify ("fe_hopfree");
		self.pacifist = calm;
		self after_job ("");
		return;
	}
	s = spawn ("script_origin", self.origin);
	self linkto (s);
	t = 0.05 + distance (self.origin, c.org) / 200;
	s moveto (c.org, t);
	wait (t + 0.05);
	self unlink();
	s delete();
	// peak: the lowest part of the body while it crosses the middle, measured in the game
	name = "fenceclimb";
	peak = 36;
	if (c.how == "jump_over_high_wall")
	{
		name = "jump_over_high_wall";
		peak = 86;
	}
	else if (c.how == "wall_dive")
	{
		name = "jump_over_low_wall";
		peak = 42;
	}
	else if (c.how == "window_climb")
		name = "windowclimb";
	else if (c.how == "jump_down_56" || c.how == "jump_down_96" || c.how == "jump_across_72")
		name = c.how;
	up = 0;
	if (c.how == "jump_over_high_wall" || c.how == "fence_climb" || c.how == "wall_dive")
	{
		m = c.org + (f[0] * c.fwd * 0.5, f[1] * c.fwd * 0.5, 0);
		// the editor knows the top of the wall. A building or a wreck is measured here
		h = c.top;
		if (h <= 0)
		{
			t = bullettrace (m + (0, 0, 320), m, false, undefined);
			h = t["position"][2] - c.org[2];
			if (h > 270)
				h = peak;
		}
		if (name != "jump_over_high_wall" && h > 66)
		{
			name = "jump_over_high_wall";
			peak = 86;
		}
		if (h > peak)
			up = h - peak;
	}
	over = c.how == "jump_over_high_wall" || c.how == "fence_climb" || c.how == "wall_dive";
	if (over)
	{
		// he hangs on a point that lifts him over the top and sets him down when his legs are past the wall
		s = spawn ("script_origin", c.org);
		self linkto (s);
		self thread hop_drop (s);
		back = 0;
		if (name == "jump_over_high_wall")
			back = -13;
		low = c.org + (f[0] * back, f[1] * back, 0);
		first = 0;
		if (up > 60)
		{
			// too high for one jump: he climbs the first part
			first = up - 45;
			self animscripted ("fe_climb", self.origin, (0, c.yaw, 0), level.fe_anim["ladder_climbup"]);
			s moveto (low + (0, 0, first), first / 110 + 0.1);
			wait (first / 110 + 0.1);
		}
		self animscripted ("fe_hop", self.origin, (0, c.yaw, 0), level.fe_anim[name]);
		self.allowdeath = 1;
		self thread hop_end();
		if (up > 0 || back)
			s moveto (low + (0, 0, up), 0.3);
		wait (0.45);
		if (back)
			s moveto (c.org + (0, 0, up), 0.35);
		for (t = 0; t < 40 && !isdefined (self.fe_hopend); t++)
		{
			v = self.origin - c.org;
			if (v[0] * f[0] + v[1] * f[1] > c.fwd * 0.5 + 34)
				break;
			wait (0.05);
		}
		// the ground behind the wall may be higher or lower
		p = c.org + (f[0] * (c.fwd + 26), f[1] * (c.fwd + 26), 0);
		t = bullettrace (p + (0, 0, up + 60), p - (0, 0, 600), false, self);
		z = t["position"][2] - c.org[2];
		if (t["fraction"] == 1)
			z = 0;
		h = up - z;
		if (h < 0)
			h = 0 - h;
		if (h > 1)
		{
			t = 0.1 + h / 260;
			s moveto (c.org + (0, 0, z + 0.5), t, t * 0.6, 0);
			wait (t + 0.1);
		}
		while (!isdefined (self.fe_hopend))
			wait (0.05);
		self.fe_hopend = undefined;
		self unlink();
		self notify ("fe_hopdown");
		s delete();
		self setgoalpos (floor_at (self.origin + (f[0] * 34, f[1] * 34, 40)));
	}
	else
	{
		// the jump of the game goes down a fixed way; the ledge is as high as it is. While he falls, the point he hangs on
		// brings him down, or up, by what is left: he comes down on the ground and does not stop in the air
		s = undefined;
		off = 0;
		if (c.dz < 0 && c.how != "ladder_down")
		{
			p = c.org + (f[0] * (c.fwd + 16), f[1] * (c.fwd + 16), 0);
			t = bullettrace (p + (0, 0, 30), p - (0, 0, 600), false, self);
			if (t["fraction"] < 1)
				off = t["position"][2] + 0.5 - (c.org[2] + c.dz);
			// a place that lies as high as he stands is no jump down
			if (off + c.dz > -8)
				off = 0;
			s = spawn ("script_origin", c.org);
			self linkto (s);
			self thread hop_drop (s);
			self thread hop_end();
		}
		self animscripted ("fe_hop", c.org, (0, c.yaw, 0), level.fe_anim[name]);
		self.allowdeath = 1;
		if (isdefined (s))
		{
			for (t = 0; t < 60 && !isdefined (self.fe_hopend) && self.origin[2] > c.org[2] - 6; t++)
				wait (0.05);
			if (off)
			{
				t = 0.15;
				if (off < 0)
					t = 0.25 - off / 500;
				s moveto (c.org + (0, 0, off), t, t * 0.5, 0);
				wait (t);
			}
			while (!isdefined (self.fe_hopend))
				wait (0.05);
			self.fe_hopend = undefined;
			self unlink();
			self notify ("fe_hopdown");
			s delete();
			self setgoalpos (floor_at (self.origin + (f[0] * 34, f[1] * 34, 40)));
		}
		else
		{
			self setgoalpos (floor_at (c.org + (f[0] * (c.fwd + 34), f[1] * (c.fwd + 34), 40)));
			self waittillmatch ("fe_hop", "end");
		}
	}
	v = self.origin - c.org;
	d = v[0] * f[0] + v[1] * f[1];
	println ("FE HOPPED ", self.fe, " ", name, " climb ", up, " past ", d, " z ", v[2]);
	if (d < c.fwd * 0.6)
		self teleport (floor_at (c.org + (f[0] * c.fwd, f[1] * c.fwd, 40 + c.dz)), (0, c.yaw, 0));
	c.busy = undefined;
	self notify ("fe_hopfree");
	wait (0.3);
	self.pacifist = calm;
	if (then == "attack")
	{
		self newtask();
		if (self.team_fe == "axis")
			self thread hunt ("@player");
		else
			self thread hunt ("@axis");
	}
	else if (then == "go" || then == "gone")
	{
		self after_job (w);
		if (then == "gone")
			self thread hop_gone (w);
	}
	else
		self after_job ("");
}

hop_end()
{
	self endon ("death");
	self waittillmatch ("fe_hop", "end");
	self.fe_hopend = 1;
}

// shot in the middle of the jump: he falls off
hop_drop (s)
{
	self endon ("fe_hopdown");
	self waittill ("death");
	if (isdefined (self))
		self unlink();
	s delete();
}

// a man who is shot on the wall must not block the others
hop_free (c)
{
	self endon ("fe_hopfree");
	self waittill ("death");
	c.busy = undefined;
}

hop_gone (w)
{
	self endon ("death");
	self.fe_unit.waves = 0;
	p = self place (w);
	if (isdefined (level.fe_wp[w]))
		p = level.fe_wp[w].org;
	for (t = 0; t < 900 && distance (self.origin, p) > 90; t++)
		wait (0.1);
	println ("FE GONE ", self.fe);
	self delete();
}

door_list (o)
{
	list = getentarray ("fe_door_" + o, "targetname");
	if (!list.size)
		list = getentarray ("fe_d_" + o, "target");
	// the door has got a second leaf since, or lost it
	if (!list.size && isdefined (level.fe_alias[o]))
		list = getentarray ("fe_d_" + level.fe_alias[o], "target");
	return list;
}

// the way through is free, but nobody may walk through the open leaf
leaf_open()
{
	self connectpaths();
	wait (0.05);
	if (!isdefined (self.fe_gone))
		self disconnectpaths();
}

// he opened it into the room and now stands pressed against it, because his way leads round behind it: it lets him through for a moment
leaf_press (way)
{
	old = self.fe_press0;
	self.fe_press0 = self.origin;
	if (!isdefined (old) || distance (old, self.origin) > 0.5)
	{
		self.fe_press = 0;
		return;
	}
	self.fe_press++;
	if (self.fe_press < 10)
		return;
	self.fe_press = 0;
	for (k = 0; k < way.size; k++)
	{
		e = way[k];
		if (!isdefined (e) || isdefined (e.fe_gone) || isdefined (e.fe_moving) || isdefined (e.fe_slip) || !(isdefined (e.fe_open) && e.fe_open) || distance (e.origin, self.origin) > 85)
			continue;
		println ("FE POST leaf lets through ", self.fe);
		e thread leaf_slip (self);
	}
}

leaf_slip (guy)
{
	self.fe_slip = 1;
	self connectpaths();
	self notsolid();
	for (i = 0; i < 30; i++)
	{
		wait (0.1);
		if (!isalive (guy) || distance (guy.origin, self.origin) > 90)
			break;
	}
	if (isdefined (self.fe_gone))
		return;
	self solid();
	self disconnectpaths();
	wait (1);
	self.fe_slip = undefined;
}

// the other leaf of a double door
door_mate()
{
	if (!isdefined (self.target) || !isdefined (level.fe_door[self.target]) || level.fe_door[self.target].mate == "")
		return undefined;
	list = getentarray (level.fe_door[self.target].mate, "target");
	for (i = 0; i < list.size; i++)
		if (list[i].classname == "script_brushmodel")
			return list[i];
	return undefined;
}

// a house nobody can walk into, because every door is locked: the door the men have to break, else undefined
shut_in (o, men)
{
	if (isdefined (level.fe_walk[o]))
		return undefined;
	list = door_list (o);
	best = undefined;
	far = 1000000;
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i].target) || !isdefined (level.fe_door[list[i].target]))
			continue;
		d = level.fe_door[list[i].target];
		if (!isdefined (d.inn))
			continue;
		if (isdefined (list[i].fe_gone) || isdefined (list[i].fe_open) && list[i].fe_open)
			return undefined;
		k = list[i] door_kind();
		if (k != "locked" && k != "bomb" && !isdefined (level.fe_kept[list[i].target]))
			return undefined;
		// one of them is in there already
		v = men[0].origin - d.bc;
		if (positive (v[0] * d.bx[0] + v[1] * d.bx[1]) < d.bw && positive (v[1] * d.bx[0] - v[0] * d.bx[1]) < d.bl)
			return undefined;
		if (k != "locked" || isdefined (d.keepshut) || isdefined (level.fe_kept[list[i].target]))
			continue;
		if (distance (d.org, men[0].origin) < far)
		{
			far = distance (d.org, men[0].origin);
			best = d.ref;
		}
	}
	return best;
}

// doors that break when they are shot or blown up
door_damage()
{
	trig = getentarray ("fe_doorhit", "targetname");
	for (i = 0; i < trig.size; i++)
		trig[i] thread door_hit();
}

door_hit()
{
	self endon ("fe_through");
	self enablegrenadetouchdamage();
	self thread door_through();
	n = 0;
	// "damage" comes for bullets and explosions alike. Three bullets, or one real blast
	while (n < 3)
	{
		self waittill ("damage", d, by);
		n++;
		if (d >= 150)
			break;
	}
	self notify ("fe_through");
}

door_through()
{
	self waittill ("fe_through");
	list = getentarray (self.target, "target");
	println ("FE DOOR broken ", self.target);
	for (i = 0; i < list.size; i++)
		if (list[i].classname == "script_brushmodel" && list[i] != self)
			list[i] thread door_smash (level.player.origin);
	wait (0.1);
	self delete();
}

// explosions made by the scenario do not reach the boxes by themselves
doors_boom (org, r, dmg)
{
	if (dmg < 60)
		return;
	trig = getentarray ("fe_doorhit", "targetname");
	for (i = 0; i < trig.size; i++)
		if (isdefined (level.fe_door[trig[i].target]) && distance (org, level.fe_door[trig[i].target].org) < r * 0.7 + 30)
			trig[i] notify ("fe_through");
}

a_drive (v, on)
{
	veh_ready (v);
	list = self ents (v);
	if (!list.size)
		return;
	e = list[0];
	if (on)
	{
		e makevehicleusable();
		e useby (level.player);
		pulse ("entered" + v);
	}
	else
	{
		pulse ("exited" + v);
		if (isdefined (e getvehicleowner()))
			e useby (level.player);
		e makevehicleunusable();
	}
}

a_limit (m)
{
	level.player allowstand (m == "all" || m == "noprone" || m == "stand");
	level.player allowcrouch (m == "all" || m == "noprone" || m == "crouch");
	level.player allowprone (m == "all" || m == "prone");
}

a_note (key) { iprintln (level.fe_full[key]); }

// a hint with the key the player has chosen himself for it
a_keyhint (what, key)
{
	b = undefined;
	names = maps\_fe::names (what);
	if (what == "prone")
		names = maps\_fe::names ("toggleprone", "goprone", "+prone", "lowerstance");
	else if (what == "crouch")
		names = maps\_fe::names ("togglecrouch", "gocrouch", "+movedown", "lowerstance");
	else if (what == "stand")
		names = maps\_fe::names ("+gostand", "raisestance", "+moveup");
	else if (what == "aim")
		names = maps\_fe::names ("toggle cl_run", "+speed", "toggleads", "+ads");
	for (i = 0; i < names.size && !isdefined (b); i++)
	{
		q = getkeybinding (names[i]);
		if (isdefined (q) && isdefined (q["count"]) && q["count"])
			b = q;
	}
	k = "?";
	if (isdefined (b))
		k = b["key1"];
	println ("FE KEYHINT ", what, " ", k);
	iprintlnbold (level.fe_full[key], k);
}

a_take (w)
{
	if (level.player hasweapon (w))
		level.player takeweapon (w);
}

a_objdel (n)
{
	level notify ("fe_obj" + n);
	objective_delete (n);
	level.fe_objis[n] = undefined;
}

a_lean (on)
{
	level.player allowleanleft (on);
	level.player allowleanright (on);
}

a_pickup (on) { level.player setautopickup (on); }

a_compass (on)
{
	level.fe_compoff = !on;
	// with a man who is shown on his own account the others are hidden one by one
	if (!isdefined (level.fe_compown))
		drawcompassfriendlies (on);
}

compass_men ()
{
	while (1)
	{
		off = isdefined (level.fe_compoff) && level.fe_compoff;
		l = getaiarray ("allies");
		for (i = 0; i < l.size; i++)
		{
			v = !off;
			if (isdefined (l[i].fe_fine) && isdefined (l[i].fe_fine["comp"]))
				v = l[i].fe_fine["comp"];
			else if (!off && !isdefined (l[i].fe_compset))
				continue;
			l[i].fe_compset = 1;
			l[i].drawoncompass = v;
		}
		wait (0.25);
	}
}

// the view is thrown about as by a hit, without harm
a_jolt (n, p)
{
	level.player viewkick (n, self place (p));
	earthquake (0.25 + n * 0.003, 0.6, level.player.origin, 300);
}

// a vehicle shakes on its springs
a_vjolt (v, n)
{
	list = self ents (v);
	for (i = 0; i < list.size; i++)
		if (isdefined (list[i].classname) && list[i].classname == "script_vehicle")
			list[i] joltbody (list[i].origin + (0, 0, 64), n * 0.01);
}

// the helmet flies off his head
a_helmet (u)
{
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
	{
		g = list[i];
		if (!issentient (g) || g == level.player || !isdefined (g.hatmodel))
			continue;
		part = getpartname (g.hatmodel, 0);
		m = spawn ("script_model", g gettagorigin (part));
		m.angles = g gettagangles (part);
		m setmodel (g.hatmodel);
		if (isdefined (g.helmetsidemodel))
		{
			g detach (g.helmetsidemodel, "TAG_HELMETSIDE");
			g.helmetsidemodel = undefined;
		}
		g detach (g.hatmodel, "");
		g.hatmodel = undefined;
		m playsound ("bullet_small_metal");
		m thread flung (m.origin + (randomfloat (120) - 60, randomfloat (120) - 60, 0), g.origin[2] + 3, 1, true);
		println ("FE HELMET ", g.fe);
	}
}

// thrown in a curve to a place
flung (to, z, t, gone)
{
	d = to - self.origin;
	self movegravity ((d[0] / t, d[1] / t, (z - self.origin[2]) / t + 400 * t), t);
	self rotatevelocity ((randomfloat (400) - 200, randomfloat (400) - 200, 0), t);
	wait (t);
	self.origin = (to[0], to[1], z);
	if (!gone)
		return;
	wait (20);
	self delete();
}

a_toss (o, p, sec)
{
	list = things_of (o);
	to = self place (p);
	level notify ("fe_keys" + o);
	for (i = 0; i < list.size; i++)
	{
		list[i] unlink();
		list[i] thread flung (to, to[2], sec, false);
	}
	wait (sec);
}

// a film of the game over the whole screen, usually the very last step
a_video (f) { cinematic (f); }

a_picture (img, sec)
{
	h = newhudelem();
	h.x = 0;
	h.y = 0;
	h.sort = 5;
	h setshader (img, 640, 480);
	h.alpha = 0;
	h fadeovertime (0.5);
	h.alpha = 1;
	wait (sec);
	h fadeovertime (0.5);
	h.alpha = 0;
	wait (0.5);
	h destroy();
}

// film shot: the view glides from one place to another while it looks at a third
a_cam (p, q, look, sec)
{
	from = self place (p);
	to = self place (q);
	if (!isdefined (level.fe_cam))
	{
		level.fe_camback = level.player.origin;
		level.fe_cam = spawn ("script_origin", from - (0, 0, 60));
		level.player freezecontrols (true);
		level.player.ignoreme = true;
		level.player setorigin (from - (0, 0, 60));
		level.player linkto (level.fe_cam);
	}
	cam = level.fe_cam;
	cam.origin = from - (0, 0, 60);
	wait (0.05);
	cam moveto (to - (0, 0, 60), sec, 0, 0);
	end = gettime() + sec * 1000;
	while (gettime() < end)
	{
		a = vectortoangles (self place (look) - (cam.origin + (0, 0, 60)));
		level.player setplayerangles (a);
		wait (0.05);
	}
}

a_camend()
{
	if (!isdefined (level.fe_cam))
		return;
	level.player unlink();
	level.fe_cam delete();
	level.fe_cam = undefined;
	level.player setorigin (level.fe_camback);
	level.player freezecontrols (false);
	level.player.ignoreme = false;
}

// bursts from a hidden gun
a_tracer (p, q, n, gap, real) { level thread tracers (self place (p), self place (q), n, gap, real); }

tracers (a, b, n, gap, real)
{
	o = spawn ("script_origin", a);
	for (i = 0; i < n; i++)
	{
		e = b + (randomint (120) - 60, randomint (120) - 60, randomint (90));
		if (real)
			magicbullet ("mp40", a, e);
		else
			bullettracer (a, e);
		o playsound ("fe_snd_shot");
		wait (gap);
	}
	wait (2);
	o delete();
}

a_avoid (p, r, on)
{
	if (on)
		badplace_cylinder ("fe_" + p, -1, self place (p), r, 300, "neutral");
	else
		badplace_delete ("fe_" + p);
}

// he threw it away: he does not fight until he has another one
no_gun()
{
	self notify ("fe_nogunwatch");
	self endon ("fe_nogunwatch");
	self endon ("death");
	eyes = self.maxsightdistsqrd;
	self thread no_gun_over (eyes);
	self endon ("fe_armed");
	while (1)
	{
		self.pacifist = true;
		self.maxsightdistsqrd = 1;
		wait (0.05);
	}
}

no_gun_over (eyes)
{
	self endon ("death");
	self waittill ("fe_armed");
	self.maxsightdistsqrd = eyes;
	self.pacifist = isdefined (self.fe_unit) && self.fe_unit.calm;
}

a_dropgun (u)
{
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
		if (issentient (list[i]) && list[i] != level.player)
		{
			list[i] animscripts\shared::putguninhand ("none");
			list[i].dropweapon = false;
			list[i] thread no_gun();
		}
}

a_carry (u, m)
{
	list = self men_of (u);
	for (i = 0; i < list.size; i++)
		if (issentient (list[i]) && list[i] != level.player)
			list[i] attach (m, "tag_weapon_left");
}

a_smoke (o, fx, sec) { level thread fx_follow (self ents (o), o, fx, sec); }

fx_follow (list, o, fx, sec)
{
	things = things_of (o);
	for (i = 0; i < things.size; i++)
		list[list.size] = things[i];
	end = gettime() + sec * 1000;
	while (gettime() < end)
	{
		for (i = 0; i < list.size; i++)
			if (isdefined (list[i]))
				playfx (level._effect[fx], list[i].origin + (0, 0, 40));
		wait (0.5);
	}
}

a_ring (n) { objective_ring (n); }

// ---- crowds: many cheap runners like on Red Square; they do not think and do not fight
#using_animtree ("stalingrad_drones");
a_crowd (p, q, ai, n, dead) { level thread runners (self place (p), self place (q), ai, n, dead); }

runners (a, b, ai, n, dead)
{
	v = vectornormalize (b - a);
	side = (0 - v[1], v[0], 0);
	for (i = 0; i < n; i++)
	{
		w = randomint (400) - 200;
		org = ground_at (a + (side[0] * w, side[1] * w, 0));
		level thread runner (org, b + (side[0] * w, side[1] * w, 0), ai, randomint (100) < dead);
		wait (0.15 + randomfloat (0.35));
	}
}

runner (org, to, ai, dies)
{
	d = spawn ("script_model", org);
	d [[level.fe_char[ai]]]();
	d useanimtree (#animtree);
	ang = vectortoangles ((to[0], to[1], 0) - (org[0], org[1], 0));
	d.angles = (0, ang[1], 0);
	r = randomint (3);
	if (r == 0)
		an = %pistol_crouchrun_loop_forward_1;
	else if (r == 1)
		an = %pistol_crouchrun_loop_forward_2;
	else
		an = %pistol_crouchrun_loop_forward_3;
	d setflaggedanimknobrestart ("run", an);
	len = distance ((org[0], org[1], 0), (to[0], to[1], 0));
	stop = len;
	if (dies)
		stop = len * (0.3 + randomfloat (0.6));
	v = vectornormalize ((to[0] - org[0], to[1] - org[1], 0));
	at = org;
	for (s = 0; s < stop; s = s + 70)
	{
		g = ground_at (at + (v[0] * 70, v[1] * 70, -230));
		if (g[2] - at[2] > 60 || at[2] - g[2] > 200)
			g = (g[0], g[1], at[2]);
		d moveto (g, 0.4, 0, 0);
		at = g;
		wait (0.4);
	}
	if (dies)
	{
		playfx (level._effect["fe_flesh"], d.origin + (0, 0, 44));
		r = randomint (3);
		if (r == 0)
			an = %death_run_forward_crumple;
		else if (r == 1)
			an = %death_run_onfront;
		else
			an = %death_run_onleft;
		d setflaggedanimknobrestart ("die", an);
		wait (12);
	}
	d delete();
}

#using_animtree ("generic_human");
// a sound of the surroundings that is heard now and then from its place
noise_random (id)
{
	n = level.fe_noise[id];
	n.ent = spawn ("script_origin", n.org);
	while (1)
	{
		wait (n.gap * (0.5 + randomfloat (1)));
		if (n.on)
			n.ent playsound (n.snd);
	}
}

// ---- allied reinforcements: counts every living ally, whoever he belongs to
relief (id)
{
	r = level.fe_relief[id];
	u = level.fe_u[id];
	u.came = 1;
	u.coming = 0;
	wait (3);
	while (r.left > 0)
	{
		wait (r.gap);
		if (!r.on || u.wavesoff)
			continue;
		men = getaiarray ("allies");
		n = 0;
		for (i = 0; i < men.size; i++)
			if (isalive (men[i]))
				n++;
		if (n >= r.min)
			continue;
		// one of the chosen types; one that stands in the list twice comes twice as often
		k = randomint (r.ais.size);
		sp = u near_hidden (r.ais[k], r.heroes[k], r.any);
		if (!isdefined (sp))
			continue;
		// the search and the birth each in a frame of their own: together they are long enough for the game to call it an endless loop
		wait (0.05);
		r.left--;
		u spawn_one (sp);
		wait (0.05);
		println ("FE RELIEF ", id, " ", r.ais[k], " alive ", n);
	}
}

// what a man of the reinforcements does: first his orders at the start, then the way, then what he does there
relief_man (r)
{
	if (!isdefined (self.fe_step))
	{
		self.fe_step = 0;
		if (isdefined (r.born))
		{
			self relief_acts (r.born);
			if (!isalive (self))
				return;
		}
		self.fe_step = 1;
		if (self relief_led())
			return;
	}
	if (self.fe_step == 0 || self.fe_step == 2)
		return;
	if (self.fe_step == 1)
		self relief_way (r);
	else
		self relief_there (r);
}

relief_acts (f)
{
	self endon ("death");
	println ("FE RELIEF acts ", self.fe, " ", self.fe_step);
	self [[f]]();
}

// has one of his own orders sent him somewhere for good?
relief_led()
{
	return isdefined (self.fe_did) || isdefined (self.fe_to) || isdefined (self.fe_busy);
}

relief_way (r)
{
	self endon ("death");
	self newtask();
	quiet = r.run != "fight";
	pace = "run";
	if (r.run == "walk")
		pace = "walk";
	// over the wall first, like the paratroopers in the hedgerow yards: his way goes on when he is down on the other side
	if (r.hops.size && !isdefined (self.fe_hoptried))
	{
		self.fe_hoptried = 1;
		q = spawnstruct();
		q.hops = r.hops;
		q.goal = "player";
		q.org = level.player.origin;
		if (r.to.size)
		{
			q.goal = "place";
			w = r.to[r.turn % r.to.size];
			if (isdefined (level.fe_wp[w]))
				q.org = level.fe_wp[w].org;
			else
				q.org = level place (w);
		}
		self siege_hop (q);
		if (isdefined (self.fe_hopped))
			return;
	}
	goal = "";
	if (r.to.size)
	{
		goal = r.to[r.turn % r.to.size];
		r.turn++;
	}
	println ("FE RELIEF way ", self.fe, " ", goal);
	if (goal != "" && isdefined (level.fe_wp[goal]))
	{
		self thread relief_orders();
		self walk (goal, pace, quiet);
		self notify ("fe_relway");
		self.fe_goal = self.origin;
	}
	else
	{
		self endon ("fe_newtask");
		self gait (pace);
		if (quiet)
			self.pacifist = true;
		if (goal != "")
		{
			org = level place (goal);
			// they do not all stand on one spot
			k = randomint (360);
			t = bullettrace (org + (0, 0, 30), org + (cos (k) * 90, sin (k) * 90, 30), false, undefined);
			if (t["fraction"] == 1)
				org = floor_at (t["position"]);
			self.goalradius = 64;
			self setgoalpos (org);
			self arrive (org);
			self.fe_goal = level place (goal);
		}
		else
		{
			self.goalradius = 180;
			r.turn++;
			for (t = 0; t < 180 && distance (self.origin, level.player.origin) > 380; t++)
			{
				if (t % 4 == 0)
					self setgoalpos (beside (level.player, 140 + (r.turn % 5) * 30, 200));
				wait (0.5);
			}
			self.fe_goal = self.origin;
		}
		if (quiet)
			self.pacifist = self.fe_unit.calm;
	}
	self.fe_step = 2;
	println ("FE RELIEF there ", self.fe, " ", distance (self.origin, self.fe_goal));
	self thread relief_come (r);
}

// an order at a point of his route ends the way: what the reinforcements do there no longer counts
// where a man of the relief is wanted right now; nothing when he is to stay where he is
relief_goal (r)
{
	d = self.fe_did;
	if (isdefined (d))
	{
		if (d.kind == "go")
		{
			w = d.a;
			if (isdefined (self.fe_to))
				w = self.fe_to;
			if (isdefined (level.fe_wp[w]))
				return level.fe_wp[w].org;
			return undefined;
		}
		if (d.kind == "follow" || d.kind == "attack")
			return level.player.origin;
		if (d.kind == "near" && isdefined (d.a) && isdefined (level.fe_org[d.a]))
			return level.fe_org[d.a];
		if (d.kind == "post" && isdefined (self.fe_post))
			return self.fe_post.org;
		return undefined;
	}
	if (isdefined (self.fe_to) && isdefined (level.fe_wp[self.fe_to]))
		return level.fe_wp[self.fe_to].org;
	if (self.fe_step < 3 && !r.to.size || self.fe_step == 3 && r.there == "follow")
		return level.player.origin;
	return self.fe_goal;
}

// He was born behind a wall or on high ground, and no path leads from there to where he is wanted. As soon as he stands about he goes
// to the place to jump, and on the other side he carries on with the order he had
relief_shut (r)
{
	self endon ("death");
	old = self.origin;
	still = 0;
	tries = 0;
	busy = 0;
	while (!isdefined (self.fe_hopped))
	{
		wait (1);
		if (isdefined (self.fe_siegehop))
		{
			busy++;
			if (busy > 45)
				self.fe_siegehop = undefined;
			continue;
		}
		busy = 0;
		if (!isdefined (self.fe_step))
			self.fe_step = 0;
		if (isdefined (self.fe_busy) || distance (self.origin, old) > 40 || isdefined (self.enemy) && isalive (self.enemy) && self cansee (self.enemy))
		{
			still = 0;
			old = self.origin;
			continue;
		}
		still++;
		if (still < 3)
			continue;
		goal = self relief_goal (r);
		if (!isdefined (goal) || distance (goal, self.origin) < 150)
			continue;
		best = undefined;
		far = 900;
		for (i = 0; i < r.hops.size; i++)
		{
			c = level.fe_climb[r.hops[i]];
			if (!isdefined (c))
				continue;
			f = anglestoforward ((0, c.yaw, 0));
			// down from high ground: it is enough that he is wanted further down
			if (!(c.dz < -20 && goal[2] < self.origin[2] + c.dz * 0.5 && (self.origin[0] - c.org[0]) * f[0] + (self.origin[1] - c.org[1]) * f[1] < c.fwd * 0.5))
				c = climb_side (c, self.origin, goal);
			if (!isdefined (c) || distance (self.origin, c.org) >= far)
				continue;
			k = self.origin[2] - c.org[2];
			t = bullettrace (self.origin + (0, 0, 40), c.org + (0, 0, 40), false, undefined);
			if (t["fraction"] < 0.97 && (still < 6 || k > 50 || k < -50))
				continue;
			far = distance (self.origin, c.org);
			best = c;
		}
		if (!isdefined (best))
			continue;
		still = 0;
		tries++;
		d = self.fe_did;
		if (isdefined (d) && d.kind == "go" && isdefined (self.fe_to))
			d.a = self.fe_to;
		println ("FE RELIEF shut in ", self.fe, " ", tries, " ", far);
		self newtask();
		if (tries > 1 && !isdefined (best.busy) && !man_seen (self.origin) && !man_seen (best.org) && roomy (best.org))
			self teleport (best.org + (0, 0, 2), (0, best.yaw, 0));
		if (!isdefined (best.fe_wait))
			best.fe_wait = 0;
		self siege_jump (best);
		if (isdefined (d))
			self thread take_over (d);
		else if (!isdefined (self.fe_unit.job) && self.fe_step >= 2 && isdefined (self.fe_goal))
			self relief_there (r);
		else if (!isdefined (self.fe_hopped))
			self thread task (self.fe_unit);
		old = self.origin;
	}
}

relief_orders()
{
	self endon ("death");
	self endon ("fe_relway");
	wait (0.1);
	self waittill ("fe_newtask");
	self.fe_step = 2;
}

relief_come (r)
{
	if (isdefined (self.fe_unit.job) || isdefined (self.fe_did))
		return;
	if (isdefined (r.acts))
	{
		self relief_acts (r.acts);
		if (!isalive (self) || self relief_led())
			return;
	}
	self.fe_step = 3;
	self relief_there (r);
}

relief_there (r)
{
	self newtask();
	if (r.there == "follow")
		self thread follow_player();
	else if (r.there == "attack")
	{
		self did ("attack", "@axis");
		self thread hunt ("@axis");
	}
	else
	{
		self.goalradius = r.rad;
		if (r.there == "stay")
			self.goalradius = 40;
		self setgoalpos (self.fe_goal);
	}
}

// the closest spawner out of the player's sight, or any of them
near_hidden (type, hero, any)
{
	best = undefined;
	bd = 1000000;
	n = 0;
	for (i = 0; i < self.sp.size; i++)
	{
		if (self.sp[i].classname != type)
			continue;
		if (hero != "" && (!isdefined (self.sp[i].script_noteworthy) || self.sp[i].script_noteworthy != hero))
			continue;
		if (hero == "" && isdefined (self.sp[i].script_noteworthy) && self.sp[i].script_noteworthy != "")
			continue;
		d = distance (self.sp[i].origin, level.player.origin);
		if (d < 350 || d > bd && !any)
			continue;
		if (player_sees (self.sp[i].origin + (0, 0, 50), 6000))
			continue;
		n++;
		if (any && randomint (n))
			continue;
		best = self.sp[i];
		bd = d;
	}
	return best;
}

// from now on they do something else: those who are alive, those who come later, or both.
// `now` is one order for all of them together, `each` is run by every man himself
a_newjob (o, now, each, who, min)
{
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		u = level.fe_u[level.fe_unitids[i]];
		if (u.id != o && !isdefined (u.tags[o]))
			continue;
		if (who != "now")
			u.job = each;
		if (min > 0 && isdefined (level.fe_relief[u.id]))
			level.fe_relief[u.id].min = min;
	}
	if (who == "new")
		return;
	men = level movers (o);
	println ("FE JOB ", o, " ", men.size);
	for (i = 0; i < men.size; i++)
	{
		men[i] newtask();
		if (isdefined (men[i].fe_step))
			men[i].fe_step = 2;
		if (!isdefined (now))
			men[i] thread [[each]]();
	}
	if (isdefined (now))
		level thread [[now]]();
}

a_relief (o, on)
{
	if (isdefined (level.fe_relief[o]))
		level.fe_relief[o].on = on;
}

// ---- cover points only one side may use: the other side sees a bad place there
cover_side (org, not, r)
{
	if (!isdefined (level.fe_covs))
	{
		level.fe_covs = [];
		level.fe_covhits = 0;
		level thread cover_watch();
	}
	c = spawnstruct();
	c.origin = org;
	c.not = not;
	c.r = r;
	level.fe_covs[level.fe_covs.size] = c;
}

// nodes have no side in this engine, so a bad place for one team lies on each cover of the other side.
// The engine holds 32 bad places at once; 20 are used here, on the covers that have a man of the wrong side nearest.
cover_watch()
{
	wait (0.1);
	c = level.fe_covs;
	if (c.size <= 20)
	{
		for (i = 0; i < c.size; i++)
			badplace_cylinder ("fe_cov" + i, -1, c[i].origin + (0, 0, -10), c[i].r, 90, c[i].not);
		return;
	}
	for (i = 0; i < c.size; i++)
		c[i].slot = -1;
	used = [];
	for (i = 0; i < 20; i++)
		used[i] = -1;
	while (1)
	{
		ai["axis"] = getaiarray ("axis");
		ai["allies"] = getaiarray ("allies");
		best = [];
		far = [];
		for (i = 0; i < c.size; i++)
		{
			if (i % 12 == 11)
				wait (0.05);
			near = 1200;
			men = ai[c[i].not];
			for (k = 0; k < men.size; k++)
			{
				if (!isdefined (men[k]) || !isalive (men[k]))
					continue;
				d = distance (men[k].origin, c[i].origin);
				if (isdefined (men[k].node) && distance (men[k].node.origin, c[i].origin) < c[i].r)
					d = 0;
				if (d < near)
					near = d;
			}
			if (near >= 1200)
				continue;
			// the twenty nearest stay in the list
			w = best.size;
			if (w == 20)
			{
				w = 0;
				for (k = 1; k < 20; k++)
					if (far[k] > far[w])
						w = k;
				if (far[w] <= near)
					continue;
			}
			best[w] = i;
			far[w] = near;
		}
		for (i = 0; i < c.size; i++)
			c[i].want = false;
		for (i = 0; i < best.size; i++)
			c[best[i]].want = true;
		for (i = 0; i < 20; i++)
		{
			if (used[i] < 0 || c[used[i]].want)
				continue;
			badplace_delete ("fe_cov" + i);
			c[used[i]].slot = -1;
			used[i] = -1;
		}
		for (i = 0; i < best.size; i++)
		{
			q = c[best[i]];
			if (q.slot >= 0)
				continue;
			for (k = 0; k < 20 && used[k] >= 0; k++)
				q.slot = -1;
			if (k == 20)
				break;
			used[k] = best[i];
			q.slot = k;
			badplace_cylinder ("fe_cov" + k, -1, q.origin + (0, 0, -10), q.r, 90, q.not);
		}
		wait (0.5);
	}
}

pressing() { return (level.player usebuttonpressed() || isdefined (level.fe_press)); }

// ---------------------------------------------------------------------------- flak guns
// panzer: flak tank, f88: 88 mm gun, vier: four-barrelled gun. The crew is an ordinary unit with the id of the gun.
gun (id)
{
	g = spawnstruct();
	g.id = id;
	g.lost = 0;
	g.num = 500 + level.fe_gunids.size;
	g.seat = [];
	g.spn = [];
	g.barrel = [];
	g.hitat = 0;
	g.hitn = 0;
	level.fe_gun[id] = g;
	level.fe_gunids[level.fe_gunids.size] = id;
	return g;
}

gun_run()
{
	g = self;
	level.flakactive[g.num] = false;
	level.flakanim[g.num] = 0;
	if (g.kind == "panzer")
	{
		e = spawn ("script_model", g.org);
		e.angles = (0, g.yaw, 0);
		e setmodel (g.model);
	}
	else
	{
		e = spawnvehicle (g.model, "fe_gun_" + g.id, g.type, g.org, (0, g.yaw, 0));
		e.health = 1000000;
		e thread gun_native (g);
		e thread gun_shoot (g);
		e thread gun_icon (g);
	}
	g.ent = e;
	e.fe_gunid = g.id;
	e [[g.tree]] (g);
	t = getent ("fe_gunhit_" + g.id, "targetname");
	if (isdefined (t))
		t thread gun_struck (g);
	if (isdefined (g.bombat))
		level thread gun_bomb (g);
	if (g.kind != "panzer")
		e makevehicleunusable();
	if (g.usable && !g.crew)
		g gun_free (1);
	if (!g.crew)
		return;
	u = level.fe_u[g.id];
	while (!isdefined (u.came) || u.coming > 0)
	{
		if (g.lost)
		{
			u.crew = undefined;
			return;
		}
		wait (0.1);
	}
	g gun_crew (u);
}

// the player may take the gun
gun_free (on)
{
	if (self.lost || self.kind == "panzer" || isdefined (self.armed))
		return;
	self.open = undefined;
	if (on)
	{
		self.open = 1;
		self.ent makevehicleusable();
	}
	else
	{
		if (isdefined (self.ent getvehicleowner()))
			self.ent useby (level.player);
		self.ent makevehicleunusable();
	}
	println ("FE GUN free ", self.id, " ", on);
}

gun_crew (u)
{
	n = self.num;
	e = self.ent;
	men = [];
	for (i = 0; i < u.guys.size; i++)
	{
		if (!isalive (u.guys[i]))
			continue;
		u.guys[i].fe_seat = self.seat[i];
		men[men.size] = u.guys[i];
	}
	if (!men.size || self.lost)
		return;
	level.flakactive[n] = true;
	if (self.kind == "panzer")
	{
		for (i = 1; i < 5; i++)
			e attach ("xmodel/panzerflak_ammo", "tag_clip_" + i);
		e.clip_1 = true;
		e.clip_2 = true;
		e.clip_3 = true;
		e.clip_4 = true;
		e.playingflaksound = false;
		e.stoploopsoundtimer = 0;
		e thread maps\_scripted_turrets::soundblender ("flakpanzer_loop", n);
		e thread maps\_scripted_turrets::soundblender ("flakpanzer_loop_fast", n);
		e thread maps\_scripted_turrets::stopflaksound (n);
	}
	for (i = 0; i < men.size; i++)
	{
		men[i].fe_busy = 1;
		men[i].pacifist = true;
		men[i] animscripts\shared::putguninhand ("none");
		men[i] [[self.seats]] (men[i].fe_seat, self.job);
		men[i].clip_on = false;
		men[i] thread gun_mandead (self, n);
	}
	println ("FE GUN crew ", self.id, " ", men.size);
	if (self.kind == "vier")
		level thread gun_quad (self, n, men[0]);
	else
		level thread gun_work (self, n, men);
	while (level.flakactive[n] && !self.lost)
		wait (0.05);
	level.flakactive[n] = false;
	level notify ("flak died with flaknum " + n);
	if (isdefined (e.currentanim) && !self.lost)
		e setanimknob (e.currentanim, 1, 0, 0);
	if (self.kind != "panzer" && !self.lost)
		e clearturrettarget();
	for (i = 0; i < men.size; i++)
	{
		if (!isalive (men[i]))
			continue;
		men[i] notify ("end_sequence");
		if (men[i].clip_on)
			men[i] detach ("xmodel/panzerflak_ammo", "tag_weapon_left");
		men[i].clip_on = false;
		men[i] stopanimscripted();
		men[i] gun_back();
		men[i].fe_busy = undefined;
		if (!u.calm)
			men[i].pacifist = false;
		men[i].goalradius = u.radius;
		men[i] thread task (u);
	}
	u.crew = undefined;
	println ("FE GUN left ", self.id);
	pulse ("gunleft" + self.id);
	if (self.usable && !self.lost)
		self gun_free (1);
}

gun_mandead (g, n)
{
	self waittill ("death");
	level.flakactive[n] = false;
}

// the men and the gun play the original animations together; an order from the scenario is read between two of them
gun_work (g, n, men)
{
	level endon ("flak died with flaknum " + n);
	e = g.ent;
	a = e [[g.moves]] (g.job);
	at = spawnstruct();
	at.origin = e.origin;
	at.angles = e.angles;
	turned = "";
	next = 0;
	held = false;
	while (1)
	{
		if (g.kind == "panzer")
		{
			if (g.job == "hold")
			{
				if (!held)
				{
					gun_play (g, n, men, at, a, "fireB", 0);
					wait (0.15);
					for (i = 0; i < men.size; i++)
						men[i] setanimknob (men[i].flakanim["fireB"], 1, 0, 0);
				}
				held = true;
				wait (0.2);
				continue;
			}
			if (held)
			{
				held = false;
				for (i = 0; i < men.size; i++)
					men[i] setanimknob (men[i].flakanim["fireB"], 1, 0, 1);
				level waittill ("flak_anim_done" + n);
			}
			name = "fireA";
			if (randomint (2))
				name = "fireB";
			gun_play (g, n, men, at, a, name, 1);
			// a burst is long: an order to stop is obeyed in the middle of it
			while (level.flakanim[n] > 0)
			{
				wait (0.05);
				if (g.job != "hold")
					continue;
				for (i = 0; i < men.size; i++)
					men[i] setanimknob (men[i].flakanim[name], 1, 0, 0);
				e setanimknob (a[name], 1, 0, 0);
				e notify ("flakpanzer_loopoff");
				e notify ("flakpanzer_loop_fastoff");
				while (g.job == "hold")
					wait (0.1);
				for (i = 0; i < men.size; i++)
					men[i] setanimknob (men[i].flakanim[name], 1, 0, 1);
				e setanimknob (a[name], 1, 0, 1);
			}
			continue;
		}
		if (turned != g.job)
		{
			turned = g.job;
			a = e [[g.moves]] (g.job);
			for (i = 0; i < men.size; i++)
				men[i] [[g.seats]] (men[i].fe_seat, g.job);
			at.angles = e.angles;
			if (g.job == "sky")
			{
				f = anglestoforward (e.angles);
				e setturrettargetvec (e.origin + (f[0] * 3000, f[1] * 3000, 3200));
			}
			else
				e clearturrettarget();
			if (isdefined (a["turn"]) && g.job != "hold")
			{
				gun_play (g, n, men, at, a, "turn", 1);
				level waittill ("flak_anim_done" + n);
			}
		}
		if (g.job == "target")
		{
			foe = level gun_foe (g);
			if (isdefined (foe) && gettime() >= next)
			{
				off = (randomfloat (g.miss * 2 + 1) - g.miss, randomfloat (g.miss * 2 + 1) - g.miss, 30);
				spot = foe + off;
				e setturrettargetvec (spot);
				e.fe_aimed = undefined;
				e thread aim_wait();
				for (i = 0; i < 80 && !isdefined (e.fe_aimed); i++)
					wait (0.1);
				e notify ("fe_aimstop");
				d = spot - e.origin;
				y = vectortoangles (d);
				at.angles = (0, y[1], 0);
				e notify ("turret_fire");
				pulse ("shot" + g.id);
				println ("FE GUN shot ", g.id);
				next = gettime() + g.rate * 1000;
				gun_play (g, n, men, at, a, "fire", 2);
				level waittill ("flak_anim_done" + n);
				continue;
			}
		}
		name = "idle";
		r = randomint (100);
		if (g.job == "sky" && r > 55)
			name = "fire";
		else if (r < 6 && isdefined (a["twitch"]))
			name = "twitch";
		gun_play (g, n, men, at, a, name, 1);
		if (name == "fire")
		{
			playfxontag (level._effect["fe_flakflash"], e, "tag_flash");
			e playsound ("flak88_fire");
			println ("FE GUN sky ", g.id);
		}
		level waittill ("flak_anim_done" + n);
	}
}

// the four-barrelled gun has no crew animation of its own: the gunner sits on its seat and turns with it
gun_quad (g, n, man)
{
	level endon ("flak died with flaknum " + n);
	e = g.ent;
	man thread quad_sit (g, n);
	while (1)
	{
		if (g.job == "sky")
		{
			y = g.yaw + randomfloat (70) - 35;
			f = anglestoforward ((0, y, 0));
			spot = e.origin + (f[0] * 3000, f[1] * 3000, 1200 + randomfloat (1500));
		}
		else
			spot = level gun_foe (g);
		if (g.job == "hold" || !isdefined (spot))
		{
			wait (0.3);
			continue;
		}
		if (g.job == "target")
			spot = spot + (randomfloat (g.miss * 2 + 1) - g.miss, randomfloat (g.miss * 2 + 1) - g.miss, 30);
		e setturrettargetvec (spot);
		e.fe_aimed = undefined;
		e thread aim_wait();
		for (i = 0; i < 60 && !isdefined (e.fe_aimed); i++)
			wait (0.1);
		e notify ("fe_aimstop");
		println ("FE GUN shot ", g.id);
		pulse ("shot" + g.id);
		k = 8 + randomint (10);
		for (i = 0; i < k; i++)
		{
			e notify ("turret_fire");
			wait (0.1);
		}
		if (g.job == "target")
			wait (g.rate);
		else
			wait (0.6 + randomfloat (1.2));
	}
}

quad_sit (g, n)
{
	self endon ("death");
	level endon ("flak died with flaknum " + n);
	self.allowdeath = 1;
	while (1)
	{
		a = g.ent gettagangles ("tag_barrel");
		o = g.ent gettagorigin ("tag_turret");
		f = anglestoforward ((0, a[1], 0));
		self teleport (o + (f[0] * -42, f[1] * -42, 4), (0, a[1], 0));
		self animscripted ("quaddone", o + (f[0] * -42, f[1] * -42, 4), (0, a[1], 0), level.fe_anim["bmw_driver_idle"]);
		self.allowdeath = 1;
		wait (0.1);
	}
}

// move: 0 the men only, 1 men and gun, 2 the gun is turned by the engine
gun_play (g, n, men, at, a, name, move)
{
	level.flakanim[n] = 0;
	for (i = 0; i < men.size; i++)
		men[i] thread maps\_scripted_turrets::flakers_anim (at, n, name);
	if (g.kind == "panzer" && move)
		g.ent thread maps\_scripted_turrets::flak_anim (a, name, n, "panzer");
	else if (g.kind == "f88" && move == 1)
	{
		g.ent.currentanim = a[name];
		g.ent setflaggedanimknobrestart ("animdone", a[name]);
	}
}

// the place the gun shoots at
gun_foe (g)
{
	if (isdefined (level.fe_gun[g.target]))
	{
		if (level.fe_gun[g.target].lost)
			return undefined;
		return level.fe_gun[g.target].org + (0, 0, 30);
	}
	list = level ents (g.target);
	best = undefined;
	far = 9000;
	for (i = 0; i < list.size; i++)
	{
		if (list[i] != level.player && isdefined (list[i].health) && list[i].health <= 0)
			continue;
		d = distance (list[i].origin, g.org);
		if (d < far && d > 250)
		{
			far = d;
			best = list[i].origin;
		}
	}
	if (!isdefined (best) && isdefined (level.fe_org[g.target]) && !isdefined (level.fe_u[g.target]) && !isdefined (level.fe_v[g.target]))
		best = level.fe_org[g.target];
	return best;
}

// every shot, by the crew or by the player
gun_shoot (g)
{
	k = 1;
	while (!g.lost)
	{
		self waittill ("turret_fire");
		if (g.lost)
			return;
		self fireturret();
		if (isdefined (self getvehicleowner()))
			g.fired = gettime();
		if (g.kind == "vier")
		{
			self setanimknobrestart (g.barrel[k]);
			k = 3 - k;
		}
	}
}

// the shell sign on the screen while the player is on the gun, as in the original mission
gun_icon (g)
{
	h = undefined;
	on = false;
	while (!g.lost)
	{
		o = self getvehicleowner();
		if (isdefined (o) && !on)
		{
			on = true;
			println ("FE GUN player ", g.id);
			pulse ("entered" + g.id);
			if (g.kind == "f88")
			{
				h = newhudelem();
				h.x = 590;
				h.y = 420;
				h.alignx = "center";
				h.aligny = "middle";
				h setshader ("gfx/hud/hud@fire_ready_shell.tga", 64, 64);
			}
		}
		if (!isdefined (o) && on)
		{
			on = false;
			pulse ("exited" + g.id);
			if (isdefined (h))
				h destroy();
		}
		if (isdefined (h))
			h.alpha = !(isdefined (g.fired) && gettime() < g.fired + 4000);
		wait (0.1);
	}
	if (isdefined (h))
		h destroy();
}

// the engine itself tells what hurts such a gun: shells do, bullets do not
gun_native (g)
{
	while (!g.lost)
	{
		self waittill ("damage", n, by);
		d = 1000000 - self.health;
		self.health = 1000000;
		if (d > 0 && !gun_own (g, by))
			level thread gun_hurt (g, d, gun_what (by, d));
	}
}

gun_own (g, by)
{
	if (!isdefined (by))
		return false;
	return (by == g.ent || by == level.player && g.kind != "panzer" && isdefined (g.ent getvehicleowner()));
}

// tank: the shell of a tank or another gun; rocket: a panzerfaust; blast: anything else that explodes
gun_what (by, n)
{
	if (isdefined (by) && isdefined (by.classname) && by.classname == "script_vehicle")
		return "tank";
	if (isdefined (by) && isdefined (by.fe_gunid))
		return "tank";
	if (n >= 350)
		return "rocket";
	return "blast";
}

// "damage" comes for everything, "trigger" only for the kinds the box listens to: no bullets
gun_struck (g)
{
	self enablegrenadetouchdamage();
	self thread gun_blast (g);
	while (!g.lost)
	{
		self waittill ("damage", n, by);
		if (gun_own (g, by))
			continue;
		wait (0.05);
		if (isdefined (self.fe_blast) && gettime() - self.fe_blast <= 120)
			level thread gun_hurt (g, n, gun_what (by, n));
	}
}

gun_blast (g)
{
	while (!g.lost)
	{
		self waittill ("trigger");
		self.fe_blast = gettime();
	}
}

// explosions made by the scenario
guns_boom (org, r, dmg, kind)
{
	brk_boom (org, r, dmg, kind);
	doors_boom (org, r, dmg);
	for (i = 0; i < level.fe_gunids.size; i++)
	{
		g = level.fe_gun[level.fe_gunids[i]];
		d = distance (org, g.org + (0, 0, 40)) - 60;
		if (d < 0)
			d = 0;
		if (!g.lost && d < r)
		{
			n = dmg * (1 - 0.9 * d / r);
			if (kind == "rocket")
				n = n * 8;
			level thread gun_hurt (g, n, kind);
		}
	}
}

// one explosion can be told twice, as a hit and as a blast
gun_hurt (g, n, kind)
{
	if (!isdefined (n) || g.lost)
		return;
	if (kind == "tank" && !g.htank || kind == "rocket" && !g.hrocket || kind == "blast" && !g.hblast)
	{
		println ("FE GUN safe ", g.id, " ", kind);
		return;
	}
	if (gettime() - g.hitat < 60)
	{
		if (n <= g.hitn)
			return;
		m = n - g.hitn;
	}
	else
		m = n;
	g.hitat = gettime();
	g.hitn = n;
	g.hp = g.hp - m;
	println ("FE GUN hurt ", g.id, " ", kind, " ", m, " left ", g.hp);
	pulse ("hurt" + g.id);
	if (g.hp <= 0)
		gun_blow (g);
}

gun_blow (g)
{
	if (g.lost)
		return;
	if (g.kind != "panzer" && isdefined (g.ent getvehicleowner()))
		g.ent useby (level.player);
	g.lost = 1;
	level.flakactive[g.num] = false;
	e = g.ent;
	if (g.kind != "panzer")
	{
		e makevehicleunusable();
		e clearturrettarget();
	}
	e notify ("turret_fire");
	playfx (level._effect["fe_flakblow"], e.origin);
	e playsound ("fe_snd_boom");
	earthquake (0.6, 2, e.origin, 1150);
	radiusdamage (e.origin + (0, 0, 40), 320, 600, 60);
	wait (0.2);
	e setmodel (g.dead);
	if (isdefined (g.pack))
		g.pack delete();
	println ("FE BLOWN ", g.id);
	pulse ("blown" + g.id);
}

// the pack hangs where the original missions have it; the prompt is the one of every other bomb place
gun_bomb (g)
{
	m = spawn ("script_model", g.bombat);
	m.angles = g.bombang;
	m setmodel (g.bombs);
	g.pack = m;
	u = spawnstruct();
	u.id = g.id + "_bomb";
	u.mode = "bomb";
	u.hint = "";
	u.at = g.bombat;
	u.reach = 120;
	side = vectornormalize ((g.bombat[0], g.bombat[1], 0) - (g.org[0], g.org[1], 0));
	while (!g.lost)
	{
		wait (0.05);
		p = level.player.origin;
		if (distance (p, g.bombat) > u.reach || !isalive (level.player))
			continue;
		flat = distance ((p[0], p[1], 0), (g.bombat[0], g.bombat[1], 0));
		if (looks_at (g.bombat) < 0.6 && flat > 40)
			continue;
		if (g.kind != "panzer")
		{
			if (isdefined (g.ent getvehicleowner()))
				continue;
			// a gun that is free to use: F beside the pack plants, F anywhere else takes the gun
			if (isdefined (g.open))
			{
				v = vectornormalize ((p[0], p[1], 0) - (g.org[0], g.org[1], 0));
				if (v[0] * side[0] + v[1] * side[1] < 0.5)
					continue;
				g thread gun_shut();
			}
		}
		use_say (u, "bomb");
		if (pressing())
		{
			use_hint (u, 0);
			level thread gun_fuse (g, m);
			return;
		}
		u thread hint_out();
	}
	use_hint (u, 0);
}

// nobody can take the gun while the player stands at the pack
gun_shut()
{
	self notify ("fe_shut");
	self endon ("fe_shut");
	self.ent makevehicleunusable();
	wait (0.3);
	if (!self.lost && isdefined (self.open))
		self.ent makevehicleusable();
}

gun_fuse (g, m)
{
	println ("FE GUN bomb ", g.id);
	g.armed = 1;
	g notify ("fe_shut");
	if (g.kind != "panzer")
		g.ent makevehicleunusable();
	m playsound ("fe_snd_plant");
	m setmodel (g.bombd);
	m playloopsound ("fe_snd_tick");
	badplace_cylinder ("fe_gun" + g.id, g.fuse + 1, g.org, 400, 400, "allies", "axis");
	w = stopwatch (g.fuse);
	wait (g.fuse);
	w destroy();
	m stoploopsound();
	gun_blow (g);
}

// orders of the scenario
a_gun (o, job, t)
{
	g = level.fe_gun[o];
	if (!isdefined (g) || g.lost)
		return;
	println ("FE GUN order ", o, " ", job);
	if (job == "blow")
		level thread gun_blow (g);
	else if (job == "leave")
		level.flakactive[g.num] = false;
	else if (job == "free")
	{
		g.usable = 1;
		if (!level.flakactive[g.num])
			g gun_free (1);
	}
	else if (job == "lock")
	{
		g.usable = 0;
		g gun_free (0);
	}
	else
	{
		if (t != "")
			g.target = t;
		g.job = job;
	}
}

a_gunhp (o, n)
{
	if (isdefined (level.fe_gun[o]))
		level.fe_gun[o].hp = n;
}

// ---------------------------------------------------------------- parachutes, the way pathfinder does it
// a C-47 flies over the landing place, the men leave it one after the other
#using_animtree ("animation_rig_parachute");
chute_model()
{
	p = spawn ("script_model", (0, 0, 0));
	p setmodel ("xmodel/parachute_animrig");
	p.jump = %parachute_jumpA;
	p.idle = %parachute_idleA;
	p.hit = %parachute_hitA;
	p useanimtree (#animtree);
	return p;
}

chute_away (p)
{
	wait (3);
	p moveto (p.origin + (0, 0, -500), 5, 3, 2);
	wait (5);
	p delete();
}

// self is the jump: its plane, unless it is already in the air
chute_plane()
{
	if (isdefined (self.plane))
		return;
	n = getvehiclenode (self.node, "targetname");
	t = spawnvehicle ("xmodel/c47", "fe_c47", "c47", n.origin, n.angles);
	t attachpath (n);
	t startpath();
	t playsound (self.fly);
	self.plane = t;
	self thread plane_gone (t);
	println ("FE PLANE ", n.origin);
}

plane_gone (t)
{
	t waittill ("reached_end_node");
	self.plane = undefined;
	t delete();
	println ("FE PLANE gone");
}

chute_along (org)
{
	return vectordot ((org[0], org[1], 0) - (self.mid[0], self.mid[1], 0), self.dir);
}

// self is the unit: its men jump in a row, the one who lands first goes first
chute_stick (list)
{
	c = level.fe_air[self.air];
	for (i = 0; i < list.size; i++)
		for (k = i + 1; k < list.size; k++)
			if (c chute_along (list[k].origin) < c chute_along (list[i].origin))
			{
				x = list[i];
				list[i] = list[k];
				list[k] = x;
			}
	first = 0 - c.drift - (list.size - 1) * 0.5 * c.gap;
	if (isdefined (level.fe_chute) || isdefined (c.led))
	{
		first = 0 - c.drift + c.gap;
		if (!isdefined (c.used))
			c.used = 0;
		first = first + c.used * c.gap;
		c.used = c.used + list.size;
		while (!isdefined (c.led))
			wait (0.05);
	}
	for (i = 0; i < list.size; i++)
	{
		s = first + i * c.gap;
		c chute_plane();
		while (isdefined (c.plane) && c chute_along (c.plane.origin) < s)
			wait (0.05);
		sp = list[i];
		home = sp.origin;
		sp.fe_land = chute_spot (home);
		sp.origin = c.mid + (c.dir[0] * (s - 110), c.dir[1] * (s - 110), -40);
		self spawn_one (sp);
		sp.origin = home;
		self.coming--;
	}
}

// not onto a roof: the nearest free place around it
chute_spot (org)
{
	for (r = 0; r < 700; r = r + 110)
	{
		for (a = 0; a < 360; a = a + 45)
		{
			q = org + (cos (a) * r, sin (a) * r, 0);
			t = bullettrace (q + (0, 0, 700), q - (0, 0, 300), false, undefined);
			d = t["position"][2] - org[2];
			if (d < 0)
				d = 0 - d;
			if (t["fraction"] < 1 && d < 50 + r * 0.35)
				return t["position"];
			if (!r)
				break;
		}
	}
	return org;
}

// self is the mover the canopy and the man hang on
chute_mover (land, fall)
{
	f = anglestoforward (self.angles);
	r = anglestoright (self.angles);
	to = land + (f[0] * 25 + r[0] * 15, f[1] * 25 + r[1] * 15, 0);
	// a building in the way: over it first, then straight down
	if (!chute_free (self.origin, to, r))
	{
		println ("FE CHUTE over");
		self moveto ((to[0], to[1], to[2] + (self.origin[2] - to[2]) * 0.5), fall * 0.5);
		self thread chute_fall (to, fall * 0.5);
		return;
	}
	self moveto (to, fall);
}

chute_free (from, to, r)
{
	for (i = -1; i < 2; i++)
	{
		s = (r[0] * 50 * i, r[1] * 50 * i, 40);
		t = bullettrace (from + s, to + s, false, undefined);
		if (t["fraction"] < 1)
			return false;
	}
	return true;
}

chute_fall (to, t)
{
	self endon ("death");
	wait (t);
	self moveto (to, t);
}

chute_player (id, land)
{
	while (!isdefined (level.player) || !isdefined (level.fe_air) || !isdefined (level.fe_air[id]))
		wait (0.05);
	c = level.fe_air[id];
	// a mission that begins with words on a black screen puts it up in this same moment
	if (!isdefined (level.fe_black))
		wait (0.05);
	own = !isdefined (level.fe_black) && !isdefined (level.fe_introing);
	if (own)
		thread a_black (1, 0);
	level.player allowprone (false);
	level.player allowcrouch (false);
	o = spawn ("script_origin", c.mid + (0 - c.dir[0] * (c.drift + 110), 0 - c.dir[1] * (c.drift + 110), -740));
	o.angles = (0, c.yaw - 90, 0);
	p = chute_model();
	p.origin = o.origin;
	p.angles = o.angles;
	level.player setorigin (o.origin + (0, 0, 700));
	level.player linkto (p, "TAG_player", (0, 0, 0), (0, 0, 0));
	level.player setplayerangles ((-12, c.yaw, 0));
	wait (0.1);
	// words on a black screen come first
	while (!own && isdefined (level.fe_black) && !isdefined (level.fe_clearing))
		wait (0.05);
	p linkto (o);
	c chute_plane();
	c.led = 1;
	o chute_mover (land, c.fall);
	p animscripted ("chutedone", o.origin, o.angles, p.jump);
	println ("FE CHUTE jump");
	thread chute_sound (c);
	wait (0.7);
	if (own)
		thread a_black (0, 0.5);
	wait (0.2);
	level.player setplayerangles ((-12, c.yaw, 0));
	p thread chute_idle (o, "chutedone");
	wait (c.fall - 0.9);
	o notify ("chute_ground");
	p animscripted ("chutedone", o.origin, o.angles, p.hit);
	earthquake (0.35, 0.6, level.player.origin, 300);
	wait (0.6);
	level.player unlink();
	level.player setorigin (land + (0, 0, 2));
	level.player allowprone (true);
	level.player allowcrouch (true);
	level.fe_chute = undefined;
	pulse ("landed@player");
	println ("FE CHUTE player ", level.player.origin);
	p unlink();
	o delete();
	chute_away (p);
}

// the sound has its landing 2.6 seconds in
chute_sound (c)
{
	wait (c.fall - 2.6);
	level.player playsound (c.snd);
}

chute_idle (o, msg)
{
	o endon ("chute_ground");
	self waittillmatch (msg, "end");
	while (1)
	{
		self animscripted (msg, o.origin, o.angles, self.idle);
		self waittillmatch (msg, "end");
	}
}

#using_animtree ("generic_human");
chute_down (u)
{
	self endon ("death");
	c = level.fe_air[u.air];
	land = self.fe_land;
	if (!isdefined (land))
		return;
	o = spawn ("script_origin", self.origin - (0, 0, 700));
	o.angles = (0, c.yaw - 90, 0);
	p = chute_model();
	p.origin = o.origin;
	p.angles = o.angles;
	p linkto (o);
	self.fe_busy = 1;
	self linkto (o);
	h = self.health;
	self.health = 500000;
	if (!isdefined (u.hanging))
		u.hanging = 0;
	u.hanging++;
	level thread chute_lost (self, p, o, u);
	fall = c.fall + randomfloat (1) - 0.5;
	o chute_mover (land, fall);
	p animscripted ("chutedone", o.origin, o.angles, p.jump);
	self animscripted ("landdone", o.origin, o.angles, %airborne_jumpA);
	self.idle = %airborne_idleA;
	p thread chute_idle (o, "chutedone");
	self thread chute_idle (o, "landdone");
	wait (fall - 2.6);
	self playsound (c.snd);
	wait (2.6);
	o notify ("chute_ground");
	p animscripted ("chutedone", o.origin, o.angles, p.hit);
	self animscripted ("landdone", o.origin, o.angles, %airborne_hitA);
	self waittillmatch ("landdone", "end");
	self notify ("chute_ok");
	u.hanging--;
	if (!isdefined (u.landed))
		u.landed = 0;
	u.landed++;
	pulse ("landed" + u.id);
	chute_done (u);
	self unlink();
	p unlink();
	o delete();
	self.health = h;
	self.maxhealth = h;
	self.fe_busy = undefined;
	println ("FE CHUTE ", u.id, " ", self.origin, " hedef ", land);
	level thread chute_away (p);
}

chute_lost (man, p, o, u)
{
	man endon ("chute_ok");
	man waittill ("death");
	u.hanging--;
	chute_done (u);
	wait (4);
	p delete();
	o delete();
}

// ---------------------------------------------------------------- scenes of the original missions
// a squad gathers round its leader (pegasusday, pavlov, redsquare)
a_circle (u, w, p, shape, r, pose, near, looks)
{
	org = ground_at (self place (p));
	lead = undefined;
	l = self men_of (w);
	if (w != "" && l.size)
		lead = l[0];
	all = self men_of (u);
	men = [];
	for (i = 0; i < all.size; i++)
		if (all[i] != level.player && (!isdefined (lead) || all[i] != lead))
			men[men.size] = all[i];
	v = vectortoangles ((level.player.origin[0], level.player.origin[1], 0) - (org[0], org[1], 0));
	yaw = v[1];
	n = men.size;
	level.fe_ring = 0;
	for (i = 0; i < n; i++)
	{
		a = yaw + 360 * (i + 1) / (n + 1);
		d = r;
		if (shape == "half")
			a = yaw - 90 + 180 * (i + 0.5) / n;
		spot = org + (cos (a) * d, sin (a) * d, 0);
		if (shape == "line" || shape == "rows")
		{
			per = n;
			row = 0;
			k = i;
			if (shape == "rows")
			{
				per = 0;
				while (per * 2 < n)
					per++;
				if (i >= per)
				{
					row = 1;
					k = i - per;
				}
			}
			side = (k - (per - 1) / 2) * 56;
			spot = org + (cos (yaw) * (r + row * 64) - sin (yaw) * side, sin (yaw) * (r + row * 64) + cos (yaw) * side, 0);
		}
		men[i] thread ring_man (spot, org, pose);
	}
	if (isdefined (lead))
	{
		n++;
		lead thread ring_man (org, org + (cos (yaw) * 100, sin (yaw) * 100, 0), "stand");
	}
	for (t = 0; t < 150 && level.fe_ring < n; t++)
		wait (0.1);
	while (near > 0 && distance (level.player.origin, org) > near)
		wait (0.1);
	if (isdefined (lead) && isalive (lead))
	{
		lead orientmode ("face direction", level.player.origin - lead.origin);
		if (looks)
			lead thread ring_looks (men);
		else
			lead gaze (level.player, 3);
	}
	println ("FE CIRCLE ", level.fe_ring, " of ", n);
}

ring_man (spot, org, pose)
{
	self endon ("death");
	self newtask();
	self.pacifist = true;
	self thread circle_hit();
	self endon ("fe_newtask");
	self thread animscripts\shared::setincombat (false);
	self.fe_ring = 1;
	self.dontavoidplayer = 1;
	self.goalradius = 16;
	self setgoalpos (ground_at (spot));
	self waittill ("goal");
	level.fe_ring++;
	if (pose == "crouch" || (pose == "mix" && randomint (3) > 1))
		self allowedstances ("crouch");
	else
		self allowedstances ("stand");
	self orientmode ("face direction", (org[0], org[1], 0) - (self.origin[0], self.origin[1], 0));
}

ring_looks (men)
{
	self endon ("death");
	self endon ("fe_newtask");
	self gaze (level.player, 1);
	wait (1);
	for (i = 0; i < men.size; i++)
	{
		if (!isdefined (men[i]) || !isalive (men[i]))
			continue;
		t = 0.6 + randomfloat (0.8);
		self gaze (men[i], t);
		wait (t);
	}
	self gaze (level.player, 2);
}

a_dismiss (u)
{
	list = self order_men (u);
	for (i = 0; i < list.size; i++)
	{
		if (!isdefined (list[i].fe_unit))
			continue;
		list[i] newtask();
		list[i].fe_ring = undefined;
		list[i].dontavoidplayer = 0;
		list[i] free_stance ();
		list[i] orientmode ("face default");
		list[i].goalradius = list[i].fe_unit.radius;
		list[i] thread task (list[i].fe_unit);
	}
}

// the men of this group are needed where they were put, whether the player looks there or not
must_come (ref)
{
	for (i = 0; i < level.fe_unitids.size; i++)
	{
		u = level.fe_u[level.fe_unitids[i]];
		if ((u.id == ref || isdefined (u.tags[ref])) && !isdefined (u.fe_must))
			u.fe_must = gettime();
	}
}

// a man drags a wounded friend to safety (burnville, stalingrad)
// pick: which man of a group; keep: he does not die and does not let go; safe: the wounded man does not die; after: what he does when the wounded man dies; aim: the enemy fires at him
a_drag (u, w, p, pick, keep, safe, after, aim)
{
	hurt = self drag_who (w);
	if (!isdefined (hurt))
		must_come (w);
	if (u != "@allies" && u != "@axis" && !(level count_alive (u)))
		must_come (u);
	// at the start of the mission the two may not stand on the map yet; and who only comes when nobody looks can take a while
	for (i = 0; i < 600 && !isdefined (hurt) && (i < 50 || to_come (w) > 0); i++)
	{
		wait (0.1);
		hurt = self drag_who (w);
	}
	if (!isdefined (hurt))
	{
		println ("FE DRAG nobody to carry ", w);
		return;
	}
	end = self place (p);
	// he lies there and waits; from now on no order gets him up
	hurt.fe_lame = 1;
	hurt notify ("fe_scenebreak");
	if (issentient (hurt))
	{
		hurt newtask();
		hurt.fe_busy = 1;
		hurt.ignoreme = true;
		hurt.pacifist = true;
	}
	if (safe)
		hurt thread drag_guard();
	way = drag_way (w + "|" + p, hurt, end);
	ang = drag_yaw (hurt.origin, way[0]);
	// he stays where he lies: the motion begins there
	org = hurt.origin - getstartorigin ((0, 0, 0), ang, %wounded_dragged_start);
	drag_cut (hurt);
	hurt thread drag_lie (org, ang);
	// falls the man who drags him, the next one of the group takes over
	done = 0;
	for (k = 0; k < 8 && !done && drag_alive (hurt); k++)
	{
		man = self drag_man (u, hurt, pick);
		for (i = 0; i < 300 && !isdefined (man) && drag_alive (hurt) && drag_hope (u, hurt); i++)
		{
			wait (0.1);
			man = self drag_man (u, hurt, pick);
		}
		if (!isdefined (man))
		{
			again = self men_of (u);
			for (i = 0; i < again.size; i++)
				again[i].fe_dragno = undefined;
			break;
		}
		done = drag_run (man, hurt, way, end, keep, safe, aim);
		// the wounded man died in his hands
		if (!done && !drag_alive (hurt) && isalive (man))
		{
			if (after == "die")
				man dodamage (man.health + 100, man.origin);
			else if (after == "stay")
			{
				man newtask();
				man.goalradius = 48;
				man setgoalpos (man.origin);
			}
		}
		if (!done && drag_alive (hurt))
		{
			way = drag_way (w + "|" + p, hurt, end);
			ang = drag_yaw (hurt.origin, way[0]);
			org = hurt.origin - getstartorigin ((0, 0, 0), ang, %wounded_dragged_start);
			drag_cut (hurt);
			hurt thread drag_lie (org, ang);
			wait (1);
		}
	}
	println ("FE DRAG over ", done, " alive ", drag_alive (hurt), " men ", k);
	if (!done && drag_alive (hurt) && issentient (hurt))
		println ("FE DRAG left lying ", w);
}

// the wounded man: a soldier or the figure of a living scene
drag_who (w)
{
	b = self men_of (w);
	if (b.size)
		return b[0];
	return undefined;
}

// the men of a unit who can take an order: not the one who carries a wounded man
order_men (u)
{
	a = self movers (u);
	l = [];
	for (i = 0; i < a.size; i++)
		if (!isdefined (a[i].fe_dragging) && !isdefined (a[i].fe_lame))
			l[l.size] = a[i];
	return l;
}

// one of the group who is on his feet and has nothing else to carry
drag_man (u, hurt, pick)
{
	a = self men_of (u);
	l = [];
	for (i = 0; i < a.size; i++)
		if (a[i] != hurt && !isdefined (a[i].fe_dragging) && !isdefined (a[i].fe_lame) && !isdefined (a[i].fe_dragno) && !isdefined (a[i].fe_captive) && !isdefined (a[i].fe_busy) && !isdefined (a[i].fe_place))
			l[l.size] = a[i];
	// everybody has something to do (a door, a gun): he waits for the first who is free
	if (!l.size)
		return undefined;
	// all friends: any one of them, but nobody from the other end of the map while others are nearer
	if (u == "@allies" || u == "@axis")
	{
		near = [];
		for (i = 0; i < l.size; i++)
			if (distance (l[i].origin, hurt.origin) < 1500)
				near[near.size] = l[i];
		if (near.size)
			l = near;
		else
			pick = "near";
		if (near.size)
			pick = "rand";
	}
	if (pick == "rand")
		return l[randomint (l.size)];
	best = l[0];
	for (i = 1; i < l.size; i++)
		if (distance (l[i].origin, hurt.origin) < distance (best.origin, hurt.origin))
			best = l[i];
	return best;
}

// somebody of the group is still there or on his way
drag_hope (u, hurt)
{
	if (to_come (u) > 0)
		return 1;
	a = self men_of (u);
	for (i = 0; i < a.size; i++)
		if (a[i] != hurt && !isdefined (a[i].fe_dragno) && !isdefined (a[i].fe_lame))
			return 1;
	return 0;
}

drag_alive (h)
{
	if (!isdefined (h))
		return 0;
	if (issentient (h))
		return isalive (h);
	return !isdefined (h.fe_dead);
}

// one man brings him as far as he can; 1: all the way
drag_run (man, hurt, way, end, keep, safe, aim)
{
	man newtask();
	man.fe_dragging = 1;
	man.fe_busy = 1;
	man.fe_ign = man.ignoreme;
	if (!aim)
		man.ignoreme = true;
	man.pacifist = true;
	man eyes_shut();
	if (keep)
		man thread drag_guard();
	at = 0;
	ang = drag_yaw (hurt.origin, way[0]);
	org = hurt.origin - getstartorigin ((0, 0, 0), ang, %wounded_dragged_start);
	there = man drag_reach (hurt, getstartorigin (org, ang, %wounded_dragger_start));
	if (!isalive (man) || !drag_alive (hurt) || !there || !isdefined (man.fe_dragging))
	{
		if (isalive (man) && !there)
			man.fe_dragno = 1;
		// called away by another order: that one stays as it is
		if (isalive (man) && isdefined (man.fe_dragging))
			drag_drop (man, hurt);
		else if (isalive (man))
			man notify ("fe_dragguard_off");
		return 0;
	}
	hurt notify ("fe_dragstep");
	man.deathanim = %wounded_dragger_death;
	if (issentient (hurt))
		hurt.deathanim = %wounded_dragged_death;
	man.fe_mortal = !keep;
	hurt.fe_mortal = !safe;
	// the middle of the two, seen from the point the motion hangs on
	m0 = maps\_utility::vectorscale (getstartorigin ((0, 0, 0), (0, 0, 0), %wounded_dragger_cycle) + getstartorigin ((0, 0, 0), (0, 0, 0), %wounded_dragged_cycle), 0.5);
	mid = org + drag_turn (m0, ang[1]);
	// the motion itself pulls, slips back and stands still. So each of the two hangs on a point of his own that takes this back,
	// and they go on evenly while only the steps are played
	c = spawn ("script_origin", mid);
	c.fe_mid = mid;
	c.fe_yaw = ang[1];
	c.fe_at = 0;
	c.fe_there = undefined;
	c.fe_m0 = m0;
	a = [];
	a[0] = man;
	a[1] = hurt;
	h = [];
	e = [];
	e[0] = getstartorigin ((0, 0, 0), (0, 0, 0), %wounded_dragger_cycle) - m0;
	e[1] = getstartorigin ((0, 0, 0), (0, 0, 0), %wounded_dragged_cycle) - m0;
	for (i = 0; i < 2; i++)
	{
		h[i] = spawn ("script_origin", mid + drag_turn (e[i], ang[1]));
		h[i].angles = ang;
		h[i].fe_e = e[i];
		a[i].fe_k = undefined;
		a[i].fe_dragend = undefined;
	}
	drag_cut (hurt);
	man thread drag_steps (h[0], c, org, ang, %wounded_dragger_start, %wounded_dragger_cycle, %wounded_dragger_end, 1);
	hurt thread drag_steps (h[1], c, org, ang, %wounded_dragged_start, %wounded_dragged_cycle, %wounded_dragged_end, 0);
	n = level.fe_dragx[0].size;
	late = 0;
	while (isalive (man) && isdefined (man.fe_dragging) && drag_alive (hurt) && !(isdefined (man.fe_dragend) && isdefined (hurt.fe_dragend)) && late < 160)
	{
		wait (0.05);
		if (!isalive (man) || !drag_alive (hurt))
			break;
		// taking hold of him and laying him down stand still
		if (!isdefined (man.fe_k) || !isdefined (hurt.fe_k) || isdefined (c.fe_there))
			late++;
		else
		{
			late = 0;
			c drag_pull (way, n, man.fe_k);
		}
		for (i = 0; i < 2; i++)
			if (isdefined (a[i].fe_k))
			{
				if (a[i].fe_k < n - 1)
					a[i].fe_k++;
				k = a[i].fe_k;
				h[i].origin = c.fe_mid + drag_turn (e[i] - (level.fe_dragx[i][k], level.fe_dragy[i][k], 0), c.fe_yaw);
				h[i].angles = (0, c.fe_yaw, 0);
			}
	}
	ok = isdefined (c.fe_there) && isalive (man) && drag_alive (hurt);
	mid = c.fe_mid;
	ang = (0, c.fe_yaw, 0);
	org = mid - drag_turn (m0, ang[1]);
	for (i = 0; i < 2; i++)
	{
		if (isdefined (a[i]) && !isdefined (a[i].fe_dragend))
		{
			a[i] notify ("fe_dragstep");
			if (isalive (a[i]))
				a[i] unlink();
		}
		h[i] delete();
	}
	c delete();
	if (!ok)
	{
		if (isalive (man) && !isdefined (man.fe_dragging))
		{
			// another order took him away: he goes on with that one
			println ("FE DRAG called away ", man.fe);
			man notify ("fe_dragguard_off");
			man.deathanim = undefined;
			man.allowdeath = 1;
		}
		else
			drag_drop (man, hurt);
		return 0;
	}
	println ("FE DRAGGED at ", mid, " way ", way.size);
	if (!isdefined (man.fe_dragend))
		drag_drop (man, undefined);
	if (!isdefined (hurt.fe_dragend))
	{
		drag_cut (hurt);
		hurt thread drag_rest (org, ang);
	}
	return 1;
}

// all he does from taking hold to laying down. The next motion begins in the moment the last one ends: one that begins
// earlier is dropped by the game, and after it he would stand up
drag_steps (h, c, org, ang, x, y, z, carrier)
{
	self endon ("death");
	self endon ("fe_dragstep");
	if (carrier)
		self endon ("fe_newtask");
	self drag_step (org, ang, x);
	self linkto (h);
	while (!isdefined (c.fe_there))
	{
		self.fe_k = 0;
		h.origin = c.fe_mid + drag_turn (h.fe_e, c.fe_yaw);
		h.angles = (0, c.fe_yaw, 0);
		self drag_step (c.fe_mid - drag_turn (c.fe_m0, c.fe_yaw), h.angles, y);
	}
	self.fe_k = undefined;
	self unlink();
	ang = (0, c.fe_yaw, 0);
	org = c.fe_mid - drag_turn (c.fe_m0, c.fe_yaw);
	self drag_step (org, ang, z);
	self.fe_dragend = 1;
	if (carrier)
		level thread drag_drop (self, undefined);
	else
		self thread drag_rest (org, ang);
}

// one motion to its end
drag_step (org, ang, x)
{
	self drag_begin (org, ang, x);
	self thread drag_watch (org, ang, x);
	self waittillmatch ("dragdone", "end");
	self notify ("fe_dragok");
}

drag_begin (org, ang, x)
{
	self animscripted ("dragdone", org, ang, x);
	self.allowdeath = self.fe_mortal;
	// only now, when he is not about to fire
	if (issentient (self))
	{
		self.pacifist = true;
		self bare();
	}
}

// if the game drops the motion all the same, it begins again
drag_watch (org, ang, x)
{
	self endon ("death");
	self endon ("fe_dragok");
	self endon ("fe_dragstep");
	self endon ("fe_newtask");
	if (!issentient (self))
		return;
	wait (0.15);
	while (1)
	{
		if (self getanimtime (x) == 0)
		{
			println ("FE DRAG again");
			self drag_begin (org, ang, x);
			if (isdefined (self.fe_k))
				self.fe_k = 0;
			wait (0.1);
		}
		wait (0.05);
	}
}

// what he does now is broken off
drag_cut (guy)
{
	if (issentient (guy) && isalive (guy))
		guy stopanimscripted();
}

// the man fights again; what was changed for the scene goes back
drag_drop (man, hurt)
{
	if (!isdefined (man) || !isalive (man))
		return;
	man.fe_dragging = undefined;
	man notify ("fe_dragguard_off");
	man rearm();
	man stopanimscripted();
	man.deathanim = undefined;
	man.allowdeath = 1;
	man.pacifist = false;
	man.ignoreme = man.fe_ign;
	man newtask();
	man thread task (man.fe_unit);
}

// nothing kills him as long as he is needed; then he has the health he had
drag_guard ()
{
	self endon ("death");
	self notify ("fe_dragguard_off");
	if (!issentient (self))
		return;
	h = self.health;
	self thread drag_guard_off (h);
	self endon ("fe_dragguard_off");
	while (1)
	{
		self.health = 100000;
		wait (0.05);
	}
}

drag_guard_off (h)
{
	self endon ("death");
	self waittill ("fe_dragguard_off");
	self.health = h;
}

// the corners of the way; those he can already see past are left out
drag_way (key, hurt, end)
{
	out = [];
	if (isdefined (level.fe_dragway) && isdefined (level.fe_dragway[key]))
	{
		l = level.fe_dragway[key];
		from = 0;
		for (i = 1; i < l.size && i < 4; i++)
			if (distance (hurt.origin, l[0]) > 60 && drag_sees (hurt.origin, l[i]) && distance (hurt.origin, l[i]) < distance (l[0], l[i]))
				from = i;
		for (i = from; i < l.size; i++)
			out[out.size] = l[i];
	}
	out[out.size] = end;
	return out;
}

drag_yaw (a, b)
{
	v = vectortoangles ((b[0] - a[0], b[1] - a[1], 0));
	return (0, v[1], 0);
}

drag_sees (a, b)
{
	t = bullettrace (a + (0, 0, 24), b + (0, 0, 24), false, undefined);
	return t["fraction"] > 0.99;
}

drag_flat (a, b) { return distance ((a[0], a[1], 0), (b[0], b[1], 0)); }

drag_turn (v, yaw)
{
	f = anglestoforward ((0, yaw, 0));
	return (v[0] * f[0] - v[1] * f[1], v[0] * f[1] + v[1] * f[0], v[2]);
}

// places beside the wounded man where one can stand: first on the side the man comes from, then the path points around
drag_sides (man, hurt, spot)
{
	list = [];
	a = vectortoangles (man.origin - hurt.origin);
	for (i = 0; i < 6; i++)
	{
		y = a[1] + 60 * i;
		if (i == 1)
			y = a[1] - 60;
		f = anglestoforward ((0, y, 0));
		p = floor_at (hurt.origin + (f[0] * 58, f[1] * 58, 30));
		up = p[2] - hurt.origin[2];
		c = bullettrace (hurt.origin + (0, 0, 30), p + (0, 0, 30), false, hurt);
		if (up < 24 && up > -24 && c["fraction"] == 1 && list.size < 3)
			list[list.size] = p;
	}
	all = all_nodes();
	n = undefined;
	for (i = 0; i < all.size; i++)
		if (distance (all[i].origin, hurt.origin) > 44 && distance (all[i].origin, hurt.origin) < 260 && (!isdefined (n) || distance (all[i].origin, spot) < distance (n.origin, spot)))
			n = all[i];
	if (isdefined (n))
		list[list.size] = n.origin;
	if (!list.size)
		list[0] = spot;
	return list;
}

// he runs to the wounded man and is not held up by a fight on the way
drag_reach (hurt, spot)
{
	// as long as he gets nearer he may take his time; somebody who has to come across the map is no reason to begin without him
	// the place where the motion begins lies within the body of the wounded man: the game finds no way to it and the man would
	// not move at all. He runs to a place beside him and takes the last steps from there
	best = 999999;
	still = 0;
	k = 0;
	ok = 0;
	g = 0;
	goals = drag_sides (self, hurt, spot);
	for (t = 0; t < 60 && isalive (self) && drag_alive (hurt) && isdefined (self.fe_dragging); t = t + 0.25)
	{
		d = drag_flat (self.origin, spot);
		if (d < 26 || d < 80 && still > 0.4 || d < 150 && still > 2)
		{
			ok = 1;
			break;
		}
		if (d < best - 12)
		{
			best = d;
			still = 0;
		}
		else
			still = still + 0.25;
		if (still > 8)
		{
			// he cannot get there: out of sight he is simply there, otherwise somebody else has to do it
			if (!man_seen (self.origin) && !man_seen (spot) && distance (level.player.origin, spot) > 60)
			{
				// the game refuses a teleport now and then without a word: carrying him always works
				self jump_to (floor_at (spot + (0, 0, 20)) + (0, 0, 2));
				if (drag_flat (self.origin, spot) < 70)
					ok = 1;
			}
			break;
		}
		// not a step in this time: another side
		if (still > 1.5 * (g + 1) && g < goals.size - 1)
		{
			g++;
			k = 0;
		}
		self.goalradius = 24;
		if (k == 0)
			self setgoalpos (goals[g]);
		k++;
		if (k == 4)
			k = 0;
		wait (0.25);
	}
	if (!isalive (self))
		return 0;
	println ("FE DRAG reach ", t, " far ", drag_flat (self.origin, spot), " ", self.fe, " ok ", ok, " side ", g);
	if (ok && isdefined (self.fe_dragging) && drag_flat (self.origin, spot) > 8)
		self last_steps (spot, drag_flat (self.origin, spot));
	if (!isalive (self))
		return 0;
	return ok;
}

// a twentieth of a second further along the way: evenly, round the corners in a bend
drag_pull (way, n, k)
{
	o = self.fe_mid;
	while (self.fe_at < way.size - 1 && drag_flat (o, way[self.fe_at]) < 34)
		self.fe_at++;
	g = way[self.fe_at];
	far = drag_flat (o, g);
	if (far < 4)
	{
		self.fe_there = 1;
		return;
	}
	to = drag_yaw (o, g);
	d = to[1] - self.fe_yaw;
	while (d > 180)
		d = d - 360;
	while (d < -180)
		d = d + 360;
	// at most 40 degrees in a second; a sharp corner is taken slower
	step = 0.8;
	if (d > 40 || d < -40)
		step = 0.25;
	if (d > 2)
		d = 2;
	if (d < -2)
		d = -2;
	if (far > 12)
		self.fe_yaw = self.fe_yaw + d;
	// he arrives with a whole step
	if (self.fe_at == way.size - 1 && step == 0.8)
	{
		left = n - k;
		while (left < 1 || left * 0.8 < far)
			left = left + n;
		step = far / left;
		if (step < 0.3)
			step = 0.3;
	}
	if (step > far)
		step = far;
	f = anglestoforward ((0, self.fe_yaw, 0));
	if (far < 40)
		f = vectornormalize ((g[0] - o[0], g[1] - o[1], 0));
	o = o + (f[0] * step, f[1] * step, 0);
	t = bullettrace (o + (0, 0, 44), o - (0, 0, 120), false, undefined);
	if (t["fraction"] < 1 && t["fraction"] > 0)
	{
		z = t["position"][2] - o[2];
		if (z > 1.5)
			z = 1.5;
		if (z < -1.5)
			z = -1.5;
		o = o + (0, 0, z);
	}
	self.fe_mid = o;
}

waittill_any_sec (sec)
{
	// an endon in here would end the caller as well, so a second thread listens for the goal
	self.fe_there = undefined;
	self thread there_flag();
	for (t = 0; t < sec && isalive (self) && !isdefined (self.fe_there); t = t + 0.1)
		wait (0.1);
}

there_flag()
{
	self endon ("death");
	self notify ("fe_there");
	self endon ("fe_there");
	self waittill ("goal");
	self.fe_there = 1;
}

drag_lie (org, ang)
{
	self endon ("death");
	self endon ("fe_dragstep");
	self.fe_mortal = 1;
	while (1)
		self drag_step (org, ang, %wounded_dragged_idle);
}

drag_rest (org, ang)
{
	self endon ("death");
	self endon ("fe_newtask");
	self.fe_mortal = 1;
	while (1)
		self drag_step (org, ang, %wounded_dragged_endidle);
}

// a commissar shoots a man who runs (stalingrad, redsquare)
a_execute (u, t)
{
	a = self men_of (u);
	b = self men_of (t);
	for (i = 0; i < b.size && a.size; i++)
	{
		if (!isalive (a[0]))
			return;
		if (b[i] == a[0] || !isalive (b[i]) || b[i] == level.player)
			continue;
		a[0] orientmode ("face direction", b[i].origin - a[0].origin);
		a[0] gaze (b[i], 1.5);
		wait (0.9);
		if (!isalive (a[0]) || !isalive (b[i]))
			continue;
		o = spawn ("script_origin", a[0].origin + (0, 0, 50));
		o playsound ("fe_snd_shot");
		bullettracer (o.origin, b[i].origin + (0, 0, 45));
		b[i] notify ("stop magic bullet shield");
		b[i] dodamage (b[i].health + 100, a[0].origin);
		wait (0.6);
		o delete();
	}
	if (a.size && isalive (a[0]))
		a[0] orientmode ("face default");
}

// ---- planes that bomb or strafe a line (pavlov, stalingrad, airfield)
a_airraid (how, p, q, g, src, dst, low, glow, lowh, len, n, gap, h, dmg, model, snd)
{
	two = (how == "bombgun" || how == "gunbomb");
	if (!two)
	{
		g = "";
		glow = low;
	}
	// where they come from: behind the player, or over the chosen place
	d = anglestoforward ((0, level.player.angles[1], 0));
	at = undefined;
	if (src != "")
		at = self place (src);
	jobs = [];
	if (how == "gunbomb")
		jobs[0] = self raid_job ("strafe", g, "", at, d, len, glow);
	k = jobs.size;
	job = how;
	if (two)
		job = "bomb";
	if (k > 0)
	{
		at = jobs[0].b;
		d = jobs[0].d;
	}
	jobs[k] = self raid_job (job, p, q, at, d, len, low);
	if (how == "bombgun")
		jobs[1] = self raid_job ("strafe", g, "", jobs[0].b, jobs[0].d, len, glow);
	plain = (jobs.size == 1 && dst == "" && low == "" && (q == "" || src == ""));
	for (i = 0; i < n; i++)
	{
		off = (i % 3 - 1) * 420;
		if (q == "" && len < 600)
			off = off * len / 600;
		if (n == 1)
			off = 0;
		if (plain)
		{
			side = (0 - jobs[0].d[1] * off, jobs[0].d[0] * off, 0);
			level thread raider (jobs[0].a + side, jobs[0].b + side, jobs[0].d, how, h + (i % 2) * 90, dmg, model, snd);
		}
		else
			level thread raid_fly (self raid_way (jobs, src, dst, h + (i % 2) * 90, lowh, off), jobs, off, dmg, model, snd);
		if (gap > 0 && i < n - 1)
			wait (gap);
	}
}

// one thing to hit: from a to b, flown in the direction d
raid_job (how, p, q, from, d, len, low)
{
	j = spawnstruct ();
	j.how = how;
	j.low = low;
	j.a = self place (p);
	if (q != "")
	{
		j.b = self place (q);
		if (distance ((j.a[0], j.a[1], 0), (j.b[0], j.b[1], 0)) > 1)
			d = vectornormalize ((j.b[0], j.b[1], 0) - (j.a[0], j.a[1], 0));
		j.d = d;
		return j;
	}
	if (isdefined (from) && distance ((from[0], from[1], 0), (j.a[0], j.a[1], 0)) > 64)
		d = vectornormalize ((j.a[0], j.a[1], 0) - (from[0], from[1], 0));
	j.d = d;
	m = j.a;
	j.a = m - (d[0] * len, d[1] * len, 0);
	j.b = m + (d[0] * len, d[1] * len, 0);
	return j;
}

// the places a plane flies through: org, dir (undefined: found from its neighbours) and the job that begins there
raid_way (jobs, src, dst, h, lowh, off)
{
	top = jobs[0].a[2];
	for (i = 0; i < jobs.size; i++)
	{
		if (jobs[i].a[2] > top)
			top = jobs[i].a[2];
		if (jobs[i].b[2] > top)
			top = jobs[i].b[2];
	}
	top = top + h;
	w = [];
	first = jobs[0].a;
	d = jobs[0].d;
	if (src != "")
	{
		s = self place (src);
		s = (s[0], s[1], top);
		if (distance ((s[0], s[1], 0), (first[0], first[1], 0)) > 64)
			d = vectornormalize ((first[0], first[1], 0) - (s[0], s[1], 0));
		w[0] = raid_pt ((s[0] - d[0] * 9000, s[1] - d[1] * 9000, top), d);
		if (distance ((s[0], s[1], 0), (first[0], first[1], 0)) > 3500)
			w[1] = raid_pt (s, undefined);
	}
	else
		w[0] = raid_pt ((first[0] - d[0] * 9000, first[1] - d[1] * 9000, top), d);
	for (i = 0; i < jobs.size; i++)
	{
		j = jobs[i];
		z = top;
		if (j.low != "")
		{
			z = j.a[2];
			if (j.b[2] > z)
				z = j.b[2];
			z = z + lowh;
			if (z > top)
				z = top;
		}
		// room to come down before it and to climb after it
		r = 4500;
		if (j.low == "dive")
			r = 2400;
		q = w[w.size - 1].org;
		c = (j.a[0] - j.d[0] * r, j.a[1] - j.d[1] * r, top);
		if (distance ((q[0], q[1], 0), (j.a[0], j.a[1], 0)) > r + 1500)
			w[w.size] = raid_pt (c, j.d);
		k = w.size;
		w[k] = raid_pt ((j.a[0], j.a[1], z), j.d);
		w[k].job = i;
		w[k + 1] = raid_pt ((j.b[0], j.b[1], z), j.d);
		c = (j.b[0] + j.d[0] * r, j.b[1] + j.d[1] * r, top);
		far = true;
		if (i + 1 < jobs.size)
			far = (distance ((j.b[0], j.b[1], 0), (jobs[i + 1].a[0], jobs[i + 1].a[1], 0)) > r + 6000);
		if (far)
			w[w.size] = raid_pt (c, j.d);
	}
	q = w[w.size - 1].org;
	d = jobs[jobs.size - 1].d;
	if (dst != "")
	{
		e = self place (dst);
		if (distance ((q[0], q[1], 0), (e[0], e[1], 0)) > 64)
			d = vectornormalize ((e[0], e[1], 0) - (q[0], q[1], 0));
		w[w.size] = raid_pt ((e[0], e[1], top), d);
		q = w[w.size - 1].org;
	}
	w[w.size] = raid_pt ((q[0] + d[0] * 9000, q[1] + d[1] * 9000, top), d);
	for (i = 0; i < w.size; i++)
		if (!isdefined (w[i].dir))
			w[i].dir = vectornormalize ((w[i + 1].org[0], w[i + 1].org[1], 0) - (w[i - 1].org[0], w[i - 1].org[1], 0));
	// beside the leader
	for (i = 0; i < w.size; i++)
		w[i].org = w[i].org + (0 - w[i].dir[1] * off, w[i].dir[0] * off, 0);
	return w;
}

raid_pt (org, dir)
{
	o = spawnstruct ();
	o.org = org;
	o.dir = dir;
	return o;
}

// flies a curve through all places, always equally fast; it drops and fires a little before it is over the target
raid_fly (w, jobs, off, dmg, model, snd)
{
	step = 320.0;
	pos = w[0].org;
	o = spawn ("script_model", pos);
	o setmodel (model);
	yaw = vectortoangles (w[0].dir)[1];
	o.angles = (0, yaw, 0);
	if (snd != "")
		o playsound (snd);
	roll = 0.0;
	rest = 0.0;
	next = 0;
	for (i = 0; i + 1 < w.size; i++)
	{
		p0 = w[i].org;
		p1 = w[i + 1].org;
		l = distance ((p0[0], p0[1], 0), (p1[0], p1[1], 0));
		if (l < 1)
			continue;
		t0 = (w[i].dir[0] * l, w[i].dir[1] * l, 0);
		t1 = (w[i + 1].dir[0] * l, w[i + 1].dir[1] * l, 0);
		u = rest / l;
		while (u < 1)
		{
			u2 = u * u;
			u3 = u2 * u;
			c1 = 3 * u2 - 2 * u3;
			c0 = 1 - c1;
			k0 = u3 - 2 * u2 + u;
			k1 = u3 - u2;
			org = (p0[0] * c0 + p1[0] * c1 + t0[0] * k0 + t1[0] * k1, p0[1] * c0 + p1[1] * c1 + t0[1] * k0 + t1[1] * k1, p0[2] * c0 + p1[2] * c1);
			e1 = 6 * u - 6 * u2;
			g0 = 3 * u2 - 4 * u + 1;
			g1 = 3 * u2 - 2 * u;
			v = ((p1[0] - p0[0]) * e1 + t0[0] * g0 + t1[0] * g1, (p1[1] - p0[1]) * e1 + t0[1] * g0 + t1[1] * g1, 0);
			s = distance (v, (0, 0, 0));
			if (s < l * 0.3)
				s = l * 0.3;
			if (distance (org, pos) > 1)
			{
				a = vectortoangles (org - pos);
				turn = a[1] - yaw;
				while (turn > 180)
					turn = turn - 360;
				while (turn < -180)
					turn = turn + 360;
				yaw = a[1];
				lean = 0 - turn * 7;
				if (lean > 60)
					lean = 60;
				if (lean < -60)
					lean = -60;
				roll = roll + (lean - roll) * 0.3;
				o moveto (org, 0.1);
				o rotateto ((a[0], yaw, roll), 0.1);
				pos = org;
			}
			if (next < jobs.size)
			{
				j = jobs[next];
				side = (0 - j.d[1] * off, j.d[0] * off, 0);
				if (distance ((pos[0], pos[1], 0), (j.a[0] + side[0], j.a[1] + side[1], 0)) < 1700)
				{
					o thread raid_hit (j, side, dmg);
					next++;
				}
			}
			wait (0.1);
			u = u + step / s;
			if (u >= 1)
				rest = (u - 1) * s;
		}
	}
	println ("FE RAID ", jobs[0].how, " ", next);
	o delete ();
}

raid_hit (j, side, dmg)
{
	a = j.a + side;
	d = j.d;
	len = distance ((a[0], a[1], 0), (j.b[0] + side[0], j.b[1] + side[1], 0));
	z = a[2];
	if (j.b[2] > z)
		z = j.b[2];
	if (j.how == "strafe")
		self raid_guns (a, d, z, len, dmg);
	else if (j.how == "bomb")
		self raid_bombs (a, d, z, len, dmg);
}

raid_guns (a, d, z, len, dmg)
{
	for (x = 0; x < len && isdefined (self); x = x + 110)
	{
		g = ground_at ((a[0] + d[0] * x + randomint (80) - 40, a[1] + d[1] * x + randomint (80) - 40, z + 60));
		playfx (level._effect["fe_strafe"], g);
		bullettracer (self.origin + (0, 0, -30), g);
		if (x % 330 == 0)
			self playsound ("fe_snd_shot");
		if (dmg > 0)
			radiusdamage (g + (0, 0, 20), 70, dmg, dmg * 0.4);
		wait (0.05);
	}
}

// a bomb of a plane lights the places that burn where it comes down
raid_fire (org)
{
	wait (0.85);
	if (!isdefined (level.fe_charids))
		return;
	for (i = 0; i < level.fe_charids.size; i++)
	{
		c = level.fe_char[level.fe_charids[i]];
		if (distance ((c.org[0], c.org[1], 0), (org[0], org[1], 0)) < c.r + 120)
			level thread char_burn (level.fe_charids[i]);
	}
}

raid_bombs (a, d, z, len, dmg)
{
	k = len / 420;
	if (k < 1)
		k = 1;
	for (i = 0; i <= k; i++)
	{
		x = len * i / k;
		g = ground_at ((a[0] + d[0] * x + randomint (120) - 60, a[1] + d[1] * x + randomint (120) - 60, z + 60));
		level thread shell (g, dmg);
		level thread raid_fire (g);
		wait (len / k / 3200 + 0.05);
	}
}

raider (a, b, d, how, h, dmg, model, snd)
{
	speed = 3200;
	z = a[2];
	if (b[2] > z)
		z = b[2];
	from = (a[0] - d[0] * 9000, a[1] - d[1] * 9000, z + h);
	to = (b[0] + d[0] * 9000, b[1] + d[1] * 9000, z + h);
	v = vectortoangles (d);
	o = spawn ("script_model", from);
	o setmodel (model);
	o.angles = (0, v[1], 0);
	t = distance (from, to) / speed;
	o moveto (to, t);
	if (snd != "")
		o playsound (snd);
	len = distance ((a[0], a[1], 0), (b[0], b[1], 0));
	wait ((9000 - h * 0.4) / speed);
	if (how == "strafe")
		o raid_guns (a, d, z, len, dmg);
	else if (how == "bomb")
		o raid_bombs (a, d, z, len, dmg);
	wait (9000 / speed + 1);
	println ("FE RAID ", how);
	o delete();
}

// ---- planes that fly by themselves: every manoeuvre is flown in steps of a tenth of a second
// kinds: level.fe_sky[kind] has model, type, dead, speed, turn, fly, low (height of the wheels)
a_fly (m, kind, p, q, n, form, h, side, sec, dmg, spd, hp)
{
	if (!isdefined (level.fe_sky[kind]))
		return;
	if (spd == "slow")
		spd = 1200;
	else if (spd == "mid")
		spd = 2000;
	else if (spd == "fast")
		spd = 2900;
	else
		spd = 0;
	t = self place (q);
	from = undefined;
	if (p != "")
		from = self place (p);
	else if (m == "takeoff" || m == "taxi")
		from = t;
	d = undefined;
	if (isdefined (from) && distance ((from[0], from[1], 0), (t[0], t[1], 0)) > 64)
		d = vectornormalize ((t[0], t[1], 0) - (from[0], from[1], 0));
	else
		d = anglestoforward ((0, level.player.angles[1], 0));
	r = (d[1], 0 - d[0], 0);
	first = undefined;
	for (i = 0; i < n; i++)
	{
		// places in the formation: right of the leader and behind him
		a = 0;
		b = 0;
		if (form == "line")
			a = 620 * (i - (n - 1) * 0.5);
		else if (form == "column")
			b = 1100 * i;
		else
		{
			k = (i + i % 2) / 2;
			a = 560 * k * (1 - 2 * (i % 2));
			b = 480 * k;
		}
		o = (r[0] * a, r[1] * a, (i % 3) * 40);
		if (m == "takeoff" || m == "taxi" || m == "land" || m == "belly" || m == "crash")
			o = (r[0] * a, r[1] * a, 0);
		s = sky_new (kind, hp, spd);
		s.m = m;
		s.to = t + o;
		s.d = d;
		s.h = h;
		s.side = side;
		s.sec = sec;
		s.dmg = dmg;
		if (m == "takeoff" || m == "taxi")
			s sky_put (sky_floor (from + o - (d[0] * b, d[1] * b, 0), s), d, 1);
		else
			s sky_put (sky_edge (t + o, d) + (0, 0, h), d, 0);
		s.lag = b / s.sp;
		s thread sky_run();
		if (!i)
			first = s;
	}
	for (t = 0; t < 1200 && isdefined (first) && !isdefined (first.did); t++)
		wait (0.1);
}

// a plane of the map leaves its route and does what it is told
a_planedo (v, m, q, h, side, sec, dmg)
{
	veh_ready (v);
	u = level.fe_v[v];
	if (!isdefined (u) || !isdefined (u.ent) || u.lost || isdefined (u.gone))
		return;
	t = u.ent;
	to = t.origin;
	if (q != "")
		to = self place (q);
	if (m == "jbomb")
	{
		f = anglestoforward ((0, t.angles[1], 0));
		level thread sky_bomb (t.origin, f, 1200, dmg, t);
		return;
	}
	if (m == "jguns")
	{
		t thread sky_guns (sec, dmg);
		return;
	}
	if (m == "jsmoke")
	{
		t thread sky_smoke (sec);
		return;
	}
	if (m == "jcargo")
	{
		level thread sky_cargo (t.origin, t);
		return;
	}
	if (m == "jsiren")
	{
		t playsound (level.fe_sky["siren"]);
		return;
	}
	if (isdefined (t.fe_sky))
		s = t.fe_sky;
	else
	{
		spd = 0;
		if (u.speed > 60)
			spd = u.speed * 17.6;
		s = sky_new (u.sky, u.hp, spd);
		s.v = u;
		s.t delete();
		s.t = t;
		s.py = sky_near (t.angles[0]);
		s.ya = t.angles[1];
		s.ro = sky_near (t.angles[2]);
		s.at = t.origin;
		s.origin = t.origin;
		s.angles = t.angles;
		t notify ("fe_parkednow");
		t.fe_sky = s;
		t hide();
		s.ground = 0;
		g = sky_g (t.origin, t);
		if (t.origin[2] - g[2] < level.fe_sky[u.sky].low + 60)
			s.ground = 1;
	}
	s notify ("fe_newmove");
	s.did = undefined;
	s.m = m;
	s.to = to;
	s.h = h;
	s.side = side;
	s.sec = sec;
	s.dmg = dmg;
	s.lag = 0;
	d = (to[0], to[1], 0) - (s.at[0], s.at[1], 0);
	if (distance (d, (0, 0, 0)) > 200)
		s.d = vectornormalize (d);
	else
		s.d = anglestoforward ((0, s.ya, 0));
	s thread sky_run();
	for (i = 0; i < 1200 && isdefined (s) && !isdefined (s.did); i++)
		wait (0.1);
}

// a plane that has a manoeuvre instead of a route: it comes from the edge, or stands on the ground
sky_placed (v, m, q, side, h, sec, dmg)
{
	t = v.ent;
	yaw = v.yaw;
	d = anglestoforward ((0, yaw, 0));
	to = t.origin;
	if (q != "")
		to = level place (q);
	if (m == "park")
		return;
	if (m != "takeoff" && m != "taxi")
	{
		if (q != "")
		{
			x = (to[0], to[1], 0) - (t.origin[0], t.origin[1], 0);
			if (distance (x, (0, 0, 0)) > 64)
				d = vectornormalize (x);
		}
		org = sky_edge (to, d);
		z = vectortoangles (d);
		t.origin = (org[0], org[1], to[2] + h);
		t.angles = (0, z[1], 0);
		wait (0.05);
	}
	level a_planedo (v.id, m, q, h, side, sec, dmg);
}

sky_new (kind, hp, spd)
{
	k = level.fe_sky[kind];
	s = spawn ("script_model", (0, 0, 0));
	s setmodel (k.model);
	s.targetname = "fe_plane";
	s notsolid();
	s.kind = k;
	s.sort = kind;
	s.sp = k.speed;
	if (spd > 0)
		s.sp = spd;
	s.turn = k.turn;
	s.hp = hp;
	s.at = (0, 0, 0);
	s.py = 0;
	s.ya = 0;
	s.ro = 0;
	s.fo = 0;
	s.ground = 0;
	s.lag = 0;
	// an unseen vehicle goes along with it: that one can be hit
	s.t = spawnvehicle (k.model, "fe_planehull", k.type, (0, 0, 0), (0, 0, 0));
	s.t.fe_sky = s;
	s.t hide();
	return s;
}

sky_put (org, d, ground)
{
	a = vectortoangles (d);
	self.at = org;
	self.ya = a[1];
	self.ground = ground;
	self.t.origin = org;
	self.t.angles = (0, self.ya, 0);
	self.origin = org;
	self.angles = (0, self.ya, 0);
		if (self.hp > 0)
		self thread sky_life();
}

sky_life()
{
	self endon ("fe_skygone");
	self.t endon ("death");
	left = self.hp;
	while (1)
	{
		self.t.health = 100000;
		self.t waittill ("damage", n);
		left = left - n;
		if (left <= 0)
			break;
	}
	self thread sky_down();
}

// shot down: whatever it was doing, it falls
sky_down()
{
	if (isdefined (self.falling))
		return;
	self notify ("fe_newmove");
	self.did = 1;
	if (self.ground)
	{
		self sky_hit();
		self thread sky_wreck();
		return;
	}
	self.m = "crash";
	f = anglestoforward ((0, self.ya, 0));
	self.to = sky_g (self.at + (f[0] * 1500, f[1] * 1500, 0), self.t);
	self.lag = 0;
	self.shot = 1;
	self thread sky_run();
}

// where the line through a place enters the world
sky_edge (t, d)
{
	h = level.fe_skyh;
	k = 9000;
	if (h > 0)
	{
		if (d[0] > 0.001)
			k = min_of (k, (t[0] + h) / d[0]);
		else if (d[0] < -0.001)
			k = min_of (k, (t[0] - h) / d[0]);
		if (d[1] > 0.001)
			k = min_of (k, (t[1] + h) / d[1]);
		else if (d[1] < -0.001)
			k = min_of (k, (t[1] - h) / d[1]);
	}
	if (k < 0)
		k = 0;
	return (t[0] - d[0] * k, t[1] - d[1] * k, t[2]);
}

min_of (a, b)
{
	if (a < b)
		return a;
	return b;
}

sky_near (a)
{
	while (a > 180)
		a = a - 360;
	while (a < -180)
		a = a + 360;
	return a;
}

sky_floor (org, s)
{
	g = sky_g (org, s.t);
	return (org[0], org[1], g[2] + s.kind.low);
}

// the ground under a plane, not the plane itself
sky_g (org, ig)
{
	a = org + (0, 0, 60);
	for (i = 0; i < 6; i++)
	{
		x = bullettrace (a, org - (0, 0, 6000), false, ig);
		if (!sky_self (x["entity"]))
			break;
		a = x["position"] - (0, 0, 60);
	}
	return x["position"];
}

// the fuel goes up a moment after the crash
sky_second (org)
{
	wait (0.9 + randomfloat (0.8));
	playfx (level._effect["fe_planeboom"], org);
	earthquake (0.35, 1, org, 2500);
	o = spawn ("script_origin", org);
	o playsound (level.fe_sky["crash"]);
	wait (5);
	o delete();
}

// a trace that met a plane and not the world
sky_self (e)
{
	if (!isdefined (e) || !isdefined (e.targetname))
		return 0;
	return (e.targetname == "fe_plane" || e.targetname == "fe_planehull");
}

// how high a plane may go
sky_top (z)
{
	if (level.fe_skyt && z > level.fe_skyt)
		return level.fe_skyt;
	return z;
}

// self is the plane: a tenth of a second of flight
sky_tick (dy, dp, roll)
{
	self endon ("fe_newmove");
	self.ya = self.ya + dy;
	self.py = self.py + dp;
	r = roll - self.ro;
	if (r > 14)
		r = 14;
	if (r < -14)
		r = -14;
	self.ro = self.ro + r;
	f = anglestoforward ((self.py, self.ya, 0));
	k = self.sp * 0.1;
	self.at = self.at + (f[0] * k, f[1] * k, f[2] * k);
	self moveto (self.at, 0.1);
	if (isdefined (self.t))
	{
		self.t.origin = self.origin;
		self.t.angles = (self.py, self.ya, self.ro);
	}
	// after half a loop the same way of flying is written with other numbers, so that nothing jumps
	if (self.fo)
		self rotateto ((self.fo - self.py, self.ya - 180, self.ro + 180), 0.1);
	else
		self rotateto ((self.py, self.ya, self.ro), 0.1);
	wait (0.1);
}

// flies to a point, turning no harder than the plane can
sky_to (pt, r)
{
	self endon ("fe_newmove");
	pt = (pt[0], pt[1], sky_top (pt[2]));
	for (i = 0; i < 900; i++)
	{
		v = pt - self.at;
		d = distance (pt, self.at);
		if (d < r)
			return;
		f = anglestoforward ((self.py, self.ya, 0));
		if (d < 1200 && vectordot (v, f) < 0)
			return;
		// a point inside the smallest circle would never be reached
		if (i > 250 && d < 1800)
			return;
		w = vectortoangles (v);
		dy = sky_near (w[1] - self.ya);
		dp = sky_near (w[0]) - self.py;
		k = self.turn * 0.1;
		if (dy > k)
			dy = k;
		if (dy < 0 - k)
			dy = 0 - k;
		if (dp > k)
			dp = k;
		if (dp < 0 - k)
			dp = 0 - k;
		self sky_tick (dy, dp, 0 - dy * 58 / k);
	}
}

// keeps turning, pitching or rolling at a steady rate (degrees a second)
sky_on (sec, dy, dp, roll)
{
	self endon ("fe_newmove");
	for (t = 0; t < sec * 10; t++)
		self sky_tick (dy * 0.1, dp * 0.1, roll);
}

sky_spin (deg, sec)
{
	self endon ("fe_newmove");
	n = sec * 10;
	for (t = 0; t < n; t++)
	{
		self.ro = self.ro + deg / n;
		self sky_tick (0, 0, self.ro);
	}
	self.ro = sky_near (self.ro);
}

// over the top (or under the bottom): deg 360 is a loop, 180 half of one
sky_arc (deg, r)
{
	self endon ("fe_newmove");
	n = 3.1416 * r * positive (deg) / 180 / (self.sp * 0.1);
	k = 0;
	while (k < n)
	{
		self sky_tick (0, 0 - deg / n, self.ro);
		k++;
	}
}

// the biggest circle that fits under the sky
sky_room (want)
{
	if (level.fe_skyt)
	{
		r = (level.fe_skyt - self.at[2]) * 0.48;
		if (r < want)
			want = r;
	}
	if (want < 260)
		want = 260;
	return want;
}

// away over the edge of the map
sky_leave (climb)
{
	self endon ("fe_newmove");
	self.did = 1;
	h = level.fe_skyh;
	if (!h)
		h = 12000;
	for (t = 0; t < 400; t++)
	{
		if (positive (self.at[0]) > h || positive (self.at[1]) > h)
			break;
		if (level.fe_skyt && self.at[2] > level.fe_skyt + 100)
			break;
		dp = 0 - climb - self.py;
		if (level.fe_skyt && self.at[2] > level.fe_skyt - 700)
			dp = 0 - self.py;
		if (dp > 4)
			dp = 4;
		if (dp < -4)
			dp = -4;
		self sky_tick (0, dp, 0);
	}
	self sky_gone();
}

sky_gone()
{
	println ("FE SKY gone ", self.m);
	self.did = 1;
	self notify ("fe_skygone");
	if (isdefined (self.v))
	{
		self.v.gone = 1;
		if (isdefined (self.v.ent) && isdefined (self.v.ent.fe_snd))
			self.v.ent.fe_snd delete();
		self.v.lost = 1;
	}
	if (isdefined (self.snd))
		self.snd delete();
	if (isdefined (self.t))
		self.t delete();
	wait (0.05);
	self delete();
}

// ---- weapons and smoke. self is the plane that is seen
sky_guns (sec, dmg)
{
	self endon ("death");
	for (t = 0; t < sec; t = t + 0.1)
	{
		if (!isdefined (self))
			return;
		f = anglestoforward (self.angles);
		// the guns look a little below the nose
		z = f[2];
		if (z > -0.16)
			z = -0.16;
		a = self.origin + (f[0] * 120, f[1] * 120, -30);
		ig = self;
		if (isdefined (self.t))
			ig = self.t;
		b = a + (f[0] * 7000 + randomint (260) - 130, f[1] * 7000 + randomint (260) - 130, z * 7000);
		x = bullettrace (a, b, false, ig);
		if (x["fraction"] < 1)
		{
			playfx (level._effect["fe_strafe"], x["position"]);
			if (dmg > 0)
				radiusdamage (x["position"] + (0, 0, 20), 80, dmg, dmg * 0.4);
		}
		bullettracer (a, x["position"]);
		if (randomint (3) == 0)
			self playsound ("fe_snd_shot");
		wait (0.1);
	}
}

// a bomb leaves the plane, falls in a curve and blows up where it lands
sky_bomb (org, f, sp, dmg, ig)
{
	b = spawn ("script_model", org - (0, 0, 60));
	b setmodel ("xmodel/ship_38cm_shell");
	b.angles = (0, 0, 0);
	a = vectortoangles (f);
	vz = f[2] * sp;
	at = b.origin;
	b playsound ("fe_snd_incoming");
	for (t = 0; t < 120; t++)
	{
		vz = vz - 80;
		to = at + (f[0] * sp * 0.1, f[1] * sp * 0.1, vz * 0.1);
		x = bullettrace (at, to, false, ig);
		w = vectortoangles (to - at);
		if (!t)
			b.angles = (w[0] + 90, a[1], 0);
		if (x["fraction"] < 1)
		{
			at = x["position"];
			break;
		}
		b moveto (to, 0.1);
		b rotateto ((w[0] + 90, a[1], 0), 0.1);
		at = to;
		wait (0.1);
	}
	b hide();
	playfx (level._effect["fe_mortar"], at);
	b playsound ("fe_snd_mortar");
	earthquake (0.45, 1.4, at, 2200);
	if (dmg > 0)
		radiusdamage (at + (0, 0, 16), 340, dmg, dmg * 0.1);
	println ("FE BOMB ", at);
	wait (4);
	b delete();
}

sky_smoke (sec)
{
	self endon ("fe_smokeoff");
	for (t = 0; t < sec; t = t + 0.1)
	{
		if (!isdefined (self))
			return;
		f = anglestoforward (self.angles);
		playfx (level._effect["fe_planesmoke"], self.origin + (f[0] * 90, f[1] * 90, f[2] * 90));
		wait (0.1);
	}
}

// flak or bullets tear into it
sky_hit()
{
	self playsound (level.fe_sky["hit"]);
	playfx (level._effect["fe_planeboom"], self.at);
	earthquake (0.2, 1, self.at, 2500);
	if (!isdefined (self.burning))
		self thread sky_smoke (120);
	self.burning = 1;
}

sky_blast (org, dmg)
{
	playfx (level._effect["fe_planedown"], org);
	o = spawn ("script_origin", org);
	o playsound (level.fe_sky["crash"]);
	earthquake (0.6, 2, org, 3500);
	if (dmg > 0)
		radiusdamage (org + (0, 0, 40), 420, dmg, dmg * 0.15);
	wait (5);
	o delete();
}

// it lies there and burns
sky_wreck()
{
	self notify ("fe_smokeoff");
	if (self.kind.dead != "")
		self setmodel (self.kind.dead);
	if (isdefined (self.snd))
		self.snd delete();
	self.did = 1;
	for (i = 0; i < 60; i++)
	{
		if (!isdefined (self))
			return;
		playfx (level._effect["fe_smoke"], self.at + (0, 0, 20));
		wait (1.2);
	}
}

#using_animtree ("animation_rig_parachute");
sky_cargo (org, ig)
{
	g = sky_g (org, ig);
	c = spawn ("script_model", org - (0, 0, 120));
	c setmodel ("xmodel/crate_misc_green1");
	p = chute_model();
	p.origin = c.origin;
	p setanim (p.idle);
	c linkto (p);
	p playsound (level.fe_sky["chute"]);
	h = org[2] - 120 - g[2];
	sec = h / 210;
	if (sec < 1)
		sec = 1;
	p moveto ((g[0], g[1], g[2]), sec);
	p rotateyaw (70, sec);
	wait (sec);
	c unlink();
	c.origin = g;
	level thread chute_away (p);
	println ("FE CARGO ", g);
	spawn ("item_health", g + (34, 10, 14));
	spawn ("item_health", g + (-30, 26, 14));
	playfx (level._effect["fe_strafe"], g);
}

// ---- the manoeuvres
sky_run()
{
	self endon ("fe_newmove");
	if (self.lag > 0)
	{
		// behind the leader
		self hide();
		wait (self.lag);
		self show();
	}
	m = self.m;
	d = self.d;
	to = self.to;
	h = self.h;
	r = (d[1], 0 - d[0], 0);
	if (self.side == "left")
		r = (0 - d[1], d[0], 0);
	s = 0 - 1;
	if (self.side == "left")
		s = 1;
	over = (to[0], to[1], to[2] + h);
	println ("FE SKY ", m, " ", self.sort, " ", self.at, " to ", to);
	if (m != "park" && !isdefined (self.snd) && !isdefined (self.v))
	{
		self.snd = spawn ("script_origin", self.at);
		self.snd linkto (self);
		self.snd playloopsound (level.fe_sky["engine"]);
	}
	if (!self.ground && self.kind.fly != "" && !isdefined (self.shot))
		self playsound (self.kind.fly);
	if (self.ground && m != "takeoff" && m != "taxi")
		self sky_rise();
	if (m == "low")
	{
		self sky_to (to - (d[0] * 1300, d[1] * 1300, 0 - 330), 200);
		self sky_to (to + (0, 0, 330), 200);
		earthquake (0.25, 1.2, self.at, 1800);
		self sky_to (to + (d[0] * 900, d[1] * 900, 360), 200);
		self sky_leave (12);
	}
	else if (m == "wave")
	{
		self sky_to (over - (d[0] * 1300, d[1] * 1300, 0), 200);
		for (i = 0; i < 3; i++)
		{
			self sky_on (0.5, 0, 0 - self.py, 32);
			self sky_on (0.5, 0, 0, -32);
		}
		self sky_on (0.3, 0, 0, 0);
		self sky_leave (4);
	}
	else if (m == "bomb")
	{
		// the bombs fly on while they fall
		x = self.sp * (1.35 + 0.00056 * h);
		self sky_to (over - (d[0] * x, d[1] * x, 0), 200);
		for (i = 0; i < 6; i++)
		{
			level thread sky_bomb (self.at, d, self.sp * 0.8, self.dmg, self.t);
			self sky_on (0.3, 0, 0 - self.py, 0);
		}
		self sky_leave (5);
	}
	else if (m == "cargo")
	{
		self sky_to (over - (d[0] * 500, d[1] * 500, 0), 200);
		for (i = 0; i < 3; i++)
		{
			level thread sky_cargo (self.at, self.t);
			self sky_on (0.4, 0, 0 - self.py, 0);
		}
		self sky_leave (5);
	}
	else if (m == "dive")
	{
		if (h < 1700)
			h = 1700;
		top = sky_top (to[2] + h);
		self sky_to ((to[0] - d[0] * 950, to[1] - d[1] * 950, top), 220);
		// nose down over the wing, siren on
		self playsound (level.fe_sky["siren"]);
		old = self.turn;
		self.turn = 95;
		self.sp = self.sp * 0.8;
		for (i = 0; i < 80 && self.at[2] > to[2] + 850; i++)
		{
			w = vectortoangles (to - self.at);
			dp = sky_near (w[0]) - self.py;
			if (dp > 9.5)
				dp = 9.5;
			if (dp < -9.5)
				dp = -9.5;
			dy = sky_near (w[1] - self.ya);
			if (dy > 5)
				dy = 5;
			if (dy < -5)
				dy = -5;
			self sky_tick (dy, dp, 0);
		}
		level thread sky_bomb (self.at, anglestoforward ((self.py, self.ya, 0)), self.sp, self.dmg, self.t);
		// pull out
		for (i = 0; i < 40 && self.py > -24; i++)
			self sky_tick (0, -10.5, 0);
		self.turn = old;
		self sky_leave (24);
	}
	else if (m == "strafe")
	{
		self sky_to (to - (d[0] * 2300, d[1] * 2300, 0 - h), 220);
		self thread sky_guns (2.6, self.dmg);
		self sky_to (to + (d[0] * 500, d[1] * 500, 380), 200);
		self sky_leave (16);
	}
	else if (m == "circle")
	{
		c = self.sp * 57.3 / self.turn;
		// first beside the place, then round it
		self sky_to (over + (r[0] * c, r[1] * c, 0), 260);
		self.did = 1;
		self sky_on (self.sec, self.turn * (0 - s), 0 - self.py * 0.2, s * 34);
		self sky_leave (5);
	}
	else if (m == "eight")
	{
		self sky_to (over, 260);
		self sky_on (0.2, 0, 0 - self.py * 5, 0);
		self sky_on (360 / self.turn, self.turn * s, 0, 0 - s * 40);
		self sky_on (360 / self.turn, 0 - self.turn * s, 0, s * 40);
		self sky_leave (5);
	}
	else if (m == "loop")
	{
		self sky_to (over - (d[0] * 300, d[1] * 300, 0), 220);
		self sky_flat();
		self sky_arc (360, self sky_room (1000));
		self.py = 0;
		self sky_leave (5);
	}
	else if (m == "roll")
	{
		self sky_to (over - (d[0] * 700, d[1] * 700, 0), 220);
		self sky_flat();
		self sky_spin (360 * (0 - s), 1.5);
		self sky_leave (5);
	}
	else if (m == "immel")
	{
		self sky_to (over - (d[0] * 200, d[1] * 200, 0), 220);
		self sky_flat();
		self sky_arc (180, self sky_room (900));
		self sky_flip (-180);
		self sky_spin (180, 1);
		self sky_leave (3);
	}
	else if (m == "splits")
	{
		self sky_to (over - (d[0] * 200, d[1] * 200, 0), 220);
		self sky_flat();
		self sky_spin (180, 0.9);
		q = (self.at[2] - to[2] - 420) * 0.5;
		if (q > 900)
			q = 900;
		if (q < 260)
			q = 260;
		self sky_arc (-180, q);
		self sky_flip (180);
		self sky_leave (8);
	}
	else if (m == "back")
	{
		self sky_to (over + (d[0] * 500, d[1] * 500, 0), 220);
		self sky_flat();
		self sky_on (200 / self.turn, self.turn * s, 0, 0 - s * 48);
		self sky_to (over, 220);
		self sky_leave (4);
	}
	else if (m == "zigzag")
	{
		self sky_to (over - (d[0] * 1700, d[1] * 1700, 0), 220);
		k = s;
		self sky_on (0.5, self.turn * k, 0 - self.py, 0 - k * 52);
		for (i = 0; i < 4; i++)
		{
			k = 0 - k;
			self sky_on (1, self.turn * k, (i % 2) * 16 - 8, 0 - k * 52);
		}
		self sky_on (0.5, 0 - self.turn * k, 0, k * 52);
		self sky_leave (5);
	}
	else if (m == "climb")
	{
		self sky_to (to + (0, 0, 420) - (d[0] * 400, d[1] * 400, 0), 200);
		self sky_leave (52);
	}
	else if (m == "hurt")
	{
		self sky_to (over - (d[0] * 500, d[1] * 500, 0), 220);
		self sky_hit();
		self sky_on (0.4, 0, 30, s * 40);
		self sky_on (0.6, 0, -14, 0 - s * 22);
		self.sp = self.sp * 0.8;
		self sky_on (1, 6 * s, -4, 0 - s * 12);
		self sky_leave (0 - 3);
	}
	else if (m == "boom")
	{
		self sky_to (over, 220);
		self sky_hit();
		wait (0.05);
		level thread sky_blast (self.at, 0);
		self playsound (level.fe_sky["die"]);
		for (i = 0; i < 5; i++)
			level thread sky_piece (self.at, d);
		self sky_gone();
	}
	else if (m == "chased")
	{
		self thread sky_hunter();
		self sky_to (over - (d[0] * 1800, d[1] * 1800, 0), 220);
		k = s;
		for (i = 0; i < 3; i++)
		{
			k = 0 - k;
			self sky_on (0.9, self.turn * k * 0.7, 0, 0 - k * 45);
		}
		self sky_to (over + (d[0] * 200, d[1] * 200, 0), 220);
		self.to = to + (d[0] * 1700, d[1] * 1700, 0);
		self sky_fall (s);
	}
	else if (m == "crash")
	{
		if (!isdefined (self.shot))
			self sky_to (over - (d[0] * (600 + h * 0.9), d[1] * (600 + h * 0.9), 0), 220);
		self sky_fall (s);
	}
	else if (m == "land" || m == "belly")
		self sky_down_on (m);
	else if (m == "takeoff")
	{
		self sky_rise();
		self sky_leave (13);
	}
	else if (m == "taxi")
	{
		self.sp = 260;
		self.ground = 1;
		for (i = 0; i < 900 && distance ((self.at[0], self.at[1], 0), (to[0], to[1], 0)) > 90; i++)
		{
			w = vectortoangles (to - self.at);
			dy = sky_near (w[1] - self.ya);
			if (dy > 3)
				dy = 3;
			if (dy < -3)
				dy = -3;
			self sky_ground (dy);
		}
		self sky_stop (0.94);
	}
	else
	{
		self sky_to (over, 220);
		self sky_leave (3);
	}
}

sky_flat()
{
	self endon ("fe_newmove");
	for (i = 0; i < 20 && positive (self.py) > 0.5; i++)
	{
		k = 0 - self.py;
		if (k > 4)
			k = 4;
		if (k < -4)
			k = -4;
		self sky_tick (0, k, 0);
	}
	self.py = 0;
	self.ro = 0;
}

// the plane now flies the other way: heading and pitch are counted anew
sky_flip (sign)
{
	self.ya = self.ya + 180;
	self.py = 0;
	if (sign < 0)
	{
		// on its back
		self.fo = -180;
		self.ro = -180;
	}
	else
	{
		self.fo = 180;
		self.ro = 0;
	}
}

// engine dead: spins down to its place and blows up
sky_fall (s)
{
	self endon ("fe_newmove");
	self.falling = 1;
	self sky_hit();
	self playsound (level.fe_sky["die"]);
	if (self.kind.dead != "")
		self setmodel (self.kind.dead);
	to = self.to;
	roll = 0;
	z = self.kind.low;
	for (i = 0; i < 150; i++)
	{
		w = vectortoangles (to - self.at);
		dy = sky_near (w[1] - self.ya);
		dp = sky_near (w[0]) - self.py;
		if (dy > 5)
			dy = 5;
		if (dy < -5)
			dy = -5;
		if (dp > 4)
			dp = 4;
		if (dp < -4)
			dp = -4;
		roll = roll + 13 * s;
		f = anglestoforward ((self.py, self.ya, 0));
		x = bullettrace (self.at, self.at + (f[0] * 260, f[1] * 260, f[2] * 260), false, self.t);
		if (x["fraction"] < 1 && !sky_self (x["entity"]) || self.at[2] < to[2] + 90)
			break;
		self sky_tick (dy, dp, roll);
	}
	g = sky_g (self.at, self.t);
	level thread sky_blast (g, self.dmg);
	f = anglestoforward ((0, self.ya, 0));
	for (i = 0; i < 3; i++)
		level thread sky_piece (g + (0, 0, 60), f);
	level thread sky_second (g + (f[0] * 90, f[1] * 90, 20));
	pulse ("fe_planecrash");
	println ("FE SKY down ", g);
	self.at = (g[0], g[1], g[2] + 22);
	self.origin = self.at;
	self.angles = (14, self.ya, 9 * s);
	if (self.kind.dead == "")
	{
		self sky_gone();
		return;
	}
	self thread sky_wreck();
}

// pieces of a plane that blew up in the air
sky_piece (org, d)
{
	o = spawn ("script_origin", org);
	o movegravity ((d[0] * 500 + randomint (900) - 450, d[1] * 500 + randomint (900) - 450, randomint (300)), 4);
	for (t = 0; t < 30; t++)
	{
		playfx (level._effect["fe_planesmoke"], o.origin);
		wait (0.12);
	}
	o delete();
}

// a second plane on its tail, firing
sky_hunter()
{
	h = sky_new ("stuka", 0, self.sp * 1.02);
	h.m = "hunter";
	h sky_put (self.at - (self.d[0] * 1300, self.d[1] * 1300, -60), self.d, 0);
	h.side = "";
	for (i = 0; i < 400 && isdefined (self) && !isdefined (self.falling); i++)
	{
		if (i % 12 == 0)
			h thread sky_burst (self);
		w = vectortoangles (self.at - h.at);
		dy = sky_near (w[1] - h.ya);
		k = h.turn * 0.12;
		if (dy > k)
			dy = k;
		if (dy < 0 - k)
			dy = 0 - k;
		dp = sky_near (w[0]) - h.py;
		if (dp > 3)
			dp = 3;
		if (dp < -3)
			dp = -3;
		h sky_tick (dy, dp, 0 - dy * 10);
	}
	h sky_leave (14);
}

sky_burst (s)
{
	for (i = 0; i < 7; i++)
	{
		if (!isdefined (self) || !isdefined (s) || !isdefined (s.at))
			return;
		a = anglestoforward (self.angles);
		bullettracer (self.origin + (a[0] * 130, a[1] * 130, a[2] * 130 - 20), s.at + (randomint (160) - 80, randomint (160) - 80, randomint (120) - 60));
		self playsound ("fe_snd_shot");
		wait (0.1);
	}
}

// ---- on the ground
sky_ground (dy)
{
	self endon ("fe_newmove");
	self.ya = self.ya + dy;
	f = anglestoforward ((0, self.ya, 0));
	k = self.sp * 0.1;
	n = (self.at[0] + f[0] * k, self.at[1] + f[1] * k, self.at[2]);
	g = sky_g (n, self.t);
	z = g[2] + self.kind.low - self.at[2];
	// bumps, not steps
	if (z > 10)
		z = 10;
	if (z < -10)
		z = -10;
	self.at = n + (0, 0, z);
	self.py = 0;
	self moveto (self.at, 0.1);
	self rotateto ((self.kind.sit, self.ya, 0), 0.1);
	if (isdefined (self.t))
		self.t.origin = self.origin;
	wait (0.1);
}

sky_stop (k)
{
	self endon ("fe_newmove");
	for (i = 0; i < 200 && self.sp > 25; i++)
	{
		self.sp = self.sp * k;
		self sky_ground (0);
	}
	self.ground = 1;
	self.did = 1;
	println ("FE SKY stands ", self.at);
	wait (1.5);
	if (isdefined (self.snd))
		self.snd delete();
}

// faster and faster, then the wheels leave the ground
sky_rise()
{
	self endon ("fe_newmove");
	full = self.kind.speed * 0.72;
	self.sp = 40;
	while (self.sp < full)
	{
		self.sp = self.sp + full * 0.028;
		self sky_ground (0);
		if (randomint (3) == 0)
			playfx (level._effect["fe_strafe"], self.at - (0, 0, self.kind.low));
	}
	self.ground = 0;
	self.py = self.kind.sit;
	println ("FE SKY up ", self.at);
	self sky_on (1.6, 0, -7, 0);
	self.sp = self.kind.speed * 0.85;
}

sky_down_on (m)
{
	self endon ("fe_newmove");
	to = self.to;
	d = self.d;
	z = self.kind.low;
	if (m == "belly")
		z = 24;
	g = sky_g (to + (0, 0, 200), self.t);
	self.sp = self.sp * 0.75;
	self sky_to ((to[0] - d[0] * 2600, to[1] - d[1] * 2600, g[2] + 800), 260);
	if (m == "belly")
		self sky_hit();
	self.sp = self.kind.speed * 0.55;
	// down the slope, at the end almost level
	for (i = 0; i < 200; i++)
	{
		left = vectordot ((to[0], to[1], 0) - (self.at[0], self.at[1], 0), d);
		hi = self.at[2] - g[2] - z;
		if (left < 60 || hi < 8)
			break;
		aim = (to[0], to[1], g[2] + z);
		if (left > 500)
			aim = aim + (0, 0, left * 0.08);
		w = vectortoangles (aim - self.at);
		dy = sky_near (w[1] - self.ya);
		dp = sky_near (w[0]) - self.py;
		if (dy > 3)
			dy = 3;
		if (dy < -3)
			dy = -3;
		if (dp > 2.5)
			dp = 2.5;
		if (dp < -2.5)
			dp = -2.5;
		self sky_tick (dy, dp, 0);
	}
	println ("FE SKY touches ", self.at, " ", m);
	if (m == "land")
	{
		playfx (level._effect["fe_strafe"], self.at - (0, 0, z));
		self sky_stop (0.95);
		return;
	}
	// no wheels: dirt flies until it lies still
	self playsound (level.fe_sky["crash"]);
	earthquake (0.4, 2.5, self.at, 2000);
	for (i = 0; i < 90 && self.sp > 30; i++)
	{
		self.sp = self.sp * 0.93;
		f = anglestoforward ((0, self.ya, 0));
		n = self.at + (f[0] * self.sp * 0.1, f[1] * self.sp * 0.1, 0);
		g = sky_g (n, self.t);
		self.at = (n[0], n[1], g[2] + z);
		self.ya = self.ya + 0.7;
		self moveto (self.at, 0.1);
		self rotateto ((4, self.ya, 5), 0.1);
		playfx (level._effect["fe_strafe"], self.at - (0, 0, z));
		wait (0.1);
	}
	self thread sky_wreck();
}

#using_animtree ("generic_human");

a_skyflak (p, r, h, sec) { level thread sky_flak (self place (p), r, h, sec); }

sky_flak (org, r, h, sec)
{
	for (t = 0; t < sec; t = t + 0.35)
	{
		q = org + (randomfloat (r * 2) - r, randomfloat (r * 2) - r, h + randomfloat (h * 0.4));
		playfx (level._effect["fe_flak"], q);
		if (randomint (4) == 0)
			playfx (level._effect["fe_aatr"], org + (randomfloat (r * 2) - r, randomfloat (r * 2) - r, 0));
		wait (0.35);
	}
}

#using_animtree ("searchlight");
a_search (o, on, d)
{
	list = things_of (o);
	for (i = 0; i < list.size; i++)
	{
		if (list[i].classname != "script_model")
			continue;
		list[i] notify ("fe_searchend");
		if (on)
			list[i] thread searching (d);
		else
			list[i] setmodel ("xmodel/searchlight_large_off");
	}
}

searching (d)
{
	self endon ("fe_searchend");
	self endon ("death");
	self useanimtree (#animtree);
	while (1)
	{
		if (d > 0 && distance (level.player.origin, self.origin) < d)
		{
			wait (1);
			self setmodel ("xmodel/searchlight_large_off");
			return;
		}
		if (randomint (2))
			self animscripted ("searchdone", self.origin, self.angles, %searchlight_search1);
		else
			self animscripted ("searchdone", self.origin, self.angles, %searchlight_search2);
		self waittillmatch ("searchdone", "end");
	}
}
#using_animtree ("generic_human");

a_bob (o, h, sec)
{
	list = things_of (o);
	for (i = 0; i < list.size; i++)
		list[i] thread bobbing (h, sec);
}

bobbing (h, sec)
{
	self notify ("fe_bob");
	self endon ("fe_bob");
	self endon ("death");
	org = self.origin;
	wait (randomfloat (1.5));
	while (isdefined (self))
	{
		self moveto (org + (0, 0, h), sec, sec * 0.5, sec * 0.5);
		wait (sec);
		self moveto (org - (0, 0, h), sec, sec * 0.5, sec * 0.5);
		wait (sec);
	}
}

a_blink (p, text) { level thread morse (self place (p), text); }

morse (org, text)
{
	for (i = 0; i < text.size; i++)
	{
		if (text[i] == ".")
		{
			playfx (level._effect["fe_dot"], org);
			wait (0.333);
		}
		else if (text[i] == "-")
		{
			playfx (level._effect["fe_dash"], org);
			wait (0.666);
		}
		else
			wait (0.5);
	}
}

// ---- the player may not leave, or may not hide (dawnville, redsquare, hurtgen)
a_leash (z, mode, sec, how, text, u)
{
	level notify ("fe_leash" + z);
	if (mode != "off")
		level thread leash (z, mode, sec, how, text, u);
}

leash_broken (z, mode)
{
	in = inside (level.player.origin, level.fe_zone[z]);
	if (mode == "stay")
		return !in;
	if (!in)
		return false;
	if (mode == "stand")
		return level.player getstance() == "stand";
	if (mode == "fire")
		return level.fe_shotn != level.fe_leashn[z];
	return true;
}

leash (z, mode, sec, how, text, u)
{
	level endon ("fe_leash" + z);
	bad = 0;
	told = 0;
	if (mode == "fire")
	{
		shot_watch();
		level.fe_leashn[z] = level.fe_shotn;
	}
	while (1)
	{
		if (leash_broken (z, mode))
			bad = bad + 0.25;
		else
		{
			bad = 0;
			told = 0;
		}
		if (bad > sec * 0.4 && !told)
		{
			told = 1;
			if (text != "")
				iprintlnbold (level.fe_full[text]);
		}
		if (bad > 0 && bad >= sec)
		{
			println ("FE LEASH ", how);
			if (how == "lose")
			{
				missionfailed();
				return;
			}
			if (how == "men")
			{
				level thread turn_on (z, u);
				// a shot is over at once: they fire until he has left the zone
				if (mode == "fire")
					while (inside (level.player.origin, level.fe_zone[z]))
						wait (0.25);
				else
					while (leash_broken (z, mode))
						wait (0.25);
				if (mode == "fire")
					level.fe_leashn[z] = level.fe_shotn;
				level notify ("fe_turnend" + z);
				bad = 0;
				told = 0;
				wait (0.25);
				continue;
			}
			if (mode == "fire")
				level.fe_leashn[z] = level.fe_shotn;
			if (how == "shot")
			{
				level.player playsound ("fe_snd_shot");
				level.player dodamage (60, level.player.origin + (200, 0, 60));
			}
			else
				level thread shell (level.player.origin, 220);
			wait (2.5);
		}
		wait (0.25);
	}
}

shot_watch()
{
	if (isdefined (level.fe_shots))
		return;
	level.fe_shots = 1;
	level thread shots_watch();
	wait (0.05);
}

// the men of a unit fire at the player until he keeps to the rule again (redsquare)
turn_on (z, u)
{
	list = level men_of (u);
	println ("FE TURN ", list.size);
	for (i = 0; i < list.size; i++)
		if (!isdefined (list[i].fe_turned))
			list[i] thread turn_fire (z);
}

turn_fire (z)
{
	self endon ("death");
	self.fe_turned = 1;
	self.fe_loyal = spawnstruct();
	self.fe_loyal.team = self.team;
	self.fe_loyal.pacifist = self.pacifist;
	self.fe_loyal.ignoreme = self.ignoreme;
	self.fe_loyal.accuracy = self.accuracy;
	self thread turned_back (z);
	level endon ("fe_leash" + z);
	level endon ("fe_turnend" + z);
	self stopanimscripted();
	self.team = "axis";
	self.ignoreme = true;
	if (self.accuracy < 0.7)
		self.accuracy = 0.7;
	g = undefined;
	guns = getentarray ("misc_mg42", "classname");
	more = getentarray ("misc_turret", "classname");
	for (i = 0; i < more.size; i++)
		guns[guns.size] = more[i];
	for (i = 0; i < guns.size; i++)
	{
		o = guns[i] getturretowner();
		if (isdefined (o) && o == self)
			g = guns[i];
	}
	while (isalive (level.player))
	{
		self.favoriteenemy = level.player;
		// a man who does not see the player must not turn on his own side
		see = self cansee (level.player);
		self.pacifist = !see;
		if (see && isdefined (g))
		{
			self.fe_loyal.gun = g;
			g setmode ("manual_ai");
			g settargetentity (level.player);
			for (n = 4 + randomint (14); n > 0; n--)
			{
				g shootturret();
				wait (0.05);
			}
			wait (0.4);
		}
		wait (0.2);
	}
}

turn_wait (what)
{
	self endon ("death");
	self endon ("fe_turnover");
	level waittill (what);
	self notify ("fe_turnover");
}

turned_back (z)
{
	self endon ("death");
	self thread turn_wait ("fe_leash" + z);
	self thread turn_wait ("fe_turnend" + z);
	self waittill ("fe_turnover");
	self.team = self.fe_loyal.team;
	self.pacifist = self.fe_loyal.pacifist;
	self.ignoreme = self.fe_loyal.ignoreme;
	self.accuracy = self.fe_loyal.accuracy;
	// a favourite cannot be taken back, only changed
	foe = self foe_near (3500);
	if (isdefined (foe))
		self.favoriteenemy = foe;
	if (isdefined (self.fe_loyal.gun))
	{
		self.fe_loyal.gun cleartargetentity();
		self.fe_loyal.gun setmode ("auto_ai");
	}
	self.fe_loyal = undefined;
	self.fe_turned = undefined;
	println ("FE TURNBACK");
}

// ---- how much the enemies aim at the player, and whether blasts hurt him
a_aimme (how)
{
	if (how == "low")
		level.player.threatbias = -1000;
	else if (how == "high")
		level.player.threatbias = 5000;
	else if (how == "only")
		level.player.threatbias = 500000;
	else
		level.player.threatbias = 0;
}

a_blastsafe (on) { setplayerignoreradiusdamage (!on); }

// ---- an objective that counts the enemies left (pavlov)
a_objleft (n, key, l, u, say, star)
{
	level thread objleft (n, key, l, u, say, star);
}

// how many of one thing are still to go: a flak gun, a bomb place, a tank, the men of a squad
left_of (id)
{
	if (isdefined (level.fe_gun[id]))
		return !level.fe_gun[id].lost;
	if (isdefined (level.fe_use[id]))
	{
		what = "used";
		if (level.fe_use[id].mode == "bomb")
			what = "blown";
		return !isdefined (level.fe_pulse[what + id]);
	}
	c = level count_alive (id) + to_come (id);
	if (total_born (id))
		return c;
	// not on the map yet
	if (isdefined (level.fe_v[id]) && !c)
		return 1;
	if (isdefined (level.fe_u[id]))
		return c + level.fe_u[id].sp.size;
	return c;
}

objleft (n, key, l, u, say, star)
{
	level notify ("fe_obj" + n);
	level notify ("fe_objleft" + n);
	level endon ("fe_objleft" + n);
	if (u != "")
		l[l.size] = u;
	old = -1;
	last = (0, 0, 0);
	seen = 0;
	objective_add (n, "active", "", level.player.origin);
	if (star == "main")
		objective_current (n);
	else if (star == "also")
		objective_state (n, "current");
	level.fe_objis[n] = "open";
	level.player playsound ("fe_snd_note");
	while (level.fe_objis[n] == "open")
	{
		c = 0;
		near = 999999;
		at = undefined;
		for (i = 0; i < l.size; i++)
		{
			k = left_of (l[i]);
			c += k;
			if (!k)
				continue;
			// the star stands at the nearest one that is left
			q = level place (l[i]);
			d = distance (q, level.player.origin);
			if (d < near)
			{
				near = d;
				at = q;
			}
		}
		if (c)
			seen = 1;
		if (isdefined (at) && distance (at, last) > 8)
		{
			last = at;
			objective_position (n, at);
		}
		if (c != old)
		{
			objective_string (n, level.fe_full[key], c);
			println ("FE LEFT ", n, " ", c);
			if (say && c && c < old)
				iprintlnbold (level.fe_full[key], c);
			old = c;
		}
		if (!c && seen)
			break;
		wait (0.25);
	}
	obj_close (n, "done");
}

a_reverb (room, mix) { level.player setreverb (room, mix, 3); }

// the floor under a place. The trace begins just above it: from high up it would end on the roof
scene_ground (org)
{
	t = bullettrace (org + (0, 0, 40), org - (0, 0, 3000), false, undefined);
	return t["position"];
}

// ---- living scenes: every man plays his list from one common origin
scene_role (u)
{
	self endon ("death");
	// a man who hangs is not brought down to the ground
	if (isdefined (u.sc_at))
		org = u.sc_at;
	else
		org = scene_ground (self.origin);
	ang = (0, u.sc_yaw, 0);
	self.dontavoidplayer = 1;
	self.goalradius = 8;
	self setgoalpos (org);
	org = org + u.sc_shift;
	if (u.sc_bare || u.sc_dead)
		self animscripts\shared::putguninhand ("none");
	key = u.sc;
	if (!isdefined (level.fe_scene[key]))
		level.fe_scene[key] = 0;
	level.fe_scene[key]++;
	for (i = 0; i < 100 && level.fe_scene[key] < u.sc_n; i++)
		wait (0.05);
	if (isdefined (u.sc_prop))
	{
		n = spawn ("script_model", org);
		n setmodel (u.sc_node);
		n.angles = ang;
		p = spawn ("script_model", n gettagorigin (u.sc_tag));
		p setmodel (u.sc_prop);
		p.angles = n gettagangles (u.sc_tag);
		n delete();
		if (u.sc_prop == "xmodel/chessgame_animrig")
			level.fe_pieces[u.sc] = p;
		scene_table (u.sc, true);
	}
	// his rifle leans beside him until he needs it
	if (isdefined (u.sc_lean))
	{
		p = spawn ("script_model", org);
		p setmodel ("xmodel/piss_sequence_gunpose");
		p.angles = ang;
		t["tag"] = "TAG_GUN";
		p maps\_anim::gun_leave_behind (self, t);
	}
	if (u.sc_chute != "")
	{
		p = spawn ("script_model", org);
		p setmodel (u.sc_chute);
		p.angles = ang;
		p thread chute_hang (u.sc_chute, org, ang);
	}
	if (u.sc_dead)
	{
		self.ignoreme = true;
		while (1)
		{
			self animscripted ("scenedone", org, ang, level.fe_anim[u.sc_loop[0]]);
			wait (0.05);
			self waittillmatch ("scenedone", "end");
		}
	}
	if (u.sc_snd != "")
		self playloopsound (u.sc_snd);
	if (isdefined (u.sc_stay))
		self.ignoreme = true;
	self thread scene_alarm (u, org);
	self endon ("fe_scenebreak");
	k = 0;
	while (1)
	{
		a = u.sc_loop[k];
		if (isdefined (u.sc_mortar) && k == u.sc_loop.size - 1)
			self thread scene_fire (u, org);
		self animscripted ("scenedone", org, ang, level.fe_anim[a]);
		self thread hear ("scenedone");
		if (u.sc_i == 0)
			chess_move (u.sc, a);
		self.allowdeath = 1;
		wait (0.05);
		self waittillmatch ("scenedone", "end");
		k++;
		if (k >= u.sc_loop.size)
			k = 0;
	}
}

// the pieces move with the hands of the players, and fall when they jump up (pathfinder)
#using_animtree ("animation_rig_chessgame");
chess_move (sc, a)
{
	if (!isdefined (level.fe_pieces) || !isdefined (level.fe_pieces[sc]))
		return;
	p = level.fe_pieces[sc];
	x = undefined;
	if (a == "chess_sitguy_move01")
		x = %chess_pieces_move01;
	else if (a == "chess_sitguy_move02")
		x = %chess_pieces_move02;
	else if (a == "chess_sitguy_move03")
		x = %chess_pieces_move03;
	else if (a == "over")
		x = %chess_props_leapforgun;
	if (!isdefined (x))
		return;
	p useanimtree (#animtree);
	p animscripted ("fe_pieces", p.origin, p.angles, x);
	println ("FE NOTE pieces ", a);
}
#using_animtree ("generic_human");

#using_animtree ("animation_rig_parachute");
chute_hang (model, org, ang)
{
	self useanimtree (#animtree);
	while (1)
	{
		if (model == "xmodel/parachute_animrig_treeguy")
			self animscripted ("hangdone", org, ang, %hanginggear_tree_idle);
		else
			self animscripted ("hangdone", org, ang, %hanginggear_church_idle);
		wait (0.05);
		self waittillmatch ("hangdone", "end");
	}
}
#using_animtree ("generic_human");

// nobody walks through the table; before the scene is there nothing is in the way
scene_table (sc, on)
{
	t = getentarray ("fe_tbl_" + sc, "targetname");
	for (i = 0; i < t.size; i++)
	{
		if (on)
			t[i] solid();
		else
			t[i] notsolid();
	}
}

scene_fire (u, org)
{
	self endon ("death");
	self endon ("fe_scenebreak");
	self waittillmatch ("scenedone", "fire");
	playfx (level._effect["fe_mflash"], org + (0, 0, 30));
	self playsound (level.fe_msnd);
	wait (2.5);
	if (u.sc_target != "")
		t = level place (u.sc_target);
	else
		t = level.player.origin;
	a = randomfloat (360);
	d = 180 + randomfloat (350);
	level thread shell (ground_at (t + (cos (a) * d, sin (a) * d, 0)), u.sc_dmg);
	println ("FE MORTARTEAM");
}

// the scene ends when one of them is hurt or the player comes too close
scene_alarm (u, org)
{
	self endon ("death");
	self thread scene_hurt (u);
	if (u.sc_near > 0)
		level thread scene_watch (u, org - u.sc_shift);
	level waittill ("fe_scene" + u.sc);
	self notify ("fe_scenebreak");
	self shell_gone();
	self stoploopsound();
	if (isdefined (u.sc_out))
	{
		self animscripted ("scenedone", org, (0, u.sc_yaw, 0), level.fe_anim[u.sc_out]);
		self thread hear ("scenedone");
		if (u.sc_i == 0)
			chess_move (u.sc, "over");
		self waittillmatch ("scenedone", "end");
	}
	self stopanimscripted();
	self gun_back();
	self.dontavoidplayer = 0;
	self.pacifist = false;
	self.ignoreme = false;
	self.goalradius = 400;
	println ("FE SCENE broken ", u.sc);
}

scene_hurt (u)
{
	// the wounded, medics, officers and frightened men of the original go on whatever hits them
	if (isdefined (u.sc_stay))
		return;
	self waittill ("damage");
	level notify ("fe_scene" + u.sc);
}

scene_watch (u, org)
{
	level endon ("fe_scene" + u.sc);
	while (distance (level.player.origin, org) > u.sc_near)
		wait (0.2);
	level notify ("fe_scene" + u.sc);
}

// ---- two men climb a tank, open the hatch, fire in and drop a grenade (dawnville, credits)
// w: where they go when they are off the tank; sec: from there to the explosion; call: bring the men when they are not on the map yet
a_tankhunt (u, v, w, sec, call)
{
	veh_ready (v);
	hurry (u);
	if (call && isdefined (level.fe_u[u]) && (!isdefined (level.fe_u[u].came) || isdefined (level.fe_u[u].coming) && level.fe_u[u].coming > 0))
	{
		level thread bring (u);
		for (i = 0; i < 400; i++)
		{
			wait (0.1);
			q = self men_of (u);
			for (k = 0; k < q.size; k++)
				q[k].fe_hunter = 1;
			if (q.size >= 2 || q.size && !level.fe_u[u].coming)
				break;
		}
	}
	// a tank that is still to come is waited for
	t = self ents (v);
	for (i = 0; i < 1200 && !t.size && !total_born (v); i++)
	{
		wait (0.1);
		t = self ents (v);
	}
	m = self order_men (u);
	if (!m.size || !t.size)
	{
		println ("FE TANKHUNT nobody ", m.size, " ", t.size);
		return;
	}
	tank = t[0];
	held = tank.fe_hold;
	tank.fe_hold = 1;
	tank brake (12);
	// the tank fights on, but its turret does not look at these men
	for (i = 0; i < m.size; i++)
		m[i].fe_hunter = 1;
	// the leader opens the hatch and fires inside
	for (i = 1; i < m.size; i++)
		if (isdefined (m[i].fe_lead) && !isdefined (m[0].fe_lead))
		{
			q = m[0];
			m[0] = m[i];
			m[i] = q;
		}
	n = m.size;
	if (n > 2)
		n = 2;
	for (i = 0; i < n; i++)
	{
		m[i] newtask();
		m[i].fe_busy = 1;
		m[i].fe_up = undefined;
		m[i].fe_run = undefined;
		m[i].fe_hunted = undefined;
		m[i].pacifist = true;
		m[i].fe_old = m[i].health;
		m[i].health = 500000;
		// the second one, or the only one, has the grenade
		m[i].fe_role = "gunguy";
		if (i == n - 1)
			m[i].fe_role = "grenadeguy";
		hunt_kit (m[i]);
	}
	hunt_near (tank, m, n);
	spot = undefined;
	if (tank_up (tank))
		spot = tank turret_still();
	hatch_still (tank);
	if (tank_up (tank))
	{
		org = hatch_org (tank);
		ang = hatch_ang (tank);
		for (i = 0; i < n; i++)
			if (isalive (m[i]))
				m[i] thread hunt_climb (tank, m[0], org, ang);
		for (k = 0; k < 400 && tank_up (tank); k++)
		{
			busy = 0;
			for (i = 0; i < n; i++)
				if (isalive (m[i]) && !isdefined (m[i].fe_up))
					busy++;
			if (!busy)
				break;
			wait (0.05);
		}
	}
	left = 0;
	for (i = 0; i < n; i++)
		if (isalive (m[i]))
			left++;
	if (left && tank_up (tank))
	{
		println ("FE TANKHUNT hatch ", left);
		tank thread hatch_open();
		for (i = 0; i < n; i++)
			if (isalive (m[i]))
				m[i] thread hunt_hit (org, ang);
		for (k = 0; k < 400 && tank_up (tank); k++)
		{
			busy = 0;
			for (i = 0; i < n; i++)
			{
				if (isalive (m[i]) && !isdefined (m[i].fe_hunted))
					busy++;
				// shots through the hatch: nobody inside fires any more
				if (isdefined (m[i]) && isdefined (m[i].fe_shotin) && !isdefined (tank.fe_quiet))
					tank tank_quiet();
			}
			if (!busy)
				break;
			wait (0.05);
		}
	}
	if (left && tank_up (tank))
	{
		if (!isdefined (tank.fe_quiet))
			tank tank_quiet();
		badplace_cylinder ("fe_hunt", sec + 1, tank.origin, 400, 400, "allies", "axis");
		for (i = 0; i < n; i++)
			if (isalive (m[i]))
				m[i] thread hunt_away (tank.origin, w);
		wait (sec);
		if (isdefined (tank))
			self a_kill (v);
		println ("FE TANKHUNT");
		wait (1);
	}
	else if (left)
	{
		// it blew up under them
		println ("FE TANKHUNT too late");
		for (i = 0; i < n; i++)
			if (isalive (m[i]) && (isdefined (m[i].fe_up) || isdefined (m[i].fe_run)))
			{
				m[i] notify ("fe_huntend");
				m[i] egg_gone();
				m[i] stopanimscripted();
				m[i].allowdeath = 1;
				m[i].deathanim = level.fe_anim["death_explosion_back13"];
				m[i] dodamage (m[i].health + 100, m[i].origin);
			}
	}
	else if (tank_up (tank))
	{
		// nobody is left to do it: the tank fights on
		println ("FE TANKHUNT lost");
		tank.fe_still = undefined;
		tank.fe_quiet = undefined;
		tank.fe_aimspot = undefined;
		tank clearturrettarget();
		tank.fe_hold = held;
		if (!held && !isdefined (tank.fe_parked))
			tank go_speed (0);
		if (isdefined (tank.fe_mgwant))
			tank mg_set (tank.fe_mgwant);
	}
	if (isdefined (spot))
		spot delete();
	for (i = 0; i < m.size; i++)
		if (isdefined (m[i]))
		{
			m[i].fe_hunter = undefined;
			m[i].fe_shotin = undefined;
		}
	for (i = 0; i < n; i++)
	{
		if (!isalive (m[i]))
			continue;
		m[i] notify ("fe_huntend");
		m[i] egg_gone();
		m[i].fe_bang = undefined;
		m[i].health = m[i].fe_old;
		if (w == "")
		{
			m[i] newtask();
			m[i] thread task (m[i].fe_unit);
		}
		else
		{
			m[i].fe_busy = undefined;
			if (!m[i].fe_unit.calm)
				m[i].pacifist = false;
		}
	}
}

tank_quiet()
{
	self.fe_quiet = 1;
	if (isdefined (self.mgturret))
		self maps\_tankgun::mgoff();
	println ("FE TANKHUNT guns silent");
}

// they run up to the tank while it goes on fighting: until one is near, nobody is left or nobody gets any farther
hunt_near (tank, m, n)
{
	for (i = 0; i < n; i++)
		if (isalive (m[i]) && tank_up (tank))
		{
			m[i] gait ("run");
			m[i].goalradius = 64;
			m[i] setgoalpos (tank hunt_spot (getstartorigin (hatch_org (tank), hatch_ang (tank), level.fe_anim["tigertank_runup_" + m[i].fe_role])));
			m[i].fe_was = m[i].origin;
		}
	idle = 0;
	for (k = 0; k < 120 && idle < 16 && tank_up (tank); k++)
	{
		wait (0.5);
		idle++;
		left = 0;
		for (i = 0; i < n; i++)
		{
			if (!isalive (m[i]))
				continue;
			left++;
			if (tank_up (tank) && distance (m[i].origin, tank.origin) < 500)
			{
				println ("FE TANKHUNT near ", k);
				return;
			}
			if (distance (m[i].origin, m[i].fe_was) > 10)
				idle = 0;
			m[i].fe_was = m[i].origin;
		}
		if (!left)
			return;
	}
	println ("FE TANKHUNT near no ", k);
}

tank_up (tank) { return isdefined (tank) && isdefined (tank.fe_v) && !tank.fe_v.lost && tank.health > 0; }

// the T-34 has no mark for its hatch: the place is measured from the turret
hatch_org (tank)
{
	if (tank.fe_v.mod != "t34")
		return tank gettagorigin ("tag_hatch");
	a = tank gettagangles ("tag_turret");
	f = anglestoforward (a);
	return (tank gettagorigin ("tag_turret")) + (f[0] * -12, f[1] * -12, 40);
}

hatch_ang (tank)
{
	if (tank.fe_v.mod != "t34")
		return tank gettagangles ("tag_hatch");
	return tank gettagangles ("tag_turret");
}

// until the tank stands and the turret rests
hatch_still (tank)
{
	old = (0, 0, 0);
	good = 0;
	for (k = 0; k < 80 && good < 4 && tank_up (tank); k++)
	{
		now = hatch_org (tank);
		if (distance (now, old) < 0.4)
			good++;
		else
			good = 0;
		old = now;
		wait (0.1);
	}
	println ("FE TANKHUNT still ", k);
}

// what the two carry, by their army
hunt_kit (g)
{
	g.fe_bang = "fe_snd_tommy";
	g.fe_egg = "xmodel/weapon_mk2fraggrenade";
	if (g.team == "axis")
	{
		g.fe_bang = "fe_snd_shot";
		g.fe_egg = "xmodel/weapon_nebelhandgrenate";
	}
	else if (g.weapon == "ppsh" || g.weapon == "mosin_nagant" || g.weapon == "mosin_nagant_sniper")
	{
		g.fe_bang = "fe_snd_ppsh";
		g.fe_egg = "xmodel/weapon_russian_handgrenade";
	}
	if (g.fe_role == "grenadeguy")
		g.fe_bang = undefined;
}

// to the tank and up; the first one waits on the turret for the second
// somebody stands in the way or the first order was lost: he is sent again
// with the turret to the front the climb may start inside the hull, where nobody can walk: beside it then
hunt_spot (p)
{
	v = self.fe_v;
	if (!isdefined (v))
		return p;
	d = p - self.origin;
	f = anglestoforward ((0, self.angles[1], 0));
	r = anglestoright ((0, self.angles[1], 0));
	a = d[0] * f[0] + d[1] * f[1];
	b = d[0] * r[0] + d[1] * r[1];
	front = v.front + 34 - a;
	back = v.back + 34 + a;
	right = v.half + 34 - b;
	left = v.half + 34 + b;
	if (front <= 0 || back <= 0 || right <= 0 || left <= 0)
		return p;
	if (front <= back && front <= right && front <= left)
		return p + maps\_utility::vectormultiply (f, front);
	if (back <= right && back <= left)
		return p - maps\_utility::vectormultiply (f, back);
	if (right <= left)
		return p + maps\_utility::vectormultiply (r, right);
	return p - maps\_utility::vectormultiply (r, left);
}

hunt_pace (from, goal)
{
	self endon ("death");
	self endon ("goal");
	self endon ("fe_huntend");
	idle = 0;
	tries = 0;
	at = goal;
	println ("FE TANKHUNT goal ", self.fe_role, " ", self.origin, " ", goal, " ", from);
	for (i = 0; i < 24; i++)
	{
		a = self.origin;
		wait (0.5);
		d = distance (a, self.origin) * 2;
		if (i < 6)
			println ("FE TANKHUNT pace ", self.fe_role, " ", d);
		idle++;
		if (d > 20)
			idle = 0;
		if (idle < 2 || isdefined (self.fe_run))
			continue;
		idle = 0;
		tries++;
		// no way to that very spot: a little farther from the tank there is one
		out = vectornormalize ((goal[0] - from[0], goal[1] - from[1], 0));
		at = goal + maps\_utility::vectormultiply (out, 30 * tries);
		println ("FE TANKHUNT stuck ", self.fe_role, " ", self.origin, " try ", tries, " ", at);
		self.goalradius = 24 + 12 * tries;
		self setgoalpos (at);
	}
}

hunt_climb (tank, first, org, ang)
{
	self endon ("death");
	self endon ("fe_huntend");
	run = level.fe_anim["tigertank_runup_" + self.fe_role];
	self.goalradius = 24;
	// they run, however near the tank is
	self gait ("run");
	self thread animscripts\shared::setincombat (20);
	goal = tank hunt_spot (getstartorigin (org, ang, run));
	self setgoalpos (goal);
	self thread hunt_pace (tank.origin, goal);
	self waittill_any_sec (12);
	if (first != self)
		for (k = 0; k < 160 && isalive (first) && !isdefined (first.fe_run); k++)
			wait (0.1);
	self.fe_run = 1;
	self animscripted ("huntdone", org, ang, run);
	self thread hear ("huntdone");
	self waittillmatch ("huntdone", "end");
	self.fe_up = 1;
	while (1)
	{
		self animscripted ("huntidle", org, ang, level.fe_anim["tigertank_waitloop_gunguy"]);
		self waittillmatch ("huntidle", "end");
	}
}

hunt_hit (org, ang)
{
	self notify ("fe_huntend");
	self endon ("death");
	self endon ("fe_huntend");
	self animscripted ("huntdone", org, ang, level.fe_anim["tigertank_hatchopencloseandrun_" + self.fe_role]);
	self thread hear ("huntdone");
	self waittillmatch ("huntdone", "end");
	self egg_gone();
	self.fe_hunted = 1;
}

#using_animtree ("panzerIV");
hatch_open()
{
	self endon ("death");
	self setflaggedanim ("fe_hatch", %tigertank_hatchopencloseandrun_hatch);
	self waittillmatch ("fe_hatch", "\"sound\"");
	self playsound ("fe_snd_hatch");
	println ("FE NOTE hatch");
}
#using_animtree ("generic_human");

hunt_away (org, w)
{
	self endon ("death");
	if (w != "" && isdefined (level.fe_wp[w]))
	{
		self thread walk (w, "", 0);
		return;
	}
	self.goalradius = 64;
	if (w != "")
	{
		self newtask();
		self setgoalpos (self place (w));
		return;
	}
	v = vectornormalize (self.origin - org);
	self setgoalpos (ground_at (self.origin + (v[0] * 500, v[1] * 500, 0)));
}

// ---- a figure of an original scene (wounded, dead, on the phone): moves, but does not think
// a wounded or dead man comes with the others of his tag
figure_tag (tag, id)
{
	level endon ("fe_fig" + id);
	level waittill ("fe_fig" + tag);
	level notify ("fe_fig" + id);
}

figure (f, org, yaw)
{
	if (f.start == "event")
	{
		if (isdefined (f.tag))
			for (i = 0; i < f.tag.size; i++)
				level thread figure_tag (f.tag[i], f.id);
		level waittill ("fe_fig" + f.id);
	}
	else
		wait (0.2 + f.delay);
	// a man who hangs is not brought down to the ground
	if (isdefined (f.sc_at))
		at = f.sc_at;
	else
		at = scene_ground (org);
	d = spawn ("script_model", at);
	d.angles = (0, yaw, 0);
	d [[level.fe_char[f.ai]]]();
	d [[f.tree]]();
	// these animations were made round a point of the original map: this brings them to the chosen place
	o = d.origin + f.sc_shift;
	at = getstartorigin (o, d.angles, level.fe_anim[f.sc_loop[0]]);
	println ("FE FIGURE ", f.sc_loop[0], " ", at - d.origin);
	if (isdefined (f.sc_chute))
	{
		p = spawn ("script_model", o);
		p setmodel (f.sc_chute);
		p.angles = d.angles;
		p thread chute_hang (f.sc_chute, o, d.angles);
		scene_table (f.id, true);
	}
	// the animation of a man who hangs turns him: every round begins from the first direction
	ang = d.angles;
	k = 0;
	while (isdefined (d))
	{
		d animscripted ("figdone", o, ang, level.fe_anim[f.sc_loop[k]]);
		if (f.dead)
			return;
		wait (0.05);
		d waittillmatch ("figdone", "end");
		k++;
		if (k >= f.sc_loop.size)
			k = 0;
	}
}

// ---- a pane that breaks when it is shot, blown up or hit by a grenade
glass_pane()
{
	list = getentarray (self.target, "targetname");
	d = level.fe_glass[self.target];
	self enablegrenadetouchdamage();
	// a solid pane is a wall to the men: they neither see nor shoot through it
	clip = false;
	for (i = 0; i < list.size; i++)
		if (isdefined (list[i].script_noteworthy) && list[i].script_noteworthy == "fe_paneclip")
			clip = true;
	for (i = 0; i < list.size; i++)
		if (list[i].classname == "script_brushmodel")
		{
			list[i] disablegrenadebounce();
			if (clip && !(isdefined (list[i].script_noteworthy) && list[i].script_noteworthy == "fe_paneclip"))
				list[i] notsolid();
		}
	self thread hit_by ("damage");
	for (i = 0; i < list.size; i++)
		if (clip && list[i].classname == "script_brushmodel")
		{
			self thread glass_muzzle (list[i].origin, d);
			break;
		}
	self waittill ("fe_hit");
	a = (0, d[1], 0);
	r = anglestoright (a);
	f = anglestoforward (a);
	for (i = 0; i < list.size; i++)
	{
		if (list[i].classname != "script_brushmodel")
			continue;
		if (isdefined (list[i].script_noteworthy) && list[i].script_noteworthy == "fe_paneclip")
		{
			list[i] connectpaths();
			list[i] notsolid();
			continue;
		}
		o = list[i].origin;
		for (x = 12 - d[0] / 2; x < d[0] / 2; x = x + 24)
			for (z = 12; z < d[2]; z = z + 24)
				playfx (level._effect["fe_glass"], (o[0] + f[0] * x, o[1] + f[1] * x, o[2] + z), r);
		list[i] hide();
		list[i] notsolid();
	}
	println ("FE GLASS");
	wait (0.1);
	self delete();
}

// a man who shoots from a window has his gun in front of the pane, so his bullets never touch it: he knocks it out
glass_muzzle (org, d)
{
	self endon ("fe_hit");
	wait (randomfloat (0.5));
	while (1)
	{
		wait (0.4);
		ai = getaiarray ("axis", "allies");
		for (i = 0; i < ai.size; i++)
		{
			v = ai[i].origin - org;
			if (v[2] > 20 || v[2] < 0 - 70 || v[0] * v[0] + v[1] * v[1] > (d[0] / 2 + 34) * (d[0] / 2 + 34))
				continue;
			if (isalive (ai[i]) && isdefined (ai[i].enemy) && ai[i] cansee (ai[i].enemy))
			{
				wait (0.2 + randomfloat (0.3));
				self notify ("fe_hit");
				return;
			}
		}
	}
}

// the look script of the game stumbles over a target that dies or is deleted, so men look at a point that travels with it
gaze (who, sec)
{
	o = spawn ("script_origin", who.origin);
	h = 60;
	if (who.classname == "script_origin")
		h = 0;
	o.origin = who.origin + (0, 0, h);
	self animscripts\shared::lookatentity (o, sec, "alert");
	level thread gaze_go (o, who, sec + 4, h);
}

gaze_go (o, who, sec, h)
{
	for (t = 0; t < sec; t = t + 0.1)
	{
		if (isdefined (who))
			o.origin = who.origin + (0, 0, h);
		wait (0.1);
	}
	o delete();
}

// ---------------------------------------------------------------------------- parts of walls that break
brks()
{
	for (i = 0; i < level.fe_brkids.size; i++)
		level thread brk (level.fe_brkids[i]);
}

brk (id)
{
	s = level.fe_brk[id];
	s.lost = 0;
	s.n = 0;
	s.at = -9999;
	// broken before the mission begins: only what hung in it is taken away
	if (isdefined (s.pre))
	{
		s.lost = 1;
		level.fe_pulse["brkdown" + id] = 1;
		wait (0.15);
		brk_leaves (s, (0, 0, 0));
		panes = getentarray ("fe_glass", "targetname");
		for (i = 0; i < panes.size; i++)
			if (brk_holds (s, panes[i] getorigin(), -20, 20))
				panes[i] delete();
		return;
	}
	list = things_of (id);
	for (i = 0; i < list.size; i++)
		if (!isdefined (list[i].script_noteworthy) || list[i].script_noteworthy != "fe_floor")
			list[i] disconnectpaths();
	t = getent ("fe_brkhit_" + id, "targetname");
	if (!isdefined (t))
		return;
	s.trig = t;
	t enablegrenadetouchdamage();
	t thread gun_blast (s);
	while (!s.lost)
	{
		t waittill ("damage", n, by);
		level thread brk_told (id, t, n, by);
	}
}

// "trigger" comes only for explosions, "damage" for bullets too
brk_told (id, t, n, by)
{
	from = undefined;
	if (isdefined (by) && isdefined (by.origin))
		from = by.origin;
	kind = "bullet";
	wait (0.05);
	if (!isdefined (t) || level.fe_brk[id].lost)
		return;
	if (isdefined (t.fe_blast) && gettime() - t.fe_blast <= 120)
		kind = gun_what (by, n);
	brk_hit (id, kind, from, 0);
}

brk_hit (id, kind, from, force)
{
	s = level.fe_brk[id];
	if (s.lost)
		return;
	if (!force && s.by != "none")
	{
		if (kind == "bullet" && s.by != "all")
			return;
		if (kind == "blast" && s.by == "heavy")
			return;
	}
	if (kind == "bullet" && s.by == "all")
	{
		s.n++;
		if (s.n < s.hits)
			return;
		s.n = 0;
	}
	if (gettime() - s.at > 1200)
	{
		s.at = gettime();
		println ("FE BRK hit ", id, " ", kind);
		pulse ("brkhit" + id);
	}
	// a shot that was ordered at this very place breaks it whatever is set for chance hits
	if (!force && (s.stay || s.by == "none"))
		return;
	brk_down (id, from);
}

brk_boom (org, r, dmg, kind)
{
	for (i = 0; i < level.fe_brkids.size; i++)
	{
		s = level.fe_brk[level.fe_brkids[i]];
		near = distance (org, s.org) < r * 0.7 + s.w * 0.5;
		for (k = 0; k < s.more.size; k++)
			if (distance (org, s.more[k].org) < r * 0.7 + s.more[k].w * 0.5)
				near = true;
		if (dmg >= 60 && near)
			level thread brk_hit (level.fe_brkids[i], kind, org, 0);
	}
}

brk_down (id, from)
{
	s = level.fe_brk[id];
	if (s.lost)
		return;
	s.lost = 1;
	list = things_of (id);
	println ("FE BRK down ", id, " ", list.size);
	pulse ("brkdown" + id);
	fell = false;
	out = brk_way (s, from);
	if (s.dust)
	{
		playfx (level._effect["fe_dust"], s.org);
		for (i = 0; i < s.more.size; i++)
			playfx (level._effect["fe_dust"], s.more[i].org);
		o = spawn ("script_origin", s.org);
		o playsound ("fe_snd_fall");
		o thread late_remove();
		earthquake (0.25, 0.8, s.org, 700);
	}
	for (i = 0; i < list.size; i++)
	{
		list[i] notsolid();
		if (isdefined (list[i].script_noteworthy) && list[i].script_noteworthy == "fe_floor")
		{
			level.fe_holes[level.fe_holes.size] = list[i].origin;
			fell = true;
			list[i] thread brk_board();
			continue;
		}
		list[i] connectpaths();
		// nobody stands on a hole in the roof
		if (s.flat)
		{
			level.fe_holes[level.fe_holes.size] = list[i].origin;
			fell = true;
			list[i] thread brk_piece ((0, 0, 0), "fall");
			continue;
		}
		way = out;
		near = distance (list[i].origin, s.org) - s.w;
		for (k = 0; k < s.more.size; k++)
			if (distance (list[i].origin, s.more[k].org) - s.more[k].w < near)
			{
				near = distance (list[i].origin, s.more[k].org) - s.more[k].w;
				way = brk_way (s.more[k], from);
			}
		list[i] thread brk_piece (way, s.how);
	}
	if (fell)
		level thread brk_men();
	brk_leaves (s, out);
	heap = getentarray ("fe_" + id + "_r", "targetname");
	for (i = 0; i < heap.size; i++)
		heap[i] show();
	level thread brk_fallen (id, s.dust);
	if (isdefined (s.trig))
		s.trig delete();
}

// a part of the floor behind the wall gives way a moment later
brk_board()
{
	wait (randomfloat (0.35));
	self rotatevelocity ((randomint (120) - 60, randomint (60) - 30, randomint (120) - 60), 1.2);
	self movegravity ((randomint (40) - 20, randomint (40) - 20, 0), 1.2);
	wait (0.55);
	self hide();
}

// did the floor at this place break away
over_hole (p)
{
	for (i = 0; i < level.fe_holes.size; i++)
	{
		d = p - level.fe_holes[i];
		if (d[2] > -20 && d[2] < 40 && d[0] * d[0] + d[1] * d[1] < 900)
			return true;
	}
	return false;
}

// who stands or walks where the floor was comes down, and nobody keeps his place there
brk_men()
{
	if (isdefined (level.fe_holewatch))
		return;
	level.fe_holewatch = 1;
	wait (0.1);
	while (1)
	{
		men = getaiarray ("axis", "allies");
		for (i = 0; i < men.size; i++)
		{
			if (!isalive (men[i]) || isdefined (men[i].fe_drops) || !over_hole (men[i].origin))
				continue;
			t = bullettrace (men[i].origin + (0, 0, 10), men[i].origin - (0, 0, 500), false, men[i]);
			if (men[i].origin[2] - t["position"][2] > 30)
				men[i] thread brk_drop (t["position"]);
		}
		wait (0.25);
	}
}

brk_drop (to)
{
	self.fe_drops = 1;
	println ("FE BRK falls ", self.fe, " ", self.origin[2] - to[2]);
	m = spawn ("script_origin", self.origin);
	self linkto (m);
	t = 0.3 + (self.origin[2] - to[2]) / 500;
	m moveto (to + (0, 0, 1), t, t, 0);
	wait (t + 0.1);
	if (isalive (self))
	{
		self unlink();
		self teleport (to + (0, 0, 1));
		// his place is gone: one without another order stays below, a defender of the house looks for a new one
		if (isdefined (self.fe_post) && over_hole (self.fe_post.org))
			self.fe_post.dark = 1;
		else if (!isdefined (self.fe_did))
			self setgoalpos (self.origin);
	}
	m delete();
	wait (1);
	if (isdefined (self))
		self.fe_drops = undefined;
}

// boards of the broken floor come to lie below
brk_fallen (id, dust)
{
	list = getentarray ("fe_" + id + "_f", "targetname");
	if (!list.size)
		return;
	wait (0.6);
	println ("FE BRK floor ", id, " ", list.size);
	for (i = 0; i < list.size; i++)
	{
		list[i] show();
		if (dust)
			playfx (level._effect["fe_dust"], list[i].origin);
	}
}

// where the pieces of this wall fly: away from the shot
brk_way (s, from)
{
	side = -1;
	if (isdefined (from) && s.n0[0] * (from[0] - s.org[0]) + s.n0[1] * (from[1] - s.org[1]) < 0)
		side = 1;
	return (s.n0[0] * side, s.n0[1] * side, 0);
}

// is something that reaches from lo to hi above p inside the part that breaks, on any of its walls
brk_holds (s, p, lo, hi)
{
	if (brk_in (s, p, lo, hi))
		return true;
	for (m = 0; m < s.more.size; m++)
		if (brk_in (s.more[m], p, lo, hi))
			return true;
	return false;
}

brk_in (s, p, lo, hi)
{
	if (s.flat)
		return false;
	d = p - s.org;
	side = d[1] * s.n0[0] - d[0] * s.n0[1];
	deep = d[0] * s.n0[0] + d[1] * s.n0[1];
	if (side > s.w + 6 || side < -6 - s.w || deep > 48 || deep < -48)
		return false;
	return d[2] + hi > 8 - s.h && d[2] + lo < s.h - 8;
}

// shutters and doors in the part that breaks go with it
brk_leaves (s, out)
{
	for (i = 0; i < level.fe_winids.size; i++)
	{
		w = level.fe_win[level.fe_winids[i]];
		if (isdefined (w.gone) || !isdefined (w.leaf) || !brk_holds (s, w.org, -20, 20))
			continue;
		w.gone = 1;
		w.open = 1;
		println ("FE BRK shutters ", level.fe_winids[i], " ", w.leaf.size);
		for (k = 0; k < w.leaf.size; k++)
		{
			w.leaf[k] notsolid();
			w.leaf[k] thread brk_piece (out, s.how);
		}
		w shut_lid (1);
		for (k = 0; k < level.fe_hidguns.size; k++)
			if (isdefined (level.fe_gunwin[level.fe_hidguns[k]]) && (level.fe_gunwin[level.fe_hidguns[k]] == level.fe_winids[i] || level.fe_gunwin[level.fe_hidguns[k]] == w.house))
				gun_show (level.fe_hidguns[k]);
	}
	list = getentarray ("fe_door", "script_noteworthy");
	for (i = 0; i < list.size; i++)
	{
		if (isdefined (list[i].fe_gone))
			continue;
		at = list[i] getorigin();
		if (isdefined (list[i].target) && isdefined (level.fe_door[list[i].target]))
			at = level.fe_door[list[i].target].org;
		if (!brk_holds (s, at, 10, 80))
			continue;
		println ("FE BRK door ", at);
		list[i].fe_gone = 1;
		list[i].fe_open = 1;
		list[i] notsolid();
		list[i] connectpaths();
		list[i] thread brk_piece (out, s.how);
	}
}

brk_piece (out, how)
{
	if (how == "gone")
	{
		self hide();
		return;
	}
	k = 90 + randomint (190);
	up = 40 + randomint (170);
	if (how == "fall")
	{
		k = 10 + randomint (40);
		up = 0;
	}
	self rotatevelocity ((randomint (360) - 180, randomint (240) - 120, randomint (360) - 180), 1.6);
	self movegravity ((out[0] * k + randomint (70) - 35, out[1] * k + randomint (70) - 35, up), 1.6);
	wait (1.1 + randomfloat (0.4));
	self hide();
}

brk_driven (s, p)
{
	if (s.flat)
		return false;
	d = p - s.org;
	return positive (d[0] * s.n0[0] + d[1] * s.n0[1]) < 60 && positive (d[1] * s.n0[0] - d[0] * s.n0[1]) < s.w + 60 && positive (d[2]) < s.h + 90;
}

// a vehicle that drives through it
brk_drive()
{
	self endon ("death");
	while (1)
	{
		wait (0.05);
		if (self getspeedmph() < 2)
			continue;
		f = anglestoforward (self.angles);
		p = self.origin + maps\_utility::vectormultiply (f, 95);
		for (i = 0; i < level.fe_brkids.size; i++)
		{
			s = level.fe_brk[level.fe_brkids[i]];
			if (!s.veh || s.lost)
				continue;
			into = brk_driven (s, p);
			for (k = 0; k < s.more.size; k++)
				if (brk_driven (s.more[k], p))
					into = true;
			if (into)
				brk_hit (level.fe_brkids[i], "tank", self.origin, 1);
		}
	}
}

e_smashed (ev, o, how) { return fresh (ev, "brk" + how + o); }

a_smash (o)
{
	if (isdefined (level.fe_brk[o]))
		brk_down (o, undefined);
}

// ---------------------------------------------------------------------------- sieges: men come from chosen points until a number of them has fallen, a time is over or an objective is done
a_siege (id)
{
	s = level.fe_siege[id];
	u = level.fe_u[id];
	if (!isdefined (s) || !isdefined (u) || isdefined (s.on))
		return;
	s.on = 1;
	s.lost = undefined;
	s.stop = undefined;
	s.fed = undefined;
	s.called = undefined;
	s.n = 0;
	s.dead = 0;
	level.fe_runs++;
	s.run = level.fe_runs;
	s.old = u.guys.size;
	u.due = 1;
	println ("FE SIEGE start ", id, " ", s.goal, " ", s.end, " ", gettime());
	pulse ("siegeon" + id);
	if (s.o > 0)
	{
		level notify ("fe_obj" + s.o);
		at = level.fe_org[id];
		if (s.goal == "place" || s.to != "")
			at = s.org;
		objective_add (s.o, "active", level.fe_full[s.text], at);
		objective_current (s.o);
		level.fe_objis[s.o] = "open";
		level.player playsound ("fe_snd_note");
		if (s.left)
			level thread siege_count (s, u);
	}
	if (isdefined (s.covplan))
		level thread siege_cover (s);
	level thread siege_feed (s, u);
	if (s.cars.size)
		level thread siege_cars (s, u);
	level thread siege_doors (s, u);
	if (s.goal == "place" && s.take > 0)
		level thread siege_watch (s, u);
	t0 = gettime();
	while (!isdefined (s.lost))
	{
		wait (0.25);
		if (isdefined (s.called))
			break;
		alive = siege_men (s, u).size;
		fell = s.n - alive + s.carn - cars_left (s, true);
		if (fell > s.dead)
			s.dead = fell;
		alive += cars_left (s, s.end == "count");
		if (s.end == "count")
		{
			if (isdefined (s.fed) && !alive)
				break;
			continue;
		}
		if (s.end == "time" && gettime() - t0 < s.sec * 1000)
			continue;
		if (s.end == "obj" && !(isdefined (level.fe_objis[s.obj]) && level.fe_objis[s.obj] == "done"))
			continue;
		if (s.end == "call")
			continue;
		s.stop = 1;
		if (!s.clean || isdefined (s.fed) && !alive)
			break;
	}
	s.stop = 1;
	s.on = undefined;
	u.due = 0;
	how = "won";
	if (isdefined (s.lost))
		how = "lost";
	else if (isdefined (s.called) && s.called == "off")
		how = "off";
	println ("FE SIEGE ", how, " ", id, " came ", s.n, " ", gettime());
	if (how == "off")
		return;
	if (s.o > 0)
	{
		// the last one fell between two looks at the number
		if (how == "won" && s.left)
		{
			objective_string (s.o, level.fe_full[s.text], 0);
			println ("FE SIEGE left 0 ", id);
		}
		if (how == "won")
			a_objdone (s.o);
		else
			a_objfail (s.o);
	}
	pulse ("siege" + how + id);
	if (how == "lost" && s.lose)
		a_lose (s.ltext);
}

a_siegestop (id, how)
{
	s = level.fe_siege[id];
	if (isdefined (s) && isdefined (s.on))
		s.called = how;
}

// a stage of the defence: so many have fallen, or are left of all who come. Once in every run of it
e_siegeleft (ev, o, how, n)
{
	s = level.fe_siege[o];
	if (!isdefined (s) || !isdefined (s.run) || !isdefined (s.dead) || !s.dead)
		return false;
	if (isdefined (level.fe_stage[ev]) && level.fe_stage[ev] == s.run)
		return false;
	if (how == "left")
	{
		if (s.end != "count" || s.total - s.dead > n)
			return false;
	}
	else if (s.dead < n)
		return false;
	level.fe_stage[ev] = s.run;
	println ("FE SIEGE stage ", o, " ", how, " ", n, " dead ", s.dead, " ", gettime());
	return true;
}

e_siegeon (ev, o) { return fresh (ev, "siegeon" + o); }
e_siegewon (ev, o) { return fresh (ev, "siegewon" + o); }
e_siegelost (ev, o) { return fresh (ev, "siegelost" + o); }

// those of this siege who live
siege_men (s, u)
{
	out = [];
	for (i = s.old; i < u.guys.size; i++)
		if (isalive (u.guys[i]))
			out[out.size] = u.guys[i];
	return out;
}

// what a vehicle of the defence still counts: its men, or one for a tank
car_left (c)
{
	v = level.fe_v[c.id];
	if (!isdefined (v.came) || !isdefined (v.ready) && !v.lost)
		return c.n;
	if (!c.men)
		return !v.lost;
	u = level.fe_u[c.id + "_c"];
	n = 0;
	for (i = 0; i < u.guys.size; i++)
		if (isalive (u.guys[i]))
			n++;
	if (n > c.n)
		n = c.n;
	return n;
}

// all: also those that have not been called yet
cars_left (s, all)
{
	n = 0;
	for (i = 0; i < s.cars.size; i++)
		if (all || isdefined (level.fe_v[s.cars[i].id].came))
			n += car_left (s.cars[i]);
	return n;
}

// men who came by truck and are on their feet now
siege_out (s, out)
{
	for (i = 0; i < s.cars.size; i++)
	{
		if (!s.cars[i].men)
			continue;
		g = level.fe_u[s.cars[i].id + "_c"].guys;
		for (k = 0; k < g.size; k++)
			if (isalive (g[k]) && isdefined (g[k].fe_out))
				out[out.size] = g[k];
	}
	return out;
}

// vehicles come when enough have fallen, at the latest when nobody else is left; their men then want what the others want
siege_cars (s, u)
{
	while (isdefined (s.on))
	{
		for (i = 0; i < s.cars.size; i++)
		{
			c = s.cars[i];
			v = level.fe_v[c.id];
			if (!isdefined (v.came))
			{
				if (isdefined (s.stop) || s.dead < c.at && !(isdefined (s.fed) && !siege_men (s, u).size && !cars_left (s, false)))
					continue;
				println ("FE SIEGE car ", c.id, " counts ", c.n, " dead ", s.dead);
				level thread veh_spawn (v);
				wait (0.1);
				continue;
			}
			if (!c.men || !isdefined (v.ready) || v.lost || !isdefined (v.ent))
				continue;
			// at the end of its way the men get out, also when nobody told them to
			if (v.ent getspeedmph() > 2)
			{
				c.drove = 1;
				c.still = 0;
			}
			else
				c.still++;
			if (c.still == 12 && isdefined (c.drove) || c.still == 40)
				level thread a_unload (c.id);
			if (v.crewwp != "" || v.crewdo != "fight" || isdefined (v.ent.fe_crewjob))
				continue;
			g = level.fe_u[c.id + "_c"].guys;
			for (k = 0; k < g.size; k++)
				if (isalive (g[k]) && isdefined (g[k].fe_out) && !isdefined (g[k].fe_joined))
				{
					g[k].fe_joined = 1;
					g[k].fe_hoptried = 1;
					g[k] newtask();
					g[k] thread siege_man (s);
				}
		}
		wait (0.25);
	}
}

// every man is of a random type and comes from a random point the player does not see
siege_feed (s, u)
{
	last = -1;
	while (!isdefined (s.stop) && !isdefined (s.lost) && !isdefined (s.called))
	{
		if (s.end == "count" && s.n >= s.total - s.carn)
			break;
		if (siege_men (s, u).size + cars_left (s, false) >= s.alive)
		{
			wait (0.25);
			continue;
		}
		sp = u next_sp();
		old = u.guys.size;
		u.coming = 1;
		if (isdefined (u.quiet))
			u quiet_one (sp);
		else
		{
			k = randomint (s.from.size);
			if (k == last)
				k = (k + 1) % s.from.size;
			last = k;
			home = sp.origin;
			for (i = 0; i < 20 && !roomy (level.fe_org[s.from[k]]); i++)
				wait (0.25);
			sp.origin = level.fe_org[s.from[k]] + (0, 0, 4);
			u spawn_one (sp);
			sp.origin = home;
		}
		u.coming = 0;
		if (u.guys.size > old)
		{
			s.n++;
			println ("FE SIEGE man ", s.n, " ", u.guys[old].weapon, " ", u.guys[old].origin);
		}
		else
			wait (1);
		wait (s.gap * (0.7 + randomfloat (0.6)));
	}
	s.fed = 1;
}

// our men take the cover points chosen for this defence, also those who still sit in a truck
siege_cover (s)
{
	for (t = 0; t < 240 && isdefined (s.on); t++)
	{
		if (level free_men (s.covwho).size)
		{
			println ("FE SIEGE cover ", s.covwho);
			level a_cover (s.covwho, s.covplan, s.cov, 0);
			return;
		}
		wait (0.25);
	}
}

// on his way he jumps the wall at the nearest of the chosen places
siege_hop (s)
{
	best = undefined;
	far = 1000000;
	for (i = 0; i < s.hops.size; i++)
	{
		if (!isdefined (level.fe_climb[s.hops[i]]))
			continue;
		c = level.fe_climb[s.hops[i]];
		to = s.org;
		if (s.goal == "player")
			to = level.player.origin;
		// only a wall between him and where he is going
		c = climb_side (c, self.origin, to);
		if (!isdefined (c))
			continue;
		// a place he shares with fewer others looks nearer
		if (!isdefined (c.fe_wait))
			c.fe_wait = 0;
		d = distance (self.origin, c.org);
		// a wall far off his way is left to the others
		if (d + distance (c.org, to) > distance (self.origin, to) * 1.35 + 600)
			continue;
		d = d + c.fe_wait * 250;
		if (d < far)
		{
			far = d;
			best = c;
		}
	}
	if (isdefined (best))
		self siege_jump (best);
}

// to the wall and over it
siege_jump (best)
{
	best.fe_wait++;
	self.fe_siegehop = 1;
	self thread siege_hopleft (best);
	self.goalradius = 24;
	self setgoalpos (best.org);
	near = 110;
	last = gettime();
	old = distance (self.origin, best.org);
	// as long as he comes nearer he is on his way; stuck for eight seconds he goes round like the others
	while (distance (self.origin, best.org) > near && gettime() - last < 8000)
	{
		wait (0.2);
		d = distance (self.origin, best.org);
		if (d < old - 20)
		{
			old = d;
			last = gettime();
		}
	}
	if (distance (self.origin, best.org) > near)
	{
		println ("FE SIEGE nohop ", self.fe, " ", distance (self.origin, best.org));
		self.fe_siegehop = undefined;
		self notify ("fe_hopover");
		return;
	}
	q = spawnstruct();
	q.gap = 0;
	q.next = 0;
	self.fe_siegehop = 1;
	self.fe_hoplost = undefined;
	self hop_one (best, "task", "", 0, q, 0);
	self.fe_siegehop = undefined;
	self notify ("fe_hopover");
	if (isdefined (self.fe_hoplost))
		return;
	self.fe_hopped = 1;
	println ("FE SIEGE hopped ", self.fe, " ", self.origin);
}

// the climb as seen from where he stands: nothing when both are on the same side of the wall or it is jumped the other way only
climb_side (c, from, to)
{
	f = anglestoforward ((0, c.yaw, 0));
	m = c.org + (f[0] * c.fwd * 0.5, f[1] * c.fwd * 0.5, 0);
	a = (from[0] - m[0]) * f[0] + (from[1] - m[1]) * f[1];
	b = (to[0] - m[0]) * f[0] + (to[1] - m[1]) * f[1];
	if (a < 0 && b > 0)
		return c;
	if (a <= 0 || b >= 0 || !c.both || c.dz != 0)
		return undefined;
	if (!isdefined (c.rev))
	{
		r = spawnstruct();
		r.org = c.org + (f[0] * c.fwd, f[1] * c.fwd, 0);
		r.yaw = c.yaw + 180;
		r.fwd = c.fwd;
		r.dz = c.dz;
		r.how = c.how;
		r.top = c.top;
		r.both = 1;
		c.rev = r;
	}
	return c.rev;
}
siege_hopleft (c)
{
	self waittill_any_fe ("death", "fe_hopover", "fe_newtask");
	c.fe_wait--;
}

waittill_any_fe (a, b, c)
{
	q = spawnstruct();
	self thread any_note (q, a);
	self thread any_note (q, b);
	self thread any_note (q, c);
	q waittill ("done");
}

any_note (q, n)
{
	q endon ("done");
	self waittill (n);
	q notify ("done");
}

// Who came in behind a wall may have no other way to the fight: a yard shut on all sides. When he stands about and sees nobody he goes
// over it the way the climb is drawn, whatever side the player is on, and tries until he is over
siege_shut (s)
{
	self endon ("death");
	tries = 0;
	still = 0;
	busy = 0;
	old = self.origin;
	while (isdefined (s.on) && !isdefined (self.fe_hopped))
	{
		wait (1);
		if (isdefined (self.fe_siegehop))
		{
			// an order in the middle of the jump may have left the mark
			busy++;
			if (busy > 45)
				self.fe_siegehop = undefined;
			continue;
		}
		busy = 0;
		if (distance (self.origin, old) > 40 || (isdefined (self.enemy) && isalive (self.enemy) && self cansee (self.enemy)))
		{
			still = 0;
			old = self.origin;
			continue;
		}
		still++;
		if (still < 5)
			continue;
		still = 0;
		best = undefined;
		far = 700;
		for (i = 0; i < s.hops.size; i++)
		{
			c = level.fe_climb[s.hops[i]];
			if (!isdefined (c))
				continue;
			f = anglestoforward ((0, c.yaw, 0));
			if ((self.origin[0] - c.org[0]) * f[0] + (self.origin[1] - c.org[1]) * f[1] > c.fwd * 0.5)
				c = climb_side (c, self.origin, level.player.origin);
			if (!isdefined (c) || distance (self.origin, c.org) >= far)
				continue;
			t = bullettrace (self.origin + (0, 0, 40), c.org + (0, 0, 40), false, undefined);
			if (t["fraction"] < 0.97)
				continue;
			far = distance (self.origin, c.org);
			best = c;
		}
		if (!isdefined (best))
			continue;
		tries++;
		println ("FE SIEGE shut in ", self.fe, " ", tries, " ", far);
		self newtask();
		// the way to the wall does not work either: as soon as nobody looks he stands at it
		if (tries > 1 && !isdefined (best.busy) && !man_seen (self.origin) && !man_seen (best.org) && roomy (best.org))
			self teleport (best.org + (0, 0, 2), (0, best.yaw, 0));
		if (!isdefined (best.fe_wait))
			best.fe_wait = 0;
		self siege_jump (best);
		self thread siege_man (s);
		old = self.origin;
	}
}

siege_man (s)
{
	self endon ("death");
	self endon ("fe_newtask");
	if (s.hops.size && !isdefined (self.fe_hoptried) && !isdefined (self.fe_shutwatch))
	{
		self.fe_shutwatch = 1;
		self thread siege_shut (s);
	}
	if (s.hops.size && !isdefined (self.fe_hoptried) && randomint (100) < s.hopn)
	{
		self.fe_hoptried = 1;
		self siege_hop (s);
	}
	if (s.goal == "player")
	{
		self.favoriteenemy = level.player;
		self hunt ("@player");
		return;
	}
	if (s.goal == "allies")
	{
		while (1)
		{
			foe = siege_foe (s, self);
			self.goalradius = 380;
			if (isdefined (foe))
			{
				self.favoriteenemy = foe;
				self setgoalpos (foe.origin);
			}
			else
				self setgoalpos (level.player.origin);
			wait (4 + randomfloat (3));
		}
	}
	// first he fights his way up to it, then he goes in
	self.goalradius = s.r + 260;
	self setgoalpos (s.org);
	for (i = 0; i < 100 && distance (self.origin, s.org) > s.r + 300; i++)
		wait (0.25);
	wait (3 + randomfloat (7));
	while (1)
	{
		p = s.org;
		if (s.pts.size)
			p = s.pts[randomint (s.pts.size)];
		self.goalradius = 70;
		self setgoalpos (p);
		wait (12 + randomfloat (8));
	}
}

siege_foe (s, me)
{
	other = "allies";
	if (me.team == "allies")
		other = "axis";
	men = getaiarray (other);
	best = undefined;
	bd = 999999;
	for (i = 0; i < men.size; i++)
	{
		d = distance (men[i].origin, me.origin);
		if (isdefined (s.zone) && !inside (men[i].origin, s.zone))
			d += 6000;
		if (d < bd)
		{
			bd = d;
			best = men[i];
		}
	}
	return best;
}

// more of them inside than of the others, long enough: the place is lost
siege_watch (s, u)
{
	held = 0;
	told = -99999;
	while (isdefined (s.on) && !isdefined (s.stop))
	{
		wait (0.5);
		men = siege_out (s, siege_men (s, u));
		in = 0;
		for (i = 0; i < men.size; i++)
			if (inside (men[i].origin, s.zone))
				in++;
		def = 0;
		other = "allies";
		if (u.team == "allies")
			other = "axis";
		else if (inside (level.player.origin, s.zone))
			def++;
		foe = getaiarray (other);
		for (i = 0; i < foe.size; i++)
			if (inside (foe[i].origin, s.zone))
				def++;
		if (in >= s.takers && in > def)
		{
			held += 0.5;
			if (gettime() - told > 12000 && s.warn != "")
			{
				told = gettime();
				iprintlnbold (level.fe_full[s.warn]);
				println ("FE SIEGE holding ", in, " against ", def);
			}
		}
		else if (held > 0)
			held -= 0.5;
		if (held >= s.take)
		{
			println ("FE SIEGE taken ", in, " against ", def);
			s.lost = 1;
			return;
		}
	}
}

// the way into the house: shut doors are pushed open by whoever gets there, locked ones are broken in
siege_doors (s, u)
{
	if (s.goal != "place" || s.to == "")
		return;
	list = door_list (s.to);
	way = [];
	hard = [];
	for (i = 0; i < list.size; i++)
	{
		k = list[i] door_kind();
		if (k == "bomb" || !isdefined (list[i].target) || !isdefined (level.fe_door[list[i].target]))
			continue;
		if (isdefined (list[i].fe_gone) || isdefined (list[i].fe_open) && list[i].fe_open)
			continue;
		list[i] connectpaths();
		if (k == "locked")
			hard[hard.size] = list[i];
		else
			way[way.size] = list[i];
	}
	if (!way.size && !hard.size)
		return;
	while (isdefined (s.on))
	{
		wait (0.05);
		men = getaiarray ("axis", "allies");
		for (i = 0; i < men.size; i++)
			men[i] door_ahead (way);
		men = siege_out (s, siege_men (s, u));
		for (k = 0; k < hard.size; k++)
		{
			if (isdefined (hard[k].fe_gone) || isdefined (hard[k].fe_open) && hard[k].fe_open)
				continue;
			for (i = 0; i < men.size; i++)
				if (distance (men[i].origin, level.fe_door[hard[k].target].org) < 75)
				{
					println ("FE SIEGE door broken");
					hard[k] thread door_kicked (men[i].origin);
					break;
				}
		}
	}
	for (k = 0; k < hard.size; k++)
		way[way.size] = hard[k];
	for (k = 0; k < way.size; k++)
		if (!isdefined (way[k].fe_gone) && !(isdefined (way[k].fe_open) && way[k].fe_open))
			way[k] disconnectpaths();
}

// how many are still to fall, behind the text of the objective
siege_count (s, u)
{
	old = -1;
	while (isdefined (s.on))
	{
		n = s.total - s.carn - s.n + siege_men (s, u).size + cars_left (s, true);
		if (n != old)
			objective_string (s.o, level.fe_full[s.text], n);
		old = n;
		wait (0.5);
	}
}
