import {
  BufferAttribute,
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
  type Material,
  type Object3D,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type Vec = [number, number, number];
type Finish = string | Material;

export const INK = "#2b0f2e";
export const RED = "#e8362b";
export const BLUE = "#2458e6";
export const YELLOW = "#ffd52e";
export const PINK = "#ff8fb8";
export const TEAL = "#3ec6c0";
export const GREEN = "#2f9d4c";
export const LIME = "#5fc04a";
export const WOOD = "#a3552e";
export const WHITE = "#ffffff";

const SKIN = ["#8a4b2d", "#f2b48c", "#c97b4e", "#5e3220", "#ffd0ae"];
const HAIR = ["#2b0f2e", "#d9482b", "#f6c445", "#6b3a1e", "#1f2a44"];

export const damp = (from: number, to: number, speed: number, dt: number) =>
  from + (to - from) * (1 - Math.exp(-speed * dt));

/** A wobble that starts strong at 1 and settles at 0. */
export const wobble = (energy: number, amount: number) =>
  Math.sin((1 - energy) * 16) * energy * amount;

const plain = new Map<string, MeshLambertMaterial>();
function finish(value: Finish) {
  if (typeof value !== "string") return value;
  let material = plain.get(value);
  if (!material) {
    material = new MeshLambertMaterial({ color: value });
    plain.set(value, material);
  }
  return material;
}

/** Unlit color, for lamps and screens. */
export const glow = (color: string) => new MeshBasicMaterial({ color, toneMapped: false });

export function add(
  parent: Object3D,
  geometry: BufferGeometry,
  look: Finish,
  at: Vec = [0, 0, 0],
  turn: Vec = [0, 0, 0],
) {
  const mesh = new Mesh(geometry, finish(look));
  mesh.position.set(...at);
  mesh.rotation.set(...turn);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export const box = (g: Object3D, [w, h, d]: Vec, look: Finish, at?: Vec, turn?: Vec) =>
  add(g, new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.28), look, at, turn);
export const ball = (g: Object3D, radius: number, look: Finish, at?: Vec) =>
  add(g, new SphereGeometry(radius, 16, 12), look, at);
export const rod = (g: Object3D, radius: number, h: number, look: Finish, at?: Vec, turn?: Vec) =>
  add(g, new CylinderGeometry(radius, radius, h, 20), look, at, turn);
export const cone = (
  g: Object3D,
  radius: number,
  h: number,
  look: Finish,
  at?: Vec,
  turn?: Vec,
  sides = 18,
) => add(g, new ConeGeometry(radius, h, sides), look, at, turn);
export const ring = (g: Object3D, radius: number, tube: number, look: Finish, at?: Vec) =>
  add(g, new TorusGeometry(radius, tube, 8, 28), look, at);
export const pill = (g: Object3D, radius: number, h: number, look: Finish, at?: Vec, turn?: Vec) =>
  add(g, new CapsuleGeometry(radius, h, 4, 10), look, at, turn);

const painted = new MeshLambertMaterial({ vertexColors: true });

/** Joins every plain mesh in a group into one, so a whole room costs one draw call. */
export function fuse(group: Object3D) {
  group.updateMatrixWorld(true);
  const toLocal = group.matrixWorld.clone().invert();
  const parts: BufferGeometry[] = [];
  const spent: Mesh[] = [];
  group.traverse((item) => {
    if (!(item instanceof Mesh) || !(item.material instanceof MeshLambertMaterial)) return;
    if (plain.get(`#${item.material.color.getHexString()}`) !== item.material) return;
    const source: BufferGeometry = item.geometry;
    const part = source.index ? source.toNonIndexed() : source.clone();
    part.applyMatrix4(toLocal.clone().multiply(item.matrixWorld));
    part.deleteAttribute("uv");
    const count = part.getAttribute("position").count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) item.material.color.toArray(colors, i * 3);
    part.setAttribute("color", new BufferAttribute(colors, 3));
    parts.push(part);
    spent.push(item);
  });
  if (!parts.length) return null;
  for (const mesh of spent) {
    mesh.removeFromParent();
    mesh.geometry.dispose();
  }
  const merged = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  const mesh = new Mesh(merged, painted);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export type Mood = "idle" | "wave" | "hop";

/** A small toy person. Height is about 0.6 at scale 1. */
export class Person {
  readonly body = new Group();
  mood: Mood = "idle";
  gait = 0;
  private readonly arms: Group[];
  private readonly legs: Group[];
  private readonly phase = Math.random() * 6;
  private base = 0;

  constructor(parent: Object3D, shirt: string, look: number, scale = 1.35) {
    const limb = (x: number, y: number, radius: number, length: number, color: string) => {
      const pivot = new Group();
      pivot.position.set(x, y, 0);
      pill(pivot, radius, length, color, [0, -0.08, 0]);
      this.body.add(pivot);
      return pivot;
    };
    this.legs = [-0.05, 0.05].map((x) => limb(x, 0.15, 0.036, 0.1, INK));
    this.arms = [-0.11, 0.11].map((x) => limb(x, 0.35, 0.031, 0.14, shirt));
    const torso = new Group();
    pill(torso, 0.1, 0.13, shirt, [0, 0.27, 0]);
    ball(torso, 0.105, SKIN[look % 5] ?? WHITE, [0, 0.5, 0]);
    ball(torso, 0.115, HAIR[(look * 2 + 1) % 5] ?? INK, [0, 0.537, -0.027]).scale.set(
      1,
      0.84,
      0.95,
    );
    for (const x of [-0.04, 0.04]) ball(torso, 0.014, INK, [x, 0.5, 0.1]);
    fuse(torso);
    this.body.add(torso);
    this.body.scale.setScalar(scale);
    parent.add(this.body);
  }

  place(x: number, y: number, z: number, turn = 0) {
    this.body.position.set(x, y, z);
    this.body.rotation.y = turn;
    this.base = y;
    return this;
  }

  move(dt: number, t: number) {
    const hop = this.mood === "hop";
    this.body.scale.y = this.body.scale.x * (1 + Math.sin(t * 2.4 + this.phase) * 0.025);
    this.body.position.y = this.base + (hop ? Math.abs(Math.sin(t * 5 + this.phase)) * 0.2 : 0);
    this.arms.forEach((arm, i) => {
      const side = i ? 1 : -1;
      arm.rotation.z = damp(arm.rotation.z, hop ? side * 2.4 : side * 0.15, 8, dt);
      const waving = this.mood === "wave" && i === 1;
      arm.rotation.x = waving ? -2.7 + Math.sin(t * 9) * 0.4 : damp(arm.rotation.x, 0, 8, dt);
    });
  }

  walk(speed: number, dt: number) {
    this.gait += dt * 12 * speed;
    const swing = Math.sin(this.gait) * 0.9 * Math.min(1, speed * 2);
    this.legs.forEach((leg, i) => (leg.rotation.x = i ? -swing : swing));
    this.arms.forEach((arm, i) => (arm.rotation.x = i ? swing : -swing));
    this.body.position.y = this.base + Math.abs(swing) * 0.06;
  }
}
