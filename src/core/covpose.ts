/** How a man uses a cover: the clip in which he hides and the one in which he fires. A man at the left end of a wall uses the clips the game calls “right”. */
export interface CovPose { hide?: { an: string; yaw: number }; aim: { an: string; yaw: number; side?: number } }
const S = (hide: string, aim: string): CovPose => ({ hide: { an: hide, yaw: 0 }, aim: { an: aim, yaw: 0 } })
export const COVPOSES: Record<string, CovPose> = {
  left: S('cornerb_stand_alert_idle_right', 'cornerb_stand_aim_right_15left'), right: S('cornerb_stand_alert_idle_left', 'cornerb_stand_aim_left_15right'),
  wide_left: { hide: { an: 'cornerstandpose_right', yaw: 180 }, aim: { an: 'stand_aim_straight', yaw: 0, side: 36 } }, wide_right: { hide: { an: 'cornerstandpose_left', yaw: 180 }, aim: { an: 'stand_aim_straight', yaw: 0, side: -36 } },
  stand: S('hidelowwallb_idle1', 'stand_aim_straight'), crouch: S('hidelowwall_1', 'crouch_aim_straight'), prone: { aim: { an: 'prone_aim_idle', yaw: 0 } },
  conceal: { aim: { an: 'crouch_aim_straight', yaw: 0 } }, conceal_stand: { aim: { an: 'stand_aim_straight', yaw: 0 } }, conceal_prone: { aim: { an: 'prone_aim_idle', yaw: 0 } }
}
/** from the kind of the editor or the class of the engine */
export const covPose = (c: string): CovPose => COVPOSES[c] ?? COVPOSES[c.replace('node_cover_', '').replace(/^node_concealment_/, 'conceal_').replace('conceal_crouch', 'conceal').replace('crouch_window', 'crouch')] ?? COVPOSES.conceal_stand
