// The Flesh, round 09: every option of the six pages, one line each, in the order of the story.
// key: first part of the picture's file name. param: how the page is told which one to open.
export const QUESTIONS = [
  {
    key: 'a', title: 'A · How it takes the granary', ask: 'Three visits, bigger every time, and in the third a lane she can walk in along.', page: '09a-granary', param: 'plan', more: '&visit=morning', frames: ['First visit', 'Second visit', 'Third visit', 'The lane'], still: 4,
    items: [
      { id: 'wall', name: 'Divides the room', line: 'It grows across the house. The lane runs beside it, along the logs.', cost: 'Small' },
      { id: 'flood', name: 'Floods the floor', line: 'It rises like water. The lane is the trail of the salve.', cost: 'Small to medium' },
      { id: 'lift', name: 'Lifts the path', line: 'Old doors laid on it have risen with it. She crosses on top.', cost: 'Medium' },
      { id: 'roof', name: 'Hangs in the roof', line: 'It spreads along the beams and comes down. She walks under it.', cost: 'Medium' },
      { id: 'shove', name: 'Shoves things ahead', line: 'Cart, mill and casks are pushed nearer on every visit.', cost: 'Small' },
      { id: 'push', name: 'Pushes the house apart', line: 'The house gives way first. The lane is the crack along the wall.', cost: 'Large' },
      { id: 'bins', name: 'Rises in the bins', line: 'Like dough in a trough. The lane is the aisle between the boards.', cost: 'Small to medium' },
      { id: 'drag', name: 'Drags the bins along', line: 'It drew in and took the bins with it. The lane is where they stood.', cost: 'Small' },
      { id: 'loft', name: 'Brings down the loft', line: 'The hay loft hangs by one side. She walks under the slope.', cost: 'Small to medium' },
      { id: 'lining', name: 'Takes the walls', line: 'It lines the whole house. The lane is what is left of the room.', cost: 'Large' },
    ],
  },
  {
    key: 'b', title: 'B · How it answers the salve', ask: 'Something to see at once, not like fire, and no change of shape.', page: '09b-salve', param: 'answer', more: '&when=ten', frames: ['At once', 'Ten seconds later', 'The next morning'], still: 2,
    items: [
      { id: 'weeps', name: 'It weeps', line: 'Salt draws clear drops out of it. By morning they are a crust.', cost: 'Small' },
      { id: 'pales', name: 'Turns pale', line: 'The brown draws back from the strokes. By morning it is the other way round.', cost: 'Smallest' },
      { id: 'clear', name: 'Goes clear', line: 'Like greased paper. The next morning a ladder shows through it.', cost: 'Medium' },
      { id: 'foams', name: 'Foams it off', line: 'It lifts the paste off and lets it slide down.', cost: 'Small to medium' },
      { id: 'drinks', name: 'Drinks it', line: 'It sucks the paste in, and is fed.', cost: 'Small' },
      { id: 'cracks', name: 'The coat cracks', line: 'A coat of clay shows by its cracks how much it has grown.', cost: 'Small' },
      { id: 'moulds', name: 'Goes mouldy', line: 'White bloom, then golden powder that keeps every print.', cost: 'Small' },
      { id: 'shines', name: 'Shines in the dark', line: 'Cover the lantern, and its pores light up.', cost: 'Small' },
      { id: 'sleeps', name: 'Falls asleep', line: 'Under the strokes it stops breathing. Dust settles there.', cost: 'Small' },
    ],
  },
  {
    key: 'c', title: 'C · How he got down', ask: 'What she finds at the end of the lane. All but the first also work as a way back.', page: '09c-way-down', param: 'way', more: '', frames: ['What she finds', 'Closer', 'Last night'], still: 1,
    items: [
      { id: 'let', name: 'It let him in', line: 'The original story. It had drawn back from the wall, and by morning it had shut.', cost: 'Small' },
      { id: 'hen', name: 'A hen ladder', line: 'Taken from the henhouse and stood in a hole one board wide.', cost: 'Small' },
      { id: 'chute', name: 'The root chute', line: 'The plank slide for turnips. He slid down on a sack.', cost: 'Medium' },
      { id: 'cask', name: 'The cask', line: 'It closes every gap, so he lined one with casks without ends.', cost: 'Medium' },
      { id: 'over', name: 'Over the top', line: 'Up on a chest and a tub, and flat under the beams to the old ladder.', cost: 'Medium' },
      { id: 'hide', name: 'His hiding place', line: 'The last bin has a loose floor. He has always hidden there.', cost: 'Small' },
      { id: 'slot', name: 'The slot along the wall', line: 'The floor ends a hand short of the logs. He climbs down them.', cost: 'Small' },
    ],
  },
  {
    key: 'd', title: 'D · What stands between them', ask: 'More growth than building, and held by something that no push will break.', page: '09d-between', param: 'place', more: '', frames: ['As she comes in', 'Where they talk', 'Shut'], still: 1,
    items: [
      { id: 'hatch', name: 'Across a trough', line: 'One low gap over a block of stone, like a counter.', cost: 'Small' },
      { id: 'stone', name: 'Past a millstone', line: 'Somebody rolled it in front of the doorway. One corner is still open.', cost: 'Small to medium' },
      { id: 'slant', name: 'Under a fallen pillar', line: 'A slanting band of air between a pillar of stone and a rock.', cost: 'Medium' },
      { id: 'gulf', name: 'Across a pit', line: 'No wall at all. He is on a pier, and the floor is gone.', cost: 'Medium to large' },
      { id: 'pit', name: 'Under her feet', line: 'She walks on two slabs of stone, and he is under them. Their hands cannot quite meet.', cost: 'Smallest' },
      { id: 'above', name: 'Over her head', line: 'He is on a ledge, twice as high as she is.', cost: 'Medium' },
      { id: 'bar', name: 'Behind a barred door', line: 'He has locked himself in and looks out over the door. Only he can open it.', cost: 'Small' },
      { id: 'shadow', name: 'Only his shadow', line: 'It has grown the window shut like a skin, and his shadow falls on it.', cost: 'Small' },
    ],
  },
  {
    key: 'e', title: 'E · What gives it away while he strikes', ask: 'Twenty blows, and nothing changes its shape. Two or three of these together are enough.', page: '09e-signs', param: 'sign', more: '', frames: ['First blows', 'Half way', 'Last blows'], still: 3,
    items: [
      { id: 'answer', name: 'It answers sooner', line: 'A thud from deep inside: four seconds after the blow, two, none.', cost: 'Smallest' },
      { id: 'drip', name: 'The drip stops', line: 'Water runs into the pail, then it drips, then it stops.', cost: 'Smallest' },
      { id: 'air', name: 'The air turns', line: 'Chaff drifts away from it, hangs still, and drifts in.', cost: 'Small' },
      { id: 'dark', name: 'The dark creeps on', line: 'With every blow a dark, wet stain comes nearer to his way out.', cost: 'Small' },
      { id: 'chips', name: 'The chips curl', line: 'What he cuts off rolls up like a dead leaf.', cost: 'Smallest' },
      { id: 'spikes', name: 'It pushes out the iron', line: 'Iron spikes with strips of linen come out one by one and ring on the floor.', cost: 'Small' },
      { id: 'cat', name: 'The cat leaves', line: 'It sleeps, it sits up, it is gone.', cost: 'Medium' },
      { id: 'rings', name: 'The hatchet rings', line: 'A slap, a thud, a knock as on a hoof.', cost: 'Medium' },
      { id: 'ground', name: 'He gives ground', line: 'Only the boy moves. One would swear that it came closer.', cost: 'Small' },
      { id: 'still', name: 'It goes still', line: 'At the very end everything stops, breath and dust as well.', cost: 'Smallest' },
    ],
  },
  {
    key: 'f', title: 'F · When it fails', ask: 'A short staged moment, and then she runs.', page: '09f-too-late', param: 'scene', more: '', frames: ['Before', 'The moment', 'What is left'], still: 2,
    items: [
      { id: 'snap', name: 'Snaps shut', line: 'Silence. Then it slams across the opening from one side.', cost: 'Small' },
      { id: 'swing', name: 'Between two swings', line: 'The lantern swings. Every time the light comes back, there is less of the opening.', cost: 'Small to medium' },
      { id: 'lets-go', name: 'Lets go', line: 'It has been holding up a bin of grain, and now it lets go.', cost: 'Medium' },
      { id: 'fells', name: 'He fells it', line: 'The last blow goes through, and the trunk comes down like a tree.', cost: 'Medium' },
      { id: 'back', name: 'Behind her back', line: 'She looks round. When she turns back, there is a wall.', cost: 'Smallest' },
      { id: 'door', name: 'She shuts the door', line: 'It comes for the passage, and she has to bar the door on him.', cost: 'Medium' },
    ],
  },
];

// Four ways to put the parts together, each with one thread running through all six. They are examples, not a recommendation.
export const STORIES = [
  { id: 'hold', name: 'What it was holding up', line: 'It drags the bins away, and where the last one stood is the way he has always used. It leads under the floor she walks on. The slab of stone that the growth was holding aside is what shuts him in.', risk: 'The cheapest as a whole: one large one-off, and a slab slides home instead of the grain.', picks: { a: ['drag'], b: ['moulds'], c: ['hide'], d: ['pit'], e: ['answer', 'spikes', 'still'], f: ['lets-go'] } },
  { id: 'cracks', name: 'The cracks', line: 'In the coat of clay, along the log wall, in the vault: three times the same sign, each time bigger. She knows what the third one means.', risk: 'The dearest. The house has to be built in three states.', picks: { a: ['push'], b: ['cracks'], c: ['slot'], d: ['slant'], e: ['spikes', 'rings'], f: ['fells'] } },
  { id: 'breath', name: 'The breath', line: 'She has seen it stop breathing twice: before it struck, and under the salve, when it slept and let him in. While he strikes, it stops again.', risk: 'The most uncanny, and the closest to the original story. Stillness has to be taught, or nobody notices it.', picks: { a: ['roof'], b: ['sleeps'], c: ['let'], d: ['stone'], e: ['answer', 'air', 'still'], f: ['snap'] } },
  { id: 'doors', name: 'The doors', line: 'She walks over old doors that it has lifted. He has barred himself in behind one. And in the end she has to bar the last one on him.', risk: 'The one with the least growth in the cellar, and the hardest ending for her.', picks: { a: ['lift'], b: ['pales'], c: ['cask'], d: ['bar'], e: ['answer', 'ground'], f: ['door'] } },
];

// What goes with what, from the production review. 2: as it is. 1: after one change. 0: not without building something new.
const row = (ids, digits) => Object.fromEntries(ids.map((id, i) => [id, +digits[i]])), PLANS = ['wall', 'flood', 'lift', 'roof', 'shove', 'push', 'bins', 'drag', 'loft', 'lining'], PLACES = ['hatch', 'stone', 'slant', 'gulf', 'pit', 'above', 'bar', 'shadow'];
export const FITS = [
  { from: 'c', to: 'a', table: { hide: row(PLANS, '0000001100'), hen: row(PLANS, '2202121222'), let: row(PLANS, '2202101111'), slot: row(PLANS, '2001122221'), cask: row(PLANS, '1120001001'), chute: row(PLANS, '2001101120'), over: row(PLANS, '1000100100') } },
  { from: 'c', to: 'd', table: { hide: row(PLACES, '22202022'), hen: row(PLACES, '22210122'), let: row(PLACES, '02200020'), slot: row(PLACES, '11101111'), cask: row(PLACES, '22220122'), chute: row(PLACES, '11100011'), over: row(PLACES, '22210022') } },
  { from: 'f', to: 'd', table: { snap: row(PLACES, '22211122'), swing: row(PLACES, '11111110'), 'lets-go': row(PLACES, '11222211'), fells: row(PLACES, '11222212'), back: row(PLACES, '22222222'), door: row(PLACES, '11111111') } },
];
