# The ODIN Project

## [Battleship](https://www.theodinproject.com/lessons/node-path-javascript-battleship#project-solution)

### Instructions

**Use TDD for this project**

**Stage 1:**

- [x] Begin your app by creating the `Ship` class/factory (your choice).

Your ‘ships’ will be objects that include their length, the number of times they’ve been hit and whether or not they’ve been sunk.

REMEMBER you only have to test your object’s public interface. Only methods or properties that are used outside of your ‘ship’ object need unit tests.

- [x] Ships should have a `hit()` function that increases the number of ‘hits’ in your ship.

- [x] `isSunk()` should be a function that calculates whether a ship is considered sunk based on its length and the number of hits it has received.

**Stage 2:**

- [x] Create a `Gameboard` class/factory.

Note that we have not yet created any User Interface. We should know our code is coming together by running the tests. You shouldn’t be relying on `console.log` or DOM methods to make sure your code is doing what you expect it to.

- [x] Gameboards should be able to place ships at specific coordinates by calling the ship factory or class.

- [x] Gameboards should have a `receiveAttack` function that takes a pair of coordinates, determines whether or not the attack hit a ship and then sends the ‘hit’ function to the correct ship, or records the coordinates of the missed shot.

- [x] Gameboards should keep track of missed attacks so they can display them properly.

- [x] Gameboards should be able to report whether or not all of their ships have been sunk.

**Stage 3:**

- [x] Create a Player class/factory.

There will be two types of players in the game, ‘real’ players and ‘computer’ players.

Each player object should contain its own gameboard.

**Stage 4:**

- [x] Import your classes/factories into another file, and drive the game using event listeners to interact with your objects. Create a module that helps you manage actions that should happen in the DOM.

At this point it is appropriate to begin crafting your User Interface.

- [x] Set up a new game by creating Players. For now just populate each player’s Gameboard with predetermined coordinates. You are going to implement a system for allowing players to place their ships later.

- [x] We’ll leave the HTML implementation up to you for now, but you should display both the player’s boards and render them using information from the Gameboard class/factory.

- [x] You’ll need methods to render each player’s Gameboard, so put them in an appropriate module.

- [x] Your event listeners should step through the game turn by turn using only methods from other objects. If at any point you are tempted to write a new function, step back and figure out which class or module that function should belong to.

- [x] For attacks, let the user click on a coordinate in the enemy Gameboard. Send the user input to methods on your objects, and re-render the boards to display the new information.

- [x] Players should take turns playing the game by attacking the enemy Gameboard. If you feel the need to keep track of the current player’s turn, it’s appropriate to manage that in this module, instead of another mentioned object.

- [x] The game is played against the computer, so make the ‘computer’ players capable of making random plays. The computer does not have to be smart, but it should know whether or not a given move is legal (i.e. it shouldn’t shoot the same coordinate twice).

- [x] Create conditions so that the game ends once one player’s ships have all been sunk. This function is also appropriate for this module.

- [x] Finish it up by implementing a system that allows players to place their ships. For example, you can let them type coordinates for each ship or have a button to cycle through random placements.

**Extra credit**

Make your battleship project more impressive by introducing any of these modifications.

- [x] Implement drag and drop to allow players to place their ships.

- [] Create a 2-player option that lets users take turns by passing the laptop back and forth, or by spinning the monitor around on a desktop. Implement a ‘pass device’ screen so that players don’t see each other’s boards!

- [x] Polish the intelligence of the computer player by having it try adjacent slots after getting a ‘hit’.

---

### Tools:

VS Code keyboard shortcuts:\
https://code.visualstudio.com/shortcuts/keyboard-shortcuts-linux.pdf

---

### Image Credits:

Background Image:\
Artist: Harry Holder\
URL: https://unsplash.com/photos/beach-during-daytime-NbPJ8HM-w8c

### Icon Credits:

Carrier:\
Artist: Yair Cohen\
Source: <a href="https://thenounproject.com/icon/battleship-24635/"

Battleship:\
Artist: Luke Anthony Firth\
Source: <a href="https://thenounproject.com/icon/battleship-9270/"

Destroyer:\
Artist: Anand Prahlad\
Source: <a href="https://thenounproject.com/icon/battleship-44759/"

Submarine:\
Artist: Luke Anthony Firth\
Source: <a href="https://thenounproject.com/icon/submarine-25578/"

Patrol Boat:\
Artist: James Keuning\
Source: <a href="https://thenounproject.com/icon/boat-7875/"

---

### Resources:

MDN .bind()\
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind

Guidelines for git commits (Angular convention):\
https://github.com/angular/angular/blob/22b96b9/CONTRIBUTING.md#-commit-message-guidelines

Making an element unclickable: (forward to pointerEvents)\
https://stackoverflow.com/questions/18083061/make-element-unclickable-click-things-behind-it

https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/pointer-events#Values

Getting HTML form values (FormData):\
https://stackoverflow.com/questions/3547035/getting-html-form-values

https://developer.mozilla.org/en-US/docs/Web/API/FormData/FormData

See Memory Issues heading for an example of an event listener callback that uses event as a param:\
https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#the_event_listener_callback

MDN drag/drop data manipulation:\
https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/Drag_data_store#modifying_the_drag_data_store

Passing multiple args to event callbacks:\
https://stackoverflow.com/questions/16053866/javascript-pass-multiple-arguments-to-eventlistener-and-the-event

getEventListeners(object) in devTools:\
https://developer.chrome.com/docs/devtools/console/utilities/#monitorEvents-function

monitorEvents() & selecting an element in devTools with ($0):\
https://stackoverflow.com/questions/10213703/how-do-i-view-events-fired-on-an-element-in-chrome-devtools

How to console.log dataTransfer from drag/drop (use dataTransfer.files);\
https://timonweb.com/javascript/dragndrop-event-handling-gotchas-i-wish-i-knew-earlier/

Drag preview:\
https://css-tricks.com/future-css-drag-and-maybe-dragged-image/

https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/Drag_operations#setting_the_drag_feedback_image

https://developer.mozilla.org/en-US/docs/Web/API/DataTransfer/setDragImage

Tip: use e.target in place of image arg if using the same image in drag preview

HTML Attributes and how to select them:\
https://stackoverflow.com/questions/209428/non-standard-attributes-on-html-tags-good-thing-bad-thing-your-thoughts

https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/Use_data_attributes

https://stackoverflow.com/questions/73844361/the-document-queryselector-can-selects-the-attributes-also

Drag/drop interfering with mouseleave:\
https://stackoverflow.com/questions/6785326/jquery-mouseleave-not-firing-correctly-while-dragging

How to get a reverse index of an array:
https://stackoverflow.com/questions/55198041/how-do-i-get-an-array-items-opposite-index-and-value

Array.reverse/toReversed():
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reverse

---

### Bugs and Fixes:

**BUG:** npx webpack serve produced the following error:

```
Error: Cannot find module 'tslib'\
Require stack:

- /home/megan/repos/portfolio/battleship/node_modules/@jsonjoy.com/fs-node/lib/index.js
```

[cont...]

**FIX:** Install the latest verion of Node and re-install npm

```

nvm install --lts
npm install

```

---

**BUG**: jest unable to parse `import "./style.css"` as it is not formatted in js syntax.

Resources:
https://stackoverflow.com/questions/54627028/jest-unexpected-token-when-importing-css

https://jestjs.io/docs/webpack

**FIX:** Create a mock that substitues css file with an empty obj using moduleNameMapper

**NOTE:** do NOT change file path in moduleNameMapper, it must be `"<rootDir>/__mocks__/styleMock",`

---

**BUG:** `exclude: ["node-modules"]` in webpack.common.js caused the following error:

```
Invalid configuration object. Webpack has been initialized using a configuration object that does not match the API schema....
```

[cont...]

```
* configuration.module.rules[0].exclude[0]: The provided value "node_modules" is not an absolute path!

```

**FIX:** Removed `exclude: ["node-modules"]` as it was added while troubleshooting webpack/jest and was not being used
