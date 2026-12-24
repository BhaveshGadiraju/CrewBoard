import {
  CanvasTexture,
  Group,
  MeshLambertMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  type Object3D,
} from "three";
import {
  BLUE,
  GREEN,
  INK,
  LIME,
  PINK,
  Person,
  RED,
  TEAL,
  WHITE,
  WOOD,
  YELLOW,
  ball,
  box,
  cone,
  fuse,
  glow,
  pill,
  ring,
  rod,
} from "@/components/house/kit";
import type { RoomName } from "@/lib/rooms";

export const ROOM = { width: 2.3, height: 1.75, depth: 1.9 };

type Pattern = "stripe" | "dot" | "check" | "wave" | "leaf";
/** What a finished room hands back: who lives there, and what moves. */
type Life = { people: Person[]; tick: (t: number) => void };
type Room = {
  wall: [string, string, Pattern];
  floor: string;
  light: string;
  /** `live` holds anything that moves. `still` is fused into a single mesh afterwards. */
  furnish: (live: Object3D, still: Object3D) => Life;
};

export function wallpaper([base, ink, pattern]: Room["wall"]) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const pen = canvas.getContext("2d");
  if (pen) {
    pen.fillStyle = base;
    pen.fillRect(0, 0, 256, 256);
    pen.fillStyle = pen.strokeStyle = ink;
    pen.lineWidth = 10;
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const x = i * 64 + 32;
        const y = j * 64 + 32;
        pen.beginPath();
        if (pattern === "stripe") {
          pen.fillRect(i * 64, 0, 26, 256);
        } else if (pattern === "dot") {
          pen.arc(x + (j % 2 ? 32 : 0), y, 9, 0, 7);
          pen.fill();
        } else if (pattern === "check") {
          if ((i + j) % 2) pen.fillRect(i * 64, j * 64, 64, 64);
        } else if (pattern === "wave") {
          pen.moveTo(x - 32, y);
          pen.quadraticCurveTo(x - 16, y - 22, x, y);
          pen.quadraticCurveTo(x + 16, y + 22, x + 32, y);
          pen.stroke();
        } else {
          pen.moveTo(x, y + 18);
          pen.lineTo(x, y - 6);
          pen.stroke();
          pen.beginPath();
          pen.ellipse(x - 9, y - 9, 13, 6, 0.7, 0, 7);
          pen.ellipse(x + 9, y - 9, 13, 6, -0.7, 0, 7);
          pen.fill();
        }
      }
    }
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.repeat.set(1.6, 1.25);
  return new MeshLambertMaterial({ map });
}

function table(g: Object3D, x: number, z: number, width: number, color = WOOD) {
  box(g, [width, 0.07, 0.5], color, [x, 0.55, z]);
  for (const side of [-1, 1])
    box(g, [0.07, 0.52, 0.4], color, [x + side * (width / 2 - 0.08), 0.27, z]);
}

function plant(g: Object3D, x: number, z: number) {
  rod(g, 0.11, 0.2, "#e07a3a", [x, 0.1, z]);
  ball(g, 0.16, GREEN, [x, 0.45, z]);
  ball(g, 0.12, GREEN, [x + 0.12, 0.36, z]);
  ball(g, 0.12, GREEN, [x - 0.12, 0.34, z]);
}

function picture(g: Object3D, x: number, y: number, w: number, h: number, color: string) {
  box(g, [w + 0.08, h + 0.08, 0.04], INK, [x, y, -0.86]);
  box(g, [w, h, 0.05], color, [x, y, -0.85]);
}

const FLAT: [number, number, number] = [Math.PI / 2, 0, 0];

/** One set for each kind of work. Each fills a box of ROOM size, standing on y = 0. */
export const ROOMS: Record<RoomName, Room> = {
  poster: {
    wall: ["#ff6a4d", "#ff8a6b", "stripe"],
    floor: "#a83a26",
    light: "#ffcf7a",
    furnish(live, still) {
      table(still, 0.35, -0.2, 1.1);
      box(live, [1.1, 0.72, 0.04], glow("#fff3cf"), [-0.25, 1.15, -0.85]);
      box(still, [0.5, 0.02, 0.36], WHITE, [0.45, 0.6, -0.2]);
      rod(still, 0.1, 0.025, RED, [0.4, 0.62, -0.2]);
      box(still, [0.3, 0.26, 0.2], INK, [0.8, 0.72, -0.25]);
      plant(still, -0.9, -0.5);
      const reels = [0.71, 0.93].map((x) => {
        const reel = new Group();
        reel.position.set(x, 0.98, -0.25);
        rod(reel, 0.13, 0.05, YELLOW, undefined, FLAT);
        for (let i = 0; i < 3; i++)
          ball(reel, 0.03, INK, [Math.cos(i * 2.1) * 0.07, Math.sin(i * 2.1) * 0.07, 0.03]);
        live.add(reel);
        fuse(reel);
        return reel;
      });
      return {
        people: [new Person(live, BLUE, 3).place(0.15, 0, 0.35, 2.7)],
        tick: (t) => reels.forEach((reel) => (reel.rotation.z = -t * 2)),
      };
    },
  },
  zine: {
    wall: ["#ffe552", "#ffc61a", "dot"],
    floor: "#c27a1a",
    light: "#ffd28a",
    furnish(live, still) {
      table(still, 0, -0.25, 1.3, BLUE);
      const sheets = [PINK, WHITE, TEAL, WHITE, RED].map((color, i) =>
        box(live, [0.24, 0.02, 0.32], color, [-0.45 + i * 0.22, 0.6, -0.25]),
      );
      box(still, [2, 0.02, 0.02], INK, [0, 1.48, -0.86]);
      [RED, WHITE, BLUE, PINK, WHITE, TEAL].forEach((color, i) =>
        box(still, [0.2, 0.27, 0.02], color, [-0.8 + i * 0.32, 1.33 - (i % 2) * 0.06, -0.86]),
      );
      [WHITE, PINK, WHITE].forEach((color, i) =>
        box(still, [0.34, 0.07, 0.26], color, [0.85, 0.09 + i * 0.08, 0.35], [0, i * 0.2, 0]),
      );
      return {
        people: [new Person(live, RED, 1).place(-0.3, 0, 0.35, 2.9)],
        tick: (t) =>
          sheets.forEach((sheet, i) => {
            const lift = Math.sin(t * 1.6 - i * 0.7);
            sheet.position.y = 0.6 + Math.max(0, lift) * 0.35;
            sheet.rotation.x = lift * 0.5;
          }),
      };
    },
  },
  planting: {
    wall: ["#8fe070", "#52b848", "leaf"],
    floor: "#8a5a2c",
    light: "#f3f7a8",
    furnish(live, still) {
      const plants: Group[] = [];
      [-0.55, 0.3].forEach((x, bed) => {
        box(still, [0.75, 0.24, 0.45], WOOD, [x, 0.12, -0.35]);
        box(still, [0.66, 0.05, 0.36], "#4a2417", [x, 0.24, -0.35]);
        for (let i = 0; i < 3; i++) {
          const sprout = new Group();
          sprout.position.set(x - 0.22 + i * 0.22, 0.26, -0.35);
          rod(sprout, 0.014, 0.24, GREEN, [0, 0.12, 0]);
          ball(sprout, 0.08, bed ? LIME : GREEN, [0.05, 0.22, 0]).scale.y = 0.45;
          ball(sprout, 0.08, GREEN, [-0.05, 0.26, 0]).scale.y = 0.45;
          if (bed) ball(sprout, 0.06, RED, [0, 0.33, 0]);
          live.add(sprout);
          fuse(sprout);
          plants.push(sprout);
        }
      });
      picture(still, 0.5, 1.15, 0.7, 0.55, "#bfe9ff");
      return {
        people: [
          new Person(live, PINK, 0).place(0.15, 0, 0.35, 0.3),
          new Person(live, YELLOW, 2, 1.2).place(-0.75, 0, 0.35, 0.6),
        ],
        tick: (t) =>
          plants.forEach((sprout, i) => sprout.scale.setScalar(0.85 + 0.3 * Math.sin(t * 1.5 + i))),
      };
    },
  },
  survey: {
    wall: ["#7fdcf5", "#4cc3e8", "check"],
    floor: "#1f7fa0",
    light: "#fff0c4",
    furnish(live, still) {
      box(still, [1.25, 0.8, 0.05], WOOD, [-0.2, 1.12, -0.85]);
      const notes = Array.from({ length: 8 }, (_, i) =>
        box(live, [0.2, 0.2, 0.02], [YELLOW, PINK, WHITE, LIME][i % 4] ?? WHITE, [
          -0.62 + (i % 4) * 0.28,
          i < 4 ? 1.3 : 0.98,
          -0.81,
        ]),
      );
      table(still, 0.45, -0.1, 0.8, WHITE);
      box(still, [0.36, 0.24, 0.03], INK, [0.45, 0.74, -0.2], [-0.2, 0, 0]);
      box(live, [0.32, 0.2, 0.03], glow("#d6f3ff"), [0.45, 0.745, -0.185], [-0.2, 0, 0]);
      plant(still, -0.85, -0.3);
      return {
        people: [new Person(live, GREEN, 0).place(0.15, 0, 0.4, 2.8)],
        tick: (t) =>
          notes.forEach((note, i) => {
            note.rotation.z = Math.sin(t * 1.2 + i * 2) * 0.12;
            note.scale.setScalar(1 + Math.max(0, Math.sin(t * 1.5 - i)) * 0.18);
          }),
      };
    },
  },
  choir: {
    wall: ["#ffa6cb", "#ff74ad", "wave"],
    floor: "#c23a7a",
    light: "#ffd9b0",
    furnish(live, still) {
      box(still, [1.7, 0.14, 0.7], RED, [0, 0.07, -0.4]);
      box(still, [1.7, 0.3, 0.35], "#a8261a", [0, 0.15, -0.62]);
      const singers = Array.from({ length: 7 }, (_, i) => {
        const front = i > 3;
        const singer = new Person(live, [BLUE, YELLOW, WHITE, TEAL][i % 4] ?? BLUE, i, 1);
        return singer.place(
          -0.66 + (i % 4) * 0.42 + (front ? 0.2 : 0),
          front ? 0.14 : 0.3,
          front ? -0.22 : -0.58,
        );
      });
      rod(still, 0.02, 0.7, INK, [0.75, 0.35, 0.35]);
      box(still, [0.32, 0.24, 0.03], WHITE, [0.75, 0.72, 0.35], [-0.4, 0, 0]);
      return {
        people: [new Person(live, RED, 4).place(0.3, 0, 0.45, 2.9), ...singers],
        tick: (t) =>
          singers.forEach((singer, i) => {
            singer.body.rotation.z = Math.sin(t * 1.7 + i * 0.7) * 0.14;
          }),
      };
    },
  },
  garden: {
    wall: ["#e6f58a", "#9fd23f", "leaf"],
    floor: "#a5713a",
    light: "#fff2b0",
    furnish(live, still) {
      table(still, 0, -0.3, 1.5, GREEN);
      for (let i = 0; i < 4; i++) {
        rod(still, 0.08, 0.14, "#e07a3a", [-0.55 + i * 0.36, 0.66, -0.35]);
        ball(still, 0.13, i % 2 ? LIME : GREEN, [-0.55 + i * 0.36, 0.84, -0.35]);
      }
      box(still, [0.6, 0.42, 0.04], INK, [0.5, 1.28, -0.85]);
      box(live, [0.54, 0.36, 0.05], glow("#d9ffd0"), [0.5, 1.28, -0.84]);
      for (const y of [1.05, 1.37]) box(still, [0.8, 0.04, 0.2], WOOD, [-0.55, y, -0.78]);
      for (let i = 0; i < 6; i++)
        ball(still, 0.08, [GREEN, PINK, LIME][i % 3] ?? GREEN, [
          -0.85 + (i % 3) * 0.3,
          1.14 + Math.floor(i / 3) * 0.32,
          -0.78,
        ]);
      const can = new Group();
      can.position.set(0.8, 0.95, 0.2);
      rod(can, 0.12, 0.2, BLUE);
      rod(can, 0.025, 0.28, BLUE, [-0.2, 0.05, 0], [0, 0, 0.9]);
      live.add(can);
      fuse(can);
      const drops = Array.from({ length: 5 }, () => ball(live, 0.02, glow("#8fd0ff")));
      return {
        people: [
          new Person(live, PINK, 0).place(-0.45, 0, 0.4, 0.2),
          new Person(live, BLUE, 4).place(0.95, 0, 0.42, -0.7),
        ],
        tick: (t) => {
          can.rotation.z = 0.35 + Math.sin(t * 2) * 0.12;
          drops.forEach((drop, i) => {
            const fall = (t * 1.4 + i / 5) % 1;
            drop.position.set(0.5 - fall * 0.05, 1.05 - fall * 0.4, 0.1 - fall * 0.3);
          });
        },
      };
    },
  },
  sound: {
    wall: ["#4a6bff", "#6f8bff", "check"],
    floor: "#2338b0",
    light: "#ffab6b",
    furnish(live, still) {
      table(still, 0, -0.35, 1.5, INK);
      box(still, [1.1, 0.08, 0.36], "#3d4c66", [0, 0.62, -0.32], [0.12, 0, 0]);
      const faders = Array.from({ length: 8 }, (_, i) =>
        box(live, [0.05, 0.05, 0.06], [RED, YELLOW, TEAL, WHITE][i % 4] ?? RED, [
          -0.42 + i * 0.12,
          0.68,
          -0.3,
        ]),
      );
      box(still, [1, 0.46, 0.04], "#0d1420", [0, 1.2, -0.85]);
      const bars = Array.from({ length: 9 }, (_, i) =>
        box(live, [0.07, 0.3, 0.03], glow(i % 2 ? TEAL : YELLOW), [-0.4 + i * 0.1, 1.2, -0.81]),
      );
      for (const x of [-0.85, 0.85]) {
        box(still, [0.34, 0.7, 0.34], "#0d1420", [x, 0.35, -0.55]);
        rod(still, 0.12, 0.04, YELLOW, [x, 0.42, -0.37], FLAT);
        rod(still, 0.07, 0.04, YELLOW, [x, 0.6, -0.37], FLAT);
      }
      return {
        people: [new Person(live, RED, 3).place(0.1, 0, 0.35, 2.8)],
        tick: (t) => {
          bars.forEach((bar, i) => {
            bar.scale.y = 0.3 + Math.abs(Math.sin(t * 4 + i * 1.3) * Math.cos(t * 1.7 + i)) * 1.1;
          });
          faders.forEach((fader, i) => (fader.position.z = -0.3 + Math.sin(t * 1.3 + i) * 0.1));
        },
      };
    },
  },
  robot: {
    wall: ["#ffb35c", "#ff8f3a", "dot"],
    floor: "#b85a1e",
    light: "#fff6d8",
    furnish(live, still) {
      box(still, [0.6, 0.18, 0.5], WOOD, [-0.35, 0.09, -0.2]);
      box(still, [0.62, 0.52, 0.44], TEAL, [-0.35, 0.46, -0.2]);
      box(still, [0.36, 0.08, 0.05], YELLOW, [-0.35, 0.48, 0.02]);
      const head = new Group();
      head.position.set(-0.35, 0.78, -0.2);
      box(head, [0.46, 0.34, 0.36], WHITE, [0, 0.17, 0]);
      for (const x of [-0.1, 0.1]) ball(head, 0.055, BLUE, [x, 0.19, 0.18]);
      rod(head, 0.012, 0.18, INK, [0, 0.42, 0]);
      ball(head, 0.045, RED, [0, 0.52, 0]);
      live.add(head);
      fuse(head);
      const wheel = new Group();
      wheel.position.set(0.45, 0.2, 0.35);
      rod(wheel, 0.2, 0.1, INK, undefined, FLAT);
      rod(wheel, 0.08, 0.12, YELLOW, undefined, FLAT);
      for (let i = 0; i < 3; i++)
        box(wheel, [0.03, 0.34, 0.11], "#5c6470", undefined, [0, 0, i * 1.05]);
      live.add(wheel);
      fuse(wheel);
      box(still, [0.9, 0.5, 0.03], "#ffcf9f", [0.45, 1.2, -0.86]);
      for (let i = 0; i < 5; i++)
        box(still, [0.04, 0.26 - (i % 2) * 0.08, 0.04], [RED, BLUE, INK][i % 3] ?? INK, [
          0.12 + i * 0.16,
          1.2,
          -0.82,
        ]);
      return {
        people: [new Person(live, YELLOW, 2).place(0.05, 0, 0.45, -2.2)],
        tick: (t) => {
          head.rotation.y = Math.sin(t * 0.9) * 0.8;
          head.rotation.z = Math.sin(t * 2.2) * 0.07;
          wheel.rotation.z = Math.sin(t) * 1.2;
          wheel.position.x = 0.5 + Math.sin(t) * 0.18;
        },
      };
    },
  },
  lounge: {
    wall: ["#9a6cff", "#b793ff", "stripe"],
    floor: "#5c36c4",
    light: "#ffd9f2",
    furnish(live, still) {
      rod(still, 0.8, 0.03, YELLOW, [0, 0.07, 0.2]);
      rod(still, 0.62, 0.035, "#ff74ad", [0, 0.075, 0.2]);
      rod(still, 0.4, 0.04, WHITE, [0, 0.08, 0.2]);
      box(still, [0.9, 0.24, 0.42], TEAL, [-0.53, 0.2, -0.5]);
      box(still, [0.9, 0.42, 0.16], TEAL, [-0.53, 0.42, -0.72]);
      box(still, [0.6, 0.5, 0.4], "#ff6a4d", [0.65, 0.3, -0.6]);
      cone(still, 0.17, 0.3, YELLOW, [0.7, 0.86, -0.74], [-1.9, 0, 0]);
      picture(still, -0.15, 1.2, 0.26, 0.32, YELLOW);
      picture(still, 0.2, 1.15, 0.26, 0.32, TEAL);
      const record = new Group();
      record.position.set(0.65, 0.57, -0.58);
      rod(record, 0.17, 0.03, INK);
      box(record, [0.1, 0.035, 0.03], YELLOW, [0.08, 0.005, 0]);
      live.add(record);
      fuse(record);
      return {
        people: [
          new Person(live, RED, 1, 1.25).place(0.15, 0.06, -0.15, -0.3),
          new Person(live, GREEN, 0, 1.25).place(-0.35, 0.06, 0.05, 0.6),
          new Person(live, WHITE, 2, 1.25).place(0.42, 0.06, 0.45, -0.7),
        ],
        tick: (t) => (record.rotation.y = t * 3),
      };
    },
  },
};

/** The four figures of the Crewboard mark, dancing in a circle. */
export function circleOfFour(parent: Object3D) {
  const circle = new Group();
  [RED, YELLOW, BLUE, GREEN].forEach((color, i) => {
    const spot = new Group();
    spot.rotation.y = (i * Math.PI) / 2;
    circle.add(spot);
    new Person(spot, color, i, 0.75).place(0, 0, 0.3).mood = "hop";
  });
  parent.add(circle);
  return circle;
}

export function cat() {
  const body = new Group();
  pill(body, 0.1, 0.22, INK, [0, 0.2, 0], [0, 0, Math.PI / 2]);
  ball(body, 0.11, INK, [0.22, 0.3, 0]);
  for (const z of [-0.05, 0.05]) {
    cone(body, 0.045, 0.1, INK, [0.22, 0.42, z], undefined, 8);
    ball(body, 0.022, YELLOW, [0.315, 0.32, z]);
    for (const x of [-0.12, 0.12]) pill(body, 0.03, 0.08, INK, [x, 0.08, z]);
  }
  ring(body, 0.09, 0.015, RED, [0.15, 0.26, 0]).rotation.y = Math.PI / 2;
  fuse(body);
  const tail = new Group();
  tail.position.set(-0.2, 0.22, 0);
  pill(tail, 0.03, 0.3, INK, [-0.06, 0.16, 0], [0, 0, 0.4]);
  body.add(tail);
  return { body, tail };
}
