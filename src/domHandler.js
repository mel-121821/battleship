import { pubSub } from "./pubsub.js";

class DomHandler {
  // heading
  p1_heading = document.querySelector("#p1 .name");
  p2_heading = document.querySelector("#p2 .name");

  // ships
  allShipImgs = document.querySelectorAll(".ship-select img");

  // Boards
  allBoards = document.querySelectorAll(".board");
  p1_DOMBoard = document.querySelector("#p1 .board");
  p2_DOMBoard = document.querySelector("#p2 .board");

  draggedShip = null;

  constructor() {
    // Pubsubs
    pubSub.on("receivedAttack", this.updateBoard_receivedAttack);
    pubSub.on("shipPlaced", this.updateBoard_shipsPlaced);
    pubSub.on("shipPlaced", this.removeEvents_selectShip);
    pubSub.on("placeShipPhaseComplete", this.removeEvents_placeShip);
    pubSub.on("shipSelectEventsRemoved", this.addEvents_receiveAttack);
  }

  getDraggedShip() {
    return this.draggedShip;
  }

  addEvents_selectShip(pCode) {
    console.log("events set");
    const shipDivs = document.querySelectorAll(`#${pCode} .ship-select > div`);
    for (let i = 0; i < shipDivs.length; i++) {
      const node = shipDivs[i];
      const btn = node.lastElementChild;
      const img = node.firstElementChild.firstElementChild;
      img.setAttribute("draggable", true);
      shipDivs[i].addEventListener("mouseenter", events.mouseenter);
      shipDivs[i].addEventListener("mouseleave", events.mouseleave);
      img.addEventListener("dragstart", events.dragstart);
      img.addEventListener("dragend", events.dragend);
      btn.addEventListener("click", events.rotate);
    }
  }

  removeEvents_selectShip(shipData) {
    const player = shipData[0];
    const shipName = shipData[2];
    const img = document.querySelector(`#${player.pCode} .${shipName} img`);
    const node = img.parentElement.parentElement;
    const btn = node.lastElementChild;
    node.removeEventListener("mouseenter", events.mouseenter);
    node.removeEventListener("mouseleave", events.mouseleave);
    node.classList.remove("hover");
    img.classList.remove("dragging", "dragover");
    img.classList.add("hidden");
    img.setAttribute("draggable", false);
    img.removeEventListener("dragstart", events.dragstart);
    img.removeEventListener("dragend", events.dragend);
    btn.removeEventListener("click", events.rotate);
  }

  reset_shipSelectMenu() {
    for (let i = 0; i < this.allShipImgs.length; i++) {
      if (this.allShipImgs[i].classList.contains("hidden")) {
        this.allShipImgs[i].classList.remove("hidden");
      }
      if (this.allShipImgs[i].classList.contains("y-axis")) {
        this.allShipImgs[i].classList.remove("y-axis");
      }
    }
  }

  generateBoard(player, DOMBoard) {
    // generates an empty board, ships placed later
    const board = player.data.board;
    board.forEach((row) => {
      row.forEach((square) => {
        const squareBtn = document.createElement("button");
        squareBtn.classList.add("square");
        squareBtn.setAttribute("row", square.row);
        squareBtn.setAttribute("col", square.col);
        DOMBoard.appendChild(squareBtn);
      });
    });
  }

  addEvents_placeShip(player) {
    // cycle through squares
    console.log(player);
    const squareNodes = document.querySelectorAll(`#${player.pCode} .square`);
    for (let i = 0; i < squareNodes.length; i++) {
      const square = squareNodes[i];
      square.addEventListener("dragover", events.dragover_bound);
      square.addEventListener("dragenter", events.dragenter);
      square.addEventListener("dragleave", events.dragleave);
      square.addEventListener("drop", events.drop);
    }
  }

  removeEvents_placeShip() {
    const allBoards = document.querySelectorAll(".board");
    for (let i = 0; i < allBoards.length; i++) {
      const squareNodes = allBoards[i].childNodes;
      for (let i = 0; i < squareNodes.length; i++) {
        const square = squareNodes[i];
        square.removeEventListener("dragover", events.dragover_bound);
        square.removeEventListener("dragenter", events.dragenter);
        square.removeEventListener("dragleave", events.dragleave);
        square.removeEventListener("drop", events.drop);
      }
    }
    pubSub.emit("shipSelectEventsRemoved");
  }

  addEvents_receiveAttack() {
    const allBoards = document.querySelectorAll(".board");
    for (let i = 0; i < allBoards.length; i++) {
      const squareNodes = allBoards[i].childNodes;
      for (let i = 0; i < squareNodes.length; i++) {
        const square = squareNodes[i];
        square.addEventListener("click", events.receiveAttack);
      }
    }
    pubSub.emit("newTurn", console.log("New turn"));
  }

  initBoardUI(player1, player2) {
    this.generateBoard(player1, this.p1_DOMBoard);
    this.generateBoard(player2, this.p2_DOMBoard);
    this.updatePlayerNames(player1.name, player2.name);
  }

  updatePlayerNames(player1, player2) {
    this.p1_heading.textContent = player1;
    this.p2_heading.textContent = player2;
  }

  updateBoard_shipsPlaced(arr) {
    const player = arr[0];
    const playerDom = document.querySelector(`#${player.pCode}`);
    const board = player.data.board;
    board.forEach((row) => {
      row.forEach((square) => {
        if (square.occupyingShipNode !== null) {
          const domSquare = playerDom.querySelector(
            `[row="${square.row}"][col="${square.col}"]`
          );
          domSquare.classList.add("occupied");
        }
      });
    });
  }

  initP1(activePlayer) {
    this.p1_DOMBoard.style.pointerEvents = "none";
    this.p2_DOMBoard.style.pointerEvents = "auto";
    console.log(`${activePlayer} is active`);
  }

  updateBoard_receivedAttack(square) {
    const attackedSquare = document.querySelector(
      `#${square.pCode} [row="${square.row}"][col="${square.col}"]`
    );
    if (square.occupyingShipNode !== null) {
      attackedSquare.classList.add("hit");
    } else {
      attackedSquare.classList.add("receivedAttack");
    }
    pubSub.emit("turnComplete", square.pCode);
  }

  switchActiveBoard(pCode) {
    if (pCode === "p1") {
      this.p1_DOMBoard.style.pointerEvents = "none";
      this.p2_DOMBoard.style.pointerEvents = "auto";
    } else {
      this.p1_DOMBoard.style.pointerEvents = "auto";
      this.p2_DOMBoard.style.pointerEvents = "none";
    }
  }

  enableBoards() {
    this.p1_DOMBoard.style.pointerEvents = "auto";
    this.p2_DOMBoard.style.pointerEvents = "auto";
  }

  disableBoards() {
    this.p1_DOMBoard.style.pointerEvents = "none";
    this.p2_DOMBoard.style.pointerEvents = "none";
  }

  clearBoard() {
    this.p1_DOMBoard.innerHTML = "";
    this.p2_DOMBoard.innerHTML = "";
  }

  declareWinner(playerName) {
    console.log(`${playerName} wins!`);
    modals.endGame.showModal();
    modals.endGame_winner.textContent = playerName;
  }
}

class Events {
  shipVariations = {
    carrier: 5,
    battleship: 4,
    destroyer: 3,
    submarine: 3,
    ["patrol-boat"]: 2,
  };

  constructor() {
    this.dragover_bound = this.dragover.bind(this);
  }

  getPlayerInfo(e) {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target));
    modals.closeForm(e);
    pubSub.emit("gotInfo", formData);
  }

  requestRandomize(e) {
    e.preventDefault();
    const pCode = e.target.closest("dialog").parentElement.id;
    pubSub.emit("shipSelectRequest_randomize", pCode);
    modals.closeForm(e);
  }

  requestPickOwn(e) {
    e.preventDefault();
    const pCode = e.target.closest("dialog").parentElement.id;
    console.log(pCode);
    pubSub.emit("addShipEvents", pCode);
    modals.closeForm(e);
  }

  closeModal(e) {
    e.preventDefault();
    modals.closeForm(e);
  }

  requestNewGame(e) {
    e.preventDefault();
    pubSub.emit("newGame", console.log("New game"));
  }

  dragstart(e) {
    console.log("dragging");
    const shipName = e.target.closest("div").className;
    e.dataTransfer.setData("text/plain", shipName);
    dom.draggedShip = e.target;
    e.target.classList.add("dragging");
    if (shipName === "carrier") {
      e.dataTransfer.setDragImage(e.target, 25, 70);
    } else if (shipName === "battleship") {
      e.dataTransfer.setDragImage(e.target, 20, 60);
    } else if (shipName === "patrol-boat") {
      e.dataTransfer.setDragImage(e.target, 10, 40);
    } else {
      e.dataTransfer.setDragImage(e.target, 15, 50);
    }
  }

  dragend(e) {
    console.log("dragging stopped");
    // this.draggedShip = null;
    e.target.classList.remove("dragging");
  }

  rotate(e) {
    const pCode = e.target.closest(".column").id;
    const shipName = e.target.previousElementSibling.className;
    console.log(shipName);
    const img = e.target.previousElementSibling.firstElementChild;
    img.classList.toggle("y-axis");
    console.log(pCode, shipName, img);
    pubSub.emit("rotateShip", [pCode, shipName]);
  }

  mouseenter(e) {
    e.target.classList.add("hover");
  }

  mouseleave(e) {
    e.target.classList.remove("hover");
  }

  dragover(e) {
    e.preventDefault(); // prevent default to allow drop
    const pCode = e.target.closest(".column").id;
    let row = parseInt(e.target.getAttribute("row"));
    let col = parseInt(e.target.getAttribute("col"));
    const activeShip = dom.getDraggedShip();
    const activeShipName = activeShip.parentElement.className;
    const shipLength = this.shipVariations[activeShipName];
    for (let i = 0; i < shipLength; i++) {
      let nextSquare;
      if (activeShip.classList.contains("y-axis")) {
        const newRow = row++;
        nextSquare = document.querySelector(
          `#${pCode} [row="${newRow}"][col="${col}"]`
        );
      } else {
        const newCol = col++;
        nextSquare = document.querySelector(
          `#${pCode} [row="${row}"][col="${newCol}"]`
        );
      }
      nextSquare.classList.add("highlighted");
    }
  }

  dragenter(e) {
    e.target.classList.add("dragover"); // highlight dropZone when dragable element enters
  }

  dragleave(e) {
    e.target.classList.remove("dragover"); // reset bg when dragable element leaves it
    console.log(e.target);
    const board = e.target.closest(".board");
    for (let i = 0; i < board.childNodes.length; i++) {
      if (board.childNodes[i].classList.contains("highlighted"))
        board.childNodes[i].classList.remove("highlighted");
    }
  }

  drop(e) {
    e.preventDefault(); // prevent default (open as link for some elements)
    const square = e.target;
    console.log("ship droppped at: ", e.target);
    const shipName = e.dataTransfer.getData("text/plain");
    const pCode = square.closest(".column").id;
    const row = parseInt(e.target.getAttribute("row"));
    const col = parseInt(e.target.getAttribute("col"));
    console.log(shipName, pCode, row, col);
    pubSub.emit("placeShip", [shipName, pCode, row, col]);
  }

  receiveAttack(e) {
    const pCode = e.target.closest(".column").id;
    const row = parseInt(e.target.getAttribute("row"));
    const col = parseInt(e.target.getAttribute("col"));
    pubSub.emit("receiveAttack", [pCode, row, col]);
  }
}

class Modal {
  playerInfo = document.querySelector("dialog");
  playerInfo_submit = document.querySelector(".start form");

  endGame = document.querySelector(".end-game");
  endGame_winner = document.querySelector(".end-game span");
  endGame_close = document.querySelector(".close");
  endGame_playAgain = document.querySelector(".replay");

  p1ShipSelect = document.querySelector("#p1 .ships-dialog");
  p1ShipSelect_span = document.querySelector("#p1 .ships-dialog span");
  p1ShipSelect_pickOwnShips_btn = document.querySelector(
    "#p1 .ships-dialog .pick"
  );
  p1ShipSelect_randomize = document.querySelector(
    "#p1 .ships-dialog .randomize"
  );

  p2ShipSelect = document.querySelector("#p2 .ships-dialog");
  p2ShipSelect_span = document.querySelector("#p2 .ships-dialog span");
  p2ShipSelect_pickOwnShips_btn = document.querySelector(
    "#p2 .ships-dialog .pick"
  );
  p2ShipSelect_randomize = document.querySelector(
    "#p2 .ships-dialog .randomize"
  );

  allModals = document.querySelectorAll("dialog");

  constructor() {
    // Event listeners
    this.playerInfo_submit.addEventListener("submit", events.getPlayerInfo);

    this.p1ShipSelect_randomize.addEventListener(
      "click",
      events.requestRandomize
    );

    this.p2ShipSelect_randomize.addEventListener(
      "click",
      events.requestRandomize
    );

    this.p1ShipSelect_pickOwnShips_btn.addEventListener(
      "click",
      events.requestPickOwn
    );

    this.p2ShipSelect_pickOwnShips_btn.addEventListener(
      "click",
      events.requestPickOwn
    );

    this.endGame_close.addEventListener("click", events.closeModal);

    this.endGame_playAgain.addEventListener("click", events.requestNewGame);
  }

  getPlayers() {
    this.playerInfo.showModal();
  }

  showShipSelect(player) {
    if (player.pCode === "p1") {
      this.p1ShipSelect.showModal();
      this.p1ShipSelect_span.textContent = player.name;
    } else {
      this.p2ShipSelect.showModal();
      this.p2ShipSelect_span.textContent = player.name;
    }
  }

  closeForm(e) {
    const parentForm = e.target.closest("form");
    const parentModal = e.target.closest("dialog");
    if (parentForm !== null) {
      parentForm.reset();
    }
    parentModal.close();
  }

  closeAllModals() {
    this.allModals.forEach((modal) => {
      modal.close();
    });
  }
}

const dom = new DomHandler();
const events = new Events();
const modals = new Modal();

export { dom, modals };
