// 10 handcrafted 3D Catherine sheer-wall tower levels with Move Limits (Turn-Based Puzzle!)

export const STAGES_3D = [
  {
    code: "1-1",
    name: "Bậc Thang Đầu Tiên",
    maxMoves: 8,
    goldMoves: 4,
    tip: "👆 CHẠM để kéo ra trước, VUỐT NGANG để trượt trái/phải — đưa nhân vật tới Cánh Cửa trong giới hạn lượt!",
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
    maxMoves: 8,
    goldMoves: 4,
    tip: "🎯 Giới hạn 8 lượt: dựng cầu thang chéo sang phải lên Cánh Cửa Đỉnh Tháp!",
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
    maxMoves: 9,
    goldMoves: 5,
    tip: "🪨 Khối ĐÁ NẶNG (2x) tốn 2 lượt chạm mới trượt — tính toán đường tiết kiệm lượt nhất!",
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
    maxMoves: 8,
    goldMoves: 4,
    tip: "⚡ Khối ĐÁ NỨT vỡ vụn ngay khi nhân vật nhảy rời khỏi nó — đừng để cụt đường!",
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
    maxMoves: 8,
    goldMoves: 4,
    tip: "❄️ Khối BĂNG chỉ tốn 1 lượt nhưng trượt vọt 2 nấc — tận dụng để tiết kiệm lượt!",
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
    maxMoves: 8,
    goldMoves: 4,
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
    maxMoves: 8,
    goldMoves: 4,
    tip: "🚀 Kéo LÒ XO (▲) và bậc đáp lệch 1 cột ở tầng 4 để bật vọt qua hàng khóa tím!",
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
    maxMoves: 9,
    goldMoves: 5,
    tip: "🗡️ Bẫy Gai phóng 4 mũi gai 3D sau khi giẫm lên — kéo sẵn bậc thoát trước khi nhân vật bước vào!",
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
    maxMoves: 9,
    goldMoves: 5,
    tip: "💣 Khối BOM phồng rực rồi nổ tung phá hủy các khối thường xung quanh!",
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
    maxMoves: 11,
    goldMoves: 6,
    tip: "👑 TẦNG CUỐI (1-10): Vượt Lò Xo, Đá Nặng, Băng & Bẫy Gai trong tối đa 11 lượt!",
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
  const maxDepth = 4;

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
