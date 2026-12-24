/* Hartman Estates demo data. All people, listings and numbers are fictional. */
(function (global) {
  "use strict";
  var U = function (id, w) {
    return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + (w || 1200) + "&q=80";
  };
  var EXTERIORS = [
    "1600596542815-ffad4c1539a9","1600585154340-be6161a56a0c","1512917774080-9991f1c4c750",
    "1568605114967-8130f3a36994","1600047509807-ba8f99d2cdde","1564013799919-ab600027ffc6",
    "1570129477492-45c003edd2be","1580587771525-78b9dba3b914","1605276374104-dee2a0ed3cd6",
    "1605146769289-440113cc3d00","1583608205776-bfd35f0d9f83","1523217582562-09d0def993a6",
    "1449844908441-8829872d2607","1416331108676-a22ccb276e35","1613490493576-7fde63acd811",
    "1613977257363-707ba9348227","1600585154526-990dced4db0d","1600047509358-9dc75507daeb"
  ];
  var INTERIORS = [
    "1600607687939-ce8a6c25118c","1600566753086-00f18fb6b3ea","1600210492486-724fe5c67fb0",
    "1600607687920-4e2a09cf159d","1600566753190-17f0baa2a6c3","1560448204-e02f11c3d0e2",
    "1502672260266-1c1ef2d93688","1493809842364-78817add7ffb","1484154218962-a197022b5858",
    "1556912167-f556f1f39fdf","1600121848594-d8644e57abab","1616486338812-3dadae4b4ace",
    "1598928506311-c55ded91a20c","1617806118233-18e1de247200","1600607687644-c7171b42498f",
    "1600566752355-35792bedcfea"
  ];

  var neighborhoods = [
    { slug:"cherry-creek", name:"Cherry Creek", tagline:"Polished, walkable, quietly luxurious.", median:1450000, dom:34, inventory:86, trend:4.2, lat:39.7200, lng:-104.9530, zip:"80206",
      img:U("1477959858617-67f85cf4f1df"), schools:[["Bromwell Elementary",9],["Morey Middle",8],["East High",9]], walk:92, transit:58, bike:88,
      story:"Tree-lined streets, the creek trail, and a retail district that works for daily life as well as Saturday. Homes here hold value because the location cannot be replicated: five minutes to downtown, yet it feels like a village." },
    { slug:"hilltop", name:"Hilltop", tagline:"Grand lots and classic Denver architecture.", median:1680000, dom:41, inventory:54, trend:3.1, lat:39.7210, lng:-104.9350, zip:"80220",
      img:U("1600596542815-ffad4c1539a9"), schools:[["Steck Elementary",9],["Hill Middle",8],["George Washington High",8]], walk:64, transit:42, bike:71,
      story:"Wide streets, mature trees, and some of the largest residential lots in central Denver. Hilltop rewards buyers who want room to grow without leaving the city." },
    { slug:"wash-park", name:"Wash Park", tagline:"The park is the front yard.", median:1325000, dom:29, inventory:73, trend:5.0, lat:39.7010, lng:-104.9710, zip:"80209",
      img:U("1449824913935-59a10b8d2000"), schools:[["Steele Elementary",9],["Merrill Middle",7],["South High",8]], walk:84, transit:51, bike:90,
      story:"Two lakes, flower gardens, and a daily loop that anchors neighborhood life. Bungalows and new builds share the blocks closest to the park." },
    { slug:"university-park", name:"University Park", tagline:"Leafy, academic, close to everything south.", median:975000, dom:38, inventory:61, trend:2.6, lat:39.6750, lng:-104.9620, zip:"80210",
      img:U("1519501025264-65ba15a82390"), schools:[["University Park Elementary",9],["Merrill Middle",7],["South High",8]], walk:72, transit:49, bike:79,
      story:"Built around the university, with quiet streets, strong schools, and easy light rail access. A favorite for buyers who plan to stay a decade." },
    { slug:"highlands", name:"Highlands", tagline:"Historic homes, modern energy.", median:890000, dom:27, inventory:98, trend:6.1, lat:39.7620, lng:-105.0100, zip:"80211",
      img:U("1480714378408-67cf0d13bc1b"), schools:[["Brown Elementary",7],["Skinner Middle",7],["North High",7]], walk:88, transit:55, bike:86,
      story:"Victorian streetscapes, rooftop views of downtown, and a restaurant scene that keeps getting better. The west side premium keeps growing." },
    { slug:"broomfield", name:"Broomfield", tagline:"Master-planned calm, mountain views.", median:785000, dom:44, inventory:132, trend:1.8, lat:39.9205, lng:-105.0867, zip:"80023",
      img:U("1494522855154-9297ac14b55f"), schools:[["Meridian Elementary",8],["Westlake Middle",8],["Legacy High",9]], walk:58, transit:36, bike:67,
      story:"Trails, open space, and newer construction between Denver and Boulder. Buyers trade a short commute for space, views, and predictable HOAs." },
    { slug:"westminster", name:"Westminster", tagline:"Value, space, and a growing downtown.", median:645000, dom:39, inventory:118, trend:2.9, lat:39.8367, lng:-105.0372, zip:"80031",
      img:U("1568605114967-8130f3a36994"), schools:[["Semper Elementary",7],["Mandalay Middle",7],["Standley Lake High",8]], walk:61, transit:44, bike:70,
      story:"One of the best value plays in the north metro, with a new downtown district, Standley Lake, and quick access to both Denver and Boulder." },
    { slug:"greenwood-village", name:"Greenwood Village", tagline:"Estate living in the tech corridor.", median:1895000, dom:52, inventory:47, trend:2.2, lat:39.6178, lng:-104.9500, zip:"80121",
      img:U("1613490493576-7fde63acd811"), schools:[["Belleview Elementary",9],["Campus Middle",9],["Cherry Creek High",10]], walk:52, transit:40, bike:63,
      story:"Acre lots, equestrian trails, and Cherry Creek schools minutes from the Denver Tech Center. Privacy without isolation." }
  ];

  var STREETS = ["Detroit St","Fillmore St","Clayton St","Race St","Vine St","Gaylord St","Downing St","Logan St","Pennsylvania St","Emerson St","High St","Williams St","Franklin St","York St","Josephine St","Steele St","Adams St","Cook St","Madison St","Monroe St","Garfield St","Harrison St","Jackson St","Kearney St","Locust St","Magnolia St","Oneida St","Pontiac St","Quebec St","Roslyn St","Syracuse St","Tamarac St","Uinta St","Valentia St","Willow St","Xenia St"];
  var TYPES = ["Single Family","Single Family","Single Family","Condo","Townhome","Single Family"];
  var FEATURE_POOL = ["Chef kitchen with quartz island","Wide plank white oak floors","Primary suite with spa bath","Finished basement with wet bar","Three car garage with EV charging","Mature landscaping and irrigation","Home office with garden view","Gas fireplace in great room","Covered patio and outdoor kitchen","Walk-in closets throughout","Tankless water heater","Smart thermostat and lighting","Mountain views from upper level","Mudroom off the garage","Laundry on the bedroom level","Vaulted ceilings and skylights"];

  function seeded(i, salt) { var x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return x - Math.floor(x); }
  function pick(arr, i, salt) { return arr[Math.floor(seeded(i, salt) * arr.length) % arr.length]; }

  var listings = [];
  for (var i = 0; i < 36; i++) {
    var hood = neighborhoods[i % 8];
    var status = i < 24 ? "For Sale" : (i < 28 ? "Coming Soon" : (i < 32 ? "Under Contract" : "Sold"));
    var type = pick(TYPES, i, 3);
    var beds = 2 + Math.floor(seeded(i, 4) * 4);            /* 2 to 5 */
    var baths = 2 + Math.floor(seeded(i, 5) * 4);           /* 2 to 5 */
    var sqft = Math.round((1150 + seeded(i, 6) * 4800) / 10) * 10;
    var ppsf = Math.round(hood.median / 2600 * (0.82 + seeded(i, 7) * 0.45));
    var price = Math.round(sqft * ppsf / 1000) * 1000;
    if (price < 445000) price = 445000 + i * 7500;
    if (price > 6500000) price = 6500000;
    var year = 1928 + Math.floor(seeded(i, 8) * 96);
    var dom = status === "Coming Soon" ? 0 : 3 + Math.floor(seeded(i, 9) * 85);
    var cut = status === "For Sale" && seeded(i, 10) > 0.68;
    var photos = [];
    for (var p = 0; p < 6; p++) {
      photos.push(U(p < 2 ? EXTERIORS[(i + p * 5) % EXTERIORS.length] : INTERIORS[(i * 2 + p * 3) % INTERIORS.length]));
    }
    var feats = [];
    for (var f = 0; f < 6; f++) { var ft = FEATURE_POOL[(i * 3 + f * 5) % FEATURE_POOL.length]; if (feats.indexOf(ft) < 0) feats.push(ft); }
    var listedPrice = cut ? Math.round(price * 1.045 / 1000) * 1000 : price;
    var history = [
      { date:"Listed", price:listedPrice, note:"Listed for sale" }
    ];
    if (cut) history.push({ date:"Price change", price:price, note:"Price reduced" });
    if (status === "Under Contract") history.push({ date:"Pending", price:price, note:"Under contract" });
    if (status === "Sold") history.push({ date:"Sold", price:Math.round(price * 0.985 / 1000) * 1000, note:"Sold" });
    listings.push({
      id: "he-" + (1001 + i),
      mls: "DEMO-" + (8841000 + i * 37),
      address: (120 + i * 173) + " " + STREETS[i % STREETS.length] + (type === "Condo" ? " Unit " + (201 + i * 7) : ""),
      city: hood.slug === "broomfield" ? "Broomfield" : hood.slug === "westminster" ? "Westminster" : hood.slug === "greenwood-village" ? "Greenwood Village" : "Denver",
      zip: hood.zip,
      neighborhood: hood.slug,
      neighborhoodName: hood.name,
      price: price,
      status: status,
      type: type,
      beds: beds,
      baths: baths,
      sqft: sqft,
      lot: type === "Condo" ? 0 : Math.round((0.08 + seeded(i, 11) * 0.9) * 100) / 100,
      year: year,
      garage: type === "Condo" ? 1 : 1 + Math.floor(seeded(i, 12) * 3),
      tax: Math.round(price * 0.0058),
      hoa: type === "Condo" ? 285 + Math.floor(seeded(i, 13) * 620) : (seeded(i, 14) > 0.55 ? 45 + Math.floor(seeded(i, 15) * 140) : 0),
      dom: dom,
      listedDaysAgo: dom + Math.floor(seeded(i, 16) * 6),
      priceCut: cut,
      openHouse: status === "For Sale" && seeded(i, 17) > 0.62 ? "Sat 11 AM to 2 PM" : "",
      lat: hood.lat + (seeded(i, 18) - 0.5) * 0.028,
      lng: hood.lng + (seeded(i, 19) - 0.5) * 0.038,
      photos: photos,
      features: feats,
      schools: hood.schools,
      walk: Math.max(35, Math.min(98, hood.walk + Math.floor((seeded(i, 20) - 0.5) * 14))),
      transit: Math.max(25, Math.min(90, hood.transit + Math.floor((seeded(i, 21) - 0.5) * 12))),
      bike: Math.max(35, Math.min(98, hood.bike + Math.floor((seeded(i, 22) - 0.5) * 14))),
      brokerage: i % 3 === 0 ? "Hartman Estates | Global Luxury" : (i % 3 === 1 ? "Front Range Properties" : "Colorado Homes Co."),
      history: history,
      description: "Set in the heart of " + hood.name + ", this " + beds + " bedroom " + type.toLowerCase() + " pairs classic proportions with calm, updated interiors. Morning light fills the main living spaces, the kitchen opens to a private outdoor area, and the primary suite sits apart for quiet. " + feats[0] + " and " + feats[1].toLowerCase() + " anchor a home that has been maintained with care. Walk to coffee, trails, and daily errands, with downtown Denver an easy drive. A measured, move-in ready option in one of the metro area's most consistent neighborhoods."
    });
  }

  var articles = [
    ["Buyer Strategy","How to win a home without overpaying","6 min read"],
    ["Seller Strategy","Pricing in the first two weeks decides everything","5 min read"],
    ["Market Notes","Denver inventory is normalizing. Here is what it means","7 min read"],
    ["Luxury","What luxury buyers actually pay for in Cherry Creek","6 min read"],
    ["New Construction","New build vs resale: the honest math","8 min read"],
    ["Market Snapshot","This month in Denver Metro, in five charts","4 min read"],
    ["Buyer Strategy","Pre-approval is not a formality. It is leverage","5 min read"],
    ["Seller Strategy","The five repairs that return more than they cost","6 min read"],
    ["Market Notes","Days on market, explained without the spin","5 min read"],
    ["Luxury","Inside the estate market south of the city","7 min read"],
    ["Buyer Strategy","Touring homes with a checklist that works","4 min read"],
    ["Market Snapshot","Neighborhood medians: where value is hiding","6 min read"]
  ].map(function (a, idx) {
    return {
      slug: a[1].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      category: a[0], title: a[1], read: a[2],
      img: U(EXTERIORS[(idx * 3) % EXTERIORS.length], 900),
      excerpt: "A clear, data-led look at " + a[1].toLowerCase() + ", written for Denver Metro buyers and sellers who want signal, not noise.",
      body: [
        "Most real estate advice is written to create urgency. This is the opposite. Here is what the Denver Metro data actually shows, what it means for your decision, and where the common advice breaks down.",
        "Start with the numbers that matter: months of supply in your price band, the gap between list and sold price in your neighborhood, and how long comparable homes took to go under contract. Those three figures tell you more than any headline about the national market.",
        "Then apply them to your situation. A buyer with flexible timing, a seller with a hard deadline, and a relocating family all read the same market differently. The right move is the one that fits your timeline, your budget, and your tolerance for uncertainty.",
        "If you want this analysis run on your street or your shortlist, book a planning call. Bring questions. Leave with a plan."
      ]
    };
  });

  var testimonials = [
    { name:"Sarah and Tom M.", area:"Wash Park buyers", quote:"Ava talked us out of two homes before helping us win the right one below asking. That is the whole review." },
    { name:"Daniel R.", area:"Cherry Creek seller", quote:"Priced with data, sold in nine days, above our target. Every step was explained before it happened." },
    { name:"Priya K.", area:"Relocated from Chicago", quote:"We bought from 1,000 miles away. Video tours, honest tradeoffs, zero surprises at closing." },
    { name:"The Hendersons", area:"Hilltop sellers", quote:"Calm, prepared, and precise. Our home presented beautifully and the negotiation was handled with care." },
    { name:"Marcus L.", area:"Highlands buyer", quote:"First home, many questions. Ava answered all of them and never once pushed us to hurry." },
    { name:"Elena V.", area:"Greenwood Village seller", quote:"The pricing notes alone were worth it. We knew exactly where we stood before we listed." }
  ];

  var soldResults = listings.filter(function (l) { return l.status === "Sold"; }).map(function (l) {
    return { address:l.address, area:l.neighborhoodName, list:l.price, sold:Math.round(l.price * 0.985 / 1000) * 1000, dom:l.dom };
  }).concat([
    { address:"4820 E Exposition Ave", area:"Hilltop", list:1725000, sold:1760000, dom:12 },
    { address:"915 S Vine St", area:"Wash Park", list:1195000, sold:1210000, dom:8 },
    { address:"2760 S Colorado Blvd", area:"University Park", list:865000, sold:852000, dom:26 },
    { address:"3315 W 29th Ave", area:"Highlands", list:925000, sold:940000, dom:6 }
  ]);

  var market = {
    months:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
    median:[612,618,631,642,655,661,658,652,649,645,641,638],
    inventory:[2.1,2.2,2.5,2.8,3.1,3.4,3.6,3.7,3.8,3.9,3.8,3.7],
    dom:[46,44,40,36,33,32,34,36,38,40,42,43],
    note:"Denver Metro has moved from a frenzy to a negotiation. Inventory near four months means buyers can tour twice and sellers must price to the first two weeks. Well-prepared homes in walkable neighborhoods still move quickly. Everything else earns its price cut."
  };

  var DATA = {
    agent: {
      name:"Ava Hartman", title:"Broker Associate", brokerage:"Hartman Estates | Global Luxury",
      phone:"303-555-0148", email:"ava@hartmanestates.example", address:"2929 E 2nd Ave, Denver, CO 80206",
      license:"CO License FA.100000000 (demo)", photo:U("1573496359142-b8d87734a5a2", 900),
      bio:"Ava spent a decade in project management before real estate, and it shows: clear plans, honest numbers, no drama. She advises buyers and sellers across the Denver Metro with a counselor-first approach, explaining the tradeoffs in every decision before anyone signs anything."
    },
    neighborhoods: neighborhoods,
    listings: listings,
    articles: articles,
    testimonials: testimonials,
    soldResults: soldResults,
    market: market,
    heroImg: U("1600596542815-ffad4c1539a9", 2000)
  };

  global.HARTMAN_DATA = DATA;
  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
})(typeof window !== "undefined" ? window : globalThis);
