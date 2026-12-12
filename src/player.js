import { Gameboard } from "./gameboard.js";
import { pubSub } from "./pubsub.js";
import { mechanics } from "./mechanics.js";

class Player {
  type = "player";
  constructor(pCode, name) {
    this.name = name;
    this.pCode = pCode;
    this.actions = new Gameboard(this);
  }
}

class Computer extends Player {
  type = "computer";
  opponent = null;
  hitLog = [];
  splitTracker = [];
  nearMissLog = [];

  constructor(pCode) {
    super(pCode);
    this.name = "Computer";

    this.attackOpponent_bound = this.attackOpponent.bind(this);

    this.logCompHit_bound = this.logCompHit.bind(this);
    this.initCalcAttacks_bound = this.initCalcAttacks.bind(this);
    this.calculateAttack_bound = this.calculateAttack.bind(this);
    this.updateLogs_bound = this.updateLogs.bind(this);

    pubSub.on("initComplete", this.initCalcAttacks_bound);
  }

  setOpponent(opponentBoard) {
    this.opponentBoard = opponentBoard;
  }

  logCompHit(arr) {
    this.hitLog.push(arr);
    if (this.hitLog.length > 1) {
      this.hitLog.sort(this.sortLog);
    }
    console.log(`Computer logged the following hit ${arr}`);
    console.log(this.hitLog);
  }

  // A negative value indicates that a should come before b.
  // A positive value indicates that a should come after b.
  // Zero or NaN indicates that a and b are considered equal.

  sortLog(arr1, arr2) {
    // samples [6, 7] [5, 7]
    if (arr1[0] === arr2[0]) {
      return arr1[1] - arr2[1];
    } else {
      return arr1[0] - arr2[0];
    }
  }

  attackOpponent() {
    const x = Math.floor(Math.random() * 10);
    const y = Math.floor(Math.random() * 10);
    this.opponentBoard.receiveAttack(x, y);
  }

  initCalcAttacks() {
    pubSub.on(
      `${this.opponentBoard.parent.pCode}ShipIsHit`,
      this.logCompHit_bound
    );
    pubSub.on(
      `${this.opponentBoard.parent.pCode}shipIsSunk`,
      this.updateLogs_bound
    );
  }

  calculateAttack() {
    if (!this.hitLog.length) {
      this.attackOpponent();
      return;
    }
    if (this.hitLog.length > 1 && this.nearMissLog.length < 2) {
      const newTarget = this.calcNewTarget();
      console.log("new target =", newTarget);
      if (newTarget.length) {
        this.opponentBoard.receiveAttack(newTarget[0], newTarget[1]);
        return;
      }
    }
    if (this.hitLog.length > 1 && this.nearMissLog.length >= 2) {
      this.splitHitLog();
    }
    if (this.hitLog.length === 1) {
      const newTarget = this.getAdjacentSquare(this.hitLog[0]);
      this.opponentBoard.receiveAttack(newTarget[0], newTarget[1]);
    }
  }

  splitHitLog() {
    console.log("called splitHitLog");
    this.nearMissLog = [];
    this.splitTracker = this.hitLog.slice(1);
    this.hitLog = this.hitLog.slice(0, 1);
    console.log("hitlog = ", this.hitLog);
    console.log("splitTracker = ", this.splitTracker);
  }

  calcHitPattern() {
    const firstCoords = this.hitLog[0];
    const lastCoords = this.hitLog[this.hitLog.length - 1];
    const direction = mechanics.calcShipDirection(firstCoords, lastCoords);
    const possibleMoves = mechanics.getPreAndPostCoords(
      firstCoords,
      lastCoords,
      direction
    );
    return possibleMoves;
  }

  // separate bottom half from top of calcHitPattern
  // calcNewTarget

  calcNewTarget() {
    const possibleMoves = this.calcHitPattern();
    let newTarget = [];
    for (let move of possibleMoves) {
      if (!this.isValid(move)) {
        this.updateMissLog(move);
      } else {
        newTarget = move;
        return newTarget;
      }
    }
    return newTarget;
  }

  updateMissLog(coords) {
    let match;
    for (let miss of this.nearMissLog) {
      if (coords[0] === miss[0] && coords[1] === miss[1]) {
        match = true;
      }
    }
    console.log("missedCoord duplicated = ", match);
    if (!match) {
      this.nearMissLog.push(coords);
    }
  }

  getAdjacentSquare(hitLog) {
    let newTarget = [];
    while (!this.isValid(newTarget)) {
      newTarget = mechanics.calcAdjacentSquare(hitLog);
    }
    console.log("newAdjTarget = ", newTarget);
    return newTarget;
  }

  isValid(newTarget) {
    if (newTarget.length && mechanics.coordsValid(newTarget)) {
      if (!mechanics.hasReceivedAttack(newTarget, this.opponentBoard.board)) {
        return true;
      }
    }
  }

  updateLogs(ship) {
    this.nearMissLog = [];
    for (const node of ship.area) {
      this.hitLog = this.hitLog.filter((element) => {
        if (element[0] === node.row && element[1] === node.col) {
          return false;
        } else {
          return true;
        }
      });
    }
    if (!this.hitLog.length && this.splitTracker.length > 0) {
      const firstVal = this.splitTracker.shift();
      this.hitLog.push(firstVal);
    }
    console.log(this.hitLog);
  }
}

export { Player, Computer };

// let newTarget = mechanics.getPostArrValue(lastCoords, direction);
// if (!this.isValid(newTarget)) {
//   this.updateMissLog(newTarget);
//   newTarget = this.getPreArrValue(firstCoords, direction);
//   if (!this.isValid(newTarget)) {
//     this.updateMissLog(newTarget);
//     newTarget = [];
//   }
// }

// calcHitPattern() {
//   // takes an array of length=2+ (ex. arr = [[1, 1], [1, 2]])
//   const firstSetCoords = this.hitLog[0];
//   const secondSetCoords = this.hitLog[1];
//   console.log("firstSetCoords = ", firstSetCoords);
//   console.log("secondSetCoords = ", secondSetCoords);
//   let newTarget = [];
//   if (firstSetCoords[0] === secondSetCoords[0]) {
//     // direction = row
//     newTarget = this.getPostArrValue(
//       this.hitLog[this.hitLog.length - 1],
//       "row"
//     );
//     if (!newTarget.length) {
//       newTarget = this.getPreArrValue(this.hitLog[0], "row");
//     }
//   }
//   if (firstSetCoords[1] === secondSetCoords[1]) {
//     // direction = col
//     newTarget = this.getPostArrValue(
//       this.hitLog[this.hitLog.length - 1],
//       "col"
//     );
//     if (!newTarget.length) {
//       newTarget = this.getPreArrValue(this.hitLog[0], "col");
//     }
//   }
//   return newTarget;
// }

// getPreArrValue(firstArrValue, dir) {
//   let preArrVal;
//   if (dir === "row") {
//     preArrVal = [firstArrValue[0], firstArrValue[1] - 1];
//   } else {
//     preArrVal = [firstArrValue[0] - 1, firstArrValue[1]];
//   }
//   if (!this.isValid(preArrVal)) {
//     console.log("calculated preArrVal is invalid =", preArrVal);
//     this.updateMissLog(preArrVal);
//     console.log(this.nearMissLog);
//     preArrVal = [];
//   }
//   return preArrVal;
// }

// getPostArrValue(lastArrValue, dir) {
//   let postArrVal;
//   if (dir === "row") {
//     postArrVal = [lastArrValue[0], lastArrValue[1] + 1];
//   } else {
//     postArrVal = [lastArrValue[0] + 1, lastArrValue[1]];
//   }
//   if (!this.isValid(postArrVal)) {
//     console.log("calculated postArrVal is invalid =", postArrVal);
//     this.updateMissLog(postArrVal);
//     console.log(this.nearMissLog);
//     postArrVal = [];
//   }
//   return postArrVal;
// }
