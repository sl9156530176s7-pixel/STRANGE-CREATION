import * as THREE from 'three';
import {
  createGhostFaceTexture,
  createGhostFaceBumpTexture,
  createGhostSariTexture,
  createGhostShroudAlphaTexture,
  createTatyaDenimTexture,
  createTatyaDollFaceTexture,
  createTatyaFabricBumpTexture,
  createTatyaHairTexture,
  createTatyaPlaidShirtTexture,
  createTatyaSkinBumpTexture,
} from './textures';
import { soundManager } from '../audio/SoundManager';
import { gameState } from './gameState';
import { getMansionFloorHeight, InteractiveObject } from './houseGeometry';

export type GhostState = 'patrol' | 'investigate' | 'search' | 'chase';

/**
 * Sacred Puja Prayer Shrine / Mantra Sanctuary (Ground Floor East-South Wing: X 6..20, Z 10.5..17).
 * Evil spirits (Tatya Vinchu & Kalapur Ghost) cannot enter this holy mantra-protected space.
 */
export function isInsideMantraSanctuary(x: number, y: number, z: number, margin = 0): boolean {
  return y < 2.5 && x >= 6.0 - margin && x <= 20.2 && z >= 10.4 - margin && z <= 17.2 + margin;
}

// Connected Multi-Floor Haveli Nav-Graph (all edges verified clear of walls, beds, tables & stair rails)
interface NavNode {
  x: number;
  y: number;
  z: number;
  neighbors: number[];
  roomOnly?: boolean;
  requiresExit?: boolean;
  requiresSecret?: boolean;
}

const MANSION_NAV_NODES: NavNode[] = [
  // 0..10: Upper Floor 2 North & East Wing (Y = 4.5)
  { x: 0.0, y: 4.5, z: -14.0, neighbors: [1, 2, 4], roomOnly: true },           // 0: Mystic Sanctum
  { x: 0.0, y: 4.5, z: -8.0, neighbors: [0, 11] },                              // 1: Sanctum Gate
  { x: -8.0, y: 4.5, z: -12.0, neighbors: [0, 3] },                             // 2: Secret Archive Arch
  { x: -12.0, y: 4.5, z: -12.0, neighbors: [2, 21], roomOnly: true },           // 3: Secret Library Archive (edge to 21 secret bookcase)
  { x: 8.0, y: 4.5, z: -14.0, neighbors: [0, 5] },                              // 4: Study West Arch
  { x: 11.2, y: 4.5, z: -14.0, neighbors: [4, 6, 7, 8], roomOnly: true },       // 5: Astrology Study West
  { x: 14.0, y: 4.5, z: -17.2, neighbors: [5, 7], roomOnly: true },             // 6: Astrology Study North
  { x: 15.2, y: 4.5, z: -11.2, neighbors: [5, 6, 8], roomOnly: true },          // 7: Astrology Study SE
  { x: 12.0, y: 4.5, z: -8.0, neighbors: [5, 7, 9] },                           // 8: Study Doorway
  { x: 12.8, y: 4.5, z: -4.8, neighbors: [8, 10, 12], roomOnly: true },         // 9: Doll Nursery
  { x: 15.6, y: 4.5, z: -4.8, neighbors: [9, 60] },                             // 10: Upper Washroom Door
  { x: 0.0, y: 4.5, z: -4.5, neighbors: [1, 16, 17, 25] },                      // 11: 2F North Mezzanine
  { x: 12.8, y: 4.5, z: 0.0, neighbors: [9, 13, 15] },                          // 12: Master-Nursery Arch
  { x: 6.0, y: 4.5, z: 0.0, neighbors: [12, 14, 15] },                          // 13: Inside Master Door
  { x: 8.5, y: 4.5, z: 4.0, neighbors: [13, 15], roomOnly: true },              // 14: Master Bed West
  { x: 15.2, y: 4.5, z: 4.0, neighbors: [12, 13, 14], roomOnly: true },         // 15: Master Bed East (wait: avoid straight across bed via 12/13)
  { x: 2.9, y: 4.5, z: 0.0, neighbors: [11, 13, 61] },                          // 16: East Mezzanine
  { x: -2.9, y: 4.5, z: 0.0, neighbors: [11, 18, 22] },                         // 17: West Mezzanine
  { x: -3.8, y: 4.5, z: 0.0, neighbors: [17, 19] },                             // 18: Guest Doorway
  { x: -6.8, y: 4.5, z: 1.5, neighbors: [18, 20, 62] },                         // 19: Guest Room East
  { x: -12.5, y: 4.5, z: 0.0, neighbors: [19, 21, 63] },                        // 20: Guest-Library Arch
  { x: -9.5, y: 4.5, z: -4.0, neighbors: [3, 20, 62], roomOnly: true },         // 21: Old Library
  // 22..24 + 64..69: 3F Attic (Y = 8.8)
  { x: -2.9, y: 4.5, z: 6.2, neighbors: [17, 23] },                             // 22: Attic Archway 2F
  { x: -6.0, y: 4.5, z: 6.8, neighbors: [22, 24] },                             // 23: Attic Stairs Bottom
  { x: -6.0, y: 8.8, z: 0.0, neighbors: [23, 64, 65] },                         // 24: Attic Stairs Top
  // 25..50: Central Stairs & Ground Floor (Y = 0)
  { x: 0.0, y: 4.5, z: -1.8, neighbors: [11, 26] },                             // 25: Top Central Stairs
  { x: 0.0, y: 0.0, z: 7.8, neighbors: [25, 27, 28, 29, 30] },                  // 26: Bottom Central Stairs
  { x: 0.0, y: 0.0, z: 13.5, neighbors: [26, 29, 56] },                         // 27: Foyer South
  { x: 0.0, y: 0.0, z: -3.5, neighbors: [26, 31], roomOnly: true },             // 28: Foyer North
  { x: 4.5, y: 0.0, z: 10.5, neighbors: [26, 27, 42] },                         // 29: Foyer East
  { x: -5.5, y: 0.0, z: 8.0, neighbors: [26, 43, 46] },                         // 30: Foyer West
  { x: 0.0, y: 0.0, z: -8.0, neighbors: [28, 32] },                             // 31: North Archway
  { x: 0.0, y: 0.0, z: -13.5, neighbors: [31, 33, 35], roomOnly: true },        // 32: Trophy Gallery
  { x: -6.0, y: 0.0, z: -14.0, neighbors: [32, 34] },                           // 33: Armoury Door
  { x: -14.0, y: 0.0, z: -14.0, neighbors: [33], roomOnly: true },              // 34: West Armoury
  { x: 6.0, y: 0.0, z: -14.0, neighbors: [32, 36] },                            // 35: Servant Door
  { x: 14.0, y: 0.0, z: -14.0, neighbors: [35, 37], roomOnly: true },           // 36: Servant Quarters
  { x: 7.8, y: 0.0, z: -8.0, neighbors: [36, 38] },                             // 37: Dining North Arch
  { x: 8.5, y: 0.0, z: -3.5, neighbors: [37, 39], roomOnly: true },             // 38: Dining Hall West
  { x: 13.5, y: 0.0, z: 0.2, neighbors: [38, 40] },                             // 39: Dining South
  { x: 13.5, y: 0.0, z: 1.5, neighbors: [39, 41] },                             // 40: Living Doorway
  { x: 9.8, y: 0.0, z: 5.5, neighbors: [40, 42], roomOnly: true },              // 41: Living Baithak
  { x: 7.5, y: 0.0, z: 8.2, neighbors: [29, 41] },                              // 42: Living-Foyer Edge
  { x: -10.5, y: 0.0, z: 7.5, neighbors: [30, 44, 45] },                        // 43: Kitchen Entry
  { x: -13.0, y: 0.0, z: 5.0, neighbors: [43, 46] },                            // 44: Kitchen Door
  { x: -10.2, y: 0.0, z: 12.2, neighbors: [43], roomOnly: true },               // 45: Kitchen South
  { x: -11.5, y: 0.0, z: 2.5, neighbors: [30, 44, 47, 49] },                    // 46: Storage South
  { x: -13.8, y: 0.0, z: 3.3, neighbors: [46, 48] },                            // 47: Ground Washroom Door
  { x: -16.2, y: 0.0, z: 3.5, neighbors: [47], roomOnly: true },                // 48: Ground Washroom
  { x: -14.8, y: 0.0, z: 0.0, neighbors: [46, 50], roomOnly: true },            // 49: Storage North
  { x: -17.15, y: 0.0, z: 0.2, neighbors: [49, 51] },                           // 50: Crypt Stairs Top
  // 51..55: Crypt (-1, Y = -3.0)
  { x: -17.15, y: -3.0, z: -7.2, neighbors: [50, 52] },                         // 51: Crypt Stairs Bottom
  { x: -12.8, y: -3.0, z: -11.2, neighbors: [51, 53], roomOnly: true },         // 52: River Boat Dock
  { x: -8.5, y: -3.0, z: -10.0, neighbors: [52, 54] },                          // 53: Crypt Dock East
  { x: -5.0, y: -3.0, z: -11.0, neighbors: [53, 55] },                          // 54: Bone Vault Arch
  { x: 0.2, y: -3.0, z: -11.2, neighbors: [54], roomOnly: true },               // 55: Bone Vault
  // 56..59: Courtyard & Garage (accessible once Grand Exit Door unsealed)
  { x: 0.0, y: 0.0, z: 19.5, neighbors: [27, 57], requiresExit: true },         // 56: Courtyard North
  { x: 4.2, y: 0.0, z: 24.5, neighbors: [56, 58], requiresExit: true, roomOnly: true }, // 57: UFO Courtyard
  { x: 12.0, y: 0.0, z: 23.0, neighbors: [57, 59], requiresExit: true },        // 58: Garage Driveway
  { x: 14.8, y: 0.0, z: 24.0, neighbors: [58], requiresExit: true, roomOnly: true }, // 59: East Garage Bus
  // 60..72: Extra interior room & clean doorway/arch nodes
  { x: 17.4, y: 4.5, z: -5.6, neighbors: [10], roomOnly: true },                // 60: Upper Master Washroom
  { x: 3.8, y: 4.5, z: 0.0, neighbors: [13, 16] },                              // 61: Master Door Threshold
  { x: -7.5, y: 4.5, z: 4.5, neighbors: [19, 63], roomOnly: true },             // 62: Guest Room South (routed cleanly via 19/20!)
  { x: -15.0, y: 4.5, z: 3.8, neighbors: [20, 62], roomOnly: true },            // 63: Guest Room West
  { x: -5.2, y: 8.8, z: -5.5, neighbors: [24, 65, 66], roomOnly: true },        // 64: Attic Doll Workshop
  { x: -2.0, y: 8.8, z: 2.5, neighbors: [24, 64, 69], roomOnly: true },         // 65: Attic Observatory West
  { x: -1.0, y: 8.8, z: -7.0, neighbors: [64, 67] },                            // 66: Seance Parlor Door
  { x: 2.0, y: 8.8, z: -6.5, neighbors: [66, 71], roomOnly: true },             // 67: Attic Seance West (avoids round table at 4.5,-6.5)
  { x: 7.5, y: 8.8, z: -6.5, neighbors: [71], roomOnly: true },                 // 68: Attic Seance East
  { x: 4.5, y: 8.8, z: 1.5, neighbors: [65, 71], roomOnly: true },              // 69: Attic Observatory Center
  { x: 7.8, y: 0.0, z: -11.5, neighbors: [36, 37] },                            // 70: Servant -> Dining North Approach (clear of Z=-8 wall corner!)
  { x: 4.5, y: 8.8, z: -1.5, neighbors: [67, 68, 69] },                         // 71: Seance -> Observatory Archway (clear of 3.5..5.5 walls!)
];

// Clean wall-verified edges:
// Kitchen doorway is centered at X=-12.0, Z=5.0 (previously -13.0 grazed wall end!)
MANSION_NAV_NODES[44].x = -12.0;
// Servant Quarters connects cleanly to Dining North Arch via node 70 (7.8, 0, -11.5)
MANSION_NAV_NODES[36].neighbors = [35, 70];
MANSION_NAV_NODES[37].neighbors = [38, 70];
// Master Doorway connection cleanly (16 East Mezz <-> 61 Master Door <-> 13 Inside Master Door)
MANSION_NAV_NODES[16].neighbors = [11, 61];
MANSION_NAV_NODES[13].neighbors = [12, 14, 15, 61];
MANSION_NAV_NODES[14].neighbors = [13];
MANSION_NAV_NODES[15].neighbors = [12, 13];
// Secret Library Bookcase link handled dynamically via gameState.secretPassageOpen; remove direct 21<->62 across wall!
MANSION_NAV_NODES[3].neighbors = [2];
MANSION_NAV_NODES[21].neighbors = [20];

const ROOM_NODE_INDICES: number[] = MANSION_NAV_NODES
  .map((n, idx) => (n.roomOnly ? idx : -1))
  .filter((idx) => idx >= 0);

// Zero-GC BFS buffers shared safely on main thread
const bfsQueue = new Int16Array(MANSION_NAV_NODES.length);
const bfsParent = new Int16Array(MANSION_NAV_NODES.length);
const bfsVisited = new Uint8Array(MANSION_NAV_NODES.length);
const _navRayOrigin = new THREE.Vector3();
const _navRayDir = new THREE.Vector3();
const _navRay = new THREE.Ray();
const _navRayHit = new THREE.Vector3();

function hasClearNavSegment(fromPos: THREE.Vector3, toX: number, toY: number, toZ: number, colliders?: THREE.Box3[]): boolean {
  if (!colliders || colliders.length === 0) return true;
  if (Math.abs(toY - fromPos.y) > 2.2) return false;
  const minY = Math.min(fromPos.y, toY) + 0.35;
  const maxY = Math.max(fromPos.y, toY) + 1.55;
  _navRayOrigin.set(fromPos.x, fromPos.y + 0.9, fromPos.z);
  _navRayDir.set(toX - _navRayOrigin.x, (toY + 0.9) - _navRayOrigin.y, toZ - _navRayOrigin.z);
  const segLen = _navRayDir.length();
  if (segLen < 0.05) return true;
  _navRayDir.divideScalar(segLen);
  _navRay.set(_navRayOrigin, _navRayDir);

  for (const box of colliders) {
    if (box.max.y < minY || box.min.y > maxY) continue;
    const hit = _navRay.intersectBox(box, _navRayHit);
    if (hit && _navRayOrigin.distanceTo(hit) < segLen - 0.12) {
      return false;
    }
  }
  return true;
}

function findNearestNavNode(pos: THREE.Vector3, colliders?: THREE.Box3[]): number {
  let bestIdx = 0;
  let bestScore = Infinity;
  for (let i = 0; i < MANSION_NAV_NODES.length; i++) {
    const n = MANSION_NAV_NODES[i];
    if (n.requiresExit && !gameState.exitUnlocked) continue;
    const dy = Math.abs(n.y - pos.y);
    const floorPenalty = dy > 2.1 ? dy * 30.0 : dy * 2.0;
    const clearBonus = colliders && hasClearNavSegment(pos, n.x, n.y, n.z, colliders) ? 0 : 18.0;
    const d = Math.hypot(n.x - pos.x, n.z - pos.z) + floorPenalty + clearBonus;
    if (d < bestScore) {
      bestScore = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function computeBfsPath(fromPos: THREE.Vector3, toPos: THREE.Vector3, colliders?: THREE.Box3[]): { goalNode: number; path: number[] } {
  const start = findNearestNavNode(fromPos, colliders);
  const goal = findNearestNavNode(toPos, colliders);
  if (start === goal) {
    return { goalNode: goal, path: [] };
  }

  bfsVisited.fill(0);
  bfsParent.fill(-1);
  let head = 0;
  let tail = 0;
  bfsQueue[tail++] = start;
  bfsVisited[start] = 1;

  let found = false;
  while (head < tail) {
    const cur = bfsQueue[head++];
    if (cur === goal) {
      found = true;
      break;
    }
    const curNode = MANSION_NAV_NODES[cur];
    const neighbors = curNode.neighbors;
    for (let i = 0; i < neighbors.length; i++) {
      const nb = neighbors[i];
      if (bfsVisited[nb]) continue;
      if (MANSION_NAV_NODES[nb].requiresExit && !gameState.exitUnlocked) continue;
      bfsVisited[nb] = 1;
      bfsParent[nb] = cur;
      bfsQueue[tail++] = nb;
    }
    if ((cur === 3 || cur === 21) && gameState.secretPassageOpen) {
      const sb = cur === 3 ? 21 : 3;
      if (!bfsVisited[sb]) {
        bfsVisited[sb] = 1;
        bfsParent[sb] = cur;
        bfsQueue[tail++] = sb;
      }
    }
  }

  if (!found) {
    return { goalNode: start, path: [start] };
  }

  const rev: number[] = [];
  let cur = goal;
  while (cur !== -1 && cur !== start) {
    rev.push(cur);
    cur = bfsParent[cur];
  }
  rev.reverse();
  return { goalNode: goal, path: rev };
}

/** Smooth soft radial ground contact shadow texture (created once, zero network requests) */
function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.36)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Vertex-sculpt Tatya Vinchu head centered on +Z with authentic broad cheeks tapering into a sharp V-shaped chin */
function createSculptedTatyaCraniumGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.34, 42, 34, -Math.PI / 2, Math.PI * 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Tall forehead crown + iconic wide cheekbones tapering cleanly into a pointed V-shape chin
    y *= 1.09;
    if (y >= -0.04 && y <= 0.16) {
      const cheekBell = Math.cos(((y - 0.04) / 0.14) * (Math.PI * 0.5));
      x *= 1.04 + Math.max(0, cheekBell) * 0.10;
    }

    // Authentic V-shape jaw & pointed puppet chin below cheek line (y < 0.0)
    if (y < 0.0) {
      const t = THREE.MathUtils.clamp(-y / 0.37, 0, 1);
      // Taper X sharply inward into a crisp V silhouette
      x *= 1.0 - Math.pow(t, 0.86) * 0.72;
      // Slightly narrow Z at sides while projecting center V-chin tip gently forward & down
      const centerProx = Math.max(0, 1.0 - Math.abs(x) / 0.22);
      y -= Math.pow(t, 1.4) * 0.045 * centerProx;
      if (z > 0.0) {
        z *= 1.0 - Math.pow(t, 1.15) * 0.18;
        z += Math.pow(t, 1.6) * 0.042 * centerProx;
      } else {
        z *= 1.0 - Math.pow(t, 1.0) * 0.34;
      }
    }

    if (z > 0.07) {
      // Soft recessed orbital eye sockets at x ≈ ±0.115, y ≈ 0.055
      for (const sx of [-0.115, 0.115]) {
        const dx = (x - sx) / 0.082;
        const dy = (y - 0.055) / 0.072;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0) {
          const factor = 1.0 - d2;
          z -= factor * factor * 0.055;
        }
      }

      // Full high puppet cheeks framing top of the V at x ≈ ±0.185, y ≈ -0.015
      for (const cx of [-0.185, 0.185]) {
        const dx = (x - cx) / 0.135;
        const dy = (y + 0.015) / 0.095;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0) {
          const factor = 1.0 - d2;
          z += factor * factor * 0.045;
        }
      }

      // Gentle smile-pocket recess above V-chin tip so mouth & painted smile sit cleanly
      if (y < -0.10 && y > -0.22 && Math.abs(x) < 0.115) {
        z -= 0.018 * (1.0 - Math.abs(x) / 0.115);
      }
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Vertex-sculpt a gaunt skull-like wraith head for Kalapur Ghost (face centered on +Z) */
function createSculptedGhostCraniumGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.28, 36, 28, -Math.PI / 2, Math.PI * 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Tall gaunt skull silhouette tapering sharply toward chin
    y *= 1.18;
    if (y < 0) {
      const chinT = Math.min(1, -y / 0.33);
      x *= 1.0 - chinT * 0.34;
    }

    if (z > 0.05) {
      // Deep hollowed orbital eye sockets at x ≈ ±0.092, y ≈ 0.045
      for (const sx of [-0.092, 0.092]) {
        const dx = (x - sx) / 0.075;
        const dy = (y - 0.045) / 0.07;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0) {
          const f = 1.0 - d2;
          z -= f * f * 0.085;
        }
      }

      // Sunken hollow cheeks below cheekbones
      for (const cx of [-0.12, 0.12]) {
        const dx = (x - cx) / 0.085;
        const dy = (y + 0.08) / 0.08;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0) {
          const f = 1.0 - d2;
          z -= f * f * 0.055;
        }
      }

      // Sharp protruding cheekbones (zygomatic arch)
      for (const zx of [-0.135, 0.135]) {
        const dx = (x - zx) / 0.075;
        const dy = (y - 0.005) / 0.045;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0) {
          z += (1.0 - d2) * 0.032;
        }
      }

      // Narrow protruding nasal bridge & brow ridge
      const nx = x / 0.032;
      const ny = (y + 0.015) / 0.075;
      if (nx * nx + ny * ny < 1.0) {
        z += (1.0 - (nx * nx + ny * ny)) * 0.042;
      }

      // Sunken open shriek mouth hollow
      const mx = x / 0.058;
      const my = (y + 0.165) / 0.068;
      if (mx * mx + my * my < 1.0) {
        z -= (1.0 - (mx * mx + my * my)) * 0.078;
      }
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Add subtle vertical cloth pleats to a LatheGeometry skirt/tunic */
function applyClothPleats(geo: THREE.BufferGeometry, radialAmplitude: number, lobes: number, minY: number, maxY: number) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.02) continue;
    const t = THREE.MathUtils.clamp((y - minY) / Math.max(0.001, maxY - minY), 0, 1);
    const ang = Math.atan2(z, x);
    const pleat = (Math.sin(ang * lobes + t * 1.4) + 0.45 * Math.cos(ang * (lobes * 2 - 1))) * radialAmplitude * (1.0 - t * 0.55);
    const scale = (r + pleat) / r;
    pos.setXYZ(i, x * scale, y, z * scale);
  }
  geo.computeVertexNormals();
}

export class KalapurGhost {
  public mesh: THREE.Group;
  public state: GhostState = 'patrol';
  public readonly role: 'primary' | 'partner';
  private startOrigin: THREE.Vector3;

  // Navigation & Path Cache (prevents doorway spinning/oscillation!)
  public position: THREE.Vector3;
  private waypoints: THREE.Vector3[];
  private currentWaypointIndex = 0;
  private targetPosition: THREE.Vector3 = new THREE.Vector3();
  private cachedPath: number[] = [];
  private cachedGoalNode = -1;
  private pathRefreshTimer = 0;

  // Speeds
  public patrolSpeed = 2.15;
  public chaseSpeed = 4.35;
  public currentSpeed = 2.15;

  // AI Timers & memory
  private stateTimer = 0;
  public sightKillTimer = 0;
  public stunTimer = 0;
  private chaseSteerSign = 1;
  private lastKnownPlayerPos: THREE.Vector3 = new THREE.Vector3();
  private hasDirectVision = false;
  private footstepTimer = 0;
  private floatOffset = 0;
  private tmpSearchSpot: THREE.Vector3 = new THREE.Vector3();

  // Ghost Meshes for animation
  private headMesh: THREE.Group;
  private leftArm: THREE.Group;
  private rightArm: THREE.Group;
  private shroudMesh: THREE.Mesh;
  private ghostTorsoGroup: THREE.Group;
  private ghostVeils: THREE.Mesh[] = [];
  private ghostIrisMat!: THREE.MeshStandardMaterial;
  private eyesLight: THREE.PointLight;
  private ghostAuraLight!: THREE.PointLight;

  // Tatya Vinchu specific parts
  public ghostGroup: THREE.Group;
  public tatyaGroup: THREE.Group;
  private tatyaBodyGroup: THREE.Group;
  private tatyaHead: THREE.Group;
  private tatyaJaw: THREE.Group;
  private tatyaLeftArm: THREE.Group;
  private tatyaRightArm: THREE.Group;
  private tatyaLeftLeg: THREE.Group;
  private tatyaRightLeg: THREE.Group;
  private tatyaBlade: THREE.Group;
  private tatyaIrisMat!: THREE.MeshStandardMaterial;
  private lastSpottedDialogueTime = 0;
  private isChantingDialogue = false;
  private breakerSabotageTimer = 60;
  private lastMantraWardTime = 0;

  // Reusable zero-GC scratch helpers
  private tmpGhostDir = new THREE.Vector3();
  private tmpToPlayer = new THREE.Vector3();
  private tmpRayOrigin = new THREE.Vector3();
  private tmpRay = new THREE.Ray();
  private tmpRayHit = new THREE.Vector3();
  private tmpMoveDir = new THREE.Vector3();
  private tmpBoxMin = new THREE.Vector3();
  private tmpBoxMax = new THREE.Vector3();
  private tmpNavStep = new THREE.Vector3();
  private tmpAltBox = new THREE.Box3();
  private navGoalIndex = 0;
  private visitedRooms = new Set<number>();
  private stuckTimer = 0;
  private totalStuckTime = 0;
  private lastStuckCheckPos = new THREE.Vector3();
  private killForwardScratch = new THREE.Vector3();
  private killOriginPos = new THREE.Vector3();

  public get activeVillain(): 'tatya' | 'ghost' {
    if (this.role === 'primary') {
      return gameState.settings.villainType === 'ghost' ? 'ghost' : 'tatya';
    }
    return gameState.settings.villainType === 'ghost' ? 'tatya' : 'ghost';
  }

  constructor(waypoints: THREE.Vector3[], role: 'primary' | 'partner' = 'primary', customStartPos?: THREE.Vector3) {
    this.waypoints = waypoints;
    this.role = role;
    this.startOrigin = customStartPos?.clone() || waypoints[0]?.clone() || new THREE.Vector3(0, 4.5, -14);
    this.position = this.startOrigin.clone();
    this.lastStuckCheckPos.copy(this.position);
    if (role === 'partner') {
      this.chaseSteerSign = -1;
      this.navGoalIndex = 32;
    }

    this.mesh = new THREE.Group();
    this.mesh.name = role === 'primary' ? 'KalapurVillain' : 'KalapurVillainPartner';
    this.mesh.position.copy(this.position);

    const contactShadowTex = createContactShadowTexture();
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
    });

    // =========================================================
    // 1. THE KALAPUR GHOST (Realistic Indian Haveli Wraith)
    // =========================================================
    this.ghostGroup = new THREE.Group();
    this.ghostGroup.name = 'KalapurGhost';

    const ghostShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), contactShadowMat);
    ghostShadow.rotation.x = -Math.PI / 2;
    ghostShadow.position.y = 0.015;
    this.ghostGroup.add(ghostShadow);

    this.ghostTorsoGroup = new THREE.Group();
    this.ghostGroup.add(this.ghostTorsoGroup);

    const ghostSariTex = createGhostSariTexture();
    const ghostAlphaTex = createGhostShroudAlphaTexture();
    const ghostFaceTex = createGhostFaceTexture();
    const ghostFaceBump = createGhostFaceBumpTexture();

    const sariMat = new THREE.MeshStandardMaterial({
      color: 0xf7f3eb,
      map: ghostSariTex,
      alphaMap: ghostAlphaTex,
      alphaTest: 0.40,
      emissive: 0x16141a,
      emissiveIntensity: 0.24,
      roughness: 0.85,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });

    const innerShadowMat = new THREE.MeshStandardMaterial({
      color: 0x100c0c,
      roughness: 0.95,
      side: THREE.DoubleSide,
    });

    const blouseMat = new THREE.MeshStandardMaterial({
      color: 0x6b171b,
      emissive: 0x1a0305,
      emissiveIntensity: 0.22,
      roughness: 0.82,
      metalness: 0.05,
    });

    const corpseSkinMat = new THREE.MeshStandardMaterial({
      map: ghostFaceTex,
      bumpMap: ghostFaceBump,
      bumpScale: 0.022,
      emissive: 0x1e242c,
      emissiveIntensity: 0.34,
      roughness: 0.60,
      metalness: 0.08,
    });

    const limbSkinMat = new THREE.MeshStandardMaterial({
      color: 0xd0c7b6,
      bumpMap: ghostFaceBump,
      bumpScale: 0.012,
      emissive: 0x1a1e24,
      emissiveIntensity: 0.26,
      roughness: 0.65,
      metalness: 0.06,
    });

    const ghostHairMat = new THREE.MeshStandardMaterial({
      color: 0x0c0a0b,
      roughness: 0.88,
      metalness: 0.1,
    });

    this.ghostIrisMat = new THREE.MeshStandardMaterial({
      color: 0xff3b00,
      emissive: 0xff2200,
      emissiveIntensity: 4.0,
      roughness: 0.10,
    });

    this.ghostAuraLight = new THREE.PointLight(0xdbeafe, 0.55, 4.2, 2.0);
    this.ghostAuraLight.position.set(0, 1.85, 0.25);
    this.ghostGroup.add(this.ghostAuraLight);
    this.ghostGroup.scale.setScalar(1.05);

    // Sculpted Pleated Sari Skirt (Outer tattered layer + Inner shadow core)
    const sariProfile = [
      new THREE.Vector2(0.76, 0.04),
      new THREE.Vector2(0.68, 0.35),
      new THREE.Vector2(0.54, 0.82),
      new THREE.Vector2(0.38, 1.32),
      new THREE.Vector2(0.27, 1.56),
      new THREE.Vector2(0.24, 1.68),
    ];
    const shroudGeo = new THREE.LatheGeometry(sariProfile, 28);
    applyClothPleats(shroudGeo, 0.045, 11, 0.04, 1.68);
    this.shroudMesh = new THREE.Mesh(shroudGeo, sariMat);
    this.shroudMesh.castShadow = true;
    this.ghostTorsoGroup.add(this.shroudMesh);

    const innerShroudGeo = new THREE.CylinderGeometry(0.22, 0.56, 1.55, 16, 1, true);
    const innerShroud = new THREE.Mesh(innerShroudGeo, innerShadowMat);
    innerShroud.position.y = 0.84;
    this.ghostTorsoGroup.add(innerShroud);

    // Sculpted Female Blouse Torso + Collarbone Neck Taper
    const blouseProfile = [
      new THREE.Vector2(0.23, 1.58),
      new THREE.Vector2(0.29, 1.82),
      new THREE.Vector2(0.32, 2.02),
      new THREE.Vector2(0.18, 2.13),
      new THREE.Vector2(0.10, 2.18),
    ];
    const blouseGeo = new THREE.LatheGeometry(blouseProfile, 20);
    const blouseMesh = new THREE.Mesh(blouseGeo, blouseMat);
    blouseMesh.scale.set(1.06, 1.0, 0.72);
    blouseMesh.castShadow = true;
    this.ghostTorsoGroup.add(blouseMesh);

    // Neck (Gaunt Tendon Column)
    const ghostNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.22, 12), limbSkinMat);
    ghostNeck.position.set(0, 2.22, 0.01);
    this.ghostTorsoGroup.add(ghostNeck);

    // Pleated Saree Waist Fold (blends red blouse cleanly into tattered white skirt)
    const waistDrape = new THREE.Mesh(
      new THREE.TorusGeometry(0.245, 0.045, 8, 22),
      sariMat
    );
    waistDrape.rotation.x = Math.PI / 2;
    waistDrape.scale.set(1.06, 0.78, 1.0);
    waistDrape.position.y = 1.60;
    this.ghostTorsoGroup.add(waistDrape);

    // Draped Diagonal Pallu Sash hugging chest -> left shoulder -> trailing smoothly behind torso
    const palluCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.20, 1.58, 0.16),
      new THREE.Vector3(0.02, 1.82, 0.20),
      new THREE.Vector3(-0.18, 2.04, 0.10),
      new THREE.Vector3(-0.20, 2.06, -0.06),
      new THREE.Vector3(-0.14, 1.64, -0.22),
      new THREE.Vector3(-0.08, 0.88, -0.40),
    ]);
    const palluGeo = new THREE.TubeGeometry(palluCurve, 24, 0.058, 8, false);
    palluGeo.scale(1.12, 1.0, 0.36);
    const palluMesh = new THREE.Mesh(palluGeo, sariMat);
    palluMesh.castShadow = true;
    this.ghostTorsoGroup.add(palluMesh);

    // Lower Tattered Sari Ribbon Shreds hanging from mid-skirt to floor (no stiff hip flaps)
    for (let v = 0; v < 4; v++) {
      const ang = (v / 4) * Math.PI * 2 + 0.78;
      const veilGeo = new THREE.PlaneGeometry(0.22, 0.92, 2, 4);
      veilGeo.translate(0, -0.46, 0);
      const veil = new THREE.Mesh(veilGeo, sariMat);
      veil.position.set(Math.cos(ang) * 0.44, 0.96, Math.sin(ang) * 0.44);
      veil.rotation.y = -ang + Math.PI / 2;
      veil.rotation.x = -0.18;
      this.ghostTorsoGroup.add(veil);
      this.ghostVeils.push(veil);
    }

    // --- Ghost Gaunt Head + Deep Pitch-Black Sockets + Glowing Pinpoint Eyes + Screaming Maw ---
    this.headMesh = new THREE.Group();
    this.headMesh.position.set(0, 2.42, 0.02);

    const ghostCranium = new THREE.Mesh(createSculptedGhostCraniumGeometry(), corpseSkinMat);
    ghostCranium.castShadow = true;
    this.headMesh.add(ghostCranium);

    // Pitch-Black Hollow Orbital Cavities + Fierce Glowing Crimson Pinpoint Eyes (no flat cornea glare)
    const ghostSocketMat = new THREE.MeshBasicMaterial({ color: 0x030102 });
    for (const side of [-1, 1]) {
      const sock = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), ghostSocketMat);
      sock.scale.set(1.0, 0.95, 0.65);
      sock.position.set(side * 0.088, 0.044, 0.195);
      const eyeGlint = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), this.ghostIrisMat);
      eyeGlint.position.set(side * 0.088, 0.044, 0.226);
      this.headMesh.add(sock, eyeGlint);
    }

    // Recessed Agonized Screaming Throat Hollow + Jagged Upper & Lower Teeth
    const mouthVoid = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), ghostSocketMat);
    mouthVoid.scale.set(0.84, 1.24, 0.42);
    mouthVoid.position.set(0, -0.162, 0.192);
    this.headMesh.add(mouthVoid);

    const ghostToothMat = new THREE.MeshStandardMaterial({ color: 0xd1c7aa, roughness: 0.48 });
    for (let gt = -2; gt <= 2; gt++) {
      const upperT = new THREE.Mesh(new THREE.ConeGeometry(0.0075, 0.022, 4), ghostToothMat);
      upperT.position.set(gt * 0.014, -0.125, 0.218 - Math.abs(gt) * 0.004);
      upperT.rotation.x = Math.PI;
      const lowerT = new THREE.Mesh(new THREE.ConeGeometry(0.0065, 0.018, 4), ghostToothMat);
      lowerT.position.set(gt * 0.013, -0.205, 0.21 - Math.abs(gt) * 0.004);
      this.headMesh.add(upperT, lowerT);
    }

    // Wet Matted Hair Scalp (Pulled back cleanly off forehead so face & eyes stay starkly visible!)
    const scalpCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.288, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.44),
      ghostHairMat
    );
    scalpCap.scale.set(1.04, 1.2, 1.04);
    scalpCap.rotation.x = -0.52;
    scalpCap.position.set(0, 0.035, -0.04);
    this.headMesh.add(scalpCap);

    // Cascading Wet Black Hair Curtain flowing behind Back & Neck
    const backHairGeo = new THREE.CylinderGeometry(0.27, 0.40, 1.25, 16, 4, true, Math.PI * 0.62, Math.PI * 0.96);
    const backHair = new THREE.Mesh(backHairGeo, ghostHairMat);
    backHair.position.set(0, -0.42, -0.07);
    this.headMesh.add(backHair);

    // Wavy Wet Side Tendrils framing temples/jawline without obscuring eyes or mouth
    for (let strand = 0; strand < 14; strand++) {
      const side = strand < 7 ? -1 : 1;
      const idx = strand % 7;
      const xStart = side * (0.20 + idx * 0.015);
      const zStart = 0.08 - idx * 0.034;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(xStart * 0.82, 0.26, zStart * 0.85),
        new THREE.Vector3(xStart * 1.04, 0.04, zStart + 0.015),
        new THREE.Vector3(xStart * 1.10, -0.26 - (idx % 3) * 0.1, zStart - 0.03),
        new THREE.Vector3(xStart * 1.18, -0.58 - (idx % 3) * 0.12, zStart - 0.08),
      ]);
      const lockGeo = new THREE.TubeGeometry(curve, 10, 0.012 + (idx % 2) * 0.004, 5, false);
      const lockMesh = new THREE.Mesh(lockGeo, ghostHairMat);
      this.headMesh.add(lockMesh);
    }

    this.ghostTorsoGroup.add(this.headMesh);

    // --- Articulated Skeletal Arms, Glass Bangles & 5 Crooked Clawed Fingers ---
    const bangleRedMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.15, metalness: 0.45 });
    const bangleGreenMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.15, metalness: 0.45 });
    const darkClawMat = new THREE.MeshStandardMaterial({ color: 0x1e1414, roughness: 0.35 });

    const buildGhostArm = (side: -1 | 1): THREE.Group => {
      const armGroup = new THREE.Group();
      armGroup.position.set(side * 0.34, 2.02, 0.02);

      // Seamless Rounded Blouse Shoulder Puff & Tapered Sleeve Cuff (no flat cylinder rims)
      const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), blouseMat);
      shoulderBall.scale.set(0.92, 1.15, 0.88);
      shoulderBall.position.set(side * -0.02, 0.01, 0);
      const sleeveCap = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.12, 6, 10), blouseMat);
      sleeveCap.position.set(side * 0.02, -0.09, 0.01);
      sleeveCap.rotation.z = side * -0.16;
      armGroup.add(shoulderBall, sleeveCap);

      // Gaunt Upper Arm
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.42, 10), limbSkinMat);
      upperArm.position.set(side * 0.05, -0.26, 0.05);
      upperArm.rotation.set(-0.35, 0, side * -0.12);
      armGroup.add(upperArm);

      // Slender Elbow & Reaching Forearm
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), limbSkinMat);
      elbow.position.set(side * 0.07, -0.45, 0.13);
      armGroup.add(elbow);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.44, 10), limbSkinMat);
      forearm.position.set(side * 0.05, -0.58, 0.32);
      forearm.rotation.set(-0.92, 0, side * 0.08);
      armGroup.add(forearm);

      // Wrist Glass Bangles (Traditional Indian Haveli Specter Detail)
      for (let b = 0; b < 3; b++) {
        const bangle = new THREE.Mesh(
          new THREE.TorusGeometry(0.042, 0.007, 6, 14),
          b % 2 === 0 ? bangleRedMat : bangleGreenMat
        );
        bangle.position.set(side * 0.04, -0.68 - b * 0.015, 0.46 + b * 0.02);
        bangle.rotation.x = 0.65;
        armGroup.add(bangle);
      }

      // Gaunt Skeletal Palm & 5 Crooked Elongated Clawed Fingers
      const hand = new THREE.Group();
      hand.position.set(side * 0.03, -0.74, 0.53);
      hand.rotation.x = -0.35;

      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), limbSkinMat);
      palm.scale.set(0.95, 0.55, 1.25);
      hand.add(palm);

      const fingerSpread = [-0.032, -0.014, 0.004, 0.022, 0.038];
      for (let f = 0; f < 5; f++) {
        const isThumb = (side === 1 && f === 0) || (side === -1 && f === 4);
        const fLen = isThumb ? 0.07 : 0.115 - Math.abs(f - 2) * 0.012;
        const fCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(fingerSpread[f], 0, 0.04),
          new THREE.Vector3(fingerSpread[f] * 1.15, -0.018, 0.04 + fLen * 0.6),
          new THREE.Vector3(fingerSpread[f] * 1.2, -0.052, 0.04 + fLen),
        ]);
        const fingerGeo = new THREE.TubeGeometry(fCurve, 6, 0.009, 5, false);
        const finger = new THREE.Mesh(fingerGeo, limbSkinMat);
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.032, 4), darkClawMat);
        claw.position.set(fingerSpread[f] * 1.2, -0.062, 0.04 + fLen + 0.01);
        claw.rotation.x = Math.PI * 0.72;
        hand.add(finger, claw);
      }
      armGroup.add(hand);
      return armGroup;
    };

    this.leftArm = buildGhostArm(-1);
    this.rightArm = buildGhostArm(1);
    this.ghostTorsoGroup.add(this.leftArm, this.rightArm);

    this.mesh.add(this.ghostGroup);

    // =========================================================
    // 2. TATYA VINCHOO (Lifelike Sculpted Zapatlela Puppet)
    // =========================================================
    this.tatyaGroup = new THREE.Group();
    this.tatyaGroup.name = 'TatyaVinchoo';

    const tatyaShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), contactShadowMat);
    tatyaShadow.rotation.x = -Math.PI / 2;
    tatyaShadow.position.y = 0.015;
    this.tatyaGroup.add(tatyaShadow);

    this.tatyaBodyGroup = new THREE.Group();
    this.tatyaGroup.add(this.tatyaBodyGroup);

    const tatyaPlaidTex = createTatyaPlaidShirtTexture();
    const tatyaFabricBump = createTatyaFabricBumpTexture();
    const tatyaDenimTex = createTatyaDenimTexture();
    const tatyaFaceTex = createTatyaDollFaceTexture();
    const tatyaSkinBump = createTatyaSkinBumpTexture();
    const tatyaHairTex = createTatyaHairTexture();

    const plaidMat = new THREE.MeshStandardMaterial({
      map: tatyaPlaidTex,
      bumpMap: tatyaFabricBump,
      bumpScale: 0.016,
      roughness: 0.82,
      metalness: 0.03,
    });

    const dollSkinMat = new THREE.MeshStandardMaterial({
      map: tatyaFaceTex,
      bumpMap: tatyaSkinBump,
      bumpScale: 0.008,
      roughness: 0.56,
      metalness: 0.02,
    });

    const dollLimbSkinMat = new THREE.MeshStandardMaterial({
      color: 0xf6cfc2,
      bumpMap: tatyaSkinBump,
      bumpScale: 0.006,
      roughness: 0.54,
      metalness: 0.02,
    });

    const bluePantMat = new THREE.MeshStandardMaterial({
      map: tatyaDenimTex,
      bumpMap: tatyaFabricBump,
      bumpScale: 0.014,
      roughness: 0.86,
      metalness: 0.03,
    });

    const ribbonBlueMat = new THREE.MeshStandardMaterial({
      color: 0x1d409c,
      roughness: 0.45,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });

    const shoeLeatherMat = new THREE.MeshStandardMaterial({
      color: 0x151414,
      roughness: 0.52,
      metalness: 0.12,
    });

    const woodSoleMat = new THREE.MeshStandardMaterial({
      color: 0x6b3211,
      roughness: 0.82,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd99b26,
      metalness: 0.88,
      roughness: 0.25,
    });

    const steelBladeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.94,
      roughness: 0.14,
    });

    const bloodMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.16,
      metalness: 0.12,
    });

    const teethMat = new THREE.MeshStandardMaterial({
      color: 0xfbf7ee,
      roughness: 0.28,
    });

    // Iconic Zapatlela fuzzy copper-auburn wool puppet hair matching real photo
    const tatyaAuburnHairMat = new THREE.MeshStandardMaterial({
      map: tatyaHairTex,
      color: 0xb84a22,
      roughness: 0.94,
      metalness: 0.02,
    });

    const tatyaBrowMat = new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      roughness: 0.65,
    });

    this.tatyaIrisMat = new THREE.MeshStandardMaterial({
      color: 0x4b2615,
      emissive: 0x660c04,
      emissiveIntensity: 0.14,
      roughness: 0.14,
    });

    // --- Flared Loose Tartan Smock Tunic (Authentic Zapatlela Loose Shirt Hem) ---
    const tunicProfile = [
      new THREE.Vector2(0.45, 0.58),
      new THREE.Vector2(0.43, 0.76),
      new THREE.Vector2(0.41, 1.02),
      new THREE.Vector2(0.36, 1.28),
      new THREE.Vector2(0.31, 1.44),
      new THREE.Vector2(0.18, 1.51),
    ];
    const tunicGeo = new THREE.LatheGeometry(tunicProfile, 26);
    applyClothPleats(tunicGeo, 0.018, 10, 0.58, 1.44);
    const tatyaTorso = new THREE.Mesh(tunicGeo, plaidMat);
    tatyaTorso.scale.set(1.06, 1.0, 0.88);
    tatyaTorso.castShadow = true;
    this.tatyaBodyGroup.add(tatyaTorso);

    // Sculpted Neck Stem
    const tatyaNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.18, 14), dollLimbSkinMat);
    tatyaNeck.position.set(0, 1.54, 0.02);
    this.tatyaBodyGroup.add(tatyaNeck);

    // Curved Folded Shirt Collar Band + Soft Rounded Lapels
    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.042, 8, 20), plaidMat);
    collarRing.rotation.x = Math.PI / 2 + 0.16;
    collarRing.position.set(0, 1.49, 0.03);
    this.tatyaBodyGroup.add(collarRing);

    // Iconic Royal Blue Ribbon Tie + Slanted Chest Tails Seated Cleanly Right Under the V-Chin
    const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), ribbonBlueMat);
    bowKnot.position.set(0, 1.48, 0.27);
    this.tatyaBodyGroup.add(bowKnot);

    for (const side of [-1, 1]) {
      const tailRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.20, 0.018), ribbonBlueMat);
      tailRibbon.position.set(side * 0.068, 1.38, 0.295);
      tailRibbon.rotation.z = side * -0.44;
      tailRibbon.rotation.x = -0.22;
      this.tatyaBodyGroup.add(tailRibbon);
    }

    // --- AUTHENTIC V-SHAPED TATYA HEAD (Wide Upper Cheeks -> Pointed V-Chin, Matching Real Photo) ---
    this.tatyaHead = new THREE.Group();
    this.tatyaHead.position.set(0, 1.81, 0.015);

    const headCranium = new THREE.Mesh(createSculptedTatyaCraniumGeometry(), dollSkinMat);
    headCranium.castShadow = true;
    this.tatyaHead.add(headCranium);

    // Expressive Brown-Hazel Doll Eyes with Maroon Eyelid Outline & Wet Catchlight Glint
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xfbf8f3, roughness: 0.16 });
    const eyelinerMat = new THREE.MeshStandardMaterial({ color: 0x7a211d, roughness: 0.48 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x090504, roughness: 0.08 });
    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const tatyaCorneaMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.04,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.26,
    });

    for (const side of [-1, 1]) {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.112, 0.056, 0.278);

      // Painted maroon-auburn eyelid rim framing the eye cleanly like real Tatya photo
      const eyeRim = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.0085, 8, 22), eyelinerMat);
      eyeRim.scale.set(1.12, 0.90, 0.9);
      eyeRim.position.z = 0.018;
      eyeRim.rotation.z = side * -0.08;
      eyeGroup.add(eyeRim);

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.050, 16, 14), scleraMat);
      sclera.scale.set(1.08, 0.88, 0.72);
      eyeGroup.add(sclera);

      const iris = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.012, 18), this.tatyaIrisMat);
      iris.rotation.x = Math.PI / 2;
      iris.position.z = 0.033;
      eyeGroup.add(iris);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 10), pupilMat);
      pupil.position.z = 0.037;
      eyeGroup.add(pupil);

      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), catchlightMat);
      glint.position.set(0.010, 0.010, 0.042);
      eyeGroup.add(glint);

      const cornea = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), tatyaCorneaMat);
      cornea.scale.set(1.08, 0.88, 0.74);
      eyeGroup.add(cornea);

      this.tatyaHead.add(eyeGroup);
    }

    // Distinct Arched Maroon-Auburn Eyebrows (Matched to photo arch)
    for (const side of [-1, 1]) {
      const browCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.056, 0.132, 0.308),
        new THREE.Vector3(side * 0.114, 0.150, 0.304),
        new THREE.Vector3(side * 0.174, 0.128, 0.278),
      ]);
      const browGeo = new THREE.TubeGeometry(browCurve, 10, 0.0095, 6, false);
      const brow = new THREE.Mesh(browGeo, tatyaBrowMat);
      this.tatyaHead.add(brow);
    }

    // Iconic Elongated Pointed Curved Puppet Nose (Narrow & downward curved like photo)
    const noseProfile = [
      new THREE.Vector2(0.025, 0.0),
      new THREE.Vector2(0.023, 0.036),
      new THREE.Vector2(0.019, 0.072),
      new THREE.Vector2(0.012, 0.100),
      new THREE.Vector2(0.002, 0.110),
    ];
    const noseGeo = new THREE.LatheGeometry(noseProfile, 16);
    noseGeo.rotateX(Math.PI / 2 + 0.34);
    const puppetNose = new THREE.Mesh(noseGeo, dollLimbSkinMat);
    puppetNose.position.set(0, 0.028, 0.305);
    this.tatyaHead.add(puppetNose);

    // Rounded Doll Ears High Beside Wide Cheeks
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), dollLimbSkinMat);
      ear.scale.set(0.46, 1.04, 0.82);
      ear.position.set(side * 0.362, 0.012, -0.01);
      ear.rotation.y = side * 0.25;
      this.tatyaHead.add(ear);
    }

    // Signature Upward-Curved Painted Scarlet Puppet Smile (Photo-matched grin!)
    const lipMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.26 });
    const upperLipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.088, -0.108, 0.256),
      new THREE.Vector3(-0.044, -0.132, 0.276),
      new THREE.Vector3(0.0, -0.140, 0.284),
      new THREE.Vector3(0.044, -0.132, 0.276),
      new THREE.Vector3(0.088, -0.108, 0.256),
    ]);
    const upperLip = new THREE.Mesh(new THREE.TubeGeometry(upperLipCurve, 14, 0.0085, 6, false), lipMat);
    this.tatyaHead.add(upperLip);

    // Subtle gleaming white inner smile line tucked cleanly inside smile seam
    const smileGleamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.074, -0.116, 0.258),
      new THREE.Vector3(0.0, -0.147, 0.282),
      new THREE.Vector3(0.074, -0.116, 0.258),
    ]);
    const smileGleam = new THREE.Mesh(new THREE.TubeGeometry(smileGleamCurve, 12, 0.006, 5, false), teethMat);
    this.tatyaHead.add(smileGleam);

    // Articulated Pointed V-Shaped Lower Chin & Jaw (Blends into V-line at rest, opens on chants)
    this.tatyaJaw = new THREE.Group();
    this.tatyaJaw.position.set(0, -0.165, 0.145);

    const chinGeo = new THREE.SphereGeometry(0.115, 16, 12, -Math.PI / 2, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58);
    const chinPos = chinGeo.attributes.position;
    for (let i = 0; i < chinPos.count; i++) {
      let cx = chinPos.getX(i);
      let cy = chinPos.getY(i);
      let cz = chinPos.getZ(i);
      // Taper chin bottom strictly into a narrow pointed V-apex matching headCranium
      const tChin = THREE.MathUtils.clamp(-cy / 0.115, 0, 1);
      cx *= 0.85 - tChin * 0.52;
      cz *= 0.92 - tChin * 0.28;
      chinPos.setXYZ(i, cx, cy, cz);
    }
    chinGeo.computeVertexNormals();
    const chinMesh = new THREE.Mesh(chinGeo, dollLimbSkinMat);
    chinMesh.position.set(0, -0.025, 0.032);
    this.tatyaJaw.add(chinMesh);

    const mouthDarkCavity = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x160303 })
    );
    mouthDarkCavity.scale.set(1.0, 0.42, 0.55);
    mouthDarkCavity.position.set(0, 0.015, 0.068);
    this.tatyaJaw.add(mouthDarkCavity);

    const lowerLipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.080, 0.044, 0.106),
      new THREE.Vector3(0, 0.006, 0.136),
      new THREE.Vector3(0.080, 0.044, 0.106),
    ]);
    const lowerLip = new THREE.Mesh(new THREE.TubeGeometry(lowerLipCurve, 12, 0.0085, 6, false), lipMat);
    this.tatyaJaw.add(lowerLip);
    this.tatyaHead.add(this.tatyaJaw);

    // Fuzzy Copper-Auburn Wool-Fur Hair Crown Framing Top of Wide Forehead (Matched to Photo!)
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.348, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.47),
      tatyaAuburnHairMat
    );
    hairCrown.scale.set(1.09, 1.07, 1.04);
    hairCrown.rotation.x = -0.60;
    hairCrown.position.set(0, 0.054, -0.036);
    this.tatyaHead.add(hairCrown);

    // Fluffy Curled Wool-Fur Tufts around upper crown, temples & nape
    const curlGeo = new THREE.DodecahedronGeometry(0.060, 1);
    for (let h = 0; h < 48; h++) {
      const t = h / 48;
      const angle = 0.36 + t * (Math.PI * 2 - 0.72);
      const rBase = 0.29 + (h % 3) * 0.026;
      const curl = new THREE.Mesh(curlGeo, tatyaAuburnHairMat);
      curl.scale.set(
        0.98 + (h % 3) * 0.14,
        0.86 + (h % 2) * 0.22,
        0.96 + ((h + 1) % 3) * 0.14
      );
      curl.position.set(
        Math.cos(angle) * rBase * 1.06,
        0.225 + Math.sin(h * 1.9) * 0.048,
        Math.sin(angle) * rBase - 0.045
      );
      curl.rotation.set(h * 0.7, angle, h * 0.5);
      this.tatyaHead.add(curl);
    }

    // Messy Fluffy Temple Tufts Framing Above Ears (Authentic wide-top silhouette)
    for (const side of [-1, 1]) {
      for (let sb = 0; sb < 3; sb++) {
        const tuft = new THREE.Mesh(curlGeo, tatyaAuburnHairMat);
        tuft.scale.set(0.92, 1.12, 0.90);
        tuft.position.set(side * (0.345 + sb * 0.012), 0.18 - sb * 0.056, 0.07 - sb * 0.015);
        this.tatyaHead.add(tuft);
      }
    }

    // Forehead Hairline Fringe with Subtle Center Arch (Matches photo parting)
    for (let b = -4; b <= 4; b++) {
      const bangCurl = new THREE.Mesh(curlGeo, tatyaAuburnHairMat);
      bangCurl.scale.set(0.84, 0.74, 0.86);
      const centerArchLift = Math.max(0, 1 - Math.abs(b) / 3.5) * 0.036;
      bangCurl.position.set(b * 0.048, 0.232 + centerArchLift, 0.225 - Math.abs(b) * 0.016);
      bangCurl.rotation.set(0.4, b * 0.22, b * 0.15);
      this.tatyaHead.add(bangCurl);
    }

    this.tatyaBodyGroup.add(this.tatyaHead);

    // --- Baggy Cobalt Blue Trousers + Stitched Rounded Leather Doll Shoes ---
    const buildTatyaLeg = (side: -1 | 1): THREE.Group => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.19, 0.62, 0);

      const pantProfile = [
        new THREE.Vector2(0.088, -0.52),
        new THREE.Vector2(0.145, -0.44),
        new THREE.Vector2(0.125, -0.28),
        new THREE.Vector2(0.162, -0.10),
        new THREE.Vector2(0.145, 0.0),
      ];
      const pantGeo = new THREE.LatheGeometry(pantProfile, 16);
      applyClothPleats(pantGeo, 0.012, 7, -0.52, 0.0);
      const pantMesh = new THREE.Mesh(pantGeo, bluePantMat);
      pantMesh.castShadow = true;
      legGroup.add(pantMesh);

      // Gathered Ankle Ribbon Cuff + Ties
      const ankleRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.016, 6, 14), ribbonBlueMat);
      ankleRibbon.rotation.x = Math.PI / 2;
      ankleRibbon.position.y = -0.51;
      legGroup.add(ankleRibbon);

      // Sculpted Rounded Leather Doll Shoe (Rounded Toe Cap + Ankle Boot Collar + Brown Sole)
      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(0, -0.57, 0.05);

      const vamp = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), shoeLeatherMat);
      vamp.scale.set(0.95, 0.68, 1.55);
      vamp.position.set(0, 0.0, 0.02);
      vamp.castShadow = true;
      shoeGroup.add(vamp);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.095, 0.09, 12), shoeLeatherMat);
      collar.position.set(0, 0.055, -0.025);
      shoeGroup.add(collar);

      const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.11, 0.032, 14), woodSoleMat);
      sole.scale.set(0.96, 1.0, 1.58);
      sole.position.set(0, -0.048, 0.02);
      shoeGroup.add(sole);

      legGroup.add(shoeGroup);
      return legGroup;
    };

    this.tatyaLeftLeg = buildTatyaLeg(-1);
    this.tatyaRightLeg = buildTatyaLeg(1);
    this.tatyaGroup.add(this.tatyaLeftLeg, this.tatyaRightLeg);

    // --- Articulated Connected Sleeves, 5-Fingered Puppet Hands with Glossy Red Nails & Dagger ---
    const buildTatyaArm = (side: -1 | 1): THREE.Group => {
      const armGroup = new THREE.Group();
      armGroup.position.set(side * 0.37, 1.38, 0.02);

      // Shoulder Round Cap
      const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), plaidMat);
      armGroup.add(shoulderCap);

      // Continuous Arm Rig tilted slightly outward and forward (negative X tilts -Y forward toward +Z)
      const armRig = new THREE.Group();
      armRig.rotation.set(-0.38, 0, side * 0.22);

      const sleeveProfile = [
        new THREE.Vector2(0.068, -0.44),
        new THREE.Vector2(0.105, -0.34),
        new THREE.Vector2(0.095, -0.18),
        new THREE.Vector2(0.115, -0.04),
        new THREE.Vector2(0.088, 0.02),
      ];
      const sleeveMesh = new THREE.Mesh(new THREE.LatheGeometry(sleeveProfile, 14), plaidMat);
      sleeveMesh.castShadow = true;
      armRig.add(sleeveMesh);

      // Gathered Blue Wrist Ribbon Cuff + Two Trailing Blue Cuff Ribbons (matching real photo)
      const cuffRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 6, 14), ribbonBlueMat);
      cuffRibbon.position.set(0, -0.435, 0);
      cuffRibbon.rotation.x = Math.PI / 2;
      armRig.add(cuffRibbon);

      for (const rOff of [-0.032, 0.032]) {
        const cuffTail = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.28, 0.006), ribbonBlueMat);
        cuffTail.position.set(side * 0.038 + rOff * 0.45, -0.57, 0.015);
        cuffTail.rotation.z = side * -0.14 + rOff * 1.4;
        cuffTail.rotation.x = 0.24;
        armRig.add(cuffTail);
      }

      const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), dollLimbSkinMat);
      wrist.position.set(0, -0.46, 0);
      armRig.add(wrist);

      // Plump 5-Fingered Puppet Hand extending seamlessly from wrist
      const hand = new THREE.Group();
      hand.position.set(0, -0.52, 0.03);
      hand.rotation.x = -0.35;

      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), dollLimbSkinMat);
      palm.scale.set(0.95, 0.72, 1.15);
      hand.add(palm);

      const fingerXs = [-0.042, -0.018, 0.004, 0.026, 0.046];
      for (let f = 0; f < 5; f++) {
        const isThumb = (side === 1 && f === 0) || (side === -1 && f === 4);
        const fLen = isThumb ? 0.048 : 0.074 - Math.abs(f - 2) * 0.008;
        const fCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(fingerXs[f], 0, 0.035),
          new THREE.Vector3(fingerXs[f] * 1.05, -0.012, 0.035 + fLen * 0.6),
          new THREE.Vector3(fingerXs[f] * 1.05, -0.032, 0.035 + fLen),
        ]);
        const finger = new THREE.Mesh(new THREE.TubeGeometry(fCurve, 5, 0.0125, 6, false), dollLimbSkinMat);
        // Glossy Red Lacquered Fingernail (iconic Tatya Vinchu detail!)
        const nail = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), bloodMat);
        nail.scale.set(0.9, 0.5, 1.3);
        nail.position.set(fingerXs[f] * 1.05, -0.027, 0.035 + fLen + 0.004);
        hand.add(finger, nail);
      }

      armRig.add(hand);
      armGroup.add(armRig);
      return armGroup;
    };

    this.tatyaLeftArm = buildTatyaArm(-1);
    this.tatyaRightArm = buildTatyaArm(1);

    // Ornate Curved Ritual Tantric Khanjari Dagger seated cleanly inside Right Hand (armRig child offset)
    this.tatyaBlade = new THREE.Group();
    this.tatyaBlade.position.set(0.09, -0.49, 0.22);
    this.tatyaBlade.rotation.set(Math.PI / 2 - 0.12, 0, 0.18);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.16, 10), brassMat);
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), brassMat);
    pommel.position.y = -0.095;
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 6, 12, Math.PI), brassMat);
    guard.position.y = 0.08;
    guard.rotation.z = Math.PI;
    this.tatyaBlade.add(grip, pommel, guard);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.022, 0.085);
    bladeShape.quadraticCurveTo(-0.03, 0.28, 0.016, 0.48);
    bladeShape.lineTo(0.055, 0.58);
    bladeShape.quadraticCurveTo(0.018, 0.34, 0.024, 0.085);
    bladeShape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    bladeGeo.center();
    const bladeMesh = new THREE.Mesh(bladeGeo, steelBladeMat);
    bladeMesh.position.set(0.012, 0.33, 0);

    const bloodTip = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.14, 6), bloodMat);
    bloodTip.position.set(0.038, 0.52, 0);
    bloodTip.rotation.z = -0.28;
    this.tatyaBlade.add(bladeMesh, bloodTip);

    this.tatyaRightArm.add(this.tatyaBlade);
    this.tatyaBodyGroup.add(this.tatyaLeftArm, this.tatyaRightArm);

    this.mesh.add(this.tatyaGroup);

    // Gentle localized facial eye gleam (never blows out faces or illuminates rooms in Dark Mode)
    this.eyesLight = new THREE.PointLight(0xff1800, 0.45, 2.5, 2.2);
    this.eyesLight.position.set(0, 1.82, 0.52);
    this.mesh.add(this.eyesLight);

    // Configure initial active villain
    this.updateVillainModel();
    this.selectNextWaypoint();
  }

  public updateVillainModel() {
    const isPresentInHouse = this.role === 'primary' || gameState.settings.villainType === 'both';
    const isTatya = this.activeVillain === 'tatya';
    this.mesh.visible = isPresentInHouse;
    this.tatyaGroup.visible = isPresentInHouse && isTatya;
    this.ghostGroup.visible = isPresentInHouse && !isTatya;
    this.ghostAuraLight.visible = isPresentInHouse && !isTatya;
    this.eyesLight.visible = isPresentInHouse;
    this.eyesLight.position.y = isTatya ? 1.80 : 2.52;
  }

  private selectNextWaypoint() {
    // Pick an unvisited room from all accessible rooms across 4 floors so Tatya patrols everywhere cleanly!
    const candidates = ROOM_NODE_INDICES.filter((idx) => {
      const node = MANSION_NAV_NODES[idx];
      if (node.requiresExit && !gameState.exitUnlocked) return false;
      return !this.visitedRooms.has(idx) && idx !== this.navGoalIndex;
    });
    const pool =
      candidates.length > 0
        ? candidates
        : (() => {
            this.visitedRooms.clear();
            return ROOM_NODE_INDICES.filter((idx) => {
              const node = MANSION_NAV_NODES[idx];
              if (node.requiresExit && !gameState.exitUnlocked) return false;
              return idx !== this.navGoalIndex;
            });
          })();

    if (pool.length > 0) {
      this.navGoalIndex = pool[Math.floor(Math.random() * pool.length)];
      this.visitedRooms.add(this.navGoalIndex);
      const goal = MANSION_NAV_NODES[this.navGoalIndex];
      this.targetPosition.set(goal.x, goal.y, goal.z);
    } else if (this.waypoints.length > 0) {
      this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
      this.targetPosition.copy(this.waypoints[this.currentWaypointIndex]);
    }
    this.cachedPath.length = 0;
    this.pathRefreshTimer = 0;
  }

  private getNextNavTarget(goalPos: THREE.Vector3, colliders: THREE.Box3[]): THREE.Vector3 {
    const sameFloor = Math.abs(this.position.y - goalPos.y) <= 1.8;
    const hDistGoal = Math.hypot(this.position.x - goalPos.x, this.position.z - goalPos.z);

    // If very close on the same floor with clear LoS, walk straight toward goal without snapping to a node behind us
    if (sameFloor && hDistGoal < 3.4 && hasClearNavSegment(this.position, goalPos.x, goalPos.y, goalPos.z, colliders)) {
      this.tmpNavStep.copy(goalPos);
      return this.tmpNavStep;
    }

    const goalNode = findNearestNavNode(goalPos, colliders);
    if (goalNode !== this.cachedGoalNode || this.cachedPath.length === 0 || this.pathRefreshTimer <= 0) {
      const res = computeBfsPath(this.position, goalPos, colliders);
      this.cachedGoalNode = res.goalNode;
      this.cachedPath = res.path;
      this.pathRefreshTimer = 0.45;
    }

    while (this.cachedPath.length > 0) {
      const node = MANSION_NAV_NODES[this.cachedPath[0]];
      const hDist = Math.hypot(this.position.x - node.x, this.position.z - node.z);
      const vDist = Math.abs(this.position.y - node.y);
      if (hDist < 0.78 && vDist < 0.85) {
        this.cachedPath.shift();
      } else {
        this.tmpNavStep.set(node.x, node.y, node.z);
        return this.tmpNavStep;
      }
    }

    if (sameFloor && hasClearNavSegment(this.position, goalPos.x, goalPos.y, goalPos.z, colliders)) {
      this.tmpNavStep.copy(goalPos);
    } else {
      const fallback = MANSION_NAV_NODES[goalNode];
      this.tmpNavStep.set(fallback.x, fallback.y, fallback.z);
    }
    return this.tmpNavStep;
  }

  // AI Update Tick
  public update(
    delta: number,
    playerPos: THREE.Vector3,
    isPlayerHiding: boolean,
    isPlayerSprinting: boolean,
    isPlayerCrouching: boolean,
    isPlayerMoving: boolean,
    isFlashlightOn: boolean,
    colliders: THREE.Box3[],
    onCatchPlayer: () => void,
    interactives?: InteractiveObject[],
    otherVillainPos?: THREE.Vector3,
    onAlertPartner?: (pos: THREE.Vector3) => void,
    reportToGlobalHUD = true
  ) {
    this.stateTimer += delta;
    this.pathRefreshTimer = Math.max(0, this.pathRefreshTimer - delta);
    this.floatOffset += delta * 2.5;

    const isTatya = this.activeVillain === 'tatya';
    const basePatrolSpeed = isTatya ? 2.15 : 2.42;
    const baseChaseSpeed = isTatya ? 4.25 : 4.68;
    const diff = gameState.settings.difficulty || 'normal';
    const dayScale = 1 + (gameState.currentDay - 1) * 0.08;
    const speedMult = (diff === 'hardcore' ? 1.24 : diff === 'nightmare' ? 1.12 : 1.0) * dayScale;
    const hearingMult = (diff === 'hardcore' ? 1.32 : diff === 'nightmare' ? 1.16 : 1.0) * dayScale;

    // 00. Sacred Vibhuti Stun State: freezes villain completely in trembling crouch
    if (this.stunTimer > 0) {
      this.stunTimer = Math.max(0, this.stunTimer - delta);
      if (reportToGlobalHUD) {
        gameState.villainStunTimer = this.stunTimer;
      }
      this.currentSpeed = 0;
      this.sightKillTimer = 0;
      this.state = 'patrol';
      if (reportToGlobalHUD) {
        gameState.ghostState = 'patrol';
        gameState.ghostAlertLevel = 0;
        gameState.screenGlitchIntensity = 0;
      }
      this.eyesLight.color.setHex(0xf59e0b);
      this.eyesLight.intensity = 0.75 + Math.sin(performance.now() * 0.03) * 0.35;

      const tremble = Math.sin(performance.now() * 0.045) * 0.14;
      if (isTatya) {
        this.tatyaHead.rotation.z = tremble;
        this.tatyaHead.rotation.x = 0.32;
        this.tatyaJaw.rotation.x = 0;
        this.tatyaLeftArm.rotation.x = 0.6;
        this.tatyaRightArm.rotation.x = 0.6;
        this.tatyaBodyGroup.rotation.x = 0.14;
      } else {
        this.headMesh.rotation.z = tremble;
        this.headMesh.rotation.x = 0.3;
        this.leftArm.rotation.x = 0.45;
        this.rightArm.rotation.x = 0.45;
      }

      if (this.stunTimer === 0) {
        this.eyesLight.color.setHex(0xff1100);
        this.eyesLight.intensity = 0.9;
        if (isTatya) {
          this.tatyaHead.rotation.x = 0;
          this.tatyaBodyGroup.rotation.x = 0;
          soundManager.playTatyaVoiceChant(0, true);
        } else {
          this.headMesh.rotation.x = 0;
          this.leftArm.rotation.x = 0;
          this.rightArm.rotation.x = 0;
        }
        soundManager.playPuppetScreech();
        gameState.showSubtitle(
          isTatya ? "Tatya Vinchu shakes off the Vibhuti ash! 'OM PHAT SWAHA!'" : 'The Kalapur Ghost shrieks back into the hunt!',
          3200
        );
        gameState.notify();
      }
      return;
    }
    if (reportToGlobalHUD) {
      gameState.villainStunTimer = 0;
    }

    // Villain Breaker Sabotage: cuts power to plunge haveli into darkness periodically
    if (gameState.breakerPowerOn && this.state !== 'chase' && this.position.y >= -0.6) {
      this.breakerSabotageTimer -= delta * (diff === 'hardcore' ? 1.5 : diff === 'nightmare' ? 1.2 : 1.0);
      if (this.breakerSabotageTimer <= 0) {
        this.breakerSabotageTimer = diff === 'hardcore' ? 45 + Math.random() * 25 : 65 + Math.random() * 35;
        gameState.breakerPowerOn = false;
        soundManager.playBreakerOutage();
        gameState.showSubtitle(
          isTatya
            ? "POWER CUT! Tatya Vinchu tripped the Main Breaker in the Grand Foyer!"
            : "POWER CUT! Spectral surge blew the Main Breaker in the Grand Foyer!",
          4800
        );
        gameState.notify();
      }
    }

    // 0. Door Bursting: Villain bashes through any closed interior doors in their path!
    if (interactives) {
      for (const item of interactives) {
        if (item.type === 'door' && !item.isOpen && item.doorId !== 'exitDoor') {
          const doorDist = this.position.distanceTo(item.position);
          if (doorDist < 2.2) {
            item.isOpen = true;
            const openAngle = item.doorId === 'busDoor' ? -Math.PI * 0.48 : Math.PI / 2;
            item.mesh.rotation.y = openAngle;
            item.mesh.userData.targetRotY = openAngle;
            soundManager.playDoorSound(true);
            soundManager.playCreepyThud(0.85);
            if (isTatya) {
              gameState.showSubtitle("TATYA BASHED THE DOOR OPEN! 'OM PHAT SWAHA!'", 3500);
              soundManager.playTatyaVoiceChant(0, true);
            } else {
              gameState.showSubtitle("THE GHOST BASHED THE DOOR OPEN! RUN!", 2800);
            }
          }
        }
      }
    }

    if (isTatya) {
      // Tatya Vinchu creepy organic stalk & mechanical puppet gait
      const strideSpeed = this.state === 'chase' ? 0.012 : 0.0075;
      const walkCycle = performance.now() * strideSpeed;
      const movingFactor = this.currentSpeed > 0.1 ? 1.0 : 0.08;
      this.tatyaLeftLeg.rotation.x = Math.sin(walkCycle) * 0.42 * movingFactor;
      this.tatyaRightLeg.rotation.x = -Math.sin(walkCycle) * 0.42 * movingFactor;
      this.tatyaLeftArm.rotation.x =
        this.state === 'chase'
          ? -0.55 + Math.sin(walkCycle * 1.3) * 0.25
          : -Math.sin(walkCycle) * 0.34 * movingFactor;

      // Upper torso forward hunch & subtle sway
      const targetBodyLean = this.state === 'chase' ? 0.16 : 0.04 * movingFactor;
      this.tatyaBodyGroup.rotation.x = THREE.MathUtils.damp(this.tatyaBodyGroup.rotation.x, targetBodyLean, 8, delta);
      this.tatyaBodyGroup.rotation.z = Math.sin(walkCycle) * 0.035 * movingFactor;
      this.tatyaBodyGroup.position.y = Math.abs(Math.sin(walkCycle)) * 0.025 * movingFactor;

      // Raise dagger high during chase / aggressive stance
      if (this.state === 'chase') {
        this.tatyaRightArm.rotation.x = 0.88 + Math.sin(walkCycle * 1.8) * 0.26;
        this.tatyaRightArm.rotation.z = -0.14;
        this.tatyaIrisMat.emissiveIntensity = THREE.MathUtils.damp(this.tatyaIrisMat.emissiveIntensity, 1.85, 8, delta);
      } else {
        this.tatyaRightArm.rotation.x = Math.sin(walkCycle) * 0.34 * movingFactor;
        this.tatyaRightArm.rotation.z = -0.28;
        this.tatyaIrisMat.emissiveIntensity = THREE.MathUtils.damp(this.tatyaIrisMat.emissiveIntensity, 0.14, 6, delta);
      }

      // Unnerving tilted puppet head lock
      const eerieTilt = this.state === 'chase' ? Math.sin(walkCycle * 0.5) * 0.16 : Math.sin(performance.now() * 0.0022) * 0.11;
      this.tatyaHead.rotation.z = eerieTilt;
      if (this.state === 'chase' || (this.state === 'patrol' && this.currentSpeed > 0)) {
        this.tatyaHead.rotation.y = THREE.MathUtils.damp(this.tatyaHead.rotation.y, 0, 10, delta);
      }

      // ARTICULATED VENTRILOQUIST JAW: drops & chatters while chanting mantra or chasing!
      if (this.isChantingDialogue || this.state === 'chase') {
        const jawOpen = Math.max(0, Math.sin(performance.now() * 0.024) * 0.38);
        this.tatyaJaw.rotation.x = THREE.MathUtils.damp(this.tatyaJaw.rotation.x, jawOpen, 18, delta);
        this.eyesLight.intensity = THREE.MathUtils.damp(this.eyesLight.intensity, 1.45, 10, delta);
      } else {
        this.tatyaJaw.rotation.x = THREE.MathUtils.damp(this.tatyaJaw.rotation.x, 0.03, 10, delta);
        this.eyesLight.intensity = THREE.MathUtils.damp(this.eyesLight.intensity, 0.75, 5, delta);
      }

      this.mesh.position.y = this.position.y;
    } else {
      // Kalapur Ghost grounded wraith glide, reaching skeletal arms & fluttering tattered veils
      const t = performance.now() * 0.001;
      const stride = this.state === 'chase' ? 8.0 : 4.2;
      const armReach = this.state === 'chase' ? -0.95 : -0.32;
      this.leftArm.rotation.x = THREE.MathUtils.damp(this.leftArm.rotation.x, armReach + Math.sin(t * stride) * 0.14, 7, delta);
      this.rightArm.rotation.x = THREE.MathUtils.damp(this.rightArm.rotation.x, armReach - Math.sin(t * stride) * 0.14, 7, delta);
      this.leftArm.rotation.z = -0.08 + Math.sin(t * 3.1) * 0.08;
      this.rightArm.rotation.z = 0.08 - Math.sin(t * 3.1) * 0.08;

      // Eerie crooked neck tilt & sharp twitching stare
      const neckTwitch = Math.sin(t * 2.1) * 0.14 + (this.state === 'chase' ? Math.sin(t * 17.0) * 0.04 : 0);
      this.headMesh.rotation.z = neckTwitch;
      if (this.state === 'chase') {
        this.headMesh.rotation.y = THREE.MathUtils.damp(this.headMesh.rotation.y, 0, 10, delta);
        this.ghostIrisMat.emissiveIntensity = THREE.MathUtils.damp(this.ghostIrisMat.emissiveIntensity, 2.8, 8, delta);
        this.eyesLight.intensity = THREE.MathUtils.damp(this.eyesLight.intensity, 1.55, 8, delta);
      } else {
        this.ghostIrisMat.emissiveIntensity = THREE.MathUtils.damp(this.ghostIrisMat.emissiveIntensity, 1.4, 6, delta);
        this.eyesLight.intensity = THREE.MathUtils.damp(this.eyesLight.intensity, 0.85, 6, delta);
      }

      // Subtle wraith cloth draft sway
      this.ghostTorsoGroup.rotation.x = this.state === 'chase' ? 0.12 : 0.03;
      for (let v = 0; v < this.ghostVeils.length; v++) {
        this.ghostVeils[v].rotation.x = Math.sin(t * 2.6 + v * 1.4) * 0.11;
      }

      this.mesh.position.y = this.position.y; // Firmly grounded on floor
    }

    // Enforce sacred Mantra Sanctuary ejection if ever pushed inside Puja Shrine
    if (isInsideMantraSanctuary(this.position.x, this.position.y, this.position.z, 0.15)) {
      if (this.position.x - 5.7 <= this.position.z - 10.1) {
        this.position.x = 5.45;
      } else {
        this.position.z = 9.9;
      }
      this.mesh.position.set(this.position.x, this.position.y, this.position.z);
    }

    const distToPlayer = this.position.distanceTo(playerPos);
    const horizDist = Math.hypot(this.position.x - playerPos.x, this.position.z - playerPos.z);
    const vertDiff = Math.abs((this.position.y + 1.1) - playerPos.y);
    const closeReachRange = (isTatya ? 1.38 : 1.52) * (diff === 'hardcore' ? 1.12 : diff === 'nightmare' ? 1.05 : 1.0);
    const playerInMantraPlace = isInsideMantraSanctuary(playerPos.x, playerPos.y - 1.6, playerPos.z, 0.05);
    if (reportToGlobalHUD) {
      gameState.ghostDistance = distToPlayer;
    }

    // Trigger dialogue and head lock when player spots Tatya directly
    if (isTatya && distToPlayer < 14 && !isPlayerHiding) {
      const now = performance.now();
      if (this.hasDirectVision && now - this.lastSpottedDialogueTime > 14000) {
        this.lastSpottedDialogueTime = now;
        this.isChantingDialogue = true;
        soundManager.playTatyaVoiceChant(distToPlayer / 14, true);
        gameState.showSubtitle("TATYA VINCHOO: 'OM PHAT SWAHA! MAZE NAAV TATYA VINCHOO!'", 4500);
      }
    }

    // Spatial Ghost Footstep audio
    this.footstepTimer += delta;
    const stepInterval = this.state === 'chase' ? 0.35 : 0.65;
    if (this.footstepTimer > stepInterval) {
      this.footstepTimer = 0;
      if (distToPlayer < 24) {
        const pan = Math.max(-1, Math.min(1, (this.position.x - playerPos.x) / 12));
        soundManager.playGhostStep(pan, distToPlayer / 24);
      }
    }

    // 1. SOUND & NOISE DETECTION SYSTEM:
    // Only hears player if player is making noise AND ghost is near enough to hear it!
    let noiseRadius = 0;
    if (!isPlayerHiding) {
      if (isPlayerSprinting && isPlayerMoving) {
        noiseRadius = 10.0 * hearingMult; // Loud sprint footsteps
      } else if (isPlayerMoving && !isPlayerCrouching) {
        noiseRadius = 3.5 * hearingMult; // Normal walk footsteps
      }
      // Crouching (C) or standing still generates 0 noise!
    }

    const ghostHearsNoise = noiseRadius > 0 && distToPlayer <= noiseRadius;

    // 2. LINE OF SIGHT SIGHT CONE
    this.hasDirectVision = !isPlayerHiding && this.checkLineOfSight(playerPos, colliders, distToPlayer, isFlashlightOn, isPlayerCrouching);

    // --- State Machine ---
    switch (this.state) {
      case 'patrol': {
        this.currentSpeed = basePatrolSpeed * speedMult;
        if (reportToGlobalHUD) {
          gameState.ghostState = 'patrol';
          gameState.ghostAlertLevel = Math.max(0, gameState.ghostAlertLevel - delta * 0.3);
        }

        // A. If ghost HEARS noise from nearby player
        if (ghostHearsNoise) {
          if (isTatya) {
            gameState.showSubtitle("The floor creaked... Tatya whispers: 'Om Phat Swaha...'", 3000);
          } else {
            gameState.showSubtitle('The floor creaked... The Kalapur Ghost heard your footsteps!', 2800);
          }
          this.investigatePosition(playerPos);
          break;
        }

        // B. If ghost actually SEES player directly in forward vision cone
        if (this.hasDirectVision) {
          this.startChase(playerPos, onAlertPartner);
          break;
        }

        // Move toward current room goal via cached wall-aware nav-graph
        const distToGoal = Math.hypot(this.position.x - this.targetPosition.x, this.position.z - this.targetPosition.z) +
          Math.abs(this.position.y - this.targetPosition.y);
        if (distToGoal < 1.15) {
          this.currentSpeed = 0;
          const headTurn = Math.sin(this.stateTimer * 2.0) * 0.6;
          this.tatyaHead.rotation.y = headTurn;
          this.headMesh.rotation.y = headTurn;

          if (this.stateTimer > 1.55) {
            this.stateTimer = 0;
            this.selectNextWaypoint();
          }
        } else {
          this.tatyaHead.rotation.y = THREE.MathUtils.damp(this.tatyaHead.rotation.y, 0, 8, delta);
          this.headMesh.rotation.y = THREE.MathUtils.damp(this.headMesh.rotation.y, 0, 8, delta);
          this.currentSpeed = basePatrolSpeed * speedMult;
          const stepPos = this.getNextNavTarget(this.targetPosition, colliders);
          this.moveToward(stepPos, delta, colliders, otherVillainPos);
        }
        break;
      }

      case 'investigate': {
        this.currentSpeed = basePatrolSpeed * 1.18 * speedMult;
        if (reportToGlobalHUD) {
          gameState.ghostState = 'investigate';
          gameState.ghostAlertLevel = 0.5;
        }

        if (ghostHearsNoise && distToPlayer < 8.0) {
          this.targetPosition.copy(playerPos);
        }

        if (this.hasDirectVision) {
          this.startChase(playerPos, onAlertPartner);
          break;
        }

        const stepPos = this.getNextNavTarget(this.targetPosition, colliders);
        this.moveToward(stepPos, delta, colliders, otherVillainPos);

        if (this.position.distanceTo(this.targetPosition) < 1.4 || this.stateTimer > 8.0) {
          this.state = 'search';
          this.stateTimer = 0;
          this.cachedPath.length = 0;
          this.tmpSearchSpot.copy(this.position);
          if (interactives) {
            let bestDist = 11.0;
            for (const item of interactives) {
              if (item.type === 'hiding' && Math.abs(item.position.y - this.position.y) < 2.2) {
                const d = item.position.distanceTo(this.position);
                if (d < bestDist) {
                  bestDist = d;
                  this.tmpSearchSpot.copy(item.position);
                }
              }
            }
          }
        }
        break;
      }

      case 'search': {
        this.currentSpeed = basePatrolSpeed * 0.72 * speedMult;
        if (reportToGlobalHUD) {
          gameState.ghostState = 'search';
          gameState.ghostAlertLevel = 0.45;
        }

        const headTurn = Math.sin(this.stateTimer * 2.8) * 0.8;
        this.tatyaHead.rotation.y = headTurn;
        this.headMesh.rotation.y = headTurn;

        if (this.tmpSearchSpot.distanceTo(this.position) > 1.8) {
          const stepPos = this.getNextNavTarget(this.tmpSearchSpot, colliders);
          this.moveToward(stepPos, delta, colliders, otherVillainPos);
        } else {
          this.currentSpeed = 0;
        }

        if (ghostHearsNoise) {
          this.investigatePosition(playerPos);
          break;
        }

        if (this.hasDirectVision) {
          this.startChase(playerPos, onAlertPartner);
          break;
        }

        if (this.stateTimer > 4.5) {
          this.state = 'patrol';
          this.stateTimer = 0;
          this.selectNextWaypoint();
        }
        break;
      }

      case 'chase': {
        if (reportToGlobalHUD) {
          gameState.ghostState = 'chase';
          gameState.ghostAlertLevel = 1.0;
        }
        this.eyesLight.color.set(0xff0000);
        this.eyesLight.intensity = 1.75;

        if (isPlayerHiding) {
          if (!playerInMantraPlace && horizDist < 1.65 && vertDiff < 1.85) {
            this.sightKillTimer = 0;
            onCatchPlayer();
            return;
          }
          this.sightKillTimer = 0;
          this.state = 'search';
          this.stateTimer = 0;
          this.cachedPath.length = 0;
          this.tmpSearchSpot.copy(playerPos);
          this.targetPosition.copy(playerPos);
          if (reportToGlobalHUD) soundManager.setMusicMood('tense');
          break;
        }

        if (playerInMantraPlace && isInsideMantraSanctuary(this.position.x, this.position.y, this.position.z, 1.35)) {
          const nowMs = performance.now();
          if (nowMs - this.lastMantraWardTime > 5500) {
            this.lastMantraWardTime = nowMs;
            gameState.showSubtitle(
              isTatya
                ? "HOLY MANTRA WARD! Sacred Puja chants block Tatya from entering!"
                : "HOLY MANTRA WARD! The Kalapur Ghost cannot cross into the Puja Shrine!",
              3800
            );
          }
          if (this.stateTimer > 2.0) {
            this.state = 'patrol';
            this.stateTimer = 0;
            this.selectNextWaypoint();
            if (reportToGlobalHUD) soundManager.setMusicMood('explore');
            break;
          }
        }

        if (this.hasDirectVision) {
          this.lastKnownPlayerPos.copy(playerPos);
          if (!playerInMantraPlace) {
            this.stateTimer = 0;
          }
          this.currentSpeed = (isTatya ? 4.55 : 4.95) * speedMult;
        } else if (ghostHearsNoise) {
          this.lastKnownPlayerPos.copy(playerPos);
          if (!playerInMantraPlace) {
            this.stateTimer = Math.min(this.stateTimer, 1.5);
          }
          this.currentSpeed = baseChaseSpeed * speedMult;
        } else {
          this.currentSpeed = baseChaseSpeed * speedMult;
        }

        const chaseHorizDist = Math.hypot(this.position.x - this.lastKnownPlayerPos.x, this.position.z - this.lastKnownPlayerPos.z);
        const chaseVertDiff = Math.abs(this.position.y - this.lastKnownPlayerPos.y);
        if (chaseVertDiff > 1.7 || (!this.hasDirectVision && chaseHorizDist > 2.2)) {
          const stepPos = this.getNextNavTarget(this.lastKnownPlayerPos, colliders);
          this.moveToward(stepPos, delta, colliders, otherVillainPos);
        } else {
          this.moveToward(this.lastKnownPlayerPos, delta, colliders, otherVillainPos);
        }

        const postHorizDist = Math.hypot(this.position.x - playerPos.x, this.position.z - playerPos.z);
        const postVertDiff = Math.abs((this.position.y + 1.1) - playerPos.y);
        if (
          !playerInMantraPlace &&
          postHorizDist < closeReachRange &&
          postVertDiff < 1.85 &&
          this.hasUnobstructedReach(playerPos, colliders, postHorizDist)
        ) {
          this.sightKillTimer = 0;
          onCatchPlayer();
          return;
        }

        const distToLastSeen = Math.hypot(
          this.position.x - this.lastKnownPlayerPos.x,
          this.position.z - this.lastKnownPlayerPos.z
        );
        if (!this.hasDirectVision && (this.stateTimer > 6.5 || (distToLastSeen < 1.0 && this.stateTimer > 1.5))) {
          this.state = 'search';
          this.stateTimer = 0;
          this.cachedPath.length = 0;
          this.tmpSearchSpot.copy(this.lastKnownPlayerPos);
          if (reportToGlobalHUD) soundManager.setMusicMood('explore');
        }
        break;
      }
    }

    // Dynamic music and heartbeat driven cleanly when primary HUD reporter is active
    if (reportToGlobalHUD) {
      if (this.state === 'chase') {
        soundManager.setMusicMood('chase');
        soundManager.setHeartbeatRate(135, true);
        gameState.screenGlitchIntensity = Math.min(1.0, (1 - distToPlayer / 16) * 1.2);
        if (isTatya) {
          soundManager.playTatyaVoiceChant(distToPlayer / 14);
        }
      } else if (distToPlayer < 12) {
        soundManager.setMusicMood('tense');
        soundManager.setHeartbeatRate(95, true);
        gameState.screenGlitchIntensity = Math.max(0, (1 - distToPlayer / 12) * 0.5);
        if (isTatya) {
          soundManager.playTatyaVoiceChant(distToPlayer / 14);
        }
      } else {
        soundManager.setHeartbeatRate(70, false);
        gameState.screenGlitchIntensity = 0;
        if (this.state === 'patrol') {
          soundManager.setMusicMood('explore');
        }
      }
    }
  }

  // Unobstructed physical reach check so villain cannot strike through solid walls
  private hasUnobstructedReach(playerPos: THREE.Vector3, colliders: THREE.Box3[], horizDist: number): boolean {
    if (horizDist < 0.45) return true;
    this.tmpRayOrigin.set(this.position.x, this.position.y + 1.35, this.position.z);
    this.tmpToPlayer.set(
      playerPos.x - this.tmpRayOrigin.x,
      playerPos.y - 0.25 - this.tmpRayOrigin.y,
      playerPos.z - this.tmpRayOrigin.z
    );
    const rayLen = this.tmpToPlayer.length();
    if (rayLen < 0.01) return true;
    this.tmpToPlayer.divideScalar(rayLen);
    this.tmpRay.set(this.tmpRayOrigin, this.tmpToPlayer);

    for (const box of colliders) {
      if (box.max.y < this.position.y + 0.1 || box.min.y > this.position.y + 2.2) continue;
      const intersect = this.tmpRay.intersectBox(box, this.tmpRayHit);
      if (intersect) {
        const distToBox = this.tmpRayOrigin.distanceTo(intersect);
        if (distToBox < rayLen - 0.15) {
          return false;
        }
      }
    }
    return true;
  }

  // Vision cone and Eye-to-Eye Raycast check (Accurately spots & tracks player without wall-hacks)
  private checkLineOfSight(
    playerPos: THREE.Vector3,
    colliders: THREE.Box3[],
    dist: number,
    isFlashlightOn: boolean,
    isPlayerCrouching: boolean
  ): boolean {
    // Reject cross-floor vision unless vertically near stairs
    if (Math.abs(playerPos.y - 1.2 - this.position.y) > 2.6) return false;

    const isGhostRole = this.activeVillain === 'ghost';
    let maxVisionDist = isGhostRole ? 11.2 : 9.5;
    if (isFlashlightOn) {
      maxVisionDist = isGhostRole ? 15.8 : 14.0;
    } else if (isPlayerCrouching) {
      maxVisionDist = isGhostRole ? 5.6 : 4.8;
    }

    if (dist > maxVisionDist) return false;

    this.mesh.getWorldDirection(this.tmpGhostDir);
    this.tmpGhostDir.y = 0;
    if (this.tmpGhostDir.lengthSq() > 0.0001) this.tmpGhostDir.normalize();

    this.tmpToPlayer.set(playerPos.x - this.position.x, 0, playerPos.z - this.position.z);
    const horizDist = this.tmpToPlayer.length();
    if (horizDist > 0.001) {
      this.tmpToPlayer.divideScalar(horizDist);
    }

    const dot = this.tmpGhostDir.dot(this.tmpToPlayer);

    if (horizDist > (isGhostRole ? 3.2 : 2.6) && dot < 0.22) return false;

    this.tmpRayOrigin.set(this.position.x, this.position.y + 1.45, this.position.z);
    this.tmpToPlayer.set(
      playerPos.x - this.tmpRayOrigin.x,
      playerPos.y - 0.15 - this.tmpRayOrigin.y,
      playerPos.z - this.tmpRayOrigin.z
    );
    const eyeDist = this.tmpToPlayer.length();
    if (eyeDist < 0.01) return true;
    this.tmpToPlayer.divideScalar(eyeDist);
    this.tmpRay.set(this.tmpRayOrigin, this.tmpToPlayer);

    for (const box of colliders) {
      const intersect = this.tmpRay.intersectBox(box, this.tmpRayHit);
      if (intersect) {
        const distToBox = this.tmpRayOrigin.distanceTo(intersect);
        if (distToBox < eyeDist - 0.35) {
          return false;
        }
      }
    }

    return true;
  }

  public investigatePosition(pos: THREE.Vector3) {
    if (this.state === 'chase') return;
    this.state = 'investigate';
    this.stateTimer = 0;
    this.cachedPath.length = 0;
    this.targetPosition.copy(pos);
  }

  private startChase(playerPos: THREE.Vector3, onAlertPartner?: (pos: THREE.Vector3) => void) {
    if (this.state !== 'chase') {
      soundManager.playPuppetScreech();
      soundManager.setMusicMood('chase');
      onAlertPartner?.(playerPos);
      const isTatya = this.activeVillain === 'tatya';
      if (isTatya) {
        this.isChantingDialogue = true;
        this.eyesLight.intensity = 1.6;
        soundManager.playTatyaVoiceChant(0, true);
        gameState.showSubtitle("TATYA VINCHOO: 'OM BHAG BHUGE BHAGNI BHAGODARI... AATA MAAZHI SUTKA NAHI!'", 5200);
      } else {
        gameState.showSubtitle('THE KALAPUR GHOST SPOTTED YOU! RUN OR BREAK LINE OF SIGHT!', 3500);
      }
    }
    this.state = 'chase';
    this.stateTimer = 0;
    this.lastKnownPlayerPos.copy(playerPos);
  }

  private isBoxBlocked(x: number, y: number, z: number, radius: number, colliders: THREE.Box3[]): boolean {
    if (isInsideMantraSanctuary(x, y, z, radius)) return true;
    this.tmpBoxMin.set(x - radius, y + 0.14, z - radius);
    this.tmpBoxMax.set(x + radius, y + 1.82, z + radius);
    this.tmpAltBox.set(this.tmpBoxMin, this.tmpBoxMax);
    for (const box of colliders) {
      if (box.max.y < y + 0.08 || box.min.y > y + 1.98) continue;
      if (box.intersectsBox(this.tmpAltBox)) return true;
    }
    return false;
  }

  // Smooth Circle-vs-AABB iterative depenetration so ghosts never get wedged on sharp furniture/door corners
  private pushOutFromColliders(radius: number, colliders: THREE.Box3[]) {
    const yBottom = this.position.y + 0.14;
    const yTop = this.position.y + 1.82;
    for (let iter = 0; iter < 2; iter++) {
      for (const box of colliders) {
        if (box.max.y < yBottom + 0.05 || box.min.y > yTop) continue;
        const closestX = Math.max(box.min.x, Math.min(this.position.x, box.max.x));
        const closestZ = Math.max(box.min.z, Math.min(this.position.z, box.max.z));
        const dx = this.position.x - closestX;
        const dz = this.position.z - closestZ;
        const dSq = dx * dx + dz * dz;
        if (dSq < radius * radius) {
          if (dSq > 1e-6) {
            const d = Math.sqrt(dSq);
            const push = radius - d + 0.004;
            this.position.x += (dx / d) * push;
            this.position.z += (dz / d) * push;
          } else {
            const penLeft = Math.abs(this.position.x - box.min.x);
            const penRight = Math.abs(box.max.x - this.position.x);
            const penBack = Math.abs(this.position.z - box.min.z);
            const penFront = Math.abs(box.max.z - this.position.z);
            const minPen = Math.min(penLeft, penRight, penBack, penFront);
            if (minPen === penLeft) this.position.x = box.min.x - radius - 0.004;
            else if (minPen === penRight) this.position.x = box.max.x + radius + 0.004;
            else if (minPen === penBack) this.position.z = box.min.z - radius - 0.004;
            else this.position.z = box.max.z + radius + 0.004;
          }
        }
      }
    }
  }

  private moveToward(target: THREE.Vector3, delta: number, colliders?: THREE.Box3[], otherVillainPos?: THREE.Vector3) {
    this.tmpMoveDir.copy(target).sub(this.position);
    this.tmpMoveDir.y = 0;
    const dist = this.tmpMoveDir.length();
    if (dist < 0.05) return;

    this.tmpMoveDir.normalize();

    // Gentle separation from the partner villain so they flank instead of merging into one mesh
    if (otherVillainPos && Math.abs(this.position.y - otherVillainPos.y) < 1.5) {
      const sepDx = this.position.x - otherVillainPos.x;
      const sepDz = this.position.z - otherVillainPos.z;
      const sepDist = Math.hypot(sepDx, sepDz);
      if (sepDist > 0.01 && sepDist < 1.25) {
        const push = (1.25 - sepDist) * 0.42;
        this.tmpMoveDir.x += (sepDx / sepDist) * push;
        this.tmpMoveDir.z += (sepDz / sepDist) * push;
        this.tmpMoveDir.normalize();
      }
    }

    const targetAngle = Math.atan2(this.tmpMoveDir.x, this.tmpMoveDir.z);
    let angleDiff = targetAngle - this.mesh.rotation.y;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    this.mesh.rotation.y += angleDiff * (1 - Math.exp(-9 * delta));

    const prevX = this.position.x;
    const prevZ = this.position.z;
    const totalStepMag = this.currentSpeed * delta;

    if (colliders && colliders.length > 0) {
      const villainRadius = 0.29;
      const subSteps = totalStepMag > 0.09 ? 2 : 1;
      const subStepMag = totalStepMag / subSteps;

      for (let s = 0; s < subSteps; s++) {
        const nextX = this.position.x + this.tmpMoveDir.x * subStepMag;
        const nextZ = this.position.z + this.tmpMoveDir.z * subStepMag;
        const collideX = this.isBoxBlocked(nextX, this.position.y, this.position.z, villainRadius, colliders);
        const collideZ = this.isBoxBlocked(this.position.x, this.position.y, nextZ, villainRadius, colliders);

        if (!collideX) this.position.x = nextX;
        if (!collideZ) this.position.z = nextZ;

        if (collideX && collideZ) {
          const baseAng = Math.atan2(this.tmpMoveDir.z, this.tmpMoveDir.x);
          const offsets = [
            this.chaseSteerSign * (Math.PI / 4),
            -this.chaseSteerSign * (Math.PI / 4),
            this.chaseSteerSign * (Math.PI / 2),
            -this.chaseSteerSign * (Math.PI / 2),
          ];
          for (const off of offsets) {
            const ang = baseAng + off;
            const tx = this.position.x + Math.cos(ang) * subStepMag;
            const tz = this.position.z + Math.sin(ang) * subStepMag;
            if (!this.isBoxBlocked(tx, this.position.y, tz, villainRadius, colliders)) {
              this.position.x = tx;
              this.position.z = tz;
              break;
            }
          }
        }
        this.pushOutFromColliders(villainRadius, colliders);
      }

      const movedDist = Math.hypot(this.position.x - prevX, this.position.z - prevZ);
      this.stuckTimer += delta;
      if (movedDist > totalStepMag * 0.45) {
        this.totalStuckTime = Math.max(0, this.totalStuckTime - delta * 2);
      }

      if (this.stuckTimer >= 0.55) {
        const netProgress = Math.hypot(
          this.position.x - this.lastStuckCheckPos.x,
          this.position.z - this.lastStuckCheckPos.z
        );
        this.lastStuckCheckPos.copy(this.position);
        this.stuckTimer = 0;

        if (netProgress < 0.20) {
          this.totalStuckTime += 0.55;
          this.chaseSteerSign *= -1;
          this.cachedPath.length = 0;
          this.pathRefreshTimer = 0;
          const nearIdx = findNearestNavNode(this.position, colliders);
          const nearNode = MANSION_NAV_NODES[nearIdx];

          if (this.totalStuckTime >= 1.1) {
            // Guaranteed un-wedge directly onto clear reachable node on current floor
            this.position.set(nearNode.x, nearNode.y, nearNode.z);
            this.totalStuckTime = 0;
            this.lastStuckCheckPos.copy(this.position);
            if (this.state !== 'chase') {
              this.selectNextWaypoint();
            }
          } else {
            const pullDx = nearNode.x - this.position.x;
            const pullDz = nearNode.z - this.position.z;
            const pullLen = Math.hypot(pullDx, pullDz);
            if (pullLen > 0.2) {
              this.position.x += (pullDx / pullLen) * Math.min(0.75, pullLen);
              this.position.z += (pullDz / pullLen) * Math.min(0.75, pullLen);
              this.pushOutFromColliders(villainRadius, colliders);
            }
            if (this.state === 'patrol') {
              this.selectNextWaypoint();
            }
          }
        } else {
          this.totalStuckTime = 0;
        }
      }
    } else {
      const nextX = this.position.x + this.tmpMoveDir.x * totalStepMag;
      const nextZ = this.position.z + this.tmpMoveDir.z * totalStepMag;
      if (!isInsideMantraSanctuary(nextX, this.position.y, this.position.z, 0.34)) this.position.x = nextX;
      if (!isInsideMantraSanctuary(this.position.x, this.position.y, nextZ, 0.34)) this.position.z = nextZ;
    }

    const floorY = getMansionFloorHeight(this.position.x, this.position.z, this.position.y);
    this.position.y = THREE.MathUtils.damp(this.position.y, floorY, 16, delta);
    this.mesh.position.set(this.position.x, this.position.y, this.position.z);
  }

  public stun(duration = 9.0) {
    this.stunTimer = Math.max(this.stunTimer, duration);
    if (this.role === 'primary') {
      gameState.villainStunTimer = this.stunTimer;
    }
    this.sightKillTimer = 0;
    this.state = 'patrol';
    soundManager.playVillainStunnedGroan();
    soundManager.setMusicMood('explore');
    soundManager.setHeartbeatRate(75, false);
    gameState.notify();
  }

  public startKillAnimation(camPos: THREE.Vector3, camForward: THREE.Vector3) {
    const isTatya = this.activeVillain === 'tatya';
    this.killForwardScratch.set(camForward.x, 0, camForward.z);
    if (this.killForwardScratch.lengthSq() < 0.0001) {
      this.killForwardScratch.set(0, 0, -1);
    } else {
      this.killForwardScratch.normalize();
    }

    // Place villain 1.24m directly ahead of camera at eye-matched height so face, knife & jaws fill view
    const eyeHeightOffset = isTatya ? 1.80 : 2.48;
    this.killOriginPos.set(
      camPos.x + this.killForwardScratch.x * 1.24,
      camPos.y - eyeHeightOffset,
      camPos.z + this.killForwardScratch.z * 1.24
    );
    this.position.copy(this.killOriginPos);
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = Math.atan2(-this.killForwardScratch.x, -this.killForwardScratch.z);

    this.eyesLight.color.setHex(0xff0000);
    this.eyesLight.intensity = 3.8;
    if (isTatya) {
      this.tatyaIrisMat.emissiveIntensity = 3.4;
      this.tatyaLeftLeg.rotation.set(0, 0, 0);
      this.tatyaRightLeg.rotation.set(0, 0, 0);
      this.tatyaBodyGroup.position.set(0, 0, 0);
    } else {
      this.ghostIrisMat.emissiveIntensity = 5.2;
      this.ghostAuraLight.intensity = 1.6;
    }
  }

  public updateKillAnimation(progress01: number, camPos: THREE.Vector3, camForward: THREE.Vector3) {
    const p = THREE.MathUtils.clamp(progress01, 0, 1);
    const isTatya = this.activeVillain === 'tatya';

    this.killForwardScratch.set(camForward.x, 0, camForward.z);
    if (this.killForwardScratch.lengthSq() < 0.0001) {
      this.killForwardScratch.set(0, 0, -1);
    } else {
      this.killForwardScratch.normalize();
    }

    // Two ferocious bite/maul lunges synchronized at ~p=0.28 and ~p=0.64
    const bite1 = Math.max(0, Math.sin(THREE.MathUtils.clamp((p - 0.16) / 0.24, 0, 1) * Math.PI));
    const bite2 = Math.max(0, Math.sin(THREE.MathUtils.clamp((p - 0.50) / 0.28, 0, 1) * Math.PI));
    const activeLunge = Math.max(bite1, bite2 * 1.15);

    const surgeDist = 1.22 - p * 0.18 - activeLunge * 0.42;
    const eyeHeightOffset = isTatya ? 1.80 : 2.48;
    const bobJolt = Math.sin(p * Math.PI * 10) * 0.035;

    this.position.set(
      camPos.x + this.killForwardScratch.x * surgeDist,
      camPos.y - eyeHeightOffset + bobJolt,
      camPos.z + this.killForwardScratch.z * surgeDist
    );
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = Math.atan2(-this.killForwardScratch.x, -this.killForwardScratch.z);
    this.eyesLight.intensity = 3.2 + activeLunge * 2.4;

    if (isTatya) {
      // Tatya Vinchu: violent lunge + downward knife slash + wide jaw bite chomps right at camera!
      this.tatyaBodyGroup.rotation.x = 0.22 + activeLunge * 0.24;
      this.tatyaBodyGroup.rotation.z = Math.sin(p * 26) * 0.12;
      this.tatyaHead.position.set(0, 1.81 + activeLunge * 0.04, 0.015 + activeLunge * 0.18);
      this.tatyaHead.rotation.z = Math.sin(p * 32) * 0.18;
      this.tatyaHead.rotation.x = -0.06 + activeLunge * 0.12;
      this.tatyaHead.rotation.y = Math.sin(p * 20) * 0.10;

      // Hinge lower jaw wide open right before bite peak, then SLAM shut!
      const jawOpen1 = p >= 0.10 && p < 0.27 ? THREE.MathUtils.smoothstep(p, 0.10, 0.24) * 0.85 : 0;
      const jawOpen2 = p >= 0.44 && p < 0.62 ? THREE.MathUtils.smoothstep(p, 0.44, 0.58) * 0.92 : 0;
      const finalBiteHold = p > 0.78 ? Math.abs(Math.sin((p - 0.78) * 28)) * 0.48 : 0;
      this.tatyaJaw.rotation.x = Math.max(jawOpen1, jawOpen2, finalBiteHold);

      // Right arm swings curved Khanjari dagger cleanly across screen!
      const slashSwing = Math.sin(Math.min(1, p * 2.4) * Math.PI);
      this.tatyaRightArm.rotation.x = 1.48 - slashSwing * 2.35 + bite2 * 0.85;
      this.tatyaRightArm.rotation.z = -0.35 + Math.sin(p * 14) * 0.55;
      this.tatyaBlade.rotation.set(Math.PI / 2 - 0.35 + slashSwing * 0.4, 0.2, 0.18 + Math.sin(p * 16) * 0.35);

      // Left claw puppet hand reaches & grabs directly toward the player lens
      this.tatyaLeftArm.rotation.x = -1.38 - activeLunge * 0.35;
      this.tatyaLeftArm.rotation.z = 0.18 + Math.sin(p * 22) * 0.18;
    } else {
      // Kalapur Ghost: wild shriek & forward skull bite + furious double claw maul swipes!
      this.ghostTorsoGroup.rotation.x = 0.18 + activeLunge * 0.22;
      this.ghostTorsoGroup.rotation.z = Math.sin(p * 22) * 0.10;
      this.headMesh.position.set(0, 2.42 + activeLunge * 0.05, 0.02 + activeLunge * 0.24);
      this.headMesh.rotation.z = Math.sin(p * 36) * 0.26;
      this.headMesh.rotation.x = -0.08 + activeLunge * 0.18;
      this.headMesh.rotation.y = Math.sin(p * 24) * 0.14;

      // Skeletal claws thrust straight forward & rake across camera
      const clawSlash = Math.sin(p * Math.PI * 3.5);
      this.leftArm.rotation.x = -1.62 + clawSlash * 0.52;
      this.rightArm.rotation.x = -1.62 - clawSlash * 0.52;
      this.leftArm.rotation.z = -0.22 + Math.cos(p * 18) * 0.45;
      this.rightArm.rotation.z = 0.22 - Math.cos(p * 18) * 0.45;

      for (let v = 0; v < this.ghostVeils.length; v++) {
        this.ghostVeils[v].rotation.x = Math.sin(p * 24 + v * 1.4) * 0.35;
      }
    }
  }

  public resetToStart() {
    this.position.copy(this.startOrigin);
    this.mesh.position.copy(this.position);
    this.visitedRooms.clear();
    this.cachedPath.length = 0;
    this.cachedGoalNode = -1;
    this.pathRefreshTimer = 0;
    this.navGoalIndex = this.role === 'partner' ? 32 : 0;
    this.selectNextWaypoint();
    this.lastStuckCheckPos.copy(this.position);
    this.stuckTimer = 0;
    this.totalStuckTime = 0;
    this.mesh.rotation.y = 0;
    this.tatyaHead.position.set(0, 1.81, 0.015);
    this.tatyaHead.rotation.set(0, 0, 0);
    this.tatyaJaw.rotation.set(0, 0, 0);
    this.tatyaLeftArm.rotation.set(0, 0, 0);
    this.tatyaRightArm.rotation.set(0, 0, 0);
    this.tatyaLeftLeg.rotation.set(0, 0, 0);
    this.tatyaRightLeg.rotation.set(0, 0, 0);
    this.tatyaBlade.rotation.set(Math.PI / 2 - 0.12, 0, 0.18);
    this.tatyaBodyGroup.rotation.set(0, 0, 0);
    this.tatyaBodyGroup.position.set(0, 0, 0);
    this.headMesh.position.set(0, 2.42, 0.02);
    this.headMesh.rotation.set(0, 0, 0);
    this.leftArm.rotation.set(0, 0, 0);
    this.rightArm.rotation.set(0, 0, 0);
    this.ghostTorsoGroup.rotation.set(0, 0, 0);
    for (let v = 0; v < this.ghostVeils.length; v++) {
      this.ghostVeils[v].rotation.x = -0.18;
    }
    this.ghostAuraLight.intensity = 0.55;
    this.tatyaIrisMat.emissiveIntensity = 0.14;
    this.ghostIrisMat.emissiveIntensity = 4.0;
    this.state = 'patrol';
    this.stateTimer = 0;
    this.sightKillTimer = 0;
    this.stunTimer = 0;
    if (this.role === 'primary') {
      gameState.villainStunTimer = 0;
    }
    this.hasDirectVision = false;
    this.currentWaypointIndex = 0;
    this.eyesLight.color.setHex(0xff1100);
    this.eyesLight.intensity = 0.9;
    this.isChantingDialogue = false;
    this.lastSpottedDialogueTime = 0;
    this.breakerSabotageTimer = 55 + Math.random() * 35;
    this.updateVillainModel();
  }
}


