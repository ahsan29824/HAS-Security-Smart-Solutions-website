export type Faq = { q: string; a: string };

export const homeFaqs: Faq[] = [
  { q: "Is the site survey really free?", a: "Yes. We visit your home, shop or office in Karachi, look at what you need and give you a written price. You decide after that." },
  { q: "Can I buy only the equipment and install it myself?", a: "Yes. Tap Inquire now on any product in the shop to ask us on WhatsApp or by email. If you need help with fitting later, call us and we will quote for the work." },
  { q: "How can I pay?", a: "By cash on delivery or bank transfer. We confirm delivery and fitting charges by phone before anything is sent." },
  { q: "Which CCTV brands do you supply?", a: "Hikvision, Dahua, Imou, Tiandy and EZVIZ cameras, with recorders and complete packages." },
  { q: "Do you help after the installation?", a: "Yes. Call or WhatsApp the same number for service, repairs, extra devices or changes to your system." },
];

/** Questions buyers ask about each kind of system, by category icon. */
export const categoryFaqs: Record<string, Faq[]> = {
  cctv: [
    { q: "How many cameras do I need?", a: "Start with one for each entrance, then add the cash counter, parking and any corner that nobody can see. We count them with you during the free survey." },
    { q: "Should I choose analog or IP cameras?", a: "Analog cameras use coaxial cable and a DVR, and cost less. IP cameras use network cable and an NVR, give a sharper picture and are easier to add to later." },
    { q: "Can I watch my cameras on my mobile?", a: "Yes, as long as the recorder has an internet connection. We set up the app on your phone before we leave." },
    { q: "How many days of recording will I get?", a: "It depends on the number of cameras, the picture quality and the size of the hard disk. Tell us how many days you want and we will suggest the right disk." },
  ],
  fire: [
    { q: "What is the difference between a smoke and a heat detector?", a: "A smoke detector warns you earlier and suits offices, rooms and corridors. A heat detector reacts to temperature, so it suits kitchens and dusty areas where smoke detectors give false alarms." },
    { q: "What does a basic fire alarm system include?", a: "A control panel, detectors, manual call points near exits, and sirens that people can hear in every part of the building." },
    { q: "Does a fire alarm need maintenance?", a: "Yes. Detectors collect dust and batteries age, so the system should be tested regularly. We can maintain it for you after installation." },
  ],
  access: [
    { q: "Can one device do both door entry and attendance?", a: "Yes. Many fingerprint and face terminals open the door and record the time of each person, which you can use for attendance." },
    { q: "What happens if someone loses their card?", a: "Delete that card from the system and give the person a new one. The lost card will no longer open the door." },
    { q: "Fingerprint, face or card: which should I choose?", a: "Cards are quick and simple for visitors and parking. Fingerprint suits most offices. Face recognition is touch-free and helps where hands are often dusty or wet." },
  ],
  intercom: [
    { q: "Can one gate station ring in several rooms?", a: "Yes. One gate station can ring several indoor screens or handsets. Tell us how many rooms you want to connect." },
    { q: "Can I open the gate from inside?", a: "Yes, if the gate has an electric lock. We check the gate during the survey and tell you which lock fits." },
    { q: "Which intercom suits an apartment building?", a: "An audio intercom works well for flats, guard rooms and reception. Add video at the main entrance if you want to see visitors." },
  ],
  pos: [
    { q: "What do I need for a billing counter?", a: "A touch terminal, a receipt printer, a barcode scanner and a cash drawer. You can buy them separately or ask us for a complete counter." },
    { q: "Do you set up the billing software?", a: "Yes. We set up billing and inventory software and train your staff to use it." },
    { q: "Can I use the printer or scanner with my own computer?", a: "Usually yes. Send us the details of your computer and software on WhatsApp, and we will confirm before you buy." },
  ],
  gate: [
    { q: "Can you automate the gate I already have?", a: "In most cases, yes. The gate must move freely by hand first. We check its weight, size and condition during the survey." },
    { q: "How do I choose the right motor?", a: "It depends on whether the gate slides or swings, and on its weight and width. A motor that is too small wears out early, so we measure first." },
    { q: "What if the electricity goes out?", a: "Gate motors usually have a manual release, so you can open the gate by hand. Ask us about battery backup if you want it to keep working." },
  ],
  network: [
    { q: "Why does my WiFi not reach every floor?", a: "Concrete walls and floors weaken the signal. Access points on each floor, connected by cable, fix this better than one strong router." },
    { q: "What is a PoE switch?", a: "It sends power and data over one network cable, so IP cameras and access points do not need a separate power supply." },
    { q: "Do you label the cables?", a: "Yes. We route cables neatly and mark them, so any later change or repair is quick." },
  ],
  building: [
    { q: "What does ELV mean?", a: "Extra-low voltage. It covers systems such as CCTV, fire alarm, access control, intercom and networking in a building." },
    { q: "Can you connect the systems we already have?", a: "Often yes. It depends on the make and age of each system, so we check them on site before we recommend anything." },
    { q: "When should we involve you in a new building?", a: "As early as possible. Planning cable routes before the walls are finished saves time and cost." },
  ],
};
