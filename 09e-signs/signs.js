// The Flesh, 09E: ten cheap ways to say that it is about to strike back. None changes the shape of the room.
// at: what one sees at the first blow, half way, and just before the end. before: where she has met the same sign already.
export const SIGNS = [
  {
    id: 'answer', name: 'It answers sooner', at: ['Four seconds after the blow, a thud from deep inside it, and a shiver.', 'Two seconds.', 'The thud comes with the blow. The next one comes before it.'],
    before: 'After her first burst of fire the thud comes late, like thunder. After her last one, at once. By the next visit it has grown.',
    good: 'Everyone has counted the seconds between lightning and thunder. It works while the eyes are on the dialogue.', bad: 'It hangs on the sound. The shiver and the falling dust have to carry it for players who cannot hear.', cost: 'Smallest. One sound and one shiver, moved in time.',
  },
  {
    id: 'drip', name: 'The drip stops', at: ['Water runs from it into the pail, drop on drop.', 'Drops, with seconds between them. The stone round the pail has dried.', 'The last drop hangs there and does not fall.'],
    before: 'The farmer has put a pail under it. On the first visit water runs into it. On the next it is dry, and the growth is twice the size.',
    good: 'A sponge takes in water before it swells. The sign is also the reason.', bad: 'It takes something away, so the player must have noticed it first.', cost: 'Smallest. One sound, a run of drops, one decal.',
  },
  {
    id: 'air', name: 'The air turns', at: ['Chaff drifts away from it through the lantern light.', 'It hangs still.', 'It drifts in, and the flame leans toward the trunk.'],
    before: 'In the granary chaff drifts off it. After her last burst it drifts in, and sticks.',
    good: 'It draws breath, and everyone knows what comes after that.', bad: 'Dust is the first thing a low graphics setting takes away.', cost: 'Small. One direction, on dust that is there anyway.',
  },
  {
    id: 'dark', name: 'The dark creeps on', at: ['A dark, wet stain round the place where he strikes, as big as a hand.', 'It has climbed the trunk and reached the ceiling.', 'It has reached the wall above his way out.'],
    before: 'Every burst of fire lets the stain creep further along it. On the evening it reaches the far end, it grows.',
    good: 'It shows how much time is left, and where it will strike. No other sign does both.', bad: 'Dark red on red is easy to miss by lantern light. And round the wound it has to stay a ragged stain, never a ring.', cost: 'Small. One painted mask with an edge that moves.',
  },
  {
    id: 'chips', name: 'The chips curl', at: ['What he cuts off lies flat and limp on the stone in front of her.', 'The edges lift.', 'Every chip has rolled up like a dead leaf.'],
    before: 'The farmer has nailed a slice of it to a post, the way others hang up a pine cone for the weather. It curls the evening before the growth spreads.',
    good: 'The player reads it like an instrument, it belongs to folk belief, and it can lie right in front of the camera.', bad: 'Too small to see from further off, and the chips have to land near her: that needs a sill or a ledge between them.', cost: 'Smallest. One small prop in three shapes.',
  },
  {
    id: 'spikes', name: 'It pushes out the iron', at: ['Five spikes stand in it, driven in to the head, a strip of linen tied to each.', 'They have come out by half. The strips hang free.', 'They drop, and ring on the floor one after another.'],
    before: 'The farmer drove them in, with linen from the altar tied to them. On the next visit they lie on the boards, and it has grown.',
    good: 'It undoes what people did to it. The linen shows from far off, the iron can be heard, and every spike counts one step.', bad: 'Somebody must have driven iron into it down here as well.', cost: 'Small. Stiff props that slide.',
  },
  {
    id: 'cat', name: 'The cat leaves', at: ['The farm cat has come down with him and sleeps on the cask.', 'It sits up and stares at the trunk.', 'It has gone.'],
    before: 'Upstairs it sleeps beside the growth, where it is warm. The evening before it spreads, the cat is out in the yard.',
    good: 'Nobody has to be told to trust a cat.', bad: 'An animal with three states and a way out. And the player may worry about the cat instead.', cost: 'Medium, unless the farm has a cat already.',
  },
  {
    id: 'rings', name: 'The hatchet rings', at: ['A wet slap. The blade sinks in.', 'A thud. It sticks, and he has to pull.', 'A knock, as on a hoof. It bounces off.'],
    before: 'On the first visit the farmer\'s pitchfork sits loose in it. On the next nobody can pull it out.',
    good: 'It happens exactly where the player is looking, and he thinks he has reached the core.', bad: 'He needs three ways to strike. And it says only that it resists, not that it will hit back.', cost: 'Medium. Three sounds, and three strikes that must fit between his lines.',
  },
  {
    id: 'ground', name: 'He gives ground', at: ['He stands right up against it.', 'A step back. The lantern has moved as well.', 'His back is at the wall, and he has to lean forward to reach it.'],
    before: 'On the first visit the farmer stands beside her. On the second he talks from the doorway.',
    good: 'The growth does not move at all, and players will swear that it came closer. He moves only on the cuts of the dialogue.', bad: 'It needs those cuts, and a cell with nearly a metre to give away.', cost: 'Small. Three marks on the floor, and a strike that still reaches from each.',
  },
  {
    id: 'still', name: 'It goes still', at: ['It breathes, and it is never quite quiet.', 'It breathes more slowly.', 'It has stopped, and the whole room with it.'],
    before: 'After her last burst it holds its breath until she has left. That night it grows.',
    good: 'The strongest last warning there is, and it costs nothing.', bad: 'It works once, at the very end. It cannot build up over ten minutes.', cost: 'Smallest, as long as something moved before.',
  },
];
