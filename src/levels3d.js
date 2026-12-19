// 10 handcrafted 3D Catherine sheer-wall tower levels for Tap-Only + Auto-Pathfinding gameplay!
//
// Each tower starts as a sheer vertical 3D cliff (z = 0) with a starting front ledge at (y = 0, z = 1).
// Because upper rows cover lower rows at z = 0, you MUST tap blocks to pull them out (z = 1, 2, 3)
// into a real 3D staircase so the auto-pathfinding climber can ascend to the Golden Bell (G)!

export const STAGES_3D = [
  {
    code: "1-1",
    name: "Bậc Thang Đầu Tiên",
    collapseSec: 0,
    goldTaps: 5,
    tip: "👆 CHẠM vào các khối đá từ dưới lên để kéo thành bậc thang 3D — nhân vật tự tìm đường lên Chuông Vàng 🔔!",
    startX: 2,
    rows: [
      "XXGXX",
      "#####",
      "##$##",
      "#####",
      "#####"
    ]
  },
  {
    code: "1-2",
    name: "Đường Zic-Zắc 3D",
    collapseSec: 13,
    goldTaps: 6,
    tip: "👆 Kéo bậc thang chéo sang phải lên Chuông Vàng trước khi tầng đáy sụp đổ!",
    startX: 0,
    rows: [
      "XXXXG",
      "#####",
      "###$#",
      "#####",
      "#####"
    ]
  },
  {
    code: "1-3",
    name: "Khối Đá Nặng",
    collapseSec: 12,
    goldTaps: 7,
    tip: "🪨 Khối ĐÁ NẶNG (2x) cần chạm 2 lần mới trượt — khéo léo né hoặc kéo đúng chỗ!",
    startX: 2,
    rows: [
      "XXGXX",
      "#HHH#",
      "##$##",
      "H###H",
      "#####"
    ]
  },
  {
    code: "1-4",
    name: "Đá Nứt Mong Manh",
    collapseSec: 11,
    goldTaps: 7,
    tip: "⚡ Khối ĐÁ NỨT vỡ ngay khi nhân vật nhảy qua — kéo sẵn đường leo liên tục!",
    startX: 1,
    rows: [
      "XXXGX",
      "##C##",
      "#C$C#",
      "##C##",
      "#####"
    ]
  },
  {
    code: "1-5",
    name: "Khối Băng Trượt Dài",
    collapseSec: 11,
    goldTaps: 6,
    tip: "❄️ Khối BĂNG chạm 1 lần trượt vọt 2 nấc — tận dụng để dựng cầu thang cực nhanh!",
    startX: 2,
    rows: [
      "GXXXX",
      "##I##",
      "#I$I#",
      "##I##",
      "#####"
    ]
  },
  {
    code: "1-6",
    name: "Trụ Hắc Diện Thạch",
    collapseSec: 10.5,
    goldTaps: 8,
    tip: "🔒 Trụ HẮC DIỆN (🔒) không thể kéo — hãy xây cầu thang vòng sang 2 bên trụ!",
    startX: 0,
    rows: [
      "XXGXX",
      "#XXX#",
      "##X$#",
      "#XX##",
      "#####"
    ]
  },
  {
    code: "1-7",
    name: "Lò Xo Bật Nhảy",
    collapseSec: 10,
    goldTaps: 6,
    tip: "🚀 Kéo khối LÒ XO (▲) ra để nhân vật bật vọt qua tường Hắc Diện lên cao 2 tầng!",
    startX: 2,
    rows: [
      "XXGXX",
      "#####",
      "XXXXX",
      "##S$#",
      "##S##",
      "#####"
    ]
  },
  {
    code: "1-8",
    name: "Bẫy Gai Ác Mộng",
    collapseSec: 9.5,
    goldTaps: 9,
    tip: "🗡️ Bẫy Gai (đỏ) bật gai sau 1.25s — kéo bậc trên trước khi nhân vật bước vào bẫy!",
    startX: 0,
    rows: [
      "XXXXG",
      "##TT#",
      "#T$T#",
      "##TT#",
      "#####",
      "#####"
    ]
  },
  {
    code: "1-9",
    name: "Tháp Bom Hẹn Giờ",
    collapseSec: 9,
    goldTaps: 9,
    tip: "💣 Tránh chạm nhầm khối BOM làm sập cầu thang của chính bạn!",
    startX: 2,
    rows: [
      "XXGXX",
      "#B#B#",
      "##X$#",
      "#B#B#",
      "#####",
      "#####"
    ]
  },
  {
    code: "1-10",
    name: "Đỉnh Tháp Ác Mộng 3D",
    collapseSec: 8.5,
    goldTaps: 10,
    tip: "👑 TẦNG CUỐI (1-10): Vượt tường Hắc Diện bằng Lò Xo, Đá Nặng, Băng & Bẫy Gai lên Chuông Vàng!",
    startX: 0,
    rows: [
      "XXGXX",
      "#T#T#",
      "XXXXX",
      "##S$#",
      "#H#H#",
      "##I##",
      "#####"
    ]
  }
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
  const height = def.rows.length;
  const cols = def.rows[0].length;
  const maxDepth = 4; // z = 0, 1, 2, 3

  const grid = Array.from({ length: height }, () =>
    Array.from({ length: cols }, () => Array(maxDepth).fill(null))
  );

  const blocks = [];
  let nextId = 1;

  for (let topIdx = 0; topIdx < height; topIdx++) {
    const y = height - 1 - topIdx;
    const rowStr = def.rows[topIdx];
    for (let x = 0; x < cols; x++) {
      const ch = rowStr[x] || ".";
      if (ch === ".") continue;
      const type = CHAR_TO_TYPE[ch] || "normal";
      const z = 0;
      const blk = {
        id: nextId++,
        type,
        x, y, z,
        vx: x, vy: y, vz: z,
        hasCoin: ch === "$",
        heavyTaps: 0,
        trapTimer: 0,
        trapArmed: false,
        bombTimer: 0,
        shake: 0
      };
      grid[y][x][z] = blk;
      blocks.push(blk);

      // Front starting ledge at y = 0, z = 1
      if (y === 0) {
        const ledge = {
          id: nextId++,
          type: "obsidian",
          isLedge: true,
          x, y: 0, z: 1,
          vx: x, vy: 0, vz: 1,
          hasCoin: false,
          heavyTaps: 0,
          trapTimer: 0,
          trapArmed: false,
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
