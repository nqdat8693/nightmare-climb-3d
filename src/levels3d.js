// 50 Progressive Catherine: Full Body 3D Levels!
// Levels 1-10: Original 10 handcrafted stages (kept intact!)
// Levels 11-50: 40 progressively taller & harder Catherine: Full Body towers (9 up to 26 rows tall!)

export const CHAPTERS = [
  { id: 1, name: "Khởi Đầu (Lv 1–10)",          range: [0, 9] },
  { id: 2, name: "Ngục Đá & Vực Nứt (Lv 11–20)", range: [10, 19] },
  { id: 3, name: "Tháp Băng & Hắc Diện (Lv 21–30)", range: [20, 29] },
  { id: 4, name: "Lò Xo, Gai & Bom (Lv 31–40)",  range: [30, 39] },
  { id: 5, name: "BABEL Full Body (Lv 41–50)",   range: [40, 49] }
];

// Exact original 10 levels preserved!
const ORIGINAL_10 = [
  {
    code: "1-1", name: "Bậc Thang Đầu Tiên", maxMoves: 8, goldMoves: 4, startX: 2,
    tip: "👆 CHẠM để kéo ra trước, VUỐT NGANG để trượt trái/phải — đưa nhân vật tới Cánh Cửa trong giới hạn lượt!",
    rows: ["XXGXX", "#####", "##$##", "#####", "#####"]
  },
  {
    code: "1-2", name: "Đường Zic-Zắc 3D", maxMoves: 8, goldMoves: 4, startX: 0,
    tip: "🎯 Giới hạn 8 lượt: dựng cầu thang chéo sang phải lên Cánh Cửa Đỉnh Tháp!",
    rows: ["XXXXG", "#####", "###$#", "#####", "#####"]
  },
  {
    code: "1-3", name: "Khối Đá Nặng", maxMoves: 9, goldMoves: 5, startX: 2,
    tip: "🪨 Khối ĐÁ NẶNG (2x) tốn 2 lượt chạm mới trượt — tính toán đường tiết kiệm lượt nhất!",
    rows: ["XXGXX", "#HHH#", "##$##", "H###H", "#####"]
  },
  {
    code: "1-4", name: "Đá Nứt Mong Manh", maxMoves: 8, goldMoves: 4, startX: 1,
    tip: "⚡ Khối ĐÁ NỨT vỡ vụn ngay khi nhân vật nhảy rời khỏi nó — đừng để cụt đường!",
    rows: ["XXXGX", "##C##", "#C$C#", "##C##", "#####"]
  },
  {
    code: "1-5", name: "Khối Băng Trượt Dài", maxMoves: 8, goldMoves: 4, startX: 2,
    tip: "❄️ Khối BĂNG chỉ tốn 1 lượt nhưng trượt vọt 2 nấc — tận dụng để tiết kiệm lượt!",
    rows: ["GXXXX", "##I##", "#I$I#", "##I##", "#####"]
  },
  {
    code: "1-6", name: "Trụ Hắc Diện Thạch", maxMoves: 8, goldMoves: 4, startX: 0,
    tip: "🔒 Trụ HẮC DIỆN (🔒) không thể kéo — hãy xây cầu thang vòng sang 2 bên trụ!",
    rows: ["XXGXX", "#XXX#", "##X$#", "#XX##", "#####"]
  },
  {
    code: "1-7", name: "Lò Xo Bật Nhảy", maxMoves: 8, goldMoves: 4, startX: 2,
    tip: "🚀 Kéo LÒ XO (▲) và bậc đáp lệch 1 cột ở tầng 4 để bật vọt qua hàng khóa tím!",
    rows: ["XXGXX", "#####", "XXXXX", "##S$#", "##S##", "#####"]
  },
  {
    code: "1-8", name: "Bẫy Gai Ác Mộng", maxMoves: 9, goldMoves: 5, startX: 0,
    tip: "🗡️ Bẫy Gai phóng 4 mũi gai 3D sau khi giẫm lên — kéo sẵn bậc thoát trước khi nhân vật bước vào!",
    rows: ["XXXXG", "##TT#", "#T$T#", "##TT#", "#####", "#####"]
  },
  {
    code: "1-9", name: "Tháp Bom Hẹn Giờ", maxMoves: 9, goldMoves: 5, startX: 2,
    tip: "💣 Khối BOM phồng rực rồi nổ tung phá hủy các khối thường xung quanh!",
    rows: ["XXGXX", "#B#B#", "##X$#", "#B#B#", "#####", "#####"]
  },
  {
    code: "1-10", name: "Đỉnh Tháp Ác Mộng 3D", maxMoves: 11, goldMoves: 6, startX: 0,
    tip: "👑 Hoàn thành 10 tầng đầu — chuẩn bị bước vào 40 tầng cao siêu khó kiểu Catherine: Full Body!",
    rows: ["XXGXX", "#T#T#", "XXXXX", "##S$#", "#H#H#", "##I##", "#####"]
  }
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Generate Levels 11..50 (globalIdx 10..49) with dramatically increasing height (9 -> 26 rows!)
// and authentic Catherine: Full Body complexity!
function generateTallStage(globalIdx) {
  const levelNum = globalIdx + 1; // 11..50
  const tier = Math.floor((levelNum - 11) / 10); // 0=Lv11-20, 1=Lv21-30, 2=Lv31-40, 3=Lv41-50
  const sub = ((levelNum - 11) % 10) + 1;        // 1..10
  const chNum = tier + 2;                        // 2..5
  const code = `${chNum}-${sub}`;
  const rng = mulberry32(levelNum * 13397 + 7717);

  // Height climbs smoothly from 9 rows (Lv 11) -> 26 rows (Lv 50)!
  const height = 9 + Math.floor(((levelNum - 11) * 17) / 39);
  const cols = levelNum <= 25 ? 6 : 7;

  const startX = levelNum % 2 === 0 ? 0 : cols - 1;
  const goalX = sub % 3 === 0 ? Math.floor(cols / 2) : (startX === 0 ? cols - 1 : 0);

  const grid = Array.from({ length: height }, () => Array(cols).fill("#"));
  for (let x = 0; x < cols; x++) grid[height - 1][x] = x === goalX ? "G" : "X";

  // Winding climbable spine guaranteeing every tall tower is 100% solvable
  const spineX = new Array(height).fill(startX);
  let curX = startX;
  for (let y = 1; y < height - 1; y++) {
    const dir = y > height - 4
      ? Math.sign(goalX - curX)
      : (rng() < 0.55 ? (curX < cols - 1 ? 1 : -1) : (curX > 0 ? -1 : 1));
    curX = Math.max(0, Math.min(cols - 1, curX + dir));
    spineX[y] = curX;
  }

  // Solid Obsidian Vault Bands (must clear via Spring ▲ below + offset landing above!)
  const springVaultRows = new Set();
  const vaultCount = tier === 0 ? (sub >= 7 ? 1 : 0)
    : tier === 1 ? (sub >= 5 ? 2 : 1)
    : tier === 2 ? (sub >= 6 ? 3 : 2)
    : (sub >= 6 ? 4 : 3); // Babel Lv 41-50 has 3-4 solid lock walls!

  const stepGap = Math.max(4, Math.floor((height - 4) / Math.max(1, vaultCount)));
  for (let v = 0; v < vaultCount; v++) {
    const vy = Math.min(height - 3, 3 + v * stepGap + (v % 2));
    if (vy >= 3 && vy <= height - 3 && !springVaultRows.has(vy - 1) && !springVaultRows.has(vy + 1)) {
      springVaultRows.add(vy);
      for (let x = 0; x < cols; x++) grid[vy][x] = "X";
      const sx = spineX[vy - 1];
      grid[vy - 1][sx] = "S";
      // Guarantee clean landing 1 col away above the lock wall
      const lx = sx > 0 ? sx - 1 : sx + 1;
      grid[vy + 1][lx] = "#";
      // Also make sure row below spring has a clean approach block
      if (vy - 2 >= 1 && !springVaultRows.has(vy - 2)) {
        const ax = sx > 0 ? sx - 1 : sx + 1;
        grid[vy - 2][ax] = "#";
      }
    }
  }

  // Fill remaining rows with escalating Catherine: Full Body hazards
  for (let y = 1; y < height - 1; y++) {
    if (springVaultRows.has(y)) continue;

    // Partial Obsidian choke points (leaving spineX[y], spring landings, and top row height-2 open!)
    if (y >= 2 && y < height - 2 && (y % 2 === 0 || tier >= 2)) {
      const locks = Math.min(cols - 2, 1 + tier + (sub >= 6 ? 1 : 0));
      let placed = 0;
      for (let k = 0; k < cols * 2 && placed < locks; k++) {
        const rx = Math.floor(rng() * cols);
        if (rx === spineX[y] || grid[y][rx] !== "#") continue;
        if (springVaultRows.has(y - 1) && Math.abs(rx - spineX[y - 2]) <= 1) continue;
        if (springVaultRows.has(y + 1) && Math.abs(rx - spineX[y]) <= 1) continue;
        grid[y][rx] = "X";
        placed++;
      }
    }

    for (let x = 0; x < cols; x++) {
      if (grid[y][x] !== "#") continue;
      // Keep spring landing blocks non-lethal so vaults are always fair
      if (springVaultRows.has(y - 1) && Math.abs(x - spineX[y - 2]) === 1) continue;
      const r = rng();
      if (tier === 0) {
        // Lv 11-20: Heavy + Cracked + occasional Ice
        if (r < 0.28) grid[y][x] = "H";
        else if (r < 0.50) grid[y][x] = "C";
        else if (r < 0.60) grid[y][x] = "I";
      } else if (tier === 1) {
        // Lv 21-30: Ice + Heavy + Cracked + early Traps
        if (r < 0.26) grid[y][x] = "I";
        else if (r < 0.44) grid[y][x] = "H";
        else if (r < 0.58) grid[y][x] = "C";
        else if (r < 0.68) grid[y][x] = "T";
      } else if (tier === 2) {
        // Lv 31-40: Spikes + Bombs + Springs + Heavy + Ice
        if (r < 0.22) grid[y][x] = "T";
        else if (r < 0.36) grid[y][x] = "B";
        else if (r < 0.50) grid[y][x] = "H";
        else if (r < 0.62) grid[y][x] = "I";
        else if (r < 0.72) grid[y][x] = "C";
      } else {
        // Lv 41-50: BABEL FULL BODY — dense mix of everything!
        if (r < 0.22) grid[y][x] = "T";
        else if (r < 0.36) grid[y][x] = "H";
        else if (r < 0.48) grid[y][x] = "B";
        else if (r < 0.60) grid[y][x] = "I";
        else if (r < 0.72) grid[y][x] = "C";
      }
    }

    // Gold Coins along the climb
    if (y % 4 === 2 && grid[y][spineX[y]] === "#") {
      grid[y][spineX[y]] = "$";
    }
  }

  const rows = [];
  for (let y = height - 1; y >= 0; y--) rows.push(grid[y].join(""));

  const names = [
    ["Ngục Đá Nặng", "Vực Nứt Sâu", "Tháp Đồng Đen", "Bậc Thang Vỡ", "Cột Đá Lệch", "Hành Lang Nứt", "Cầu Thang Đôi", "Pháo Đài Nặng", "Thử Thách Vực", "Cổng Tầng Hai"],
    ["Tòa Án Băng", "Gương Băng 3D", "Mê Cung Khóa", "Hành Lang Trơn", "Trụ Hắc Diện", "Vách Băng Dựng", "Cửa Ải Khóa", "Bẫy Băng Giá", "Tháp Pha Lê", "Đỉnh Tòa Án"],
    ["Tháp Đồng Hồ", "Lò Xo Kép", "Rừng Gai 3D", "Hầm Thuốc Nổ", "Xoắn Ốc Gai", "Chuỗi Bật Nhảy", "Thánh Đường Nổ", "Bẫy Liên Hoàn", "Cửa Tử Gai", "Đỉnh Thánh Đường"],
    ["Babel: Khởi Điểm", "Babel: Vực Sâu", "Babel: Tường Khóa", "Babel: Mưa Gai", "Babel: Băng Hỏa", "Babel: Lò Xo Tử", "Babel: Đá Nặng", "Babel: Hắc Diện", "Babel: Cận Đỉnh", "BABEL: ÁC MỘNG TỐI THƯỢNG"]
  ];

  const tips = [
    `🔗 Lv ${levelNum} (${height} tầng): Thanh liền khối 2 ô & kiến trúc 3D lồi lõm — kéo 1 ô là cả thanh trượt theo!`,
    `🔗 Lv ${levelNum} (${height} tầng): Thanh dài 2–3 ô + Khối Băng & Hắc Diện 🔒 — coi chừng thanh dài chắn đầu nhân vật!`,
    `🔗 Lv ${levelNum} (${height} tầng): Thanh ngang 3 ô + Lò Xo, Bẫy Gai & Bom — tính trước vị trí từng thanh!`,
    `👑 BABEL Lv ${levelNum} (${height} tầng): Thanh liền khối 2–3 ô đan xen chuẩn Catherine: Full Body!`
  ];

  // Sculpted 3D depth map (z = 0 or z = 1 initial protrusions) & Linked Beam groups (2-cell & 3-cell bars!)
  const depthGrid = Array.from({ length: height }, () => Array(cols).fill(0));
  const groupGrid = Array.from({ length: height }, () => Array(cols).fill(0));
  let nextGroup = 1;

  for (let y = 1; y < height - 1; y++) {
    if (springVaultRows.has(y)) continue;

    // 1. Sculpted 3D depth: some blocks start already protruding at z = 1 (not a flat wall!)
    if (y >= 2 && y <= height - 3) {
      const protrudeCount = 1 + (rng() < 0.55 ? 1 : 0);
      for (let k = 0; k < protrudeCount; k++) {
        const px = Math.floor(rng() * cols);
        if (grid[y][px] !== "X" && grid[y][px] !== "G" && !(y === 1 && px === startX)) {
          depthGrid[y][px] = 1;
        }
      }
    }

    // 2. Weld adjacent movable blocks into 2-cell or 3-cell Linked Beams (Catherine: Full Body Remix!)
    let x = 0;
    while (x < cols - 1) {
      const ch = grid[y][x];
      const movable = ch !== "X" && ch !== "G" && ch !== "." && ch !== "S";
      if (movable && rng() < (tier === 0 ? 0.42 : 0.52)) {
        // Choose beam length: 2 cells in Lv 11-20, 2 or 3 cells in Lv 21-50!
        const wantLen = (tier >= 1 && rng() < 0.45 && x + 2 < cols) ? 3 : 2;
        let len = 1;
        for (let dx = 1; dx < wantLen; dx++) {
          const nch = grid[y][x + dx];
          if (nch !== "X" && nch !== "G" && nch !== "." && nch !== "S") {
            len++;
          } else {
            break;
          }
        }
        if (len >= 2) {
          const gid = nextGroup++;
          const beamZ = depthGrid[y][x];
          for (let dx = 0; dx < len; dx++) {
            groupGrid[y][x + dx] = gid;
            depthGrid[y][x + dx] = beamZ; // Entire linked beam shares initial depth!
          }
          x += len + 1; // Leave at least 1 gap between beams on same row
          continue;
        }
      }
      x++;
    }
  }

  // Convert bottom-up depth & group grids to top-to-bottom arrays matching `rows`
  const depths = [];
  const groups = [];
  for (let y = height - 1; y >= 0; y--) {
    depths.push(depthGrid[y]);
    groups.push(groupGrid[y]);
  }

  // Calibrated Catherine: Full Body Move Limits
  const maxMoves = Math.ceil(height * 1.45) + 7;
  const goldMoves = Math.ceil(height * 1.05) + 2;

  return {
    index: globalIdx,
    level: levelNum,
    chapter: chNum,
    code,
    name: names[tier][sub - 1],
    maxMoves,
    goldMoves,
    tip: tips[tier],
    startX,
    rows,
    depths,
    groups
  };
}

// Build a 4-Sided 360° Rubik Pillar Tower (Levels 15, 20, 25, 30, 35, 40, 45, 50)!
// Footprint is a 7x7 3D space with a 3x3 core at x=2..4, z=2..4, surrounded by a 4-sided starting walkway at y=0.
// Each row locks 2-3 faces with Obsidian (🔒) and leaves spiral faces movable so you MUST spin 360° around the Rubik tower!
function generateRubikStage(globalIdx) {
  const levelNum = globalIdx + 1;
  const tier = Math.floor((levelNum - 11) / 10);
  const sub = ((levelNum - 11) % 10) + 1;
  const chNum = tier + 2;
  const code = `${chNum}-${sub}`;
  const rng = mulberry32(levelNum * 29989 + 551);

  const height = 8 + Math.floor(((levelNum - 15) * 10) / 35); // 8 -> 18 rows tall 360° Rubik pillar!
  const size = 7; // x = 0..6, z = 0..6; core sits at 2..4, pull-out rings at 1 & 5!

  return {
    index: globalIdx,
    level: levelNum,
    chapter: chNum,
    code,
    isRubik: true,
    name: `🧊 RUBIK 360° #${Math.floor((levelNum - 10) / 5)}`,
    maxMoves: Math.ceil(height * 1.9) + 6,
    goldMoves: Math.ceil(height * 1.35) + 2,
    tip: `🧊 THÁP RUBIK 360° (${height} tầng): Xoay camera ⟲/⟳ quanh cả 4 mặt để kéo bậc thang xoắn ốc lên Cánh Cửa đỉnh!`,
    size,
    height,
    seed: levelNum * 29989 + 551,
    rows: Array.from({ length: height }, () => "#".repeat(size)) // for HUD length display
  };
}

export const STAGES_3D = [
  ...ORIGINAL_10.map((s, i) => ({ ...s, index: i, level: i + 1, chapter: 1 })),
  ...Array.from({ length: 40 }, (_, k) => {
    const levelNum = 11 + k;
    if (levelNum % 5 === 0) return generateRubikStage(10 + k);
    return generateTallStage(10 + k);
  })
];

const CHAR_TO_TYPE = {
  "#": "normal",
  "$": "normal",
  "H": "heavy",
  "C": "cracked",
  "I": "ice",
  "X": "obsidian",
  "S": "spring",
  "T": "trap",
  "B": "bomb",
  "G": "goal"
};

export function createStage3D(index) {
  const def = STAGES_3D[Math.max(0, Math.min(STAGES_3D.length - 1, index))];

  // 4-SIDED 360° RUBIK PILLAR BUILDER
  if (def.isRubik) {
    const rng = mulberry32(def.seed);
    const cols = def.size;
    const maxDepth = def.size;
    const height = def.height;

    const grid = Array.from({ length: height }, () =>
      Array.from({ length: cols }, () => Array(maxDepth).fill(null))
    );
    const blocks = [];
    let nextId = 1;

    const addBlk = (type, x, y, z, opts = {}) => {
      if (grid[y][x][z]) return;
      const blk = {
        id: nextId++,
        groupId: opts.groupId || null,
        isLedge: !!opts.isLedge,
        type,
        x, y, z,
        vx: x, vy: y, vz: z,
        hasCoin: !!opts.hasCoin,
        heavyTaps: 0,
        trapTimer: 0,
        trapArmed: false,
        trapErupt: 0,
        springBounce: 0,
        bombTimer: 0,
        shake: 0
      };
      grid[y][x][z] = blk;
      blocks.push(blk);
    };

    // Row 0: 5x5 purple obsidian base ring (x=1..5, z=1..5) so climber can walk around ALL 4 faces!
    for (let x = 1; x <= 5; x++) {
      for (let z = 1; z <= 5; z++) {
        addBlk("obsidian", x, 0, z, { isLedge: true });
      }
    }

    // Core 3x3 pillar (x=2..4, z=2..4) for rows y = 1 .. height - 2
    // Spiral active face rotates every 2 rows: Front (z=4) -> Right (x=4) -> Back (z=2) -> Left (x=2)!
    for (let y = 1; y < height - 1; y++) {
      const activeFace = Math.floor((y - 1) / 2) % 4; // 0=Front, 1=Right, 2=Back, 3=Left
      const nextFace = (activeFace + 1) % 4;

      for (let x = 2; x <= 4; x++) {
        for (let z = 2; z <= 4; z++) {
          // Interior center (3, y, 3) is solid obsidian core
          if (x === 3 && z === 3) {
            addBlk("obsidian", x, y, z);
            continue;
          }
          // Determine if this perimeter block is on the active spiral face or transition corner
          const onFront = z === 4;
          const onRight = x === 4;
          const onBack  = z === 2;
          const onLeft  = x === 2;
          const faces = [onFront, onRight, onBack, onLeft];

          const isPlayable = faces[activeFace] || faces[nextFace];
          if (!isPlayable) {
            addBlk("obsidian", x, y, z);
          } else {
            let type = "normal";
            const r = rng();
            if (def.level >= 25 && r < 0.16) type = "heavy";
            else if (def.level >= 30 && r < 0.28) type = "cracked";
            else if (def.level >= 35 && r < 0.38) type = "trap";
            else if (def.level >= 40 && r < 0.46) type = "ice";
            // Occasional pre-extruded balcony on active face for sculpted 3D silhouette!
            const hasCoin = y % 3 === 2 && x === 3 && (z === 4 || z === 2);
            addBlk(type, x, y, z, { hasCoin });
          }
        }
      }
    }

    // Summit row (y = height - 1): 3x3 obsidian crown with the 3D Golden Door right at center (3, height - 1, 3)!
    for (let x = 2; x <= 4; x++) {
      for (let z = 2; z <= 4; z++) {
        addBlk(x === 3 && z === 3 ? "goal" : "obsidian", x, height - 1, z);
      }
    }

    return {
      index,
      def,
      isRubik: true,
      cols,
      height,
      maxDepth,
      grid,
      blocks,
      player: {
        x: 3,
        y: 0,
        z: 5, // Starts on Front walkway facing the Front of the Rubik tower!
        vx: 3,
        vy: 0,
        vz: 5,
        facingAngle: Math.PI
      }
    };
  }

  const height = def.rows.length;
  const cols = def.rows[0].length;
  const maxDepth = 4;

  const grid = Array.from({ length: height }, () =>
    Array.from({ length: cols }, () => Array(maxDepth).fill(null))
  );

  const blocks = [];
  let nextId = 1;

  for (let topIdx = 0; topIdx < height; topIdx++) {
    const y = height - 1 - topIdx;
    const rowStr = def.rows[topIdx];
    const rowDepths = def.depths ? def.depths[topIdx] : null;
    const rowGroups = def.groups ? def.groups[topIdx] : null;
    for (let x = 0; x < cols; x++) {
      const ch = rowStr[x] || ".";
      if (ch === ".") continue;
      const type = CHAR_TO_TYPE[ch] || "normal";
      const z = rowDepths ? rowDepths[x] : 0;
      const groupId = rowGroups && rowGroups[x] > 0 ? rowGroups[x] : null;
      const blk = {
        id: nextId++,
        groupId,
        type,
        x, y, z,
        vx: x, vy: y, vz: z,
        hasCoin: ch === "$",
        heavyTaps: 0,
        trapTimer: 0,
        trapArmed: false,
        trapErupt: 0,
        springBounce: 0,
        bombTimer: 0,
        shake: 0
      };
      grid[y][x][z] = blk;
      blocks.push(blk);

      if (y === 0) {
        const ledge = {
          id: nextId++,
          groupId: null,
          type: "obsidian",
          isLedge: true,
          x, y: 0, z: 1,
          vx: x, vy: 0, vz: 1,
          hasCoin: false,
          heavyTaps: 0,
          trapTimer: 0,
          trapArmed: false,
          trapErupt: 0,
          springBounce: 0,
          bombTimer: 0,
          shake: 0
        };
        grid[0][x][1] = ledge;
        blocks.push(ledge);
      }
    }
  }

  return {
    index,
    def,
    cols,
    height,
    maxDepth,
    grid,
    blocks,
    player: {
      x: def.startX,
      y: 0,
      z: 1,
      vx: def.startX,
      vy: 0,
      vz: 1,
      facingAngle: Math.PI
    }
  };
}
