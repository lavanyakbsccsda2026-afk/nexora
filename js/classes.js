// Single source of truth for hero classes. Reused later by the hero select screen and server.
export const CLASSES = {
  assault:  { name: 'Assault',  color: 0x00e5ff, weapon: 'rifle',  scale: 1,    desc: 'Balanced frontline fighter with rapid-fire energy rifles and mobility boosts.' },
  tank:     { name: 'Tank',     color: 0x8b5cf6, weapon: 'cannon', scale: 1.25, desc: 'Heavy armor and barrier shields. Holds points and absorbs punishment.' },
  sniper:   { name: 'Sniper',   color: 0x38bdf8, weapon: 'sniper', scale: 0.95, desc: 'Long-range precision with piercing rounds and scouting tech.' },
  support:  { name: 'Support',  color: 0x22d3ee, weapon: 'orb',    scale: 1,    desc: 'Heals allies, shields squads and turns fights with team-wide ultimates.' },
  engineer: { name: 'Engineer', color: 0xc084fc, weapon: 'drone',  scale: 1.05, desc: 'Deploys turrets, drones and traps to lock down territory.' },
  stealth:  { name: 'Stealth',  color: 0x6366f1, weapon: 'blade',  scale: 0.92, desc: 'Cloaks, flanks and eliminates targets before they react.' }
};
