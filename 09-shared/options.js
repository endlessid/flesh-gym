// The Flesh, round 09: the six questions and every option, in the order of the story. The only place where they get their names.
// A name says what one sees, in five words at most. key: first part of the picture's file name. param: how the page is told which one to open.
export const QUESTIONS = [
  {
    key: 'a', title: 'How it fills the granary', page: '09a-granary', param: 'plan', more: '&visit=morning',
    items: [
      { id: 'wall', name: 'Wall across the room', line: 'It grows across the house. The lane runs beside it, along the logs.', cost: 'Small' },
      { id: 'flood', name: 'Covers the floor', line: 'It rises like water. The lane is the trail of the salve.', cost: 'Small to medium' },
      { id: 'lift', name: 'Walkway over the top', line: 'Old doors laid on it have risen with it. She crosses on top.', cost: 'Medium' },
      { id: 'roof', name: 'Hangs from the ceiling', line: 'It spreads along the beams and comes down. She walks under it.', cost: 'Medium' },
      { id: 'shove', name: 'Pushes barrels forward', line: 'Cart, mill and casks are pushed nearer on every visit.', cost: 'Small' },
      { id: 'push', name: 'Splits the house wall', line: 'The house gives way first. The lane is the crack along the wall.', cost: 'Large' },
      { id: 'bins', name: 'Overflows the grain bins', line: 'Like dough in a trough. The lane is the aisle between the boards.', cost: 'Small to medium' },
      { id: 'drag', name: 'Drags the grain bins away', line: 'It drew in and took the bins with it. The lane is where they stood.', cost: 'Small' },
      { id: 'loft', name: 'Collapses the hayloft', line: 'The hay loft hangs by one side. She walks under the slope.', cost: 'Small to medium' },
      { id: 'lining', name: 'Covers every wall', line: 'It lines the whole house. The lane is what is left of the room.', cost: 'Large' },
    ],
  },
  {
    key: 'b', title: 'How it reacts to the salve', page: '09b-salve', param: 'answer', more: '&when=ten',
    items: [
      { id: 'weeps', name: 'Sweats, leaves salt', line: 'Salt draws clear drops out of it. By morning they are a crust.', cost: 'Small' },
      { id: 'pales', name: 'Turns pale', line: 'The brown draws back from the strokes. By morning it is the other way round.', cost: 'Smallest' },
      { id: 'clear', name: 'Turns see-through', line: 'Like greased paper. The next morning a ladder shows through it.', cost: 'Medium' },
      { id: 'foams', name: 'Foams up', line: 'It lifts the paste off and lets it slide down.', cost: 'Small to medium' },
      { id: 'drinks', name: 'Absorbs it', line: 'It sucks the paste in, and is fed.', cost: 'Small' },
      { id: 'cracks', name: 'Dries and cracks', line: 'A coat of clay shows by its cracks how much it has grown.', cost: 'Small' },
      { id: 'moulds', name: 'Grows mould', line: 'White bloom, then golden powder that keeps every print.', cost: 'Small' },
      { id: 'shines', name: 'Glows in the dark', line: 'Cover the lantern, and its pores light up.', cost: 'Small' },
      { id: 'sleeps', name: 'Stops breathing', line: 'Under the strokes it stops breathing. Dust settles there.', cost: 'Small' },
    ],
  },
  {
    key: 'c', title: 'How the boy got down', page: '09c-way-down', param: 'way', more: '',
    items: [
      { id: 'let', name: 'Gap that closed again', line: 'The original story. It had drawn back from the wall, and by morning it had shut.', cost: 'Small' },
      { id: 'hen', name: 'Ladder in a floor hole', line: 'Taken from the henhouse and stood in a hole one board wide.', cost: 'Small' },
      { id: 'chute', name: 'Turnip chute', line: 'The plank slide for turnips. He slid down on a sack.', cost: 'Medium' },
      { id: 'cask', name: 'Barrel as a tunnel', line: 'It closes every gap, so he lined one with casks without ends.', cost: 'Medium' },
      { id: 'over', name: 'Crawled over the top', line: 'Up on a chest and a tub, and flat under the beams to the old ladder.', cost: 'Medium' },
      { id: 'hide', name: 'Hatch in his hideout', line: 'The last bin has a loose floor. He has always hidden there.', cost: 'Small' },
      { id: 'slot', name: 'Open gap along the wall', line: 'The floor ends a hand short of the logs. He climbs down them.', cost: 'Small' },
    ],
  },
  {
    key: 'd', title: 'What keeps them apart', page: '09d-between', param: 'place', more: '',
    items: [
      { id: 'hatch', name: 'Stone counter, low gap', line: 'One low gap over a block of stone, like a counter.', cost: 'Small' },
      { id: 'stone', name: 'Millstone in the doorway', line: 'Somebody rolled it in front of the doorway. One corner is still open.', cost: 'Small to medium' },
      { id: 'slant', name: 'Fallen pillar', line: 'A slanting band of air between a pillar of stone and a rock.', cost: 'Medium' },
      { id: 'gulf', name: 'Collapsed floor', line: 'No wall at all. He is on a pier, and the floor is gone.', cost: 'Medium to large' },
      { id: 'pit', name: 'Stone floor, he is below', line: 'She walks on two slabs of stone, and he is under them. Their hands cannot quite meet.', cost: 'Smallest' },
      { id: 'above', name: 'High ledge, he is above', line: 'He is on a ledge, twice as high as she is.', cost: 'Medium' },
      { id: 'bar', name: 'Door he barred himself', line: 'He has locked himself in and looks out over the door. Only he can open it.', cost: 'Small' },
      { id: 'shadow', name: 'Window, only his shadow', line: 'It has grown the window shut like a skin, and his shadow falls on it.', cost: 'Small' },
    ],
  },
  {
    key: 'e', title: 'Warning signs', page: '09e-signs', param: 'sign', more: '',
    items: [
      { id: 'answer', name: 'Thuds come faster', line: 'A thud from deep inside: four seconds after the blow, two, none.', cost: 'Smallest' },
      { id: 'drip', name: 'Dripping stops', line: 'Water runs into the pail, then it drips, then it stops.', cost: 'Smallest' },
      { id: 'air', name: 'Dust gets sucked in', line: 'Chaff drifts away from it, hangs still, and drifts in.', cost: 'Small' },
      { id: 'dark', name: 'Dark stain spreads', line: 'With every blow a dark, wet stain comes nearer to his way out.', cost: 'Small' },
      { id: 'chips', name: 'Cut pieces curl up', line: 'What he cuts off rolls up like a dead leaf.', cost: 'Smallest' },
      { id: 'spikes', name: 'Iron spikes pop out', line: 'Iron spikes with strips of linen come out one by one and ring on the floor.', cost: 'Small' },
      { id: 'cat', name: 'Cat runs away', line: 'It sleeps, it sits up, it is gone.', cost: 'Medium' },
      { id: 'rings', name: 'Hatchet bounces off', line: 'A slap, a thud, a knock as on a hoof.', cost: 'Medium' },
      { id: 'ground', name: 'Boy backs away', line: 'Only the boy moves. One would swear that it came closer.', cost: 'Small' },
      { id: 'still', name: 'Everything goes quiet', line: 'At the very end everything stops, breath and dust as well.', cost: 'Smallest' },
    ],
  },
  {
    key: 'f', title: 'How he gets trapped', page: '09f-too-late', param: 'scene', more: '',
    items: [
      { id: 'snap', name: 'Slams shut', line: 'Silence. Then it slams across the opening from one side.', cost: 'Small' },
      { id: 'swing', name: 'Shuts as the lamp swings', line: 'The lantern swings. Every time the light comes back, there is less of the opening.', cost: 'Small to medium' },
      { id: 'lets-go', name: 'Grain crashes down', line: 'It has been holding up a bin of grain, and now it lets go.', cost: 'Medium' },
      { id: 'fells', name: 'Growth falls like a tree', line: 'The last blow goes through, and the trunk comes down like a tree.', cost: 'Medium' },
      { id: 'back', name: 'Shuts behind her back', line: 'She looks round. When she turns back, there is a wall.', cost: 'Smallest' },
      { id: 'door', name: 'She bars the door', line: 'It comes for the passage, and she has to bar the door on him.', cost: 'Medium' },
    ],
  },
];

// Four example sets, one or more parts from every question.
export const STORIES = [
  { id: 'hold', name: 'Cheapest', picks: { a: ['drag'], b: ['moulds'], c: ['hide'], d: ['pit'], e: ['answer', 'spikes', 'still'], f: ['lets-go'] } },
  { id: 'cracks', name: 'Cracks as the recurring sign', picks: { a: ['push'], b: ['cracks'], c: ['slot'], d: ['slant'], e: ['spikes', 'rings'], f: ['fells'] } },
  { id: 'breath', name: 'Closest to the original story', picks: { a: ['roof'], b: ['sleeps'], c: ['let'], d: ['stone'], e: ['answer', 'air', 'still'], f: ['snap'] } },
  { id: 'doors', name: 'Doors as the recurring sign', picks: { a: ['lift'], b: ['pales'], c: ['cask'], d: ['bar'], e: ['answer', 'ground'], f: ['door'] } },
];

// What goes with what, from the production review. 2: as it is. 1: after one change. 0: not without building something new.
const row = (ids, digits) => Object.fromEntries(ids.map((id, i) => [id, +digits[i]])), PLANS = ['wall', 'flood', 'lift', 'roof', 'shove', 'push', 'bins', 'drag', 'loft', 'lining'], PLACES = ['hatch', 'stone', 'slant', 'gulf', 'pit', 'above', 'bar', 'shadow'];
export const FITS = [
  { from: 'c', to: 'a', table: { hide: row(PLANS, '0000001100'), hen: row(PLANS, '2202121222'), let: row(PLANS, '2202101111'), slot: row(PLANS, '2001122221'), cask: row(PLANS, '1120001001'), chute: row(PLANS, '2001101120'), over: row(PLANS, '1000100100') } },
  { from: 'c', to: 'd', table: { hide: row(PLACES, '22202022'), hen: row(PLACES, '22210122'), let: row(PLACES, '02200020'), slot: row(PLACES, '11101111'), cask: row(PLACES, '22220122'), chute: row(PLACES, '11100011'), over: row(PLACES, '22210022') } },
  { from: 'f', to: 'd', table: { snap: row(PLACES, '22211122'), swing: row(PLACES, '11111110'), 'lets-go': row(PLACES, '11222211'), fells: row(PLACES, '11222212'), back: row(PLACES, '22222222'), door: row(PLACES, '11111111') } },
];
export const question = key => QUESTIONS.find(q => q.key === key), optionOf = (key, id) => question(key).items.find(i => i.id === id), nameOf = (key, id) => optionOf(key, id).name;
