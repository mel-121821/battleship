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

  patterns = {
    row: {
      pre: [0, -1],
      post: [0, +1],
    },

    col: {
      pre: [-1, 0],
      post: [+1, 0],
    },
  };

  getShipData() {
    return this.shipData;
  }

  coordsValid(coords) {
    for (const val of coords) {
      if (val < 0 || val > 9) {
        return false;
      }
    }
    return true;
  }

  hasReceivedAttack(coords, board) {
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

  // console.log("firstCoords = ", firstCoords);
  //   console.log("secondCoords = ", secondCoords);

  // move this back to player.js but keep support fn()s here
  // player.js section should include checking validity, but calculation of the actual coord options should be performed here and then sent back to player.js
  calcHitPattern(hitLog) {
    // takes an array of length=2+ (ex. arr = [[1, 1], [1, 2]])
    const firstCoords = hitLog[0];
    const secondCoords = hitLog[1];
    const lastCoords = hitLog[hitLog.length - 1];
    const direction = this.calcShipDirection(firstCoords, secondCoords);
    let newTarget = this.getPostArrValue(lastCoords, direction);
    if (!newTarget.length) {
      newTarget = this.getPreArrValue(firstCoords, direction);
    }
    return newTarget;
  }

  calcShipDirection(firstCoords, secondCoords) {
    if (firstCoords[0] === secondCoords[0]) {
      return "row";
    } else {
      return "col";
    }
  }

  getPreArrValue(firstArrValue, dir) {
    let preArrVal = [
      firstArrValue[0] + this.patterns[dir].pre[0],
      firstArrValue[1] + this.patterns[dir].pre[1],
    ];
    console.log("firstArrVal =", firstArrValue, "preArrVal =", preArrVal);
    return preArrVal;
  }

  getPostArrValue(lastArrValue, dir) {
    let postArrVal = [
      lastArrValue[0] + this.patterns[dir].post[0],
      lastArrValue[1] + this.patterns[dir].post[1],
    ];
    console.log("lastArrValue =", lastArrValue, "postArrValue =", postArrVal);
    return postArrVal;
  }

  getPreAndPostCoords(firstVal, lastVal, dir) {
    let preCoords = [
      firstVal[0] + this.patterns[dir].pre[0],
      firstVal[1] + this.patterns[dir].pre[1],
    ];
    let postCoords = [
      lastVal[0] + this.patterns[dir].post[0],
      lastVal[1] + this.patterns[dir].post[1],
    ];
    return [preCoords, postCoords];
  }
}

const mechanics = new Mechanics();

export { mechanics };
