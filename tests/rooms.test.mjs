import { describe, expect, it } from "vitest";
import { CATEGORIES } from "../lib/options";
import { ROOM_COLORS, assignRooms, roomFor } from "../lib/rooms";

describe("rooms", () => {
  it("gives every category its own room", () => {
    expect(new Set(CATEGORIES.map(roomFor)).size).toBe(CATEGORIES.length);
    expect(roomFor("Something new")).toBe("lounge");
  });

  it("puts one request in each room and never more than there are rooms", () => {
    const items = Array.from({ length: 12 }, (_, id) => ({ id, category: "Research" }));
    const rooms = assignRooms(items);
    expect(rooms.size).toBe(Object.keys(ROOM_COLORS).length);
    expect(rooms.get("survey")?.id).toBe(0);
    expect(new Set([...rooms.values()].map((item) => item.id)).size).toBe(rooms.size);
  });

  it("prefers a request's own room over spare ones", () => {
    const rooms = assignRooms([
      { id: 1, category: "Research" },
      { id: 2, category: "Research" },
      { id: 3, category: "Graphic Design" },
    ]);
    expect(rooms.get("poster")?.id).toBe(3);
    expect(rooms.size).toBe(3);
  });
});
