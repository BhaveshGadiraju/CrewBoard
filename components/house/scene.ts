import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  InstancedMesh,
  Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NeutralToneMapping,
  Path,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  Shape,
  SphereGeometry,
  SpotLight,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from "three";
import {
  BLUE,
  INK,
  Person,
  PINK,
  RED,
  TEAL,
  WHITE,
  YELLOW,
  add,
  ball,
  box,
  cone,
  damp,
  fuse,
  glow,
  rod,
  wobble,
} from "@/components/house/kit";
import { ROOM, ROOMS, cat as makeCat, circleOfFour, wallpaper } from "@/components/house/rooms";
import { ROOM_COLORS, type RoomName } from "@/lib/rooms";

const COLS = 3;
const ROWS = 3;
const HALF = (COLS * ROOM.width) / 2;
const HEIGHT = ROWS * ROOM.height;
const ROOF = 1.55;
const GROUND = -HEIGHT / 2 - 0.3;
const FOV = 28;
const ATTIC = { width: 1.9, height: 0.86 };
/** Top left to bottom right. */
const PLAN: RoomName[] = [
  "poster",
  "zine",
  "planting",
  "survey",
  "choir",
  "garden",
  "sound",
  "lounge",
  "robot",
];

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
/** Repeatable scatter, so the garden looks the same on every visit. */
const scatter = (seed: number) => {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
};

export type Pick = { room: RoomName } | { attic: true } | null;

export type HouseOptions = {
  /** Rooms with someone in them. The rest stay dark. */
  lit: ReadonlySet<RoomName>;
  night: boolean;
  /** hero leaves space for a headline, street centers the house in a wide window. */
  frame: "hero" | "street";
  sign: string;
  /** Shows a single settled picture instead of moving. */
  still: boolean;
  onHover: (pick: Pick, x: number, y: number) => void;
  onPick: (pick: Pick) => void;
};

/** Lets the page answer clicks and paint before the next piece of work. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve));

/**
 * Builds the house inside `host`, one room at a time so the page stays responsive. Resolves
 * when the first picture is ready to draw. Rejects when WebGL isn't available or `signal` aborts.
 */
export async function createHouse(host: HTMLElement, options: HouseOptions, signal: AbortSignal) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  // A computer without a graphics chip gets a still picture instead of a slow page.
  let still = options.still || drawsInSoftware(renderer);
  // The check makes the page wait for the graphics chip.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", touchAction: "pan-y" });
  host.append(canvas);
  const pause = async () => {
    await breathe();
    if (!signal.aborted) return;
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    throw new Error("The house is no longer needed.");
  };

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 120);
  const house = new Group();
  house.position.y = GROUND;
  scene.add(house);

  // ---------- Light ----------
  const sky = new HemisphereLight("#ffffff", "#ffdcc4", 1);
  const sun = new DirectionalLight("#fff0d0", 1);
  sun.position.set(5, 9, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 32 });
  sun.shadow.normalBias = 0.03;
  const torch = new SpotLight("#fff1c4", 0, 34, 0.17, 0.6, 1);
  scene.add(sky, sun, torch, torch.target, new AmbientLight("#ffffff", 0.15));

  // ---------- Rooms ----------
  const buildRoom = (name: RoomName, i: number) => {
    const set = ROOMS[name];
    const group = new Group();
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    group.position.set(-HALF + ROOM.width * (col + 0.5), (ROWS - 1 - row) * ROOM.height, 0);
    house.add(group);
    const fixed = new Group();
    group.add(fixed);

    const inner = ROOM.width - 0.08;
    const back = new PlaneGeometry(inner, ROOM.height - 0.08);
    add(group, back, wallpaper(set.wall), [0, ROOM.height / 2, -ROOM.depth / 2 + 0.06]).castShadow =
      false;
    for (const side of [-1, 1]) {
      const wall = new PlaneGeometry(ROOM.depth, ROOM.height - 0.08);
      const at = (side * (ROOM.width - 0.16)) / 2;
      const turn = (-side * Math.PI) / 2;
      add(group, wall, set.wall[1], [at, ROOM.height / 2, 0], [0, turn, 0]).castShadow = false;
    }
    box(fixed, [inner, 0.05, ROOM.depth], set.floor, [0, 0.03, 0]);
    const life = set.furnish(group, fixed);
    fuse(fixed);

    const lamp = new Group();
    lamp.position.set(0, ROOM.height - 0.05, 0.1);
    rod(lamp, 0.01, 0.2, INK, [0, -0.1, 0]);
    cone(lamp, 0.16, 0.13, [RED, BLUE, YELLOW, PINK][i % 4] ?? RED, [0, -0.24, 0]);
    fuse(lamp);
    const bulb = glow(set.light);
    ball(lamp, 0.06, bulb, [0, -0.31, 0]).castShadow = false;
    group.add(lamp);
    const light = new PointLight(set.light, 0, 3.3, 1.4);
    light.position.set(0, ROOM.height - 0.45, 0.4);
    group.add(light);

    // Nobody home: dusk settles over the whole room.
    const shade = new MeshBasicMaterial({ color: "#1b2266", transparent: true, depthWrite: false });
    const dark = new Mesh(new PlaneGeometry(inner, ROOM.height - 0.1), shade);
    dark.position.set(0, ROOM.height / 2, ROOM.depth / 2 - 0.02);
    group.add(dark);

    const lit = options.lit.has(name);
    const people = life.people;
    for (const person of people) person.body.visible = lit;
    return {
      name,
      group,
      life,
      lamp,
      light,
      bulb,
      dark,
      shade,
      lit,
      on: still && lit ? 1 : 0,
      energy: 0,
      hush: 0,
    };
  };
  const rooms: ReturnType<typeof buildRoom>[] = [];
  for (const [i, name] of PLAN.entries()) {
    await pause();
    rooms.push(buildRoom(name, i));
  }
  await pause();

  // ---------- Walls and roof ----------
  const shell = new Group();
  house.add(shell);
  const brick = "#ff7f8e";
  for (let i = 0; i <= COLS; i++) {
    const outer = i === 0 || i === COLS;
    box(shell, [0.12, HEIGHT + 0.1, ROOM.depth + 0.1], outer ? brick : WHITE, [
      -HALF + i * ROOM.width,
      HEIGHT / 2,
      0,
    ]);
  }
  for (let i = 0; i <= ROWS; i++) {
    const width = COLS * ROOM.width + (i ? 0.12 : 0.5);
    box(shell, [width, 0.12, ROOM.depth + (i === ROWS ? 0.3 : 0.12)], WHITE, [
      0,
      i * ROOM.height,
      0,
    ]);
  }
  box(shell, [COLS * ROOM.width + 0.2, HEIGHT, 0.12], brick, [
    0,
    HEIGHT / 2,
    -ROOM.depth / 2 - 0.03,
  ]);
  const TILES = ["#14b8a6", "#0ea394", "#2dd4bf", "#14b8a6", "#0f9f92"];
  const eave = HALF + 0.4;
  const slope = Math.atan2(ROOF, eave);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const up = (i + 0.5) / 9;
      for (let j = 0; j < 5; j++)
        box(
          shell,
          [Math.hypot(eave, ROOF) / 9 + 0.05, 0.08, 0.48],
          TILES[(i * 2 + j * 3) % 5] ?? "#14b8a6",
          [side * eave * (1 - up), HEIGHT + 0.1 + ROOF * up, -ROOM.depth / 2 + 0.05 + j * 0.45],
          [0, 0, -side * (slope + 0.06)],
        );
    }
  }
  const chimney = HALF * 0.62;
  box(shell, [0.5, 1.35, 0.5], brick, [chimney, HEIGHT + ROOF * 0.38 + 0.55, -0.4]);
  box(shell, [0.62, 0.14, 0.62], WHITE, [chimney, HEIGHT + ROOF * 0.38 + 1.25, -0.4]);
  for (let floor = 1; floor < ROWS; floor++) {
    for (let col = 0; col < COLS; col++) {
      const x = -HALF + ROOM.width * (col + 0.5);
      const y = floor * ROOM.height;
      const z = ROOM.depth / 2 + 0.12;
      const planter = ["#ffd12e", "#ff8f3a", "#ff74ad"][(col + floor) % 3] ?? YELLOW;
      box(shell, [1.1, 0.13, 0.16], planter, [x, y - 0.02, z]);
      for (let k = 0; k < 7; k++) {
        const bloom = [RED, WHITE, PINK, YELLOW][(k + col + floor) % 4] ?? RED;
        ball(shell, 0.06, k % 2 ? "#5fc04a" : bloom, [x - 0.45 + k * 0.15, y + 0.08, z]);
      }
    }
  }
  fuse(shell);

  // ---------- Attic ----------
  const attic = new Group();
  attic.position.set(0, HEIGHT + 0.05, 0);
  house.add(attic);
  const gable = new Shape([
    new Vector2(-HALF * 0.93, 0),
    new Vector2(HALF * 0.93, 0),
    new Vector2(0, ROOF * 0.93),
  ]);
  const half = ATTIC.width / 2;
  gable.holes.push(
    new Path([
      new Vector2(-half, 0.04),
      new Vector2(-half, ATTIC.height),
      new Vector2(half, ATTIC.height),
      new Vector2(half, 0.04),
    ]),
  );
  const front = new Group();
  add(front, new ExtrudeGeometry(gable, { depth: 0.07, bevelEnabled: false }), WHITE, [0, 0, 0.72]);
  for (const side of [-1, 1])
    box(front, [0.09, ATTIC.height + 0.06, 0.12], YELLOW, [
      side * half,
      ATTIC.height / 2 + 0.02,
      0.8,
    ]);
  box(front, [ATTIC.width + 0.2, 0.09, 0.12], YELLOW, [0, ATTIC.height + 0.02, 0.8]);
  attic.add(front);
  fuse(front);
  const dusk = glow("#33409c");
  add(attic, new PlaneGeometry(ATTIC.width + 0.3, ATTIC.height + 0.1), dusk, [
    0,
    ATTIC.height / 2,
    -0.35,
  ]);
  const sign = new Group();
  sign.position.set(0, ATTIC.height + 0.02, 0.9);
  const board = new MeshBasicMaterial({
    map: paintSign(options.sign, host),
    transparent: true,
    toneMapped: false,
  });
  add(sign, new PlaneGeometry(1.37, 0.51), board, [0, -0.32, 0]).castShadow = false;
  attic.add(sign);

  // ---------- Sky and street ----------
  const bands = (
    [
      [15.5, "#2438bb", "#93deff"],
      [12, "#2f4bdb", "#a9e7ff"],
      [7.7, "#ff5f8d", "#c5f0ff"],
      [6.5, "#ff7f50", "#fff3b8"],
      [5.3, "#ffb03a", "#ffe680"],
      [3.9, "#ffe27a", "#fff7d1"],
    ] as const
  ).map(([radius, dark, day], i) => {
    const look = glow(dark);
    const mesh = new Mesh(new CircleGeometry(radius, 72), look);
    mesh.position.set(0, GROUND + HEIGHT * 0.93, -19 + i * 0.12);
    scene.add(mesh);
    return { mesh, look, dark: new Color(dark), day: new Color(day) };
  });

  const street = new Group();
  street.position.y = GROUND;
  scene.add(street);
  const grass = new MeshLambertMaterial({ color: "#3ecb74" });
  add(street, new CircleGeometry(17, 64), grass, [0, -0.06, 0], [-Math.PI / 2, 0, 0]).castShadow =
    false;
  const town = new Group();
  street.add(town);
  const PAINT = ["#ff8f3a", "#ff74ad", "#3cbde6", "#ffd12e", "#9a6cff", "#ff6a4d"];
  for (let i = 0; i < 13; i++) {
    const x = -15 + i * 2.5;
    const z = -11.5 - (i % 3);
    const h = 0.7 + (i % 4) * 0.16;
    box(town, [1.5, h, 1.2], PAINT[i % 6] ?? RED, [x, h / 2, z]);
    cone(town, 1.2, 0.55, PAINT[(i + 2) % 6] ?? RED, [x, h + 0.26, z], [0, Math.PI / 4, 0], 4);
    for (const side of [-0.32, 0.32])
      box(town, [0.28, 0.32, 0.05], "#ffe27a", [x + side, h * 0.55, z + 0.61]);
  }
  for (let i = 0; i < 9; i++)
    box(town, [0.9, 0.05, 0.4], i % 2 ? "#ffe9b8" : WHITE, [
      Math.sin(i) * 0.18,
      -0.03,
      ROOM.depth / 2 + 0.45 + i * 0.5,
    ]);
  box(town, [26, 0.03, 0.75], "#ffdf9e", [0, -0.045, ROOM.depth / 2 + 2.55]);
  for (const [x, z, color, size] of [
    [HALF + 1.5, -0.9, "#ff74ad", 1],
    [-HALF - 1.4, -1.2, "#ff8f3a", 1.05],
    [HALF + 3, -2.4, "#2bb673", 1.25],
    [-HALF - 3.2, -2.8, "#ffd12e", 1.1],
    [-HALF - 5.4, -1.8, "#2bb673", 0.95],
    [HALF + 5.2, -1.6, "#ff8f3a", 1],
  ] as const) {
    rod(town, 0.11 * size, 1.4 * size, "#7a4a2c", [x, 0.7 * size, z]);
    for (const [dx, y, radius] of [
      [0, 1.9, 0.72],
      [0.48, 1.55, 0.5],
      [-0.48, 1.6, 0.52],
    ] as const)
      ball(town, radius * size, color, [x + dx * size, y * size, z]);
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const x = side * (HALF + 0.55 + i * 0.42);
      const z = 0.5 + Math.sin(i * 2) * 0.4;
      ball(town, 0.26 + (i % 3) * 0.09, i % 2 ? "#1f9d57" : "#4fd07a", [x, 0.16, z]);
      ball(town, 0.06, [RED, YELLOW, WHITE][i % 3] ?? RED, [x, 0.42, z + 0.22]);
    }
  fuse(town);

  const stars = new BufferGeometry();
  stars.setAttribute(
    "position",
    new BufferAttribute(
      new Float32Array(
        Array.from({ length: 260 }, (_, i) => [
          mix(-24, 24, scatter(i)),
          mix(0, 16, scatter(i + 500)),
          -17.6,
        ]).flat(),
      ),
      3,
    ),
  );
  const starlight = new PointsMaterial({ color: "#ffffff", size: 0.09, transparent: true });
  scene.add(new Points(stars, starlight));

  const puffy = new MeshLambertMaterial({ color: "#ffffff" });
  const clouds = [
    [-9, 9.2, 1],
    [1, 10.6, 0.8],
    [9, 8.4, 1.2],
  ].map(([x = 0, y = 0, size = 1]) => {
    const cloud = new Group();
    for (const [dx, dy, radius] of [
      [0, 0, 0.8],
      [0.8, -0.1, 0.6],
      [-0.8, -0.1, 0.55],
    ] as const)
      add(cloud, new SphereGeometry(radius * size, 18, 12), puffy, [
        dx * size,
        dy * size,
        0,
      ]).castShadow = false;
    cloud.position.set(x, GROUND + y, -9);
    scene.add(cloud);
    return cloud;
  });

  const balloon = new Group();
  for (let i = 0; i < 10; i++)
    add(
      balloon,
      new SphereGeometry(0.62, 6, 18, (i * Math.PI) / 5, Math.PI / 5),
      [RED, YELLOW, WHITE, "#3cbde6", "#ff8f3a"][i % 5] ?? RED,
      [0, 0.95, 0],
    );
  box(balloon, [0.3, 0.22, 0.3], "#a3552e");
  fuse(balloon);
  new Person(balloon, PINK, 1, 0.62).place(0, -0.08, 0);
  scene.add(balloon);

  const walkers = (
    [
      [PINK, 1, 0.62, -7],
      [TEAL, 3, -0.5, 5],
      ["#ff8f3a", 0, 0.72, 1],
      [BLUE, 4, -0.56, -2.5],
    ] as const
  ).map(([shirt, look, speed, x], i) => ({
    person: new Person(street, shirt, look, 1.3).place(
      x,
      0,
      ROOM.depth / 2 + 2.55 + (i % 2 ? 0.2 : -0.14),
      (Math.sign(speed) * Math.PI) / 2,
    ),
    speed,
  }));

  // Fairy lights along the roof and the eaves. They brighten near the pointer.
  const BULBS = 60;
  const HUES = ["#ff4f8b", "#ffd12e", "#3ee0d0", "#ff7a3a", "#8fa0ff", "#8fe070"].map(
    (hue) => new Color(hue),
  );
  const bulbs = new InstancedMesh(new SphereGeometry(0.055, 8, 6), glow("#ffffff"), BULBS);
  const strung = Array.from({ length: BULBS }, (_, i) => {
    const roof = i < 36;
    const along = roof ? i / 35 : (i - 36) / 23;
    const x = (along * 2 - 1) * (HALF + (roof ? 0.42 : 0.1));
    const y = roof
      ? HEIGHT + 0.02 + ROOF * (1 - Math.abs(along * 2 - 1)) - Math.abs(Math.sin(i * 0.52)) * 0.09
      : HEIGHT - 0.12 - Math.abs(Math.sin(along * 12.5)) * 0.1;
    bulbs.setMatrixAt(i, new Matrix4().setPosition(x, y, roof ? 1.2 : 1.12));
    bulbs.setColorAt(i, HUES[i % 6] ?? new Color(WHITE));
    return { x, y };
  });
  house.add(bulbs);

  const { body: cat, tail } = makeCat();
  cat.scale.setScalar(0.85);
  cat.position.set(1.8, HEIGHT + 0.13, ROOM.depth / 2 + 0.17);
  house.add(cat);

  // Fireflies trail the pointer.
  const FLIES = still ? 0 : 60;
  const flies = Array.from({ length: FLIES }, (_, i) => ({
    at: new Vector3(scatter(i) * 6 - 3, scatter(i + 9) * 4 - 2, 3),
    speed: new Vector3(),
    pull: mix(1.4, 5, scatter(i + 20)),
    angle: scatter(i + 30) * 6,
    orbit: mix(0.15, 0.95, scatter(i + 40)),
  }));
  const swarm = new BufferGeometry();
  const flyAt = new BufferAttribute(new Float32Array(FLIES * 3), 3);
  const flyColor = new BufferAttribute(new Float32Array(FLIES * 3), 3);
  flies.forEach((_, i) => {
    const color = new Color(["#ffe27a", "#ff8fc0", "#7df0e0", "#ffb03a", WHITE][i % 5]);
    flyColor.setXYZ(i, color.r, color.g, color.b);
  });
  swarm.setAttribute("position", flyAt);
  swarm.setAttribute("color", flyColor);
  const cloudOfFlies = new Points(
    swarm,
    new PointsMaterial({
      map: softDot(),
      size: 0.26,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
    }),
  );
  cloudOfFlies.frustumCulled = false;
  scene.add(cloudOfFlies);

  // ---------- Camera ----------
  let width = 1;
  let height = 1;
  let ratio = Math.min(window.devicePixelRatio, 1.75);
  let night = options.night;
  let dusky = night ? 1 : 0;
  let focus: (typeof rooms)[number] | null = null;
  let hovered: Pick = null;
  let turn = 0;
  let party: { circle: Group; left: number } | null = null;
  const at = new Vector3();
  const look = new Vector3();
  const goalAt = new Vector3();
  const goalLook = new Vector3();
  const shift = new Vector2();
  const goalShift = new Vector2();
  const spare = new Vector3();
  const pointer = { x: 0, y: 0, seen: false, inside: false };
  const aim = new Vector3(0, 0, 2);
  const ray = new Raycaster();
  const glass = new Plane(new Vector3(0, 0, 1), -1.6);

  /** A tall hero, as on a phone: headline above, house below. */
  const narrow = () => options.frame === "hero" && width / height <= 1.05;

  function frameUp() {
    const tall = 2 * Math.tan((FOV * Math.PI) / 360);
    const aspect = width / height;
    const wide = aspect > 1.05;
    if (focus) {
      focus.group.getWorldPosition(spare);
      const size = ROOM.height / (options.frame === "street" ? 0.95 : wide ? 0.62 : 0.4);
      const distance = Math.max(size / tall, (ROOM.width * 1.15) / (tall * aspect * 0.7)) + 0.9;
      goalLook.set(spare.x, spare.y + ROOM.height / 2, 0);
      goalAt.set(spare.x, spare.y + ROOM.height / 2 + 0.2, distance);
      goalShift.set(options.frame === "hero" && wide ? -0.2 : 0, 0);
      if (options.frame === "hero" && !wide) goalShift.y = -0.24;
      return;
    }
    const hero = options.frame === "hero";
    const roomy = hero ? (wide ? [0.84, 0.54] : [0.56, 0.96]) : [0.9, 0.9];
    const [share = 1, across = 1] = roomy;
    const distance = Math.max(7.7 / (share * tall), 8.7 / (across * tall * aspect));
    goalLook.set(0, 0.62, 0);
    goalAt.set(0, 1.7, distance);
    goalShift.set(hero && wide ? 0.22 : 0, hero ? (wide ? 0.03 : 0.25) : 0);
  }

  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height);
    camera.aspect = width / height;
    frameUp();
    wake();
  }

  function settle() {
    at.copy(goalAt);
    look.copy(goalLook);
    shift.copy(goalShift);
  }

  // ---------- Pointer ----------
  function pickAt(x: number, y: number): Pick {
    const bounds = canvas.getBoundingClientRect();
    const spot = new Vector2(
      ((x - bounds.left) / bounds.width) * 2 - 1,
      1 - ((y - bounds.top) / bounds.height) * 2,
    );
    ray.setFromCamera(spot, camera);
    const toHouse = house.matrixWorld.clone().invert();
    const line = ray.ray.clone().applyMatrix4(toHouse);
    if (!line.intersectPlane(new Plane(new Vector3(0, 0, 1), -0.95), spare)) return null;
    if (Math.abs(spare.x) < half && spare.y > HEIGHT && spare.y < HEIGHT + ATTIC.height + 0.1)
      return { attic: true };
    const col = Math.floor((spare.x + HALF) / ROOM.width);
    const row = ROWS - 1 - Math.floor(spare.y / ROOM.height);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return null;
    const room = rooms[row * COLS + col];
    return room?.lit ? { room: room.name } : null;
  }

  function onMove(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = clamp(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -1.2, 1.2);
    pointer.y = clamp(1 - ((event.clientY - bounds.top) / bounds.height) * 2, -1.2, 1.2);
    pointer.seen = true;
    pointer.inside = event.target === canvas;
    const pick = pointer.inside ? pickAt(event.clientX, event.clientY) : null;
    if (pointer.inside || hovered) {
      const changed = JSON.stringify(pick) !== JSON.stringify(hovered);
      hovered = pick;
      canvas.style.cursor = pick ? "pointer" : "";
      options.onHover(pick, event.clientX - bounds.left, event.clientY - bounds.top);
      if (changed) wake();
    }
  }
  const onLeave = () => {
    options.onHover((hovered = null), 0, 0);
    wake();
  };
  const onClick = (event: MouseEvent) => options.onPick(pickAt(event.clientX, event.clientY));
  window.addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("click", onClick);

  // ---------- Every frame ----------
  const NIGHT = new Color("#c9d0ff");
  const DAY = new Color("#eefaff");
  const GRASS = { dark: new Color("#3ecb74"), day: new Color("#5fd873") };
  const CLOUD = { dark: new Color("#7d95ff"), day: new Color("#ffffff") };
  const shade = new Color();
  const OFF = new Color("#3a3e6b");
  let last = performance.now();
  let time = 0;
  let frames = 0;
  let slow = 0;
  let crawling = 0;
  let request = 0;
  let onScreen = true;
  let ready = false;

  function tick(now: number) {
    request = 0;
    const raw = (now - last) / 1000;
    const dt = still ? 10 : Math.min(0.05, raw);
    last = now;
    if (!still) time += dt;
    // Give up some sharpness if this computer can't keep up, and movement if it still can't.
    crawling = raw > 0.12 && raw < 2 ? crawling + 1 : 0;
    if (crawling > 12) still = true;
    if (frames++ > 30 && frames < 400 && ratio > 1) {
      slow += raw > 0.03 ? 1 : -0.5;
      if (slow > 25) {
        ratio = Math.max(1, ratio - 0.4);
        slow = 0;
        resize();
      }
    }

    dusky = damp(dusky, night ? 1 : 0, 3, dt);
    sky.intensity = mix(2.3, 1.75, dusky);
    sky.color.copy(DAY).lerp(NIGHT, dusky);
    sun.intensity = mix(2, 0.95, dusky);
    starlight.opacity = dusky;
    grass.color.copy(GRASS.day).lerp(GRASS.dark, dusky);
    puffy.color.copy(CLOUD.day).lerp(CLOUD.dark, dusky);
    bands.forEach((band, i) => {
      band.look.color.copy(band.day).lerp(band.dark, dusky);
      const small = narrow() && i > 1 ? 0.55 : 1;
      band.mesh.scale.setScalar(small * (1 + Math.sin(time * 0.5 + i * 0.7) * 0.012));
    });

    const rest = focus ? 0 : options.frame === "hero" ? -0.2 : 0.05;
    const lean = focus || still || !pointer.seen ? 0 : pointer.x * 0.12;
    turn = damp(turn, rest + lean, 1.6, dt);
    house.rotation.set(focus || still ? 0 : 0.03 - pointer.y * 0.02, turn, 0);

    ray.setFromCamera(new Vector2(pointer.x, pointer.y), camera);
    if (!pointer.seen) aim.set(Math.sin(time * 0.5) * 3, Math.cos(time * 0.7) * 1.6, 1.6);
    else if (ray.ray.intersectPlane(glass, spare)) aim.lerp(spare, 1 - Math.exp(-dt * 12));
    torch.intensity = still ? 0 : mix(0, 34, dusky);
    torch.position.set(aim.x * 0.6, aim.y + 1, 10.5);
    torch.target.position.set(aim.x, aim.y, 0);

    for (const [i, room] of rooms.entries()) {
      const hot = room === focus || (hovered && "room" in hovered && hovered.room === room.name);
      room.on = damp(room.on, room.lit ? 1 : 0, 5, dt);
      // The room someone points at slides out like a drawer while the others dim.
      const out = hot && room.lit && !focus ? 0.7 : 0;
      const quiet = !hot && !focus && hovered && "room" in hovered ? 0.5 : 0;
      room.hush = damp(room.hush, quiet, 9, dt);
      room.group.position.z = damp(room.group.position.z, out, 9, dt);
      room.energy *= Math.exp(-dt * 2.4);
      room.shade.opacity = Math.max(0.62 * (1 - room.on), room.hush);
      room.dark.visible = room.on < 0.99 || room.hush > 0.01;
      room.light.intensity = room.on * (hot ? mix(4.2, 6.4, dusky) : mix(1, 2.3, dusky));
      room.bulb.color.copy(OFF).lerp(shade.set(ROOMS[room.name].light), room.on);
      room.lamp.rotation.z =
        Math.sin(time * 4) * room.energy * 0.5 + Math.sin(time * 0.8 + i) * 0.03;
      if (!room.lit) continue;
      room.life.tick(time);
      room.life.people.forEach((person, n) => {
        if (n === 0 && !party) person.mood = hot ? "wave" : "idle";
        person.move(dt, time);
        if (n) return;
        const { scale, rotation } = person.body;
        scale.x = scale.z = 1.35 * (1 - wobble(room.energy, 0.2));
        if (hot) rotation.y = damp(rotation.y, 0.1, 6, dt);
      });
    }
    if (party) {
      party.left -= dt;
      party.circle.rotation.y = time * 1.6;
      party.circle.scale.setScalar(clamp(party.left * 2, 0, 1));
      if (party.left < 0) {
        party.circle.removeFromParent();
        party = null;
      }
    }

    sign.rotation.z = Math.sin(time * 1.7) * 0.06;
    house.worldToLocal(spare.copy(aim));
    const side = spare.x < 0 ? -1 : 1;
    const goal = side * clamp(Math.abs(spare.x), half + 0.35, HALF - 0.3);
    const step = clamp((goal - cat.position.x) * 1.6, -2.4, 2.4);
    if (!still) cat.position.x += step * dt;
    if (Math.abs(step) > 0.2) cat.rotation.y = damp(cat.rotation.y, step > 0 ? 0 : Math.PI, 9, dt);
    cat.position.y =
      HEIGHT + 0.13 + Math.abs(Math.sin(time * 10)) * Math.min(1, Math.abs(step)) * 0.05;
    tail.rotation.z = Math.sin(time * 2.2) * 0.35;

    strung.forEach((bulb, i) => {
      const near = Math.exp(-((bulb.x - spare.x) ** 2 + (bulb.y - spare.y) ** 2) * 0.9);
      const bright = clamp(0.6 + 0.4 * Math.sin(time * 2.2 - i * 0.55) + near, 0.4, 1);
      const hue = HUES[i % 6];
      if (hue)
        bulbs.setColorAt(
          i,
          shade
            .copy(hue)
            .multiplyScalar(bright)
            .lerp(DAY, near * 0.6),
        );
    });
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;

    if (!still) {
      for (const { person, speed } of walkers) {
        const { position } = person.body;
        position.x += speed * dt;
        if (Math.abs(position.x) > 11) position.x = -11 * Math.sign(speed);
        person.walk(Math.abs(speed), dt);
      }
      clouds.forEach((cloud, i) => {
        cloud.position.x += dt * (0.12 + i * 0.05);
        if (cloud.position.x > 14) cloud.position.x = -14;
      });
      flies.forEach((fly, i) => {
        fly.angle += dt * (1 + fly.pull * 0.4);
        spare.copy(aim);
        spare.x += Math.cos(fly.angle * 1.3 + i) * fly.orbit;
        spare.y += Math.sin(fly.angle + i * 2) * fly.orbit;
        fly.speed.add(spare.sub(fly.at).multiplyScalar(fly.pull * dt * 5));
        fly.speed.multiplyScalar(Math.exp(-dt * 3.4));
        fly.at.addScaledVector(fly.speed, dt * 3);
        flyAt.setXYZ(i, fly.at.x, fly.at.y, fly.at.z);
      });
      flyAt.needsUpdate = true;
    }
    balloon.position.set(
      -HALF + 0.35 + Math.sin(time * 0.25) * 0.35,
      GROUND + HEIGHT + (narrow() ? 0.5 : 1.4) + Math.sin(time * 0.6) * 0.18,
      -1.9,
    );
    balloon.rotation.y = time * 0.2;
    balloon.scale.setScalar(narrow() ? 0.6 : 1);

    if (focus) frameUp();
    const pace = still ? 1 : 1 - Math.exp(-dt * (focus ? 4.6 : 3.2));
    at.lerp(goalAt, pace);
    look.lerp(goalLook, pace);
    shift.lerp(goalShift, pace);
    camera.position.copy(at);
    camera.lookAt(look);
    camera.setViewOffset(width, height, -shift.x * width, -shift.y * height, width, height);
    if (still || frames % 2) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    if (!still) wake();
  }

  /** Draws only while someone can see it. */
  function wake() {
    if (ready && !request && onScreen && !document.hidden) request = requestAnimationFrame(tick);
  }
  const seen = new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? true;
    last = performance.now();
    wake();
  });
  seen.observe(host);
  const sized = new ResizeObserver(resize);
  sized.observe(host);
  document.addEventListener("visibilitychange", wake);
  resize();
  settle();
  if (!still) {
    // Start a few steps back, then arrive.
    at.z += 9;
    at.y += 2.5;
  }

  // The graphics chip prepares its programs in the background, then receives the shapes a
  // few at a time.
  const start = async () => {
    await renderer.compileAsync(scene, camera);
    const shapes: Object3D[] = [];
    scene.traverse((item) => {
      if (item.visible && (item instanceof Mesh || item instanceof Points)) shapes.push(item);
    });
    for (const shape of shapes) shape.visible = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    while (shapes.length && !signal.aborted) {
      for (const shape of shapes.splice(0, 40)) shape.visible = true;
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      await breathe();
    }
    for (const shape of shapes) shape.visible = true;
    ready = !signal.aborted;
    last = performance.now();
    wake();
  };

  const controls = {
    /** Lights the rooms that have someone in them. */
    light(lit: ReadonlySet<RoomName>) {
      for (const room of rooms) {
        const now = lit.has(room.name);
        if (now && !room.lit) room.energy = 1;
        room.lit = now;
        for (const person of room.life.people) person.body.visible = now;
      }
      wake();
    },
    night(on: boolean) {
      night = on;
      wake();
    },
    hover(name: RoomName | null) {
      hovered = name ? { room: name } : null;
      const room = rooms.find((item) => item.name === name);
      if (room) room.energy = Math.max(room.energy, 0.6);
      wake();
    },
    /** Steps into a room, or back out to the street. */
    enter(name: RoomName | null) {
      focus = rooms.find((item) => item.name === name) ?? null;
      if (focus) focus.energy = 1;
      frameUp();
      wake();
    },
    /** The crew forms: the room jumps for joy and four figures dance. */
    celebrate(name: RoomName) {
      const room = rooms.find((item) => item.name === name);
      if (!room || still) return;
      party?.circle.removeFromParent();
      room.energy = 1;
      for (const person of room.life.people) person.mood = "hop";
      const circle = circleOfFour(room.group);
      circle.position.set(-0.15, 0.06, 0.62);
      party = { circle, left: 5 };
    },
    dispose() {
      ready = false;
      cancelAnimationFrame(request);
      onScreen = false;
      seen.disconnect();
      sized.disconnect();
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      scene.traverse((item) => {
        if (!(item instanceof Mesh || item instanceof Points)) return;
        item.geometry.dispose();
        const looks: Material[] = Array.isArray(item.material) ? item.material : [item.material];
        for (const material of looks) {
          if ("map" in material && material.map instanceof CanvasTexture) material.map.dispose();
          material.dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
  try {
    await start();
  } catch (error) {
    controls.dispose();
    throw error;
  }
  if (signal.aborted) {
    controls.dispose();
    throw new Error("The house is no longer needed.");
  }
  return controls;
}
export type House = Awaited<ReturnType<typeof createHouse>>;

function drawsInSoftware(renderer: WebGLRenderer) {
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name: unknown = info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
  return /swiftshader|llvmpipe|software|basic render/i.test(String(name));
}

function paintSign(text: string, host: HTMLElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const family = getComputedStyle(host).getPropertyValue("--font-caprasimo") || "serif";
  const draw = () => {
    const pen = canvas.getContext("2d");
    if (!pen) return;
    pen.fillStyle = ROOM_COLORS.zine;
    pen.beginPath();
    pen.roundRect(4, 4, 504, 184, 26);
    pen.fill();
    pen.fillStyle = "#141a52";
    pen.font = `400 76px ${family}`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(text, 256, 100, 460);
    texture.needsUpdate = true;
  };
  draw();
  void document.fonts.load(`400 76px ${family}`).then(draw);
  return texture;
}

function softDot() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const pen = canvas.getContext("2d");
  if (pen) {
    const fade = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, "#ffffff");
    fade.addColorStop(0.35, "#ffffffd0");
    fade.addColorStop(1, "#ffffff00");
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 64, 64);
  }
  return new CanvasTexture(canvas);
}
