import type { CATEGORIES } from "@/lib/options";

/** Every category of work has a room in the house, with its own color and 3D set. */
export const ROOM_COLORS = {
  poster: "#ff9a82",
  zine: "#ffd43b",
  planting: "#9be37c",
  survey: "#8ce0f7",
  choir: "#ffadd0",
  garden: "#e0f27a",
  sound: "#a9b9ff",
  robot: "#ffbd70",
  lounge: "#c9b0ff",
} as const;

export type RoomName = keyof typeof ROOM_COLORS;

const BY_CATEGORY: Record<(typeof CATEGORIES)[number], RoomName> = {
  "Graphic Design": "poster",
  "Writing and Content": "zine",
  "Event Support": "planting",
  Research: "survey",
  Marketing: "choir",
  "Web Development": "garden",
  "UI/UX Design": "sound",
  "Software Engineering": "robot",
  Other: "lounge",
};

export function roomFor(category: string): RoomName {
  return Object.entries(BY_CATEGORY).find(([name]) => name === category)?.[1] ?? "lounge";
}

/** Gives each request its own room: the one for its category, or the nearest free one. */
export function assignRooms<T extends { category: string }>(items: T[]) {
  const free = new Set(Object.values(BY_CATEGORY));
  const rooms = new Map<RoomName, T>();
  const waiting: T[] = [];
  for (const item of items) {
    const room = roomFor(item.category);
    if (free.delete(room)) rooms.set(room, item);
    else waiting.push(item);
  }
  for (const room of free) {
    const item = waiting.shift();
    if (!item) break;
    rooms.set(room, item);
  }
  return rooms;
}
