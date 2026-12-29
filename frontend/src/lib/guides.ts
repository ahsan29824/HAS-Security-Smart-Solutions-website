export type GuideTable = { head: string[]; rows: string[][] };
export type GuideSection = {
  id: string; title: string; text?: string; table?: GuideTable; list?: string[];
  /** Photos from /catalogue, joined by arrows: how the parts connect. */
  flow?: { photo: string; title: string; text: string }[];
  storage?: boolean; terms?: { word: string; meaning: string }[];
};
export type Guide = { slug: string; icon: string; category: string; title: string; card: string; text: string; metaTitle: string; description: string; sections: GuideSection[] };

export const guides: Guide[] = [
  {
    slug: "cctv", icon: "cctv", category: "cctv-surveillance", title: "How to choose a CCTV system", card: "Analog or IP, how many cameras, and which hard disk.",
    text: "What each part does, which type fits your building, and how much recording you will get.",
    metaTitle: "How to Choose a CCTV System", description: "A plain guide to CCTV for homes and shops in Karachi: analog or IP cameras, where to place them, and a calculator for recording days.",
    sections: [
      { id: "parts", title: "How the parts connect", flow: [
        { photo: "bullet", title: "Cameras", text: "See the gate, counter or parking, day and night." },
        { photo: "cable", title: "Cable", text: "Carries the picture. The type depends on the cameras." },
        { photo: "dvr", title: "Recorder", text: "A DVR or NVR saves the video on a hard disk." },
        { photo: "wifi", title: "Internet", text: "Lets you watch on your mobile from anywhere." },
      ] },
      { id: "analog-or-ip", title: "Analog or IP?", text: "Both give a clear picture. The real difference is the cable, the price and how far you want to grow.", table: {
        head: ["", "Analog (HD-TVI)", "IP"],
        rows: [["Recorder", "DVR", "NVR"], ["Cable", "Coaxial, plus power", "One network cable with PoE"], ["Picture", "Usually 2MP to 5MP", "Usually 2MP to 8MP and above"], ["Cost", "Lower", "Higher"], ["Good for", "Homes, small shops, old coaxial wiring", "Offices, factories, larger sites"]],
      } },
      { id: "where", title: "Where to put cameras", list: ["Every entrance and exit, at a height where faces are clear.", "The cash counter, with the customer's face in view.", "Parking and the main gate.", "Stairs, store rooms and corners that nobody can see.", "Away from direct sun and bright lamps, which wash out the picture."] },
      { id: "recording", title: "How many days will it record?", text: "Move the numbers to match your site. The recorder deletes the oldest video when the disk is full.", storage: true },
      { id: "words", title: "Words on the box", terms: [
        { word: "MP (megapixel)", meaning: "How much detail the picture has. 2MP is the same as 1080p." },
        { word: "Lens (mm)", meaning: "A small number such as 2.8 mm sees a wide area. A bigger number sees less width but further away." },
        { word: "IR night vision", meaning: "Invisible light that lets the camera see in the dark, in black and white." },
        { word: "IP66 or IP67", meaning: "Sealed against dust and rain, so the camera can stay outside." },
        { word: "PoE", meaning: "Power over Ethernet: one network cable carries both power and picture." },
        { word: "H.265", meaning: "A way to compress video. It needs about half the disk space of the older H.264." },
      ] },
    ],
  },
  {
    slug: "fire-alarm", icon: "fire", category: "fire-alarm-safety", title: "Fire alarm systems explained", card: "Which detector goes where, and what the panel does.",
    text: "How the system warns people in time, and which device suits each room.",
    metaTitle: "Fire Alarm Systems Explained", description: "How a fire alarm works, where smoke and heat detectors belong, what zones are and how to keep the system ready. For buildings in Karachi.",
    sections: [
      { id: "parts", title: "How the parts connect", flow: [
        { photo: "smoke", title: "Detectors", text: "Notice smoke or heat before people do." },
        { photo: "callpoint", title: "Call points", text: "Anyone who sees a fire presses one." },
        { photo: "firepanel", title: "Control panel", text: "Shows the zone and starts the alarm." },
        { photo: "hooter", title: "Sirens", text: "Warn everyone with sound and light." },
      ] },
      { id: "which-detector", title: "Which device goes where", table: {
        head: ["Place", "Device", "Why"],
        rows: [["Offices, bedrooms, corridors", "Smoke detector", "Gives the earliest warning"], ["Kitchens and dusty stores", "Heat detector", "Steam and dust do not set it off"], ["Exits and stairs", "Manual call point", "People pass it on the way out"], ["Every floor", "Siren with strobe", "Heard and seen even in noisy areas"]],
      } },
      { id: "zones", title: "What is a zone?", text: "A zone is one area of the building, such as a floor or a store. When a device goes off, the panel shows its zone, so you know where to look. A 4 zone panel can cover four such areas. Larger buildings use an addressable system, where the panel names the exact device." },
      { id: "care", title: "Keep it ready", list: ["Test the system regularly, using a different call point each time.", "Keep detectors clean and never paint or cover them.", "Replace the panel's backup batteries when they weaken.", "Keep call points and exits clear.", "Write down each test, fault and repair."] },
      { id: "plan", title: "Before you decide", text: "The number and position of devices depends on the size, ceiling height and use of the building, and some buildings must follow fire safety rules. This guide is for understanding only. Let us look at the site before you buy." },
    ],
  },
  {
    slug: "access-control", icon: "access", category: "access-control-smart-locks", title: "Fingerprint, face or card?", card: "Compare the ways to open a door and track attendance.",
    text: "Four ways to control a door, and what to think about before you choose.",
    metaTitle: "Fingerprint, Face or Card Access: How to Choose", description: "Compare fingerprint, face, card and smart lock access for offices and homes in Karachi, and learn what happens to the door in a power cut.",
    sections: [
      { id: "compare", title: "Compare the options", table: {
        head: ["", "Good for", "Keep in mind"],
        rows: [["Fingerprint", "Offices and staff attendance", "Wet, dusty or worn fingers may need a second try"], ["Face", "Busy entrances, clinics, food areas", "Costs more and needs reasonable light"], ["Card", "Visitors, parking, apartment gates", "Cards get lost, and can be passed to others"], ["Smart lock", "One door in a flat or a cabin", "Runs on batteries that you replace"]],
      } },
      { id: "parts", title: "What an office door needs", flow: [
        { photo: "face", title: "Reader", text: "Checks the face, finger or card." },
        { photo: "rfid", title: "Cards", text: "A backup for visitors and new staff." },
        { photo: "attend", title: "Records", text: "Entry times, ready for attendance." },
      ], text: "The door also needs an electric lock, an exit button inside and a power supply with a battery." },
      { id: "power-cut", title: "What happens in a power cut?", text: "It depends on the lock. A magnetic lock opens when the power goes, which is safer for getting out. Some electric strikes stay locked from outside, while people inside can still leave. A backup battery keeps either type working for a while. People must always be able to get out without a card or code." },
      { id: "before", title: "Before you choose", list: ["Count the people and the doors.", "Decide if you also want attendance records.", "Check the door: wood, glass and metal need different locks.", "Choose who will add new staff and remove old staff.", "Tell your staff what is recorded and why."] },
    ],
  },
  {
    slug: "automatic-gates", icon: "gate", category: "automatic-gate-barrier", title: "Choosing an automatic gate", card: "Sliding, swing or barrier, and what to measure first.",
    text: "Find the right motor for the gate you have, and what to measure before you call.",
    metaTitle: "How to Choose an Automatic Gate Motor", description: "Sliding motor, swing motor or boom barrier? What to measure, which safety parts to add and what happens in a power cut. A guide for Karachi.",
    sections: [
      { id: "types", title: "Three types", flow: [
        { photo: "sliding", title: "Sliding motor", text: "The gate moves sideways along the wall." },
        { photo: "swing", title: "Swing motor", text: "One or two leaves open like a door." },
        { photo: "boom", title: "Boom barrier", text: "An arm that lifts for each vehicle." },
      ] },
      { id: "compare", title: "Which one fits?", table: {
        head: ["", "Space it needs", "Good for"],
        rows: [["Sliding", "Clear wall beside the gate, as wide as the opening", "Houses on narrow streets, wide or heavy gates"], ["Swing", "Room for the leaves to open", "Bungalows with a driveway"], ["Barrier", "A small base beside the lane", "Parking, offices, housing societies"]],
      } },
      { id: "measure", title: "Measure before you call", list: ["Width and height of the gate.", "What it is made of, and the weight if you know it.", "Does it move freely by hand? Repair it first if not.", "Is the ground level?", "Where is the nearest electricity point?", "How many times does it open in a day?"] },
      { id: "safety", title: "Safety and power cuts", text: "Ask for photocell sensors, which stop the gate when a child, a person or a car is in the way. In a power cut, most motors can be released with a key and moved by hand. A battery backup keeps the motor running if the model supports it." },
    ],
  },
];
