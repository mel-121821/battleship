class Mechanics {
  constructor() {}

  shipData = [
    { name: "carrier", len: 5, axis: "x" },
    { name: "battleship", len: 4, axis: "x" },
    { name: "destroyer", len: 3, axis: "x" },
    { name: "submarine", len: 3, axis: "x" },
    { name: "patrol-boat", len: 2, axis: "x" },
  ];

  shipLengths = {
    carrier: 5,
    battleship: 4,
    destroyer: 3,
    submarine: 3,
    ["patrol-boat"]: 2,
  };

  adjacentMoves = [
    [0, -1],
    [0, +1],
    [-1, 0],
    [+1, 0],
  ];

  getShipData() {
    return this.shipData;
  }

  getShipLengths() {
    return this.shipLengths;
  }

  getAdjacentMoves() {
    return this.adjacentMoves;
  }
}

const mechanics = new Mechanics();

export { mechanics };
