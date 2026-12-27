// Common groceries: name | familiar brands (shown instantly, works offline)
const CATALOG = `Apples|
Apple juice|Mott's,Tree Top,Great Value,Juicy Juice,Martinelli's
Applesauce|Mott's,GoGo squeeZ,Musselman's,Great Value
Avocados|
Bacon|Oscar Mayer,Wright,Hormel Black Label,Smithfield,Great Value,Farmland
Bagels|Thomas',Sara Lee,Dave's Killer Bread,Great Value,Lender's
Baking powder|Clabber Girl,Rumford,Great Value
Baking soda|Arm & Hammer,Great Value
Bananas|
Barbecue sauce|Sweet Baby Ray's,Head Country,Kraft,Stubb's,Bull's-Eye,Great Value
Beans|Bush's Best,Ranch Style,Goya,Great Value,Van Camp's
Beef jerky|Jack Link's,Old Trapper,Slim Jim,Great Value
Bell peppers|
Biscuits|Pillsbury,Great Value,Mary B's,Bisquick
Blueberries|
Bologna|Oscar Mayer,Bar-S,Great Value,Gwaltney
Bread|Sunbeam,Nature's Own,Wonder,Sara Lee,Dave's Killer Bread,Pepperidge Farm,Great Value,Bimbo,Arnold,Mrs Baird's,Ezekiel 4:9
Broccoli|
Broth|Swanson,Great Value,College Inn,Pacific Foods
Butter|Land O'Lakes,Kerrygold,Challenge,Country Crock,Great Value,I Can't Believe It's Not Butter
Buttermilk|Borden,Hiland,Great Value
Cake mix|Betty Crocker,Duncan Hines,Pillsbury,Great Value
Candy|Reese's,M&M's,Snickers,Hershey's,Skittles,Kit Kat
Canned corn|Del Monte,Green Giant,Great Value,Libby's
Canned tomatoes|Hunt's,Rotel,Del Monte,Great Value,Red Gold
Carrots|
Celery|
Cereal|Cheerios,Kellogg's,Post,General Mills,Quaker,Malt-O-Meal,Great Value,Cap'n Crunch
Cheese|Kraft,Sargento,Tillamook,Great Value,Velveeta,Borden,Cracker Barrel
Chicken breast|Tyson,Great Value,Foster Farms,Perdue
Chicken nuggets|Tyson,Great Value,Perdue,Banquet
Chili|Hormel,Wolf Brand,Great Value,Stagg
Chips|Lay's,Doritos,Ruffles,Fritos,Cheetos,Tostitos,Pringles,Takis,Great Value
Chocolate milk|Hiland,Fairlife,TruMoo,Nesquik,Great Value
Coffee|Folgers,Maxwell House,Community Coffee,Starbucks,Dunkin',Black Rifle Coffee,Great Value
Coffee creamer|Coffee Mate,International Delight,Great Value,Chobani
Cookies|Oreo,Chips Ahoy!,Pepperidge Farm,Keebler,Great Value,Nutter Butter
Corn|
Corn dogs|State Fair,Foster Farms,Great Value
Cornbread mix|Jiffy,Martha White,Great Value,Krusteaz
Cottage cheese|Daisy,Good Culture,Hiland,Great Value
Crackers|Ritz,Cheez-It,Premium,Goldfish,Club,Triscuit,Great Value
Cream cheese|Philadelphia,Great Value
Cucumbers|
Deli ham|Oscar Mayer,Hillshire Farm,Great Value,Boar's Head
Deli turkey|Oscar Mayer,Hillshire Farm,Great Value,Boar's Head,Butterball
Eggs|Great Value,Eggland's Best,Vital Farms,Cal-Maine
Energy drinks|Monster,Red Bull,Celsius,Alani Nu,Rockstar,Ghost
English muffins|Thomas',Great Value,Bays
Flour|Gold Medal,Pillsbury,King Arthur,Great Value,Shawnee Best
Flour tortillas|Mission,Guerrero,Great Value,Old El Paso
French fries|Ore-Ida,Great Value,Alexia
Frozen dinners|Banquet,Stouffer's,Marie Callender's,Hungry-Man,Lean Cuisine
Frozen pizza|DiGiorno,Red Baron,Totino's,Tombstone,Jack's,Great Value
Frozen vegetables|Birds Eye,Green Giant,Great Value
Fruit snacks|Welch's,Mott's,Great Value,Black Forest
Garlic|
Granola bars|Nature Valley,Quaker Chewy,Clif,Kind,Great Value
Grapes|
Gravy|Pioneer,McCormick,Heinz,Great Value
Green beans|Del Monte,Green Giant,Great Value,Allens
Ground beef|
Ham|Smithfield,Hormel,Great Value,Cook's
Hamburger buns|Sunbeam,Nature's Own,Wonder,Ball Park,Sara Lee,Great Value,Bunny Bread
Hamburger Helper|Betty Crocker,Great Value
Honey|Nature Nate's,Sue Bee,Great Value
Hot dog buns|Sunbeam,Wonder,Ball Park,Nature's Own,Great Value
Hot dogs|Ball Park,Oscar Mayer,Nathan's,Bar-S,Hebrew National,Great Value
Hot sauce|Tabasco,Frank's RedHot,Cholula,Louisiana,Valentina,Texas Pete
Hummus|Sabra,Great Value,Boar's Head
Ice|
Ice cream|Blue Bell,Braum's,Ben & Jerry's,Breyers,Haagen-Dazs,Great Value
Jelly|Smucker's,Welch's,Great Value,Bama
Ketchup|Heinz,Hunt's,Great Value
Lemonade|Simply,Minute Maid,Country Time,Great Value
Lemons|
Lettuce|Dole,Fresh Express,Taylor Farms,Marketside
Limes|
Lunchables|Oscar Mayer
Macaroni and cheese|Kraft,Velveeta,Annie's,Great Value
Maple syrup|Pearl Milling Company,Mrs. Butterworth's,Log Cabin,Great Value
Mayonnaise|Hellmann's,Duke's,Kraft,Miracle Whip,Great Value
Milk|Great Value,Hiland,Fairlife,Borden,Horizon Organic,Lactaid,Silk,Almond Breeze
Mushrooms|
Mustard|French's,Grey Poupon,Heinz,Great Value
Noodles|Maruchan,Nissin,Great Value,Barilla
Nuts|Planters,Blue Diamond,Wonderful,Great Value
Oatmeal|Quaker,Great Value,Bob's Red Mill
Olive oil|Bertolli,Great Value,Pompeian,California Olive Ranch
Onions|
Orange juice|Tropicana,Simply,Minute Maid,Great Value,Florida's Natural
Oranges|
Pancake mix|Pearl Milling Company,Krusteaz,Bisquick,Great Value
Pasta|Barilla,Great Value,Ronzoni,American Beauty
Pasta sauce|Prego,Ragu,Rao's,Classico,Hunt's,Great Value
Peaches|Del Monte,Dole,Great Value
Peanut butter|Jif,Skippy,Peter Pan,Great Value,Smucker's,Reese's
Pepper|McCormick,Great Value
Pickles|Vlasic,Claussen,Mt. Olive,Great Value,Best Maid
Pineapple|Dole,Del Monte,Great Value
Popcorn|Orville Redenbacher's,Act II,SkinnyPop,Smartfood,Great Value
Pork chops|
Potatoes|
Pretzels|Snyder's,Rold Gold,Great Value,Dot's
Protein bars|Quest,Clif,Pure Protein,Kind,Barebells
Protein shakes|Premier Protein,Fairlife,Muscle Milk,Ensure,Equate
Ramen|Maruchan,Nissin,Buldak
Ranch dressing|Hidden Valley,Ken's,Kraft,Great Value
Rice|Uncle Ben's,Mahatma,Minute,Rice-A-Roni,Great Value
Salad dressing|Kraft,Ken's,Hidden Valley,Wish-Bone,Great Value
Salmon|StarKist,Great Value,Bumble Bee
Salsa|Pace,Tostitos,Herdez,On The Border,Great Value
Salt|Morton,Great Value
Sausage|Jimmy Dean,Johnsonville,Hillshire Farm,Eckrich,Great Value,J.C. Potter
Shrimp|Great Value,SeaPak
Shredded cheese|Kraft,Sargento,Great Value,Tillamook
Soda|Coca-Cola,Dr Pepper,Pepsi,Sprite,Mountain Dew,Great Value,A&W
Soup|Campbell's,Progresso,Great Value,Chunky
Sour cream|Daisy,Hiland,Great Value
Soy sauce|Kikkoman,La Choy,Great Value
Spaghetti|Barilla,Great Value,Ronzoni,American Beauty
Spinach|Marketside,Dole,Popeye
Sports drinks|Gatorade,Powerade,BodyArmor,Prime
Steak|
Strawberries|
Sugar|Domino,Imperial Sugar,C&H,Great Value
Sweet potatoes|
Sweet tea|Milo's,Gold Peak,Arizona,Pure Leaf,Red Diamond
Taco seasoning|McCormick,Old El Paso,Great Value,Ortega
Taco shells|Old El Paso,Ortega,Great Value
Tea|Lipton,Luzianne,Bigelow,Great Value
Tomatoes|
Tomato sauce|Hunt's,Contadina,Great Value
Tortilla chips|Tostitos,Mission,On The Border,Santitas,Great Value
Tuna|StarKist,Bumble Bee,Chicken of the Sea,Great Value
Vegetable oil|Crisco,Wesson,Great Value
Waffles|Eggo,Great Value,Kodiak
Water|Ozarka,Dasani,Aquafina,Great Value,Smartwater
Watermelon|
Yogurt|Chobani,Yoplait,Oikos,Dannon,Great Value,Fage
Aluminum foil|Reynolds Wrap,Great Value
Batteries|Duracell,Energizer
Bleach|Clorox,Great Value
Body wash|Dove,Old Spice,Dial,Equate
Cat food|Meow Mix,Friskies,Purina,Fancy Feast
Cat litter|Tidy Cats,Arm & Hammer,Fresh Step,Special Kitty
Deodorant|Old Spice,Degree,Dove,Speed Stick
Dish soap|Dawn,Palmolive,Great Value,Ajax
Dishwasher pods|Cascade,Finish,Great Value
Dog food|Purina,Pedigree,Ol' Roy,Blue Buffalo,Iams
Fabric softener|Downy,Snuggle,Gain
Laundry detergent|Tide,Gain,Arm & Hammer,All,Persil,Great Value
Paper plates|Dixie,Chinet,Great Value
Paper towels|Bounty,Brawny,Sparkle,Great Value
Shampoo|Head & Shoulders,Pantene,Suave,Dove,Garnier
Toilet paper|Charmin,Angel Soft,Cottonelle,Scott,Great Value
Toothpaste|Colgate,Crest,Sensodyne,Arm & Hammer
Trash bags|Glad,Hefty,Great Value
Ziploc bags|Ziploc,Great Value,Hefty`.split('\n').map(l => {
  const [name, brands] = l.split('|');
  return { name, brands: brands ? brands.split(',') : [] };
});

// A few real products (from Open Food Facts) used when there is no connection
const STARTER = {
  'bread|sunbeam': [
    ['0071309045382', 'King Thin Enriched Bread', ''], ['0077633045708', 'Split Top White', ''],
    ['0077633045654', '100% Whole Wheat Bread', ''], ['0077633045050', 'Large Enriched Bread', ''],
    ['0077633043384', 'Thin Enriched Bread', ''], ['0077633044367', 'Round Top Enriched Bread', '']],
  "bread|nature's own": [
    ['0072250037129', '100% Whole Wheat Bread', '20 oz'], ['0072250037068', 'Honey Wheat Bread', '20 oz'],
    ['0072250049191', 'Butterbread', '20 oz'], ['0072250020756', 'Perfectly Crafted Multigrain', '22 oz']],
  "bread|dave's killer bread": [
    ['0013764027053', '21 Whole Grains and Seeds', '27 oz'], ['0013764027039', 'Good Seed Bread', '27 oz'],
    ['0013764027282', 'Powerseed Bread', '25 oz'], ['0013764027121', 'Good Seed Thin-Sliced', '20.5 oz']],
  'bread|sara lee': [
    ['0072945601345', '100% Whole Wheat Bread', '20 oz'], ['0072945601369', 'Honey Wheat Bread', '20 oz']],
  'bread|pepperidge farm': [
    ['0014100085980', 'Whole Grain 15 Grain Bread', '24 oz'], ['0014100074670', 'Farmhouse Sourdough Bread', '24 oz'],
    ['0014100070832', 'Farmhouse Hearty White Bread', '24 oz']],
  'bread|great value': [['0078742366906', '100% Whole Wheat Round Top Bread', '20 oz']],
  'milk|great value': [['0078742351865', 'Whole Milk', '1 gallon'], ['0078742351872', 'Reduced Fat 2% Milk', '']],
  'milk|fairlife': [
    ['0811620020169', 'Whole Ultra-Filtered Milk', '52 fl oz'], ['0856312002771', '2% Reduced Fat Ultra-Filtered Milk', '52 fl oz'],
    ['0856312002757', 'Nonfat Ultra-Filtered Milk', '52 fl oz'], ['0856312002795', 'Chocolate Reduced Fat Milk', '52 fl oz']],
  'milk|silk': [['0025293001497', 'Unsweetened Almond Milk', '64 fl oz']],
  'milk|lactaid': [['0041383090721', '2% Reduced Fat Milk, Lactose Free', '']]
};

// Themes: [name, dark background, dark accent, light background, light accent]
const THEMES = [
  ['Black and electric blue', '#000000', '#1f8fff', '#ffffff', '#0066ff'],
  ['Charcoal and orange', '#22252a', '#ff8a1f', '#f4f4f5', '#c65300'],
  ['Dark green and cream', '#12291e', '#f3e6c4', '#f8f1dd', '#1d5138'],
  ['Navy and gold', '#0b1a38', '#f2c14e', '#f6f3ea', '#14306b'],
  ['Black and crimson', '#0a0506', '#f0354f', '#fff7f7', '#b80f2e'],
  ['Deep purple and lavender', '#221035', '#c9a8ff', '#f3ecff', '#5b249c'],
  ['Slate and teal', '#1d2a33', '#2ed3c3', '#eef3f5', '#00736b'],
  ['Brown and turquoise', '#2b1c14', '#40d6cc', '#f8efe6', '#0a6f6c'],
  ['Gray and hot pink', '#2a2a2d', '#ff5cad', '#ededf0', '#c4146e']
];

// Starter Walmart item numbers: plain item name -> [number, what it is]
const WALMART = {
  'doritos nacho cheese chips': ['433078517', 'Doritos Nacho Cheese Tortilla Chips, Party Size, 14.5 oz'],
  'doritos cool ranch chips': ['749407178', 'Doritos Cool Ranch Tortilla Chips, Party Size, 14.5 oz'],
  'doritos spicy nacho chips': ['816616127', 'Doritos Spicy Nacho Tortilla Chips, 14.5 oz'],
  'doritos spicy sweet chili chips': ['342297749', 'Doritos Spicy Sweet Chili Tortilla Chips, 14.5 oz'],
  bread: ['10315752', 'Great Value White Sandwich Bread, 20 oz'],
  bananas: ['44390948', 'Fresh banana, each'], apples: ['44390958', 'Gala apples, 3 lb bag'], spinach: ['13893738', 'Marketside baby spinach'],
  lettuce: ['34017487', 'Marketside romaine hearts'], 'bell peppers': ['44390945', 'Green bell pepper, each'], onions: ['51259212', 'Yellow onion, each'],
  tomatoes: ['10451313', 'Grape tomatoes, 1 pint'], 'sweet potatoes': ['44390964', 'Sweet potato, each'], avocados: ['44390949', 'Hass avocado, each'],
  carrots: ['10451315', 'Marketside baby carrots, 1 lb'], eggs: ['145051970', 'Great Value large eggs, 12 count']
};

// Brand logos, shown from Open Food Facts' public brand-images collection (not copied here)
const LOGO_BASE = 'https://raw.githubusercontent.com/openfoodfacts/brand-images/4e3823fcd8cfae48a19f8d8ba73b2c1a85089789/xx/';
const LOGOS = {
 // Not in that collection under their own name; full addresses load straight from the site
 "Hiland": "https://hilanddairy.com/wp-content/themes/hiland/images/hilandlogo.png",
 "Fairlife": "https://fairlife.com/wp-content/themes/fairlife/images/logo/fairlife-logo-blue.svg",
 "Lactaid": "https://1000logos.net/wp-content/uploads/2024/07/Lactaid-Logo.png",
 "Horizon Organic": "brands/Horizon.jpg",
 "Almond Breeze": "brands/Blue-diamond.jpg", // made by Blue Diamond
 "Alani Nu": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.alaninu.com&size=256",
 "Angel Soft": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.angelsoft.com&size=256",
 "Ball Park": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/74/Ball_Park_Brand_logo.png/250px-Ball_Park_Brand_logo.png",
 "Barebells": "https://images.openfoodfacts.org/images/products/085/000/042/9093/front_en.233.200.jpg",
 "Bays": "https://images.openfoodfacts.org/images/products/007/105/900/0150/front_en.3.200.jpg",
 "Best Maid": "https://images.openfoodfacts.org/images/products/007/015/219/1819/front_en.3.200.jpg",
 "Bisquick": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Bisquick_Logo.jpg/250px-Bisquick_Logo.jpg",
 "Black Forest": "https://images.openfoodfacts.org/images/products/004/142/074/5836/front_en.4.200.jpg",
 "Black Rifle Coffee": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Black_Rifle_Coffee_Company_logo.png/250px-Black_Rifle_Coffee_Company_logo.png",
 "Blue Bell": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cd/Blue_bell_logo.jpg/250px-Blue_bell_logo.jpg",
 "BodyArmor": "https://images.openfoodfacts.org/images/products/081/011/383/1923/front_en.7.200.jpg",
 "Braum's": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a5/Braum%27s_logo.svg/250px-Braum%27s_logo.svg.png",
 "Brawny": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.brawny.com&size=256",
 "Buldak": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.buldak.com&size=256",
 "Bull's-Eye": "https://upload.wikimedia.org/wikipedia/en/2/2f/Bullseye_bbq_logo.png",
 "Bunny Bread": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.bunnybread.com&size=256",
 "C&H": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.chsugar.com&size=256",
 "Cal-Maine": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Cal-Maine_logo.svg/250px-Cal-Maine_logo.svg.png",
 "California Olive Ranch": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.californiaoliveranch.com&size=256",
 "Cap'n Crunch": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Capcrunch_textlogo.png/250px-Capcrunch_textlogo.png",
 "Challenge": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.challengedairy.com&size=256",
 "Cholula": "https://upload.wikimedia.org/wikipedia/en/f/f3/Cholula_Hot_Sauce_logo.png",
 "Chunky": "brands/Campbells.jpg",
 "Clabber Girl": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.clabbergirl.com&size=256",
 "Classico": "https://images.openfoodfacts.org/images/products/004/112/907/7023/front_en.9.200.jpg",
 "Claussen": "https://thumb.wikimedia.org/wikipedia/en/thumb/6/6f/Claussen_pickles_logo.png/250px-Claussen_pickles_logo.png",
 "Club": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.clubcrackers.com&size=256",
 "Community Coffee": "https://thumb.wikimedia.org/wikipedia/en/thumb/9/91/Community_Coffee.svg/250px-Community_Coffee.svg.png",
 "Cottonelle": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0d/Cottonelle.jpg/250px-Cottonelle.jpg",
 "Country Time": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/c5/CountryTime_logo.png/250px-CountryTime_logo.png",
 "Cracker Barrel": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.crackerbarrelcheese.com&size=256",
 "Crisco": "https://upload.wikimedia.org/wikipedia/en/4/47/Crisco_logo.png",
 "Daisy": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.daisybrand.com&size=256",
 "Dave's Killer Bread": "https://upload.wikimedia.org/wikipedia/en/4/48/Daves_killer_bread.jpg",
 "Dixie": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.dixie.com&size=256",
 "Domino": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Domino_Sugar_logo.svg/250px-Domino_Sugar_logo.svg.png",
 "Dot's": "https://images.openfoodfacts.org/images/products/001/566/500/0821/front_en.8.200.jpg",
 "Duke's": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.dukesmayo.com&size=256",
 "Eckrich": "https://upload.wikimedia.org/wikipedia/en/c/c1/Logo_eckrich.png",
 "Eggland's Best": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.egglandsbest.com&size=256",
 "Ezekiel 4:9": "https://images.openfoodfacts.org/images/products/007/347/200/1233/front_en.76.200.jpg",
 "Fage": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Fage_logo.svg/250px-Fage_logo.svg.png",
 "Farmland": "https://images.openfoodfacts.org/images/products/92050808/front_en.4.200.jpg",
 "Foster Farms": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Current_Foster_Farms_logo.svg/250px-Current_Foster_Farms_logo.svg.png",
 "Frank's RedHot": "https://upload.wikimedia.org/wikipedia/en/8/83/FranksBottleShot1.jpg",
 "Fresh Step": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.freshstep.com&size=256",
 "Ghost": "https://images.openfoodfacts.org/images/products/081/012/852/9518/front_en.13.200.jpg",
 "Gold Peak": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/GoldPeak_logo.jpg/250px-GoldPeak_logo.jpg",
 "Good Culture": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.goodculture.com&size=256",
 "Grey Poupon": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/ea/Grey_poupon_logo.png/250px-Grey_poupon_logo.png",
 "Gwaltney": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.gwaltneyfoods.com&size=256",
 "Head Country": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.headcountry.com&size=256",
 "Hebrew National": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/HebrewNationallogo.png/250px-HebrewNationallogo.png",
 "Hefty": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/4b/Hefty_Logo.svg/250px-Hefty_Logo.svg.png",
 "Herdez": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Herdez_logo.svg/250px-Herdez_logo.svg.png",
 "Hungry-Man": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Swanson_brand_logo.png/250px-Swanson_brand_logo.png",
 "I Can't Believe It's Not Butter": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.icantbelieveitsnotbutter.com&size=256",
 "Imperial Sugar": "https://thumb.wikimedia.org/wikipedia/en/thumb/9/9e/Imperial_Sugar_logo.svg/250px-Imperial_Sugar_logo.svg.png",
 "J.C. Potter": "https://images.openfoodfacts.org/images/products/007/267/400/0891/front_en.4.200.jpg",
 "Jack's": "https://images.openfoodfacts.org/images/products/007/465/339/3932/front_en.4.200.jpg",
 "Jif": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Jif_%28peanut_butter%29_logo.svg/250px-Jif_%28peanut_butter%29_logo.svg.png",
 "Jiffy": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Jiffy_mix_logo%2C_cropped_transparent.png/250px-Jiffy_mix_logo%2C_cropped_transparent.png",
 "Kerrygold": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.kerrygoldusa.com&size=256",
 "King Arthur": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/King_Arthur_Baking_Logo.svg/250px-King_Arthur_Baking_Logo.svg.png",
 "Kodiak": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.kodiakcakes.com&size=256",
 "La Choy": "https://upload.wikimedia.org/wikipedia/en/8/83/La_Choy_logo.png",
 "Lender's": "https://thumb.wikimedia.org/wikipedia/en/thumb/9/98/Lender%27s_Bagels_logo.png/250px-Lender%27s_Bagels_logo.png",
 "Log Cabin": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/07/LogCabinLogo.png/250px-LogCabinLogo.png",
 "Luzianne": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Luzianne_Logo.jpg/250px-Luzianne_Logo.jpg",
 "Mahatma": "https://images.openfoodfacts.org/images/products/001/740/022/3175/front_en.19.200.jpg",
 "Marketside": "https://images.openfoodfacts.org/images/products/019/434/613/5691/front_en.16.200.jpg",
 "Martha White": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.marthawhite.com&size=256",
 "Martinelli's": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.martinellis.com&size=256",
 "Mary B's": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.marybsbiscuits.com&size=256",
 "Milo's": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/e0/Milo%27s_Tea_Company_logo.png/250px-Milo%27s_Tea_Company_logo.png",
 "Minute": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.minuterice.com&size=256",
 "Miracle Whip": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Miraclewhip_brand_logo.png/250px-Miraclewhip_brand_logo.png",
 "Mrs Baird's": "https://images.openfoodfacts.org/images/products/007/087/000/9083/front_en.4.200.jpg",
 "Mrs. Butterworth's": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/06/Mrs._Butterworth%27s_logo.svg/250px-Mrs._Butterworth%27s_logo.svg.png",
 "Nature Nate's": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.naturenates.com&size=256",
 "Nutter Butter": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Nutterbutter_brand_logo.png/250px-Nutterbutter_brand_logo.png",
 "Oikos": "https://images.openfoodfacts.org/images/products/003/663/202/0819/front_en.44.200.jpg",
 "Old Trapper": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.oldtrapper.com&size=256",
 "Pearl Milling Company": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Pearl_milling_co_textlogo.png/250px-Pearl_milling_co_textlogo.png",
 "Peter Pan": "https://thumb.wikimedia.org/wikipedia/en/thumb/3/31/Peter_Pan_%28peanut_butter%29_logo.png/250px-Peter_Pan_%28peanut_butter%29_logo.png",
 "Pioneer": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.pioneerbrand.com&size=256",
 "Pompeian": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.pompeian.com&size=256",
 "Popeye": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.popeyespinach.com&size=256",
 "Post": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Postconsumerbrands_logo.png/250px-Postconsumerbrands_logo.png",
 "Premier Protein": "https://images.openfoodfacts.org/images/products/064/384/371/4125/front_en.3.200.jpg",
 "Premium": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Premium_crackers_logo.png/250px-Premium_crackers_logo.png",
 "Prime": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Logo_Prime_Hydration.svg/250px-Logo_Prime_Hydration.svg.png",
 "Pure Leaf": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.pureleaf.com&size=256",
 "Quest": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Quest_Nutrition_logo.svg/250px-Quest_Nutrition_logo.svg.png",
 "Ranch Style": "https://images.openfoodfacts.org/images/products/004/690/000/2669/front_en.8.200.jpg",
 "Rao's": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Rao%27s_logo.png/250px-Rao%27s_logo.png",
 "Red Bull": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.redbull.com&size=256",
 "Red Diamond": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.reddiamond.com&size=256",
 "Red Gold": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.redgoldtomatoes.com&size=256",
 "Rotel": "https://thumb.wikimedia.org/wikipedia/en/thumb/6/62/Rotel_logo.jpg/250px-Rotel_logo.jpg",
 "Rumford": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.clabbergirl.com&size=256",
 "Santitas": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.santitas.com&size=256",
 "SeaPak": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.seapak.com&size=256",
 "Shawnee Best": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.shawneemilling.com&size=256",
 "Simply": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Simply_Beverages_logo.png/250px-Simply_Beverages_logo.png",
 "SkinnyPop": "https://thumb.wikimedia.org/wikipedia/en/thumb/3/30/Skinny-pop-logo%402x.png/250px-Skinny-pop-logo%402x.png",
 "Smartfood": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.smartfood.com&size=256",
 "Smartwater": "https://1000logos.net/wp-content/uploads/2024/12/Smartwater-Logo.png",
 "Sparkle": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.sparkletowels.com&size=256",
 "Stagg": "https://1000logos.net/wp-content/uploads/2024/02/Stagg-Chili-logo.png",
 "State Fair": "https://images.openfoodfacts.org/images/products/007/106/800/0257/front_en.4.200.jpg",
 "Sue Bee": "https://images.openfoodfacts.org/images/products/01870533/front_en.5.200.jpg",
 "Takis": "https://thumb.wikimedia.org/wikipedia/en/thumb/8/82/Takis_logo.png/250px-Takis_logo.png",
 "Taylor Farms": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/ec/Taylor_Farms_logo.png/250px-Taylor_Farms_logo.png",
 "Texas Pete": "https://1000logos.net/wp-content/uploads/2026/12/Texas-Pete-Logo.png",
 "Tombstone": "https://thumb.wikimedia.org/wikipedia/en/thumb/f/fd/Tombstone_pizza_logo.png/250px-Tombstone_pizza_logo.png",
 "Triscuit": "https://images.openfoodfacts.org/images/products/004/400/005/0986/front_en.63.200.jpg",
 "TruMoo": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.trumoo.com&size=256",
 "Valentina": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/40/Valentina_%28hot_sauce%29_logo.svg/250px-Valentina_%28hot_sauce%29_logo.svg.png",
 "Van Camp's": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.vancamps.com&size=256",
 "Vital Farms": "https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.vitalfarms.com&size=256",
 "Wesson": "https://thumb.wikimedia.org/wikipedia/en/thumb/9/99/Wesson_Oil_Logo.png/250px-Wesson_Oil_Logo.png",
 "Wolf Brand": "https://images.openfoodfacts.org/images/products/001/490/001/2209/front_en.7.200.jpg",
 "Wonderful": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/The_Wonderful_Company_logo.png/250px-The_Wonderful_Company_logo.png",
 "Wright": "https://upload.wikimedia.org/wikipedia/en/a/a8/Wright_Brand_Foods_logo.png",
 "A&W": "brands/AW.jpg",
 "Act II": "brands/Act-ii.jpg",
 "Ajax": "brands/Ajax.jpg",
 "Alexia": "brands/Alexia.jpg",
 "All": "brands/All.jpg",
 "Allens": "brands/Allens.jpg",
 "American Beauty": "brands/American-Beauty.jpg",
 "Annie's": "brands/Annies.jpg",
 "Aquafina": "brands/Aquafina.jpg",
 "Arizona": "brands/Arizona.jpg",
 "Arm & Hammer": "brands/Arm-Hammer.jpg",
 "Arnold": "brands/Arnold.jpg",
 "Bama": "stores/bama.png",
 "Banquet": "brands/Banquet.jpg",
 "Bar-S": "brands/Bar-S-Foods-Co.jpg",
 "Barilla": "brands/Barilla.svg",
 "Ben & Jerry's": "brands/Ben-Jerrys.jpg",
 "Bertolli": "brands/Bertolli.jpg",
 "Betty Crocker": "brands/Betty-Crocker.jpg",
 "Bigelow": "brands/Bigelow.jpg",
 "Bimbo": "brands/Bimbo.jpg",
 "Birds Eye": "brands/Birds-Eye.jpg",
 "Blue Buffalo": "brands/Blue-Buffalo.jpg",
 "Blue Diamond": "brands/Blue-diamond.jpg",
 "Boar's Head": "brands/Boars-head.jpg",
 "Bob's Red Mill": "brands/Bobs-Red-Mill.jpg",
 "Borden": "brands/Borden.svg",
 "Bounty": "brands/Bounty-towels.jpg",
 "Breyers": "brands/Breyers.jpg",
 "Bumble Bee": "brands/Bumble-Bee.jpg",
 "Bush's Best": "brands/Bushs-best.jpg",
 "Butterball": "brands/Butterball.jpg",
 "Campbell's": "brands/Campbells.jpg",
 "Cascade": "brands/Cascade.jpg",
 "Celsius": "brands/Celsius-Energy-Drink.png",
 "Charmin": "brands/Charmin.jpg",
 "Cheerios": "brands/Cheerios.jpg",
 "Cheetos": "brands/Cheetos.svg",
 "Cheez-It": "brands/Cheez-It.jpg",
 "Chicken of the Sea": "brands/Chicken-of-the-Sea.jpg",
 "Chips Ahoy!": "brands/Chips-Ahoy.jpg",
 "Chobani": "brands/Chobani.svg",
 "Clif": "brands/Clif-Bar.jpg",
 "Clorox": "brands/Clorox.jpg",
 "Coca-Cola": "brands/Coca-Cola.svg",
 "Coffee Mate": "brands/Coffee-Mate.jpg",
 "Colgate": "brands/Colgate.jpg",
 "College Inn": "brands/College-Inn.jpg",
 "Contadina": "brands/Contadina.jpg",
 "Country Crock": "brands/Country-Crock.jpg",
 "Crest": "brands/Crest.jpg",
 "Dannon": "brands/Dannon.jpg",
 "Dasani": "brands/Dasani.svg",
 "Dawn": "brands/Dawn.jpg",
 "Degree": "brands/Degree.jpg",
 "Del Monte": "brands/Del-Monte.svg",
 "DiGiorno": "brands/Digiorno.jpg",
 "Dial": "brands/Dial.jpg",
 "Dole": "brands/Dole.jpg",
 "Doritos": "brands/Doritos.jpg",
 "Dove": "brands/Dove.jpg",
 "Downy": "brands/Downy.jpg",
 "Dr Pepper": "brands/Dr-Pepper.jpg",
 "Duncan Hines": "brands/Duncan-Hines.jpg",
 "Dunkin'": "brands/Dunkin'.svg",
 "Duracell": "brands/Duracell.jpg",
 "Eggo": "brands/Eggo.jpg",
 "Energizer": "brands/Energizer.jpg",
 "Ensure": "brands/Ensure.jpg",
 "Equate": "brands/Equate.jpg",
 "Fancy Feast": "brands/Fancy-Feast.jpg",
 "Finish": "brands/Finish.jpg",
 "Florida's Natural": "brands/Floridas-Natural.jpg",
 "Folgers": "brands/Folgers.jpg",
 "French's": "brands/Frenchs.jpg",
 "Fresh Express": "brands/Fresh-express.jpg",
 "Friskies": "brands/Friskies.jpg",
 "Fritos": "brands/Fritos.jpg",
 "Gain": "brands/Gain.jpg",
 "Garnier": "brands/Garnier.jpg",
 "Gatorade": "brands/Gatorade.jpg",
 "General Mills": "brands/General Mills.svg",
 "Glad": "brands/Glad.svg",
 "GoGo squeeZ": "brands/Gogo-Squeez.jpg",
 "Gold Medal": "brands/Gold-Medal.jpg",
 "Goldfish": "brands/Goldfish.jpg",
 "Goya": "brands/Goya.jpg",
 "Great Value": "brands/Great-Value.jpg",
 "Green Giant": "brands/Green-Giant.jpg",
 "Guerrero": "brands/Guerrero.jpg",
 "Haagen-Dazs": "brands/Häagen-Dazs.svg",
 "Head & Shoulders": "brands/Head-Shoulders.jpg",
 "Heinz": "brands/Heinz.svg",
 "Hellmann's": "brands/Hellmanns.jpg",
 "Hershey's": "brands/Hersheys.jpg",
 "Hidden Valley": "brands/Hidden-valley.jpg",
 "Hillshire Farm": "brands/Hillshire-Farm.jpg",
 "Hormel": "brands/Hormel.jpg",
 "Hormel Black Label": "brands/Hormel.jpg",
 "Hunt's": "brands/Hunts.jpg",
 "Iams": "brands/Iams.jpg",
 "International Delight": "brands/International-Delight.jpg",
 "Jack Link's": "brands/Jack-Links.jpg",
 "Jimmy Dean": "brands/Jimmy-Dean.jpg",
 "Johnsonville": "brands/Johnsonville.jpg",
 "Juicy Juice": "brands/Juicy-Juice.jpg",
 "Keebler": "brands/Keebler.jpg",
 "Kellogg's": "brands/Kellogg's.svg",
 "Ken's": "brands/Kens-Steak-House.jpg",
 "Kikkoman": "brands/Kikkoman.svg",
 "Kind": "brands/Kind-Healthy-Snacks.jpg",
 "Kit Kat": "brands/Kit-Kat.jpg",
 "Kraft": "brands/Kraft.jpg",
 "Krusteaz": "brands/Krusteaz.jpg",
 "Land O'Lakes": "brands/Land-OLakes.jpg",
 "Lay's": "brands/Lays.jpg",
 "Lean Cuisine": "brands/Lean-Cuisine.jpg",
 "Libby's": "brands/Libbys.svg",
 "Lipton": "brands/Lipton.jpg",
 "Louisiana": "brands/Louisiana.jpg",
 "M&M's": "brands/MMs.jpg",
 "Malt-O-Meal": "brands/Malt-o-Meal.jpg",
 "Marie Callender's": "brands/Marie-Callenders.jpg",
 "Maruchan": "brands/Maruchan.jpg",
 "Maxwell House": "brands/Maxwell-House.jpg",
 "McCormick": "brands/McCormick.svg",
 "Meow Mix": "brands/Meow-Mix.jpg",
 "Minute Maid": "brands/Minute-Maid.svg",
 "Mission": "brands/Mission-foods.jpg",
 "Monster": "brands/Monster-Energy.jpg",
 "Morton": "brands/Morton.jpg",
 "Mott's": "brands/Motts.jpg",
 "Mountain Dew": "brands/Mountain-Dew.svg",
 "Mt. Olive": "brands/Mt.-Olive.jpg",
 "Muscle Milk": "brands/Muscle-Milk.jpg",
 "Musselman's": "brands/Musselmans.jpg",
 "Nathan's": "stores/nathans.png",
 "Nature Valley": "brands/Nature-Valley.jpg",
 "Nature's Own": "brands/Natures-Own.jpg",
 "Nesquik": "brands/Nesquik.jpg",
 "Nissin": "brands/Nissin.svg",
 "Old El Paso": "brands/Old-El-Paso.jpg",
 "Old Spice": "brands/Old-Spice.jpg",
 "On The Border": "stores/on-the-border.png",
 "Ore-Ida": "brands/Ore-Ida.jpg",
 "Oreo": "brands/Oreo.jpg",
 "Ortega": "brands/Ortega.jpg",
 "Orville Redenbacher's": "brands/Orville-Redenbachers.jpg",
 "Oscar Mayer": "brands/Oscar-Mayer.svg",
 "Ozarka": "brands/Ozarka-Post-2022.png",
 "Pace": "brands/Pace.jpg",
 "Pacific Foods": "brands/Pacific-Natural-Foods.jpg",
 "Palmolive": "brands/Palmolive.jpg",
 "Pantene": "brands/Pantene.jpg",
 "Pedigree": "brands/Pedigree.jpg",
 "Pepperidge Farm": "brands/Pepperidge-Farm.jpg",
 "Pepsi": "brands/Pepsi.svg",
 "Perdue": "brands/Perdue.jpg",
 "Persil": "brands/Persil.jpg",
 "Philadelphia": "brands/Philadelphia.jpg",
 "Pillsbury": "brands/Pillsbury.jpg",
 "Planters": "brands/Planters.jpg",
 "Powerade": "brands/Powerade.jpg",
 "Prego": "brands/Prego.jpg",
 "Pringles": "brands/Pringles.jpg",
 "Progresso": "brands/Progresso.jpg",
 "Pure Protein": "brands/Pure-Protein.jpg",
 "Purina": "brands/Purina.svg",
 "Quaker": "brands/Quaker.jpg",
 "Quaker Chewy": "brands/Quaker.jpg",
 "Ragu": "brands/Ragú.svg",
 "Red Baron": "brands/Red-Baron.jpg",
 "Reese's": "brands/Reeses.jpg",
 "Reynolds Wrap": "brands/Reynolds.jpg",
 "Rice-A-Roni": "brands/Rice-A-Roni-Pasta-Roni.jpg",
 "Ritz": "brands/Ritz.jpg",
 "Rockstar": "brands/Rockstar.jpg",
 "Rold Gold": "brands/Rold-Gold.jpg",
 "Ronzoni": "brands/Ronzoni.jpg",
 "Ruffles": "brands/Ruffles.jpg",
 "Sabra": "brands/Sabra.jpg",
 "Sara Lee": "brands/Sara-Lee.svg",
 "Sargento": "brands/Sargento.jpg",
 "Scott": "brands/Scott-bath-tissue.jpg",
 "Sensodyne": "brands/Sensodyne.jpg",
 "Silk": "brands/Silk.jpg",
 "Skippy": "brands/Skippy.jpg",
 "Skittles": "brands/Skittles.jpg",
 "Slim Jim": "brands/Slim-Jim.jpg",
 "Smithfield": "brands/Smithfield.jpg",
 "Smucker's": "brands/Smuckers.svg",
 "Snickers": "brands/Snickers.jpg",
 "Snuggle": "brands/Snuggle.jpg",
 "Snyder's": "brands/Snyders-of-Hanover.jpg",
 "Speed Stick": "brands/Speed-Stick.jpg",
 "Sprite": "brands/Sprite.jpg",
 "StarKist": "brands/Starkist.jpg",
 "Starbucks": "brands/Starbucks.svg",
 "Stouffer's": "brands/Stouffers.jpg",
 "Suave": "brands/Suave.jpg",
 "Sunbeam": "brands/Sunbeam.jpg",
 "Swanson": "brands/Swanson.jpg",
 "Sweet Baby Ray's": "brands/Sweet-Baby-Rays.jpg",
 "Tabasco": "brands/Tabasco.jpg",
 "Thomas'": "brands/Thomas.jpg",
 "Tide": "brands/Tide.jpg",
 "Tidy Cats": "brands/Tidy-Cats.jpg",
 "Tillamook": "brands/Tillamook.jpg",
 "Tostitos": "brands/Tostitos.jpg",
 "Totino's": "brands/Totinos.svg",
 "Tree Top": "brands/Tree-Top-2018.svg",
 "Tropicana": "brands/Tropicana.jpg",
 "Tyson": "brands/Tyson.png",
 "Uncle Ben's": "brands/Unclebens.svg",
 "Velveeta": "brands/Velveeta.jpg",
 "Vlasic": "brands/Vlasic.jpg",
 "Welch's": "brands/Welchs.jpg",
 "Wish-Bone": "brands/Wish-Bone.jpg",
 "Wonder": "brands/Wonder.jpg",
 "Yoplait": "brands/Yoplait.jpg",
 "Ziploc": "brands/Ziploc.jpg"
};

// Walmart item number -> [name, picture address on Walmart's own site]
const WMINFO = {
  433078517: ['Doritos Nacho Cheese Tortilla Chips, Party Size, 14.5 oz', 'https://i5.walmartimages.com/seo/Doritos-Nacho-Cheese-Tortilla-Snack-Chips-Party-Size-14-5-Ounce-Bag_e5f41929-fd15-43ec-bf70-fe0b4a554257.910461210dd12b19bad6d943cb5a8fac.jpeg'],
  749407178: ['Doritos Cool Ranch Tortilla Chips, Party Size, 14.5 oz', 'https://i5.walmartimages.com/seo/Doritos-Cool-Ranch-Flavored-Tortilla-Chips-Party-Size-14-05-oz-Bag_8ad01054-752a-46de-8c40-e2464df7501d.e3726043908a5d50f87291da69cd6b75.png'],
  816616127: ['Doritos Spicy Nacho Tortilla Chips, 14.5 oz', 'https://i5.walmartimages.com/seo/Doritos-Spicy-Nacho-Tortilla-Snack-Chips-14-5-Ounce-Bag_dfa62a1a-ad61-4fb0-ba82-9fa5406ca9dc.8357761b9a6ecd901c0f1942e5d67c78.jpeg'],
  342297749: ['Doritos Spicy Sweet Chili Tortilla Chips, 14.5 oz', 'https://i5.walmartimages.com/seo/Doritos-Spicy-Sweet-Chili-Flavored-Tortilla-Chips-Party-Size-14-5-oz-Bag_e2170ecf-6123-4a3e-a1e3-c2439d757fab.be945da84287e3db477e59bc8f2b8b9e.jpeg'],
  10315752: ['Great Value White Sandwich Bread, 20 oz', 'https://i5.walmartimages.com/seo/Great-Value-White-Sandwich-Bread-20-oz_b61644ef-cf31-438a-a445-30eb615b8e7b.ab3a9171e3107e8f706412c54fb1a4d4.jpeg']
};

// Common kinds for popular brands: "item|brand" -> kinds, shown first on the brand page
const KINDS = Object.fromEntries(`Chips|Doritos: Nacho Cheese; Cool Ranch; Spicy Nacho; Spicy Sweet Chili; Flamin' Hot Nacho; Flamin' Hot Cool Ranch
Chips|Lay's: Classic; Barbecue; Sour Cream & Onion; Cheddar & Sour Cream; Salt & Vinegar; Limón; Wavy Original; Kettle Cooked Original
Chips|Ruffles: Original; Cheddar & Sour Cream; Sour Cream & Onion; Queso; Flamin' Hot
Chips|Cheetos: Crunchy; Puffs; Crunchy Flamin' Hot; Flamin' Hot Limón; Cheddar Jalapeño
Chips|Fritos: Original; Scoops; Chili Cheese; Honey BBQ Flavor Twists
Chips|Tostitos: Scoops; Original Restaurant Style; Hint of Lime; Cantina Thin
Chips|Pringles: Original; Sour Cream & Onion; Cheddar Cheese; BBQ; Pizza; Ranch
Chips|Great Value: Original; Wavy; Barbecue; Sour Cream & Onion
Chips|Takis: Fuego; Nitro; Blue Heat; Intense Nacho
Tortilla Chips|Tostitos: Scoops; Original Restaurant Style; Hint of Lime; Cantina Thin
Soda|Coca-Cola: Original; Zero Sugar; Diet; Cherry; Vanilla; Caffeine Free
Soda|Dr Pepper: Original; Zero Sugar; Diet; Cherry; Cream Soda; Strawberries & Cream
Soda|Pepsi: Original; Zero Sugar; Diet; Wild Cherry
Soda|Mountain Dew: Original; Zero Sugar; Diet; Code Red; Baja Blast; Voltage
Soda|Sprite: Original; Zero Sugar; Cherry
Soda|A&W: Root Beer; Zero Sugar Root Beer; Cream Soda
Milk|Great Value: Whole; 2% Reduced Fat; 1% Low Fat; Fat Free; Chocolate
Milk|Hiland: Whole; 2% Reduced Fat; 1% Low Fat; Fat Free; Chocolate
Milk|Fairlife: Whole; 2% Reduced Fat; Fat Free; Chocolate
Milk|Borden: Whole; 2% Reduced Fat; 1% Low Fat; Fat Free; Chocolate
Milk|Lactaid: Whole; 2% Reduced Fat; 1% Low Fat; Fat Free
Milk|Silk: Unsweetened Almond; Vanilla Almond; Original Soy; Oat
Milk|Almond Breeze: Unsweetened Original; Unsweetened Vanilla; Original; Vanilla
Bread|Great Value: White Sandwich; White Round Top; 100% Whole Wheat; Wheat; Honey Wheat; Italian
Bread|Nature's Own: Honey Wheat; Butterbread; 100% Whole Wheat; Whitewheat; Thick Sliced White; Brioche Style
Bread|Wonder: Classic White; Whole Wheat; Giant White
Bread|Sara Lee: Artesano Bakery; Honey Wheat; 100% Whole Wheat; Butter Bread
Bread|Dave's Killer Bread: 21 Whole Grains and Seeds; Good Seed; White Done Right; Powerseed
Cereal|Cheerios: Original; Honey Nut; Multi Grain; Apple Cinnamon; Frosted
Cereal|Kellogg's: Frosted Flakes; Froot Loops; Raisin Bran; Rice Krispies; Corn Flakes; Corn Pops; Apple Jacks; Special K
Cereal|Post: Honey Bunches of Oats; Fruity Pebbles; Cocoa Pebbles; Great Grains; Grape-Nuts; Honeycomb
Cereal|General Mills: Cinnamon Toast Crunch; Lucky Charms; Cocoa Puffs; Trix; Chex; Golden Grahams; Reese's Puffs
Cereal|Cap'n Crunch: Original; Crunch Berries; Peanut Butter Crunch
Cookies|Oreo: Original; Double Stuf; Golden; Mint; Thins
Cookies|Chips Ahoy!: Original; Chewy; Chunky
Peanut Butter|Jif: Creamy; Extra Crunchy; Natural Creamy; Reduced Fat Creamy
Peanut Butter|Skippy: Creamy; Super Chunk; Natural Creamy
Peanut Butter|Peter Pan: Creamy; Crunchy; Honey Roast
Coffee|Folgers: Classic Roast; Black Silk; Breakfast Blend; Colombian; Decaf Classic Roast
Coffee|Maxwell House: Original Roast; House Blend; Master Blend; Dark Roast
Coffee|Starbucks: Pike Place Roast; Breakfast Blend; French Roast; Veranda Blend; House Blend
Coffee|Community Coffee: Breakfast Blend; Dark Roast; Café Special
Coffee|Dunkin': Original Blend; Dunkin' Midnight; French Vanilla
Coffee Creamer|Coffee Mate: Original; French Vanilla; Hazelnut; Italian Sweet Crème
Coffee Creamer|International Delight: French Vanilla; Hazelnut; Caramel Macchiato; Sweet & Creamy
Energy Drinks|Monster: Original; Zero Ultra; Lo-Carb; Ultra Paradise; Mango Loco
Energy Drinks|Red Bull: Original; Sugar Free; Zero
Sports Drinks|Gatorade: Fruit Punch; Lemon-Lime; Cool Blue; Orange; Glacier Freeze; Zero
Sports Drinks|Powerade: Mountain Berry Blast; Fruit Punch; Grape; Zero
Ice Cream|Blue Bell: Homemade Vanilla; Cookies 'n Cream; Dutch Chocolate; The Great Divide; Buttered Pecan; Moo-llennium Crunch
Ice Cream|Braum's: Vanilla; Chocolate; Butter Pecan; Cookies & Cream
Frozen Pizza|DiGiorno: Pepperoni; Supreme; Four Cheese; Three Meat
Frozen Pizza|Red Baron: Pepperoni; Supreme; Four Cheese; Four Meat
Frozen Pizza|Totino's: Pepperoni; Combination; Cheese; Triple Meat
Cheese|Kraft: American Singles; Sharp Cheddar; Colby Jack; Mozzarella; Parmesan
Shredded Cheese|Great Value: Fiesta Blend; Sharp Cheddar; Mozzarella; Colby & Monterey Jack; Mild Cheddar
Shredded Cheese|Kraft: Mexican Style Four Cheese; Sharp Cheddar; Mozzarella; Mild Cheddar; Triple Cheddar
Eggs|Great Value: Large White, 12 ct; Large White, 18 ct; Large White, 60 ct; Cage Free Large Brown, 12 ct
Butter|Land O'Lakes: Salted; Unsalted; Spreadable
Butter|Great Value: Salted; Unsalted
Soup|Campbell's: Chicken Noodle; Tomato; Cream of Chicken; Cream of Mushroom; Vegetable Beef
Soup|Progresso: Chicken Noodle; Creamy Tomato with Basil; Broccoli Cheese; Beef Pot Roast
Pasta Sauce|Prego: Traditional; Meat; Three Cheese; Alfredo
Pasta Sauce|Ragu: Traditional; Meat; Chunky Garden; Classic Alfredo
Ramen|Maruchan: Chicken; Beef; Shrimp; Creamy Chicken; Roast Chicken
Macaroni and Cheese|Kraft: Original; Thick 'n Creamy; Three Cheese; Easy Mac; Deluxe
Macaroni and Cheese|Velveeta: Shells & Cheese Original; Shells & Cheese 2% Milk; Bacon
Crackers|Ritz: Original; Toasted Chips; Garlic Butter
Crackers|Cheez-It: Original; White Cheddar; Extra Toasty; Hot & Spicy
Candy|Reese's: Peanut Butter Cups; Pieces; Miniatures; Big Cup
Candy|M&M's: Milk Chocolate; Peanut; Peanut Butter; Caramel`.split('\n').map(l => { const i = l.indexOf(': '); return [l.slice(0, i).toLowerCase(), l.slice(i + 2).split('; ')]; }));

// Great Value products from Walmart: item number | name | picture file
const GREAT_VALUE = { chips: `686470097|Original Potato Chips Party Size, 13 oz|Great-Value-Party-Size-Original-Potato-Chips-13oz-bag_d5231673-093a-47f1-98f7-5731873bc62d.dac2c0b6183147f386ec462b3b6bbcbe.jpeg
48209328|Original Potato Chips, 8 oz|Great-Value-Original-Salted-Crunchy-Potato-Chips-8-oz_53e01001-b0ac-47c2-98d8-3a93176a7b8f.925a74e1dd32ffe5c177fbd62f0bbc92.jpeg
768919255|Wavy Potato Chips Party Size, 13 oz|Great-Value-Party-Size-Original-Wavy-Potato-Chips-13-oz_b5c11579-2eae-4b0b-96af-3fb6e3a50e4f.9aaa7a2fd39b189e0dc4a3129f5fc513.jpeg
213154147|Wavy Potato Chips, 7.75 oz|Great-Value-Wavy-Original-Potato-Chips-7-75-oz_7a0355c0-9dc2-495d-b628-1e3396cd393e.f0b2b7d5bb00c3ca398114e79ae95928.jpeg
892923126|Lightly Salted Wavy Potato Chips Party Size, 13 oz|Great-Value-Wavy-Lightly-Salted-Original-Potato-Chips-13-oz_cb066e07-aefc-4378-acad-578a1fa38c60.2aca4c8571bc5283d1b66205899232a7.jpeg
176493421|Ripple Potato Chips Party Size, 13.5 oz|Great-Value-Original-Rippled-Potato-Chips-Party-Size-13-5-oz_723c285a-a155-4630-9f4f-508dd14305b0.f878d53c6c7c22c96ebb8fe072bcbb02.jpeg
48274448|Ripple Potato Chips, 8 oz|Great-Value-Rippled-Original-Potato-Chips-8-oz_9fba9d1f-580c-4a50-9f00-11ae0071e08f.fdffe251dc4637742fb315c4a8ca93db.jpeg
114419314|Cheddar and Sour Cream Ripple Potato Chips Party Size, 12.5 oz|Great-Value-Cheddar-Sour-Cream-Potato-Chips-Party-Size-13-oz_307d1bb3-5a8c-4117-b279-903bae2ec06a.e74d8eaf4ba0f73528acb53fbe171f64.jpeg
50003596|Cheddar and Sour Cream Ripple Potato Chips, 8 oz|Great-Value-Rippled-Cheddar-Sour-Cream-Potato-Chips-8-oz-Bag_b688bff0-7240-41c9-a5d5-66ba31377734.087123bbd70eccabc84c37af6e115ece.jpeg
48274450|Queso Ripple Potato Chips, 8 oz|Great-Value-Queso-Potato-Chips-8-oz_18f31c6c-8d64-4ae8-9046-6f9afa1f5f6b.8a5cd76b2c73b945c0d9278f61ec427e.jpeg
597964523|Barbecue Potato Chips Party Size, 12.5 oz|Great-Value-Barbecue-Potato-Chips-Party-Size-12-5-oz-Bag_e0ec24ad-d882-4503-948a-f3cf40eda5fa.6a7cadd0927ea13f2ce76c007bd85870.jpeg
809434515|Barbecue Potato Chips, 7.75 oz|Great-Value-Barbecue-Flavored-Potato-Chips-7-75-oz_09f93100-37c5-40f4-8585-203f5a6be320.17afec03bd078e38fc5681d4d470e987.jpeg
654238916|Sour Cream and Onion Potato Chips Party Size, 12.5 oz|Great-Value-Sour-Cream-Onion-Flavored-Potato-Chips-Party-Size-12-5-oz_22edab0c-d539-453c-963d-6cdf8c3ac262.fe13181167873201355d5c0cf26b8cd6.jpeg
334454839|Sour Cream and Onion Potato Chips, 7.75 oz|Great-Value-Sour-Cream-Onion-Flavored-Potato-Chips-7-75-oz-Bag_5d7a2c50-6ba5-4edb-b16e-17dd4500ba31.3a4d12cae8506afacea08de1576a5614.jpeg
426360818|Salt and Vinegar Potato Chips, 7.75 oz|Great-Value-Salt-Vinegar-Potato-Chips-7-75-oz-Bag_b137689d-4e07-43f1-bfea-e033705d0ea7.8ec160ba00676499bc935b2605ecaade.jpeg
14670119850|Chile Limon Potato Chips, 8 oz|Great-Value-Chile-Limon-Flavored-Flat-Potato-Chips-8oz_66ea5213-05fc-4df5-8c66-ecf1c9ba1b81.8f44b7d382d0ec1716468b836e50a3a5.jpeg
14697470822|Chile Adobo Potato Chips, 8 oz|Great-Value-Chile-Adobo-Flavored-Flat-Potato-Chips-8oz_d456d110-6a4f-4739-a444-b05faccdefc0.78ca3e6d015b09d0fe1afe7869cbb2fa.jpeg
35868969|Kettle Cooked Original Potato Chips, 8 oz|Great-Value-Kettle-Cooked-Original-Potato-Chips-8-oz-Bag_31284262-94c5-4084-a8da-c9e72265d6de.5d964ccfb2334b84aa15f3140e10a7e6.jpeg
35868954|Kettle Cooked Spicy Jalapeno Potato Chips, 8 oz|Great-Value-Kettle-Cooked-Spicy-Jalapeno-Potato-Chips-8-oz-Bag_311cec56-23eb-4e1a-8ac1-f09792bd4085.ddc4c225bfba3421e8e123bbda8172c0.jpeg
20115255514|Nacho Cheese Tortilla Chips, 9.75 oz|Great-Value-Nacho-Cheese-Tortilla-Chips-9-75-oz-Bag_8fdc06c1-5cf5-4871-8f91-132ea08279d9.388fb9b60d285c3bed96a008737b06ea.jpeg
20128156236|Glacier Ranch Tortilla Chips, 9.75 oz|Great-Value-Glacier-Ranch-Tortilla-Chips-9-75-oz-Bag_9701a9df-c805-4ff7-8b51-65ce58260f23.0712614566f791909f579683209f1868.jpeg
18923266792|Spicy Nacho Cheese Tortilla Chips, 9.75 oz|Great-Value-Spicy-Nacho-Tortilla-Chips_179e1a7a-c70c-410f-a69c-e9a78a73becc.6be7f6bf94dc7bc2cfca444e36fca47b.jpeg
12335104|Restaurant Style Tortilla Chips, 13 oz|Great-Value-Restaurant-Style-White-Corn-Tortilla-Chips-13-oz_142621ef-bb66-48a9-bb2d-7d5add030bac.7063475330e4c477974b52bef043b6be.jpeg
50003598|Lightly Salted Restaurant Style Tortilla Chips, 13 oz|Great-Value-Restaurant-Style-Lightly-Salted-White-Corn-Tortilla-Chips-13-oz-Bag_6c0c3e90-b912-428d-a386-85becd87bee0.2f637b1c27b848087be480d6c0a200b9.jpeg
835593418|Thin and Crispy Cantina Style Tortilla Chips, 13 oz|Great-Value-Thin-Crispy-Cantina-Style-Tortilla-Chips-13-oz-Bag_37f23f59-585d-4334-b5c1-6d02bac77d64.7b9d62ee116d647b1504ca96dad5de06.jpeg
486203982|Bite Size Tortilla Chips Party Size, 18 oz|Great-Value-Bite-Size-Tortilla-Chips-Party-Size-18-oz-Bag_97712871-d5dd-4b75-beef-ee7008118a4d.bf022c38595a318a24ba10f4b53a5dfb.jpeg
12329756|Bite Size Tortilla Chips, 13 oz|Great-Value-Bite-Size-Tortilla-Chips-13-oz-Bag_a24a2c2f-f942-4d64-a791-b1e4902daad3.ce4cfa5109529999a977e69f89039cf1.jpeg
31955541|Bowlz Tortilla Chips, 10 oz|Great-Value-Bowlz-Tortilla-Chips-Dippers-10-oz_54afdff3-338f-4b6b-9e2e-8e944eaddd3f.9da19460e2e458501f4c259099ccc6ba.jpeg
220510325|Original Corn Chips, 9.25 oz|Great-Value-Original-Corn-Chips-9-25-Ounce-Bag_f5ae3946-f588-4790-aa5e-0884784c702b.932faa0867a21813d966cec8fcc9a2a8.jpeg
383287189|Dipping Corn Chips, 9.25 oz|Great-Value-Dipping-Corn-Chips-9-25-oz-Bag_1d15879b-19db-44e5-9aac-c01081ef6e31.27a9dc36f80ced0ca83ad13705dd6ce9.jpeg
202701776|Chili Cheese Corn Chips, 9.25 oz|Great-Value-Chili-Cheese-Flavored-Corn-Chips-9-25-oz-Bag_1c4dda96-907b-4831-b4c8-af0151a585aa.bd24d51b55e5f2114d10257889491714.jpeg
802072623|Honey BBQ Corn Chips, 9.25 oz|Great-Value-Honey-BBQ-Flavor-Corn-Chips-9-25-oz-bag_99c3a076-13c5-4717-827e-61304c27d52c.98fff0393c134c2230092d1fbb05238f.jpeg
19131055271|Chile Limon Corn Chips, 9.25 oz|Great-Value-Chile-Limon-Corn-Chips_331687f5-a69c-43cc-8486-3aa9a90139a1.4c0d9807a0a09d6ab0e87717dc51a3df.jpeg
339003600|Stack Attack Original Potato Crisps, 5.5 oz|Great-Value-Stack-Attack-Original-Potato-Crisps-5-2-oz_67fab7a4-9acf-44db-8b47-40665c87c0a5.c62b5d9628acbe6607a70e58ea024904.jpeg
103812782|Stack Attack Sour Cream and Onion Potato Crisps, 5.5 oz|Great-Value-Stack-Attack-Sour-Cream-and-Onion-Potato-Crisps-5-5-oz_e5e60067-8f52-49e4-b228-3e90cb530d50.b54cb32afd90af2098ebdce34c14efd0.jpeg
17442053068|Cheese Puffs, 13.5 oz|Great-Value-Cheese-Puffs-13-5-oz-Bag_d8eb5787-bab2-4e0f-8b93-f1809bc7a219.015fcab26c4b16b45baba1c2c4b97bc7.jpeg
5396499717|Classic Chips Variety Pack, 20 ct|Great-Value-Classic-Chips-Variety-Pack-1-oz-20-Count_ff4c204b-8981-4521-876e-d441393b954c.10e6c9d6906402603cdd55447d025a99.jpeg
5396499716|Tasty Chips Variety Pack, 20 ct|Great-Value-Tasty-Chips-Variety-Pack-1-oz-20-count-Box_dea4035c-a062-4cf2-9078-e15bdc9c6612.47554062bdcfc10323f85adfa49a6311.jpeg
5395277645|Family Variety Chips Pack, 30 ct|Great-Value-Family-Variety-Chips-Pack-30-Count-1-oz_03f35354-636d-4349-8ff7-b16e1aafe0c1.3b91bcb066402a0a8d9cbdf40801ef89.jpeg`.split('\n').map(l => l.split('|')) };
GREAT_VALUE['tortilla chips'] = GREAT_VALUE.chips.filter(p => /tortilla/i.test(p[1]));
GREAT_VALUE.chips.forEach(([id, name, pic]) => { WALMART[`great value ${name}`.toLowerCase()] = [id, `Great Value ${name}`]; WMINFO[id] = [`Great Value ${name}`, 'https://i5.walmartimages.com/seo/' + pic]; });

// Products with a Walmart photo: item | brand | name | item number | picture file
const PRODUCTS = `Chips|Lay's|Classic Chips|33282303|a2b2467f-cfee-4785-8220-bd0dfa344aa9.95165b9fe53a529f7e8ceaa732323e27.jpeg
Chips|Lay's|Barbecue Chips|33282305|e27fb39d-dfdb-4982-859a-5b3bc106d0b9.d43aeb2a3fc751b5af7502d74e66877c.jpeg
Chips|Lay's|Cheddar & Sour Cream Chips|33282307|d5e4dbee-3b52-4cf4-bf4c-9cf7edf9b89a.7818827b049064b675cf930a25d594f8.jpeg
Chips|Lay's|Salt & Vinegar Chips|33282309|41691513-fce2-4325-90de-eba1fc155d78.31e440b9dde7157d2332ef42e49b78ba.jpeg
Chips|Lay's|Limón Chips|33282312|41c52bee-d66d-484a-9827-133def28b897.f3abcf346a63c928d03fb5ed179b8fec.jpeg
Chips|Lay's|Wavy Original Chips|476979874|47f98ec4-2717-4f3d-ae08-847c9f7f84b4.1c2bc0e87c8d76277a7c9eac0416ad03.jpeg
Chips|Lay's|Kettle Cooked Original Chips|44185596|8d3d8b99-d28a-40d6-bcbb-5cd2ff78d87c.851a1ac04c4762c7c5231e748653e2b9.jpeg
Chips|Cheetos|Crunchy Chips|443076575|87b44cb4-7c7b-432b-b873-e572fe4c3c87.ffe4adfe952e0b92d38a514e621ca60a.jpeg
Chips|Cheetos|Puffs Chips|760705894|f138775e-c50b-4bf8-9f7b-babbe5c3e043_1.12c5d4bed30b6945838596f4a8be0af4.jpeg
Chips|Cheetos|Crunchy Flamin' Hot Chips|49909689|230a90f1-b067-47e2-afbf-f39be3b1458d.d9f3d7028fa633a1327d48d79cf27c90.jpeg
Chips|Cheetos|Flamin' Hot Limón Chips|14489957383|bb50ea21-0b06-4cf2-b493-b72e2d9983cb.ea93fd7eb4927bd5140dcab97dcaeb6a.jpeg
Chips|Cheetos|Cheddar Jalapeño Chips|49909699|37c4e9df-b681-4f05-bc02-c5acc0ed5f05.b5203bf45fe87466f006ca08f42716ca.jpeg`.split('\n').map(l => { const [item, brand, name, id, pic] = l.split('|'); return { item, brand, name, id, img: 'https://i5.walmartimages.com/asr/' + pic }; });
const EXACT = new Set(PRODUCTS.map(p => p.name)); // names already written out in full
const BRANDPIC = {}; // a product photo stands in when a brand has no logo
function addProducts(list) {
 list.forEach(p => EXACT.add(p.name));
 list.forEach(p => {
  const lc = x => x.toLowerCase(), k = lc(p.item) + '|' + lc(p.brand);
  let c = CATALOG.find(c => lc(c.name) === lc(p.item)); if (!c) CATALOG.push(c = { name: p.item, brands: [] });
  if (p.brand && !c.brands.includes(p.brand)) { const i = c.brands.indexOf('Great Value'); c.brands.splice(i < 0 ? c.brands.length : i, 0, p.brand); }
  const bare = lc(p.name).replace(/, [\d.]+ (oz|ct|lb)$/, ''), same = n => !EXACT.has(n) && [lc(n), lc(`${n} ${p.item}`)].some(x => x === lc(p.name) || x === bare), l = KINDS[k] || (KINDS[k] = []), at = l.includes(p.name) ? l.indexOf(p.name) : l.findIndex(same);
  if (at < 0) l.push(p.name); else l[at] = p.name;
  WALMART[lc([p.brand, p.name].filter(Boolean).join(' '))] = [p.id, [p.brand, p.name].filter(Boolean).join(' ')];
  if (p.brand) WALMART[(lc(p.brand) + ' ' + bare)] ||= WALMART[lc(p.brand + ' ' + p.name)]; // the same thing without its size
  if (!WMINFO[p.id]) WMINFO[p.id] = [[p.brand, p.name].filter(Boolean).join(' '), p.img];
  if (p.brand && !BRANDPIC[p.brand]) BRANDPIC[p.brand] = p.img;
});
 // Ones with a photo come first
 for (const k in KINDS) KINDS[k].sort((a, b) => EXACT.has(b) - EXACT.has(a));
}
addProducts(PRODUCTS);
