// Metres; +X east, +Z north, −Z front. Bounds: [west, east, south, north].
export const lowerFFL=.60, upperFFL=3.70;
export const deck=[-7.65,7.65,-2.20,9.40];
export const lower=[-6.15,6.15,0,8.40];
export const upper=[-5.50,5.50,0,8.40];
export const balcony=[-1.65,1.65,-1.68,0];
export const stair=[-2.22,-.02,1.14,4.18];
export const lowerRoof=[-8.17,8.17,-2.76,9.93];
// Entries are [start,end,kind]; axis is global x for south/north walls, global z for side walls.
export const lowerOpenings={
  S:[[-5.52,-3.27,'window'],[-.77,.85,'door'],[2.55,5.02,'window']],
  N:[[-5.84,-4.65,'window'],[-3.66,-2.12,'window'],[.28,1.02,'vent'],[2.22,3.74,'window'],[4.91,5.88,'door']],
  W:[[1.02,2.99,'window'],[5.27,7.18,'window']],
  E:[[.96,3.07,'window'],[5.79,7.35,'window']],
};
export const upperOpenings={
  S:[[-4.55,-2.69,'window'],[-.91,.48,'door'],[3.1,4.8,'window']],
  N:[[-4.76,-3.87,'vent'],[-2.72,-.65,'window'],[.65,1.39,'vent'],[3.13,4.74,'window']],
  W:[[1.37,2.98,'window'],[6.46,7.55,'vent']],
  E:[[1.37,2.98,'window'],[6.15,7.63,'window']],
};
export const lowerDoors={kitchen:[-3.85,-2.91], utility:[.18,1.08],guest:[2.65,3.55],study:[-5.71,-4.83],bath:[-.12,.73],dining:[.14,1.07],living:[1.15,2.40]};
export const upperDoors={primary:[4.25,5.16],ensuite:[-4.63,-3.75],br2:[2.10,2.96],br3:[-2.08,-1.20],shared:[.25,1.10],br4:[2.37,3.21]};
export const lowerRooms={dining:[-6.15,-2.48,0,4.20],living:[1.56,6.15,0,4.20],study:[-6.15,-4.30,4.20,8.40],kitchen:[-4.30,-.95,4.20,8.40],utility:[-.95,1.40,4.20,5.86],bath:[-.95,1.40,5.86,8.40],guest:[1.40,4.30,4.20,8.40],mud:[4.30,6.15,4.20,8.40]};
export const upperRooms={primary:[-5.50,-2.22,0,5.23],ensuite:[-5.50,-3.25,5.23,8.40],br2:[1.12,5.50,0,4.18],br3:[-3.25,0,5.23,8.40],shared:[0,2.16,5.23,8.40],br4:[2.16,5.50,5.23,8.40]};
export const frontStair=[-1.20,1.20,-3.34,-2.20];
export const rearStair=[4.78,6.18,9.40,10.54];
