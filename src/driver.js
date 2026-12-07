import { Player, Computer } from "./player.js";
import { dom, modals } from "./domHandler.js";
import { pubSub } from "./pubsub.js";

class Driver {
  players = [
    {
      info: null,
      active: false,
    },
    {
      info: null,
      active: false,
    },
  ];
  multiPlayer = true;

  constructor() {
    // bound methods
    console.log(Object.entries(this).slice(0, 2)); // creates a shallow copy - read only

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
    this.initPreTurnActions_bound = this.initPreTurnActions.bind(this);
    this.initComputerTurn_bound = this.initComputerTurn.bind(this);
    this.endGame_bound = this.endGame.bind(this);

    // pubsubs
    pubSub.on("gotInfo", this.initGame_bound);
    pubSub.on("initComplete", this.initP1Ships_bound);
    pubSub.on("addShipEvents", this.addShipEvents_bound);
    pubSub.on("rotateShip", this.rotateShip_bound);
    pubSub.on("shipPlaced", this.updateBoard_allShipsPlaced_bound);
    pubSub.on("allShipsPlaced", this.initP2Ships_bound);
    pubSub.on("shipSelectRequest_randomize", this.placeShips_randomize_bound);
    pubSub.on("placeShip", this.placeShip_bound);
    pubSub.on("receiveAttack", this.receiveAttack_bound);
    pubSub.on("turnComplete", this.switchActivePlayer_bound);
    pubSub.on("newTurn", this.initPreTurnActions_bound);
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

  getActivePlayer() {
    let active;
    for (const player of this.players) {
      if (player.active) {
        active = player;
      }
    }
    return active;
  }

  initPlayers(playerList) {
    console.log(playerList);
    if (playerList["p1-type"] === "human") {
      this.players[0].info = new Player("p1", playerList["p1-name"]);
    } else {
      this.players[0].info = new Computer("p1");
    }
    if (playerList["p2-type"] === "human") {
      this.players[1].info = new Player("p2", playerList["p2-name"]);
    } else {
      this.players[1].info = new Computer("p2");
    }
  }

  setGameFlow() {
    if (!this.isMultiPlayer()) {
      console.log("not multiplayer");
      this.setOpponents();
    }
  }

  isMultiPlayer() {
    for (let player of this.players) {
      if (player.info.type === "computer") {
        this.multiPlayer = false;
      }
    }
    return this.multiPlayer;
  }

  setOpponents() {
    for (let i = 0; i < this.players.length; i++) {
      if (this.players[i].info.type === "computer") {
        const opposition = this.players.toReversed()[i].info.actions;
        this.players[i].info.setOpponent(opposition);
      }
    }
  }

  initGame(playerList) {
    this.initPlayers(playerList);
    this.setGameFlow();
    this.players[0].active = true;
    //
    dom.initBoardUI(this.players[0].info, this.players[1].info);
    pubSub.emit("initComplete", this.players[0].info);
  }

  initP1Ships() {
    this.promptPlaceShip(this.players[0].info);
  }

  initP2Ships(player) {
    if (player.pCode === "p1") {
      this.promptPlaceShip(this.players[1].info);
    } else {
      const active = this.getActivePlayer();
      dom.initP1(active.info.name);
      pubSub.emit("placeShipPhaseComplete", player);
    }
  }

  addShipEvents(pCode) {
    for (const player of this.players) {
      if (player.info.pCode === pCode) {
        dom.addEvents_selectShip(pCode);
        dom.addEvents_placeShip(player.info);
      }
    }
  }

  rotateShip(data) {
    const player = this.players.find(
      (player) => player.info.pCode === data.pCode
    );
    console.log(data);
    console.log(player);
    player.info.actions.changeShipDirection(data.shipName);
  }

  promptPlaceShip(player) {
    if (player.type === "player") {
      modals.prompt_placeShip(player.pCode, player.name);
    } else {
      console.log("computer's turn to place ships");
      player.actions.placeShips_randomize(player.actions.ships);
    }
  }

  placeShip(data) {
    const player = this.players.find(
      (player) => player.info.pCode === data.pCode
    );
    player.info.actions.placeShip(data.row, data.col, data.shipName);
  }

  placeShips_randomize(pCode) {
    for (const player of this.players) {
      if (player.info.pCode === pCode) {
        player.info.actions.placeShips_randomize(player.info.actions.ships);
      }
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
    const player = this.players.find(
      (player) => player.info.pCode === data.pCode
    );
    player.info.actions.receiveAttack(data.row, data.col);
  }

  switchActivePlayer() {
    console.log("pre switch: ", this.players);
    for (const player of this.players) {
      player.active = player.active === true ? false : true;
    }
    console.log("post switch: ", this.players);
    const active = this.getActivePlayer();
    dom.switchActiveBoard(active.info.pCode);
    console.log(`${active.info.name} is active`);

    pubSub.emit("newTurn", console.log("New turn"));
  }

  initPreTurnActions() {
    if (this.multiPlayer) {
      const active = this.getActivePlayer();
      modals.prompt_newTurn(active.info.pCode, active.info.name);
    } else {
      this.initComputerTurn();
    }
  }

  initComputerTurn() {
    const active = this.getActivePlayer();
    if (active.info.type === "computer") {
      dom.disableBoards();
      setTimeout(() => {
        active.info.calculateAttack_bound();
      }, 500);
    }
  }

  clearGameData() {
    this.p1 = null;
    this.p2 = null;
    this.active = null;
  }

  endGame() {
    const active = this.getActivePlayer();
    pubSub.off("turnComplete", this.switchActivePlayer_bound);
    dom.disableBoards();
    dom.declareWinner(active.info.name);
  }
}

export { Driver };
