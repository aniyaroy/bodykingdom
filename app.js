{
// ================= DATA =================
const ICON = {
  circulatory:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  respiratory:'<path d="M12 4v8M12 12c-1 0-2 1-3 1M12 12c1 0 2 1 3 1M9 8c-3 0-5 4-5 8 0 2 1 3 2.5 3S9 17 9 15V8zM15 8c3 0 5 4 5 8 0 2-1 3-2.5 3S15 17 15 15V8z"/>',
  digestive:'<path d="M9 3v4c0 2 1 3 3 3h2a4 4 0 0 1 0 8h-1c-2 0-3 1-3 3"/><path d="M14 10c3 0 4 2 4 4"/>',
  nervous:'<circle cx="12" cy="7" r="3.5"/><path d="M12 10.5V21M12 14l-5 4M12 14l5 4M12 18l-3 3M12 18l3 3"/>',
  sensory:'<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  endocrine:'<path d="M12 3c3 4 5 6.5 5 9.5a5 5 0 0 1-10 0C7 9.5 9 7 12 3z"/><circle cx="10.5" cy="13" r="1"/><circle cx="13.5" cy="15.5" r="1"/>',
  immune:'<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  lymphatic:'<circle cx="6" cy="6" r="2"/><circle cx="18" cy="9" r="2"/><circle cx="9" cy="18" r="2"/><path d="M7.5 7.5l.8 8.6M8 6.5l8 2M10.7 17l6-6.5"/>',
  urinary:'<path d="M8 4c-3 0-4 3-4 6s1 6 4 6c2 0 2-2 2-3s-1-1-1-3 1-2 1-3-0-3-2-3zM16 4c3 0 4 3 4 6s-1 6-4 6c-2 0-2-2-2-3s1-1 1-3-1-2-1-3 0-3 2-3z"/><path d="M10 13l2 5 2-5"/>',
  skeletal:'<path d="M7 4a2 2 0 0 0-1 3.7L16.3 18a2 2 0 1 0 3 .7 2 2 0 1 0-.7-3L8.3 5.4A2 2 0 1 0 7 4z"/>',
  muscular:'<path d="M5 15c0-5 3-9 7-10 1 2 0 4-2 5 3 0 6 1 8 4 1 2 0 5-3 5H8c-2 0-3-2-3-4z"/>',
  integumentary:'<path d="M3 9c3-2 6-2 9 0s6 2 9 0M3 14c3-2 6-2 9 0s6 2 9 0M3 19c3-2 6-2 9 0s6 2 9 0"/>',
  reproductive:'<circle cx="9" cy="12" r="4.5"/><circle cx="15" cy="12" r="4.5"/>',
};
const SYS = [
 {id:'circulatory',sub:'Heart, arteries, veins',name:'Circulatory',c:'#ff4d61',tx:1,layer:'circulatory',job:'Heart and blood vessels deliver oxygen, food and hormones to every cell, and carry waste away.',fact:'Laid end to end, your blood vessels would wrap around the Earth more than twice.',hub:[213,239]},
 {id:'respiratory',sub:'Lungs, trachea, diaphragm',name:'Respiratory',c:'#4fc6ff',tx:1,layer:'respiratory',job:'Lungs pull in oxygen and push out carbon dioxide, about 20,000 breaths a day.',fact:'Oxygen crosses from your lungs into your blood in less than a second.',hub:[170,250]},
 {id:'digestive',sub:'Stomach, liver, intestines',name:'Digestive',c:'#ff9d3c',tx:1,layer:'digestive',job:'Breaks food into nutrients small enough to pass into the blood.',fact:'Food takes about 1 to 3 days to travel all the way through.',hub:[222,315]},
 {id:'nervous',sub:'Brain, spinal cord, nerves',name:'Nervous',c:'#b48cff',tx:1,layer:'nervous',job:'Brain, spinal cord and nerves send fast electrical signals to control the body.',fact:'The fastest nerve signals travel about 120 meters a second.',hub:[200,45]},
 {id:'sensory',sub:'Eyes, tongue, touch',name:'Sensory',c:'#e6f0ff',tx:0,layer:'sensory',job:'Eyes, tongue, ears, nose and skin turn the outside world into nerve signals.',fact:'Your tongue has between 2,000 and 8,000 taste buds.',hub:[217,77]},
 {id:'endocrine',sub:'Pituitary, adrenals, pancreas',name:'Endocrine',c:'#58e39b',tx:1,layer:'endocrine',job:'Glands release hormones, slow chemical messages that travel in the blood.',fact:'The pituitary gland is the size of a pea but controls many other glands.',hub:[200,70]},
 {id:'immune',sub:'Spleen, thymus, white cells',name:'Immune',c:'#c6f25a',tx:1,layer:'immune',job:'White blood cells, spleen and thymus find and destroy germs.',fact:'The thymus trains T cells and is largest around the teenage years.',hub:[249,320]},
 {id:'lymphatic',sub:'Lymph nodes and ducts',name:'Lymphatic',c:'#2fd6c3',tx:0,layer:null,job:'Lymph vessels and nodes drain extra fluid and carry immune cells back to the blood.',fact:'You have around 600 lymph nodes. They swell when they are fighting an infection.',hub:[160,212]},
 {id:'urinary',sub:'Kidneys, ureters, bladder',name:'Urinary',c:'#ffd166',tx:1,layer:'urinary',job:'Kidneys filter the blood and make urine; the bladder stores it.',fact:'Your kidneys filter about 180 liters of fluid every day.',hub:[172,355]},
 {id:'skeletal',sub:'206 bones, marrow',name:'Skeletal',c:'#e8e2d4',tx:1,layer:'skeletal',job:'206 bones hold you up, protect organs and make new blood cells in the marrow.',fact:'Bone marrow makes about 2 million red blood cells every second.',hub:[252,590]},
 {id:'muscular',sub:'600+ muscles',name:'Muscular',c:'#f0806a',tx:1,layer:'muscular',job:'More than 600 muscles pull on bones to move you, and keep your heart beating.',fact:'Muscles make most of your body heat.',hub:[150,620]},
 {id:'integumentary',sub:'Skin, hair, nails',name:'Integumentary',c:'#d7ae86',tx:1,layer:'integumentary',job:'Skin, hair and nails protect you, sense touch and control temperature.',fact:'Skin is your largest organ, covering about 2 square meters.',hub:[300,470]},
 {id:'reproductive',sub:'Reproductive organs, hormones',name:'Reproductive',c:'#ff7ac8',tx:1,layer:'reproductive',job:'Makes the cells and hormones that allow new life, and drives growth in puberty.',fact:'Reproductive hormones start the growth spurt of the teenage years.',hub:[200,505]},
];
const S = Object.fromEntries(SYS.map(s=>[s.id,s]));
const LINKS = [
 ['respiratory','circulatory','Oxygen into the blood, carbon dioxide out'],
 ['digestive','circulatory','Nutrients pass into the blood'],
 ['circulatory','urinary','Kidneys clean the blood'],
 ['nervous','muscular','Signals tell muscles to move'],
 ['nervous','sensory','Sight, taste and touch signals'],
 ['nervous','endocrine','The brain controls the hormone glands'],
 ['endocrine','circulatory','Hormones ride in the blood'],
 ['immune','lymphatic','White cells travel in lymph'],
 ['lymphatic','circulatory','Lymph drains back into the veins'],
 ['skeletal','muscular','Muscles pull on bones'],
 ['skeletal','circulatory','Marrow makes new blood cells'],
 ['integumentary','nervous','Touch, heat and pain signals'],
 ['integumentary','immune','Skin is the first wall against germs'],
 ['digestive','endocrine','The pancreas releases insulin'],
 ['reproductive','endocrine','Hormones of growth and puberty'],
 ['respiratory','muscular','The diaphragm pulls air in'],
 ['circulatory','muscular','Blood brings oxygen to muscles'],
 ['digestive','lymphatic','Fats are absorbed into lymph'],
 ['nervous','respiratory','The brainstem sets your breathing pace'],
 ['integumentary','circulatory','Skin vessels release heat'],
 ['urinary','endocrine','Kidneys make a hormone for red blood cells'],
 ['immune','circulatory','White cells patrol in the blood'],
];
// organ cards: key -> info; structures map to a key via ALIAS
const ALIAS = {lung_l:'lungs',lung_r:'lungs',kidney_l:'kidneys',kidney_r:'kidneys',adrenal_l:'adrenals',adrenal_r:'adrenals',eye_l:'eyes',eye_r:'eyes',ureter_l:'ureters',ureter_r:'ureters',femur_l:'femur',femur_r:'femur',ribs_l:'ribs',ribs_r:'ribs',brainstem:'brainstem',quadriceps_l:'quadriceps',quadriceps_r:'quadriceps',
 ...Object.fromEntries(['carotid','jugular','arteries_arm','veins_arm','arteries_leg','veins_leg','arteries_kidney','veins_kidney'].flatMap(k=>[[k+'_l',k],[k+'_r',k]]))};
const INFO = {
 brain:{n:'Brain',s:'nervous',p:'The control center. It thinks, remembers and runs the body without you noticing.',st:[['Weight','1.4 kg',.5],['Nerve cells','86 billion',.9],['Share of body energy','20%',.2]]},
 cerebellum:{n:'Cerebellum',s:'nervous',p:'Keeps your balance and makes movements smooth.',st:[['Share of brain weight','10%',.1],['Share of brain nerve cells','About 80%',.8]]},
 brainstem:{n:'Brainstem',s:'nervous',p:'Runs breathing, heartbeat and sleep on autopilot.',st:[['Length','About 7.5 cm',.3]]},
 spinal_cord:{n:'Spinal cord',s:'nervous',p:'The main cable carrying signals between brain and body.',st:[['Length','About 45 cm',.45],['Fastest signals','120 m/s',.9]]},
 heart:{n:'Heart',s:'circulatory',p:'A four-chambered pump that pushes blood around the body.',st:[['Beats per day','About 100,000',.7],['Blood pumped at rest','5 L/min',.4],['Weight','About 300 g',.25]]},
 aorta:{n:'Aorta',s:'circulatory',p:'The biggest artery. Every drop of oxygen-rich blood leaves the heart through it.',st:[['Width','About 2.5 cm',.5]]},
 vena_cava_inferior:{n:'Vena cava',s:'circulatory',p:'The largest vein, bringing blood back to the heart.',st:[['Width','Up to 2.5 cm',.5]]},
 vena_cava_superior:{n:'Upper vena cava',s:'circulatory',p:'A big, short vein that brings blood from the head and arms back to the heart.',st:[]},
 carotid:{n:'Carotid artery',s:'circulatory',p:'Carries blood up to your brain, one on each side. You can feel its pulse on the side of your neck.',st:[]},
 jugular:{n:'Jugular vein',s:'circulatory',p:'Brings blood from your head back down to the heart.',st:[]},
 arteries_arm:{n:'Arm artery',s:'circulatory',p:'Carries oxygen-rich blood from the heart to the arm and hand. You can feel its pulse at your wrist.',st:[]},
 veins_arm:{n:'Arm vein',s:'circulatory',p:'Brings blood from the hand and arm back to the heart.',st:[]},
 arteries_leg:{n:'Leg artery',s:'circulatory',p:'Carries oxygen-rich blood from the heart down to the leg and foot.',st:[]},
 veins_leg:{n:'Leg vein',s:'circulatory',p:'Brings blood from the foot back up to the heart. Small valves inside stop it from sliding down.',st:[]},
 arteries_kidney:{n:'Kidney artery',s:'circulatory',p:'Brings blood to the kidney to be cleaned.',st:[]},
 veins_kidney:{n:'Kidney vein',s:'circulatory',p:'Carries cleaned blood from the kidney back toward the heart.',st:[]},
 lungs:{n:'Lungs',s:'respiratory',p:'Spongy organs where oxygen enters the blood and carbon dioxide leaves.',st:[['Breaths per minute at rest','12 to 20',.3],['Tiny air sacs','300 to 500 million',.85],['Inner surface','About 70 m²',.7]]},
 trachea:{n:'Trachea',s:'respiratory',p:'The windpipe, held open by C-shaped rings of cartilage.',st:[['Length','10 to 12 cm',.3]]},
 bronchi:{n:'Bronchi',s:'respiratory',p:'The trachea splits into two bronchi, which branch like a tree inside the lungs.',st:[['Branching levels','About 23',.6]]},
 diaphragm:{n:'Diaphragm',s:'respiratory',p:'A dome of muscle under the lungs. It pulls down to suck air in.',st:[['Moves with each breath','1 to 10 cm',.4]]},
 larynx:{n:'Larynx',s:'respiratory',p:'The voice box. Air passing its vocal cords makes your voice.',st:[]},
 esophagus:{n:'Esophagus',s:'digestive',p:'A muscular tube that squeezes food down to the stomach.',st:[['Length','About 25 cm',.4],['Trip time','About 8 seconds',.2]]},
 stomach:{n:'Stomach',s:'digestive',p:'Churns food with acid and enzymes into a thick liquid.',st:[['Holds after a meal','About 1 L',.5],['Acid strength (pH)','1.5 to 3.5',.85],['Food stays','2 to 4 hours',.4]]},
 liver:{n:'Liver',s:'digestive',p:'Cleans the blood, stores energy and makes bile to break down fat.',st:[['Weight','About 1.5 kg',.6],['Jobs','More than 500',.9]]},
 gallbladder:{n:'Gallbladder',s:'digestive',p:'Stores bile from the liver and squirts it into the intestine after a fatty meal.',st:[['Holds','About 50 mL',.2]]},
 pancreas:{n:'Pancreas',s:'endocrine',p:'Makes digestive juice, and the hormone insulin that controls blood sugar.',st:[['Length','About 15 cm',.35],['Juice per day','1 to 1.5 L',.5]]},
 small_intestine:{n:'Small intestine',s:'digestive',p:'Where most nutrients pass into the blood, through millions of tiny villi.',st:[['Length','About 6 m',.85],['Time spent here','3 to 5 hours',.45]]},
 colon:{n:'Large intestine',s:'digestive',p:'Soaks water back up and packs what is left into waste.',st:[['Length','About 1.5 m',.3],['Helpful bacteria','Trillions',.95]]},
 appendix:{n:'Appendix',s:'digestive',p:'A small pouch that may store helpful gut bacteria.',st:[['Length','About 9 cm',.15]]},
 salivary_glands:{n:'Salivary glands',s:'digestive',p:'Make saliva, which starts breaking down starch.',st:[['Saliva per day','1 to 1.5 L',.4]]},
 pharynx:{n:'Pharynx',s:'digestive',p:'The throat, shared by air and food.',st:[]},
 tongue:{n:'Tongue',s:'sensory',p:'A muscle covered in taste buds that also moves food while you chew.',st:[['Taste buds','2,000 to 8,000',.5]]},
 eyes:{n:'Eyes',s:'sensory',p:'Focus light onto the retina, which turns it into nerve signals.',st:[['Size','About 2.5 cm',.25],['Colors told apart','About a million',.8]]},
 kidneys:{n:'Kidneys',s:'urinary',p:'Filter the blood, remove waste and balance water and salt.',st:[['Fluid filtered per day','About 180 L',.9],['Urine per day','1 to 2 L',.2],['Size','A fist each',.3]]},
 ureters:{n:'Ureters',s:'urinary',p:'Tubes that carry urine from the kidneys to the bladder.',st:[['Length','25 to 30 cm',.4]]},
 bladder:{n:'Bladder',s:'urinary',p:'A stretchy bag that stores urine.',st:[['Holds','400 to 600 mL',.5]]},
 pituitary:{n:'Pituitary gland',s:'endocrine',p:'The master gland. It makes growth hormone and tells other glands what to do.',st:[['Size','A pea',.1]]},
 adrenals:{n:'Adrenal glands',s:'endocrine',p:'Release adrenaline for fight or flight, and cortisol for stress.',st:[['Weight each','About 5 g',.1]]},
 thymus:{n:'Thymus',s:'immune',p:'Trains T cells to tell germs from your own cells.',st:[['Biggest at','Puberty',.6]]},
 spleen:{n:'Spleen',s:'immune',p:'Filters the blood, recycles old red cells and stores white cells.',st:[['Weight','About 150 g',.25]]},
 skin:{n:'Skin',s:'integumentary',p:'Your outer wall. It keeps germs out, feels touch and sweats to cool you.',st:[['Area','About 2 m²',.6],['Outer layer renews','About every 4 weeks',.4]]},
 femur:{n:'Femur',s:'skeletal',p:'The thigh bone, the longest and strongest bone in the body.',st:[['Share of height','About a quarter',.25]]},
 skull:{n:'Skull',s:'skeletal',p:'A helmet of 22 bones that protects the brain.',st:[['Bones','22',.2]]},
 ribs:{n:'Ribs',s:'skeletal',p:'Twelve pairs of curved bones that cage the heart and lungs.',st:[['Pairs','12',.3]]},
 pelvis:{n:'Pelvis',s:'skeletal',p:'A bowl of bone that carries your upper body onto your legs.',st:[]},
 quadriceps:{n:'Quadriceps',s:'muscular',p:'Four muscles at the front of the thigh that straighten the knee.',st:[['Muscles in the group','4',.3]]},
 reproductive:{n:'Reproductive organs',s:'reproductive',p:'Make reproductive cells and the hormone testosterone.',st:[]},
 prostate:{n:'Prostate',s:'reproductive',p:'A gland that adds fluid to semen.',st:[]},
};
// flows: [system, route, color, count, speed(world/s), size, reverse]
const VEN='#5f8dff', ART='#ff4d61', PUL='#b78cff';
const FLOWS = [];
const F=(s,r,c,n,v,z=1.4,rev=0)=>FLOWS.push({s,r,c,n,v,z,rev});
['head_l','head_r','hand_l','hand_r','foot_l','foot_r','kidney_l','kidney_r','gut'].forEach(k=>{F('circulatory','art_'+k,ART,k.startsWith('foot')?16:10,46,1.5);F('circulatory','ven_'+k,VEN,k.startsWith('foot')?14:9,32,1.4)});
['pul_l','pul_r'].forEach(k=>{F('circulatory',k,PUL,5,30,1.4);F('circulatory',k,ART,4,30,1.3,1)});
F('respiratory','air_trachea','#bff4ff',8,30,1.5);
['l','r'].forEach(s=>{F('respiratory','air_bronchus_'+s,'#bff4ff',4,30,1.4);for(let i=0;i<8;i++){F('respiratory',`air_br_${s}${i}`,'#bff4ff',2,22,1.2);F('respiratory',`air_br_${s}${i}`,'#8b9bb3',1,22,1.1,1)}});
F('digestive','food_eso','#ffb15c',3,12,1.8);F('digestive','food_stomach','#ffb15c',3,8,1.8);F('digestive','food_si','#ffb15c',12,10,1.6);F('digestive','food_colon','#c98a4a',6,7,1.8);F('digestive','nutri_portal','#ffe08a',4,14,1.4);F('digestive','nutri_liver_ivc','#ffe08a',3,14,1.4);
F('nervous','nrv_spine','#c9a8ff',10,150,1.2);F('nervous','nrv_spine','#c9a8ff',6,150,1.1,1);F('nervous','nrv_vagus','#c9a8ff',4,90,1.1);
['hand_l','hand_r','foot_l','foot_r'].forEach(k=>{F('nervous','nrv_'+k,'#c9a8ff',5,170,1.1);F('nervous','nrv_'+k,'#f2ecff',3,170,1,1)});
['nrv_eye_l','nrv_eye_r','nrv_tongue'].forEach(k=>F('sensory',k,'#f4f8ff',3,60,1.2));
F('sensory','nrv_hand_l','#f4f8ff',2,150,1.1,1);F('sensory','nrv_hand_r','#f4f8ff',2,150,1.1,1);
['hrm_pituitary','hrm_adrenal_l','hrm_pancreas'].forEach(k=>F('endocrine',k,'#6ff0ab',5,12,1.6));
F('endocrine','art_kidney_l','#6ff0ab',2,30,1.4);F('endocrine','art_foot_r','#6ff0ab',3,30,1.4);
F('immune','imm_spleen','#d4ff6e',5,10,1.7);F('immune','imm_thymus','#d4ff6e',3,8,1.7);F('immune','art_hand_r','#d4ff6e',3,22,1.6);F('immune','art_foot_l','#d4ff6e',4,22,1.6);
['lym_leg_l','lym_leg_r','lym_arm_l','lym_arm_r','lym_duct','lym_gut'].forEach(k=>F('lymphatic',k,'#3ee6d2',k==='lym_duct'?8:6,7,1.5));
['uri_l','uri_r'].forEach(k=>F('urinary',k,'#ffd76e',4,9,1.6));F('urinary','art_kidney_l','#ffd76e',2,30,1.2);F('urinary','art_kidney_r','#ffd76e',2,30,1.2);
F('skeletal','mar_femur_l','#ff6b7a',4,9,1.5);F('skeletal','mar_femur_r','#ff6b7a',4,9,1.5);
['art_hand_l','art_hand_r','art_foot_l','art_foot_r'].forEach(k=>F('muscular',k,'#ffa48f',4,40,1.3));
F('reproductive','hrm_repro','#ff8fd2',5,11,1.6);
const LYMPH_NODES=[[186,140],[214,140],[180,150],[220,150],[152,214],[248,214],[146,222],[254,222],[200,395],[192,405],[208,402],[168,500],[232,500],[162,508],[238,508],[178,206],[222,206]];

// scenarios
const SCN = {
 pizza:{name:'Eat pizza',icon:'digestive',sys:'digestive',tokens:[['Crust','carbs → glucose','#ffb15c'],['Cheese','protein + fat','#ffe08a'],['Sauce','vitamins + fiber','#ff6b5a'],['Pepperoni','protein, fat, salt','#e8846a']],steps:[
  {t:'Mouth',time:'0 min',x:'Teeth tear the crust and cheese into small pieces. Saliva starts turning the crust\'s starch into sugar.',f:[200,112,3.4],hl:['tongue','salivary_glands','pharynx'],r:null,fx:{}},
  {t:'Esophagus',time:'8 seconds',x:'You swallow. Rings of muscle squeeze each bite down to the stomach in waves.',f:[204,215,2.2],hl:['esophagus'],r:'food_eso',fx:{}},
  {t:'Stomach',time:'2 to 4 hours',x:'Acid and enzymes break the proteins in the cheese and pepperoni into smaller pieces. The stomach churns it all into a thick liquid.',f:[224,316,3.2],hl:['stomach'],r:'food_stomach',fx:{}},
  {t:'Small intestine',time:'3 to 5 hours',x:'Juice from the pancreas and bile from the liver finish the job. Crust becomes glucose, cheese becomes amino acids and fats, and they pass through the villi into the blood.',f:[205,410,2.6],hl:['small_intestine','pancreas','gallbladder'],r:'food_si',fx:{gl:30}},
  {t:'Liver',time:'minutes later',x:'Blood from the gut goes to the liver first. It stores extra glucose for later and checks the blood for anything harmful.',f:[178,304,3],hl:['liver'],r:'nutri_portal',fx:{gl:10}},
  {t:'Heart and blood',time:'about a minute',x:'The nutrients reach the heart, which pumps them to every part of the body.',f:[210,240,2.8],hl:['heart','vena_cava_inferior','aorta'],r:'nutri_liver_ivc',fx:{hr:6}},
  {t:'Muscles and brain',time:'all day',x:'Cells burn the glucose for energy. Your brain alone uses about a fifth of it. Amino acids from the cheese help build and repair muscle.',f:[200,470,1],hl:['brain'],r:null,burst:['art_head_l','art_head_r','art_hand_l','art_hand_r','art_foot_l','art_foot_r'],fx:{en:420}},
  {t:'Large intestine',time:'1 to 2 days',x:'Water is soaked back up. Fiber from the sauce and crust, which you cannot digest, feeds gut bacteria and leaves the body.',f:[205,420,2.4],hl:['colon','appendix'],r:'food_colon',fx:{}},
 ]},
 sprint:{name:'Sprint',icon:'muscular',sys:'muscular',tokens:[],steps:[
  {t:'Go signal',time:'0.2 seconds',x:'Your brain fires signals down the spinal cord and leg nerves to the muscles.',f:[200,470,1],sys:'nervous',burst:['nrv_foot_l','nrv_foot_r','nrv_spine'],fx:{}},
  {t:'Heart speeds up',time:'seconds',x:'Adrenaline and nerve signals push your heart from about 75 to over 160 beats a minute.',f:[210,240,2.4],sys:'circulatory',hl:['heart'],fx:{hr:90},spd:2.4},
  {t:'Breathing doubles',time:'seconds',x:'The brainstem makes you breathe faster and deeper to bring in more oxygen.',f:[200,235,2.2],sys:'respiratory',hl:['lung_l','lung_r','diaphragm'],fx:{br:24},spd:2.4},
  {t:'Muscles burn fuel',time:'the whole run',x:'Leg muscles burn glucose with oxygen. When oxygen runs short they make lactate, which causes the burn.',f:[200,700,1.6],sys:'muscular',fx:{en:-180},spd:2.4},
  {t:'Skin cools you',time:'minutes',x:'Blood rushes to the skin and you sweat. The evaporating sweat carries heat away.',f:[200,470,1],sys:'integumentary',fx:{tp:.8,wa:-2},spd:1.8,heat:3},
 ]},
 cold:{name:'Catch a cold',icon:'immune',sys:'immune',tokens:[],steps:[
  {t:'Virus gets in',time:'day 0',x:'A cold virus lands in your nose and starts copying itself inside the cells there.',f:[200,100,3.4],sys:'respiratory',virus:1,fx:{}},
  {t:'Alarm raised',time:'day 1',x:'Infected cells send alarm signals. Lymph nodes in your neck swell as immune cells multiply.',f:[200,150,3],sys:'lymphatic',fx:{}},
  {t:'White cells attack',time:'days 1 to 3',x:'White blood cells stream from the blood, spleen and lymph nodes to the throat and nose to destroy infected cells.',f:[200,220,1.8],sys:'immune',hl:['spleen','thymus'],virus:1,fx:{}},
  {t:'Fever',time:'day 2',x:'Your brain raises your temperature, which slows the virus and speeds up immune cells.',f:[200,60,3],sys:'nervous',hl:['brain'],fx:{tp:1.6,hr:14}},
  {t:'Memory',time:'day 7',x:'The virus is cleared. Memory cells stay behind so your body reacts faster next time.',f:[200,470,1],sys:'immune',fx:{tp:-1.6,hr:-14}},
 ]},
 water:{name:'Drink water',icon:'urinary',sys:'urinary',tokens:[],steps:[
  {t:'Swallow',time:'0 min',x:'Water goes down the esophagus to the stomach.',f:[204,215,2.2],sys:'digestive',r:'food_eso',hl:['esophagus'],fx:{}},
  {t:'Into the blood',time:'5 to 20 minutes',x:'Most water is absorbed through the small intestine into the blood.',f:[205,410,2.6],sys:'digestive',r:'food_si',hl:['small_intestine'],fx:{wa:3}},
  {t:'Kidneys filter',time:'about an hour',x:'The kidneys keep the water you need and send the rest, with waste, down the ureters.',f:[200,350,2.8],sys:'urinary',hl:['kidney_l','kidney_r'],r:'uri_l',fx:{}},
  {t:'Bladder fills',time:'hours',x:'Urine collects in the bladder. Stretch sensors tell the brain when it is time to go.',f:[201,488,3.4],sys:'urinary',hl:['bladder'],fx:{}},
 ]},
 sleep:{name:'Fall asleep',icon:'nervous',sys:'nervous',tokens:[],steps:[
  {t:'Wind down',time:'10 pm',x:'As it gets dark, your brain releases melatonin and your body starts to slow down.',f:[200,60,3],sys:'nervous',hl:['brain','pituitary'],fx:{hr:-15,br:-4},spd:.5},
  {t:'Deep sleep',time:'11 pm',x:'Heart rate and breathing slow. The pituitary releases growth hormone, which builds bone and muscle in teens.',f:[200,70,3.4],sys:'endocrine',hl:['pituitary'],fx:{tp:-.3},spd:.4},
  {t:'Dreaming',time:'2 am',x:'In REM sleep your brain is as busy as when you are awake, sorting the day\'s memories.',f:[200,50,3.4],sys:'nervous',hl:['brain'],fx:{},spd:.6},
  {t:'Wake up',time:'7 am',x:'Cortisol from the adrenal glands rises to help you wake up.',f:[200,470,1],sys:'endocrine',hl:['adrenal_l','adrenal_r'],fx:{hr:15,br:4,tp:.3},spd:1},
 ]},
 cut:{name:'Cut a finger',icon:'integumentary',sys:'integumentary',tokens:[],steps:[
  {t:'Ouch',time:'0 seconds',x:'A paper cut slices through the skin on your finger. Pain sensors fire, and the signal races up the arm nerve to your spinal cord and brain.',f:[62,515,3.4],sys:'nervous',hl:['hand_r'],burst:['nrv_hand_r'],brev:1,fx:{hr:8}},
  {t:'Vessels squeeze',time:'seconds',x:'Tiny arteries near the cut tighten up to slow the bleeding.',f:[70,470,2.6],sys:'circulatory',hl:['arteries_arm_r'],fx:{}},
  {t:'Platelets plug it',time:'1 to 5 minutes',x:'Platelets stick to the torn edges and to each other. A protein called fibrin weaves a net that traps red cells, and the net becomes a clot.',f:[62,515,3.4],sys:'circulatory',burst:['art_hand_r'],fx:{}},
  {t:'White cells clean up',time:'hours',x:'White blood cells squeeze out of the vessels and eat any bacteria that got in. The redness and warmth come from extra blood bringing them in.',f:[70,490,2.6],sys:'immune',burst:['art_hand_r'],fx:{tp:.2}},
  {t:'New skin',time:'about a week',x:'Skin cells at the edges multiply and crawl across the gap under the scab. When the new skin is ready, the scab falls off.',f:[62,515,3.4],sys:'integumentary',fx:{hr:-8,tp:-.2}},
 ]},
 candy:{name:'Candy rush',icon:'endocrine',sys:'endocrine',tokens:[],steps:[
  {t:'Sweet!',time:'0 min',x:'Candy is almost pure sugar. Taste buds send a "sweet" signal to the brain, and its reward center lights up.',f:[200,100,3.4],sys:'sensory',hl:['tongue','brain'],burst:['nrv_tongue'],fx:{}},
  {t:'Sugar floods in',time:'15 to 30 min',x:'Simple sugar needs almost no digesting. It slips through the small intestine into the blood, and blood sugar shoots up.',f:[205,410,2.6],sys:'digestive',hl:['small_intestine'],r:'food_si',fx:{gl:60}},
  {t:'Insulin',time:'minutes',x:'The pancreas senses the high sugar and releases the hormone insulin into the blood.',f:[201,335,3.4],sys:'endocrine',hl:['pancreas'],burst:['hrm_pancreas'],fx:{}},
  {t:'Cells unlock',time:'30 to 60 min',x:'Insulin works like a key. Muscle, fat and liver cells open up and pull sugar out of the blood to burn it or store it.',f:[200,470,1],sys:'circulatory',hl:['liver'],burst:['art_head_l','art_head_r','art_hand_l','art_hand_r','art_foot_l','art_foot_r'],fx:{gl:-45,en:200}},
  {t:'The crash',time:'1 to 2 hours',x:'Blood sugar can dip below where it started, so you feel tired and hungry again. Food with fiber and protein releases sugar slowly and avoids the crash.',f:[200,470,1],sys:'endocrine',fx:{gl:-25,en:-200},spd:.7},
 ]},
 scared:{name:'Get scared',icon:'endocrine',sys:'endocrine',tokens:[],steps:[
  {t:'Something moves!',time:'0.1 seconds',x:'Your eyes catch a shape in the dark. The signal reaches the amygdala, the brain\'s alarm, before you even know what it is.',f:[200,68,3.4],sys:'sensory',hl:['eye_l','eye_r','brain'],burst:['nrv_eye_l','nrv_eye_r'],fx:{}},
  {t:'Alarm down the spine',time:'0.2 seconds',x:'The brain fires the "fight or flight" nerves that run down the spinal cord to the organs.',f:[200,250,1.4],sys:'nervous',hl:['brain','spinal_cord'],burst:['nrv_spine'],fx:{}},
  {t:'Adrenaline',time:'1 second',x:'The adrenal glands on top of your kidneys pour adrenaline into the blood.',f:[214,330,3.6],sys:'endocrine',hl:['adrenal_l','adrenal_r'],burst:['hrm_adrenal_l'],fx:{hr:45,gl:20}},
  {t:'Ready to run',time:'seconds',x:'Your heart pounds, airways open wider, pupils grow and the liver releases sugar for fast fuel. Digestion pauses, which you feel as butterflies.',f:[205,270,2],sys:'circulatory',hl:['heart','lung_l','lung_r','liver'],fx:{br:10,en:120},spd:2.2},
  {t:'False alarm',time:'minutes',x:'It was just a coat on a chair. The vagus nerve slows your heart again, but adrenaline takes a few minutes to wear off, so you stay jumpy.',f:[200,470,1],sys:'nervous',burst:['nrv_vagus'],fx:{hr:-45,br:-10,gl:-20,en:-120}},
 ]},
 breath:{name:'Hold your breath',icon:'respiratory',sys:'respiratory',tokens:[],steps:[
  {t:'Big breath in',time:'0 seconds',x:'Your diaphragm pulls down and your lungs fill with about 3 liters of air.',f:[200,250,2.2],hl:['lung_l','lung_r','diaphragm'],burst:['air_trachea','air_bronchus_l','air_bronchus_r'],fx:{}},
  {t:'Holding',time:'30 seconds',x:'No new air comes in. Blood keeps taking oxygen from the lungs and dropping off carbon dioxide, so CO2 builds up inside.',f:[205,240,2.4],sys:'circulatory',hl:['heart','pulmonary_vessels'],fx:{br:-20,ox:-3},spd:.6},
  {t:'Brainstem alarm',time:'60 seconds',x:'Sensors notice the rising CO2 more than the falling oxygen. The brainstem sends stronger and stronger signals to the diaphragm, and you feel a burning urge to breathe.',f:[200,75,3.4],sys:'nervous',hl:['brainstem'],burst:['nrv_spine'],fx:{hr:10,ox:-3}},
  {t:'Gasp',time:'about 90 seconds',x:'The brainstem wins and you gasp. A few deep breaths blow off the extra CO2 and refill your blood with oxygen.',f:[200,250,2.2],hl:['lung_l','lung_r','diaphragm','trachea'],burst:['air_trachea','air_bronchus_l','air_bronchus_r'],fx:{br:20,ox:6,hr:-10},spd:1.6},
 ]},
 bone:{name:'Break a bone',icon:'skeletal',sys:'skeletal',tokens:[],steps:[
  {t:'Crack',time:'0 seconds',x:'A hard fall bends the thigh bone past its limit and it breaks. The femur is the strongest bone in the body, so this takes a lot of force.',f:[250,590,2.6],hl:['femur_l'],fx:{hr:20}},
  {t:'Pain and swelling',time:'minutes',x:'Pain signals race up the leg nerve. Torn blood vessels inside the bone bleed and form a big clot around the break.',f:[240,640,1.8],sys:'nervous',hl:['femur_l'],burst:['nrv_foot_l'],brev:1,fx:{}},
  {t:'Clean-up crew',time:'days 1 to 5',x:'Immune cells arrive to clear away dead bone and old blood. The leg is swollen, warm and sore.',f:[250,600,2.4],sys:'immune',hl:['femur_l'],burst:['art_foot_l'],fx:{tp:.3}},
  {t:'Bridge the gap',time:'weeks 1 to 6',x:'Bone-building cells lay down cartilage, then new bone, that bridges the gap like glue. A cast holds the pieces still while this happens.',f:[250,590,2.6],hl:['femur_l'],burst:['mar_femur_l'],fx:{tp:-.3,hr:-20}},
  {t:'Remodel',time:'months',x:'The lumpy patch is slowly reshaped into strong, smooth bone. Kids heal faster than adults because their bones are still growing.',f:[230,600,1.6],hl:['femur_l','femur_r'],fx:{}},
 ]},
 grow:{name:'Growth spurt',icon:'reproductive',sys:'endocrine',tokens:[],steps:[
  {t:'Brain flips the switch',time:'around age 8 to 14',x:'At puberty, the hypothalamus deep in the brain starts sending pulses of a signal hormone to the pituitary gland just below it.',f:[200,62,3.6],sys:'nervous',hl:['brain','pituitary'],fx:{}},
  {t:'Growth hormone',time:'mostly at night',x:'The pituitary releases growth hormone in bursts, mostly during deep sleep. That is one reason teens need 8 to 10 hours of sleep.',f:[200,70,3.4],hl:['pituitary'],burst:['hrm_pituitary'],fx:{},spd:.6},
  {t:'Puberty hormones',time:'months',x:'The pituitary also tells the testes or ovaries to make testosterone or estrogen. These hormones speed up growth and change the body.',f:[200,500,2.6],sys:'reproductive',hl:['reproductive'],burst:['hrm_repro'],fx:{}},
  {t:'Growth plates',time:'2 to 3 years',x:'Near the ends of long bones like the femur are growth plates made of cartilage. They add new bone, so legs and arms get longer. Teens can grow 8 to 10 cm in a year.',f:[200,600,1.5],sys:'skeletal',hl:['femur_l','femur_r'],burst:['mar_femur_l','mar_femur_r'],fx:{en:-100}},
  {t:'Plates close',time:'late teens',x:'Eventually estrogen and testosterone turn the growth plates into solid bone. After that you stop getting taller.',f:[200,470,1],sys:'skeletal',fx:{en:100}},
 ]},
};

// ================= STYLE =================
// tint params: base color shaded by diffuse; mixed toward rim color by rim; + spec. alpha = A*(a0 + aR*rim)
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const STY = {
 nebula:{
  dark:{skin:{c:'#163250',rim:'#a9eeff',amb:.2,rk:1,a0:.08,aR:.92,sp:.0},org:{amb:.22,rk:.55,rimTo:'#ffffff',rimT:.35,a0:.92,aR:.08,sp:.55,sat:1},boneC:'#cfe3f5',bg:'#04060c',grid:'rgba(120,180,255,.07)',lane:.18,glow:1,ink:'#e6f1ff'},
  light:{skin:{c:'#d7e1ec',rim:'#5d7895',amb:.88,rk:.9,a0:.5,aR:.5,sp:0},org:{amb:.5,rk:.5,rimTo:'#0b1726',rimT:.35,a0:1,aR:0,sp:.35,sat:1,dark:.18},boneC:'#f4f7fb',bg:'#e9eef4',grid:'rgba(20,60,120,.08)',lane:.22,glow:0,ink:'#0b1726'}},
 atlas:{
  light:{skin:{c:'#e2d0ab',rim:'#6b4e2a',amb:.82,rk:.8,a0:.55,aR:.45,sp:0},org:{amb:.42,rk:.6,rimTo:'#3a2815',rimT:.55,a0:.95,aR:0,sp:.15,sat:.62,dark:.12,toward:'#7a5a33'},boneC:'#f3e8cf',bg:'#efe5cf',grid:'rgba(110,80,40,.10)',lane:.25,glow:0,ink:'#2b2014'},
  dark:{skin:{c:'#2a2013',rim:'#d8b26a',amb:.3,rk:1,a0:.12,aR:.85,sp:0},org:{amb:.25,rk:.5,rimTo:'#f3dca6',rimT:.4,a0:.92,aR:.08,sp:.35,sat:.7,toward:'#d8b26a'},boneC:'#e9d9b5',bg:'#130f0a',grid:'rgba(216,178,106,.08)',lane:.2,glow:1,ink:'#efe3c8'}},
 vital:{
  light:{skin:{c:'#e3e5e8',rim:'#8c929b',amb:.9,rk:.9,a0:.6,aR:.4,sp:0},org:{amb:.5,rk:.45,rimTo:'#111214',rimT:.3,a0:1,aR:0,sp:.3,sat:.55,dark:.1,toward:'#8a9099'},boneC:'#f7f7f6',bg:'#f6f6f4',grid:'rgba(17,18,20,.06)',lane:.2,glow:0,ink:'#111214'},
  dark:{skin:{c:'#23262b',rim:'#7d838c',amb:.6,rk:1,a0:.4,aR:.6,sp:0},org:{amb:.3,rk:.45,rimTo:'#ffffff',rimT:.25,a0:.95,aR:.05,sp:.35,sat:.55,toward:'#9aa0a8'},boneC:'#d9dce0',bg:'#0d0e10',grid:'rgba(255,255,255,.05)',lane:.18,glow:1,ink:'#f1f2f3'}},
};
const LAYERS=['integumentary','skeletal','muscular','respiratory','digestive','urinary','reproductive','endocrine','immune','circulatory','nervous','sensory'];

// ================= STATE =================
const root=document.documentElement;
const CLASS=/[?&]class\b/.test(location.search); // opened beside a worksheet
const st={skin:'nebula',mode:'dark',vis:new Set(SYS.map(s=>s.id).filter(i=>i!=='muscular')),focus:null,sel:null,hover:null,web:false,speed:1,clock:7*60+42,scn:null,step:0,auto:false,t:0};
// The game uses one look: Nebula in dark mode.
st.skin='nebula';st.mode='dark';
const save=()=>{try{localStorage.setItem('bk3',JSON.stringify({skin:st.skin,mode:st.mode}))}catch(e){}};
const modeNow=()=>st.mode||(root.dataset.theme==='light'||root.dataset.theme==='dark'?root.dataset.theme:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'));
const applyTheme=()=>{root.dataset.skin=st.skin;root.dataset.mode=modeNow();document.querySelectorAll('[data-skin]').forEach(b=>b!==root&&b.setAttribute('aria-pressed',b.dataset.skin===st.skin));document.querySelectorAll('[data-mode]').forEach(b=>b!==root&&b.setAttribute('aria-pressed',b.dataset.mode===modeNow()));bgCache=null;gridCache=null;haloCache={};renderMini();};
new MutationObserver(()=>{if(!st.mode)applyTheme()}).observe(root,{attributes:true,attributeFilter:['data-theme']});

const $=s=>document.querySelector(s);
const cv=$('#map'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1;
const cam={x:200,y:490,s:1},tgt={x:200,y:490,s:1};
let fitS=1;
let DATA,IMG={},RAW={},TINT={},PATHS={},ROUTES={};
let bgCache=null,gridCache=null,haloCache={};

// ================= LOADING =================
const bar=$('#bar'),loadTxt=$('#loadTxt');
let loaded=0;const total=LAYERS.length+2;
const tick=(m)=>{loaded++;bar.style.width=(100*loaded/total)+'%';if(m)loadTxt.textContent=m};
async function boot(){
  applyTheme();
  const dataP=fetch('data.json').then(r=>r.json()).then(d=>{DATA=d;tick('Tracing routes…')});
  const PICS=[...LAYERS,'veins']; // veins are a second picture of the circulatory system, tinted blue
  const imgP=PICS.map(id=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>{IMG[id]=im;tick('Loading '+id+'…');res()};im.onerror=rej;im.src='img/'+id+'.webp'}));
  await Promise.all([dataP,...imgP]);
  for(const id of PICS){const c=document.createElement('canvas');c.width=IMG[id].naturalWidth;c.height=IMG[id].naturalHeight;const x=c.getContext('2d');x.drawImage(IMG[id],0,0);RAW[id]=x.getImageData(0,0,c.width,c.height)}
  for(const [k,o] of Object.entries(DATA.outlines)){if(o.d)PATHS[k]=new Path2D(o.d)}
  for(const [k,p] of Object.entries(DATA.routes))ROUTES[k]=resample(p);
  REAL={outlines:DATA.outlines,routes:DATA.routes,heat:DATA.heat};if(st.simple)simpleSwap();
  BKGAME.ready();initParticles();buildUI();resize();fit(true);
  $('#load').style.opacity=0;setTimeout(()=>$('#load').remove(),500);
  requestAnimationFrame(frame);
}

// ================= TINTING =================
function tint(id){return st.simple?simpleLayer(id):ageWarp(id,tintBase(id),'t'+st.skin+modeNow())}
function tintBase(id){
  const key=st.skin+modeNow()+id;if(TINT[key])return TINT[key];
  const P=STY[st.skin][modeNow()],raw=RAW[id],d=raw.data,n=d.length;
  const c=document.createElement('canvas');c.width=raw.width;c.height=raw.height;const x=c.getContext('2d');const out=x.createImageData(raw.width,raw.height),o=out.data;
  let base,rim,amb,rk,a0,aR,sp;
  if(id==='integumentary'){const q=P.skin;base=hex(q.c);rim=hex(q.rim);amb=q.amb;rk=q.rk;a0=q.a0;aR=q.aR;sp=q.sp}
  else{const q=P.org;let sc=hex(id==='skeletal'?P.boneC:id==='veins'?VEN:S[id].c);
    if(q.toward&&id!=='skeletal')sc=mixc(hex(q.toward),sc,q.sat);
    if(q.dark&&id!=='skeletal')sc=mixc(sc,[0,0,0],q.dark);
    base=sc;rim=mixc(sc,hex(q.rimTo),q.rimT);amb=q.amb;rk=q.rk;a0=q.a0;aR=q.aR;sp=q.sp;
    if(id==='muscular'){a0*=.85}}
  for(let i=0;i<n;i+=4){const A=d[i+3];if(!A){o[i+3]=0;continue}
    const dif=d[i]/255,rm=d[i+1]/255,spc=d[i+2]/255;const sh=amb+(1-amb)*dif;const t=Math.min(1,rm*rk);
    o[i]=Math.min(255,(base[0]*sh)*(1-t)+rim[0]*t+255*spc*sp);o[i+1]=Math.min(255,(base[1]*sh)*(1-t)+rim[1]*t+255*spc*sp);o[i+2]=Math.min(255,(base[2]*sh)*(1-t)+rim[2]*t+255*spc*sp);
    o[i+3]=Math.min(255,A*(a0+aR*rm))}
  x.putImageData(out,0,0);if(id==='circulatory')x.drawImage(tintBase('veins'),0,0);TINT[key]=c;return c;
}
function halo(id){const key=(st.simple?'simple':'')+st.skin+modeNow()+id+AGE.key;if(haloCache[key]!==undefined)return haloCache[key];
  const src=tint(id),c=document.createElement('canvas');c.width=src.width/2;c.height=src.height/2;const x=c.getContext('2d');
  if('filter' in x){x.filter='blur(5px)';x.drawImage(src,0,0,c.width,c.height);haloCache[key]=c}else haloCache[key]=null;return haloCache[key]}

// ================= SIMPLE LOOK =================
// The shapes live in simple.js. Switching looks swaps the outlines and routes in DATA,
// so clicking, labels, missions, the quest and the age slider need no special cases.
let REAL=null,SIMPLE=null,simpleImg={};
try{st.simple=localStorage.getItem('bkLook')!=='real'}catch(e){st.simple=true} // Simple comes first; only a saved choice of the detailed look changes that
const simpleWarp=()=>({key:AGE.key,d:ageWarpD,k:y=>AGE.g*ageSx(y),y:y=>wp(200,y)[1]});
// one pass as an image, for dimmed layers, the glow and the mini map
// small branches show when a system is in focus or few systems are on, so the full view stays calm
const simpleFine=id=>st.focus===id||(!st.focus&&st.vis.size<=4);
function simpleLayer(id,z){const fine=simpleFine(id),key=AGE.key+fine,slot=id+(z??'');let e=simpleImg[slot];if(e&&e.key===key)return e.c;
  if(!e){const c=document.createElement('canvas');c.width=800;c.height=1960;e=simpleImg[slot]={c}}
  e.key=key;const x=e.c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,e.c.width,e.c.height);x.scale(2,2);
  for(const o of BodySimple.ORDER)if(o[0]===id&&(z===undefined||o[1]===z))BodySimple.draw(x,o,simpleWarp(),fine);return e.c}
function drawSimple(dim){const sharp=cam.s*DPR>2.2&&!AGE.moving;
  for(const o of BodySimple.ORDER){const id=o[0];if(!st.vis.has(id))continue;let a=dim(id)*ageAlpha(id);if(a<=0)continue;if(id==='skeletal'&&!st.focus&&st.vis.size>4)a*=.5; // bones step back so the organs read first
    ctx.globalAlpha=a;
    if(sharp&&a>=1){ctx.save();BodySimple.draw(ctx,o,simpleWarp(),simpleFine(id));ctx.restore()}else ctx.drawImage(simpleLayer(id,o[1]),0,0,400,980)}}
function simpleSwap(){root.toggleAttribute('data-simple',st.simple);if(st.simple&&!SIMPLE)SIMPLE={outlines:BodySimple.outlines(REAL.outlines),routes:BodySimple.routes(REAL.routes),heat:BodySimple.heat()};
  Object.assign(DATA,st.simple?SIMPLE:REAL);for(const k in PATHS)delete PATHS[k];for(const k in BB)delete BB[k];
  for(const [k,o] of Object.entries(DATA.outlines))if(o.d)PATHS[k]=new Path2D(o.d);
  for(const [k,p] of Object.entries(DATA.routes))ROUTES[k]=resample(p);simpleParts()}
function simpleParts(){PARTS=PARTS.filter(p=>!p.extra);if(st.simple)PARTS.push(...BodySimple.FLOWS.map(f=>({...f,R:ROUTES[f.r]})))}
function setSimple(on){st.simple=on;try{localStorage.setItem('bkLook',on?'simple':'real')}catch(e){}
  simpleSwap();st.hover=null;bolus=null;if(st.sel&&!DATA.outlines[st.sel]&&!SP.on)st.sel=null;ageApply(AGE.age);$('#simpleBtn').setAttribute('aria-pressed',on);renderDossier();renderMini();
  if(!st.scn&&!st.quest&&!st.web&&!st.focus)fit()}

// ================= ROUTES & PARTICLES =================
function resample(p){const pts=[];let L=0;const seg=[];for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);seg.push(l);L+=l}
  const step=1;let acc=0,i=0;pts.push(p[0]);for(let d=step;d<L;d+=step){while(acc+seg[i]<d&&i<seg.length-1){acc+=seg[i];i++}const t=(d-acc)/seg[i];pts.push([p[i][0]+(p[i+1][0]-p[i][0])*t,p[i][1]+(p[i+1][1]-p[i][1])*t])}
  pts.push(p[p.length-1]);return {pts,L,raw:p}}
const at=(R,u)=>{u=Math.max(0,Math.min(.9999,u));return R.pts[Math.floor(u*(R.pts.length-1))]};
let PARTS=[];
function initParticles(){PARTS=FLOWS.filter(f=>ROUTES[f.r]).map(f=>({...f,R:ROUTES[f.r],ph:Math.random()}));simpleParts()}
const sprites={};
function sprite(col){const k=col+modeNow()+st.skin;if(sprites[k])return sprites[k];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const glow=STY[st.skin][modeNow()].glow;
  if(glow){const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.16,col);g.addColorStop(.42,col+'66');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,64,64)}
  else{const dc='rgb('+mixc(hex(col),[0,0,0],.32).map(Math.round).join(',')+')';x.fillStyle=col+'40';x.beginPath();x.arc(32,32,22,0,7);x.fill();x.fillStyle=dc;x.beginPath();x.arc(32,32,11,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3;x.stroke()}
  return sprites[k]=c}

// ================= CAMERA =================
function setCmdH(){root.style.setProperty('--cmdh',(document.getElementById('cmd').offsetHeight+22+safeB())+'px')}
function safeB(){return parseFloat(getComputedStyle(root).getPropertyValue('--sb'))||0} // the home bar on newer phones, see install.css
function placeAge(){const ab=document.getElementById('age'),tp=document.getElementById('top');if(!ab||!tp)return;const wide=innerWidth>=860;if(wide&&ab.parentNode!==tp){tp.insertBefore(ab,document.getElementById('vitals'));ab.classList.remove('pn')}else if(!wide&&ab.parentNode===tp){document.body.insertBefore(ab,document.getElementById('micbar'));ab.classList.add('pn')}}
function fitVitals(){const c=document.getElementById('vitals');if(!c)return;const vs=[...c.children];vs.forEach(v=>v.classList.remove('vfit'));for(let i=vs.length-1;i>0&&c.scrollWidth>c.clientWidth+1;i--)vs[i].classList.add('vfit')}
function resize(){placeAge();fitVitals();setCmdH();const tb=document.getElementById('top').getBoundingClientRect();root.style.setProperty('--top',(tb.bottom+10)+'px');DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;bgCache=null;computeFit()}
// the guessing games keep their card in a column on the right, when there is room for one
const gameSide=()=>W>=600&&!!(st.quest||myst);
function computeFit(){setCmdH();const narrow=W<=860,side=gameSide();const tt=parseFloat(getComputedStyle(root).getPropertyValue('--top'))||86;const cmdH=(document.getElementById('cmd').offsetHeight||120)+safeB();const sto=document.getElementById('story');const stH=(st.scn||st.quest)?(sto.offsetHeight||200)+cmdH+24:96;const l=narrow?12:railOn()||W<1180?246:340,r=side?sto.offsetWidth+24:narrow?12:(W<1180?296:340);const ab=document.getElementById('age');const abH=ab&&ab.parentNode.id!=='top'&&getComputedStyle(ab).display!=='none'&&ab.getBoundingClientRect().bottom>tt?ab.offsetHeight+8:0;let t=tt-6+abH,b=stH;if(side)b=cmdH+24;else if(st.quest){t=tt+(sto.offsetHeight||150)+10;b=cmdH+20}if(narrow){let top=H;for(const id of side?['cmd']:['rail','cmd','dos','story']){const el=document.getElementById(id);if(!el||getComputedStyle(el).display==='none')continue;const r=el.getBoundingClientRect();if(r.height&&r.top>H*.3)top=Math.min(top,r.top)}b=H-top+6}fitS=Math.min((W-l-r)/AGE.fw,(H-t-b)/AGE.fh);return {cx:l+(W-l-r)/2,cy:t+(H-t-b)/2}}
let fitC={cx:0,cy:0};
function fit(now){fitC=computeFit();tgt.s=fitS;tgt.x=200-(fitC.cx-W/2)/fitS;tgt.y=AGE.cy-(fitC.cy-H/2)/fitS;if(now)Object.assign(cam,tgt)}
function focusOn(x,y,z){[x,y]=wp(x,y);if(BodySpin.ready)x=200+(x-200)*Math.cos(SP.t);fitC=computeFit();tgt.s=fitS*z;tgt.x=x-(fitC.cx-W/2)/tgt.s;tgt.y=y-(fitC.cy-H/2)/tgt.s}
const w2s=(x,y)=>[(x-cam.x)*cam.s+W/2,(y-cam.y)*cam.s+H/2];
const s2w=(x,y)=>[(x-W/2)/cam.s+cam.x,(y-H/2)/cam.s+cam.y];

// ================= BACKGROUND =================
function drawBg(){
  if(!bgCache){bgCache=document.createElement('canvas');bgCache.width=W*DPR;bgCache.height=H*DPR;const x=bgCache.getContext('2d');x.scale(DPR,DPR);const P=STY[st.skin][modeNow()];x.fillStyle=P.bg;x.fillRect(0,0,W,H);
    const m=modeNow();
    if(st.skin==='nebula'){
      const neb=(cx,cy,r,c)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(0,0,W,H)};
      if(m==='dark'){neb(W*.62,H*.42,H*.75,'rgba(40,70,140,.32)');neb(W*.2,H*.85,H*.6,'rgba(20,110,130,.18)');neb(W*.9,H*.1,H*.5,'rgba(90,50,140,.16)');
        let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<W*H/2600;i++){const a=rnd()*.7+.1;x.fillStyle=`rgba(200,225,255,${a*rnd()})`;const r=rnd()<.06?1.3:.6;x.beginPath();x.arc(rnd()*W,rnd()*H,r,0,7);x.fill()}}
      else{neb(W*.6,H*.4,H*.8,'rgba(255,255,255,.75)');neb(W*.15,H*.9,H*.6,'rgba(150,190,240,.18)')}
    }else if(st.skin==='atlas'){
      const g=x.createRadialGradient(W*.55,H*.45,H*.1,W*.55,H*.5,H*.95);g.addColorStop(0,m==='light'?'rgba(255,250,236,.7)':'rgba(60,45,25,.35)');g.addColorStop(1,m==='light'?'rgba(120,85,40,.18)':'rgba(0,0,0,.5)');x.fillStyle=g;x.fillRect(0,0,W,H);
      let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<W*H/90;i++){x.fillStyle=m==='light'?`rgba(90,60,20,${rnd()*.05})`:`rgba(220,190,130,${rnd()*.035})`;x.fillRect(rnd()*W,rnd()*H,1,1)}
    }else{
      const g=x.createRadialGradient(W*.55,H*.45,0,W*.55,H*.45,H*.9);g.addColorStop(0,m==='light'?'rgba(255,255,255,.9)':'rgba(40,42,48,.5)');g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(0,0,W,H);
    }}
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(bgCache,0,0);
}
function drawGrid(){ // world-anchored grid
  const P=STY[st.skin][modeNow()];ctx.save();ctx.strokeStyle=P.grid;ctx.lineWidth=1/cam.s;
  const [x0,y0]=s2w(0,0),[x1,y1]=s2w(W,H);ctx.beginPath();
  if(st.skin==='nebula'){const r=14,h=r*Math.sqrt(3);for(let q=Math.floor(x0/(r*1.5))-1;q<x1/(r*1.5)+1;q++){const cx=q*r*1.5;for(let k=Math.floor(y0/h)-1;k<y1/h+1;k++){const cy=k*h+(q&1?h/2:0);for(let i=0;i<6;i++){const a=Math.PI/3*i,b=Math.PI/3*(i+1);if(i<3){ctx.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a));ctx.lineTo(cx+r*Math.cos(b),cy+r*Math.sin(b))}}}}}
  else if(st.skin==='atlas'){const g=40;for(let x=Math.floor(x0/g)*g;x<x1;x+=g){ctx.moveTo(x,y0);ctx.lineTo(x,y1)}for(let y=Math.floor(y0/g)*g;y<y1;y+=g){ctx.moveTo(x0,y);ctx.lineTo(x1,y)}}
  else{const g=10;for(let x=Math.floor(x0/g)*g;x<x1;x+=g){ctx.moveTo(x,y0);ctx.lineTo(x,y1)}for(let y=Math.floor(y0/g)*g;y<y1;y+=g){ctx.moveTo(x0,y);ctx.lineTo(x1,y)}}
  ctx.stroke();
  if(st.skin==='vital'){ctx.strokeStyle=P.grid.replace(/[\d.]+\)$/,m=>(parseFloat(m)*2.2)+')');ctx.beginPath();const g=50;for(let x=Math.floor(x0/g)*g;x<x1;x+=g){ctx.moveTo(x,y0);ctx.lineTo(x,y1)}for(let y=Math.floor(y0/g)*g;y<y1;y+=g){ctx.moveTo(x0,y);ctx.lineTo(x1,y)}ctx.stroke()}
  if(st.skin==='atlas'){ // compass + plate frame
    ctx.strokeStyle=P.grid.replace(/[\d.]+\)$/,'0.45)');ctx.lineWidth=1.2/cam.s;ctx.strokeRect(-40,-10,480,1000);ctx.strokeRect(-46,-16,492,1012);
    ctx.save();ctx.translate(390,60);ctx.beginPath();ctx.arc(0,0,22,0,7);ctx.moveTo(0,-30);ctx.lineTo(4,0);ctx.lineTo(0,30);ctx.lineTo(-4,0);ctx.closePath();ctx.moveTo(-30,0);ctx.lineTo(30,0);ctx.stroke();ctx.restore();
    ctx.fillStyle=P.ink;ctx.globalAlpha=.55;ctx.font=`italic 600 ${15}px "Cormorant Garamond"`;ctx.textAlign='center';ctx.fillText('Corpus Humanum · Tabula I',200,982);ctx.globalAlpha=1}
  ctx.restore();
}

// ================= SPIN: turn the body around =================
// Facing front you see the flat map. Once it turns, spin.js draws the same body in 3D on the
// same map units, and routes, labels and clicks go through spinXY() so they turn with it.
// SP.a is the angle now, SP.t the angle it is heading for (radians, 0 = front, any number of turns).
const SP={a:0,t:0,v:0,on:false,mix:0,state:'',routes:null,R:{},key:'',drag:false};
// parts you only meet from behind, in the flat map's INFO style
const BACK={
 back_muscles:{n:'Back muscles',s:'muscular',p:'Layers of muscle beside the spine. They hold you upright, and bend and twist your back.',st:[]},
 trapezius:{n:'Trapezius',s:'muscular',p:'The kite-shaped muscle from your neck to the middle of your back. It shrugs your shoulders and moves your shoulder blades.',st:[]},
 rotator_cuff:{n:'Rotator cuff',s:'muscular',p:'Four muscles that wrap the shoulder joint and keep the arm bone in its socket.',st:[['Muscles in the group','4',.3]]},
 gluteal:{n:'Gluteal muscles',s:'muscular',p:'The muscles you sit on. One of them, the gluteus maximus, is the biggest muscle in the body. It pushes you up stairs and out of chairs.',st:[]},
 hamstrings:{n:'Hamstrings',s:'muscular',p:'Three muscles at the back of the thigh. They bend the knee and pull the leg back when you run.',st:[['Muscles in the group','3',.25]]},
 calf:{n:'Calf muscles',s:'muscular',p:'They pull your heel up through the Achilles tendon, the thickest tendon in the body, so you can push off when you walk or jump.',st:[]},
 scapula:{n:'Shoulder blade',s:'skeletal',p:'A flat, three-sided bone that slides over the back of your ribs when you move your arm. Its other name is scapula.',st:[]},
 spine_cervical:{n:'Neck bones',s:'skeletal',p:'The top part of the spine. The first two bones let you nod and turn your head.',st:[['Bones','7',.3]]},
 spine_thoracic:{n:'Upper spine',s:'skeletal',p:'The part of the spine that the ribs join, one pair to each bone.',st:[['Bones','12',.5]]},
 spine_lumbar:{n:'Lower spine',s:'skeletal',p:'The biggest bones of the spine. They carry the weight of your upper body.',st:[['Bones','5',.2]]},
 sciatic:{n:'Sciatic nerve',s:'nervous',p:'The longest and thickest nerve in the body. It runs from the lower back down the back of each leg, and its branches reach the toes.',st:[]},
};
const partOf=k=>DATA.outlines[k]||REAL.outlines[k]||{g:'nervous',label:'Sciatic nerve',area:0,d:''}; // some parts exist only in 3D
const infoOf=k=>INFO[ALIAS[k]||k]||BACK[k.replace(/_[lr]$/,'')];
const spinOK=()=>!(st.scn||st.quest||st.web||mic||myst); // games, missions and close-ups use the flat map
const spinBack=()=>Math.cos(SP.t)<-.01;
const spinHome=()=>Math.round(SP.t/(2*Math.PI))*2*Math.PI;
function spinXY(x,y,z){const [X,Y]=wp(x,y),k=AGE.g*ageSx(y);return [200+(X-200)*Math.cos(SP.a)+(z-BodySpin.meta.z)*k*Math.sin(SP.a),Y]}
const spinAt=k=>spinXY(...BodySpin.part(k).c);
const spinView=()=>({w:cv.width,h:cv.height,x:cam.x,y:cam.y,s:cam.s*DPR,a:SP.a,g:AGE.g,sxH:AGE.sxH,sxT:AGE.sxT,sxL:AGE.sxL,yk:AGE.yk});
const LAYER_SYS=Object.fromEntries(SYS.filter(s=>s.layer).map(s=>[s.layer,s.id]));LAYER_SYS.lymphatic='lymphatic';
function spinTo(t){SP.v=0;SP.t=t;if(!spinOK()||SP.state==='ready'&&BodySpin.ready){spinUI();return}
  if(SP.state==='loading')return;SP.state='loading';spinUI();
  BodySpin.load().then(()=>{SP.state='ready';SP.routes=null;spinUI()}).catch(()=>{SP.state='';SP.t=SP.a=0;spinUI();$('#spinFlip').textContent='Can\'t spin here';feed('skeletal','The body can\'t spin here','The 3D body did not load. Check your connection, or try a newer browser.')})}
const spinTurn=d=>{const q=Math.PI/4;spinTo((Math.round(SP.t/q)+d)*q)};
function spinUI(){const el=$('#spin');if(!el)return;el.classList.toggle('busy',SP.state==='loading');$('#spinFlip').textContent=SP.state==='loading'?'Loading…':spinBack()?'See the front':'See the back'}
// where a route runs at this angle, in the same shape as ROUTES
function spinRoute(r){if(!SP.on)return ROUTES[r];return SP.R[r]}
function spinRoutes(){const key=SP.a+AGE.key;if(SP.key===key)return;SP.key=key;
  if(!SP.routes)SP.routes=Object.fromEntries(Object.entries(BodySpin.meta.routes).map(([k,p])=>{const pts=[p[0]];let L=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.round(l));L+=l;for(let j=1;j<=n;j++)pts.push(a.map((v,c)=>v+(b[c]-v)*j/n))}return [k,{pts,L}]}));
  for(const [k,{pts,L}] of Object.entries(SP.routes)){const q=pts.map(p=>spinXY(...p));SP.R[k]={pts:q,raw:q,L}}}
function spinStep(dt){
  if(!spinOK()&&SP.t!==spinHome()){SP.v=0;SP.t=spinHome()}
  document.body.classList.toggle('nospin',!spinOK());
  if(SP.on&&!BodySpin.ready){SP.a=SP.t=0;SP.on=false;SP.state='';st.sel=DATA.outlines[st.sel]?st.sel:null;spinUI()} // the 3D picture was lost
  if(!BodySpin.ready||(SP.a===SP.t&&!SP.v&&!SP.on)){SP.on=false;return}
  if(SP.v&&!SP.drag){SP.t+=SP.v*dt;SP.v*=Math.pow(.03,dt);if(Math.abs(SP.v)<.15){SP.v=0;if(Math.abs(SP.t-spinHome())<.22)SP.t=spinHome();spinUI()}}
  // zoomed in, the camera stays with the chosen part or system while the body turns
  const follow=tgt.s>fitS*1.3&&(st.sel&&BodySpin.part(st.sel)?()=>spinAt(st.sel)[0]:st.focus&&S[st.focus].hub?()=>spinXY(...S[st.focus].hub,BodySpin.meta.z)[0]:null),x0=follow&&follow();
  const d=SP.t-SP.a;SP.a=Math.abs(d)<.002||matchMedia('(prefers-reduced-motion:reduce)').matches?SP.t:SP.a+d*(1-Math.exp(-dt*(SP.drag||SP.v?22:5.5)));
  if(follow){const x=follow()-x0;tgt.x+=x;cam.x+=x}
  const off=Math.abs(SP.a-Math.round(SP.a/(2*Math.PI))*2*Math.PI);
  if(off<.0005&&SP.a===SP.t){if(SP.on){SP.a=SP.t=0;SP.on=false;if(st.sel&&!DATA.outlines[st.sel])select(null)}SP.mix=0;return}
  SP.on=true;SP.mix=Math.min(1,off/.16);spinRoutes()}
// in 3D, labels go to the parts of the system that can be seen from this side, biggest first
let spinSeen={key:'',t:0,v:{}};
function spinLabels(sys){const key=[SP.a,AGE.key,sys].join(),now=performance.now();
  if(spinSeen.key!==key&&now-spinSeen.t>90){spinSeen={key,t:now,v:BodySpin.seen(spinView(),spinKeys().filter(k=>k!=='skin'))}}
  const out=new Map();for(const [k,p] of Object.entries(spinSeen.v).sort((a,b)=>b[1].n-a[1].n)){if(p.n<3||SMALL.test(k)&&tgt.s<fitS*1.5)continue;const n=infoOf(k)?.n||partOf(k).label.replace(/ \((L|R)\)$/,'');if(!out.has(n))out.set(n,{k,key:n,o:partOf(k),p:[p.x,p.y]})}
  return [...out.values()].slice(0,14)}
const isVein=k=>/^(vein|vena|jugular)/.test(k);
const spinCol={};
const MUSCLE_TONE={trapezius:.22,deltoid:-.14,shoulder:.04,rotator:.3,back:-.1,upper_arm:.18,forearm:-.05,gluteal:.12,hamstrings:-.16,adductors:.24,quadriceps:.02,calf:.16,shin:-.12,abdominal:.24,chest:.1,neck:-.08,hand:.15,foot:.15};
function spinColor(k,g){const id=(st.simple?'s':'d')+k;if(spinCol[id])return spinCol[id];const P=STY[st.skin][modeNow()],mate=k.replace(/_[lr]$/,'');let c;
  if(!st.simple)c=g==='skeletal'?P.boneC:isVein(k)?VEN:S[LAYER_SYS[g]].c;
  else c=BodySimple.COLORS[k]||BodySimple.COLORS[mate]||{muscular:'#b9625c',skeletal:'#a9b8c9',nervous:'#a48fdc',circulatory:isVein(k)?'#5f86d8':'#e2596b',respiratory:'#a9cfe2',digestive:'#dc9a55'}[g]||S[LAYER_SYS[g]].c;
  // neighbouring muscles get slightly different reds, so you can tell them apart
  if(g==='muscular'){const i=Object.keys(MUSCLE_TONE).find(m=>mate.startsWith(m)),t=MUSCLE_TONE[i]||0;c='#'+mixc(hex(c),t<0?[60,14,30]:[255,214,190],Math.abs(t)).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')}
  return spinCol[id]=c}
const spinKeys=()=>BodySpin.parts.filter(m=>st.vis.has(LAYER_SYS[m.g])&&(m.g==='integumentary'||m.k[0]!=='~')&&(!st.focus||LAYER_SYS[m.g]===st.focus||m.g==='integumentary'&&!st.focus)).map(m=>m.k);
function drawSpin(dim){const P=STY[st.skin][modeNow()],ac=getComputedStyle(root).getPropertyValue('--accent').trim()||'#7fe3ff',parts=[];
  const sel=st.sel&&(ALIAS[st.sel]||st.sel),same=k=>sel&&(k===st.sel||(ALIAS[k]||k)===sel);
  for(const m of BodySpin.parts){const id=LAYER_SYS[m.g];if(m.g==='integumentary'||!st.vis.has(id))continue;let a=dim(id)*ageAlpha(m.g);
    if(m.g==='skeletal'&&!st.focus&&st.vis.size>4)a*=.45; // bones step back so the organs behind them show
    const on=same(m.k),hov=st.hover===m.k;if(on)a=1;
    parts.push({k:m.k,c:spinColor(m.k,m.g),a:Math.round(a*100)/100,...(on||hov?{glow:[ac,on?.75:.4]}:{}),...(on?{through:1}:{})})}
  let skin=null;if(st.vis.has('integumentary')){const alone=!parts.some(p=>p.a>.3);skin=st.simple?{back:'#17344c',edge:'#7fb2d4',ba:1,ea:1}:{back:P.skin.c,edge:P.skin.rim,ba:alone?1:.35,ea:.92};if(alone&&st.simple)skin.back='#2c5876';if(st.sel==='skin')skin.glow=[ac,.6]}
  const c=BodySpin.draw(spinView(),parts,skin,{simple:st.simple});
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=Math.min(1,SP.mix*2);ctx.drawImage(c,0,0);ctx.restore()}
function spinInit(){const el=$('#spin');el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='spinFlip'){const h=2*Math.PI;spinTo(spinBack()?spinHome():Math.floor(SP.t/h+.25)*h+Math.PI)}else spinTurn(+b.dataset.turn)})}

// ================= FRAME =================
let last=performance.now(),flowMul=1,heatMul=1,virus=0,burst=null,bolus=null;
// Moves the camera toward its target. Long zooms run at a steady speed, and the target
// point travels in a straight line on the screen.
function camStep(k,dt){const lr=Math.log(tgt.s/cam.s);const e=Math.abs(lr)>.001?Math.min(k,3*dt/Math.abs(lr)):k;const s=Math.abs(lr)<.5?cam.s+(tgt.s-cam.s)*e:cam.s*Math.exp(lr*e);
  const ex=(tgt.x-cam.x)*cam.s*(1-e),ey=(tgt.y-cam.y)*cam.s*(1-e);cam.s=s;cam.x=tgt.x-ex/s;cam.y=tgt.y-ey/s}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;ageStep(dt);spinStep(dt);const sp=st.speed;st.t+=dt*sp;
  // camera ease
  const k=1-Math.pow(.0015,dt);camStep(k,dt);micStep();micScale();
  if(micReady()&&mic.t1>=1){ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';drawMicro(now);drawLabels();hud(dt*sp);requestAnimationFrame(frame);return}
  drawBg();
  ctx.setTransform(DPR*cam.s,0,0,DPR*cam.s,DPR*(W/2-cam.x*cam.s),DPR*(H/2-cam.y*cam.s));
  drawGrid();
  const P=STY[st.skin][modeNow()],dark=modeNow()==='dark';
  const dim=(id)=>st.web?.5:(st.focus&&st.focus!==id&&id!=='integumentary'?(id==='skeletal'?.22:.16):1);
  const flat=id=>dim(id)*Math.min(1,2-2*SP.mix); // the flat body fades out as the 3D one takes over
  if(SP.on&&SP.mix>=1);
  else if(st.simple)drawSimple(flat);
  else for(const id of LAYERS){if(!st.vis.has(id))continue;const a=flat(id)*ageAlpha(id);if(a<=0)continue;ctx.globalAlpha=a;ctx.drawImage(tint(id),0,0,400,980)}
  ctx.globalAlpha=1;
  if(SP.on)drawSpin(dim);
  if(!SP.on&&st.focus&&S[st.focus].layer&&st.vis.has(st.focus)&&!st.web){const h=halo(S[st.focus].layer);if(h){ctx.globalCompositeOperation=dark?'lighter':'source-over';ctx.globalAlpha=dark?.55+.15*Math.sin(st.t*2):.25;ctx.drawImage(h,0,0,400,980);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}
  // lymph nodes (vector system)
  if(!SP.on&&st.vis.has('lymphatic')){const a=dim('lymphatic');ctx.globalAlpha=a;ctx.fillStyle=S.lymphatic.c;const pulse=st.scn&&SCN[st.scn].steps[st.step].sys==='lymphatic'?1.6+.4*Math.sin(st.t*6):1;for(const [x0,y0] of st.simple?BodySimple.NODES:LYMPH_NODES){const [x,y]=wp(x0,y0);ctx.beginPath();ctx.arc(x,y,2.2*pulse*Math.sqrt(AGE.g),0,7);ctx.fill()}ctx.globalAlpha=1}
  // lanes
  ctx.lineCap='round';ctx.lineJoin='round';
  const seen=new Set();
  for(const p of PARTS){if(!st.vis.has(p.s))continue;const key=p.r+p.s;if(seen.has(key))continue;seen.add(key);const a=dim(p.s)*(st.focus===p.s?2.2:1)*P.lane;ctx.globalAlpha=Math.min(.8,a);ctx.strokeStyle=p.c;ctx.lineWidth=(st.focus===p.s?1.4:.8);const raw=spinRoute(p.r)?.raw;if(!raw)continue;ctx.beginPath();ctx.moveTo(raw[0][0],raw[0][1]);for(let i=1;i<raw.length;i++)ctx.lineTo(raw[i][0],raw[i][1]);ctx.stroke()}
  ctx.globalAlpha=1;
  // particles
  ctx.globalCompositeOperation=dark&&P.glow?'lighter':'source-over';
  for(const p of PARTS){if(!st.vis.has(p.s))continue;const a=dim(p.s),R=spinRoute(p.r);if(!R||a<.2&&!st.web)continue;ctx.globalAlpha=st.web?.25:Math.min(1,a*1.1);
    const v=p.v*flowMul*(st.scnSpd&&st.focus===p.s?1.3:1);const spr=sprite(p.c);const sz=p.z*(st.focus===p.s?4.6:3.6)*(st.simple?.6*Math.max(.4,AGE.g):1);
    for(let i=0;i<p.n;i++){let u=((st.t*v/R.L)+p.ph+i/p.n)%1;if(p.rev)u=1-u;const [x,y]=at(R,u);ctx.drawImage(spr,x-sz/2,y-sz/2,sz,sz);
      if(dark&&P.glow){let u2=p.rev?u+4/R.L:u-4/R.L;if(u2>0&&u2<1){const [x2,y2]=at(R,u2);ctx.globalAlpha*=.45;ctx.drawImage(spr,x2-sz*.35,y2-sz*.35,sz*.7,sz*.7);ctx.globalAlpha/= .45}}}}
  // heat
  if(!SP.on&&st.vis.has('integumentary')){const a=dim('integumentary')*(.35*heatMul);if(a>.02){ctx.globalAlpha=1;const spr=sprite(dark?'#ffb36b':'#d9783a');const hp=DATA.heat;for(let i=0;i<hp.length;i++){const [x,y]=wp(...hp[i]);const u=((st.t*.25+i*.37)%1);const dx=(x-200),dy=(y-wp(200,470)[1]);const L=Math.hypot(dx,dy)||1;ctx.globalAlpha=a*(1-u);const px=x+dx/L*u*16,py=y+dy/L*u*16;ctx.drawImage(spr,px-2,py-2,4,4)}}}
  // virus
  if(virus){ctx.globalAlpha=1;const spr=sprite('#ff5a8a');for(let i=0;i<26;i++){const a=i*2.4+st.t*.6;const r=6+((i*7)%14)+3*Math.sin(st.t*2+i);const [vx,vy]=wp(200+Math.cos(a)*r*1.4,105+Math.sin(a)*r*.8+((i%5)*9));ctx.drawImage(spr,vx-3,vy-3,6,6)}}
  // burst
  if(burst){const el=(now-burst.t0)/1000;if(el>4)burst=null;else{const spr=sprite(burst.c);ctx.globalAlpha=1;for(const r of burst.r){const R=ROUTES[r];if(!R)continue;for(let i=0;i<10;i++){let u=Math.min(1,el*.45+i*.04)%1.0001;if(burst.rev)u=1-u;const [x,y]=at(R,u);ctx.drawImage(spr,x-2.6,y-2.6,5.2,5.2)}}}}
  // bolus
  if(bolus){const el=Math.min(1,(now-bolus.t0)/bolus.d);const e=el<.5?2*el*el:1-Math.pow(-2*el+2,2)/2;const [x,y]=bolus.R?at(bolus.R,e):wp(...bolus.p);const spr=sprite(bolus.c);ctx.globalAlpha=1;ctx.drawImage(spr,x-7,y-7,14,14);ctx.globalCompositeOperation='source-over';ctx.strokeStyle=bolus.c;ctx.lineWidth=.8;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(x,y,7+3*Math.sin(now/180),0,7);ctx.stroke()}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  ageMarks(ctx,cam,P,dark);
  // highlights
  const hl=new Set(SP.on?[]:st.hl||[]);if(st.sel&&!SP.on)hl.add(st.sel);
  for(const k of hl){const p=agePath(k);if(!p)continue;ctx.save();ctx.strokeStyle=root.dataset.mode==='dark'?'#fff':'#000';const ac=getComputedStyle(root).getPropertyValue('--accent').trim()||'#7fe3ff';ctx.strokeStyle=ac;ctx.lineWidth=2.2/cam.s*1.4;if(dark){ctx.shadowColor=ac;ctx.shadowBlur=12}ctx.stroke(p);ctx.restore()}
  if(!SP.on&&st.quest&&st.hover&&!hl.has(st.hover)&&agePath(st.hover)){ctx.save();const ac=getComputedStyle(root).getPropertyValue('--accent').trim()||'#7fe3ff';ctx.fillStyle=ac;ctx.globalAlpha=.28;ctx.fill(agePath(st.hover));ctx.globalAlpha=.95;ctx.strokeStyle=ac;ctx.lineWidth=1.8/cam.s*1.4;ctx.stroke(agePath(st.hover));ctx.restore()}
  else if(!SP.on&&st.hover&&!hl.has(st.hover)&&agePath(st.hover)){ctx.save();ctx.strokeStyle=P.ink;ctx.globalAlpha=.7;ctx.setLineDash([3/cam.s,3/cam.s]);ctx.lineWidth=1.2/cam.s;ctx.stroke(agePath(st.hover));ctx.restore()}
  if(st.web)drawWeb(now);
  if(mic)drawMicro(now);
  drawLabels();
  hud(dt*sp);
  requestAnimationFrame(frame);
}

// ================= SYSTEM WEB (screen space) =================
const webPos={};
function layoutWeb(){const tt=parseFloat(getComputedStyle(root).getPropertyValue('--top'))||86;const narrow=W<860;const l=narrow?12:246,r=narrow?12:(W<1180?296:340);const cmdH=(document.getElementById('cmd').offsetHeight||120)+safeB();
  const cx=l+(W-l-r)/2,cy=tt+(H-tt-cmdH-24)/2,rx=Math.max(120,(W-l-r)/2-70),ry=Math.max(120,(H-tt-cmdH-24)/2-34);webC=[cx,cy];
  SYS.forEach((s,i)=>{const a=-Math.PI/2+i/SYS.length*Math.PI*2;webPos[s.id]=[cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]})}
let webHot=null,webC=[0,0];
function drawWeb(now){
  layoutWeb();ctx.setTransform(DPR,0,0,DPR,0,0);const dark=modeNow()==='dark';
  ctx.fillStyle=STY[st.skin][modeNow()].bg;ctx.globalAlpha=.55;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
  const related=id=>!webHot||webHot===id||LINKS.some(l=>(l[0]===webHot&&l[1]===id)||(l[1]===webHot&&l[0]===id));
  for(const s of SYS){const A=webPos[s.id],B=w2s(...wp(...s.hub));ctx.globalAlpha=related(s.id)?.55:.06;ctx.strokeStyle=s.c;ctx.setLineDash([2,4]);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(B[0],B[1],3.5,0,7);ctx.fill()}
  for(const [a,b] of LINKS){const A=webPos[a],B=webPos[b];const on=!webHot||webHot===a||webHot===b;const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2;const cx=mx+(webC[0]-mx)*.6,cy=my+(webC[1]-my)*.6;
    const g=ctx.createLinearGradient(A[0],A[1],B[0],B[1]);g.addColorStop(0,S[a].c);g.addColorStop(1,S[b].c);ctx.strokeStyle=g;ctx.globalAlpha=on?(webHot?.95:.5):.06;ctx.lineWidth=webHot&&on?2.6:1.3;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.quadraticCurveTo(cx,cy,B[0],B[1]);ctx.stroke();
    if(on){ctx.globalCompositeOperation=dark?'lighter':'source-over';for(let i=0;i<3;i++){const u=(st.t*.16+i/3+(a.length+b.length)*.05)%1;const x=(1-u)*(1-u)*A[0]+2*(1-u)*u*cx+u*u*B[0],y=(1-u)*(1-u)*A[1]+2*(1-u)*u*cy+u*u*B[1];ctx.globalAlpha=webHot?1:.75;const z=webHot?12:9;ctx.drawImage(sprite(u<.5?S[a].c:S[b].c),x-z/2,y-z/2,z,z)}ctx.globalCompositeOperation='source-over'}}
  ctx.globalAlpha=1;
}

// ================= LABELS =================
const labelsEl=$('#labels');
const SMALL=/_kidney_|^coronary|^pulmonary/; // vessels that get a label only up close
const pairOf=k=>ALIAS[k]||k.replace(/_[lr]$/,'');
function drawLabels(){
  let html='';
  if(mic&&mic.t1>.2){html=micLabels()}
  else if(st.web){for(const s of SYS){const [x,y]=webPos[s.id];const on=!webHot||webHot===s.id||LINKS.some(l=>(l[0]===webHot&&l[1]===s.id)||(l[1]===webHot&&l[0]===s.id));html+=`<button class="web-lbl${on?'':' dim'}" data-web="${s.id}" style="left:${x}px;top:${y}px;color:${s.c}"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[s.id]}</svg></span><b>${s.name}</b></button>`}
    if(webHot){const ls=LINKS.filter(l=>l[0]===webHot||l[1]===webHot);/* exchange list shown in dossier */}
  }else{
    const sys=st.focus;const items=[];
    if(sys&&!st.scn&&!st.quest){for(const [k,o] of SP.on?[]:Object.entries(DATA.outlines)){if(o.g!==S[sys].layer||o.area<30||SMALL.test(k)&&tgt.s<fitS*1.5)continue;const key=pairOf(k),n=items.findIndex(i=>i.key===key);
      if(n<0){items.push({k,key,o});continue}
      // one label for a left and right pair, on the side with fewer labels so far
      const side=i=>i.o.cx<200,l=items.filter((i,j)=>j!==n&&side(i)).length,r=items.length-1-l;if(side({o})!==side(items[n])&&side({o})===(l<r))items[n]={k,key,o}}}
    if(SP.on&&sys&&spinOK())items.push(...spinLabels(sys));
    if(W>860||gameSide()||!(st.scn||st.quest))(st.hl||[]).forEach(k=>{const o=DATA.outlines[k];if(o&&!items.some(i=>i.k===k))items.push({k,key:ALIAS[k]||k,o})});
    const L=[],R=[];items.slice(0,16).forEach(it=>{const n=infoOf(it.k)?.n||it.o.label.replace(/ \((L|R)\)$/,''),p=it.p||wp(it.o.cx,it.o.cy);(p[0]<200?L:R).push({...it,n,p})});
    const place=(arr,side)=>{arr.sort((a,b)=>a.p[1]-b.p[1]);let lastY=-1e9;for(const it of arr){let [sx,sy]=w2s(...it.p);let [lx]=w2s(wp(side<0?40:360,it.o.cy)[0],0);const topY=(parseFloat(getComputedStyle(root).getPropertyValue('--top'))||86)+14;let ly=Math.max(sy,lastY+26,topY);const lw=it.n.length*10+34;if(W>860||gameSide())lx=side<0?Math.max(lx,(W>860&&railOn()?250:8)+lw):Math.min(lx,W-(gameSide()?$('#story').offsetWidth+20:0)-lw);lastY=ly;it.sx=sx;it.sy=sy;it.lx=lx;it.ly=ly;
      html+=`<div class="lbl${side<0?' r':''}" style="left:${lx}px;top:${ly}px"><i style="background:${isVein(it.k)?VEN:S[infoOf(it.k)?.s||sys||'circulatory']?.c||'#fff'}"></i>${it.n}</div>`}};
    place(L,-1);place(R,1);
    // leader lines on canvas in screen space
    ctx.setTransform(DPR,0,0,DPR,0,0);ctx.strokeStyle=STY[st.skin][modeNow()].ink;ctx.globalAlpha=.5;ctx.lineWidth=1;ctx.beginPath();
    for(const it of [...L,...R]){ctx.moveTo(it.sx,it.sy);const mid=it.lx+(it.lx<it.sx?18:-18);ctx.lineTo(mid,it.ly);ctx.lineTo(it.lx,it.ly);}ctx.stroke();ctx.globalAlpha=1;
    ctx.fillStyle=STY[st.skin][modeNow()].ink;for(const it of [...L,...R]){ctx.beginPath();ctx.arc(it.sx,it.sy,2.2,0,7);ctx.fill()}
  }
  if(labelsEl._h!==html){labelsEl.innerHTML=html;labelsEl._h=html}
}
labelsEl.addEventListener('click',e=>{const b=e.target.closest('[data-web]');if(b){webHot=webHot===b.dataset.web?null:b.dataset.web;setFocus(webHot,true)}});

let webLocked=false;

// ================= HUD =================
const V={hr:{n:'Heart',u:'bpm',v:76,b:76,ic:'circulatory',c:'circulatory',f:0},br:{n:'Breath',u:'/min',v:15,b:15,ic:'respiratory',c:'respiratory',f:0},ox:{n:'Oxygen',u:'%',v:98,b:98,ic:'respiratory',c:'respiratory',f:0},en:{n:'Energy',u:'kcal',v:1240,b:1240,ic:'digestive',c:'digestive',f:0},gl:{n:'Glucose',u:'mg/dL',v:88,b:88,ic:'endocrine',c:'endocrine',f:0},tp:{n:'Temp',u:'°C',v:36.8,b:36.8,ic:'integumentary',c:'integumentary',f:1},wa:{n:'Water',u:'%',v:61,b:61,ic:'urinary',c:'urinary',f:0}};
const vEl=$('#vitals');vEl.innerHTML=Object.entries(V).map(([k,o])=>`<div class="vt" id="v_${k}" title="${o.n}"><svg viewBox="0 0 24 24" fill="none" stroke="${S[o.c].c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[o.ic]}</svg><div><span class="hd">${o.n}</span><em>0</em></div></div>`).join('');
let hudT=0;
function hud(dt){for(const [k,o] of Object.entries(V)){o.v+=(o.b-o.v)*Math.min(1,dt*.9)}
  if(st.speed)st.clock+=dt*(st.scn?6:1)/60*2;
  if((hudT+=dt)<.12)return;hudT=0;
  for(const [k,o] of Object.entries(V)){const el=document.getElementById('v_'+k);const jit=CLASS?0:k==='hr'?Math.sin(st.t*1.3)*1.2:k==='br'?Math.sin(st.t*.7)*.5:0;const val=Math.max(0,o.v+jit);const txt=(o.f?val.toFixed(1):Math.round(val).toLocaleString())+`<small>${o.u}</small>`;const em=el.querySelector('em');if(em._t!==txt){em.innerHTML=txt;em._t=txt}el.classList.toggle('up',Math.abs(o.b-o.v)>(o.f?.15:2))}
  const m=Math.floor(st.clock)%1440;$('#clock').textContent=`Day ${1+Math.floor(st.clock/1440)} · ${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
}
function applyFx(fx,sign=1){for(const [k,v] of Object.entries(fx||{}))if(V[k])V[k].b+=v*sign}
function resetVitals(){for(const o of Object.values(V))o.b={hr:76,br:15,ox:98,en:V.en.b,gl:88,tp:36.8,wa:61,...ageBase()}[Object.keys(V).find(k=>V[k]===o)]}

// ================= UI =================
const eyeOn='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/></svg>';
const eyeOff='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3l18 18M10.6 6.1A10.8 10.8 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3 3.6M6.6 6.6C3.8 8.3 2 12 2 12s3.6 6 10 6c1.7 0 3.2-.4 4.4-1"/></svg>';
function buildUI(){
  ageInit();renderRail();renderDossier();
  $('#missions').innerHTML=`<button class="ms systems" data-scn="SYSTEMS" aria-expanded="false" aria-controls="rail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.6"/><path d="M12 9.5v6M6.5 11.5h11M12 15.5l-3.5 6M12 15.5l3.5 6"/></svg>Body systems</button><button class="ms daily" data-scn="daily"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="7"/><path d="M15.7 15.7L21 21M8.4 8.8a2.2 2.2 0 1 1 3 2c-.7.3-.9.7-.9 1.4M10.5 14.6v.1"/></svg>Mystery of the day</button><button class="ms organs" data-scn="ORGANS"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON.circulatory}<path d="M10.4 10.2a1.7 1.7 0 1 1 2.4 1.6c-.6.3-.8.6-.8 1.1M12 15.3v.1"/></svg>Mystery organs</button><button class="ms quest" data-scn="QUEST"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/></svg>Organ quest</button><button class="ms" data-scn="MICRO"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20h12M9 20a6 6 0 0 0 5-10M8 4l4 0M9 4v8h3V4M8 15h5"/></svg>Zoom to cells</button><a class="ms room" href="classroom.html"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5zM6 11.5V16c3.5 3 8.5 3 12 0v-4.5M22 9v6"/></svg>Classroom</a>`+Object.entries(SCN).map(([k,s])=>`<button class="ms" data-scn="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[s.icon]}</svg>${s.name}</button>`).join('');
  $('#missions').onclick=e=>{const b=e.target.closest('[data-scn]');if(!b)return;if(b.dataset.scn==='SYSTEMS')railShow(!railOn());else if(b.dataset.scn==='daily')startMyst();else if(b.dataset.scn==='QUEST')startQuest();else if(b.dataset.scn==='ORGANS')startOrgans();else if(b.dataset.scn==='MICRO'){if(st.quest)endQuest();if(st.scn)endScn();if(st.web)$('#webBtn').click();if(mic)micBack();setFocus(null);st.micList=true;mic?micClose():renderDossier()}else startScn(b.dataset.scn)};
  $('#ask').onsubmit=e=>{e.preventDefault();if(myst&&!myst.done)mystGuess($('#q').value);else ask($('#q').value)};mystBadge();
  $('#stPick').onclick=e=>{const b=e.target.closest('[data-pick]');if(b)(st.quest?organPick:mystPick)(+b.dataset.pick)};$('#stHelp').onclick=mystChoices;
  document.querySelectorAll('#top [data-skin]').forEach(b=>b.onclick=()=>{st.skin=b.dataset.skin;save();applyTheme()});
  document.querySelectorAll('#top [data-mode]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.mode;save();applyTheme()});
  document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{st.speed=+b.dataset.speed;document.querySelectorAll('[data-speed]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  railInit();spinInit();$('#simpleBtn').onclick=()=>setSimple(!st.simple);$('#simpleBtn').setAttribute('aria-pressed',st.simple);
  $('#allOn').onclick=()=>{SYS.forEach(s=>st.vis.add(s.id));renderRail()};
  $('#allOff').onclick=()=>{st.vis.clear();st.vis.add('integumentary');renderRail()};
  $('#webBtn').onclick=()=>{if(st.scn)endScn();st.web=!st.web;webHot=st.focus;$('#webBtn').setAttribute('aria-pressed',st.web);document.body.classList.toggle('web',st.web);$('#webBtn span').textContent=st.web?'Back to body':'Show connections';feedEl.innerHTML='';if(st.web){fitC=computeFit();const aw=fitS*420,ah=fitS*985;fit()}else fit();renderDossier()};
  const zc=f=>{const c=computeFit();zoomAt(c.cx,c.cy,f)};$('#zin').onclick=()=>zc(1.4);$('#zout').onclick=()=>zc(1/1.4);$('#zfit').onclick=()=>fit();
  $('#stNext').onclick=()=>{if(myst)mystNext();else if(st.quest?.organs)organNext();else if(st.quest){st.quest.i>=st.quest.qs.length?startQuest():nextQ()}else step(1)};$('#stBack').onclick=()=>myst&&myst.view==='end'?mystReplay():step(-1);$('#stClose').onclick=()=>{if(st.quest)endQuest();else endScn()};
  $('#stAuto').onclick=()=>{st.auto=!st.auto;$('#stAuto').setAttribute('aria-pressed',st.auto);$('#stAuto').classList.toggle('pri',st.auto);if(st.auto)armAuto()};
  $('#mini').onclick=e=>{const r=e.target.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*400,y=(e.clientY-r.top)/r.height*980;tgt.x=x;tgt.y=y};
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='Escape'){if(st.quest)endQuest();else if(st.scn)endScn();else if(mic)micBack();else{select(null);setFocus(null)}}if(e.key==='+'||e.key==='=')zc(1.3);if(e.key==='-')zc(1/1.3);if(e.key==='0')fit();if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&spinOK()&&!/^(A|BUTTON)$/.test(e.target.tagName)){e.preventDefault();spinTurn(e.key==='ArrowLeft'?-1:1)}});
  addEventListener('resize',()=>{resize();if(!st.scn)fit(true);else if(myst)myst.view==='end'?fit():focusOn(...SCN.daily.steps[st.step].f);else focusOn(...SCN[st.scn].steps[st.step].f)});
}
// The list of body systems opens from the Body systems button. A hint points at it until it is first used.
const railOn=()=>document.body.classList.contains('rail-on');
function railShow(on){if(on&&st.scn)endScn();if(on&&st.quest)endQuest();if(!on&&st.web)$('#webBtn').click();
  document.body.classList.toggle('rail-on',on);const b=$('.ms.systems');b.setAttribute('aria-expanded',on);b.classList.toggle('open',on);$('#railX').setAttribute('aria-label',on?'Tuck away the body systems':'Show the body systems');
  if(on){railHint(false);if(!CLASS)try{localStorage.setItem('bkSysSeen','1')}catch(e){}}
  else if(st.focus&&!st.scn&&!st.quest)setFocus(null);
  if(!st.scn&&!st.quest&&!mic)st.focus?setFocus(st.focus):fit()}
function railHint(on){document.body.classList.toggle('sys-hint',on)}
function railInit(){let seen=false;try{seen=localStorage.getItem('bkSysSeen')}catch(e){}railHint(!seen&&!CLASS);$('#sysHint').onclick=()=>railShow(true);$('#railX').onclick=()=>railShow(!railOn());$('#railX').setAttribute('aria-label','Show the body systems');if(CLASS)railShow(true)}
function renderRail(){
  $('#sys').innerHTML=SYS.map(s=>`<li class="sy${st.vis.has(s.id)?'':' off'}${st.focus===s.id?' focus':''}" style="--c:${s.c}"><button class="ic" data-focus="${s.id}" aria-label="Focus ${s.name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[s.id]}</svg></button><button class="nm" data-focus="${s.id}"><b>${s.name}${s.tx?'<span class="flag" title="In the Texas grade 7 list">TX</span>':''}</b><small>${s.sub}</small></button><button class="eye" data-eye="${s.id}" aria-pressed="${st.vis.has(s.id)}" aria-label="Show ${s.name}">${st.vis.has(s.id)?eyeOn:eyeOff}</button></li>`).join('');
}
$('#sys').addEventListener('click',e=>{const f=e.target.closest('[data-focus]'),v=e.target.closest('[data-eye]');
  if(v){const id=v.dataset.eye;st.vis.has(id)?st.vis.delete(id):st.vis.add(id);if(!st.vis.has(id)&&st.focus===id)setFocus(null);renderRail();return}
  if(f){const id=f.dataset.focus;setFocus(st.focus===id?null:id)}});
function setFocus(id,keepWeb){st.micList=false;st.focus=id;if(id)st.vis.add(id);if(st.web&&!keepWeb)webHot=id;st.sel=null;renderRail();renderDossier();
  if(id&&!st.web&&!st.scn){const s=S[id];const zoomMap={circulatory:1,respiratory:2,digestive:1.8,nervous:1,sensory:3.2,endocrine:1.2,immune:1.6,lymphatic:1,urinary:1.9,skeletal:1,muscular:1,integumentary:1,reproductive:2.4};const z=zoomMap[id]||1;z>1.05?focusOn(s.hub[0],s.hub[1],z):fit()}
  if(id)BKSOUND.body(id)}
function select(k){st.sel=k;if(k)st.micList=false;renderDossier()}
const bars=(st)=>st.map(([a,b,p])=>`<div class="st"><span>${a}</span><b>${b}</b><u style="--p:${Math.round(p*100)}%"></u></div>`).join('');
const depthRow=(cur)=>`<div class="hd">Zoom level</div><div class="depth">${['Body','System','Organ','Tissue','Cells'].map((d,i)=>`<button ${i===cur?'aria-current="true"':''} data-depth="${i}">${d}</button>`).join('')}</div>`;
function linkChips(id){return `<div class="hd">Connected systems</div><div class="chips">${LINKS.filter(l=>l[0]===id||l[1]===id).map(l=>{const o=l[0]===id?l[1]:l[0];return `<button class="chip" data-focus2="${o}" title="${l[2]}" style="--c:${S[o].c}"><i></i>${S[o].name}</button>`}).join('')}</div>`}
function renderDossier(){
  const d=$('#dos');let h='';
  if(mic&&mic.lvl)h=micCard();
  else if(st.micList)h=micList();
  else if(st.sel){const o=partOf(st.sel);const inf=infoOf(st.sel);const sysId=inf?.s||Object.keys(S).find(i=>S[i].layer===o.g)||'circulatory';const s=S[sysId];
    h=`<div class="tag" style="--c:${s.c}"><i></i><span class="hd">${s.name} system · Organ</span></div><h2>${inf?.n||o.label.replace(/ \((L|R)\)$/,'')}</h2><p>${inf?.p||s.job}</p>${inf&&inf.st.length?`<div class="stats" style="--c:${s.c}">${bars(inf.st)}</div>`:''}${depthRow(2)}${linkChips(sysId)}<div class="src">Sources: OpenStax Anatomy and Physiology 2e · anatomy shape from BodyParts3D · <a href="credits.html">All credits</a></div>`}
  else if(st.web){const id=webHot;if(id){const s=S[id];h=`<div class="tag" style="--c:${s.c}"><i></i><span class="hd">Connections</span></div><h2>${s.name}</h2><div class="stats">${LINKS.filter(l=>l[0]===id||l[1]===id).map(l=>{const o=l[0]===id?l[1]:l[0];return `<div class="chip" style="--c:${S[o].c};display:flex;flex-direction:column;align-items:flex-start;gap:3px"><b style="font-weight:600"><i style="display:inline-block;margin-right:6px"></i>${S[o].name}</b><span style="color:var(--mute)">${l[2]}</span></div>`}).join('')}</div>`}
    else h=`<span class="hd">Connections</span><h2>How the systems work together</h2><p>No system works alone. Each line is a real exchange, such as oxygen passing from the lungs into the blood. Tap a system to see its partners.</p><div class="fact"><b>${LINKS.length} connections</b> between 13 systems</div>`}
  else if(st.focus){const s=S[st.focus];const org=Object.entries(DATA.outlines).filter(([k,o])=>o.g===s.layer&&o.area>30).length;
    h=`<div class="tag" style="--c:${s.c}"><i></i><span class="hd">System${s.tx?' · Texas grade 7':' · High school extra'}</span></div><h2>${s.name}</h2><p>${s.job}</p>${depthRow(1)}${linkChips(s.id)}<div class="fact"><b>Did you know?</b> ${s.fact}</div>`}
  else if(st.ageCard){h=ageCard()}
  else{h=''} // no card for the whole body: the map speaks for itself
  d.innerHTML=h?'<button class="dosX" aria-label="Close card">×</button>'+h:'';document.body.classList.toggle('dos-none',!h);document.body.classList.toggle('sys-card',!!st.focus&&!st.sel);document.body.classList.toggle('dos-open',mic&&mic.lvl?!!st.micOpen:!!(st.sel||st.focus||st.web||st.ageOpen||st.micList));if(mic)d.scrollTop=0;
}
$('#dos').addEventListener('click',e=>{const mc=e.target.closest('[data-mic]');if(mc){st.micList=false;setFocus(null);micGo(MICRO[mc.dataset.mic].o,3);return}if(e.target.closest('.dosX')){st.ageOpen=false;st.micOpen=false;st.micList=false;document.body.classList.remove('dos-open');return}const c=e.target.closest('[data-focus2]');if(c){if(st.web){webHot=c.dataset.focus2;renderDossier()}else setFocus(c.dataset.focus2)}const dp=e.target.closest('[data-depth]');if(dp){const i=+dp.dataset.depth;if(i===0){select(null);setFocus(null);fit()}if(i===1&&st.sel){const sid=micSys(st.sel);select(null);setFocus(sid)}if(i===2&&mic)micBack();if(i>2)micGo(mic?mic.k:st.sel||(st.focus?MICRO[MIC_SYS[st.focus]].o:'skin'),i)}});
const feedEl=$('#feed');
function feed(sys,t,x){const e=document.createElement('div');e.className='ev pn';e.style.cssText=`position:relative;--c:${S[sys]?.c||'#fff'}`;const bb=document.createElement('b');bb.textContent=t;e.append(bb,document.createTextNode(x));feedEl.prepend(e);while(feedEl.children.length>4)feedEl.lastChild.remove();setTimeout(()=>{e.style.transition='opacity .6s';e.style.opacity=0;setTimeout(()=>e.remove(),700)},7000)}

// ================= AGE: make the body younger or older =================
// The anatomy is one adult body. To show other ages we stretch it, band by band:
// the head, the trunk and the legs each get their own share of the height, the
// whole body is scaled to a real height for that age, and everything drawn on
// the map (layers, outlines, routes, markers) goes through the same warp.
// Proportions: newborn head is about 1/4 of body length, adult about 1/8.
// Heights are rough averages for US children (CDC growth charts), boys and girls together.

// [age, height cm, head share, leg share, trunk width, limb width, heart bpm, breaths/min, body water %, brain g]
const AGE_K=[
  [0,  50, .25,  .34,  1.12,1.2,  130,40,75, 350],
  [1,  75, .215, .36,  1.1, 1.16, 120,30,65, 925],
  [2,  87, .2,   .38,  1.06,1.1,  105,26,63,1050],
  [5, 110, .17,  .42,  1.0, 1.02,  95,22,62,1200],
  [8, 128, .155, .45,  .96, .97,   85,20,62,1250],
  [11,144, .143, .47,  .95, .96,   80,18,61,1300],
  [13,156, .137, .48,  .96, .97,   76,16,61,1320],
  [16,166, .131, .487, .98, .99,   72,15,60,1340],
  [20,170, .128, .488, 1,   1,     70,14,60,1350],
  [40,170, .128, .488, 1.03,1,     70,14,58,1340],
  [65,167, .13,  .493, 1.05,.98,   72,15,55,1290],
  [90,161, .134, .5,   1.0, .94,   74,16,52,1220]];
const AGE_ADULT={head:.128,leg:.488,top:7,chin:130,crotch:500,feet:970};
// Slider position (0-100) to age: more room for the fast-changing early years.
const AGE_POS=[[0,0],[10,1],[20,3],[34,7],[48,13],[60,18],[72,30],[86,60],[100,90]];
const AGE_TICKS=[['Newborn',0],['Toddler',2],['Child',7],['Teen',13],['Adult',30],['Older',60],['Elder',85]];
const AGE_STAGES=[
  {to:.5,n:'Newborn',sys:'skeletal',facts:[
    'About <b>300 bones</b>. Many of them fuse together as you grow, leaving 206.',
    'Two <b>soft spots</b> (fontanelles) in the skull let the head squeeze through at birth and give the brain room to grow.',
    'The head is about <b>a quarter</b> of the whole body length.',
    'On day one the stomach holds only about <b>a teaspoon</b> of milk.',
    'No teeth showing yet, but all 20 baby teeth are already forming in the jaw.']},
  {to:1.5,n:'Baby',sys:'nervous',facts:[
    'The brain more than <b>doubles</b> in size in the first year.',
    'The first teeth usually appear around <b>6 months</b>.',
    'The heart still beats more than <b>100 times a minute</b>.',
    'The back soft spot closes by about 2 months. The front one closes by about 18 months.']},
  {to:4,n:'Toddler',sys:'skeletal',facts:[
    'By age 2 the brain is about <b>80% of adult size</b>.',
    'All <b>20 baby teeth</b> are usually in by about age 3.',
    'From now on the legs grow faster than the rest of the body, so the head looks smaller and smaller.']},
  {to:10,n:'Child',sys:'skeletal',facts:[
    'By age 6 the brain is about <b>90% of adult size</b>.',
    'Around age 6, baby teeth start falling out as <b>adult teeth</b> push up underneath.',
    'Bones get longer at <b>growth plates</b>, soft cartilage near the ends of long bones. They glow on the skeleton.',
    'Children grow about <b>5 to 6 cm</b> a year.']},
  {to:18,n:'Teen',sys:'endocrine',facts:[
    '<b>Puberty</b>: hormones from the pituitary gland switch on the reproductive system.',
    'The <b>growth spurt</b> can add 8 to 10 cm in a single year.',
    'Growth plates turn to solid bone between about 14 and 19, and then height stops.',
    'The front of the brain, which plans and controls impulses, keeps maturing into the <b>mid 20s</b>.']},
  {to:40,n:'Adult',sys:'skeletal',facts:[
    '<b>206 bones</b>, and the growth plates are closed.',
    'Bones reach their <b>peak strength</b> around age 30.',
    'At rest the heart beats about <b>70 times a minute</b>.',
    'Up to <b>32 adult teeth</b> if the wisdom teeth come in.']},
  {to:65,n:'Middle age',sys:'muscular',facts:[
    'Without exercise, muscle slowly shrinks, a few percent every 10 years.',
    'The lens of the eye stiffens, so most people need <b>reading glasses</b> in their 40s.',
    'Bones slowly start to lose density.']},
  {to:200,n:'Older adult',sys:'skeletal',facts:[
    'The discs between the vertebrae thin, so people can lose <b>a few cm</b> of height.',
    'Bones get thinner and break more easily (<b>osteoporosis</b>). The skeleton looks fainter here.',
    'Hair goes <b>gray</b> as the cells that make its color slow down. Skin gets thinner.',
    'Exercise keeps the heart, lungs, muscles and bones stronger at any age.']}];
// Growth plates (adult map coordinates): ends of the femur, tibia, humerus and wrist.
const AGE_PLATES=[[150,706,26],[250,706,26],[156,738,24],[244,738,24],[160,922,16],[240,922,16],[96,198,20],[304,198,20],[62,466,16],[338,466,16]];

const AGE={age:13,target:13,g:1,head:1,trunk:1,leg:1,sxH:1,sxT:1,sxL:1,yk:[],key:'',fw:420,fh:985,cy:490,v:{},settle:false,open:false,lastTxt:''};
const ageLerp=(a,b,t)=>a+(b-a)*t;
function ageRow(a){let i=0;while(i<AGE_K.length-2&&AGE_K[i+1][0]<=a)i++;const A=AGE_K[i],B=AGE_K[i+1];const t=Math.max(0,Math.min(1,(a-A[0])/(B[0]-A[0])));return A.map((v,j)=>ageLerp(v,B[j],t))}
function ageFromPos(p){for(let i=1;i<AGE_POS.length;i++)if(p<=AGE_POS[i][0]){const [p0,a0]=AGE_POS[i-1],[p1,a1]=AGE_POS[i];return ageLerp(a0,a1,(p-p0)/(p1-p0))}return 90}
function posFromAge(a){for(let i=1;i<AGE_POS.length;i++)if(a<=AGE_POS[i][1]){const [p0,a0]=AGE_POS[i-1],[p1,a1]=AGE_POS[i];return ageLerp(p0,p1,(a-a0)/(a1-a0))}return 100}
function ageCalc(a){
  const r=ageRow(a),[,hcm,hd,lg,cT,cL]=r;const A=AGE_ADULT,span=A.feet-A.top;
  AGE.g=hcm/170;AGE.sxH=hd/A.head;AGE.sxT=(1-hd-lg)/(1-A.head-A.leg)*cT;AGE.sxL=lg/A.leg*cL;
  AGE.yk=[[A.top,A.top],[A.chin,A.top+span*hd],[A.crotch,A.feet-span*lg],[A.feet,A.feet]];
  AGE.v={hcm,hr:r[6],br:r[7],wa:r[8],brain:r[9]};
  const wmax=Math.max(1,AGE.sxT,AGE.sxL*.9);AGE.fw=420*AGE.g*wmax+40*AGE.g;AGE.fh=985*AGE.g;AGE.cy=A.feet-(span*AGE.g)/2;
  AGE.key=a.toFixed(2)+(st.simple?'s':'');}
// vertical map in adult units (before scaling to real height)
function ageYn(y){const k=AGE.yk;let i=0;if(y>k[1][0])i=y>k[2][0]?2:1;const [a0,b0]=k[i],[a1,b1]=k[i+1];return b0+(y-a0)*(b1-b0)/(a1-a0)}
function ageYinv(Y){const k=AGE.yk;let i=0;if(Y>k[1][1])i=Y>k[2][1]?2:1;const [a0,b0]=k[i],[a1,b1]=k[i+1];return a0+(Y-b0)*(a1-a0)/(b1-b0)}
function ageSx(y){const P=[[118,AGE.sxH],[160,AGE.sxT],[470,AGE.sxT],[530,AGE.sxL]];if(y<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(y<=P[i][0]){const [y0,s0]=P[i-1],[y1,s1]=P[i];const t=(y-y0)/(y1-y0),e=t*t*(3-2*t);return ageLerp(s0,s1,e)}return P[P.length-1][1]}
// adult map point -> map point at this age, and back
function wp(x,y){const F=AGE_ADULT.feet;return [200+(x-200)*AGE.g*ageSx(y),F-(F-ageYn(y))*AGE.g]}
function iwp(X,Y){const F=AGE_ADULT.feet;const y=ageYinv(F-(F-Y)/AGE.g);return [200+(X-200)/(AGE.g*ageSx(y)),y]}
const ageIdentity=()=>Math.abs(AGE.g-1)<.001&&Math.abs(AGE.sxH-1)<.002&&Math.abs(AGE.sxT-1)<.002&&Math.abs(AGE.sxL-1)<.002;

// ---- warped copies of the layer images ----
let ageImg={};
function ageWarp(id,src,tag){if(ageIdentity())return src;const slot=tag+id;let e=ageImg[slot];if(e&&e.key===AGE.key&&e.src===src)return e.c;
  if(!e||e.c.width!==src.width||e.c.height!==src.height){const c=document.createElement('canvas');c.width=src.width;c.height=src.height;e=ageImg[slot]={c}}
  e.key=AGE.key;e.src=src;const c=e.c,x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);const px=src.width/400,py=src.height/980;const step=AGE.moving?8:3;
  for(let y=0;y<980;y+=step){const y1=Math.min(980,y+step);const k2=AGE.g*ageSx(y+step/2);const Y0=wp(200,y)[1],Y1=wp(200,y1)[1];if(Y1-Y0<=0)continue;
    x.drawImage(src,0,y*py,src.width,(y1-y)*py,(200-200*k2)*px,Y0*py,400*k2*px,(Y1-Y0)*py+.8)}
  return c}
const ageWarpD=d=>d.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g,(m,a,b)=>{const [X,Y]=wp(+a,+b);return X.toFixed(1)+' '+Y.toFixed(1)});
let agePaths={};
function agePath(k){if(ageIdentity())return PATHS[k];const kk=k+AGE.key;if(agePaths[kk])return agePaths[kk];const o=DATA.outlines[k];if(!o||!o.d)return null;return agePaths[kk]=new Path2D(ageWarpD(o.d))}

// how strongly to draw a layer at this age
function ageAlpha(id){const a=AGE.age;
  if(id==='reproductive')return a<9?.3:a<16?.3+.7*(a-9)/7:1;
  if(id==='skeletal'||id==='muscular')return a>50?1-.3*Math.min(1,(a-50)/35):1;
  return 1}

function ageApply(a){AGE.age=a;ageCalc(a);agePaths={};haloCache={};
  if(typeof DATA!=='undefined'&&DATA){for(const [k,p] of Object.entries(DATA.routes))ROUTES[k]=resample(p.map(([x,y])=>wp(x,y)));for(const P of PARTS)P.R=ROUTES[P.r]}
  if(!st.scn){V.hr.b=AGE.v.hr;V.br.b=AGE.v.br;V.wa.b=AGE.v.wa}
  ageUI()}
function ageBase(){return {hr:AGE.v.hr,br:AGE.v.br,wa:AGE.v.wa}}
function ageSet(a,instant){AGE.target=Math.max(0,Math.min(90,a));AGE.settle=true;if(instant){ageApply(AGE.target)}if(!CLASS)try{localStorage.setItem('bkAge',String(AGE.target))}catch(e){}}
function ageStep(dt){const d=AGE.target-AGE.age;if(Math.abs(d)>.005){AGE.moving=true;const k=1-Math.pow(.004,dt);ageApply(Math.abs(d)<.02?AGE.target:AGE.age+d*k)}
  else if(AGE.settle){AGE.settle=false;AGE.moving=false;ageApply(AGE.target);AGE.lastTxt='';ageUI();if(!st.scn&&!st.quest&&!st.web)fit()}}

// ---- labels and card ----
const ageTxt=a=>a<1?(Math.round(a*12)<=0?'Newborn':Math.round(a*12)+' months'):Math.floor(a)+(Math.floor(a)===1?' year':' years');
const ageStage=a=>AGE_STAGES.find(s=>a<s.to);
function ageHeight(cm){const inch=Math.round(cm/2.54);return `${Math.round(cm)} cm · ${Math.floor(inch/12)} ft ${inch%12} in`}
function ageTeeth(a){return a<.5?'0 (forming)':a<1?'about 4':a<3?'up to 20 baby':a<6?'20 baby':a<12?'baby + adult':a<18?'28 adult':'28 to 32'}
function ageBones(a){return a<1?'about 300':a<18?'fusing toward 206':'206'}
function ageCard(){const a=AGE.age,s=ageStage(a),v=AGE.v,c=S[s.sys]?.c||'#7fe3ff';
  const row=(l,b,p)=>`<div class="st"><span>${l}</span><b>${b}</b><u style="--p:${Math.round(Math.max(.04,Math.min(1,p))*100)}%"></u></div>`;
  return `<div class="tag" style="--c:${c}"><i></i><span class="hd">Age · ${ageTxt(a)}</span></div><h2>${s.n}</h2>
  <div class="stats" style="--c:${c}">${row('Height',ageHeight(v.hcm),v.hcm/175)}${row('Heart beats',Math.round(v.hr)+' a minute',v.hr/140)}${row('Breaths',Math.round(v.br)+' a minute',v.br/42)}${row('Brain',`about ${Math.round(v.brain/10)*10} g`,v.brain/1400)}${row('Body water',Math.round(v.wa)+'%',v.wa/80)}</div>
  <div class="st" style="grid-template-columns:1fr auto"><span>Bones</span><b style="font-size:14px">${ageBones(a)}</b></div><div class="st" style="grid-template-columns:1fr auto"><span>Teeth</span><b style="font-size:14px">${ageTeeth(a)}</b></div>
  <ul class="agefacts">${s.facts.map(f=>`<li>${f}</li>`).join('')}</ul>
  <div class="src">Averages; every body grows at its own pace. Sources: CDC growth charts, OpenStax Anatomy and Physiology 2e. <a href="credits.html">All credits</a></div>`}
function ageUI(){const a=AGE.age;const t=ageTxt(a);const el=document.getElementById('ageV');if(!el)return;
  el.textContent=t;document.getElementById('ageH').textContent=ageHeight(AGE.v.hcm);document.getElementById('ageS').textContent=ageStage(a).n;
  const r=document.getElementById('ageR');if(document.activeElement!==r)r.value=posFromAge(AGE.target);r.setAttribute('aria-valuetext',t+', '+ageStage(a).n);
  document.querySelectorAll('#age [data-age]').forEach(b=>b.setAttribute('aria-pressed',ageStage(+b.dataset.age)===ageStage(AGE.target)));
  const sub=document.querySelector('#top .brand small');if(sub)sub.textContent=`Subject: sample body, ${a<1?(t==='Newborn'?'newborn':'age '+t):'age '+Math.floor(a)} · Explorer level`;
  if(st.ageCard&&!st.sel&&!st.focus&&!st.web&&AGE.lastTxt!==t){AGE.lastTxt=t;renderDossier()}}
function ageInit(){
  let a=13;if(!CLASS)try{const s=parseFloat(localStorage.getItem('bkAge'));if(s>=0&&s<=90)a=s}catch(e){}
  const bar=document.getElementById('age');
  bar.innerHTML=`<div class="agetop"><span class="hd">Age</span><b id="ageV"></b><span id="ageS" class="ages"></span><span id="ageH" class="ageh"></span><button id="ageI" class="agei" aria-label="What changes at this age">i</button></div>
  <input id="ageR" type="range" min="0" max="100" step="0.1" aria-label="Age of the body">
  <div class="ageticks">${AGE_TICKS.map(([n,v])=>`<button data-age="${v}" style="left:${posFromAge(v)}%">${n}</button>`).join('')}</div>`;
  const r=document.getElementById('ageR');
  const open=(show)=>{st.ageCard=true;AGE.lastTxt='';if(show){st.ageOpen=true;st.sel=null;if(st.focus)setFocus(null);document.body.classList.add('dos-open')}renderDossier()};
  r.addEventListener('input',()=>{ageSet(ageFromPos(+r.value));if(!st.ageCard)open(false)});
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-age]');if(b){ageSet(+b.dataset.age);open(true);return}if(e.target.closest('#ageI'))open(true)});
  ageSet(a,true);AGE.settle=false;}

// ---- extra drawing: height ruler, growth plates, soft spots ----
function ageMarks(ctx,cam,P,dark){const a=AGE.age,F=AGE_ADULT.feet,top=wp(200,AGE_ADULT.top)[1];
  // growth plates (children and teens)
  if(!SP.on&&st.vis.has('skeletal')&&a<18){const al=a<14?1:(18-a)/4;const col=dark?'#7fe3ff':'#1f55d6';ctx.save();ctx.globalCompositeOperation=dark?'lighter':'source-over';
    for(const [x,y,w] of AGE_PLATES){const [X,Y]=wp(x,y);const ww=w*AGE.g*ageSx(y);ctx.globalAlpha=al*(.55+.25*Math.sin(st.t*2.4+x));ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(X,Y,ww/2,Math.max(1.2,2.4*AGE.g),0,0,7);ctx.fill()}ctx.restore()}
  // soft spots on a baby's skull
  if(!SP.on&&st.vis.has('skeletal')&&a<1.6){const al=a<1?1:(1.6-a)/.6;const [X,Y]=wp(200,22);const s=9*AGE.g*AGE.sxH;ctx.save();ctx.globalAlpha=al*(.6+.3*Math.sin(st.t*3));ctx.strokeStyle=dark?'#ffd36b':'#b06a00';ctx.lineWidth=1.4/cam.s;ctx.beginPath();ctx.moveTo(X,Y-s);ctx.lineTo(X+s*.8,Y);ctx.lineTo(X,Y+s*1.2);ctx.lineTo(X-s*.8,Y);ctx.closePath();ctx.stroke();ctx.restore()}
  // height ruler beside the body
  const rx=200+(186*AGE.g*Math.max(AGE.sxT,AGE.sxL))+14;const upc=(F-AGE_ADULT.top)/170;ctx.save();ctx.strokeStyle=P.ink;ctx.fillStyle=P.ink;ctx.globalAlpha=.45;ctx.lineWidth=1/cam.s;ctx.beginPath();ctx.moveTo(rx,F);ctx.lineTo(rx,top);
  for(let cm=0;cm<=AGE.v.hcm+.01;cm+=10){const y=F-cm*upc;const L=cm%50===0?8:4;ctx.moveTo(rx,y);ctx.lineTo(rx+L/cam.s,y)}
  ctx.moveTo(rx-4/cam.s,top);ctx.lineTo(rx+10/cam.s,top);ctx.stroke();
  const fs=11/cam.s;ctx.globalAlpha=.75;ctx.font=`600 ${fs}px ${getComputedStyle(root).getPropertyValue('--f-num')||'sans-serif'}`;ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.fillText(Math.round(AGE.v.hcm)+' cm',rx+14/cam.s,top);
  ctx.globalAlpha=.4;for(let cm=50;cm<AGE.v.hcm-12;cm+=50)ctx.fillText(cm,rx+10/cam.s,F-cm*upc);ctx.restore()}

// ================= MICRO: zoom from an organ into its tissue and cells =================
// Past MIC_IN times the whole-body zoom, a tissue view opens over the organ under the
// pointer. Four times closer, a sharper picture of the same scene shows its cells.
// Pictures come from pipeline/micro. at = centre of the cell close-up and um = real
// width of the tissue view in micrometres. Labels are [x, y, name, what it does], with
// y from -1 to 1 (up) and x from -1.6 to 1.6, measured within their own view.
const MIC_IN=6.5,MIC_FULL=10.5,MIC_ASP=1.6;
// organelles named in the cells view: name, what it does, its part on the cell page
const ORG={nuc:['Nucleus','the control center, holds the DNA','nucleus'],mito:['Mitochondria','turn food into energy the cell can use','mitochondria'],rer:['Rough ER','makes proteins','rough-er'],ser:['Smooth ER','makes fats and stores calcium','smooth-er'],gol:['Golgi apparatus','sorts, packs and ships proteins','golgi'],lys:['Lysosome','breaks down waste and worn-out parts','lysosomes'],ves:['Vesicles','bubbles that carry things around the cell','vesicles'],cen:['Centrioles','help the cell divide','centrioles'],cyt:['Cytoplasm','the jelly that fills the cell','cytoplasm'],mem:['Cell membrane','decides what gets in and out','membrane']};
const MICRO={
 skin:{o:'skin',at:[-0.393,0.36],cl:0.061,um:1000,kw:/skin|epiderm|keratin|sweat|hair/,
  t:{n:'Skin layers',p:'Skin is a stack. Tough dead cells sit on top, living cells push up from below, and the dermis under them holds the blood vessels, nerves, hair roots and sweat glands.',lb:[[-.5,.5,'Dead outer layer','keeps water in and germs out'],[-0.35,0.3,'Epidermis','living skin cells, with no blood vessels'],[-0.45,-0.12,'Dermis','stretchy collagen that gives skin its strength'],[-.78,0,'Touch sensor','feels light touch'],[-.12,-.55,'Sweat gland','a coiled tube that makes sweat'],[.55,.7,'Hair','grows from a root deep in the dermis'],[0.22,-0.35,'Blood vessels','feed the skin and release heat'],[0.1,-0.7,'Fat','stores energy and keeps you warm']]},
  c:{n:'Skin cells',p:'Most of these are keratinocytes. New ones form at the bottom, fill with the tough protein keratin, flatten as they rise, and flake off about a month later.',st:[['Trip to the surface','About 4 weeks',.4]],box:[-0.68,0.59],lb:[[-0.08,0.04,'nuc'],[0.32,0.06,'mito'],[-0.32,0.12,'rer','makes keratin and other proteins'],[0.28,-0.06,'gol'],[-0.05,-0.14,'lys'],[-0.55,0.14,'cyt'],[0.2,-0.23,'mem']]},
  fl:[['#ff6b7a',[[-1,-.36],[-.5,-.33],[0,-.36],[.5,-.38],[1,-.34]],10,.1],['#8fb0ff',[[1,-.43],[.5,-.46],[0,-.44],[-.5,-.41],[-1,-.44]],8,.08]]},
 bone:{o:'femur_l',at:[0.246,0.215],cl:0.054,um:400,kw:/bone|osteo|marrow/,
  t:{n:'Compact bone',p:'Hard bone is built from tiny columns called osteons. Each one is a set of rings around a canal that carries blood vessels and a nerve. Bone is alive, and it rebuilds itself all the time.',lb:[[0,.02,'Central canal','blood vessels and a nerve run through it'],[-.32,.2,'Rings of bone','layers of calcium mineral and collagen'],[0.62,0.55,'Osteon','one column of bone'],[0.245,0.217,'Bone cells','sit in tiny gaps between the rings']]},
  c:{n:'Osteocytes',p:'Osteocytes are bone cells living in small pockets inside solid bone. Their thin arms reach through tunnels to touch their neighbors, so they can sense strain and call for repairs.',st:[['Skeleton replaced per year','About 10%',.1]],box:[-0.5,0.37],lb:[[-0.05,0.03,'nuc'],[-0.18,0.27,'mito'],[0.09,-0.11,'rer','makes the proteins that signal for bone repair'],[-0.06,0.24,'gol'],[-0.25,0.02,'lys'],[0.19,-0.22,'cyt'],[0.25,-0.28,'mem','stretches out into long arms that touch other bone cells']]},
  fl:[]},
 muscle:{o:'quadriceps_l',at:[-0.128,0],cl:0.23,um:300,kw:/muscle|sarcomere|fiber|myo/,
  t:{n:'Skeletal muscle',p:'Muscle is made of long fibers packed side by side. Each fiber is a single giant cell, and the stripes are its pulling machinery lined up in rows.',lb:[[-.3,.42,'Muscle fiber','one very long cell'],[-0.18,0.02,'Nucleus','each fiber has hundreds of them'],[.3,.06,'Myofibrils','the pulling threads inside a fiber'],[-0.35,-0.215,'Capillary','brings oxygen and sugar']]},
  c:{n:'Inside a muscle fiber',p:'Look through the window in this fiber. The striped threads pull, and the orange mitochondria packed between them release the energy to do it. Each fiber is one giant cell with many nuclei.',st:[['Length of one unit','About 2.5 µm',.1],['Fibers can reach','30 cm long',.8]],box:[-0.78,0.75],lb:[[-0.4,0.11,'nuc','one of hundreds in this one cell'],[0.12,0.01,'mito','packed in to power the pull'],[-0.18,-0.04,'ser','stores the calcium that tells the threads to pull'],[0.22,0.23,'gol'],[-0.04,0.09,'Myofibril','striped threads that slide and pull'],[0.06,-0.43,'cyt'],[0.3,-0.45,'mem']]},
  fl:[['#ff8a94',[[-1,.02],[-.5,.1],[0,.2],[.5,.27],[1,.35]],8,.12],['#ff8a94',[[-1,-.34],[-.5,-.24],[0,-.17],[.5,-.1],[1,0]],8,.12]]},
 heart:{o:'heart',at:[-0.365,0],cl:0.207,um:190,kw:/heart|cardi/,
  t:{n:'Heart muscle',p:'Heart muscle cells branch and join into a net. The net lets one electrical signal sweep through all of them, so the whole heart squeezes together.',lb:[[-0.1,0.5,'Heart muscle cell','short, branched and striped'],[0.4,0.13,'Junction','locks cells together and passes the beat on'],[0.07,0.29,'Nucleus','usually one per cell'],[-0.35,0.2,'Capillary','almost every cell has one beside it']]},
  c:{n:'Heart muscle cells',p:'These cells contract about 100,000 times a day and never rest. Around a third of each cell is mitochondria, the parts that release energy from food.',st:[['Space used by mitochondria','About a third',.33],['Beats in a lifetime','Over 2.5 billion',.9]],box:[-0.81,0.79],lb:[[-0.04,0.02,'nuc','usually one, in the middle of the cell'],[-0.37,0.2,'mito','fill about a third of the cell, so the heart never runs out of energy'],[-0.28,0.07,'ser','stores the calcium that triggers each beat'],[0.23,-0.04,'gol'],[-0.07,-0.15,'Myofibril','striped threads that squeeze'],[0.16,-0.11,'cyt'],[0.38,-0.37,'mem'],[-0.25,-0.59,'Junction','an intercalated disc that joins two cells']]},
  fl:[['#ffe08a',[[-1.62,0.11],[-1.43,0],[-1.25,-0.09],[-1.05,-0.13],[-0.85,-0.13],[-0.64,-0.11],[-0.44,-0.12],[-0.25,-0.18],[-0.06,-0.28],[0.12,-0.38],[0.31,-0.45],[0.51,-0.45],[0.72,-0.44],[0.93,-0.43],[1.12,-0.48],[1.31,-0.57],[1.49,-0.67]],4,.3],['#ffe08a',[[-1.49,0.67],[-1.31,0.57],[-1.12,0.48],[-0.93,0.43],[-0.72,0.44],[-0.51,0.45],[-0.31,0.45],[-0.12,0.38],[0.06,0.28],[0.25,0.18],[0.44,0.12],[0.64,0.11],[0.85,0.13],[1.05,0.13],[1.25,0.09],[1.43,-0],[1.62,-0.11]],4,.3],['#ffe08a',[[-1.44,0.87],[-1.24,0.89],[-1.03,0.9],[-0.83,0.85],[-0.65,0.76],[-0.47,0.66],[-0.28,0.58],[-0.08,0.55],[0.13,0.57],[0.33,0.58],[0.53,0.55],[0.72,0.48],[0.9,0.37],[1.09,0.28],[1.28,0.24],[1.49,0.24],[1.7,0.26]],4,.3]]},
 blood:{o:'aorta',at:[0.22,0.06],cl:0.273,um:60,kw:/blood|platelet|hemoglobin|artery|vein|vessel/,
  t:{n:'Blood vessel',p:'A small blood vessel cut open. Red cells tumble along carrying oxygen, a white cell patrols for germs, and tiny platelets wait to plug any leak.',lb:[[-0.18,0.31,'Red blood cell','carries oxygen'],[0.2,0.07,'White blood cell','hunts germs'],[-.16,.14,'Platelet','helps blood clot'],[-0.45,-0.5,'Smooth lining','one cell thick'],[-0.2,0.69,'Muscle layer','squeezes to control the flow'],[0.3,-0.86,'Outer coat','tough collagen']]},
  c:{n:'White and red blood cells',p:'The cell cut open here is a neutrophil, a white blood cell that hunts germs. Its nucleus is pinched into lobes, which helps it squeeze through small gaps. Red blood cells have no nucleus or other organelles at all.',st:[['Red cells in a drop','About 250 million',.9],['Red cell lifespan','120 days',.35]],box:[-0.46,0.66],lb:[[-0.08,0.21,'nuc','pinched into lobes joined by thin bridges'],[-0.14,-0.26,'mito'],[0.08,-0.05,'gol'],[-0.34,-0.03,'lys','digests the germs it swallows'],[-0.16,0.4,'Granules','packets of germ-killing chemicals'],[0.16,0.42,'cyt'],[-0.34,-0.41,'mem'],[0.62,-0.1,'Red blood cell','no nucleus, packed with hemoglobin'],[-0.78,-0.47,'Platelet','a small piece of a bigger cell']]},
  fl:[['#ff6b7a',[[-1,-.1],[-.3,.02],[.3,.1],[1,.2]],9,.16],['#ff6b7a',[[-1,-.36],[-.3,-.26],[.3,-.18],[1,-.06]],7,.12]]},
 lung:{o:'lung_l',at:[0.134,0.229],cl:0.156,um:800,kw:/lung|alveol|air sac/,
  t:{n:'Air sacs (alveoli)',p:'The lungs end in hundreds of millions of tiny air sacs wrapped in blood vessels. Air and blood are so close here that oxygen simply drifts across.',lb:[[-.33,-.3,'Air sac','fills with each breath'],[0.35,0,'Capillary net','blood picking up oxygen'],[.13,.24,'Clean-up cell','eats dust and germs'],[-.57,-.05,'Soap-making cell','keeps the sacs from sticking shut']]},
  c:{n:'Macrophage in an air sac',p:'This macrophage crawls over the wall of an air sac and eats dust and germs. A swallowed germ sits in a bubble, and lysosomes pour in juices that digest it.',st:[['Wall thickness','About 0.5 µm',.05],['Inner surface of both lungs','About 70 m²',.7]],box:[-0.62,0.62],lb:[[-0.1,0.06,'nuc'],[0.08,-0.25,'mito'],[-0.32,0.19,'rer'],[0.23,-0.19,'gol'],[0.29,-0.04,'lys','digests what the cell eats'],[0.23,0.14,'Swallowed germ','trapped in a bubble'],[0.12,-0.07,'cyt'],[-0.53,0.77,'mem','reaches out in arms to grab things']]},
  fl:[['#bff4ff',[[.12,.32],[.02,.3],[-.06,.26]],3,.5],['#bff4ff',[[.14,.14],[.2,.08],[.28,.04]],3,.5],['#bff4ff',[[-.33,-.25],[-.42,-.3],[-.5,-.33]],3,.45],['#bff4ff',[[.4,-.2],[.42,-.1],[.5,0]],3,.45]]},
 airway:{o:'trachea',at:[-0.085,0.1],cl:0.468,um:100,kw:/airway|cilia|trachea|windpipe|mucus/,
  t:{n:'Airway lining',p:'The windpipe is lined with cells that carry tiny waving hairs called cilia. Sticky mucus traps dust, and the cilia sweep it up to your throat, where you swallow it.',lb:[[0.35,0.4,'Cilia','wave together to move mucus'],[-0.6,0.64,'Trapped dust','on its way out'],[-0.95,0.3,'Goblet cell','makes mucus'],[0.15,0.03,'Ciliated cell','each has about 200 cilia'],[-.1,-.34,'Stem cells','replace worn-out cells'],[0.3,-0.6,'Support tissue','holds the lining in place']]},
  c:{n:'Ciliated cells',p:'Each cilium beats around 10 to 20 times a second. Together they push the mucus along by several millimeters a minute. Smoking damages them, which is one cause of a smoker\'s cough.',st:[['Beats per second','10 to 20',.5]],box:[-0.18,0.18],lb:[[-0.09,0.51,'Cilia','the moving hairs that sweep mucus up'],[0.08,0.35,'Basal bodies','anchor each cilium. They are made like centrioles'],[-0.08,0.24,'mito','crowded at the top to power the cilia'],[0.02,-0.03,'gol'],[-0.11,0.01,'lys'],[0,-0.17,'rer'],[0,-0.33,'nuc'],[-0.01,-0.5,'cyt'],[0.16,-0.28,'mem']]},
  fl:[['#d9ffe9',[[-1.6,.5],[-.8,.52],[0,.5],[.8,.52],[1.6,.5]],9,.06]]},
 stomach:{o:'stomach',at:[-0.225,0.055],cl:0.102,um:330,kw:/stomach|gastric|acid/,
  t:{n:'Stomach lining',p:'The stomach wall is full of deep pits. Different cells along each pit make mucus, acid and enzymes. The mucus stops the stomach from digesting itself.',lb:[[0.16,0.72,'Pit opening','where the juices flow out'],[-0.08,0.25,'Mucus cells','make a protective coat'],[-0.21,-0.07,'Acid cells','make strong acid'],[0.25,-0.5,'Enzyme cells','make pepsinogen, which digests protein'],[0.33,0.02,'Blood vessels','supply the lining'],[0,-.88,'Muscle','churns the food']]},
  c:{n:'Acid-making stomach cell',p:'This orange parietal cell makes stomach acid, strong enough to kill most germs. Pumping acid takes so much energy that the cell is stuffed with mitochondria.',st:[['Acid strength (pH)','1.5 to 3.5',.85],['Surface lining renewed','Every 3 to 6 days',.2]],box:[-0.42,0.6],lb:[[-0.04,-0.02,'nuc'],[0.11,0.22,'mito','very many, because pumping acid takes energy'],[0.34,0.01,'Acid canals','folds of membrane that pump out acid'],[-0.22,-0.01,'rer'],[-0.28,0.17,'gol'],[-0.29,-0.14,'lys'],[0.47,-0.14,'cyt'],[0.43,-0.34,'mem']]},
  fl:[['#ffd76e',[[-.17,-.65],[-.15,-.3],[-.18,0],[-.16,.3],[-.17,.5]],4,.18],['#ffd76e',[[.17,-.65],[.18,-.3],[.15,0],[.17,.3],[.17,.5]],4,.18]]},
 gut:{o:'small_intestine',at:[0.378,0.237],cl:0.09,um:800,kw:/intestine|villi|villus|gut|enterocyte/,
  t:{n:'Villi',p:'The wall of the small intestine is covered in tiny fingers called villi. They give digested food a huge surface to pass through, straight into the blood vessels inside.',lb:[[0.4,0.65,'Villus','a finger about 1 mm tall'],[0.62,0.25,'Blood vessels','carry away sugars and amino acids'],[-0.2,0.05,'Lymph vessel','picks up digested fats'],[-0.08,0.4,'Lining','one cell thick'],[0.37,0.44,'Goblet cell','makes slippery mucus']]},
  c:{n:'Intestine lining cells',p:'This enterocyte pulls sugars, amino acids and fats out of your food. The tiny fingers on its edge are microvilli. They give it far more surface for soaking food up.',st:[['Lining renewed','Every 3 to 5 days',.15]],box:[-0.52,0.65],lb:[[-0.18,0.02,'nuc'],[0.19,0.19,'mito'],[0.01,0.02,'rer'],[0.19,0.03,'gol'],[-0.38,0.22,'lys'],[-0.31,-0.17,'ves','carries nutrients through the cell'],[0.57,0.08,'Microvilli','extra surface for soaking up food'],[0.16,-0.12,'cyt'],[-0.33,-0.29,'mem']]},
  fl:[['#ffe08a',[[-.05,.72],[-.08,.5],[-.16,.4],[-.15,0],[-.17,-.9]],6,.16],['#ffe08a',[[.32,.78],[.28,.55],[.23,.42],[.25,0],[.3,-.9]],6,.16]]},
 colon:{o:'colon',at:[-0.337,0.052],cl:0.102,um:300,kw:/colon|large intestine|goblet/,
  t:{n:'Large intestine lining',p:'No villi here. The surface is flat with straight, deep pits. Its cells soak up water and salt, and lots of goblet cells add mucus so waste can slide along.',lb:[[0.22,0.72,'Pit opening','leads down into a crypt'],[-0.38,0.05,'Absorbing cells','take back water and salt'],[0.36,-0.28,'Mucus','released by goblet cells'],[.0,.0,'Blood vessels','carry the water away'],[0.2,-0.48,'Stem cells','at the bottom, making new cells'],[0,-.88,'Muscle','pushes waste along']]},
  c:{n:'Colon cells',p:'Tall absorbing cells pull water back into the blood. Between them, goblet cells fill up with mucus and let it go into the channel.',st:[['Water taken back per day','About 1 L',.5]],box:[-0.54,0.52],lb:[[-0.26,0,'nuc'],[0.21,0.17,'mito','powers the pumps that move salt and water'],[-0.07,0.01,'rer'],[0.16,0.02,'gol'],[-0.41,0.2,'lys'],[0.36,0.04,'ves'],[0.47,-0.1,'Microvilli','short fingers that soak up water'],[0.07,-0.11,'cyt'],[-0.35,-0.33,'mem']]},
  fl:[['#9fe8ff',[[-.24,.4],[-.22,.2],[-.32,.1],[-.44,.05],[-.47,-.3],[-.5,-.9]],5,.16],['#9fe8ff',[[.25,.4],[.24,.2],[.34,.1],[.46,.05],[.47,-.3],[.5,-.9]],5,.16]]},
 liver:{o:'liver',at:[0.343,0.114],cl:0.094,um:1300,kw:/liver|hepat|bile/,
  t:{n:'Liver lobule',p:'The liver is made of about a million six-sided units. Blood enters at the corners, seeps past rows of liver cells that clean it, and drains into the vein in the middle.',lb:[[0,0,'Central vein','collects the cleaned blood'],[-.35,.3,'Rows of liver cells','clean, store and build'],[0.35,0.125,'Blood channels','let blood touch every cell'],[-0.9,0.04,'Corner bundle','an artery, a vein and a bile duct']]},
  c:{n:'Liver cells',p:'Hepatocytes do more than 500 jobs. They store sugar, make bile and blood proteins, and break down medicines and poisons. If part of the liver is removed, it can grow back.',st:[['Known jobs','More than 500',.9]],box:[-0.4,0.41],lb:[[-0.01,-0.01,'nuc','some liver cells have two'],[0.22,0.02,'mito','a liver cell has 1,000 or more'],[-0.17,0.13,'rer','makes many of the proteins in your blood'],[0.22,-0.23,'ser','breaks down medicines and poisons'],[0.31,-0.12,'gol'],[-0.1,-0.39,'lys'],[-0.14,0.36,'Glycogen','stored sugar'],[-0.22,0.26,'cyt'],[0.41,-0.44,'mem'],[0.68,0.4,'Blood channel','leaky, so blood reaches every cell']]},
  fl:[['#ff8a94',[[.85,.03],[.6,.06],[.35,.04],[.12,.02]],5,.2],['#ff8a94',[[-.45,.78],[-.3,.5],[-.17,.25],[-.05,.1]],5,.2],['#ff8a94',[[-.45,-.78],[-.28,-.5],[-.15,-.28],[-.05,-.1]],5,.2]]},
 kidney:{o:'kidney_l',at:[-0.133,0.08],cl:0.126,um:330,kw:/kidney|nephron|glomerul|podocyte/,
  t:{n:'Kidney filter',p:'A knot of capillaries sits inside a cup. Blood pressure pushes water, salt and waste through its walls. The tubes around it then take back what the body needs, and the rest becomes urine.',lb:[[0.05,0.3,'Capillary knot','the glomerulus, where blood is filtered'],[-0.41,-0.41,'Cup','catches the filtered fluid'],[-.8,.55,'Blood in','arrives under high pressure'],[-.85,.17,'Blood out','leaves through a narrower vessel'],[0.62,0.5,'Tubule','takes back water, sugar and salt'],[0.13,-0.27,'Podocyte','wraps the capillaries']]},
  c:{n:'Podocytes',p:'Podocytes wrap their feet around the capillaries. The slits between the feet let water and small waste through, but hold back blood cells and large proteins.',st:[['Filters per kidney','About 1 million',.8],['Fluid filtered per day','About 180 L',.9]],box:[-0.5,0.52],lb:[[-0.09,-0.03,'nuc'],[0.17,0.04,'mito'],[-0.28,0.07,'rer'],[0.17,-0.18,'gol'],[-0.24,-0.28,'lys'],[0.36,-0.13,'cyt'],[0.53,0.41,'mem','stretches into arms and feet that wrap the vessel']]},
  fl:[['#ff6b7a',[[-1,.63],[-.6,.4],[-.3,.25],[0,.1],[-.05,-.15],[-.25,.05],[-.6,.13],[-1,.17]],9,.12],['#ffe08a',[[.1,-.2],[.25,-.35],[.38,-.42]],3,.4]]},
 bladder:{o:'bladder',at:[-0.218,0.43],cl:0.27,um:280,kw:/bladder|umbrella|ureter|urine/,
  t:{n:'Bladder wall',p:'The bladder lining is made to stretch. When it fills, the cells flatten and slide. When it empties, they bunch up again. The muscle below squeezes the urine out.',lb:[[-0.3,0.36,'Umbrella cells','a waterproof roof'],[.1,.15,'Stretchy layers','cells that slide and flatten'],[-.2,-.22,'Support tissue','lets the lining move'],[0.4,-0.3,'Blood vessels','feed the wall'],[0,-0.65,'Muscle','squeezes to empty the bladder']]},
  c:{n:'Umbrella cells',p:'These large cells cover several smaller ones, like an umbrella. Protein plates on their surface keep urine from leaking back into the body. Some have two nuclei.',st:[['Bladder holds','400 to 600 mL',.5]],box:[-0.74,0.76],lb:[[-0.28,0.03,'nuc','this cell has two'],[-0.02,0.24,'mito'],[-0.47,0.09,'rer'],[-0.02,0.05,'gol'],[0.17,-0.17,'lys'],[0.29,0.29,'ves','holds spare membrane, so the cell can stretch as the bladder fills'],[0.3,-0.26,'cyt'],[-0.24,-0.29,'mem'],[-0.14,-0.6,'Middle cells','flatten when the bladder fills']]},
  fl:[]},
 immune:{o:'spleen',at:[0.02,-0.005],cl:0.345,um:95,kw:/immune|spleen|lymph|macrophage|white|germ/,
  t:{n:'Immune tissue',p:'The spleen and lymph nodes are packed with white blood cells waiting for trouble. Germs caught here meet cells that can recognize them and call for help.',lb:[[-.05,.0,'Macrophage','a big cell that swallows germs'],[-0.68,0.07,'B cell','makes antibodies'],[0.48,-0.22,'T cell','kills infected cells or gives orders'],[0.32,0.16,'Bacteria','about to be eaten'],[0.54,-0.47,'Support fibers','the frame the cells sit in'],[-0.88,0.52,'Red blood cell','old ones are recycled here']]},
  c:{n:'Macrophage',p:'The name means "big eater". It reaches out, wraps around a germ, and digests it inside. Then it shows pieces of the germ to T cells so they learn what to attack.',st:[['Size','About 20 µm',.4]],box:[-0.58,0.55],lb:[[-0.2,0.07,'nuc'],[-0.11,-0.23,'mito'],[-0.44,0.17,'rer'],[0.06,-0.13,'gol'],[0.1,0.03,'lys','full of juices that digest germs'],[0.17,0.21,'Swallowed germ','trapped in a bubble'],[-0.06,0.28,'cyt'],[0.57,-0.57,'mem','reaches out in arms to grab germs'],[-0.77,0.42,'Lymphocyte','a B or T cell waiting nearby']]},
  fl:[]},
 islet:{o:'pancreas',at:[0.024,0.032],cl:0.102,um:320,kw:/pancrea|insulin|islet|beta|gland|hormone/,
  t:{n:'Pancreas: islet and glands',p:'The pancreas does two jobs. The purple clusters make digestive juice. The bright island in the middle releases hormones that control blood sugar.',lb:[[0,-0.15,'Islet','a ball of hormone cells'],[-0.57,0.53,'Juice clusters','make digestive enzymes'],[0.1,0.33,'Capillary','carries the hormones away'],[0.5,-0.5,'Nerve','helps control the pancreas']]},
  c:{n:'Insulin-making cell',p:'This green beta cell makes insulin. After a meal it releases the pale dots, which are packets of insulin, and sugar can move out of the blood. The pink alpha cells do the opposite job with glucagon.',st:[['Islets in the pancreas','About 1 million',.7],['Beta cells in an islet','More than half',.6]],box:[-0.55,0.6],lb:[[-0.07,-0.02,'nuc'],[0.23,0.04,'mito'],[-0.24,0.13,'rer','builds insulin'],[0.13,-0.18,'gol','packs insulin into packets'],[0.26,0.18,'Insulin packets','wait near the edge until sugar rises'],[-0.38,-0.18,'cyt'],[-0.35,-0.41,'mem'],[-0.62,0.71,'Alpha cell','makes glucagon']]},
  fl:[['#6ff0ab',[[-.05,.1],[.03,.22],[.1,.36],[.12,.5]],4,.25],['#6ff0ab',[[.2,.1],[.35,.18],[.48,.24]],4,.25],['#6ff0ab',[[-.1,-.15],[.02,-.3],[.1,-.42]],4,.25]]},
 brain:{o:'brain',at:[0,0],cl:0.228,um:235,kw:/neuron|nerve|brain|axon|synapse|spinal/,
  t:{n:'Nerve tissue',p:'Neurons connect in a huge network. Branches bring signals in, and long wires called axons send them out. Star-shaped helper cells feed the neurons and keep them healthy.',lb:[[0,0,'Neuron','a nerve cell'],[-0.15,0.33,'Dendrites','branches that receive signals'],[-0.45,-0.13,'Axon','a wire that sends signals'],[0.47,0.09,'Myelin','insulation that speeds signals up'],[.05,-.33,'Astrocyte','a helper cell']]},
  c:{n:'Neuron',p:'A neuron adds up the signals arriving on its branches. If there are enough, it fires an electrical pulse down its axon to the next cells. Your brain has about 86 billion of them.',st:[['Fastest signals','120 m/s',.9],['Links per neuron','Thousands',.7]],box:[-0.4,0.4],lb:[[-0.01,0.03,'nuc'],[0.26,0.11,'mito','keeps the neuron charged up'],[-0.18,0.16,'rer','makes proteins for the whole long cell'],[0.21,-0.14,'gol'],[-0.09,-0.32,'lys'],[-0.03,-0.14,'cyt'],[0.41,-0.54,'mem','carries the electrical signal'],[0.62,0.17,'Dendrite','receives signals from other neurons'],[-0.79,-0.29,'Myelin','fatty wrapping around an axon']]},
  fl:[['#ffffff',[[1.55,-0.67],[1.36,-0.58],[1.18,-0.51],[1,-0.49],[0.82,-0.5],[0.64,-0.49],[0.45,-0.46],[0.27,-0.46],[0.09,-0.52],[-0.09,-0.61],[-0.27,-0.67],[-0.45,-0.67],[-0.64,-0.64],[-0.82,-0.63],[-1,-0.64],[-1.18,-0.62],[-1.36,-0.55],[-1.55,-0.46]],2,.4],['#ffffff',[[-1.55,-0.28],[-1.37,-0.32],[-1.19,-0.28],[-1,-0.21],[-0.82,-0.15],[-0.64,-0.13],[-0.46,-0.12],[-0.27,-0.09],[-0.09,-0.05],[0.09,-0.05],[0.27,-0.11],[0.46,-0.2],[0.64,-0.25],[0.82,-0.26],[1,-0.25],[1.19,-0.26],[1.37,-0.27],[1.55,-0.25]],2,.4],['#ffffff',[[1.54,0.31],[1.36,0.28],[1.18,0.28],[1,0.27],[0.82,0.23],[0.64,0.15],[0.45,0.08],[0.27,0.09],[0.09,0.14],[-0.09,0.19],[-0.27,0.21],[-0.45,0.22],[-0.64,0.26],[-0.82,0.33],[-1,0.36],[-1.18,0.33],[-1.36,0.25],[-1.54,0.19]],2,.4],['#ffffff',[[-1.56,0.68],[-1.38,0.69],[-1.19,0.67],[-1.01,0.6],[-0.83,0.51],[-0.64,0.48],[-0.46,0.51],[-0.28,0.56],[-0.09,0.59],[0.09,0.59],[0.28,0.62],[0.46,0.69],[0.64,0.75],[0.83,0.75],[1.01,0.7],[1.19,0.63],[1.38,0.59],[1.56,0.59]],2,.4]]},
 retina:{o:'eye_l',at:[-0.25,0.2],cl:0.305,um:250,kw:/eye|retina|rod|cone|photoreceptor/,
  t:{n:'Retina',p:'The back of the eye, seen from the side. Light enters from the bottom, passes through the clear layers, and hits the rods and cones. The signal then travels back down to the optic nerve.',lb:[[-0.3,0.88,'Dark layer','soaks up stray light'],[0.17,0.65,'Rods','see in dim light'],[0.47,0.45,'Cones','see color'],[-0.42,0.08,'Cell nuclei','of the rods and cones'],[0.23,-0.35,'Relay cells','pass the signal on'],[0.18,-0.75,'Ganglion cells','send it to the brain'],[-.4,-.95,'Nerve fibers','join to form the optic nerve']]},
  c:{n:'Rods and cones',p:'Rods work in dim light but only show shades of gray. Cones need more light and come in three types, tuned to red, green or blue. The stacked discs hold the pigment that catches light.',st:[['Rods in each eye','About 120 million',.9],['Cones in each eye','About 6 million',.15]],box:[-0.22,0.13],lb:[[-0.05,0.62,'Stacked discs','hold the pigment that catches light'],[-0.05,0.26,'mito','a whole stack, because seeing uses a lot of energy'],[-0.05,0.03,'gol'],[-0.1,-0.05,'lys'],[-0.1,0.08,'cyt'],[-0.05,-0.26,'rer'],[-0.05,-0.4,'nuc'],[-0.35,0.55,'Green cone','most sensitive to green light']]},
  fl:[['#fff6c9',[[-.35,-1],[-.35,-.3],[-.35,.6]],3,.45],['#fff6c9',[[.1,-1],[.1,-.3],[.1,.6]],3,.45],['#fff6c9',[[.55,-1],[.55,-.3],[.55,.6]],3,.45]]},
 taste:{o:'tongue',at:[0.06,0.06],cl:0.234,um:160,kw:/tongue|taste/,
  t:{n:'Taste bud',p:'A taste bud is a tiny onion-shaped bundle of cells buried in the tongue. Food dissolved in saliva reaches it through a small pore at the top.',lb:[[0,0.53,'Taste pore','the way in'],[-0.15,0.7,'Food molecules','dissolved in saliva'],[-0.05,0.15,'Taste cells','sense flavors'],[0.7,0.1,'Tongue surface cells','protect the tongue'],[0.1,-0.65,'Nerve fibers','carry the taste to the brain'],[-.6,-.8,'Blood vessel','feeds the tissue']]},
  c:{n:'Taste cells',p:'Different taste cells sense sweet, salty, sour, bitter and savory (umami). All five can be tasted all over the tongue. The old tongue map with separate zones is a myth.',st:[['Cells per bud','50 to 100',.5],['Replaced','About every 10 days',.3]],box:[-0.21,0.22],lb:[[0.01,-0.06,'nuc'],[-0.08,0.38,'mito'],[0.01,0.09,'rer'],[0.01,-0.27,'gol'],[0.1,0.17,'lys'],[0.03,-0.42,'ves','holds the signal for the nerve below'],[-0.09,0.23,'cyt'],[0.2,-0.21,'mem','sensors at its tip catch flavors']]},
  fl:[['#b9ffb0',[[-.2,.85],[-.08,.7],[0,.58]],3,.3],['#b9ffb0',[[.2,.85],[.08,.7],[0,.58]],3,.3],['#fff2a0',[[0,-.3],[-.03,-.6],[0,-1]],4,.6]]},
 testis:{o:'reproductive',at:[0.325,0.034],cl:0.078,um:230,kw:/sperm|testis|testes|reproduc/,
  t:{n:'Testis tubule',p:'A slice through one of the tiny coiled tubes in the testis. Cells at the outer edge divide, and their offspring change as they move inward, until they become sperm in the center.',lb:[[0.73,0.08,'Stem cells','keep dividing at the outer edge'],[-0.47,0.42,'Developing cells','halve their DNA as they move in'],[0.3,0.17,'Sperm','released into the middle'],[-0.95,0.2,'Hormone cells','make testosterone'],[-0.6,-0.61,'Tube wall','squeezes sperm along'],[-0.93,0.43,'Blood vessel','carries testosterone away']]},
  c:{n:'Sperm cells',p:'A sperm cell is built to travel. The head carries half of the DNA needed for a new person, the middle part is packed with mitochondria for energy, and the tail swims.',st:[['Time to make one','About 70 days',.7],['Made per day','Over 100 million',.85]],box:[-0.74,0.61],lb:[[0.25,0.04,'nuc','carries half of the DNA for a new person'],[0.53,0.02,'Acrosome','a cap of tools for getting into the egg'],[-0.18,0.04,'mito','wrapped around the middle part to power the tail'],[-0.1,-0.01,'cen','helps start the first cell division after the egg is fertilized'],[-0.81,0.07,'Tail','whips to swim'],[0.14,-0.18,'mem']]},
  fl:[]},
};
// Which tissue each structure shows. The rest follow their system (MIC_SYS).
const MIC_OF={heart:'heart',lung_l:'lung',lung_r:'lung',trachea:'airway',bronchi:'airway',larynx:'airway',diaphragm:'muscle',esophagus:'taste',pharynx:'taste',stomach:'stomach',liver:'liver',gallbladder:'gut',small_intestine:'gut',colon:'colon',appendix:'colon',salivary_glands:'islet',pancreas:'islet',pituitary:'islet',adrenal_l:'islet',adrenal_r:'islet',thymus:'immune',spleen:'immune',kidney_l:'kidney',kidney_r:'kidney',ureter_l:'bladder',ureter_r:'bladder',bladder:'bladder',prostate:'islet',eye_l:'retina',eye_r:'retina',tongue:'taste',reproductive:'testis'};
const MIC_SYS={integumentary:'skin',skeletal:'bone',muscular:'muscle',circulatory:'blood',nervous:'brain',sensory:'retina',respiratory:'lung',digestive:'gut',endocrine:'islet',immune:'immune',lymphatic:'immune',urinary:'kidney',reproductive:'testis'};
// Honest notes where the picture shows a close relative of the organ's own tissue.
const MIC_NEAR={esophagus:'This is the tongue. The esophagus has the same kind of layered lining, without taste buds.',pharynx:'This is the tongue. The throat has the same kind of layered lining, with very few taste buds.',gallbladder:'This is the small intestine. The gallbladder also has one layer of tall cells, but folds instead of villi.',appendix:'This is the large intestine. The appendix has the same pits, plus many more immune cells.',salivary_glands:'This is the pancreas. Salivary glands have the same kind of juice clusters, but no hormone islets.',prostate:'This is the pancreas. The prostate is also a gland that makes fluid, but its glands are wider and it has no islets.',pituitary:'This is the pancreas. The pituitary also packs hormone cells around capillaries, but makes different hormones.',adrenal_l:'This is the pancreas. The adrenal glands also pack hormone cells around capillaries, but make different hormones.',thymus:'This is the spleen. The thymus is packed with young T cells instead.',ureter_l:'This is the bladder. The ureters have the same stretchy lining.',teeth:'This is jaw bone. Teeth are different: their hard enamel has no living cells.'};
MIC_NEAR.adrenal_r=MIC_NEAR.adrenal_l;MIC_NEAR.ureter_r=MIC_NEAR.ureter_l;
for(const m of Object.values(MICRO))m.c.lb=m.c.lb.map(([x,y,k,d])=>ORG[k]?[x,y,ORG[k][0],d||ORG[k][1],ORG[k][2]]:[x,y,k,d]);
const CELL_PAGE=document.querySelector('.place a:not([aria-current])')?.href||'cell.html';
const micFor=k=>MIC_OF[k]||MIC_SYS[partOf(k).g]||'skin';
const micSys=k=>infoOf(k)?.s||Object.keys(S).find(i=>S[i].layer===partOf(k).g)||'integumentary';
const micName=k=>infoOf(k)?.n||partOf(k).label.replace(/ \((L|R)\)$/,'');
let mic=null;const micImg={};
function micLoad(f){if(micImg[f])return micImg[f];const im=new Image();const e=micImg[f]={im,ok:false,bad:false};im.onload=()=>{e.ok=true};im.onerror=()=>{e.bad=true;delete micImg[f];if(mic)feed(micSys(mic.k),'Picture not loaded','Check the connection, then zoom in again.')};im.src='img/micro/'+f+'.webp';return e}
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// open the tissue view of structure k, anchored at world point (x,y)
function micOpen(k,x,y){fitC=computeFit();const id=micFor(k),m=MICRO[id];const z1=fitS*MIC_FULL;
  const half=Math.max(Math.max(fitC.cx,W-fitC.cx)/MIC_ASP,fitC.cy,H-fitC.cy)*1.02/z1;
  // on a narrow screen stop a little earlier, so the whole cut-open cell fits
  const ft=Math.max(.62,Math.min(1,(W/2-4)/(half*z1*1.04*Math.max(-m.c.box[0],m.c.box[1]))));
  mic={k,id,m,x,y,h:half,ft,bx:Math.max(-m.c.box[0],m.c.box[1]),z0:fitS*MIC_IN,z1,z2:z1/m.cl*ft,t1:0,t2:0,lvl:0,cx:x+m.at[0]*half,cy:y-m.at[1]*half};
  mic.zc=z1*Math.min(1.7,Math.sqrt(mic.z2/z1));mic.max=mic.z2/ft*2.2;st.sel=k;st.hover=null;tip.style.display='none';micLoad(id);micLoad(id+'-cells');document.body.classList.add('mic');renderMicBar();renderDossier()}
function micClose(){if(!mic)return;mic=null;BKSOUND.depth(0);st.micOpen=false;document.body.classList.remove('mic');renderDossier()}
// called whenever the zoom target grows: opens a tissue view when it is close enough
function micTry(sx,sy){if(SP.on||mic||st.web||st.scn||st.quest||tgt.s<fitS*MIC_IN)return;let k=pick(sx,sy);
  // over a gap: use the closest structure around the pointer
  for(let r=15;!k&&r<=Math.max(W,H)*.6;r+=15)for(let a=0;!k&&a<16;a++){const x=sx+r*Math.cos(a*Math.PI/8),y=sy+r*Math.sin(a*Math.PI/8);k=pick(x,y);if(k){sx=x;sy=y}}
  if(!k)return;
  if(k==='skin'&&st.sel&&st.sel!=='skin'&&DATA.outlines[st.sel]){const b=bbox(st.sel),[x,y]=iwp(...s2w(sx,sy));if(x>b[0]&&x<b[2]&&y>b[1]&&y<b[3])k=st.sel}
  micOpen(k,...s2w(sx,sy))}
function micGo(k,lvl){const o=partOf(k);if(!o.d)return;if(st.quest)endQuest(true);if(st.scn)endScn(true);if(st.web)$('#webBtn').click();
  if(!mic||mic.k!==k){const [x,y]=wp(o.cx,o.cy);micOpen(k,x,y)}
  st.micOpen=true;fitC=computeFit();const near=lvl>3;tgt.s=(near?mic.z2:mic.z1)*1.04;const [x,y]=near?[mic.cx,mic.cy]:[mic.x,mic.y];tgt.x=x-(fitC.cx-W/2)/tgt.s;tgt.y=y-(fitC.cy-H/2)/tgt.s;renderDossier()}
function micBack(){const k=mic.k,o=partOf(k);if(o.area>20000)fit();else focusOn(o.cx,o.cy,3);st.micOpen=false}
// keep the camera over the picture, and pull it toward the cells as you get closer
function micClamp(c){const t1=sstep(mic.z0,mic.z1,c.s),t2=sstep(mic.zc,mic.z2,c.s);const mx=mic.x+(mic.cx-mic.x)*t2,my=mic.y+(mic.cy-mic.y)*t2,q=mic.h*mic.m.cl,hc=mic.ft<1?Math.max(q,H/2/c.s*1.07):q,h=mic.h+(hc-mic.h)*t2;
  // near the cells, the middle of the screen stays close to the cut-open cell
  const f=(v,m,half,asp,lim)=>{let r=h*asp-half;r+=(Math.min(r,lim*q)-r)*t2;const w=r>0?Math.max(m-r,Math.min(m+r,v)):m;return v+(w-v)*t1};c.x=f(c.x,mx,W/2/c.s,MIC_ASP,mic.bx*.6);c.y=f(c.y,my,H/2/c.s,1,.35);return [t1,t2]}
function micStep(){if(!mic)return;if(cam.s<mic.z0*.98&&tgt.s<mic.z0){micClose();return}
  micClamp(tgt);[mic.t1,mic.t2]=micClamp(cam);const l=mic.t1<.5?0:mic.t2<.5?3:4;
  if(l!==mic.lvl){BKSOUND.play(l<mic.lvl?'rise':l===4?'cells':'tissue',0,.6);if(l===3&&!mic.lvl)setTimeout(()=>mic&&BKSOUND.body(micSys(mic.k)),500);BKSOUND.depth([0,0,0,.45,1][l]);mic.lvl=l;renderDossier();renderMicBar();if(l)feed(micSys(mic.k),mic.m[l===3?'t':'c'].n,l===3?'Keep zooming to see its cells.':'You are down at the cells.')}}
const micReady=()=>mic&&micImg[mic.id]?.ok;
function drawMicro(now){const a=micImg[mic.id],b=micImg[mic.id+'-cells'];if(!a?.ok||mic.t1<=0)return;
  ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);const [sx,sy]=w2s(mic.x,mic.y);
  if(mic.t1<1){const r=Math.hypot(W,H)*mic.t1*.75;const ac='#7fe3ff';ctx.save();ctx.strokeStyle=ac;ctx.globalAlpha=.8*(1-mic.t1);ctx.lineWidth=3;ctx.shadowColor=ac;ctx.shadowBlur=24;ctx.beginPath();ctx.arc(sx,sy,r,0,7);ctx.stroke();ctx.restore();ctx.beginPath();ctx.arc(sx,sy,r,0,7);ctx.clip()}
  ctx.imageSmoothingQuality='high';ctx.globalAlpha=Math.min(1,mic.t1*2.5);const h=mic.h*cam.s;ctx.drawImage(a.im,sx-h*MIC_ASP,sy-h,2*h*MIC_ASP,2*h);
  if(b?.ok&&mic.t2>0){const [cx,cy]=w2s(mic.cx,mic.cy),q=h*mic.m.cl;ctx.globalAlpha=Math.min(1,mic.t2*1.6);ctx.drawImage(b.im,cx-q*MIC_ASP,cy-q,2*q*MIC_ASP,2*q)}
  // moving dots: blood, oxygen, nutrients and signals
  ctx.globalCompositeOperation='lighter';const z=(9+7*mic.t2)*Math.min(1.3,Math.max(.8,W/1200));for(const [col,p,n,v] of mic.m.fl){const spr=sprite(col);for(let i=0;i<n;i++){const u=(st.t*v+i/n)%1,f=u*(p.length-1),j=Math.floor(f),e=f-j,P0=p[j],P1=p[Math.min(j+1,p.length-1)];
    const x=sx+(P0[0]+(P1[0]-P0[0])*e)*h,y=sy-(P0[1]+(P1[1]-P0[1])*e)*h;if(x<-20||y<-20||x>W+20||y>H+20)continue;ctx.globalAlpha=.85*mic.t1*Math.min(1,u*8,(1-u)*8);ctx.drawImage(spr,x-z,y-z,2*z,2*z)}}
  ctx.restore();
  // soft dark edges, so the panels stay readable
  ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.hypot(W,H)*.56);g.addColorStop(0,'rgba(4,6,12,0)');g.addColorStop(1,'rgba(4,6,12,.72)');ctx.globalAlpha=mic.t1;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore()}
// labels: each sits beside its point, pushed down if it would cover another one
function micLabels(){if(!micReady()||!mic.lvl||mic.t1<.95||(mic.t2>.3&&mic.t2<.8))return '';const near=mic.lvl===4;const [ox,oy]=near?w2s(mic.cx,mic.cy):w2s(mic.x,mic.y);const h=mic.h*cam.s*(near?mic.m.cl:1);
  const narrow=W<860,l=narrow?8:railOn()?250:20,r=narrow?W-8:W-(W<1180?300:340),bar=$('#micbar').getBoundingClientRect(),t=bar.bottom+16;const low=$(narrow&&railOn()?'#rail':'#cmd').getBoundingClientRect().top;let bt=low-16;const dr=$('#dos').getBoundingClientRect();if(narrow&&dr.height)bt=dr.top-14;
  const cw=narrow?6.3:8.2,box=near&&mic.m.c.box,bl=box&&ox+box[0]*h,br=box&&ox+box[1]*h,mid=box?(bl+br)/2:(l+r)/2,done=[];let html='';ctx.setTransform(DPR,0,0,DPR,0,0);
  const pts=(near?mic.m.c:mic.m.t).lb.map(([x,y,n])=>({x:ox+x*h,y:oy-y*h,n})).filter(p=>p.x>l&&p.x<r&&p.y>t&&p.y<bt).sort((a,b)=>a.y-b.y);
  for(const p of pts){const w=p.n.length*cw+18,left=p.x<mid;const off=narrow?22:46;let x0=left?Math.min(p.x-off,box?bl-12:1e9)-w:Math.max(p.x+off,box?br+12:-1e9);x0=Math.max(l,Math.min(r-w,x0));let y=p.y-(narrow?14:18);y=Math.max(t,y);
    for(let g=0;g<14;g++){const hit=done.find(d=>x0<d[0]+d[2]+6&&x0+w>d[0]-6&&Math.abs(y-d[1])<25);if(!hit)break;y=hit[1]+26}
    if(y>bt)continue;done.push([x0,y,w]);const ex=p.x<x0?x0:p.x>x0+w?x0+w:p.x;
    ctx.save();ctx.strokeStyle='#e6f1ff';ctx.fillStyle='#e6f1ff';ctx.shadowColor='#04060c';ctx.shadowBlur=4;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(ex,y);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,3.2,0,7);ctx.fill();ctx.restore();
    html+=`<div class="lbl" style="left:${x0.toFixed(1)}px;top:${y.toFixed(1)}px">${p.n}</div>`}
  return html}
// real width of the view: map units on the body, the tissue's own scale up close
function micWidth(){const body=W/cam.s*1.7e6/(AGE_ADULT.feet-AGE_ADULT.top);if(!mic)return body;const um=mic.m.um*W/(2*mic.h*cam.s);const a0=W/mic.z0*1.7e6/(AGE_ADULT.feet-AGE_ADULT.top),t=sstep(mic.z0,mic.z1,cam.s);return Math.exp(Math.log(t<1?Math.min(body,a0):um)*(1-t)+Math.log(um)*t)}
const umTxt=u=>u>=1e4?+(u/1e4).toPrecision(2)+' cm':u>=1000?+(u/1000).toPrecision(2)+' mm':+u.toPrecision(2)+' µm';
function renderMicBar(){const el=$('#micbar');if(!mic){return}const l=mic.lvl||2;
  el.innerHTML=`<button class="btn" id="micBack">Back to ${l===4?'tissue':'organ'}</button><div class="micn"><span class="hd">${micName(mic.k)}</span><b>${l===4?mic.m.c.n:mic.m.t.n}</b></div><button class="agei" id="micI" aria-label="About this view">?</button><div class="mics"><i></i><span></span></div>`}
function micScale(){if(!mic)return;const el=$('#micbar .mics');if(!el)return;const per=micWidth()/W;let n=1;const goal=per*(W<860?70:110);const p=Math.pow(10,Math.floor(Math.log10(goal)));for(const k of [1,2,5,10])if(k*p<=goal)n=k*p;
  const w=Math.round(n/per)+'px',s=el.querySelector('span'),i=el.querySelector('i'),tx=!micReady()?'loading…':mic.t1<1?'zooming in':'about '+umTxt(n);if(i.style.width!==w)i.style.width=w;if(s.textContent!==tx)s.textContent=tx}
$('#micbar').addEventListener('click',e=>{if(!mic)return;if(e.target.closest('#micBack')){if(mic.lvl===4)micGo(mic.k,3);else micBack()}else if(e.target.closest('#micI')){st.micOpen=!(st.micOpen&&document.body.classList.contains('dos-open'));renderDossier()}});
function micCard(){const near=mic.lvl===4,v=near?mic.m.c:mic.m.t,sid=micSys(mic.k),s=S[sid];
  return `<div class="tag" style="--c:${s.c}"><i></i><span class="hd">${micName(mic.k)} · ${near?'Cells':'Tissue'}</span></div><h2>${v.n}</h2><p>${v.p}</p>${MIC_NEAR[mic.k]?`<div class="fact"><b>Close match.</b> ${MIC_NEAR[mic.k]}</div>`:''}${depthRow(mic.lvl)}${near?'<a class="btn pri incell" href="'+CELL_PAGE+'">Go inside a cell</a>':''}${v.st?`<div class="stats" style="--c:${s.c}">${bars(v.st)}</div>`:''}<div class="hd">In this view</div><ul class="agefacts">${v.lb.map(([,,n,d,id])=>`<li>${id?`<a href="${CELL_PAGE}#${id}"><b>${n}</b></a>`:`<b>${n}</b>`}: ${d}</li>`).join('')}</ul><div class="src">A 3D illustration, not a photo. Colors are added and sizes are approximate. Sources: OpenStax Anatomy and Physiology 2e. <a href="credits.html">All credits</a></div>`}
function micList(){return `<span class="hd">Microscope</span><h2>Zoom to cells</h2><p>Pick a tissue to dive into, or point at any part of the body and keep zooming in.</p><div class="chips">${Object.entries(MICRO).map(([id,m])=>`<button class="chip" data-mic="${id}" style="--c:${S[micSys(m.o)].c}"><i></i>${m.c.n}</button>`).join('')}</div>`}
// "show me a neuron" and similar requests
// Cell search: "kidney cells", "show me neurons", "red blood cell". Short cell-type asks
// zoom straight in; longer questions about cells go to Ask the body when it is on.
const MIC_EXTRA=[[/\bt.?cells?\b|\bb.?cells?\b|lymphocyte|antibod/,'immune'],[/neutrophil/,'blood'],[/fat cell|adipo/,'skin'],[/nephron|renal/,'kidney'],[/glial|astrocyte/,'brain']];
const MIC_EXTRA_NOTE={'fat cell':'There is no close-up of fat cells yet. Fat cells sit in the deepest layer under the skin, so here is the skin.','adipo':'There is no close-up of fat cells yet. Fat cells sit in the deepest layer under the skin, so here is the skin.'};
const CELL_PAGE_ASK=[[/cancer|tumou?r/,'#cancer'],[/plant|leaf|chloroplast/,'#plant'],[/animal cell|organelle|mitochondri|nucleus|ribosome|golgi|lysosome|endoplasmic/,'']];
function micAsk(q,strict){const raw=q.trim();q=raw.toLowerCase();
  const cp=CELL_PAGE_ASK.find(([r])=>r.test(q));if(cp&&/cell|organelle|mitochondri|nucleus|ribosome|golgi|lysosome|endoplasmic|chloroplast|tumou?r/.test(q)&&(!strict||q.split(/\s+/).length<=5)){location.href=CELL_PAGE.split('#')[0]+cp[1];return true}
  const celly=/cell|tissue|microscop|neuron|villi|alveol|sperm|platelet|osteo|macrophage|podocyte|hepatocyte|keratinocyte|enterocyte|cone|rod\b|nephron|myocyte|glial|astrocyte|lymphocyte|adipo|chondro|epithel/.test(q);if(!celly)return false;
  const words=q.replace(/[^a-z ]/g,' ').split(/\s+/).filter(Boolean).length;const asked=/^(please )?(show|zoom|see|look|find|open|go to|search)/.test(q);
  if(strict&&!asked&&words>5)return false;
  let hit=Object.values(MICRO).find(m=>m.kw.test(q))?.o;
  if(!hit){const ex=MIC_EXTRA.find(([r])=>r.test(q));if(ex)hit=MICRO[ex[1]].o}
  if(!hit){const keys=Object.keys(DATA.outlines).sort((a,b)=>micName(b).length-micName(a).length);hit=keys.find(k=>{const n=micName(k).toLowerCase();return n.length>3&&q.includes(n)})}
  $('#q').value='';
  if(!hit){if(strict&&!asked)return false;if(st.quest)endQuest(true);if(st.scn)endScn(true);setFocus(null);if(mic)micClose();fit();st.micList=true;renderDossier();feed('nervous','No close-up of that yet',`Try one of these cells and tissues instead of "${raw.slice(0,40)}".`);return true}
  setFocus(null);micGo(hit,/tissue/.test(q)&&!/cell/.test(q)?3:4);
  const note=Object.entries(MIC_EXTRA_NOTE).find(([w])=>q.includes(w));if(note)feed('integumentary','Closest match',note[1]);
  return true}

// ================= POINTER =================
const tip=$('#tip');let drag=null,pts=new Map(),pinch=null,moved=0;
function pick(sx,sy){if(SP.on)return spinOK()?BodySpin.pick(spinView(),sx*DPR,sy*DPR,spinKeys()):null;const [wx,wy]=iwp(...s2w(sx,sy));if(wx<0||wx>400||wy<0||wy>980)return null;ctx.setTransform(1,0,0,1,0,0);
  const cands=Object.entries(DATA.outlines).filter(([k,o])=>PATHS[k]&&st.vis.has(Object.keys(S).find(i=>S[i].layer===o.g)||'x')&&(!st.focus||o.g===S[st.focus].layer||o.g==='integumentary')).sort((a,b)=>a[1].area-b[1].area);
  for(const [k,o] of cands){if(o.g==='integumentary'&&cands.length>1&&st.focus&&st.focus!=='integumentary')continue;if(ctx.isPointInPath(PATHS[k],wx,wy))return k}return null}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;SP.drag=false;SP.v=0;if(pts.size===1)drag={a:SP.t,ex:e.clientX,et:e.timeStamp,x:e.clientX,y:e.clientY,cx:tgt.x,cy:tgt.y};if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),s:tgt.s}}cv.classList.add('drag')});
cv.addEventListener('pointermove',e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&pts.size===2){const [a,b]=[...pts.values()];moved=9;zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,pinch.s*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d/tgt.s);Object.assign(cam,tgt);return}
  if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));
    // with the whole body in view a sideways drag spins it; zoomed in, dragging moves the map
    if(!drag.how&&moved>6)drag.how=spinOK()&&tgt.s<=fitS*1.35&&Math.abs(dx)>Math.abs(dy)?'spin':'move';
    if(drag.how==='spin'){SP.drag=true;const t=drag.a+dx/(cam.s*AGE.g*115),ms=e.timeStamp-drag.et;if(ms>0){SP.vd=.6*(SP.vd||0)+.4*(e.clientX-drag.ex)/(cam.s*AGE.g*115)/ms*1000;drag.ex=e.clientX;drag.et=e.timeStamp}spinTo(t);return}
    if(!drag.how)return;tgt.x=drag.cx-dx/cam.s;tgt.y=drag.cy-dy/cam.s;cam.x=tgt.x;cam.y=tgt.y;return}
  if(st.web)return;if(mic){st.hover=null;cv.classList.remove('hot');tip.style.display='none';return}const k=st.quest?pickNear(e.clientX,e.clientY):pick(e.clientX,e.clientY);st.hover=k;cv.classList.toggle('hot',!!k);
  if(k&&!st.quest){const o=partOf(k),sid=micSys(k);tip.style.display='block';tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY+12)+'px';tip.innerHTML=`<b>${infoOf(k)?.n||o.label.replace(/ \((L|R)\)$/,'')}</b><span>${S[sid]?.name||''}</span>`}else tip.style.display='none'});
const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(pts.size===0){cv.classList.remove('drag');if(SP.drag){SP.drag=false;const v=e.timeStamp-drag.et<90?Math.max(-7,Math.min(7,SP.vd||0)):0;SP.vd=0;SP.v=v||(Math.abs(SP.t-spinHome())<.22?.0001:0)}if(drag&&moved<5&&!st.web&&!mic){const k=pick(e.clientX,e.clientY);if(st.quest){questAnswer(pickNear(e.clientX,e.clientY));drag=null;return}select(k);if(k){BKSOUND.body(micSys(k));feed(micSys(k),infoOf(k)?.n||partOf(k).label,'Selected. See the card on the right.')}}drag=null}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{tip.style.display='none';st.hover=null});
cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0015))},{passive:false});
function zoomAt(sx,sy,f){const [wx,wy]=s2w(sx,sy);const ns=Math.max(fitS*.6,Math.min(mic?mic.max:fitS*8,tgt.s*f));tgt.x=wx-(sx-W/2)/ns;tgt.y=wy-(sy-H/2)/ns;tgt.s=ns;BKSOUND.zoom(ns/fitS);if(f>1)micTry(sx,sy)}

// ================= MINIMAP =================
const mini=$('#mini'),mx=mini.getContext('2d');
function renderMini(){if(!RAW.integumentary)return;mini.width=140;mini.height=324;mx.clearRect(0,0,140,324);mx.globalAlpha=1;(st.simple?['integumentary','skeletal','circulatory','digestive']:['integumentary','skeletal','circulatory','digestive']).forEach(id=>{mx.drawImage(tint(id),0,0,140,324)})}
setInterval(()=>{if(!RAW.integumentary||getComputedStyle(mini).display==='none')return;renderMini();const [x0,y0]=s2w(0,0),[x1,y1]=s2w(W,H);mx.strokeStyle=getComputedStyle(root).getPropertyValue('--accent');mx.lineWidth=2;mx.strokeRect(x0/400*140,y0/980*324,(x1-x0)/400*140,(y1-y0)/980*324)},250);

// ================= SCENARIOS =================
let autoT=null;
function startScn(k){BKSOUND.play('start');endQuest(true);endScn(true);BKREPORT.on(SCN[k].ask);st.scn=k;st.step=0;const s=SCN[k];document.querySelectorAll('.ms').forEach(b=>b.classList.toggle('on',b.dataset.scn===k));
  $('#stTok').innerHTML=s.tokens.map(([a,b,c])=>`<span class="chip" style="--c:${c}"><i></i><b style="font-weight:600">${a}</b>&nbsp;${b}</span>`).join('');
  $('#stDots').innerHTML=s.steps.map(()=>'<i></i>').join('');$('#story').classList.add('show');document.body.classList.add('scn');if(st.web){st.web=false;$('#webBtn').setAttribute('aria-pressed',false);$('#webBtn span').textContent='Show connections'}resetVitals();showStep();if(!myst)feed(s.sys,'Mission started',s.name)}
function showStep(){const s=SCN[st.scn],p=s.steps[st.step];
  $('#stMeta').textContent=`${s.name} · stop ${st.step+1} of ${s.steps.length} · ${p.time}`;$('#stTitle').textContent=p.t;$('#stText').textContent=p.x;$('#stTok').style.display=(st.step===0||st.step===3)&&s.tokens.length?'flex':'none';
  [...$('#stDots').children].forEach((d,i)=>d.classList.toggle('on',i<=st.step));$('#stNext').textContent=st.step===s.steps.length-1?'Finish':'Next stop';$('#stBack').disabled=st.step===0;
  if(myst)mystCard();
  const sys=p.sys||s.sys;st.focus=sys;st.vis.add(sys);if(sys==='integumentary'||sys==='muscular')st.vis.add(sys);st.hl=p.hl||[];st.sel=null;renderRail();renderDossier();
  focusOn(p.f[0],p.f[1],p.f[2]);flowMul=p.spd||1;st.scnSpd=p.spd;heatMul=p.heat||1;virus=p.virus||0;
  if(p.r&&ROUTES[p.r])bolus={R:ROUTES[p.r],t0:performance.now()+500,d:Math.max(2200,ROUTES[p.r].L*28),c:s.tokens[0]?.[2]||S[sys].c};else bolus=p.r===null&&st.step===0?{p:[200,112],t0:performance.now(),d:1,c:s.tokens[0]?.[2]||S[sys].c}:null;
  if(p.burst)burst={r:p.burst,rev:!!p.brev,t0:performance.now(),c:s.sys==='digestive'?'#ffe08a':S[sys].c};else burst=null;
  applyFx(p.fx);if(st.step)BKSOUND.body(sys);if(myst)return;feed(sys,p.t,p.x.split('. ')[0]+'.');if(st.auto)armAuto()}
function step(d){const s=SCN[st.scn];if(!s)return;if(d>0&&st.step===s.steps.length-1){BKSOUND.play('done');BKGAME.event('mission',st.scn);feed(s.sys,'Mission complete',s.name+'. Try another one.');endScn();return}
  if(d<0)applyFx(s.steps[st.step].fx,-1);st.step=Math.max(0,Math.min(s.steps.length-1,st.step+d));showStep()}
function armAuto(){clearTimeout(autoT);autoT=setTimeout(()=>{if(st.scn&&st.auto)step(1)},6500)}
function endScn(silent){BKREPORT.on();clearTimeout(autoT);if(st.scn==='daily')mystOff();feedEl.innerHTML='';st.scn=null;st.hl=[];bolus=null;burst=null;virus=0;flowMul=1;heatMul=1;st.scnSpd=0;$('#story').classList.remove('show');document.body.classList.remove('scn');document.querySelectorAll('.ms').forEach(b=>b.classList.remove('on'));if(!silent){resetVitals();st.focus=null;renderRail();renderDossier();fit()}}
// ================= ASK THE BODY (AI) =================
const AI_URL=(document.querySelector('meta[name="bk-ai"]')?.content||'').trim();
let aiBusy=false;
function aiFocus(hl,burst){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const add=(x,y)=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)};
  const fh=hl.filter(k=>DATA.outlines[k].area<20000);fh.forEach(k=>{const b=bbox(k);add(b[0],b[1]);add(b[2],b[3])});if(!fh.length)burst.forEach(r=>(DATA.routes[r]||[]).forEach(([x,y])=>add(x,y)));
  if(x1<x0)return [200,470,1];return [(x0+x1)/2,(y0+y1)/2,Math.max(1,Math.min(3.4,985/(y1-y0+110),420/(x1-x0+110)))]}
function buildAI(r){const sysOk=id=>S[id]?id:'circulatory';const steps=(r.steps||[]).slice(0,8).map(p=>{const hl=(p.hl||[]).filter(k=>DATA.outlines[k]).slice(0,5);const burst=(p.burst||[]).filter(k=>ROUTES[k]).slice(0,6);const fx={};for(const [k,v] of Object.entries(p.fx||{}))if(V[k]&&isFinite(v)&&v)fx[k]=Math.max(-120,Math.min(120,+v));
  return {t:String(p.t||'').slice(0,40),time:String(p.time||'').slice(0,30),x:String(p.x||'').slice(0,400),sys:sysOk(p.sys),hl,burst:burst.length?burst:undefined,brev:!!p.rev,fx,f:aiFocus(hl,burst)}});
  return {name:String(r.name||'Your question').slice(0,28),icon:sysOk(r.sys),sys:sysOk(r.sys),tokens:[],steps}}
async function askAI(q){if(aiBusy)return true;aiBusy=true;const btn=$('#ask button');const old=btn.textContent;btn.textContent='…';btn.disabled=true;feed('nervous','Thinking…','The body is working out what happens.');
  try{const res=await fetch(AI_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q})});const r=await res.json();
    if(!res.ok){feed('nervous','The AI could not answer',r.error||'Check the terminal window running the game.');return true}
    if(!r.ok||!r.steps||!r.steps.length){feed('nervous','Try another question',r.reply||'Ask about something that happens in the body.');return true}
    SCN.ai=buildAI(r);if(!SCN.ai.steps.length)return false;SCN.ai.ask={q,text:[r.reply,...SCN.ai.steps.map(p=>p.t+': '+p.x)].join('\n')};$('#q').value='';startScn('ai');if(r.reply)feed(SCN.ai.sys,SCN.ai.name,r.reply);return true}
  catch(e){console.warn(e);return false}
  finally{aiBusy=false;btn.textContent=old;btn.disabled=false}}
function ask(q){if(/^\s*(the\s+)?(daily\s+)?mystery( of the day)?\s*$/i.test(q||'')){$('#q').value='';startMyst();return}if(micAsk(q||'',!!AI_URL))return;if(AI_URL&&(q||'').trim()){const raw=q.trim();askAI(raw).then(done=>{if(!done)askLocal(raw)});return}askLocal(q)}
function askLocal(q){q=(q||'').toLowerCase();const m=[[/pizza|food|eat|lunch|digest|burger|meal/,'pizza'],[/run|sprint|exercise|sport|race|jog/,'sprint'],[/cold|sick|virus|flu|germ|fever|sneez/,'cold'],[/water|drink|thirst|pee|urine/,'water'],[/sleep|tired|dream|night|bed/,'sleep'],[/cut|bleed|scab|wound|scrape/,'cut'],[/candy|sugar|sweet|soda|chocolate|insulin/,'candy'],[/scare|afraid|fear|adrenaline|horror|panic/,'scared'],[/breath|hold|underwater|oxygen/,'breath'],[/break|broke|fractur|cast|bone/,'bone'],[/grow|tall|height|puberty/,'grow'],[/myster\w* organ|who am i/,'ORGANS'],[/myster|guess|riddle|daily/,'daily'],[/quiz|quest|game|test me/,'QUEST']].find(([r])=>r.test(q));
  if(m){$('#q').value='';if(m[1]==='daily')startMyst();else if(m[1]==='QUEST')startQuest();else if(m[1]==='ORGANS')startOrgans();else startScn(m[1]);return}
  // organ name search
  const hit=Object.entries(INFO).find(([k,v])=>q&&q.includes(v.n.toLowerCase().split(' ')[0]));if(hit){const k=Object.keys(DATA.outlines).find(x=>(ALIAS[x]||x)===hit[0]);if(k){const o=DATA.outlines[k];setFocus(hit[1].s);select(k);focusOn(o.cx,o.cy,3);$('#q').value='';return}}
  feed('nervous','Not in the prototype yet','This prototype knows 11 missions (try pizza, candy, a cut, a scare or a broken bone), names organs, or say quiz. In the full game, Claude will answer anything and draw it on the map.')}

// ================= MYSTERY OF THE DAY =================
// The clues live in mysteries.js. They play as a normal mission (SCN.daily) with the answer hidden,
// and the Ask bar becomes the place to type a guess. Everything is checked here, so it needs no AI.
const MYST_BACK=6; // how many earlier days can be played again
let myst=null;
const ASK_HINT=$('#q').placeholder,ASK_LABEL=$('#q').getAttribute('aria-label');
const cap=t=>t[0].toUpperCase()+t.slice(1);
const mystDay=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}; // changes at the player's midnight
const mystOf=day=>MYSTERIES[day%MYSTERIES.length];
function mystSaved(){try{return JSON.parse(localStorage.getItem('bkMyst'))||{}}catch(e){return {}}}
function mystSave(){const m=myst;if(m.ago)return;const s=mystSaved();s.today={day:m.day,shown:m.shown,lost:m.lost,picks:m.picks,out:m.out,done:m.done,stars:m.stars};
  if(m.done&&s.last!==m.day){s.streak=s.last===m.day-1?(s.streak||0)+1:1;s.last=m.day}
  try{localStorage.setItem('bkMyst',JSON.stringify(s))}catch(e){}}
function mystStreak(){const s=mystSaved();return s.last>=mystDay()-1?s.streak||0:0}
function mystBadge(){$('.ms.daily').classList.toggle('new',mystSaved().last!==mystDay())}
const mystKeys=hl=>hl.flatMap(k=>k.endsWith('*')?[k.slice(0,-1)+'_l',k.slice(0,-1)+'_r']:[k]);
function mystScn(m){return {name:'Mystery',icon:'nervous',sys:m.clues[0][0],tokens:[],steps:m.clues.map(([sys,x,hl,burst,o={}])=>{const keys=mystKeys(hl).filter(k=>DATA.outlines[k]);
  return {t:'',time:'',x,sys,hl:keys,burst:burst.length?burst:undefined,brev:!!o.rev,fx:o.fx||{},spd:o.spd,heat:o.heat,f:aiFocus(keys,burst)}})}}
function startMyst(ago=0){endQuest(true);endScn(true);if(mic)micClose();const day=mystDay()-ago,m=mystOf(day);
  const old=ago?null:mystSaved().today,s=old&&old.day===day?old:{};
  myst={m,day,ago,shown:s.shown||1,lost:s.lost||0,picks:s.picks||null,out:s.out||[],vis:new Set(st.vis),done:!!s.done,stars:s.stars||0,note:'',view:'clues'};
  SCN.daily=mystScn(m);document.body.classList.add('myst');
  const q=$('#q');q.value='';
  startScn('daily');
  mystPoints(0);if(myst.done)mystPoints(myst.stars);
  if(myst.done)mystEnd();else{mystAskBar(true);if(matchMedia('(pointer:fine)').matches)q.focus()}}
// points: 0 stars for playing, 1 to 5 for solving (the rules keep it to once a day)
const mystPoints=n=>BKGAME.event(myst.ago?'past':'daily',myst.day,n?(n>3?2:1):0);
function mystAskBar(on){const q=$('#q');q.placeholder=on?'Type your guess':ASK_HINT;q.setAttribute('aria-label',on?'Your guess: what is the body doing?':ASK_LABEL);$('#ask button').textContent=on?'Guess':'Ask'}
function mystOff(){st.vis=myst.vis;myst=null;$('#stDots').style.visibility='';mystAskBar(false);$('#q').value='';$('#stPick').innerHTML='';$('#stNext').hidden=$('#stBack').disabled=false;$('#stBack').textContent='Back';document.body.classList.remove('myst')}
const mystStars=()=>Math.max(1,5-(myst.shown-1)-myst.lost-(myst.picks?1:0));
const starRow=n=>`<span class="stars" role="img" aria-label="${n} of 5 stars">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>`;
const mystWhen=()=>!myst.ago?'Mystery of the day':myst.ago===1?"Yesterday's mystery":`Mystery from ${myst.ago} days ago`;
const mystChips=l=>{const seen=new Set();$('#stTok').style.display='flex';$('#stTok').innerHTML=l.filter(([n])=>!seen.has(n)&&seen.add(n)).map(([n,c])=>`<span class="chip" style="--c:${c}"><i></i>${n}</span>`).join('')};
// the story card while a clue is on screen
function mystCard(){const m=myst,c=SCN.daily.steps[st.step],last=m.shown===c5();m.view='clues';
  $('#stMeta').innerHTML=`${mystWhen()} · clue ${st.step+1} of ${c5()} ${starRow(m.done?m.stars:mystStars())}`;
  $('#stTitle').textContent=m.done?cap(m.m.answer):'What is the body doing?';
  mystChips([[S[c.sys].name+' system',S[c.sys].c],...c.hl.map(k=>[oname(k),'var(--mute)'])]);
  [...$('#stDots').children].forEach((d,i)=>{d.className=i===st.step?'on':i<m.shown?'seen':''});
  $('#stDots').style.visibility='';$('#stNote').textContent=m.note;
  $('#stPick').innerHTML=m.picks&&!m.done?m.picks.map((t,i)=>`<button class="btn" data-pick="${i}"${m.out.includes(i)?' disabled':''}>${t}</button>`).join(''):'';
  $('#stHelp').hidden=!!m.picks||m.done||m.shown<3;$('#stBack').textContent='Back';$('#stBack').disabled=st.step===0;
  const nx=$('#stNext');nx.hidden=!m.done&&last&&st.step===c5()-1;nx.textContent=st.step<m.shown-1||(m.done&&st.step<c5()-1)?'Next':m.done?'Answer':'Next clue'}
const c5=()=>SCN.daily.steps.length;
function mystNote(t){myst.note=t;mystCard()}
function mystNext(){const m=myst;if(m.view==='end'){startMyst(m.ago+1);return}
  if(m.done){st.step<c5()-1?step(1):mystEnd();return}
  m.note='';if(st.step===m.shown-1&&m.shown<c5()){m.shown++;mystSave()}
  if(st.step<c5()-1)step(1)}
function mystReplay(){st.step=0;resetVitals();showStep()}
function mystChoices(){const m=myst;if(!m||m.done||m.picks)return;const right=cap(m.m.answer),at=m.day%4;m.picks=[...m.m.no];m.picks.splice(at,0,right);m.note='One of these is right.';mystSave();mystRefit()}
// the card changed height, so frame the organs again without replaying the clue's effects
function mystRefit(){mystCard();const p=SCN.daily.steps[st.step];focusOn(...p.f)}
function mystPick(i){const m=myst;if(!m||m.done||!m.picks||m.out.includes(i))return;if(m.picks[i]===cap(m.m.answer))return mystWin();BKSOUND.play('wrong');m.out.push(i);m.lost++;mystSave();mystNote(`Not ${m.picks[i][0].toLowerCase()+m.picks[i].slice(1)}. Look at the clues again.`)}
// ---- checking a typed guess ----
function editDist(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const r=[i];for(let j=1;j<=b.length;j++)r[j]=Math.min(p[j]+1,r[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=r}return p[b.length]}
const mystWord=(w,t)=>t.startsWith(w)||(w.length>=5&&[w.length-1,w.length,w.length+1].some(n=>t.length>=n&&t[0]===w[0]&&editDist(t.slice(0,n),w)<=1));
function mystHas(list,guess){const ts=guess.toLowerCase().replace(/['’]/g,'').split(/[^a-z]+/).filter(Boolean);return list.split('|').some(a=>a.split(' ').every(w=>ts.some(t=>mystWord(w,t))))}
function mystGuess(q){const m=myst;q=q.trim();if(!q)return;const inp=$('#q');inp.value='';
  if(mystHas(m.m.ok,q))return mystWin();
  const near=m.m.near.find(([w])=>mystHas(w,q));
  if(near){BKSOUND.play('close');mystNote(near[1]);return}
  BKSOUND.play('wrong');m.lost++;mystSave();const g=q.length>40?q.slice(0,40)+'…':q;
  mystNote(`“${g}” is not it. ${m.shown<c5()?'Try again, or get the next clue.':m.picks?'Try one of the choices.':'Try again, or ask for choices.'}`)}
function mystWin(){const m=myst;BKSOUND.play('solved');m.stars=mystStars();m.done=true;m.shown=c5();m.note='';mystSave();mystBadge();$('#q').blur();mystEnd();mystPoints(m.stars)}
// the answer: every organ that took part lights up together
function mystEnd(){const m=myst;m.view='end';mystAskBar(false);bolus=null;burst=null;flowMul=1;heatMul=1;st.scnSpd=0;resetVitals();
  const steps=SCN.daily.steps,sys=[...new Set(steps.map(p=>p.sys))],n=mystStreak();
  $('#stMeta').innerHTML=`${mystWhen()} · solved ${starRow(m.stars)}`;$('#stTitle').textContent=`It was ${m.m.answer}!`;$('#stText').textContent=m.m.why;
  mystChips([...sys.map(s=>[S[s].name,S[s].c]),...(!m.ago&&n>1?[[`${n} days in a row`,'var(--accent)']]:[])]);
  $('#stPick').innerHTML='';$('#stHelp').hidden=true;
  $('#stNote').textContent=m.ago?'':'A new mystery arrives tomorrow.';
  if(!m.ago){const b=document.createElement('button');b.className='btn';b.textContent='Share';b.onclick=()=>BKGAME.share(b,m.stars);$('#stNote').append(b)}
  $('#stDots').style.visibility='hidden';
  $('#stBack').disabled=false;$('#stBack').textContent='See the clues';
  $('#stNext').hidden=m.ago>=MYST_BACK;$('#stNext').textContent=m.ago?'Play an earlier one':"Play yesterday's";
  st.focus=null;st.sel=null;st.vis=new Set(m.vis);st.hl=[...new Set(steps.flatMap(p=>p.hl))].filter(k=>k!=='skin');renderRail();renderDossier();fit()}

// ================= QUEST =================
const QUEST=[
 ['Which organ pumps blood around your body?',['heart'],'circulatory'],
 ['Find the organ that makes insulin.',['pancreas'],'digestive'],
 ['Where do nutrients from food pass into the blood?',['small_intestine'],'digestive'],
 ['Find an organ that filters blood and makes urine.',['kidney_l','kidney_r'],'urinary'],
 ['Where is urine stored until you go?',['bladder'],'urinary'],
 ['Which organ makes bile and stores extra sugar?',['liver'],'digestive'],
 ['Where does oxygen enter your blood?',['lung_l','lung_r'],'respiratory'],
 ['Find the windpipe.',['trachea'],'respiratory'],
 ['Find the pea-sized "master gland".',['pituitary'],'endocrine'],
 ['Which gland trains T cells, and is biggest in teens?',['thymus'],'endocrine'],
 ['Which organ recycles old red blood cells?',['spleen'],'immune'],
 ['Find the longest bone in your body.',['femur_l','femur_r'],'skeletal'],
 ['Which part of the brain keeps your balance?',['cerebellum'],'nervous'],
 ['Which tube squeezes food down to your stomach?',['esophagus'],'digestive'],
 ['Which organ soaks water back out of waste?',['colon'],'digestive'],
 ['Find a gland that makes adrenaline.',['adrenal_l','adrenal_r'],'endocrine'],
 ['Which bone protects your brain?',['skull'],'skeletal'],
 ['Find the dome-shaped muscle that powers breathing.',['diaphragm'],'respiratory'],
 ['Where does acid start breaking down protein?',['stomach'],'digestive'],
 ['Which part of the brain controls breathing and heartbeat?',['brainstem'],'nervous'],
 ['Find your voice box.',['larynx'],'respiratory'],
 ['Which bones form a cage around your heart and lungs?',['ribs_l','ribs_r'],'skeletal'],
 ['Find the blood vessel that carries blood from the heart to the whole body.',['aorta'],'circulatory'],
 ['Which vessels feed the heart muscle itself?',['coronary_arteries'],'circulatory'],
 ['Find the big vein that brings blood back from your legs and belly.',['vena_cava_inferior'],'circulatory'],
 ['Find the big vein that brings blood back from your head and arms.',['vena_cava_superior'],'circulatory'],
 ['Where can you feel a pulse on the side of your neck?',['carotid_l','carotid_r'],'circulatory'],
 ['Which vessels carry blood between the heart and the lungs?',['pulmonary_vessels'],'circulatory'],
 ['Find the arteries that bring blood to your brain and face.',['arteries_head','carotid_l','carotid_r'],'circulatory'],
 ['Find the veins that carry blood up from a leg.',['veins_leg_l','veins_leg_r'],'circulatory'],
 ['Find the arteries that carry blood down an arm.',['arteries_arm_l','arteries_arm_r'],'circulatory'],
 ['Find the arteries that feed the muscles of a leg.',['arteries_leg_l','arteries_leg_r'],'circulatory'],
 ['Which organ has four chambers?',['heart'],'circulatory'],
 ['Find the organ with valves that keep blood flowing one way through four rooms.',['heart'],'circulatory'],
 ['Find the tubes that split off the windpipe into each lung.',['bronchi'],'respiratory'],
 ['Which organ has millions of tiny air sacs called alveoli?',['lung_l','lung_r'],'respiratory'],
 ['Which muscle flattens to pull air into your lungs?',['diaphragm'],'respiratory'],
 ['Where are your vocal cords?',['larynx'],'respiratory'],
 ['Find the tube with rings of cartilage that keep it open.',['trachea'],'respiratory'],
 ['Which organ is smaller on the left side to make room for the heart?',['lung_l'],'respiratory'],
 ['Air goes from your windpipe into which branching tubes?',['bronchi'],'respiratory'],
 ['Which part grows bigger in teens and makes the voice deeper?',['larynx'],'respiratory'],
 ['Where does chewed food go right after your mouth?',['pharynx'],'digestive'],
 ['Find the glands that make spit.',['salivary_glands'],'digestive'],
 ['Which small organ stores bile from the liver?',['gallbladder'],'digestive'],
 ['Find the small dead-end tube attached to the large intestine.',['appendix'],'digestive'],
 ['Which is the longest part of your digestive tract?',['small_intestine'],'digestive'],
 ['Where do trillions of helpful gut bacteria live?',['colon'],'digestive'],
 ['Which organ churns food into a thick soup?',['stomach'],'digestive'],
 ['Which is the biggest organ inside your body?',['liver'],'digestive'],
 ['Which organ breaks down medicines and alcohol?',['liver'],'digestive'],
 ['Find the organ that makes digestive juice and also controls blood sugar.',['pancreas'],'digestive'],
 ['Which organ has tiny fingers called villi on its inside?',['small_intestine'],'digestive'],
 ['Where does waste get ready to leave your body?',['colon'],'digestive'],
 ['Find the throat, where air and food share a path.',['pharynx'],'digestive'],
 ['Which organ is a stretchy bag full of strong acid?',['stomach'],'digestive'],
 ['Find a tube that carries urine from a kidney to the bladder.',['ureter_l','ureter_r'],'urinary'],
 ['Which bean-shaped organs balance the water and salt in your blood?',['kidney_l','kidney_r'],'urinary'],
 ['Which organ stretches as it fills and tells you when to go?',['bladder'],'urinary'],
 ['Find the cord of nerves that runs down inside your backbone.',['spinal_cord'],'nervous'],
 ['Which organ do you think and remember with?',['brain'],'nervous'],
 ['Find the nerves that go straight from the brain to your eyes, nose and face.',['cranial_nerves'],'nervous'],
 ['Which part connects the brain to the spinal cord?',['brainstem'],'nervous'],
 ['Which part of the brain helps you ride a bike without falling?',['cerebellum'],'nervous'],
 ['Which organ uses about a fifth of the oxygen you breathe?',['brain'],'nervous'],
 ['Where do reflexes like pulling your hand off a hot stove get handled?',['spinal_cord'],'nervous'],
 ['Find the organ that sees light and color.',['eye_l','eye_r'],'sensory'],
 ['Which muscle has taste buds?',['tongue'],'sensory'],
 ['Which organ is the largest in your whole body?',['skin'],'integumentary'],
 ['Which organ helps keep you cool by sweating?',['skin'],'integumentary'],
 ['Find the glands that sit on top of your kidneys.',['adrenal_l','adrenal_r'],'endocrine'],
 ['Which gland at the base of the brain controls growth?',['pituitary'],'endocrine'],
 ['Which organ behind your stomach filters blood and fights germs?',['spleen'],'immune'],
 ['Find the gland behind your breastbone that shrinks as you grow up.',['thymus'],'endocrine'],
 ['Find your kneecap.',['patella_l','patella_r'],'skeletal'],
 ['Find your collarbone.',['clavicle_l','clavicle_r'],'skeletal'],
 ['Find a shoulder blade.',['scapula_l','scapula_r'],'skeletal'],
 ['Find the breastbone in the middle of your chest.',['sternum'],'skeletal'],
 ['Which bone in your skull can move?',['mandible'],'skeletal'],
 ['Find the bones of your neck.',['spine_cervical'],'skeletal'],
 ['Find the part of the spine that holds up your lower back.',['spine_lumbar'],'skeletal'],
 ['Find the part of the spine where the ribs attach.',['spine_thoracic'],'skeletal'],
 ['Find the bone of the upper arm.',['humerus_l','humerus_r'],'skeletal'],
 ['Find the two bones of the forearm.',['forearm_l','forearm_r'],'skeletal'],
 ['Find the bowl-shaped bones your hips are made of.',['pelvis'],'skeletal'],
 ['Find the bones of the shin.',['lower_leg_l','lower_leg_r'],'skeletal'],
 ['More than half of your bones are in these. Find one.',['hand_l','hand_r','foot_l','foot_r'],'skeletal'],
 ['Which part of you is the hardest stuff in your body?',['teeth'],'skeletal'],
 ['Find the big muscle on the front of your thigh that kicks a ball.',['quadriceps_l','quadriceps_r'],'muscular'],
 ['Find the muscles on the back of your thigh that bend your knee.',['hamstrings_l','hamstrings_r'],'muscular'],
 ['Which muscle is the biggest in your body? It is in your bottom.',['gluteal_l','gluteal_r'],'muscular'],
 ['Find the muscle that lets you stand on tiptoe.',['calf_l','calf_r'],'muscular'],
 ['Find the rounded muscle that caps your shoulder.',['deltoid_l','deltoid_r'],'muscular'],
 ['Find a chest muscle used for push-ups.',['chest_muscles_l','chest_muscles_r'],'muscular'],
 ['Find the muscles that make a "six-pack".',['abdominal_muscles'],'muscular'],
 ['Find the muscles of the upper arm, like the biceps.',['upper_arm_muscles_l','upper_arm_muscles_r'],'muscular'],
 ['Find the muscle that lifts your knee toward your chest.',['iliopsoas_l','iliopsoas_r'],'muscular'],
 ['Find the muscles that squeeze your legs together.',['adductors_l','adductors_r'],'muscular'],
 ['Find the diamond-shaped muscle that shrugs your shoulders.',['trapezius_l','trapezius_r'],'muscular'],
 ['Find the muscles in the forearm that make your fingers grip.',['forearm_muscles_l','forearm_muscles_r'],'muscular'],
 ['Find the group of four small muscles that hold your shoulder joint together.',['rotator_cuff_l','rotator_cuff_r'],'muscular'],
 ['Find the muscles that lift your toes when you walk.',['shin_muscles_l','shin_muscles_r'],'muscular'],
];
const oname=k=>{const o=DATA.outlines[k];const key=ALIAS[k]||k;return INFO[key]?.n||(o?o.label.replace(/ \((L|R)\)$/,''):k.replace(/_/g,' '))};
// the Simple look has no shape for a few small parts (cranial nerves, some muscles), so the games skip them there
const onMap=keys=>keys.some(k=>DATA.outlines[k]);
let questT=null;const BB={};
function bbox(k){if(BB[k])return BB[k];const n=(DATA.outlines[k].d.match(/-?[\d.]+/g)||[]).map(Number);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i+1<n.length;i+=2){x0=Math.min(x0,n[i]);x1=Math.max(x1,n[i]);y0=Math.min(y0,n[i+1]);y1=Math.max(y1,n[i+1])}return BB[k]=[x0,y0,x1,y1]}
function questView(sys){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const keys=[...new Set(QUEST.filter(q=>q[2]===sys).flatMap(q=>q[1]))];for(const k of keys){if(!DATA.outlines[k])continue;const b=bbox(k);x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[2]);y1=Math.max(y1,b[3])}
  if(x1<x0)return fit();const z=Math.max(1,Math.min(3.2,985/(y1-y0+120),420/(x1-x0+120)));focusOn((x0+x1)/2,(y0+y1)/2,z)}
// forgiving pick for the quest: if the click misses, look in rings around it
function pickNear(sx,sy){if(st.quest?.organs)return organAt(sx,sy);let k=pick(sx,sy);if(k&&DATA.outlines[k].g!=='integumentary')return k;for(const r of [7,14,22])for(let a=0;a<12;a++){const kk=pick(sx+r*Math.cos(a*Math.PI/6),sy+r*Math.sin(a*Math.PI/6));if(kk&&DATA.outlines[kk].g!=='integumentary')return kk}return null}
function startQuest(){endScn(true);$('#stPick').innerHTML='';clearTimeout(questT);let seen=[];try{seen=JSON.parse(localStorage.getItem('bkQuestSeen'))||[]}catch(e){} // questions not seen yet come first
  const mix=shuffled(QUEST.length,Math.random()*2**31).filter(i=>onMap(QUEST[i][1]));let fresh=mix.filter(i=>!seen.includes(i));if(fresh.length<10){seen=[];fresh=[...fresh,...mix.filter(i=>!fresh.includes(i))]}
  fresh=fresh.slice(0,10);try{localStorage.setItem('bkQuestSeen',JSON.stringify([...seen,...fresh]))}catch(e){}const qs=fresh.map(i=>QUEST[i]);
  let best=0;try{best=+localStorage.getItem('bk3q')||0}catch(e){}
  st.quest={qs,i:0,score:0,streak:0,best,tries:0,res:[],lock:false};
  if(st.web){st.web=false;$('#webBtn').setAttribute('aria-pressed',false);$('#webBtn span').textContent='Show connections'}
  document.querySelectorAll('.ms').forEach(b=>b.classList.toggle('on',b.dataset.scn==='QUEST'));
  $('#story').classList.add('show');document.body.classList.add('scn','quest');feedEl.innerHTML='';BKGAME.hold(true);showQ()}
function questHud(){const q=st.quest;$('#stTok').style.display='flex';
  $('#stTok').innerHTML=`<span class="chip" style="--c:var(--accent)"><i></i><b style="font-weight:600">Score</b>&nbsp;${q.score}</span><span class="chip" style="--c:#ffb15c"><i></i><b style="font-weight:600">Streak</b>&nbsp;×${q.streak}</span><span class="chip" style="--c:#58e39b"><i></i><b style="font-weight:600">Best</b>&nbsp;${q.best}</span>`;
  $('#stDots').innerHTML=q.qs.map((_,i)=>`<i class="${q.res[i]===1?'ok':q.res[i]===0?'no':i===q.i?'on':''}"></i>`).join('')}
function showQ(){const q=st.quest,[txt,keys,sys]=q.qs[q.i];q.tries=0;q.lock=false;
  st.focus=sys;st.vis.add(sys);st.hl=[];st.sel=null;renderRail();renderDossier();questView(sys);
  $('#stMeta').textContent=`Quest · question ${q.i+1} of ${q.qs.length}`;$('#stTitle').textContent=txt;
  $('#stText').textContent=`Hint: ${S[sys].name} system.${q.i===0?' Point at an organ until it lights up, then click.':''}`;$('#stNext').textContent='Skip';questHud()}
function questAnswer(k){if(st.quest?.organs)return organAnswer(k);const q=st.quest;if(!q||q.lock||q.i>=q.qs.length)return;const [txt,keys,sys]=q.qs[q.i];
  if(!k){$('#stText').textContent='Click right on an organ. Zoom in with the mouse wheel if it is small.';return}
  if(keys.includes(k)){q.lock=true;const first=q.tries===0;q.streak=first?q.streak+1:0;BKSOUND.play('right',Math.max(0,q.streak-1));const pts=first?100*q.streak:50;q.score+=pts;q.res[q.i]=first?1:0;BKGAME.event('quest');BKGAME.event('quest','',first?2:1);
    st.hl=[k];select(k);$('#stText').textContent=`Right! That's the ${oname(k)}. +${pts}${first&&q.streak>1?` (streak ×${q.streak})`:''}`;questHud();laterQ(1700)}
  else{q.tries++;q.streak=0;BKSOUND.play(q.tries>=2?'reveal':'wrong');st.hl=[k];select(k);
    if(q.tries>=2){q.lock=true;q.res[q.i]=0;BKGAME.event('quest');st.hl=[keys[0]];select(keys[0]);const o=DATA.outlines[keys[0]];focusOn(o.cx,o.cy,2.6);$('#stText').textContent=`That's the ${oname(k)}. The answer is the ${oname(keys[0])}, shown on the map.`;questHud();laterQ(2600)}
    else{$('#stText').textContent=`That's the ${oname(k)}. Try once more.`;questHud()}}}
const laterQ=ms=>{clearTimeout(questT);questT=setTimeout(()=>BKGAME.busy?.()?laterQ(900):nextQ(),ms)}; // waits while a level-up covers the game
function nextQ(){const q=st.quest;if(!q)return;clearTimeout(questT);if(q.i<q.qs.length&&q.res[q.i]===undefined){q.res[q.i]=0;q.streak=0}q.i++;
  if(q.i>=q.qs.length){BKGAME.hold(false);BKSOUND.play('done');q.lock=true;const right=q.res.filter(x=>x===1).length;const nb=q.score>q.best;if(nb){q.best=q.score;try{localStorage.setItem('bk3q',q.score)}catch(e){}}
    st.hl=[];st.sel=null;st.focus=null;renderRail();renderDossier();fit();
    $('#stMeta').textContent='Quest complete';$('#stTitle').textContent=nb?`New best: ${q.score} points!`:`${q.score} points`;
    $('#stText').textContent=`${right} of ${q.qs.length} on the first try. ${right>=9?'Future doctor!':right>=6?'Nice work. Play again to beat your best.':'Try a mission to learn more, then play again.'}`;$('#stNext').textContent='Play again';questHud();return}
  showQ()}
function endQuest(silent){clearTimeout(questT);if(!st.quest)return;if(st.quest.vis)st.vis=st.quest.vis;st.quest=null;$('#stPick').innerHTML='';$('#stNext').hidden=false;BKGAME.hold(false);st.hl=[];$('#story').classList.remove('show');document.body.classList.remove('scn','quest');document.querySelectorAll('.ms').forEach(b=>b.classList.remove('on'));if(!silent){st.focus=null;st.sel=null;renderRail();renderDossier();fit()}}

// ================= MYSTERY ORGANS =================
// "Who am I?" Five organs in a round, three clues each, from organ-mysteries.js. The player clicks the organ on the map.
// After two misses (or two extra clues) four choices appear, lit up on the map too, and the player can try until it is right.
// A challenge between friends is the same round with a shared seed, so both get the same organs.
const ORG_VIS=['circulatory','respiratory','digestive','urinary','nervous','endocrine','immune','sensory'];
function shuffled(n,seed){const a=[...Array(n).keys()];let x=seed>>>0;const rnd=()=>{x=(x+0x6D2B79F5)>>>0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function startOrgans(duel){endQuest(true);endScn(true);if(mic)micClose();
  const n=BKRULES.ORGANS_PER_ROUND;let ids;
  // Each organ has one or more clue sets (clues + more in organ-mysteries.js); a round uses one set per organ.
  const sets=i=>[ORGANS[i],...(ORGANS[i].more||[])];let pick;
  if(duel){ids=shuffled(ORGANS.length,duel.seed).filter(i=>!ORGANS[i].detail).slice(0,n);pick=ids.map((i,r)=>((duel.seed>>>0)+r)%sets(i).length)}
  else{let seen=[];try{seen=JSON.parse(localStorage.getItem('bkOrganSets'))||[]}catch(e){} // clue sets not seen yet come first, then around again
    const all=ORGANS.flatMap((o,i)=>onMap(o.keys)?sets(i).map((_,j)=>i+'.'+j):[]),order=shuffled(all.length,Math.random()*2**31).map(x=>all[x]);
    let fresh=order.filter(x=>!seen.includes(x));if(new Set(fresh.map(x=>x.split('.')[0])).size<n){seen=[];fresh=order}
    const got=[];for(const x of [...fresh,...order]){if(!got.some(c=>c.split('.')[0]===x.split('.')[0]))got.push(x);if(got.length===n)break}
    ids=got.map(x=>+x.split('.')[0]);pick=got.map(x=>+x.split('.')[1]);try{localStorage.setItem('bkOrganSets',JSON.stringify([...seen,...got]))}catch(e){}}
  st.quest={organs:ids.map((i,r)=>{const c=sets(i)[pick[r]];return {...ORGANS[i],clues:c.clues,why:c.why}}),i:0,left:3,got:[],lock:false,duel,vis:new Set(st.vis)};
  if(st.web){st.web=false;$('#webBtn').setAttribute('aria-pressed',false);$('#webBtn span').textContent='Show connections'}
  document.querySelectorAll('.ms').forEach(b=>b.classList.toggle('on',b.dataset.scn==='ORGANS'));
  $('#story').classList.add('show');document.body.classList.add('scn','quest');feedEl.innerHTML='';BKGAME.hold(true);organShow()}
const organStars=n=>`<span class="stars" role="img" aria-label="${n} of 3 stars">${'★'.repeat(n)}<i>${'★'.repeat(3-n)}</i></span>`;
function organHud(){const q=st.quest;$('#stTok').style.display='flex';const s=q.got.reduce((a,b)=>a+b,0);
  $('#stTok').innerHTML=`<span class="chip" style="--c:#ffd166"><i></i><b style="font-weight:600">Stars</b>&nbsp;${s} of ${q.organs.length*3}</span>`;
  $('#stDots').innerHTML=q.organs.map((_,i)=>`<i class="${i<q.got.length?(q.got[i]?'ok':'no'):i===q.i?'on':''}"></i>`).join('')}
function organClues(note){const q=st.quest,o=q.organs[q.i],shown=Math.min(3,4-q.left);
  $('#stMeta').innerHTML=`${q.duel?'Challenge':'Mystery organ'} ${q.i+1} of ${q.organs.length} ${organStars(q.left)}`;$('#stTitle').textContent='Who am I?';
  $('#stText').innerHTML=o.clues.slice(0,shown).map(t=>`<span class="cl">${t}</span>`).join('');
  if(note){const n=document.createElement('b');n.textContent=note;$('#stText').prepend(n)}
  $('#stPick').innerHTML=q.picks?q.picks.map((p,i)=>`<button class="btn" data-pick="${i}"${q.out.includes(p)?' disabled':''}>${oname(p.keys[0])}</button>`).join(''):'';
  $('#stNext').hidden=false;$('#stNext').textContent=q.left>1?'Next clue':'Show me';organHud()}
// the right organ and three others: two from the same system when there are enough, and none that was already guessed
function organChoices(){const q=st.quest,o=q.organs[q.i],seed=q.duel?q.duel.seed+q.i+1:Math.random()*2**31,rest=shuffled(ORGANS.length,seed).map(i=>ORGANS[i]).filter(p=>p.keys[0]!==o.keys[0]&&!q.no.includes(p)&&(q.duel?!p.detail:onMap(p.keys)));
  const near=rest.filter(p=>p.sys===o.sys).slice(0,2),no=[...near,...rest.filter(p=>!near.includes(p))].slice(0,3);q.out=[];q.picks=shuffled(4,seed+7).map(i=>[o,...no][i])}
const organLit=()=>st.quest.picks.filter(p=>!st.quest.out.includes(p)).flatMap(p=>p.keys);
function organPick(i){const q=st.quest,p=q?.picks?.[i];if(p&&!q.out.includes(p))organAnswer(p.keys[0])}
function organShow(){const q=st.quest;q.left=3;q.lock=false;q.no=[];q.out=[];q.picks=null;st.focus=null;st.vis=new Set(ORG_VIS);st.hl=[];st.sel=null;renderRail();renderDossier();
  organClues(q.i===0?'Click the organ on the body.':'');organView()}
const organView=()=>focusOn(200,280,1.75); // head to hips, in the space the card leaves
function organWrong(note){const q=st.quest;q.left=Math.max(0,q.left-1);
  if(q.left===1){organChoices();note=`${note} Is it one of these four?`.trim()}
  if(q.picks){st.hl=organLit();renderRail()}
  organClues(note);if(q.left)organView()}
// only organs from the list can be picked, the smallest one under the pointer first
function organAt(sx,sy){const keys=(st.quest.picks&&!st.quest.lock?organLit():ORGANS.flatMap(o=>o.keys)).filter(k=>PATHS[k]).sort((a,b)=>DATA.outlines[a].area-DATA.outlines[b].area);ctx.setTransform(1,0,0,1,0,0);
  for(const r of [0,6,12,18])for(let a=0;a<(r?12:1);a++){const [x,y]=iwp(...s2w(sx+r*Math.cos(a*Math.PI/6),sy+r*Math.sin(a*Math.PI/6)));const k=keys.find(k=>ctx.isPointInPath(PATHS[k],x,y));if(k)return k}return null}
function organAnswer(k){const q=st.quest;if(!q||q.lock||q.i>=q.organs.length)return;const o=q.organs[q.i];
  if(!k){organClues(q.picks?'Pick one of the choices. They are lit up on the body.':'Point at an organ until it lights up, then click.');return}
  if(o.keys.includes(k))return organDone(q.left,'',true);
  BKSOUND.play('wrong');const p=ORGANS.find(p=>p.keys.includes(k));(q.picks?q.out:q.no).push(p);organWrong(`Not the ${oname(k).toLowerCase()}.`)}
function organDone(stars,note='',right=false){const q=st.quest,o=q.organs[q.i],k=o.keys[0],b=bbox(k);q.lock=true;q.got[q.i]=stars;$('#stPick').innerHTML='';BKSOUND.play(right?'right':'reveal',stars);
  BKGAME.event('organ');if(stars)BKGAME.event('organ','',stars);
  st.focus=null;st.hl=o.keys;st.sel=k;renderRail();renderDossier();focusOn((b[0]+b[2])/2,(b[1]+b[3])/2,Math.max(1.2,Math.min(3,600/(b[3]-b[1]+140))));
  $('#stMeta').innerHTML=`${q.duel?'Challenge':'Mystery organ'} ${q.i+1} of ${q.organs.length} ${organStars(stars)}`;
  $('#stTitle').textContent=`${right?'Yes! I am':'I was'} the ${oname(k).toLowerCase()}`;$('#stText').textContent=`${note} ${o.why}`.trim();
  $('#stNext').hidden=false;$('#stNext').textContent=q.i===q.organs.length-1?'See my score':'Next organ';organHud()}
function organNext(){const q=st.quest;
  if(q.i>=q.organs.length){if(q.duel){const d=q.duel,s=q.got.reduce((a,b)=>a+b,0);endQuest();BKGAME.duelDone(d.id,s)}else startOrgans();return}
  if(!q.lock){q.picks?organDone(0):organWrong('');return}
  q.i++;if(q.i<q.organs.length){organShow();return}
  BKSOUND.play('done');const s=q.got.reduce((a,b)=>a+b,0),max=q.organs.length*3;st.hl=[];st.sel=null;st.focus=null;st.vis=new Set(ORG_VIS);renderRail();renderDossier();fit();if(!q.duel)BKGAME.hold(false);
  $('#stMeta').textContent=q.duel?`Challenge with ${q.duel.name}`:'Mystery organs';$('#stTitle').textContent=`${s} of ${max} stars`;
  $('#stText').textContent=q.duel?'Now see how your friend did.':s===max?'Perfect! You needed only the first clue every time.':s>=max*.6?'Great work. Fewer clues give more points.':'Play again. New organs are waiting, and every round gives points.';
  $('#stNext').textContent=q.duel?'See the result':'Play again';organHud()}
window.BKMAP={organs:startOrgans};
// ================= CLASS MODE (index.html?class, inside worksheet.html) =================
// The worksheet asks for a place on the map, and the map reports its readings back.
function classGo(g){if(!DATA||!g)return;if(st.quest)endQuest();if(st.scn)endScn();if(st.web)$('#webBtn').click();if(mic)micClose();
  st.micList=false;st.ageCard=false;st.sel=null;if(st.focus)setFocus(null);if(AGE.target!==13&&g.age===undefined){ageSet(13,true);AGE.settle=AGE.moving=false}
  if(SP.t!==spinHome())spinTo(spinHome());if((g.sys||g.web)&&!railOn())railShow(true);
  if(g.scn&&SCN[g.scn])startScn(g.scn);
  else if(g.sys&&S[g.sys])setFocus(g.sys);
  else if(g.mic&&DATA.outlines[g.mic])micGo(g.mic,g.lvl||3);
  else if(g.organ&&DATA.outlines[g.organ]){const o=DATA.outlines[g.organ];select(g.organ);focusOn(o.cx,o.cy,3)}
  else if(g.web){$('#webBtn').click();if(S[g.web]){webHot=g.web;renderDossier()}}
  else if(g.age!==undefined){ageSet(+g.age);st.ageCard=st.ageOpen=true;AGE.lastTxt='';renderDossier();fit()}
  else{resetVitals();renderDossier();fit()}}
function classTell(){const r={steady:Object.entries(V).every(([k,o])=>k==='en'||Math.abs(o.b-o.v)<(o.f?.03:.4))&&!AGE.moving};
  for(const k of ['hr','br','ox','gl','tp'])r[k]=Math.max(0,r.steady?V[k].b:V[k].v);
  if(st.scn&&SCN[st.scn]){r.name=SCN[st.scn].name;r.stop=st.step+1}parent.postMessage({bkRead:r},'*')}
if(CLASS){root.toggleAttribute('data-class',true);BKGAME.event=()=>{}; // no points or level-ups in the middle of a lesson
  addEventListener('message',e=>{if(e.source===parent&&e.data?.bkGo)classGo(e.data.bkGo)});
  addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a)a.target='_blank'},true); // keep the worksheet's map in place
  setInterval(()=>{if(DATA&&PARTS.length)classTell()},250)}
// go
boot().catch(err=>{loadTxt.textContent='Could not load the anatomy files. Try reloading.';console.error(err)});
}
