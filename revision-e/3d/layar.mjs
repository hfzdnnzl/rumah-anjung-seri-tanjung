// Curved Malay layar gable: a flared, upturned roof edge with a carved finial,
// fanlight rays, woven lattice panel and vertical timber screen below.
// The gable plane is either x=face (axis 'x', facing east/west) or z=face
// (axis 'z', facing south/front). `inward` points back into the roof depth.
export function buildLayar(m, opt) {
  const { V, box, bar, surface, roofing, boards, framing, detailed, honey, dark, ivory, seam, brass } = m;
  const {
    axis = 'x', face, inward = 1, center = 0, halfSpan, peakY, baseY, lift = 0.20,
    bottomY, depth = 1.0, roofOffset = 0, finialHeight = 0.34, underside,
    buildRoof = true, buildGable = true, skip = null,
    curve: customCurve = null,
  } = opt;
  const yBottom = bottomY ?? baseY + lift - 0.03;
  const curve = customCurve ?? (u => {
    const t = Math.min(1, Math.abs(u) / halfSpan);
    return peakY - (peakY - baseY) * Math.pow(t, 0.86) + lift * Math.pow(t, 6);
  });
  const map = (u, y, n = 0) => axis === 'x'
    ? V(face + inward * n, y, center + u)
    : V(center + u, y, face + inward * n);
  // Bars lie in the gable plane; put the requested thickness across that plane.
  const member = (a, b, thick, height, ma) => axis === 'x'
    ? bar(a, b, thick, height, ma)
    : bar(a, b, height, thick, ma);
  const plate = (u, y, width, height, thick, ma, n = 0.04) => {
    const p = map(u, y, n);
    if (axis === 'x') box(p.x, p.y, p.z, thick, height, width, ma);
    else box(p.x, p.y, p.z, width, height, thick, ma);
  };

  // Curved roof surface (top and boarded underside), subdivided across the arch and depth.
  const Nu = 24, Nn = Math.max(2, Math.round(depth / 0.36));
  for (let i = 0; i < Nu && buildRoof; i++) {
    const u0 = -halfSpan + 2 * halfSpan * i / Nu;
    const u1 = -halfSpan + 2 * halfSpan * (i + 1) / Nu;
    for (let j = 0; j < Nn; j++) {
      const n0 = depth * j / Nn, n1 = depth * (j + 1) / Nn;
      const midPoint = map((u0 + u1) / 2, 0, (n0 + n1) / 2);
      if (skip && skip(midPoint.x, midPoint.z)) continue;
      const top = [
        map(u0, curve(u0), n0), map(u1, curve(u1), n0),
        map(u1, curve(u1), n1), map(u0, curve(u0), n1),
      ].map(p => p.toArray());
      surface(top, axis === 'x' ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3],
        roofing[(i * 7 + j * 3 + roofOffset) % roofing.length]);
      if (underside) {
        const under = [
          map(u0, curve(u0) - 0.082, n0), map(u0, curve(u0) - 0.082, n1),
          map(u1, curve(u1) - 0.082, n1), map(u1, curve(u1) - 0.082, n0),
        ].map(p => p.toArray());
        surface(under, axis === 'x' ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2], underside);
      }
    }
  }

  // Standing seams follow the slope at regular depth intervals.
  const seamCount = Math.max(2, Math.round(depth / 0.32));
  for (let j = 1; j < seamCount && buildRoof; j++) {
    const n = depth * j / seamCount;
    for (let i = 0; i < Nu; i++) {
      const u0 = -halfSpan + 2 * halfSpan * i / Nu;
      const u1 = -halfSpan + 2 * halfSpan * (i + 1) / Nu;
      const midPoint = map((u0 + u1) / 2, 0, n);
      if (skip && skip(midPoint.x, midPoint.z)) continue;
      member(map(u0, curve(u0) + 0.012, n), map(u1, curve(u1) + 0.012, n), 0.016, 0.022, seam);
    }
  }

  // Eaves along the long sides (front/back for the lower roof, side edges for the balcony).
  const eaveBar = (a, b, thick, height, ma) => axis === 'x'
    ? bar(a, b, height, thick, ma)
    : bar(a, b, thick, height, ma);
  if (buildRoof) {
    for (const s of [-1, 1]) {
      const eaveY = curve(halfSpan);
      if (skip && s === -1) {
        // A long eave can pass behind the upper storey; split it into visible runs.
        for (let j = 0; j < Nn; j++) {
          const n0 = depth * j / Nn, n1 = depth * (j + 1) / Nn;
          const mid = map(s * halfSpan, eaveY, (n0 + n1) / 2);
          if (skip(mid.x, mid.z)) continue;
          eaveBar(map(s * halfSpan, eaveY - 0.035, n0), map(s * halfSpan, eaveY - 0.035, n1), 0.095, 0.165, dark);
          eaveBar(map(s * halfSpan, eaveY + 0.045, n0), map(s * halfSpan, eaveY + 0.045, n1), 0.028, 0.028, honey);
        }
      } else {
        eaveBar(map(s * halfSpan, eaveY - 0.035, 0), map(s * halfSpan, eaveY - 0.035, depth), 0.095, 0.165, dark);
        eaveBar(map(s * halfSpan, eaveY + 0.045, 0), map(s * halfSpan, eaveY + 0.045, depth), 0.028, 0.028, honey);
      }
      // Scalloped timber pendants along the eave edge.
      const pendants = Math.max(4, Math.round(depth / 0.24));
      for (let j = 0; j < pendants; j++) {
        const n = depth * (j + 0.5) / pendants;
        const p = map(s * halfSpan, 0, n);
        if (skip && skip(p.x, p.z)) continue;
        const a = map(s * halfSpan, eaveY - 0.095, n);
        const b = map(s * (halfSpan - 0.025), eaveY - 0.225, n);
        eaveBar(a, b, 0.048, 0.078, j % 2 ? detailed : honey);
      }
    }
  }

  if (!buildGable) return;

  // Curved carved bargeboards, darker outer body plus gold and ivory edge lines.
  for (let i = 0; i < Nu; i++) {
    const u0 = -halfSpan + 2 * halfSpan * i / Nu;
    const u1 = -halfSpan + 2 * halfSpan * (i + 1) / Nu;
    member(map(u0, curve(u0) - 0.003, -0.012), map(u1, curve(u1) - 0.003, -0.012), 0.125, 0.205, dark);
    member(map(u0, curve(u0) + 0.098, -0.025), map(u1, curve(u1) + 0.098, -0.025), 0.060, 0.040, honey);
    member(map(u0, curve(u0) - 0.100, -0.028), map(u1, curve(u1) - 0.100, -0.028), 0.042, 0.027, ivory);
  }

  // Tunjuk langit finial at the apex.
  const apex = map(0, peakY + 0.05, 0.0);
  const tip = map(0, peakY + 0.05 + finialHeight, 0.0);
  bar(apex, tip, 0.072, 0.064, dark);
  const band = map(0, peakY + 0.17, 0.0);
  if (axis === 'x') box(band.x, band.y, band.z, 0.105, 0.055, 0.090, honey);
  else box(band.x, band.y, band.z, 0.090, 0.055, 0.105, honey);
  member(map(0, peakY + 0.05 + finialHeight, 0), map(0, peakY + 0.14 + finialHeight, 0), 0.028, 0.038, brass);

  // Swept horn finials curling up at each end of the layered bargeboard.
  for (const s of [-1, 1]) {
    const tipBase = curve(halfSpan);
    const a = map(s * halfSpan, tipBase, -0.02);
    const b = map(s * (halfSpan + 0.17), tipBase + 0.075, -0.02);
    const c = map(s * (halfSpan + 0.35), tipBase + 0.255, -0.02);
    member(a, b, 0.115, 0.150, dark);
    member(b, c, 0.075, 0.090, dark);
    member(map(s * (halfSpan + 0.22), tipBase + 0.245, -0.025), map(s * (halfSpan + 0.40), tipBase + 0.36, -0.025), 0.036, 0.038, honey);
  }

  // Dark backing under the arch, set behind the fanlight/lattice/screen so both gable ends
  // show the same ornament from outside. Two windings keep the backing visible from both directions.
  for (let i = 0; i < Nu; i++) {
    const u0 = -halfSpan + 2 * halfSpan * i / Nu;
    const u1 = -halfSpan + 2 * halfSpan * (i + 1) / Nu;
    const pts = [
      map(u0, yBottom, 0.118), map(u0, curve(u0) - 0.025, 0.118),
      map(u1, curve(u1) - 0.025, 0.118), map(u1, yBottom, 0.118),
    ].map(p => p.toArray());
    surface(pts, [0, 2, 1, 0, 3, 2], framing);
    surface(pts, [0, 1, 2, 0, 2, 3], framing);
  }

  const H = peakY - yBottom;
  // Lower screen of individual timber boards.
  const boardTop = yBottom + 0.20 * H;
  const boardWidth = halfSpan * 1.42;
  const nBoards = Math.max(7, Math.round(boardWidth / 0.145));
  for (let i = 0; i < nBoards; i++) {
    const u = -boardWidth / 2 + (i + 0.5) * boardWidth / nBoards;
    plate(u, (yBottom + boardTop) / 2, boardWidth / nBoards - 0.018, (boardTop - yBottom) - 0.025,
      0.022, i % 2 ? detailed : boards[i % boards.length], 0.035);
  }
  // Sill under the lattice and a hooded lintel below the fanlight.
  member(map(-boardWidth * 0.57, yBottom + 0.018, 0.032), map(boardWidth * 0.57, yBottom + 0.018, 0.032), 0.07, 0.085, framing);
  member(map(-halfSpan * 0.53, boardTop + 0.035, 0.034), map(halfSpan * 0.53, boardTop + 0.035, 0.034), 0.085, 0.060, dark);

  // Woven lattice panel below the fanlight.
  const latticeW = Math.min(halfSpan * 0.78, 3.80);
  const latticeH = Math.max(0.15, H * 0.21);
  const latticeY = boardTop + 0.036 + latticeH / 2 + 0.025;
  plate(0, latticeY, latticeW, latticeH, 0.024, honey, 0.054);
  for (const yy of [latticeY - latticeH / 2, latticeY + latticeH / 2]) {
    plate(0, yy, latticeW + 0.08, 0.050, 0.052, framing, 0.035);
  }
  for (const uu of [-latticeW / 2, latticeW / 2]) {
    plate(uu, latticeY, 0.050, latticeH + 0.06, 0.052, framing, 0.035);
  }
  // Two crossing sets of diagonals clipped to the lattice rectangle.
  const step = Math.max(0.13, latticeW / 12);
  for (const slope of [-1, 1]) {
    for (let c = -latticeW / 2 - latticeH / 2; c <= latticeW / 2 + latticeH / 2; c += step) {
      let lo, hi;
      if (slope === 1) { lo = Math.max(-latticeW / 2, -latticeH / 2 - c); hi = Math.min(latticeW / 2, latticeH / 2 - c); }
      else { lo = Math.max(-latticeW / 2, c - latticeH / 2); hi = Math.min(latticeW / 2, c + latticeH / 2); }
      if (hi - lo < 0.06) continue;
      const y0 = latticeY + slope * lo + c, y1 = latticeY + slope * hi + c;
      member(map(lo, y0, 0.042), map(hi, y1, 0.042), 0.022, 0.024, dark);
    }
  }

  // Sunburst fanlight under the apex.
  const hubY = yBottom + 0.43 * H;
  const raySpan = Math.min(halfSpan * 0.36, 1.05);
  const rayCount = 9;
  for (let i = 0; i < rayCount; i++) {
    const u = -raySpan + 2 * raySpan * i / (rayCount - 1);
    const endY = curve(u) - 0.115;
    member(map(0, hubY + 0.045, 0.036), map(u, endY, 0.036), 0.032, 0.042, i % 2 ? detailed : honey);
  }
  plate(0, hubY, Math.min(0.32, halfSpan * 0.18), 0.095, 0.055, dark, 0.028);
  plate(0, hubY + 0.022, Math.min(0.16, halfSpan * 0.09), 0.055, 0.045, brass, 0.020);
}
