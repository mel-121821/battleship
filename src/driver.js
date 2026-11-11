import { Player, Computer } from "./player.js";
import { dom, modals } from "./domHandler.js";
import { pubSub } from "./pubsub.js";

class Driver {
  p1 = null;
  p2 = null;
  active = null;

  constructor() {
    // bound methods
    this.newGame_bound = this.newGame.bind(this);
    this.initGame_bound = this.initGame.bind(this);
    this.initP1Ships_bound = this.initP1Ships.bind(this);
    this.initP2Ships_bound = this.initP2Ships.bind(this);
    this.addShipEvents_bound = this.addShipEvents.bind(this);
    this.updateBoard_allShipsPlaced_bound =
      this.updateBoard_allShipsPlaced.bind(this);
    this.rotateShip_bound = this.rotateShip.bind(this);
    this.placeShip_bound = this.placeShip.bind(this);
    this.placeShips_randomize_bound = this.placeShips_randomize.bind(this);
    this.receiveAttack_bound = this.receiveAttack.bind(this);
    this.switchActivePlayer_bound = this.switchActivePlayer.bind(this);
    this.initComputerTurn_bound = this.initComputerTurn.bind(this);
    this.endGame_bound = this.endGame.bind(this);

    // pubsubs
    pubSub.on("gotInfo", this.initGame_bound);
    pubSub.on("initComplete", this.initP1Ships_bound);
    pubSub.on("addShipEvents", this.addShipEvents_bound);
    pubSub.on("rotateShip", this.rotateShip_bound);
    pubSub.on("shipPlaced", this.updateBoard_allShipsPlaced_bound);
    pubSub.on("allShipsPlaced", this.initP2Ships_bound);
    pubSub.on("shipSelectRequest_Randomize", this.placeShips_randomize_bound);
    pubSub.on("placeShip", this.placeShip_bound);
    pubSub.on("receiveAttack", this.receiveAttack_bound);
    pubSub.on("turnComplete", this.switchActivePlayer_bound);
    pubSub.on("newTurn", this.initComputerTurn_bound);
    pubSub.on("endGame", this.endGame_bound);
    pubSub.on("newGame", this.newGame_bound);
  }

  newGame() {
    this.clearGameData();
    dom.clearBoard();
    dom.enableBoards();
    dom.reset_shipSelectMenu();
    modals.closeAllModals();
    this.clearSubs();
    pubSub.on("turnComplete", this.switchActivePlayer_bound);
    this.getPlayers();
  }

  //BUG: was removing all pubsubs starting with a "p" including placeShips
  // FIX: create qualifier to match "p1" and "p2" only

  clearSubs() {
    // removes pubs from discarded player instances, otherwise player specific events will be duplicated with each new game
    const keys = Object.keys(pubSub.events);
    for (const key of keys) {
      console.log(key.slice(0, 2));
      if (key.slice(0, 2) === "p1" || key.slice(0, 2) === "p2") {
        pubSub.events[key] = [];
      }
    }
    console.log(keys);
  }

  getPlayers() {
    modals.getPlayers();
  }

  initPlayers(playerList) {
    if (playerList["p1-type"] === "human") {
      this.p1 = new Player("p1", playerList["p1-name"]);
    } else {
      this.p1 = new Computer("p1");
    }
    if (playerList["p2-type"] === "human") {
      this.p2 = new Player("p2", playerList["p2-name"]);
    } else {
      this.p2 = new Computer("p2");
    }
  }

  setOpponents() {
    if (this.p1.type === "computer") {
      this.p1.setOpponent(this.p2.data);
    }
    if (this.p2.type === "computer") {
      this.p2.setOpponent(this.p1.data);
    }
  }

  initGame(playerList) {
    this.initPlayers(playerList);
    this.setOpponents();
    this.active = this.p1;
    //
    dom.initBoardUI(this.p1, this.p2);
    pubSub.emit("initComplete", this.p1);
  }

  initP1Ships() {
    this.promptPlaceShip(this.p1);
  }

  initP2Ships(player) {
    if (player.pCode === "p1") {
      this.promptPlaceShip(this.p2);
    } else {
      dom.initP1(this.active.name);
      pubSub.emit("placeShipPhaseComplete", player);
    }
  }

  addShipEvents(pCode) {
    if (this.p1.pCode === pCode) {
      dom.addEvents_selectShip(pCode);
      dom.addEvents_placeShip(this.p1);
    }
    if (this.p2.pCode === pCode) {
      dom.addEvents_selectShip(pCode);
      dom.addEvents_placeShip(this.p2);
    }
  }

  rotateShip(arr) {
    const pCode = arr[0];
    const shipName = arr[1];
    this[pCode].data.changeShipDirection(shipName);
  }

  promptPlaceShip(player) {
    if (player.type === "player") {
      modals.showShipSelect(player);
    } else {
      console.log("computer's turn to place ships");
      player.data.placeShips_randomize(player.data.ships);
    }
  }

  placeShip(data) {
    console.log("placeship called from driver");
    const shipName = data[0];
    const pCode = data[1];
    const row = data[2];
    const col = data[3];
    this[pCode].data.placeShip(row, col, shipName);
  }

  placeShips_randomize(pCode) {
    if (pCode === "p1") {
      this.p1.data.placeShips_randomize(this.p1.data.ships);
    } else {
      this.p2.data.placeShips_randomize(this.p2.data.ships);
    }
  }

  updateBoard_allShipsPlaced(data) {
    console.log(data);
    if (data[1] < 5) {
      // do nothing
    } else {
      console.log("All ships placed");
      pubSub.emit("allShipsPlaced", data[0]);
    }
  }

  receiveAttack(data) {
    const pCode = data[0];
    const row = data[1];
    const col = data[2];
    this[pCode].data.receiveAttack(row, col);
  }

  switchActivePlayer() {
    if (this.active.pCode === "p1") {
      this.active = this.p2;
    } else {
      this.active = this.p1;
    }
    dom.switchActiveBoard(this.active.pCode);
    console.log(`${this.active.name} is active`);
    pubSub.emit("newTurn", console.log("New turn"));
  }

  initComputerTurn() {
    if (this.active.type === "computer") {
      dom.disableBoards();
      setTimeout(() => {
        this.active.calculateAttack_bound();
      }, 500);
    }
  }

  clearGameData() {
    this.p1 = null;
    this.p2 = null;
    this.active = null;
  }

  endGame() {
    pubSub.off("turnComplete", this.switchActivePlayer_bound);
    dom.disableBoards();
    dom.declareWinner(this.active.name);
  }
}

export { Driver };
