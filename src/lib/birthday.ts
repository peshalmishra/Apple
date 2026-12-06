export type ThemeId =
  | "midnight-rose"
  | "golden-hour"
  | "ocean-dream"
  | "lavender-galaxy"
  | "candy-pop"
  | "black-gold";

export type BirthdayPageData = {
  slug: string;
  recipientFullName: string;
  recipientNickname: string;
  senderFullName: string;
  senderNickname: string;
  senderEmail?: string;
  birthday: string;
  theme: ThemeId;
  heroImage: string;
  portraitImage: string;
  senderImage: string;
  subtitle: string;
  letterPages: string[];
  compliments: string[];
  gallery: { image: string; caption: string; date: string; note: string }[];
  balloonMessages: string[];
  wheelPrizes: string[];
  scratchMessage: string;
  songUrl: string;
  voiceNoteUrl: string;
  openWhenLetters: { title: string; subtitle: string; message: string; unlockAt?: string }[];
  password?: string;
};

export const themeOptions: { id: ThemeId; name: string; description: string }[] = [
  { id: "midnight-rose", name: "Midnight Rose", description: "Navy, plum & rose" },
  { id: "golden-hour", name: "Golden Hour", description: "Warm amber glow" },
  { id: "ocean-dream", name: "Ocean Dream", description: "Blue & teal calm" },
  { id: "lavender-galaxy", name: "Lavender Galaxy", description: "Purple stardust" },
  { id: "candy-pop", name: "Candy Pop", description: "Pink, playful & bright" },
  { id: "black-gold", name: "Classic Black & Gold", description: "Timeless golden lines" },
];

export const ririBirthday: BirthdayPageData = {
  slug: "riri",
  recipientFullName: "Roshani",
  recipientNickname: "Riri",
  senderFullName: "Peshal",
  senderNickname: "Plpl",
  senderEmail: "peshalmishra13@gmail.com",
  birthday: "2026-12-09",
  theme: "midnight-rose",
  heroImage: "/images/hero-landscape.jpg",
  portraitImage: "/images/portrait.jpg",
  senderImage: "/images/sender.jpg",
  subtitle: "Today the world gets to celebrate the lovely person you are.",
  letterPages: [
    "Some people make ordinary days feel a little brighter just by being in them. You have always had that kind of magic, Roshani. I hope today gives a little of that joy right back to you.",
    "Thank you for the laughs that arrive at exactly the right time, for your kind heart, and for all the tiny memories that somehow become our favorite ones. Life is warmer with you in it.",
    "I hope this next trip around the sun brings you new places to wander, old friends to hug, brave dreams to chase, and so many reasons to smile. You deserve all the good things coming your way.",
    "Whenever you need a reminder: you are loved, you are appreciated, and you make more of a difference than you know. Keep being your wonderfully one-of-a-kind self.",
    "So here's to you, to every memory we've made, and to all the little adventures still waiting for us. Happy birthday, Riri. I'm always cheering you on.",
  ],
  compliments: [
    "You make people feel at home just by being yourself.",
    "Your laugh is contagious in the very best way.",
    "You notice the little things that make life beautiful.",
    "The world is kinder, brighter, and more fun with you in it.",
  ],
  gallery: [
    { image: "/images/memory-1.jpg", caption: "The day turned into an adventure", date: "Last summer", note: "The best plans are the ones we never planned." },
    { image: "/images/memory-2.jpg", caption: "Sunshine looks good on you", date: "Golden hour", note: "This smile could fix any Monday." },
    { image: "/images/memory-3.jpg", caption: "A little moment, a big memory", date: "One lovely day", note: "Let's make a hundred more like this." },
    { image: "/images/memory-4.png", caption: "Somewhere under the open sky", date: "On the road", note: "Anywhere is a good place with you." },
    { image: "/images/memory-5.jpg", caption: "A candid kind of perfect", date: "Just because", note: "Never stop being this wonderfully you." },
    { image: "/images/memory-6.jpg", caption: "One more for the memory jar", date: "A favorite evening", note: "Saving this one for a rainy day." },
  ],
  balloonMessages: [
    "You make every room brighter ✨",
    "Here's to your biggest dreams!",
    "You are someone's favorite person.",
    "More laughter, always.",
    "A little reminder: you are loved.",
    "Keep being your amazing self.",
    "The best is still ahead 💫",
    "Happy birthday, Riri! 🎂",
  ],
  wheelPrizes: ["A coffee date ☕", "One big hug 🤗", "You pick the playlist 🎶", "A tiny treat 🍰", "One wish, on me ✨", "A memory-making day 💌"],
  scratchMessage: "Your birthday wish is a whole day of doing exactly what makes you happy. Deal? 💖",
  songUrl: "https://www.youtube.com/watch?v=eh0oDTZyQ-E&list=RDeh0oDTZyQ-E&start_radio=1",
  voiceNoteUrl: "/voicenote.mp4",
  openWhenLetters: [
    { title: "Open when you miss me", subtitle: "For the days that feel a little far apart", message: "Close your eyes for a second and picture the biggest, silliest hug. I'm sending one your way right now. Distance doesn't change how much you're loved." },
    { title: "Open when you're sad", subtitle: "A soft place to land", message: "You don't have to be okay every minute. Take your time, breathe, and remember you don't have to carry everything alone. I'm only a message away." },
    { title: "Open when you need a laugh", subtitle: "Emergency silliness inside", message: "Remember: somewhere out there, a penguin just proposed with a pebble and got a yes. Romance is alive and well. Consider this your official permission to giggle." },
    { title: "Open when you need a boost", subtitle: "Your tiny cheer squad, on paper", message: "You have done hard things before, and you can do this too. I believe in you completely. Go show the day what a Riri can do." },
    { title: "Open on a rainy day", subtitle: "A little sunshine for later", message: "Rainy days are just the sky's way of making a cozy excuse. Make something warm, wrap up in a blanket, and know I'm wishing I could share the quiet with you." },
    { title: "Open just because", subtitle: "No special reason needed", message: "No occasion needed to tell you: you're one of my favorite people, and I'm really glad our paths crossed. That's the whole letter. That's the whole truth." },
  ],
};

export function recipientName(page: BirthdayPageData) {
  return page.recipientNickname.trim() || page.recipientFullName;
}

export function senderName(page: BirthdayPageData) {
  return page.senderNickname.trim() || page.senderFullName;
}
