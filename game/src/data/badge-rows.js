// 36 badges: six rows of six, earned across the atlas.
export const BADGE_ROWS = [
  ['First Crossing','No Wrong Turns','Under a Minute','Shell Keeper','Star Keeper','Lantern Bearer'],
  ['Crack Runner','Dead-End Scholar','Map Maker','Gate Opener','Ice Listener','Plank Walker'],
  ['Black Ice Walker','Mirror Reader','Ridge Climber','Bubble Singer','Current Rider','Snow Reader'],
  ['Thaw Survivor','Glass Walker','Wolf Listener','Deep Keeper','Flare Lighter','Bell Ringer'],
  ['Hundred Lakes','Every Reach','Every Type','Every Tool','Perfect Atlas','Keeper of Cracks'],
  ['Thin Ice','Thinner Ice','Thinnest Ice','The Ice Remembers','Last Lake','Eternal Skater'],
];
export const badgeCount = () => BADGE_ROWS.flat().length;
