class Mechanics {
  constructor() {}

  shipData = [
    { name: "carrier", len: 5, axis: "x" },
    { name: "battleship", len: 4, axis: "x" },
    { name: "destroyer", len: 3, axis: "x" },
    { name: "submarine", len: 3, axis: "x" },
    { name: "patrol-boat", len: 2, axis: "x" },
  ];

  adjacentMoves = [
    [0, -1],
    [0, +1],
    [-1, 0],
    [+1, 0],
  ];

  getShipData() {
    return this.shipData;
  }

  coordsValid(coords) {
    for (const val of coords) {
      console.log(val);
      if (val < 0 || val > 9) {
        return false;
      }
    }
    return true;
  }

  receivedAttack(coords, board) {
    if (board[coords[0]][coords[1]].receivedAttack) {
      return true;
    }
  }

  calcAdjacentSquare(coords) {
    const odds = Math.floor(Math.random() * 4);
    const newTarget = [
      coords[0] + this.adjacentMoves[odds][0],
      coords[1] + this.adjacentMoves[odds][1],
    ];
    return newTarget;
  }
}

const mechanics = new Mechanics();

export { mechanics };
