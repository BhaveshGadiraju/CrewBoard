// Fills a freshly reset local database with a fictional campus, for demos and design work.
// Everything goes through the same database functions the app uses.
import { localSupabase } from "./local-supabase.mjs";

const PASSWORD = "crewboard-demo"; // Local fixture only.
const { person } = localSupabase();
const days = (n) => new Date(Date.now() + n * 86_400_000).toISOString();

const cast = {
  maya: [
    "Maya Okafor",
    "Film club president, third-year history",
    ["film", "event planning"],
    ["graphic design"],
  ],
  eli: [
    "Eli Navarro",
    "Designer looking for a first portfolio piece",
    ["graphic design", "illustration"],
    ["film"],
  ],
  jo: [
    "Jo Lindqvist",
    "Runs the community garden",
    ["community outreach", "teaching"],
    ["photography"],
  ],
  sam: [
    "Sam Whitlock",
    "Computer science, likes small useful tools",
    ["front-end development", "web design"],
    ["hardware"],
  ],
  priya: [
    "Priya Raman",
    "Statistics and too many spreadsheets",
    ["data analysis", "statistics"],
    ["writing"],
  ],
  theo: [
    "Theo Marsh",
    "Photographer, usually behind the bike shed",
    ["photography", "video editing"],
    ["sound design"],
  ],
};

const people = {};
let skills;
for (const [key, [name, headline, can, wants]] of Object.entries(cast)) {
  const member = await person(`${key}@crewboard.test`, PASSWORD, { p_name: name });
  const { data } = await member.db.from("skills").select("id, name");
  skills ??= Object.fromEntries(data.map((skill) => [skill.name, skill.id]));
  await member.call("save_profile", {
    p_name: name,
    p_headline: headline,
    p_bio: "",
    p_skills: can.map((skill) => skills[skill]),
    p_interests: wants.map((skill) => skills[skill]),
    p_links: [],
  });
  people[key] = member;
}

async function community(admin, name, slug, kind, description, members, waiting = []) {
  await people[admin].call("create_community", {
    p_name: name,
    p_slug: slug,
    p_kind: kind,
    p_description: description,
    p_listed: true,
  });
  const { data } = await people[admin].db
    .from("communities")
    .select("id")
    .eq("slug", slug)
    .single();
  for (const key of [...members, ...waiting])
    await people[key].call("request_join", { p_slug: slug });
  for (const key of members) {
    await people[admin].call("decide_membership", {
      p_community: data.id,
      p_profile: people[key].id,
      p_decision: "approve",
    });
  }
  return data.id;
}

const campus = await community(
  "jo",
  "Riverside University",
  "riverside",
  "university",
  "Everyone making things at Riverside, from posters to compost bins.",
  ["maya", "eli", "sam", "priya", "theo"],
);
const film = await community(
  "maya",
  "Riverside Film Club",
  "riverside-film",
  "organization",
  "Weekly screenings and the occasional short of our own.",
  ["eli", "sam"],
  ["theo"],
);

const post = (owner, where, title, description, category, kind, due, needed, wanted, extra = {}) =>
  people[owner].call("save_task", {
    p_community: where,
    p_title: title,
    p_description: description,
    p_category: category,
    p_kind: kind,
    p_deadline: days(due),
    p_reward: extra.reward ?? "",
    p_commitment: extra.time ?? "",
    p_needed: needed,
    p_skills: wanted.map((skill) => skills[skill]),
  });
const apply = (who, task, message) =>
  people[who].call("apply_to_task", { p_task: task, p_message: message });
const accept = (owner, task, who) =>
  people[owner].call("decide_application", {
    p_task: task,
    p_applicant: people[who].id,
    p_accept: true,
  });
const say = (who, task, body, update = false) =>
  people[who].call("post_comment", { p_task: task, p_body: body, p_update: update });

// Finished work
const zine = await post(
  "maya",
  campus,
  "Cover for the spring zine",
  "A risograph cover in two colors.",
  "Graphic Design",
  "request",
  6,
  1,
  ["illustration"],
);
await apply("eli", zine, "I'd love to try two-color printing.");
await accept("maya", zine, "eli");
await people.maya.call("close_task", { p_task: zine, p_outcome: "completed" });

// Under way
const site = await post(
  "jo",
  campus,
  "Volunteer sign-up page for the garden",
  "We track shifts on paper. A simple page where people pick a morning would save us hours each week.",
  "Web Development",
  "project",
  18,
  2,
  ["front-end development", "photography"],
  { time: "2 hours a week" },
);
await apply("sam", site, "I can have a first version up this weekend.");
await apply("theo", site, "Happy to take the photos.");
await accept("jo", site, "sam");
await accept("jo", site, "theo");
await say("sam", site, "First version is ready to try. Shifts are grouped by day.");
await say("jo", site, "This is already better than the clipboard!");
await say("jo", site, "We're opening it to volunteers on Saturday.", true);

// Open
await post(
  "priya",
  campus,
  "Help me make a survey people will finish",
  "I'm studying how students get around campus. The questions are right but the form is dull and far too long.",
  "Research",
  "collaboration",
  12,
  1,
  ["user research", "writing"],
  { time: "About 3 hours" },
);
await post(
  "theo",
  campus,
  "Sound for a four-minute documentary",
  "It follows the night cleaners in the library. The picture is locked and I need someone to clean up the audio and add room tone.",
  "Other",
  "project",
  21,
  1,
  ["sound design", "film"],
  { reward: "Credit and a very good dinner" },
);
await post(
  "jo",
  campus,
  "Hands for the big planting day",
  "Forty raised beds and one morning. No experience needed, and we have gloves.",
  "Event Support",
  "volunteer",
  9,
  8,
  ["community outreach"],
  { time: "One morning", reward: "Lunch and seedlings" },
);
const poster = await post(
  "maya",
  film,
  "Poster for Friday's double feature",
  "One A3 poster for two 1970s thrillers. We have stills and a rough idea, and need someone with an eye for type.",
  "Graphic Design",
  "request",
  2.5,
  1,
  ["graphic design", "illustration"],
  { time: "About 3 hours", reward: "Free entry all term" },
);
await apply(
  "eli",
  poster,
  "I made the posters for our spring play and I'm free on Wednesday. Could I try a hand-lettered title?",
);
await apply("sam", poster, "Not a designer, but I can set type neatly.");

console.log(
  "Demo campus ready. Log in as maya@crewboard.test; the password is at the top of scripts/demo.mjs.",
);
