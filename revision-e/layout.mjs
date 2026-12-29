// Signed metres: +X east, +Z north (rear), -Z south (front), +Y up.
// Bounds format: [west, east, south, north].
export const lowerFFL = 0.60;
export const lowerCeiling = 3.28;
export const lowerWallTop = 3.30;
export const upperFFL = 4.10;
export const upperCeiling = 6.78;
export const upperWallTop = 6.90;

// Ground platform: 17.80 x 12.20 m. Front veranda 2.20 m; West, East, and Back verandas all 1.60 m.
export const deck = [-8.90, 8.90, -2.20, 10.00];
export const lower = [-7.30, 7.30, 0.00, 8.40];
export const upper = [-6.00, 6.00, 0.00, 8.40];
export const balcony = [-1.70, 1.70, -1.75, 0.00];
export const stair = [-1.60, 0.60, 1.45, 4.45];

// Curved Malay layar gable lower roof: arched ridge (z=4.00, y=5.20) sweeping to eaves y=2.92;
// left/right gable ends with fanlight, lattice and upturned roof tips.
export const lowerRoof = [-9.55, 9.55, -2.75, 10.75];
export const lowerRoofLevels = { inner: 5.20, outer: 2.92, ridgeZ: 4.00 };

export const frontStair = [-1.25, 1.25, -3.34, -2.20];
export const rearStair = [5.25, 6.65, 10.00, 11.14];

export const lowerOpenings = {
  S: [[-5.95, -3.55, 'window'], [-0.75, 0.75, 'door'], [3.45, 5.95, 'window']],
  N: [[-6.55, -5.05, 'window'], [-3.65, -2.05, 'window'], [0.35, 1.25, 'vent'], [2.85, 4.35, 'window'], [5.45, 6.45, 'door']],
  W: [[1.30, 3.15, 'window'], [5.45, 7.35, 'window']],
  E: [[1.30, 3.15, 'window'], [5.65, 7.25, 'window']],
};

export const upperOpenings = {
  S: [[-4.75, -2.85, 'window'], [-0.70, 0.70, 'door'], [3.10, 4.95, 'window']],
  N: [[-5.20, -4.30, 'vent'], [-2.70, -1.15, 'window'], [0.45, 1.25, 'vent'], [3.20, 4.85, 'window']],
  W: [[1.55, 3.45, 'window'], [6.35, 7.45, 'vent']],
  E: [[1.35, 3.05, 'window'], [5.60, 7.30, 'window']],
};

export const lowerDoors = {
  dining: [0.35, 1.25],     // along x = -2.20
  living: [0.35, 1.25],     // along x = +2.05
  study: [-6.85, -5.95],    // along z = 4.45
  kitchen: [-3.45, -2.50],  // along z = 4.45
  utility: [0.65, 1.55],    // along z = 4.45
  bath: [-0.25, 0.60],      // along z = 5.95 (shifted left away from east-wall vanity)
  guest: [2.25, 3.15],      // along z = 4.45
};

export const upperDoors = {
  primary: [4.15, 5.00],    // along x = -1.60
  ensuite: [-4.95, -4.10],  // along z = 5.10
  br3: [-1.40, -0.55],      // along z = 5.10
  shared: [0.70, 1.55],     // along z = 5.20
  br2: [3.30, 4.15],        // along x = +2.05
  br4: [4.40, 5.25],        // along x = +2.05
};

export const lowerRooms = {
  dining: [-7.30, -2.20, 0.00, 4.45],   // 22.70 m2
  foyer: [-2.20, 2.05, 0.00, 4.45],     // 18.91 m2 (incl. stair)
  living: [2.05, 7.30, 0.00, 4.45],     // 23.36 m2
  study: [-7.30, -4.35, 4.45, 8.40],    // 11.65 m2
  kitchen: [-4.35, -0.60, 4.45, 8.40],  // 14.81 m2
  utility: [-0.60, 2.05, 4.45, 5.95],   // 3.98 m2
  bath: [-0.60, 2.05, 5.95, 8.40],      // 6.49 m2
  guest: [2.05, 5.10, 4.45, 8.40],      // 12.05 m2
  mud: [5.10, 7.30, 4.45, 8.40],        // 8.69 m2
};

export const upperRooms = {
  primary: [-6.00, -1.60, 0.00, 5.10],  // 22.44 m2 (largest bedroom)
  ensuite: [-6.00, -3.50, 5.10, 8.40],  // 8.25 m2
  br3: [-3.50, -0.35, 5.10, 8.40],      // 10.40 m2
  shared: [-0.35, 2.05, 5.20, 8.40],    // 7.68 m2
  br2: [2.05, 6.00, 0.00, 4.25],        // 16.79 m2
  br4: [2.05, 6.00, 4.25, 8.40],        // 16.39 m2
};

// Structural column grid aligned strictly to exterior corners and partition intersections.
export const mainPostsX = [-7.30, -4.35, -2.20, 0.60, 2.05, 5.10, 7.30];
export const mainPostsZ = [0.00, 4.45, 8.40];
export const verandaPostsX = [-8.78, -5.30, -1.75, 1.75, 5.30, 8.78];
export const verandaPostsZ = [-2.08, 0.90, 3.90, 6.90, 9.88];
