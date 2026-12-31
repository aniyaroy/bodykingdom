// The 15 classroom worksheets: 5 at each Depth of Knowledge (DOK) level. The answers are in worksheet-keys.js,
// in the same order, and only teacher mode loads them. sheet.js draws both.
//
// A question is { t: type, q: text, go?: [button label, place on the map] }:
//   pick   o: choices                     short  one line
//   lines  n: how many lines to write on  match  items, opts (letters: 1 lists the choices as A, B, C)
//   table  cols, rows ('' is a cell to fill in; long: 1 gives bigger cells)
//   graph  of: number of the table it draws, x: names along the bottom, series: [name, color, [row, column] of each point], y: [low, high]
// A place on the map (app.js, classGo): { scn: mission } { sys: system } { organ: part } { mic: part, lvl: 3 tissue or 4 cells } { web: system or 1 } { age: years } { home: 1 }
const DOK = {
  1: { n: 'Find and recall', c: '#58e39b', p: 'Students look up facts, names and numbers in the simulation.' },
  2: { n: 'Compare and explain', c: '#ffd166', p: 'Students sort, compare and link cause to effect with what they saw.' },
  3: { n: 'Analyze and argue', c: '#ff7ac8', p: 'Students collect data, then answer analysis questions with evidence. Many have more than one good answer.' },
};
const WORKSHEETS = [
// ================= DOK 1 =================
{ id: 'd1-systems', dok: 1, n: 'Who does what?', teks: ['7.13A'], min: 25, about: 'Match the 11 body systems to their jobs.', start: ['Open the body', { home: 1 }],
  how: 'Click a name in the list of body systems. If the list is closed, press "Body systems" first. A card opens with its job and a "Did you know?" fact.',
  parts: [{ h: 'Match', q: [
    { t: 'match', letters: 1, q: 'Write the letter of the job that fits each system.', items: ['Circulatory', 'Respiratory', 'Digestive', 'Nervous', 'Endocrine', 'Immune', 'Urinary', 'Skeletal', 'Muscular', 'Integumentary', 'Reproductive'],
      opts: ['Pulls on bones to move you', 'Finds and destroys germs', 'Pulls in oxygen and pushes out carbon dioxide', 'Holds you up and protects organs', 'Delivers oxygen, food and hormones to every cell', 'Filters the blood and makes urine', 'Sends fast electrical signals', 'Makes the cells that allow new life', 'Breaks food into nutrients', 'Protects you, senses touch and controls temperature', 'Releases hormones, slow messages in the blood'] },
  ] }, { h: 'Find the fact', q: [
    { t: 'short', q: 'How many bones are in the skeletal system?', go: ['Skeletal', { sys: 'skeletal' }] },
    { t: 'short', q: 'About how many liters of fluid do your kidneys filter every day?', go: ['Urinary', { sys: 'urinary' }] },
    { t: 'short', q: 'How long does food take to travel all the way through you?', go: ['Digestive', { sys: 'digestive' }] },
    { t: 'short', q: 'How fast do the fastest nerve signals travel?', go: ['Nervous', { sys: 'nervous' }] },
    { t: 'pick', q: 'What is your largest organ?', o: ['The liver', 'The brain', 'The skin', 'The large intestine'], go: ['Integumentary', { sys: 'integumentary' }] },
    { t: 'pick', q: 'Which gland is the size of a pea but controls many other glands?', o: ['Pancreas', 'Pituitary', 'Thymus', 'Adrenal'], go: ['Endocrine', { sys: 'endocrine' }] },
  ] }] },

{ id: 'd1-organs', dok: 1, n: 'Organ fact hunt', teks: ['7.13A'], min: 25, about: 'Click organs on the body and record what their cards say.', start: ['Open the body', { home: 1 }],
  how: 'Click an organ on the body. Its card shows its system at the top and its numbers below. If something is in the way, zoom in, or switch a system off with the eye button in the "Body systems" list.',
  parts: [{ h: 'Fill in the chart', q: [
    { t: 'table', q: 'Find each organ and complete the row.', cols: ['Organ', 'Its system', 'Number to find', 'Your answer'], rows: [
      ['Heart', '', 'Beats per day', ''], ['Lungs', '', 'Tiny air sacs', ''], ['Brain', '', 'Nerve cells', ''], ['Small intestine', '', 'Length', ''], ['Stomach', '', 'How long food stays', ''], ['Bladder', '', 'How much it holds', ''], ['Skull', '', 'Bones', '']] },
  ] }, { h: 'Which organ?', q: [
    { t: 'short', q: 'Which organ stores bile from the liver?', go: ['Digestive', { sys: 'digestive' }] },
    { t: 'short', q: 'Which organ makes the hormone insulin?', go: ['Endocrine', { sys: 'endocrine' }] },
    { t: 'short', q: 'Which bone is the longest and strongest in the body?', go: ['Skeletal', { sys: 'skeletal' }] },
    { t: 'pick', q: 'What holds the trachea (windpipe) open?', o: ['Tiny muscles', 'C-shaped rings of cartilage', 'The ribs', 'Air pressure'], go: ['Respiratory', { sys: 'respiratory' }] },
    { t: 'pick', q: 'What does the diaphragm do?', o: ['Makes your voice', 'Cleans the blood', 'Pulls down to bring air in', 'Stores extra air'], go: ['Respiratory', { sys: 'respiratory' }] },
  ] }] },

{ id: 'd1-pizza', dok: 1, n: 'Follow a slice of pizza', teks: ['7.13A'], min: 20, about: 'Ride along with a meal through the digestive system.', start: ['Start the Eat pizza mission', { scn: 'pizza' }],
  how: 'Play the Eat pizza mission. Press "Next stop" to move on and "Back" to look again.',
  parts: [{ h: 'Put it in order', q: [
    { t: 'match', q: 'Number the stops from 1 (first) to 8 (last).', items: ['Stomach', 'Heart and blood', 'Mouth', 'Large intestine', 'Liver', 'Esophagus', 'Muscles and brain', 'Small intestine'], opts: ['1', '2', '3', '4', '5', '6', '7', '8'] },
  ] }, { h: 'What happens there?', q: [
    { t: 'short', q: 'In the mouth, what does saliva start turning starch into?' },
    { t: 'short', q: 'What two things in the stomach break proteins into smaller pieces?' },
    { t: 'short', q: 'How long does the food stay in the stomach?' },
    { t: 'pick', q: 'What do nutrients pass through to get into the blood?', o: ['The esophagus', 'The villi', 'The gallbladder', 'The appendix'] },
    { t: 'pick', q: 'What does the liver do with extra glucose?', o: ['Stores it for later', 'Turns it into bile', 'Sends it to the bladder', 'Burns it all at once'] },
    { t: 'short', q: 'About how much of your glucose does the brain use?' },
    { t: 'short', q: 'What does the large intestine soak back up?' },
  ] }] },

{ id: 'd1-zoom', dok: 1, n: 'From body to cell', teks: ['7.13B'], min: 25, about: 'Zoom from an organ to its tissue and its cells, and name each level.', start: ['Open the lungs', { organ: 'lung_l' }],
  how: 'Click an organ. On its card, use the "Zoom level" buttons: Tissue, then Cells. You can also keep scrolling in.',
  parts: [{ h: 'Levels', q: [
    { t: 'match', q: 'Number the levels from 1 (smallest) to 5 (biggest).', items: ['Organ', 'Cells', 'Body', 'Tissue', 'System'], opts: ['1', '2', '3', '4', '5'] },
    { t: 'table', q: 'Zoom into each organ. Copy the title of the tissue view and the title of the cells view.', cols: ['Organ', 'Tissue view', 'Cells view'], rows: [['Lungs', '', ''], ['Small intestine', '', ''], ['Brain', '', ''], ['Heart', '', ''], ['Kidneys', '', '']] },
  ] }, { h: 'Look closely', q: [
    { t: 'pick', q: 'In the blood vessel, which cell carries oxygen?', o: ['White blood cell', 'Red blood cell', 'Platelet', 'Muscle cell'], go: ['Blood vessel', { mic: 'aorta', lvl: 3 }] },
    { t: 'pick', q: 'Which of these has no nucleus?', o: ['Neuron', 'White blood cell', 'Heart muscle cell', 'Red blood cell'], go: ['Blood cells', { mic: 'aorta', lvl: 4 }] },
    { t: 'short', q: 'Which part of a cell is the control center and holds the DNA?', go: ['Liver cells', { mic: 'liver', lvl: 4 }] },
    { t: 'short', q: 'Which parts of a cell turn food into energy the cell can use?', go: ['Skin cells', { mic: 'skin', lvl: 4 }] },
  ] }] },

{ id: 'd1-age', dok: 1, n: 'Growing up by the numbers', teks: ['7.13A', '7.1E'], min: 25, about: 'Move the age slider and record how the body changes.', start: ['Open the age card', { age: 0 }],
  how: 'Use the Age slider at the top of the body. Press a name under the slider, such as Teen, to open the card for that age.',
  parts: [{ h: 'Collect the numbers', q: [
    { t: 'table', q: 'Copy the numbers from each age card.', cols: ['Age', 'Height (cm)', 'Heart beats a minute', 'Breaths a minute', 'Bones'], rows: [['Newborn', '', '', '', ''], ['Child (7)', '', '', '', ''], ['Teen (13)', '', '', '', ''], ['Adult (30)', '', '', '', '']] },
  ] }, { h: 'Find the fact', q: [
    { t: 'short', q: 'How many baby teeth are already forming in a newborn\'s jaw?', go: ['Newborn', { age: 0 }] },
    { t: 'short', q: 'By age 6, the brain is about what percent of adult size?', go: ['Child', { age: 7 }] },
    { t: 'pick', q: 'What are growth plates made of?', o: ['Muscle', 'Solid bone', 'Soft cartilage', 'Fat'], go: ['Child', { age: 7 }] },
    { t: 'short', q: 'Between about what ages do growth plates turn to solid bone?', go: ['Teen', { age: 13 }] },
    { t: 'short', q: 'Around what age do bones reach their peak strength?', go: ['Adult', { age: 30 }] },
  ] }] },

// ================= DOK 2 =================
{ id: 'd2-partners', dok: 2, n: 'Systems are partners', teks: ['7.13A'], min: 35, about: 'Use the connections map to explain how systems trade with each other.', start: ['Show connections', { web: 'circulatory' }],
  how: 'Press "Show connections" in the "Body systems" list, then tap a system. The card lists its partners and what passes between them.',
  parts: [{ h: 'Explain the trades', q: [
    { t: 'table', long: 1, q: 'For each pair, write what passes between them and why the body needs it.', cols: ['Partners', 'What passes between them', 'Why the body needs it'], rows: [['Respiratory and circulatory', '', ''], ['Digestive and circulatory', '', ''], ['Nervous and muscular', '', ''], ['Skeletal and circulatory', '', '']] },
    { t: 'match', q: 'Is each partner mostly adding something to the blood, or taking something out of it?', items: ['Digestive', 'Urinary', 'Endocrine', 'Skeletal', 'Muscular', 'Integumentary'], opts: ['Adds to the blood', 'Takes from the blood'], go: ['Circulatory', { web: 'circulatory' }] },
  ] }, { h: 'Compare and explain', q: [
    { t: 'lines', n: 3, q: 'Count the partners of the circulatory system and of the nervous system. Which has more? Explain why, using what that system does.' },
    { t: 'lines', n: 3, q: 'The diaphragm is a muscle. Use the connection between the respiratory and muscular systems to explain why weak muscles can make it hard to breathe.', go: ['Respiratory', { web: 'respiratory' }] },
    { t: 'lines', n: 4, q: 'You pick up a heavy box. Choose three systems that work together to do it, and describe what each one gives to another.' },
  ] }] },

{ id: 'd2-sprint', dok: 2, n: 'Sprint and sleep', teks: ['7.13A', '7.1E', '7.2C'], min: 35, read: 1, about: 'Record live readings from two missions and explain the difference.', start: ['Start the Sprint mission', { scn: 'sprint' }],
  how: 'Watch the live readings at the top of the worksheet page. They need a few seconds to settle after each stop, so wait for the word "steady" before you write a number down.',
  parts: [{ h: 'Measure', q: [
    { t: 'table', q: 'Record the readings for each condition.', cols: ['Condition', 'Heart (beats a minute)', 'Breathing (breaths a minute)', 'Temperature (°C)'], rows: [['Resting (no mission)', '', '', ''], ['Sprint, stop 5', '', '', ''], ['Fall asleep, stop 2', '', '', '']], go: ['Resting', { home: 1 }] },
    { t: 'short', q: 'How many more times does the heart beat each minute in the sprint than in deep sleep? Show your math.', go: ['Fall asleep', { scn: 'sleep' }] },
    { t: 'short', q: 'About how many times faster is breathing in the sprint than in deep sleep? Show your math.' },
  ] }, { h: 'Explain the pattern', q: [
    { t: 'lines', n: 3, q: 'Heart rate and breathing go up together in the sprint. Explain why one would not help much without the other.', go: ['Sprint', { scn: 'sprint' }] },
    { t: 'match', q: 'Sort each event into the mission it belongs to.', items: ['Adrenaline speeds up the heart', 'Growth hormone is released', 'Muscles make lactate', 'The brain releases melatonin', 'Sweat carries heat away'], opts: ['Sprint', 'Fall asleep'] },
    { t: 'lines', n: 3, q: 'Look at the temperature in your table. What causes the change during the sprint, and how does the skin respond to it?' },
  ] }] },

{ id: 'd2-built', dok: 2, n: 'Built for the job', teks: ['7.13B', '7.5F'], min: 40, about: 'Connect the shape of tissues and cells to the work they do.', start: ['See the air sacs', { mic: 'lung_l', lvl: 3 }],
  how: 'Zoom into each tissue with the buttons, read the labels, and look at the shapes before you read the card.',
  parts: [{ h: 'Shape and job', q: [
    { t: 'table', long: 1, q: 'Describe the shape you see, then explain how it helps.', cols: ['Tissue', 'What it looks like', 'How that shape helps it do its job'], rows: [['Air sacs in the lungs', '', ''], ['Villi in the small intestine', '', ''], ['Lining of the windpipe', '', '']] },
    { t: 'lines', n: 3, q: 'What do the air sacs and the villi have in common? Explain why both organs need this.', go: ['Villi', { mic: 'small_intestine', lvl: 3 }] },
  ] }, { h: 'Compare', q: [
    { t: 'lines', n: 3, q: 'The large intestine has no villi. How is its lining different, and how does that fit its job?', go: ['Large intestine', { mic: 'colon', lvl: 3 }] },
    { t: 'lines', n: 3, q: 'About a third of a heart muscle cell is mitochondria. Explain why this cell needs so many.', go: ['Heart muscle cells', { mic: 'heart', lvl: 4 }] },
    { t: 'lines', n: 3, q: 'A red blood cell has no nucleus. How does that help it do its job?', go: ['Blood cells', { mic: 'aorta', lvl: 4 }] },
    { t: 'lines', n: 3, q: 'Smoking damages cilia. Predict what happens to the mucus and dust in the windpipe, and explain why.', go: ['Ciliated cells', { mic: 'trachea', lvl: 4 }] },
  ] }] },

{ id: 'd2-messages', dok: 2, n: 'Fast signals, slow signals', teks: ['7.13A', '7.5B'], min: 35, read: 1, about: 'Compare how nerves and hormones carry messages.', start: ['Start the Get scared mission', { scn: 'scared' }],
  how: 'Play Get scared first, then Candy rush. Wait for the word "steady" before you write a reading down.',
  parts: [{ h: 'Cause and effect', q: [
    { t: 'table', long: 1, q: 'Get scared: for each stop, write which body part acts and what it causes next.', cols: ['Stop', 'Body part that acts', 'What it causes'], rows: [['1. Something moves!', '', ''], ['2. Alarm down the spine', '', ''], ['3. Adrenaline', '', ''], ['4. Ready to run', '', '']] },
    { t: 'short', q: 'What is the heart reading at stop 2 and at stop 3? By how much did it change?' },
    { t: 'match', q: 'Candy rush: what part does each one play?', items: ['The pancreas', 'Insulin', 'Muscle, fat and liver cells'], opts: ['Notices the change', 'Carries the message', 'Responds to the message'], go: ['Candy rush', { scn: 'candy' }] },
  ] }, { h: 'Compare and explain', q: [
    { t: 'table', long: 1, q: 'Compare the two ways the body sends messages.', cols: ['', 'Nerves', 'Hormones'], rows: [['How the message travels', '', ''], ['How fast it works', '', ''], ['An example from a mission', '', '']] },
    { t: 'lines', n: 3, q: 'At the last stop of Get scared, a nerve slows the heart, but you still feel jumpy for a few minutes. Explain why.', go: ['Get scared', { scn: 'scared' }] },
    { t: 'lines', n: 3, q: 'The mission says insulin works "like a key". Explain what that means in your own words, using the blood sugar reading before and after "Cells unlock".', go: ['Candy rush', { scn: 'candy' }] },
  ] }] },

{ id: 'd2-defense', dok: 2, n: 'Lines of defense', teks: ['7.13A'], min: 35, read: 1, about: 'Compare how the body handles a cut and a cold.', start: ['Start the Cut a finger mission', { scn: 'cut' }],
  how: 'Play Cut a finger, then Catch a cold. Wait for the word "steady" before you write a reading down.',
  parts: [{ h: 'Organize', q: [
    { t: 'table', long: 1, q: 'Cut a finger: complete the timeline.', cols: ['Time', 'What happens', 'System doing the work'], rows: [['Seconds', '', ''], ['1 to 5 minutes', '', ''], ['Hours', '', ''], ['About a week', '', '']] },
    { t: 'match', q: 'Sort each defense.', items: ['Skin covers your finger', 'White cells eat bacteria in a cut', 'Memory cells stay after a cold', 'Your brain raises your temperature'], opts: ['Keeps germs out', 'Fights germs that got in', 'Prepares for next time'], go: ['Catch a cold', { scn: 'cold' }] },
  ] }, { h: 'Compare and explain', q: [
    { t: 'lines', n: 4, q: 'Compare the cut and the cold. Give two ways the body responds the same, and one way it responds differently.' },
    { t: 'lines', n: 3, q: 'Record the temperature at "Virus gets in" and at "Fever". How big is the change, and how does it help you?', go: ['Catch a cold', { scn: 'cold' }] },
    { t: 'lines', n: 3, q: 'Why do lymph nodes in your neck swell when you have a cold?' },
    { t: 'lines', n: 3, q: 'You meet the same cold virus again next month. Predict what is different this time, and explain why.' },
  ] }] },

// ================= DOK 3 =================
{ id: 'd3-heart', dok: 3, n: 'Why is the heart racing?', teks: ['7.13A', '7.2B', '7.3A', '7.3C'], min: 50, read: 1, about: 'Use data from three missions to work out what makes a heart speed up.', start: ['Start the Sprint mission', { scn: 'sprint' }],
  how: 'Collect all your data first. Wait for the word "steady" before you write a number down. Then use your numbers as evidence in every analysis answer.',
  parts: [{ h: 'Collect your evidence', q: [
    { t: 'table', q: 'Record the readings at each stop.', cols: ['Mission and stop', 'Heart (beats a minute)', 'Breathing (breaths a minute)', 'Blood sugar (mg/dL)', 'Temperature (°C)'], rows: [['Resting (no mission)', '', '', '', ''], ['Sprint, stop 3', '', '', '', ''], ['Sprint, stop 5', '', '', '', ''], ['Get scared, stop 4', '', '', '', ''], ['Catch a cold, stop 4', '', '', '', '']], go: ['Resting', { home: 1 }] },
  ] }, { h: 'Analysis questions', q: [
    { t: 'lines', n: 5, q: 'All three missions make the heart beat faster. What pattern in the other readings makes each mission different? Use numbers from at least two columns.' },
    { t: 'lines', n: 6, q: 'A classmate claims: "A racing heart always means your muscles are working hard." Do you agree? Write a claim, give evidence from your table, and explain your reasoning.', go: ['Get scared', { scn: 'scared' }] },
    { t: 'lines', n: 6, q: 'Mystery patient: sitting in a chair, heart 120, breathing 26, blood sugar 108, temperature 36.8 °C. Which mission is this most like? Explain how you ruled out the other two.' },
    { t: 'lines', n: 5, q: 'The Sprint mission says muscles burn glucose, but look at the blood sugar reading. What does the simulation leave out? What would you change to make it more accurate, and why?', go: ['Sprint', { scn: 'sprint' }] },
    { t: 'lines', n: 7, q: 'Plan an investigation: how long does a heart take to return to its resting rate after exercise? Say what you would change, what you would measure, what you would keep the same, and what result would support your prediction.' },
  ] }] },

{ id: 'd3-sugar', dok: 3, n: 'Pizza or candy?', teks: ['7.13A', '7.1F', '7.2A', '7.2B', '7.3A'], min: 50, read: 1, about: 'Graph blood sugar after two foods and argue from the shape of the lines.', start: ['Start the Candy rush mission', { scn: 'candy' }],
  how: 'Collect the blood sugar reading at each stop. Wait for the word "steady" first.',
  parts: [{ h: 'Collect your evidence', q: [
    { t: 'table', q: 'Record blood sugar (mg/dL) at stops 1 to 5 of each mission.', cols: ['Mission', 'Stop 1', 'Stop 2', 'Stop 3', 'Stop 4', 'Stop 5'], rows: [['Candy rush', '', '', '', '', ''], ['Eat pizza', '', '', '', '', '']], go: ['Eat pizza', { scn: 'pizza' }] },
    { t: 'graph', of: 0, q: 'Graph both missions. Use a different line for each one.', x: ['Stop 1', 'Stop 2', 'Stop 3', 'Stop 4', 'Stop 5'], y: [60, 160], unit: 'Blood sugar (mg/dL)', series: [['Candy rush', '#ff7ac8', [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5]]], ['Eat pizza', '#ff9d3c', [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5]]]] },
  ] }, { h: 'Analysis questions', q: [
    { t: 'lines', n: 5, q: 'Compare the shapes of the two lines. Then read the time on each stop. Why can\'t you compare the two foods from the graph alone?' },
    { t: 'lines', n: 5, q: 'Explain why the candy line rises sooner and higher. Use what happens to the pizza at its first four stops as evidence.', go: ['Eat pizza', { scn: 'pizza' }] },
    { t: 'lines', n: 5, q: 'Suppose the pancreas could not make insulin. Predict how the candy line would change after stop 2. Which stops are your evidence?', go: ['Candy rush', { scn: 'candy' }] },
    { t: 'lines', n: 6, q: 'You are packing food for a four hour hike. Would you bring candy, pizza or some of each? Make a claim and defend it with evidence from both missions. Include one reason someone might disagree.' },
    { t: 'lines', n: 5, q: 'In the pizza mission, blood sugar never comes back down. Is that how a real body works, or is it a limit of the simulation? Use evidence from the candy mission to decide.' },
  ] }] },

{ id: 'd3-breath', dok: 3, n: 'What makes you breathe?', teks: ['7.13A', '7.2A', '7.2B', '7.3A', '7.3C'], min: 45, read: 1, about: 'Test a common belief about holding your breath against the data.', start: ['Start the Hold your breath mission', { scn: 'breath' }],
  how: 'Let the simulation hold its breath for you. Wait for the word "steady" before you write a number down.',
  parts: [{ h: 'Collect your evidence', q: [
    { t: 'table', q: 'Record the readings at each stop, and what the card says is happening to carbon dioxide (CO2).', cols: ['Stop', 'Breathing (breaths a minute)', 'Oxygen (%)', 'Heart (beats a minute)', 'What is CO2 doing?'], rows: [['1. Big breath in', '', '', '', ''], ['2. Holding', '', '', '', ''], ['3. Brainstem alarm', '', '', '', ''], ['4. Gasp', '', '', '', '']] },
  ] }, { h: 'Analysis questions', q: [
    { t: 'lines', n: 6, q: 'Many people say, "You gasp because you run out of oxygen." Use your data and the cards to decide if this is true. Write a claim, evidence and reasoning.' },
    { t: 'lines', n: 5, q: 'The simulation has no CO2 reading. Describe or sketch the line it should show from stop 1 to stop 4. Explain each part of your line.' },
    { t: 'lines', n: 6, q: 'Some swimmers breathe fast and deep many times before going underwater. This removes CO2 but adds almost no oxygen. Use what you learned to explain why this is dangerous and why pools forbid it.' },
    { t: 'lines', n: 6, q: 'Breathing control is a loop. Name the part that senses the change, the part that decides, the part that moves and the thing that changes back. Then explain what makes the loop stop.' },
    { t: 'lines', n: 5, q: 'Imagine a person whose brainstem could not sense CO2. When would they be in the most danger: running, talking or sleeping? Defend your choice.', go: ['Brainstem', { organ: 'brainstem' }] },
  ] }] },

{ id: 'd3-failure', dok: 3, n: 'When one system fails', teks: ['7.13A', '7.2A', '7.3A', '7.3C', '7.5D'], min: 50, about: 'Trace how trouble in one system spreads through the connections map.', start: ['Show connections', { web: 1 }],
  how: 'Press "Show connections" in the "Body systems" list, then tap a system on the map. Its card lists every partner and what passes between them.',
  parts: [{ h: 'Collect your evidence', q: [
    { t: 'table', q: 'Count the partners of each system, and write down the exchange you think matters most.', cols: ['System', 'Number of partners', 'Most important exchange'], rows: [['Circulatory', '', ''], ['Nervous', '', ''], ['Endocrine', '', ''], ['Respiratory', '', ''], ['Urinary', '', ''], ['Skeletal', '', '']] },
  ] }, { h: 'Analysis questions', q: [
    { t: 'lines', n: 6, q: 'The kidneys stop working. Follow the connections and explain how the trouble reaches at least three other systems. Name the exchange that carries it each time.', go: ['Urinary', { web: 'urinary' }] },
    { t: 'lines', n: 6, q: 'A patient is pale, tired and out of breath, but the lungs are healthy. The doctor finds a problem in the bone marrow. Use the map to explain how a bone problem can cause these signs.', go: ['Skeletal', { web: 'skeletal' }] },
    { t: 'lines', n: 6, q: '"The system with the most partners is the most important one." Use your table to argue for or against this claim. Answer one point the other side would make.' },
    { t: 'lines', n: 5, q: 'Pick one line on the map to cut. Which loss would the body notice fastest, and which would take longest to notice? Defend both choices.' },
    { t: 'lines', n: 5, q: 'The map draws every connection as the same kind of line. What important information does that hide? Describe how you would redraw the map to show it.', go: ['All connections', { web: 1 }] },
  ] }] },

{ id: 'd3-growth', dok: 3, n: 'Small body, fast heart', teks: ['7.13A', '7.1F', '7.2A', '7.2B', '7.3C'], min: 50, about: 'Look for a pattern between body size and heart rate, then test it.', start: ['Open the age card', { age: 0 }],
  how: 'Use the Age slider. Press a name under the slider to open its card. For ages without a name, drag the slider until the age matches, then press the small "i".',
  parts: [{ h: 'Collect your evidence', q: [
    { t: 'table', q: 'Copy the averages from each age card.', cols: ['Age', 'Height (cm)', 'Heart beats a minute', 'Breaths a minute'], rows: [['Newborn', '', '', ''], ['Child (7)', '', '', ''], ['Teen (13)', '', '', ''], ['Adult (30)', '', '', ''], ['Elder (85)', '', '', '']] },
    { t: 'graph', of: 0, q: 'Graph heart rate at each age.', x: ['Newborn', '7', '13', '30', '85'], y: [40, 140], unit: 'Heart beats a minute', series: [['Heart rate', '#ff4d61', [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2]]]] },
  ] }, { h: 'Analysis questions', q: [
    { t: 'lines', n: 5, q: 'Put the five ages in order from shortest to tallest. What happens to heart rate as height goes up? Use numbers, and say how strong you think the pattern is.' },
    { t: 'lines', n: 5, q: 'Before you look: use your data to predict the heart rate of a 4 year old. Explain how you chose the number. Then check it with the slider and explain any difference.', go: ['Age 4', { age: 4 }] },
    { t: 'lines', n: 6, q: 'A classmate concludes: "Getting taller makes the heart slow down." Does your data prove that? Use the teen and the elder, who are almost the same height, and explain what else could be the real cause.' },
    { t: 'lines', n: 5, q: 'A newborn\'s heart is tiny. Explain why a small heart that beats fast can still do its job, and what would happen if it beat only 70 times a minute.' },
    { t: 'lines', n: 6, q: 'The cards show averages. What can averages hide? Describe the data you would collect at your school to check the simulation\'s number for your age.' },
  ] }] },
];
if (typeof module !== 'undefined') module.exports = { WORKSHEETS, DOK };
