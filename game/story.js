'use strict';
window.DawnStory = {
  items: {
    cloth: { name: 'Blue cloth', detail: 'A soft square of sailcloth. My mother used it to polish the lamp. It can clean delicate glass without scratching it.' },
    oil: { name: 'Lamp oil', detail: 'The last spoonful of oil in a copper can. Better for a stubborn hinge than a lighthouse.' },
    crank: { name: 'Brass crank', detail: 'A removable handle from the boathouse winch. The square end should fit another island machine.' },
    key: { name: 'Tower key', detail: 'The ferryman kept this key for the lamplighter who promised to return. The small bow is shaped like a rising sun.' },
    prism: { name: 'Clouded prism', detail: 'Salt has turned this piece of glass opaque. I need something soft to wipe it clean.' },
    cleanPrism: { name: 'Clear prism', detail: 'Clean glass catches three colors. A tiny notch on its base fits the lantern cradle.' },
    spark: { name: 'Borrowed ember', detail: 'A little warmth from the workshop stove, sheltered in a brass cup. Enough to start a new light, if I give it a path.' }
  },
  scenes: {
    quay: {
      title: 'The sleeping quay', caption: 'Greywake Island, one hour before sunrise',
      entry: 'The last ferry leaves at dawn. Until this lamp is lit, no one can find their way home.',
      hotspots: [
        { id: 'bell', name: 'Speak at the tide bell', x: 17, y: 57, walk: 245 },
        { id: 'shed', name: 'Open the boathouse', x: 39, y: 51, walk: 455 },
        { id: 'door', name: 'Enter the lighthouse', x: 77, y: 63, walk: 925 }
      ]
    },
    workshop: {
      title: 'The keeper’s workshop', caption: 'A machine remembers the hands that made it',
      entry: 'The old drive is silent. Above it: “First the sea, then a home, then the dawn.”',
      hotspots: [
        { id: 'bench', name: 'Search the workbench', x: 19, y: 61, walk: 330 },
        { id: 'drive', name: 'Repair the tide engine', x: 57, y: 53, walk: 685 },
        { id: 'stove', name: 'Open the ember stove', x: 83, y: 63, walk: 940 },
        { id: 'stairs', name: 'Climb to the lantern', x: 85, y: 24, walk: 980 },
        { id: 'outside', name: 'Back to the quay', x: 8, y: 87, walk: 180 }
      ]
    },
    lantern: {
      title: 'The lantern room', caption: 'One borrowed spark. A whole sea of darkness.',
      entry: 'The lens is whole except for one empty cradle. The sea below is listening.',
      hotspots: [
        { id: 'cradle', name: 'Fit the glass cradle', x: 43, y: 49, walk: 600 },
        { id: 'burner', name: 'Light the burner', x: 58, y: 69, walk: 735 },
        { id: 'lens', name: 'Align the great lens', x: 77, y: 44, walk: 900 },
        { id: 'downstairs', name: 'Down to the workshop', x: 12, y: 86, walk: 240 }
      ]
    }
  },
  hints: {
    shed: ['The boathouse has not opened in years. Its hinge is orange with rust.', 'A little lubricant will do more than a hard pull.', 'Select Lamp oil, then Open the boathouse. Take the brass crank.'],
    keeper: ['The tide bell has always been the ferry keeper’s doorbell.', 'Try speaking to the person who has been waiting at the quay.', 'Click Speak at the tide bell. Ask about the light, then promise to bring it home.'],
    tower: ['The ferryman gave you something for the tower.', 'Select the key before you try the lighthouse door.', 'Use Tower key on Enter the lighthouse.'],
    engine: ['The workshop’s engine is missing its handle.', 'The boathouse winch and this engine were made by the same keeper.', 'Use Brass crank on Repair the tide engine, then turn its three memory wheels.'],
    sequence: ['The workshop inscription remembers a journey: sea, home, dawn.', 'Read the ferryman’s words and the words above the engine.', 'Press Tide, Hearth, then Sunrise. The engine will lift the shutter.'],
    prism: ['There is something beneath the workbench’s dust.', 'Glass needs a soft cloth, not a tool.', 'Search the workbench. Select Blue cloth, then click Clouded prism in your inventory.'],
    spark: ['The old stove still holds yesterday’s warmth.', 'Once the engine turns, its bellows can wake the coals.', 'After fixing the engine, open the ember stove to take a Borrowed ember.'],
    cradle: ['The lantern’s cradle is missing a piece of glass.', 'You need the clear prism from the workbench.', 'Use Clear prism on Fit the glass cradle.'],
    burner: ['The lantern needs warmth as well as glass.', 'The workshop stove can lend you a spark.', 'Use Borrowed ember on Light the burner after fitting the clear prism.'],
    lens: ['The brass ring must send light along the channel to the ferry.', 'The keeper scratched an instruction beside the ring: “three steps toward home”.', 'Open Align the great lens. Turn clockwise three times from the starting mark, then Send the light home.']
  }
};
