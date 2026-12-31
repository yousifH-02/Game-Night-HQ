const FLAGS={JP:'Japan',CA:'Canada',BR:'Brazil',FR:'France',DE:'Germany',IT:'Italy',MX:'Mexico',KR:'South Korea',IN:'India',SE:'Sweden',NO:'Norway',ZA:'South Africa',CH:'Switzerland',CL:'Chile',CZ:'Czechia',NP:'Nepal',KE:'Kenya',VN:'Vietnam',GR:'Greece',PT:'Portugal',AU:'Australia',GB:'United Kingdom',US:'United States',NL:'Netherlands',ID:'Indonesia',PL:'Poland',UA:'Ukraine',AT:'Austria',BE:'Belgium',RO:'Romania',HU:'Hungary',IE:'Ireland',CI:'Côte d’Ivoire',TH:'Thailand',PH:'Philippines',PK:'Pakistan',JO:'Jordan',IQ:'Iraq',TR:'Türkiye',MA:'Morocco',TN:'Tunisia',DZ:'Algeria',EG:'Egypt',SA:'Saudi Arabia',AE:'United Arab Emirates',NZ:'New Zealand',IS:'Iceland',FI:'Finland',DK:'Denmark',AR:'Argentina',CO:'Colombia',PE:'Peru',ES:'Spain',BN:'Brunei',BT:'Bhutan',LK:'Sri Lanka',MN:'Mongolia',KZ:'Kazakhstan',SK:'Slovakia',SI:'Slovenia',HR:'Croatia',RS:'Serbia',BG:'Bulgaria',EE:'Estonia',LV:'Latvia',LT:'Lithuania',GE:'Georgia',AM:'Armenia',AZ:'Azerbaijan',UZ:'Uzbekistan',KG:'Kyrgyzstan',TM:'Turkmenistan',TJ:'Tajikistan',OM:'Oman',QA:'Qatar',BH:'Bahrain',KW:'Kuwait',YE:'Yemen',LB:'Lebanon',SY:'Syria',PS:'Palestine',CY:'Cyprus'};
const flagEmoji=code=>String.fromCodePoint(...String(code).toUpperCase().split('').map(c=>127397+c.charCodeAt(0)));
const TYPES={
grid:{label:'Category quiz',name:'Category Clash',desc:'Choose a topic, risk points, and reveal the answer.',colors:['#514a77','#f4d5a5'],mark:'✦'},
survey:{label:'Survey guessing',name:'Survey Showdown',desc:'Guess popular answers and rack up points together.',colors:['#884e59','#ffe0c1'],mark:'≋'},
ladder:{label:'Multiple choice',name:'Million Point Climb',desc:'Start easy and climb toward the toughest question.',colors:['#3d665e','#e7e7b0'],mark:'▰'},
auction:{label:'Christmas draft',name:'Christmas Auction',desc:'Bid with a $20 pretend budget to build the best Christmas.',colors:['#775034','#ffdc9a'],mark:'🎁'},
flags:{label:'Visual trivia',name:'Flag Quest',desc:'Travel the world one mystery flag at a time.',colors:['#375c78','#cce7fa'],mark:'⚑'},
match:{label:'Same answer game',name:'Same Wavelength',desc:'Think like the host and try to match their secret answer.',colors:['#69517c','#eed6ef'],mark:'♥'}
};
const clue=(category,points,q,a,flag='')=>({category,points,q,a,flag});
const mc=(q,options,correct,points,flag='')=>({q,options,correct,points,flag});
const survey=(q,answers)=>({q,answers:answers.map(([a,p])=>({a,p}))});
const item=(name,category,desc,min=1)=>({name,category,desc,min});
const DEFAULT_GAMES=[
{id:'categories',type:'grid',name:'Category Clash',desc:'Pick a category and put your knowledge to the test.',theme:'classic',rounds:[
clue('Holiday',100,'What do people traditionally hang by the fireplace at Christmas?','Stockings'),
clue('Holiday',200,'What plant is associated with kissing during Christmas?','Mistletoe'),
clue('Holiday',300,'In which country did the modern Christmas tree tradition become popular?','Germany'),
clue('Holiday',400,'Which ballet features the Sugar Plum Fairy?','The Nutcracker'),
clue('Holiday',500,'What language was the original carol “Silent Night” written in?','German'),
clue('Around the World',100,'Which country does this flag represent?','Japan','JP'),
clue('Around the World',200,'Which country does this flag represent?','Brazil','BR'),
clue('Around the World',300,'Which country does this flag represent?','South Korea','KR'),
clue('Around the World',400,'Which country does this flag represent?','Czechia / Czech Republic','CZ'),
clue('Around the World',500,'Which country does this flag represent?','Kenya','KE'),
clue('Fun Facts',100,'How many legs does a spider have?','Eight'),
clue('Fun Facts',200,'What is the largest planet in our solar system?','Jupiter'),
clue('Fun Facts',300,'How many bones are in the typical adult human skeleton?','206'),
clue('Fun Facts',400,'What is the most abundant gas in Earth’s atmosphere?','Nitrogen'),
clue('Fun Facts',500,'What is the only mammal capable of sustained powered flight?','Bat'),
clue('Food & Drink',100,'What fruit is used to make guacamole?','Avocado'),
clue('Food & Drink',200,'What is the main ingredient in hummus?','Chickpeas'),
clue('Food & Drink',300,'What country is generally credited with inventing pizza as we know it?','Italy'),
clue('Food & Drink',400,'Which spice gives many curries their yellow color?','Turmeric'),
clue('Food & Drink',500,'What French cooking term means arranging and preparing ingredients before cooking?','Mise en place'),
clue('Entertainment',100,'What animated character lives in a pineapple under the sea?','SpongeBob SquarePants'),
clue('Entertainment',200,'What sport is played in the movie Space Jam?','Basketball'),
clue('Entertainment',300,'Which fictional wizard goes to Hogwarts?','Harry Potter'),
clue('Entertainment',400,'What is the name of the kingdom in Frozen?','Arendelle'),
clue('Entertainment',500,'Which composer wrote the main theme for Jurassic Park?','John Williams')]},
{id:'survey',type:'survey',name:'Survey Showdown',desc:'Three teams compete to uncover the most popular answers.',theme:'classic',rounds:[
survey('Name something people forget to pack for a trip.',[['Toothbrush',30],['Charger',25],['Underwear',16],['Toiletries',12],['Passport / ID',10],['Socks',7]]),
survey('Name something you might see on a Christmas dinner table.',[['Turkey / ham',30],['Mashed potatoes',24],['Pie',18],['Rolls',13],['Vegetables',9],['Gravy',6]]),
survey('Name a reason someone might be late to a family gathering.',[['Traffic',35],['Overslept',23],['Getting ready',18],['Work',10],['Forgot the time',8],['Got lost',6]]),
survey('Name something people do immediately after waking up.',[['Check phone',35],['Use bathroom',24],['Brush teeth',16],['Drink water',12],['Make coffee',9],['Stretch',4]]),
survey('Name something people do when they are bored at home.',[['Watch TV',32],['Scroll social media',27],['Eat',15],['Nap',12],['Play games',9],['Clean',5]]),
survey('Name something you might find under a Christmas tree.',[['Wrapped gifts',40],['Tree skirt',20],['Gift bags',15],['Ornaments',10],['A pet',8],['Candy',7]])]},
{id:'ladder',type:'ladder',name:'Million Point Climb',desc:'An escalating multiple-choice challenge for all three teams.',theme:'classic',rounds:[
mc('How many days are in a week?',['5','6','7','8'],2,100),
mc('Which animal is known as man’s best friend?',['Cat','Dog','Horse','Rabbit'],1,250),
mc('Which country does this flag represent?',['Japan','China','South Korea','Vietnam'],0,500,'JP'),
mc('What planet is nicknamed the Red Planet?',['Mercury','Mars','Venus','Saturn'],1,1000),
mc('Which ocean is the largest?',['Atlantic','Indian','Arctic','Pacific'],3,2500),
mc('Which country does this flag represent?',['Sweden','Finland','Denmark','Norway'],3,5000,'NO'),
mc('Which element has the chemical symbol Au?',['Silver','Aluminum','Gold','Argon'],2,10000),
mc('What is the capital city of Canada?',['Toronto','Vancouver','Ottawa','Montreal'],2,20000),
mc('Who wrote the novel Frankenstein?',['Mary Shelley','Jane Austen','Emily Brontë','Virginia Woolf'],0,50000),
mc('Which country does this flag represent?',['Ghana','Kenya','Zimbabwe','Malawi'],1,100000,'KE'),
mc('Which scientist is most associated with the uncertainty principle?',['Niels Bohr','Werner Heisenberg','Max Planck','Erwin Schrödinger'],1,250000),
mc('What is the name of the boundary between Earth’s crust and mantle?',['Gutenberg discontinuity','Lehmann discontinuity','Moho discontinuity','Tropopause'],2,1000000)]},
{id:'auction',type:'auction',name:'Christmas Auction',desc:'Three $20 budgets. One festive draft. Build the best Christmas.',theme:'christmas',budget:20,rounds:[
item('Cozy cabin with a fireplace','Location','Snow outside, fire inside, and a whole evening to unwind.',2),
item('Christmas movie marathon','Entertainment','Blankets, snacks, and the holiday classics.',1),
item('Homemade feast','Dinner','Your dream holiday main course and delicious sides.',2),
item('Hot cocoa bar','Drinks','Marshmallows, whipped cream, candy canes and all.',1),
item('Luxury gift basket','Gift','A decadent surprise for your chosen recipient.',2),
item('Ice skating night','Activity','A picturesque rink under twinkling lights.',1),
item('Gingerbread house contest','Activity','A creative team competition, complete with frosting.',1),
item('Festive matching pajamas','Outfit','A perfectly coordinated family photo.',1),
item('Fresh Christmas tree','Decor','A real evergreen with your favorite ornaments.',2),
item('Secret Santa swap','Gift','One thoughtful present for everyone.',1),
item('Warm apple pie','Dessert','Fresh out of the oven, with a scoop of vanilla.',1),
item('Holiday lights tour','Activity','A scenic evening driving past decorated houses.',1),
item('Christmas karaoke','Entertainment','A night of questionable singing and excellent company.',1),
item('Luxury chocolate box','Dessert','A collection of assorted chocolates.',1),
item('Snowy mountain getaway','Location','A winter escape with unforgettable views.',3)]},
{id:'flags',type:'flags',name:'Flag Quest',desc:'Name the country before the other teams can shout it out.',theme:'classic',rounds:[
clue('Easy',100,'Which country does this flag belong to?','France','FR'),clue('Easy',100,'Which country does this flag belong to?','Japan','JP'),clue('Easy',100,'Which country does this flag belong to?','Italy','IT'),clue('Easy',100,'Which country does this flag belong to?','Germany','DE'),clue('Medium',200,'Which country does this flag belong to?','Sweden','SE'),clue('Medium',200,'Which country does this flag belong to?','Vietnam','VN'),clue('Medium',200,'Which country does this flag belong to?','Switzerland','CH'),clue('Medium',200,'Which country does this flag belong to?','Chile','CL'),clue('Hard',300,'Which country does this flag belong to?','Czechia','CZ'),clue('Hard',300,'Which country does this flag belong to?','Kenya','KE'),clue('Hard',300,'Which country does this flag belong to?','South Africa','ZA'),clue('Expert',500,'Which country does this flag belong to?','Nepal','NP')]},
{id:'match',type:'match',name:'Same Wavelength',desc:'Get inside the host’s head and match a secret answer.',theme:'classic',rounds:[
{q:'Name a Christmas movie.',a:'',points:100},{q:'Name a food you could eat every day.',a:'',points:100},{q:'Name a dream vacation destination.',a:'',points:100},{q:'Name a color you associate with Christmas.',a:'',points:100},{q:'Name something you always lose.',a:'',points:100},{q:'Name a song that gets everyone dancing.',a:'',points:100},{q:'Name something that smells amazing.',a:'',points:100},{q:'Name a food you would bring to a family party.',a:'',points:100}]}
];

// Independent hot-seat question sets: no team sees a previous team's questions.
const starterLadder=DEFAULT_GAMES.find(g=>g.id==='ladder');
const oldStarterLadder=JSON.parse(JSON.stringify(starterLadder.rounds));
starterLadder.rounds.forEach(q=>q.team=0);
const ladderPoints=[100,250,500,1000,2500,5000,10000,20000,50000,100000,250000,1000000];
const teamB=[
['How many months are in a year?',['10','11','12','13'],2],
['What color do you get by mixing blue and yellow paint?',['Orange','Green','Purple','Red'],1],
['Which country does this flag represent?',['Italy','France','Ireland','Germany'],0,'IT'],
['Which animal is the tallest living land animal?',['Elephant','Giraffe','Ostrich','Camel'],1],
['Which instrument has black and white keys?',['Violin','Trumpet','Piano','Drum'],2],
['Which country does this flag represent?',['Brazil','Portugal','Argentina','Spain'],0,'BR'],
['What is the chemical symbol for iron?',['Ir','I','Fe','In'],2],
['What is the capital city of Australia?',['Sydney','Canberra','Melbourne','Perth'],1],
['Which author created the character Sherlock Holmes?',['Charles Dickens','Arthur Conan Doyle','Agatha Christie','Oscar Wilde'],1],
['Which country does this flag represent?',['Chile','Cuba','Panama','Puerto Rico'],0,'CL'],
['What is the smallest positive integer divisible by every integer from 1 through 10?',['720','1260','2520','5040'],2],
['Which physicist formulated the exclusion principle that prevents identical fermions from occupying the same quantum state?',['Richard Feynman','Wolfgang Pauli','Paul Dirac','Enrico Fermi'],1]
];
const teamC=[
['How many wheels does a standard bicycle have?',['1','2','3','4'],1],
['Which fruit is traditionally squeezed to make lemonade?',['Orange','Lime','Lemon','Peach'],2],
['Which country does this flag represent?',['Belgium','Germany','Spain','Romania'],1,'DE'],
['Which continent is Egypt primarily located on?',['Asia','Europe','Africa','South America'],2],
['How many sides does a hexagon have?',['5','6','7','8'],1],
['Which country does this flag represent?',['Japan','Taiwan','China','Vietnam'],3,'VN'],
['What is the chemical symbol for potassium?',['P','Pt','K','Po'],2],
['What is the capital city of New Zealand?',['Auckland','Wellington','Queenstown','Christchurch'],1],
['Which artist painted The Starry Night?',['Claude Monet','Pablo Picasso','Vincent van Gogh','Salvador Dalí'],2],
['Which country does this flag represent?',['Slovakia','Czechia','Croatia','Slovenia'],1,'CZ'],
['Which enzyme catalyzes carbon fixation in the Calvin cycle?',['Amylase','ATP synthase','RuBisCO','Catalase'],2],
['Which theorem establishes that no general solution by radicals exists for polynomial equations of degree five or higher?',['Fermat’s little theorem','Abel–Ruffini theorem','Pythagorean theorem','Bayes’ theorem'],1]
];
[teamB,teamC].forEach((set,i)=>set.forEach((r,j)=>starterLadder.rounds.push({...mc(r[0],r[1],r[2],ladderPoints[j],r[3]||''),team:i+1})));
const NAMES={grid:'Jeopardy',survey:'Family Feud',ladder:'Who Wants to Be a Millionaire',auction:'Auction'};
const ORIGINAL_NAMES={grid:'Category Clash',survey:'Survey Showdown',ladder:'Million Point Climb',auction:'Christmas Auction'};
for(const g of DEFAULT_GAMES){if(NAMES[g.type])g.name=NAMES[g.type];}
for(const [type,name] of Object.entries(NAMES))TYPES[type].name=name;
starterLadder.desc='Three hot-seat runs, rising stakes, and four lifelines.';

const prePersonalizedStarterLadder=JSON.parse(JSON.stringify(starterLadder.rounds));
// Previous default bank retained for migrating existing browser saves.
function themeQ(team,step,q,choices,correct){
 const ix=starterLadder.rounds.findIndex((r,i)=>r.team===team&&starterLadder.rounds.slice(0,i).filter(x=>x.team===team).length===step);
 if(ix>=0)starterLadder.rounds[ix]={...mc(q,choices,correct,ladderPoints[step]),team};
}
themeQ(0,0,'Which part of a hard-boiled egg is mashed to make the filling for classic deviled eggs?',['Egg white','Egg yolk','Eggshell','Whole egg'],1);
themeQ(0,1,'What animal is Hello Kitty designed to resemble?',['Rabbit','Puppy','Kitten','Panda'],2);
themeQ(0,3,'In basketball, how many points is a shot from behind the three-point arc worth?',['1','2','3','4'],2);
themeQ(0,4,'All of the following are traditional ingredients in a classic Old Fashioned EXCEPT:',['Whiskey','Sugar','Aromatic bitters','Fresh lime juice'],3);
themeQ(0,6,'Which naturally occurring stimulant is found in coffee and tea?',['Melatonin','Caffeine','Lactose','Creatine'],1);
themeQ(0,8,'Complete this original rhyme: “Words sharp like a steak knife, fishing for some answers in the ocean like a fuckin’…”',['Taxi driver','Skydiver','Deep-sea diver','Sole survivor'],2);
themeQ(0,10,'Which country won the very first FIFA World Cup in 1930?',['Brazil','Italy','Argentina','Uruguay'],3);
themeQ(1,1,'Which company created Hello Kitty?',['Nintendo','Sanrio','Bandai','Pixar'],1);
themeQ(1,3,'How many players are on the field per soccer team at the start of a regulation match?',['9','10','11','12'],2);
themeQ(1,4,'What red seasoning is commonly sprinkled on top of classic deviled eggs?',['Paprika','Cinnamon','Turmeric','Nutmeg'],0);
themeQ(1,6,'Which compound is primarily responsible for the psychoactive effects of cannabis?',['CBD','THC','Vitamin C','Caffeine'],1);
themeQ(1,8,'Complete this original rhyme: “Surrounded by cameras, never lost my composure, they ask for a snapshot, I adjust the…”',['Disclosure','Foreclosure','Exposure','Enclosure'],2);
themeQ(1,9,'Which country does this flag represent?',['Chile','Cuba','Panama','Puerto Rico'],0);
starterLadder.rounds.filter(x=>x.team===1)[9].flag='CL';
themeQ(2,0,'Which color is Hello Kitty’s classic bow most commonly associated with?',['Red','Blue','Green','Purple'],0);
themeQ(2,3,'In American football, how many points is a touchdown worth before any extra-point attempt?',['3','5','6','7'],2);
themeQ(2,4,'Which of these is usually mixed into the yolk filling of deviled eggs?',['Chocolate syrup','Mayonnaise','Maple syrup','Orange juice'],1);
themeQ(2,6,'What is the name for an inactive look-alike treatment sometimes used in clinical research?',['Antibiotic','Placebo','Stimulant','Antihistamine'],1);
themeQ(2,8,'Complete this original rhyme: “Pressure on my shoulders, but my mind is in control, I never quit the game until I reach my…”',['Goal','Pole','Bowl','Stroll'],0);
themeQ(2,9,'What is Hello Kitty’s official full name?',['Kitty White','Kitty Rose','Hello White','Katherine Bow'],0);
TYPES.ladder.colors=['#17275c','#e9ce79'];


// General-knowledge hot-seat edition. Each team has its own twelve-question ladder.
// Original phrasing; broad trivia topics inspired in part by the referenced Sidemen quiz.
const previousStarterLadder=JSON.parse(JSON.stringify(starterLadder.rounds));
const PHOTO_OPTIONS={'':'No photo','portrait-1':'Albert Einstein (child)','portrait-2':'Elizabeth II (child)','portrait-3':'Amelia Earhart (child)'};
const generalKnowledgeSets=[
[
 ['In Finding Nemo, what kind of fish is Nemo?',['Blue tang','Clownfish','Seahorse','Goldfish'],1],
 ['Which part of a hard-boiled egg is mashed for traditional deviled egg filling?',['Eggshell','Egg white','Egg yolk','Whole egg'],2],
 ['What phobia describes an intense fear of spiders?',['Arachnophobia','Claustrophobia','Acrophobia','Nyctophobia'],0],
 ['Identify the country represented by this flag.',['Colombia','Argentina','Portugal','Brazil'],3,'BR'],
 ['In tennis, what is the score after the server wins a point at deuce?',['Match point','Advantage server','Double fault','Love'],1],
 ['Who was the first person to travel into space?',['Neil Armstrong','Alan Shepard','John Glenn','Yuri Gagarin'],3],
 ['All of these are traditional ingredients in an Old Fashioned except which one?',['Fresh lime juice','Whiskey','Sugar','Aromatic bitters'],0],
 ['Who is in this childhood picture?',['Nikola Tesla','Thomas Edison','Albert Einstein','Alexander Graham Bell'],2,'','portrait-1'],
 ['Which modern city was once called Constantinople?',['Athens','Istanbul','Rome','Cairo'],1],
 ['In which novel does the lawyer Atticus Finch appear?',['The Great Gatsby','Of Mice and Men','To Kill a Mockingbird','The Catcher in the Rye'],2],
 ['Which treaty formally ended the war between Germany and the Allied powers after World War I?',['Treaty of Versailles','Treaty of Paris','Treaty of Tordesillas','Treaty of Utrecht'],0],
 ['Which country has the longest coastline in the world?',['Australia','Indonesia','Russia','Canada'],3]
],
[
 ['What is a young goat called?',['Foal','Calf','Lamb','Kid'],3],
 ['Which company created Hello Kitty?',['Sanrio','Nintendo','Disney','Bandai'],0],
 ['Which European nation uses this blue-and-yellow flag?',['Finland','Norway','Sweden','Iceland'],2,'SE'],
 ['Which food is famously long-lasting when kept sealed and dry?',['Fresh milk','Honey','Cooked rice','Butter'],1],
 ['If someone is discombobulated, how are they feeling?',['Confused','Hungry','Furious','Relaxed'],0],
 ['Which country won the first FIFA World Cup in 1930?',['Italy','Brazil','Argentina','Uruguay'],3],
 ['Which of these countries does NOT have a coastline on the Mediterranean Sea?',['Spain','Italy','Portugal','Greece'],2],
 ['Which famous person is shown here as a child?',['Princess Diana','Queen Elizabeth II','Grace Kelly','Queen Victoria'],1,'','portrait-2'],
 ['In Greek mythology, who flew too close to the sun?',['Hercules','Achilles','Odysseus','Icarus'],3],
 ['Abyssinia is a historical name for which present-day country?',['Ethiopia','Egypt','Sudan','Morocco'],0],
 ['Who painted the melting clocks in The Persistence of Memory?',['Pablo Picasso','Salvador Dalí','Claude Monet','René Magritte'],1],
 ['Which present-day country is home to the historic city of Timbuktu?',['Niger','Chad','Mali','Mauritania'],2]
],
[
 ['What is the name of Shrek’s wife?',['Ariel','Fiona','Belle','Rapunzel'],1],
 ['Which stimulant occurs naturally in coffee and tea?',['Nicotine','Melatonin','Caffeine','Creatine'],2],
 ['Which city is the capital of Spain?',['Madrid','Barcelona','Seville','Valencia'],0],
 ['In ten-pin bowling, how many pins are set up at the start of a frame?',['Eight','Nine','Twelve','Ten'],3],
 ['Which river runs through Cairo?',['Nile','Amazon','Tigris','Danube'],0],
 ['Which Canadian city is most closely associated with the rapper Drake?',['Vancouver','Montreal','Calgary','Toronto'],3],
 ['What is the phobia of heights called?',['Agoraphobia','Hydrophobia','Acrophobia','Cynophobia'],2],
 ['Can you identify the future aviation pioneer in this childhood photograph?',['Bessie Coleman','Harriet Quimby','Amelia Earhart','Jacqueline Cochran'],2,'','portrait-3'],
 ['Which country flies the flag pictured here?',['Kenya','South Africa','Zimbabwe','Ghana'],1,'ZA'],
 ['The Titanic wreck lies off the coast of which present-day country?',['Canada','Ireland','United States','Iceland'],0],
 ['Which instrument is used to measure atmospheric pressure?',['Anemometer','Hygrometer','Thermometer','Barometer'],3],
 ['Which is the largest landlocked country in the world by area?',['Mongolia','Kazakhstan','Bolivia','Chad'],1]
]
];
starterLadder.rounds=generalKnowledgeSets.flatMap((set,team)=>set.map(([q,options,correct,flag='',photo=''],step)=>({...mc(q,options,correct,ladderPoints[step],flag),team,...(photo?{photo}:{} )})));
starterLadder.desc='Three unique general-knowledge ladders, a picture round, flags, and four lifelines.';
