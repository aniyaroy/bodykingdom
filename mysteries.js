// Mystery of the day: the body does something, and the player guesses what is happening.
// One mystery per day, in this order, then around again. The game itself is in app.js (MYSTERY section).
//
// id      short name, never shown
// answer  finishes the sentence "It was ..."
// ok      accepted guesses, split by "|". Every word must appear in the guess; word starts count
//         ("sneez" accepts "sneezing") and small spelling mistakes are forgiven.
// near    close guesses that cost nothing: [words, reply]
// no      three wrong choices, shown when the player asks for choices
// why     shown with the answer
// clues   five, from vague to nearly giving it away: [system, text, organs, routes, extras]
//         organs ending in * mean left and right. extras: fx = change in vitals, rev = run routes
//         backwards (feelings travel up to the brain), spd = faster flow, heat = warmer map
const MYSTERIES = [
 {id:'sneeze',answer:'a sneeze',ok:'sneez|achoo',near:[['cough','Close! A cough starts lower down, in the throat and airways. This one starts higher.'],['allerg|dust|pollen','You found what can set it off. What does the body do about it?']],no:['A cough','A yawn','A hiccup'],
  why:'A sneeze is a reflex that clears your nose. Your brainstem runs the whole thing, which is why it is so hard to stop once it starts.',clues:[
  ['nervous','Nerve endings in your face send an urgent message to your brainstem. You do not get to decide what happens next.',['brainstem'],[]],
  ['respiratory','You suddenly pull in a deep breath, and your lungs fill up.',['lung*','diaphragm'],['air_trachea'],{fx:{br:4}}],
  ['muscular','Your throat closes. Your chest and belly muscles squeeze hard, so pressure builds up behind it.',['abdominal_muscles','larynx'],[]],
  ['sensory','Your eyes squeeze shut all by themselves.',['eye*'],[]],
  ['respiratory','Your throat pops open. Air blasts out through your nose and mouth with a spray of tiny droplets, and the tickle is gone.',['trachea','larynx'],['air_trachea'],{rev:1}]]},

 {id:'brainfreeze',answer:'brain freeze',ok:'brain freez|ice cream|headache cold|slush|popsicle|frozen drink|cold drink|cold headache|eating cold',near:[['headache','Yes, it is a kind of headache. What gave it to you?'],['cold','Warm! Or really, not warm at all. What exactly happened?']],no:['Biting your tongue','Getting a toothache','Eating a hot pepper'],
  why:'Something very cold touched the roof of your mouth. The nerve there also serves your forehead, so your brain gets confused about where the pain is. It is harmless and fades in a minute or two.',clues:[
  ['circulatory','In one small spot, blood vessels squeeze tight. Then they quickly open wide again.',['arteries_head'],['art_head_l','art_head_r']],
  ['nervous','A big nerve in your face notices and fires off a pain signal.',['cranial_nerves','brainstem'],[]],
  ['nervous','Your brain gets the location wrong. You feel the pain in your forehead, but the trouble is somewhere else.',['brain'],[]],
  ['sensory','The real trouble spot is the roof of your mouth, just above your tongue. It got chilled very fast.',['tongue'],[]],
  ['digestive','You were enjoying a treat on a summer day, and you ate it much too quickly.',['pharynx','esophagus'],['food_eso']]]},

 {id:'goosebumps',answer:'goosebumps',ok:'goosebump|goose bump|goose pimpl|hair stand|chills|shiver|being cold|getting cold|feeling cold|cold air|cold outside',near:[['scar|fear|afraid','Fear can do this too! Look at what the skin is doing.']],no:['Getting a sunburn','Blushing','Getting a rash'],
  why:'Tiny muscles pull each hair upright. On a furry animal this traps warm air or makes it look bigger. People have too little body hair for it to help much, but the reflex is still there.',clues:[
  ['nervous','The automatic part of your nervous system sends a message out to your whole body. You did not ask it to.',['brain','spinal_cord'],['nrv_spine','nrv_hand_l','nrv_hand_r']],
  ['circulatory','Blood vessels near the surface get narrower, so less warm blood flows close to the outside.',['arteries_arm_l','arteries_arm_r'],['art_hand_l','art_hand_r']],
  ['muscular','Thousands of the tiniest muscles in your body all pull at once. Each one is attached to a single hair.',['skin'],[]],
  ['integumentary','Little dots rise up all over your arms and legs.',['skin'],[]],
  ['integumentary','Your hairs stand on end. A chilly breeze can do this, and so can a spooky story or a favorite song.',['skin'],[]]]},

 {id:'hiccups',answer:'the hiccups',ok:'hiccup|hicup|hiccough',near:[['burp|belch','Not a burp, but eating too fast can cause both.']],no:['A burp','A cough','Snoring'],
  why:'Your diaphragm keeps twitching, and your vocal cords snap shut each time. That snap makes the "hic". Nobody is completely sure what hiccups are for.',clues:[
  ['nervous','A nerve that runs from your neck down to your chest gets irritated and starts misfiring.',['spinal_cord','brainstem'],['nrv_vagus']],
  ['digestive','It may have started because your stomach stretched after a big meal or a fizzy drink.',['stomach'],[]],
  ['respiratory','The dome-shaped muscle under your lungs jerks down without warning.',['diaphragm'],[]],
  ['respiratory','Air rushes in, but your vocal cords slam shut a split second later and stop it.',['larynx','trachea'],['air_trachea']],
  ['respiratory','It makes a funny sound. A few seconds later it happens again. And again. Someone tells you to hold your breath.',['larynx','diaphragm'],['air_trachea']]]},

 {id:'spicy',answer:'eating something spicy',ok:'spic|hot pepper|chili|chile|jalapen|hot sauce|salsa|hot food|pepper|wasabi|takis|hot cheeto|curry',near:[['burn|hot','Your brain thinks so too! But nothing is really burning. What is going on?']],no:['Burning your tongue on soup','Eating a lemon','Having a fever'],
  why:'Peppers contain capsaicin, which sets off the same nerve sensors that detect real heat. Your body tries to cool a fire that is not there. Milk helps more than water.',clues:[
  ['nervous','Your brain gets an alarm: something is burning! But your temperature has hardly changed.',['brain'],[]],
  ['integumentary','To cool you down, your body starts sweating, mostly on your face and head.',['skin'],[],{fx:{hr:8}}],
  ['sensory','Your eyes water and your nose starts to run.',['eye*'],[]],
  ['sensory','The alarm came from heat sensors on your tongue. A chemical tricked them.',['tongue'],['nrv_tongue']],
  ['digestive','You reach for a glass of milk and promise to try the mild salsa next time.',['tongue','stomach','esophagus'],['food_eso']]]},

 {id:'dizzy',answer:'spinning around until you are dizzy',ok:'dizz|spin|spun|twirl|merry go round|carousel|tilt a whirl|teacup',near:[['roller coaster|ride','A ride could do it! What kind of movement?'],['balance|fall','Yes, your balance is off. What did you do to cause that?']],no:['Standing on your head','Running a race','Falling asleep'],
  why:'Fluid inside your inner ears swirls when you turn. When you stop, the fluid keeps moving for a moment, so your brain thinks you are still turning.',clues:[
  ['sensory','Fluid is swirling through three tiny loops, deep inside your head.',['skull'],[]],
  ['nervous','Your brain gets two messages that do not match. One says you are moving. The other says you are standing still.',['brain','brainstem'],['nrv_eye_l','nrv_eye_r']],
  ['sensory','Your eyes keep flicking to one side, and the room will not hold still.',['eye*'],['nrv_eye_l','nrv_eye_r']],
  ['nervous','The part of your brain that handles balance works hard to sort it out. You wobble and hold out your arms.',['cerebellum'],['nrv_spine','nrv_hand_l','nrv_hand_r','nrv_foot_l','nrv_foot_r']],
  ['muscular','You stagger sideways and flop onto the grass, laughing. You had been turning in circles as fast as you could.',['quadriceps*','calf*'],['nrv_foot_l','nrv_foot_r']]]},

 {id:'blush',answer:'blushing',ok:'blush|embarras|red face|face red|turn red|ashamed|shy',near:[['nervous|scar','A strong feeling, yes! Which one shows on your face?'],['crush|love','That could start it! What does your face do?']],no:['Getting a sunburn','Having a fever','Crying'],
  why:'When you feel embarrassed, adrenaline widens the blood vessels in your face. As far as scientists know, only people blush.',clues:[
  ['nervous','Your brain decides that everyone is looking at you.',['brain'],[]],
  ['endocrine','Two small glands on top of your kidneys release a little adrenaline.',['adrenal*'],['hrm_adrenal_l'],{fx:{hr:14}}],
  ['circulatory','Your heart beats a bit faster, though you have not moved at all.',['heart'],[],{fx:{hr:8},spd:1.4}],
  ['circulatory','Blood vessels open wide in just one place: your face.',['arteries_head'],['art_head_l','art_head_r']],
  ['integumentary','Your cheeks feel warm and turn pink, right after you called your teacher "Mom".',['arteries_head'],['art_head_l','art_head_r']]]},

 {id:'growl',answer:'a growling stomach because you are hungry',ok:'hungr|growl|rumbl|stomach nois|empty stomach|skip breakfast|skip lunch|need food|want food|starv|time eat',near:[['eat|digest','The opposite, really. When did you last eat?']],no:['Eating a big meal','Having a stomach ache','Swallowing gum'],
  why:'Between meals, your stomach and intestines squeeze in waves to sweep out leftovers. With no food to muffle it, moving air and fluid makes the rumble. Scientists have a great word for it: borborygmus.',clues:[
  ['endocrine','Blood sugar has drifted down a little. Your pancreas releases a hormone that asks the liver for some of its stored sugar.',['pancreas','liver'],['hrm_pancreas'],{fx:{gl:-10}}],
  ['nervous','Another hormone, ghrelin, travels up to your brain with a simple request.',['brain','pituitary'],['ven_gut']],
  ['digestive','Waves of muscle sweep through your gut like a cleaning crew after closing time.',['stomach','small_intestine'],['food_si']],
  ['digestive','There is nothing in there but air and fluid, and it gets pushed around.',['stomach'],['food_stomach']],
  ['digestive','A loud gurgle fills the quiet classroom. It is 11:45, and lunch is at noon.',['stomach','small_intestine'],['food_stomach','food_si']]]},

 {id:'hotstove',answer:'touching something hot',ok:'touch hot|touch stove|hot stove|hot pan|burn hand|burn finger|burn yourself|burn skin|got burn|hot plate|hot iron|reflex|burnt|burned',near:[['pain|hurt|poke|prick','Ouch, yes. What did your hand touch?']],no:['Catching a ball','Waving to a friend','Getting a shot'],
  why:'This is a reflex. Your spinal cord gives the order to pull away, so your hand moves before your brain even feels the pain. If you do get burned, run cool water over it and tell an adult.',clues:[
  ['nervous','A signal races up one arm in a tiny fraction of a second.',['hand_l'],['nrv_hand_l'],{rev:1}],
  ['nervous','It reaches your spinal cord, and your spinal cord answers without waiting for your brain.',['spinal_cord'],['nrv_hand_l']],
  ['muscular','Muscles in that arm bend your elbow in a flash.',['upper_arm_muscles_l','forearm_muscles_l'],['nrv_hand_l']],
  ['nervous','Only now does the message reach your brain, and you yell "Ow!"',['brain','spinal_cord'],['nrv_spine'],{rev:1,fx:{hr:16}}],
  ['integumentary','The skin on your fingertips is red and stings. You should have used an oven mitt.',['hand_l'],['art_hand_l']]]},

 {id:'yawn',answer:'a yawn',ok:'yawn',near:[['sleep|tired|bored','Very close! What does your body do when it feels that way?']],no:['A sneeze','A sigh','Snoring'],
  why:'Yawning is still a bit of a mystery. It may help you stay alert or cool your brain. It also spreads: just reading about it can set one off. Did it work?',clues:[
  ['nervous','Deep in your brain, a slow, automatic pattern starts up. It often happens when you change between sleepy and awake.',['brain','brainstem'],[]],
  ['muscular','Muscles in your jaw, face and neck begin a long, slow stretch.',['mandible','neck_muscles*'],[]],
  ['respiratory','You take in a deep breath that lasts for several seconds.',['lung*','diaphragm'],['air_trachea']],
  ['sensory','Your eyes close and may even water a little.',['eye*'],[]],
  ['respiratory','Your mouth is wide open and you cover it with your hand. Across the room, someone else starts doing it too.',['mandible','lung*'],['air_trachea'],{rev:1}]]},

 {id:'mosquito',answer:'a mosquito bite',ok:'mosquit|bug bite|insect bite|bug bit|itch|bite',near:[['bee|sting|wasp|stung','So close! A sting hurts right away. This one you hardly notice at first.']],no:['A paper cut','A sunburn','A bee sting'],
  why:'The mosquito leaves saliva behind to keep your blood flowing. Your immune system reacts to it with histamine, and that makes the itchy bump.',clues:[
  ['circulatory','A tiny amount of blood goes missing. It is so little that you do not notice.',['veins_arm_l'],['ven_hand_l']],
  ['immune','Immune cells in one small spot find proteins that do not belong to you.',['spleen'],['imm_spleen']],
  ['immune','They release histamine, which makes nearby blood vessels leaky.',['arteries_arm_l'],['art_hand_l']],
  ['integumentary','Fluid seeps out and makes a round, puffy bump on your skin.',['forearm_l'],[]],
  ['nervous','It itches like crazy! You remember a high-pitched whine near your ear at the picnic last night.',['brain'],['nrv_hand_l'],{rev:1}]]},

 {id:'cry',answer:'crying',ok:'cry|cries|cried|tear|weep|sob|sad',near:[['onion','Onions do cause tears! But this one starts with a feeling.'],['upset|emotion|hurt','Yes, a big feeling. How does your body show it?']],no:['Laughing','Having a cold','Yawning'],
  why:'Tears that come with feelings are made the same way as the ones that wash out dust. Many people feel calmer after a good cry.',clues:[
  ['nervous','The emotional part of your brain lights up and sends signals out through the nerves of your face.',['brain','cranial_nerves'],[]],
  ['respiratory','It feels like there is a lump in your throat. Muscles there are pulling in two directions.',['larynx','pharynx'],[]],
  ['respiratory','Your breath comes in short, shaky gasps.',['lung*','diaphragm'],['air_trachea'],{fx:{br:6,hr:10}}],
  ['sensory','Small glands above your eyes go to work and make extra salty fluid.',['eye*'],[]],
  ['sensory','It spills over and runs down your cheeks. Your nose runs too, because some of the fluid drains into it. A friend gives you a hug.',['eye*'],[]]]},

 {id:'pinsneedles',answer:'your foot falling asleep',ok:'foot asleep|foot sleep|leg asleep|leg sleep|foot numb|leg numb|pins needle|numb|tingl|limb asleep|sitting too long|sit leg',near:[['sleep','A part of you is, anyway. Which part?']],no:['Spraining your ankle','Stepping on a nail','Having cold feet'],
  why:'Pressure on a nerve stopped it from sending clear signals. When you move, the nerve starts up again and fires in a jumble. That is the "pins and needles" feeling.',clues:[
  ['nervous','Messages from one part of your body have gone quiet. Your brain hears nothing.',['brain'],['nrv_spine'],{rev:1}],
  ['skeletal','You have not moved for a long time. Your leg is folded under you.',['femur_l','lower_leg_l'],[]],
  ['nervous','A nerve in that leg is being squashed, along with the small vessels that feed it.',['lower_leg_l'],['nrv_foot_l']],
  ['muscular','You stand up, and your foot feels like it belongs to somebody else.',['foot_l','foot_muscles_l'],['nrv_foot_l']],
  ['nervous','The nerve wakes up and fires all at once. It feels like tiny pins and needles all over your foot.',['foot_l'],['nrv_foot_l'],{rev:1}]]},

 {id:'altitude',answer:'being high up on a mountain',ok:'mountain|altitud|high up|thin air|everest|elevation|less oxygen|low oxygen|hiking high',near:[['breath|oxygen','You are right that oxygen is low. Where could you be?'],['hik|climb','Good! Where are you hiking?'],['space|plane','High up, yes. But your feet are on the ground.']],no:['Scuba diving','Running a race','Taking a nap'],
  why:'High up, the air is thinner, so each breath brings in less oxygen. Over days and weeks your body adjusts by making more red blood cells.',clues:[
  ['circulatory','Oxygen in your blood drops below normal, even though your lungs are healthy.',['lung*','heart'],['pul_l','pul_r'],{fx:{ox:-8}}],
  ['respiratory','You breathe faster and deeper, even when you are sitting still.',['lung*','diaphragm'],['air_trachea'],{fx:{br:8}}],
  ['circulatory','Your heart speeds up to move the oxygen around more quickly.',['heart'],['art_head_l','art_head_r'],{fx:{hr:20},spd:1.5}],
  ['urinary','Your kidneys notice too. They release a hormone that says: make more red blood cells.',['kidney*'],['ven_kidney_l','ven_kidney_r']],
  ['skeletal','Over the next days, your bone marrow makes more red blood cells. Outside your tent it is cold and windy, and the view goes on for miles.',['femur*','pelvis'],['mar_femur_l','mar_femur_r']]]},

 {id:'burp',answer:'a burp',ok:'burp|belch',near:[['soda|fizz','Yes, that is how the gas got in. How does it get out?'],['fart|gas','Right idea, wrong direction!']],no:['A hiccup','Throwing up','A stomach growl'],
  why:'Swallowed air and the bubbles in fizzy drinks collect at the top of your stomach. A burp lets the gas out.',clues:[
  ['digestive','Your stomach is stretching, but not because of food.',['stomach'],[]],
  ['nervous','Stretch sensors in the stomach wall send a message to your brainstem along the vagus nerve.',['brainstem','stomach'],['nrv_vagus'],{rev:1}],
  ['digestive','The ring of muscle at the top of your stomach relaxes and opens for a moment.',['stomach','esophagus'],[]],
  ['digestive','Something travels up your food pipe. It is not food. It is gas.',['esophagus'],['food_eso'],{rev:1}],
  ['respiratory','It rushes past the top of your throat and makes it rumble. You put down your soda and say "Excuse me!"',['pharynx','esophagus'],['food_eso'],{rev:1}]]},

 {id:'headrush',answer:'standing up too fast',ok:'stand|stood|got up|get up|getting up|head rush|out of bed|rise fast|lightheaded',near:[['dizz|faint','Yes, you feel dizzy. What did you just do?']],no:['Doing a cartwheel','Eating too much candy','Waking from a bad dream'],
  why:'When you stand, gravity pulls blood into your legs. It takes your body a few seconds to catch up. If it happens a lot, or you faint, tell a parent or doctor.',clues:[
  ['circulatory','Gravity suddenly pulls about half a liter of blood down toward your legs.',['veins_leg_l','veins_leg_r'],['ven_foot_l','ven_foot_r'],{rev:1}],
  ['circulatory','Less blood returns to your heart, so for a moment it has less to pump.',['heart','vena_cava_inferior'],['ven_foot_l','ven_foot_r']],
  ['nervous','Pressure sensors in your neck notice, and warn your brainstem.',['carotid*','brainstem'],[]],
  ['circulatory','Your heart speeds up and blood vessels in your legs squeeze to push blood back up.',['heart'],['ven_foot_l','ven_foot_r'],{fx:{hr:22},spd:1.5}],
  ['nervous','You see spots and feel lightheaded for a few seconds, then it clears. A moment ago you were lying on the couch.',['brain','eye*'],['art_head_l','art_head_r']]]},

 {id:'vomit',answer:'throwing up',ok:'throw up|throwing up|threw up|vomit|puk|barf|nause',near:[['sick|food poison|stomach bug|flu','You are on the trail. What is the body about to do?']],no:['A burp','Coughing','Swallowing a big bite'],
  why:'Your body is getting rid of something it thinks is harmful. Sip water afterwards, and tell an adult. If it keeps happening, a doctor should know.',clues:[
  ['nervous','A warning center in your brainstem picks up signs of something harmful in your body.',['brainstem'],['nrv_vagus'],{rev:1}],
  ['digestive','Your mouth fills with watery saliva. It will protect your teeth from acid.',['salivary_glands','teeth'],[]],
  ['integumentary','You turn pale and start to sweat, and your heart beats faster.',['skin','heart'],[],{fx:{hr:16}}],
  ['muscular','You take a breath and your windpipe closes for safety. Your diaphragm and belly muscles squeeze your stomach.',['diaphragm','abdominal_muscles','stomach'],[]],
  ['digestive','Everything in your stomach goes the wrong way. Good thing there was a bucket.',['stomach','esophagus','pharynx'],['food_eso'],{rev:1}]]},

 {id:'laugh',answer:'laughing',ok:'laugh|giggl|funny|joke|tickl|crack up',near:[['happy|smil','A happy feeling, yes! What is your body doing with it?']],no:['Crying','Coughing','Singing'],
  why:'Laughing uses your brain, face, lungs and belly all at once. It is also social: people laugh far more with others than alone.',clues:[
  ['nervous','Several parts of your brain work together to solve a small puzzle. Then the reward center switches on.',['brain'],[]],
  ['muscular','Muscles in your face pull your mouth up at the corners.',['mandible'],[]],
  ['respiratory','Your diaphragm and rib muscles jerk again and again, and push air out in short bursts.',['diaphragm','ribs*'],['air_trachea'],{rev:1,fx:{br:6,hr:14}}],
  ['respiratory','Each burst passes your vocal cords and makes a sound. You can hardly take a breath.',['larynx','lung*'],['air_trachea'],{rev:1}],
  ['muscular','Your belly muscles ache and your eyes water. Your friend tells the punch line one more time.',['abdominal_muscles','eye*'],[]]]},

 {id:'sunburn',answer:'a sunburn',ok:'sunburn|sun burn|too much sun|burn sun|no sunscreen|forgot sunscreen|sunscreen',near:[['sun|beach|tan','Yes, you were in the sun. What did it do to you?'],['burn','Right! What burned you?']],no:['Blushing','A fever','Poison ivy'],
  why:'Ultraviolet light damaged the DNA in your skin cells. The red, hot skin is your body sending extra blood to repair it. Sunscreen, shade and a hat prevent it.',clues:[
  ['integumentary','Something you cannot see or feel is damaging the DNA inside millions of cells.',['skin'],[]],
  ['immune','A few hours later, the damaged cells call for help. Immune cells travel to the area.',['spleen','thymus'],['imm_spleen','imm_thymus']],
  ['circulatory','Blood vessels near the surface open wide to bring in supplies.',['arteries_arm_l','arteries_arm_r'],['art_hand_l','art_hand_r']],
  ['integumentary','Your shoulders and nose are red, hot and sore. In a few days the top layer will peel.',['skin'],[],{heat:1.5}],
  ['integumentary','Cells deep in your skin make more melanin to block the light next time. You had a great day at the beach, but you left a bottle in the car.',['skin'],[]]]},

 {id:'sweat',answer:'sweating because you are hot',ok:'sweat|too hot|hot day|hot weather|hot outside|overheat|cool down|cooling|heat|summer',near:[['exercis|run|sport','That would do it too! What is your body doing about the heat?'],['fever','You are hot, but you are not sick.']],no:['Shivering','Having a fever','Taking a cold shower'],
  why:'When sweat dries, it carries heat away from your skin. You have between 2 and 4 million sweat glands. Remember to drink water.',clues:[
  ['nervous','A small part of your brain works like a thermostat. It notices a number creeping up.',['brain'],[],{fx:{tp:.5}}],
  ['circulatory','It opens up blood vessels near the surface, so blood can carry something out of your core.',['heart'],['art_hand_l','art_hand_r','art_foot_l','art_foot_r'],{fx:{hr:12}}],
  ['integumentary','Millions of tiny glands start to pump out salty water.',['skin'],[],{fx:{wa:-1}}],
  ['urinary','You are losing water, so your kidneys hold on to more of it. You feel thirsty.',['kidney*'],['uri_l','uri_r']],
  ['integumentary','Your shirt is damp and drops run down your forehead. It is 100°F in Texas and the bus has no air conditioning.',['skin'],[],{heat:1.5,fx:{tp:-.4}}]]},

 {id:'cough',answer:'coughing because something went down the wrong way',ok:'cough|chok|wrong way|wrong pipe|wrong tube|down windpipe|windpipe',near:[['sneez','Close cousin! This one starts lower than your nose.'],['drink|eat|swallow|food|water','Yes, but it did not go where it should. What happened?']],no:['Swallowing a pill','A sneeze','The hiccups'],
  why:'A flap called the epiglottis covers your windpipe when you swallow. If it is late, a cough blasts the food or drink back out. If someone cannot breathe or cough at all, call for help right away.',clues:[
  ['respiratory','A small flap in your throat closes a split second too late.',['larynx','pharynx'],[]],
  ['nervous','Sensors in your airway send your brainstem an emergency message.',['brainstem','trachea'],['nrv_vagus'],{rev:1}],
  ['respiratory','You take a quick breath, and your vocal cords clamp shut.',['larynx','lung*'],['air_trachea']],
  ['muscular','Your belly and rib muscles squeeze. Air explodes back up your windpipe.',['abdominal_muscles','ribs*'],['air_trachea'],{rev:1,fx:{hr:14}}],
  ['respiratory','You do it over and over until your throat is clear. You should not have talked while drinking that juice!',['trachea','larynx'],['air_trachea'],{rev:1}]]},

 {id:'butterflies',answer:'being nervous, with butterflies in your stomach',ok:'nervous|butterfl|anxi|stage fright|stress|worr|big test|before test|taking test|performanc|presentation|speech|on stage|scar|afraid|fear',near:[['excit','Excitement feels almost the same in the body! Think of a scarier version.']],no:['Being hungry','Falling asleep','Having a stomach bug'],
  why:'Your body is getting ready for action and sends blood to your muscles instead of your gut. That gives you the fluttery feeling. Slow, deep breaths really do help.',clues:[
  ['nervous','Your brain is thinking about something that has not happened yet.',['brain'],[]],
  ['endocrine','Your adrenal glands release adrenaline, just in case.',['adrenal*'],['hrm_adrenal_l'],{fx:{hr:22}}],
  ['integumentary','Your palms get sweaty and your mouth feels dry.',['hand_l','hand_r','salivary_glands'],[]],
  ['digestive','Blood moves away from your stomach and digestion slows down. It feels fluttery in there.',['stomach','small_intestine'],['ven_gut']],
  ['respiratory','You breathe a little faster and wipe your hands on your jeans. In one minute, you walk out in front of the whole school.',['lung*','heart'],['air_trachea'],{fx:{br:6,hr:10},spd:1.5}]]},

 {id:'vaccine',answer:'getting a vaccine',ok:'vaccin|flu shot|get shot|got shot|getting shot|a shot|immuniz|booster|needle|inject|jab',near:[['cold|flu|sick|virus|germ|infect','Your immune system thinks so! But you are not really sick.']],no:['Catching the flu','Getting a bruise','Giving blood'],
  why:'A vaccine shows your immune system a harmless piece or copy of a germ. If the real germ ever comes, your memory cells are ready for it.',clues:[
  ['immune','Your immune cells find something new. It looks like a germ, but it cannot make you ill the way the real one can.',['spleen'],['imm_spleen']],
  ['lymphatic','Scouts carry pieces of it to the lymph nodes in your armpit to show the others.',['deltoid_l'],['lym_arm_l']],
  ['immune','B cells begin to build antibodies that fit it exactly.',['spleen','thymus'],['lym_duct','imm_thymus']],
  ['muscular','For a day, the muscle at the top of one arm is sore. You may feel tired.',['deltoid_l'],[],{fx:{tp:.4}}],
  ['immune','Memory cells will remember this for months or years. You got a quick pinch, a bandage and a sticker.',['deltoid_l','spleen'],['lym_arm_l']]]},

 {id:'cramp',answer:'a muscle cramp',ok:'cramp|charley horse|charlie horse|muscle spasm|muscle tight|muscle lock',near:[['pull|sore|strain','It is a muscle problem, yes. What is the muscle doing?']],no:['A broken bone','A foot that fell asleep','Growing taller'],
  why:'The muscle tightened and would not let go. Gently stretching it tells the nerves to relax. Cramps are common at night and after hard exercise.',clues:[
  ['nervous','Nerves that run to one leg get overexcited and keep firing, for no good reason.',['spinal_cord'],['nrv_foot_l']],
  ['muscular','Muscle fibers slide together and pull tight. Normally they would let go again.',['calf_l'],[]],
  ['muscular','They do not let go. The back of your lower leg feels as hard as a rock.',['calf_l'],['nrv_foot_l']],
  ['nervous','Strong pain signals reach your brain and wake you up.',['brain'],['nrv_foot_l','nrv_spine'],{rev:1,fx:{hr:18}}],
  ['muscular','You grab your toes and pull them toward you to stretch it out. After a minute it relaxes.',['calf_l','foot_l'],[]]]},

 {id:'bruise',answer:'a bruise',ok:'bruis|black and blue|black eye|bump leg|bump knee|hit leg|bump into',near:[['cut|bleed','There is bleeding, but the skin never broke.'],['hit|fall|fell|bump','Yes, something hit you. What does it leave behind?']],no:['A paper cut','A mosquito bite','A rash'],
  why:'Blood leaked under your skin. As your body breaks down the old red blood cells, the color changes from purple to green to yellow.',clues:[
  ['circulatory','Some tiny blood vessels break, but not one drop leaves your body.',['arteries_leg_l'],['art_foot_l']],
  ['circulatory','Platelets rush in and plug the leaks.',['veins_leg_l'],['art_foot_l']],
  ['integumentary','A tender, dark purple patch appears under your skin.',['lower_leg_l'],[]],
  ['immune','White blood cells clean up the spilled red cells. Your body will recycle the iron.',['spleen','liver'],['imm_spleen']],
  ['integumentary','Over the next week it turns green, then yellow, then fades. You really should watch out for that coffee table.',['lower_leg_l','shin_muscles_l'],[]]]},

 {id:'dark',answer:'your eyes getting used to the dark',ok:'dark|night vision|lights off|light off|lights out|turn off light|power out|movie theater|pupil',near:[['eye|see|vision','It is all about your eyes. What changed around you?'],['light|bright','The opposite!']],no:['Reading a book','Looking at the sun','Putting on glasses'],
  why:'Your pupils open within seconds, but the rods in your retina need 20 to 30 minutes to reach full power. Rods do not see color, so everything looks gray.',clues:[
  ['nervous','Your brain suddenly gets much less information than it did a second ago.',['brain'],['nrv_eye_l','nrv_eye_r']],
  ['muscular','Two tiny ring-shaped muscles relax and two openings get bigger.',['eye*'],[]],
  ['sensory','Cells called cones, which see color, are not much use now. Cells called rods take over.',['eye*'],['nrv_eye_l','nrv_eye_r']],
  ['sensory','The rods slowly rebuild a light-catching chemical. For that they need vitamin A, which your liver keeps in store.',['eye*','liver'],[]],
  ['sensory','At first you could see nothing. After a while you can make out gray shapes: the chair, the door, the cat. You leave the lamp switched off.',['eye*','brain'],['nrv_eye_l','nrv_eye_r']]]},

 {id:'fart',answer:'passing gas (yes, a fart)',ok:'fart|pass gas|passing gas|passed gas|tooting|tooted|flatul|gassy|break wind|cut the cheese|having gas',near:[['burp','Right idea, wrong end!'],['poop|bathroom|toilet','You are in the right neighborhood.'],['bean','Beans could start it! What happens next?'],['gas','Yes, gas! Where is it going?']],no:['A burp','A growling stomach','A hiccup'],
  why:'Bacteria in your large intestine eat the fiber you cannot digest and make gas. Most people pass gas around 10 to 20 times a day.',clues:[
  ['digestive','Some fiber gets all the way through your small intestine without being digested.',['small_intestine'],['food_si']],
  ['digestive','Trillions of bacteria are waiting for it, and they have a feast.',['colon'],['food_colon']],
  ['digestive','As they eat, they make hydrogen, carbon dioxide and sometimes methane. The pressure builds.',['colon'],['food_colon']],
  ['muscular','A ring of muscle at the very end of the line relaxes, just a little.',['pelvic_floor'],[]],
  ['sensory','There may be a sound. A trace of sulfur makes a smell. You blame the dog, but it was the bean burrito.',['colon'],['food_colon']]]},

 {id:'sore',answer:'sore muscles after exercise',ok:'sore|exercis|work out|workout|working out|muscle ache|ache muscle|muscle pain|gym|build muscle|muscle grow|getting stronger|lift weight',near:[['growing|grow','Something is growing stronger. What did you do yesterday?'],['injur|pull','Not an injury. This is normal, and it goes away.']],no:['A broken bone','Growing pains','Having the flu'],
  why:'Hard or new exercise makes tiny tears in your muscle fibers. Your body repairs them a bit stronger than before. The soreness is usually worst after one to three days.',clues:[
  ['muscular','There are thousands of tiny tears inside you. This is normal.',['quadriceps*'],[]],
  ['immune','White blood cells arrive to clear away the damaged bits. The area swells very slightly.',['spleen'],['imm_spleen','art_foot_l','art_foot_r']],
  ['digestive','Amino acids from the protein in your dinner are delivered as building material.',['small_intestine','liver'],['nutri_portal','art_foot_l','art_foot_r']],
  ['muscular','The fibers are rebuilt thicker and stronger. Most of this happens while you rest.',['quadriceps*','gluteal*'],['art_foot_l','art_foot_r']],
  ['muscular','Going down the stairs makes you groan. Two days ago was your first soccer practice of the season.',['quadriceps*','calf*','hamstrings*'],['nrv_foot_l','nrv_foot_r'],{rev:1}]]},

 {id:'earpop',answer:'your ears popping',ok:'ear pop|ears pop|pop ear|popping|airplane|plane|flying|flight|take off|elevator|ear pressure',near:[['mountain|high','That could cause it! What do you feel in your head?'],['ear','Yes, ears. What happens to them?']],no:['Hearing a loud noise','Getting a headache','Having hiccups'],
  why:'A small tube links each middle ear to the back of your throat. Swallowing or yawning opens it, so the air pressure on both sides of your eardrum evens out.',clues:[
  ['sensory','A thin sheet of skin deep in your head is being pushed outward.',['skull'],[]],
  ['sensory','Sounds seem muffled, as if you had cotton in the way.',['brain'],[]],
  ['respiratory','The air around you has a lower pressure than the air trapped inside you.',['skull','pharynx'],[]],
  ['muscular','You swallow. Small muscles in your throat pull open a narrow tube.',['pharynx','tongue'],['food_eso']],
  ['sensory','Click! Suddenly you can hear clearly again. Out of the window, the houses look like toys.',['skull','pharynx'],[]]]},

 {id:'catch',answer:'catching a ball',ok:'catch|caught|ball|frisbee|juggl',near:[['throw','Other side! You are on the receiving end.'],['sport|play|game','Yes, you are playing. What are your hands about to do?']],no:['Waving goodbye','Touching a hot stove','Typing a message'],
  why:'Your brain has to predict where the ball will be, because seeing takes time. Practice teaches your cerebellum to make that guess better and better.',clues:[
  ['sensory','Your eyes lock on to something small and follow it smoothly.',['eye*'],['nrv_eye_l','nrv_eye_r']],
  ['nervous','Your brain does a kind of fast math and predicts the future, about half a second ahead.',['brain'],[]],
  ['nervous','Another part of the brain fine-tunes the plan, so your movement is smooth and on time.',['cerebellum'],['nrv_spine']],
  ['muscular','Shoulder and arm muscles lift both hands and spread your fingers.',['deltoid*','forearm_muscles*'],['nrv_hand_l','nrv_hand_r']],
  ['sensory','Smack! Touch sensors in your palms fire and your fingers snap closed. Your team cheers.',['hand_muscles*'],['nrv_hand_l','nrv_hand_r'],{rev:1}]]},
];
