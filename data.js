// Twicket Point site data. In production each block is read from a tab of the
// "Twicket Data" Google Sheet (published as CSV); this file is the prototype's sample.
window.TP = {
  // Photos live in the property Drive folder "Site photos" (link-shared, view only).
  images: {
    hero: "https://lh3.googleusercontent.com/d/1Phhhr0umIYpHXmkCIV5FXXJny3lTrhl9",
    boathouse: "https://lh3.googleusercontent.com/d/1tZfxlNM_rVosK8A31x-lcgyyrp79CAwI",
    boats: "https://lh3.googleusercontent.com/d/1DGIJvjMHdYWmLkUN8San58omIcIyr8Qy",
    dock: "https://lh3.googleusercontent.com/d/17Lss2ENIu-pals4CEb4JzhtURB6VEwfK",
    dories: "https://lh3.googleusercontent.com/d/1pJ3TDnpjv4uNllHiJY-0bD5EsZqP9ROR",
    fog: "https://lh3.googleusercontent.com/d/1kSkPdeLQGRV1UqYUzGwRcKUaBq7jLcHY",
    gangway: "https://lh3.googleusercontent.com/d/1WhnFNehishfqxrUbNZk4yQkY-ZNs0kUN",
    island: "https://lh3.googleusercontent.com/d/1vALpQ2VobfLEq3G6taBwauGZEnC8pSrU",
    rays: "https://lh3.googleusercontent.com/d/1abFYpNkFO92KLhLjU_g5IrevP-araayx",
    reflect: "https://lh3.googleusercontent.com/d/1Lpbv4jUX3KC1FOnDY8ODOU7sOz8lXQ5r",
    skiff: "https://lh3.googleusercontent.com/d/171QF7sDr4rIHbYtDOtXT4yVg98BBTK_q",
    trail: "https://lh3.googleusercontent.com/d/1uJY5rE5BvKOciggvUrYuN7rOs3VwhEXD"
  },

  settings: {
    season_year: 2027,
    season_first_saturday: "2027-05-29",
    season_weeks: 15,
    rate_whole: 1360,
    rate_half: 680,
    cleaning_included: 160,
    waterfront_fee: 1000,
    requests_open: "2027-01-01",
    renters_from: "2027-03-01",
    bills_sent: "2027-04-15",
    fees_due: "2027-05-01",
    arrival: "1 pm",
    departure: "9 am",
    tide_station: "8414776",
    contact_email: "twicketpoint@gmail.com",
    scheduler_email: "nellbryden@mac.com",
    rotation_2027: ["Harry", "Katharine", "Joel", "Geoff", "Jane"]
  },

  // Schedule tab: one row per booked unit-week. Unlisted weeks are open.
  schedule: [
    { week: "2027-06-26", unit: "whole", who: "Sample booking" },
    { week: "2027-07-17", unit: "twicket", who: "Sample booking" },
    { week: "2027-08-14", unit: "grannys", who: "Sample booking" }
  ],

  // Organization calendar (mirrors the org Google Calendar).
  events: [
    { date: "2026-12-20", time: "1 pm", title: "Managers meeting (Zoom)", kind: "meeting" },
    { date: "2027-01-01", title: "Summer requests open", kind: "schedule" },
    { date: "2027-01-01", title: "Treasurer sets taxes, insurance and assessments", kind: "money" },
    { date: "2027-01-05", title: "Insurance renewal", kind: "money" },
    { date: "2027-03-01", title: "Open weeks offered to renters", kind: "schedule" },
    { date: "2027-03-13", title: "Spring meeting (date to confirm)", kind: "meeting" },
    { date: "2027-04-01", title: "Plan float launch", kind: "work" },
    { date: "2027-04-15", title: "Usage and waterfront bills sent", kind: "money" },
    { date: "2027-05-01", title: "Usage, waterfront and branch payments due", kind: "money" },
    { date: "2027-05-01", title: "Opening arranged with caretaker and plumber", kind: "work" },
    { date: "2027-05-15", title: "Houses open", kind: "work" },
    { date: "2027-05-29", title: "First summer week begins", kind: "schedule" },
    { date: "2027-06-15", title: "Island guide hours checked", kind: "work" },
    { date: "2027-08-01", title: "Summer meeting (date to confirm)", kind: "meeting" },
    { date: "2027-09-01", title: "Closing and float haul-out arranged", kind: "work" },
    { date: "2027-09-11", title: "Last summer week ends", kind: "schedule" },
    { date: "2027-10-11", title: "Houses closed after Columbus Day", kind: "work" },
    { date: "2027-12-05", title: "Fall meeting (date to confirm)", kind: "meeting" }
  ],

  // Projects tab. Rows are never deleted; finished ones move to the archive.
  projects: [
    { year: 2026, name: "Gangway repair", area: "Waterfront", owner: "Geoff, Myles", status: "In progress", notes: "Time-sensitive; needed before the float can come out." },
    { year: 2026, name: "New trail to the boathouse", area: "Grounds", owner: "Geoff, Myles", status: "In progress", notes: "Wood chips to spread on the middle trail." },
    { year: 2026, name: "Boathouse and Motel re-shingling", area: "Buildings", owner: "Myles", status: "In progress", notes: "Boathouse done; Motel next." },
    { year: 2026, name: "Bat, mouse and ant control", area: "Buildings", owner: "Philip", status: "In progress", notes: "Chinking Twicket's logs; looking at sonic deterrents." },
    { year: 2026, name: "Internet for Granny's", area: "Utilities", owner: "Nell", status: "In progress", notes: "Starlink with routers on the point." },
    { year: 2026, name: "Bury the Motel power cable", area: "Utilities", owner: "Geoff", status: "Planned", notes: "Run from the Shower Shack instead of Granny's." },
    { year: 2026, name: "Window rollers at Granny's", area: "Buildings", owner: "Geoff", status: "Planned", notes: "Casement windows." },
    { year: 2026, name: "Motel and boathouse roofs", area: "Buildings", owner: "Geoff", status: "Planned", notes: "Metal or asphalt; possibly a mainland roofer for several cabins." },
    { year: 2026, name: "Winch upgrade on the ways", area: "Waterfront", owner: "Malcolm, Geoff", status: "Completed", notes: "Now runs from a battery instead of a plug-in.", done: "2026-08" },
    { year: 2026, name: "Day sailboat", area: "Waterfront", owner: "Geoff", status: "Completed", notes: "A 14-foot catboat for everyone; check out with Chris or Geoff first.", done: "2026-07" },
    { year: 2026, name: "New toilet at the wash house", area: "Buildings", owner: "Geoff", status: "Completed", notes: "", done: "2026" },
    { year: 2026, name: "Smiling pool rebuilt", area: "Grounds", owner: "Maya, Paul", status: "Completed", notes: "", done: "2026-08" }
  ],

  // Contacts tab (show_on_site = Y only). Business numbers only.
  contacts: [
    { role: "Caretaker", name: "Dana Barton", phone: "207-863-4898", note: "First call if anything goes wrong at the house" },
    { role: "Cleaner", name: "Donna Smith", phone: "207-863-4448", note: "Easiest to reach 7 to 7:45 am" },
    { role: "Plumber", name: "Jim Conlan", phone: "207-863-9978", note: "Water on and off, winterizing" },
    { role: "Electrician", name: "Mont Conway", phone: "207-863-2227", note: "" },
    { role: "Floats and moorings", name: "Pete Gasperini", phone: "", note: "Launch in May, haul-out in September" },
    { role: "Propane", name: "Island propane", phone: "207-863-4441", note: "" },
    { role: "Power and phone lines", name: "Vinalhaven Light & Power", phone: "", note: "" },
    { role: "Medical", name: "Island medical center", phone: "207-863-4341", note: "Emergencies: 911" },
    { role: "Bank", name: "Camden National Bank", phone: "207-863-4877", note: "" },
    { role: "Town office", name: "Town of Vinalhaven", phone: "207-863-4471", note: "townofvinalhaven.org" },
    { role: "Ferry bookings", name: "Candi Barton", phone: "207-863-2001", note: "Books round-trip ferry reservations for a fee" }
  ],
  officers: [
    { role: "Chair", name: "Malcolm", branch: "Katharine" },
    { role: "Treasurer", name: "Joel", branch: "Joel" },
    { role: "Buildings, grounds and waterfront", name: "Geoff", branch: "Geoff" },
    { role: "Secretary; opening and closing", name: "Philip", branch: "Harry" },
    { role: "Scheduler and weekly operations", name: "Nell", branch: "Jane" }
  ],

  // Island guide tab. "checked" is the summer the hours were last confirmed.
  island: [
    { cat: "Swim and walk", name: "Basin falls", where: "Basin Preserve", what: "Jump in the falls about 3.5 hours after dead low. Paddle in or hike the Basin Preserve trails.", checked: 2026 },
    { cat: "Swim and walk", name: "Gooseberry Island", where: "", what: "Best within an hour of low tide.", checked: 2026 },
    { cat: "Swim and walk", name: "Lawson's and Booth's quarries", where: "1 to 2 miles from the ferry", what: "Clear fresh water and flat granite. Any tide; good for afternoons.", checked: 2026 },
    { cat: "Swim and walk", name: "Lane's Island Preserve", where: "10-minute walk from town", what: "45 acres of moor and shore, about 1.5 miles of trails and a cobble beach.", checked: 2026 },
    { cat: "Swim and walk", name: "Land Trust walks", where: "Maps at Skoog Park kiosk", what: "Armbrust Hill, Huber Preserve, Tip Toe Mountain, Perry Creek, Middle Mountain, Geary's Beach. vinalhavenlandtrust.org has a hiking app.", checked: 2026 },
    { cat: "Out on the water", name: "Tidewater Motel rentals", where: "207-863-4618", what: "Bikes, kayaks and canoes; they will drop boats at the Basin. Reserve ahead. thetidewatervh.com", checked: 2026 },
    { cat: "Out on the water", name: "Hurricane Island", where: "Day use", what: "Public trails on the north and central island; float on the east side. hurricaneisland.net", checked: 2026 },
    { cat: "Out on the water", name: "White Islands", where: "West shore", what: "Snug anchorage, small beaches as the tide falls, sunset over the Camden Hills.", checked: 2026 },
    { cat: "Out on the water", name: "Seals on the ledges", where: "", what: "Best around low tide when the rocks are exposed.", checked: 2026 },
    { cat: "Food", name: "Carver's Market", where: "Town", what: "Groceries.", checked: 2026 },
    { cat: "Food", name: "Fisherman's Co-op", where: "11 W Main St, 207-863-2263", what: "Live lobsters; call for hours.", checked: 2026 },
    { cat: "Food", name: "Sherry's Kitchen", where: "30 Main St, 207-475-6812", what: "Espresso, frittatas, baked goods. Summer 2026: Fri 7:30 to 2, Sat 8 to 12, Sun 9 to 1.", checked: 2026 },
    { cat: "Food", name: "Surfside", where: "35 W Main St, 207-863-2767", what: "Early lobsterman's breakfast on the wharf, about 4:30 to 10:30 am.", checked: 2026 },
    { cat: "Food", name: "Greet's Eats", where: "Food truck", what: "Lobster rolls and burgers, 11 to 2; get there by 11:30.", checked: 2026 },
    { cat: "Food", name: "Island Wave and Blue's", where: "Food trucks", what: "Empanadas and arepas by the pond; Blue's for breakfast and lunch, 8 to 2.", checked: 2026 },
    { cat: "Food", name: "Sand Bar", where: "63 Main St, 207-863-4500", what: "Pizza, seafood and drinks, 11 to 8.", checked: 2026 },
    { cat: "Food", name: "Vinalhaven Candy Co.", where: "35 W Main St, 207-863-2041", what: "Evening ice cream on the porch over the harbor, 11:30 to 8.", checked: 2026 },
    { cat: "Food", name: "North Haven by boat", where: "Nebo Lodge, The Landing, Turner Farm", what: "Nebo for dinner (207-867-2007); The Landing across from the ferry (207-863-5186); Turner Farm stand and Sunday brunch (207-867-4962).", checked: 2026 },
    { cat: "Shops and town", name: "Go Fish", where: "56 Main St, 207-863-4193", what: "Penny candy, toys, crafts. Mon to Sat 10 to 5, Sun 10 to 2.", checked: 2026 },
    { cat: "Shops and town", name: "Second Hand Prose", where: "Main St", what: "Used books for the library, Mon to Sat 10 to 2.", checked: 2026 },
    { cat: "Shops and town", name: "Saturday market", where: "Field by Union Church", what: "Baked goods, chowder, pies and crafts on Saturday mornings.", checked: 2026 },
    { cat: "Shops and town", name: "The Wind", where: "Ferry terminal and post office", what: "The island weekly: walks, talks, suppers and music.", checked: 2026 }
  ]
};
