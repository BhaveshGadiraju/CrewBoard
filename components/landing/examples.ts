import type { RoomName } from "@/lib/rooms";

export type Example = {
  room: RoomName;
  title: string;
  by: string;
  detail: string;
  skills: string[];
  due: string;
  time: string;
};

/** Made-up requests for the public page, which labels them as examples. */
export const EXAMPLES: Example[] = [
  {
    room: "poster",
    title: "Poster for Friday's double feature",
    by: "Maya, film club",
    detail: "Two 1970s thrillers, one A3 poster. We have stills and need an eye for type.",
    skills: ["graphic design", "illustration"],
    due: "Friday",
    time: "about 3 hours",
  },
  {
    room: "zine",
    title: "Cover for the spring zine",
    by: "Eli, second-year designer",
    detail: "Two colors, one drawing, 200 copies. Bring your own weird idea.",
    skills: ["illustration"],
    due: "in a week",
    time: "an afternoon",
  },
  {
    room: "planting",
    title: "Hands for the big planting day",
    by: "Jo, community garden",
    detail: "Forty raised beds and one morning. We have gloves. Stay for lunch.",
    skills: ["community outreach"],
    due: "Saturday",
    time: "one morning",
  },
  {
    room: "survey",
    title: "Help me make a survey people will finish",
    by: "Priya, statistics",
    detail: "The questions are right, but the form is far too long. Help me cut it in half.",
    skills: ["user research", "writing"],
    due: "in two weeks",
    time: "about 3 hours",
  },
  {
    room: "choir",
    title: "Arrange one song for eight voices",
    by: "Ana, sings alto",
    detail: "Eight friends, one song, no piano. We sing at the spring fair.",
    skills: ["music production"],
    due: "in two weeks",
    time: "a weekend",
  },
  {
    room: "garden",
    title: "Sign-up page for garden volunteers",
    by: "Jo, community garden",
    detail: "We track shifts on paper. A page where people pick a morning would save us hours.",
    skills: ["front-end development"],
    due: "in three weeks",
    time: "2 hours a week",
  },
  {
    room: "sound",
    title: "Sound for a four-minute documentary",
    by: "Theo, photographer",
    detail: "It follows the library's night cleaners. The picture is locked. The audio is not.",
    skills: ["sound design", "film"],
    due: "in three weeks",
    time: "two evenings",
  },
  {
    room: "lounge",
    title: "Hosts for Friday board games",
    by: "Noor, first-year rep",
    detail: "We have thirty games and nobody to explain the rules. Snacks included.",
    skills: ["event planning"],
    due: "Friday",
    time: "one evening",
  },
  {
    room: "robot",
    title: "Wheels for a library book robot",
    by: "Sam, computer science",
    detail: "It can read shelf labels, but it can't move. I have motors and a 3D printer.",
    skills: ["hardware"],
    due: "in a month",
    time: "3 hours a week",
  },
];
