import { Async } from "./Async";
import { DefaultAudio } from "./Audio/DefaultAudio";
import { PlayAudio } from "./Audio/PlayAudio";
import { Quaternion } from "./Basic Types/Quaternion";
import { Vector2 } from "./Basic Types/Vector2";
import { Vector3 } from "./Basic Types/Vector3";
import { Player } from "./Player";
import { registerStart } from "./RegisterStart";
import { DefaultMenuStyles } from "./UI/DefaultMenuStyles";
import { Menu, MenuPage } from "./UI/Menu";
import { MenuLayer } from "./UI/MenuLayer";
import { MenuStyle } from "./UI/MenuStyle";


export const Keyboard = {
  show,
  hide,
  onKeyboardInput: onKeyboardInput,
  /**
   * The latest string displayed on the keyboard
   */
  keyboardEntry: '',
  unsubscribe: unsubscribe,
  clipboard: {
    set: setClipboard,
    get: getClipboard,
  },


  // New stuff
  updateStyle,
}


let menu: Menu | undefined;
let page: MenuPage | undefined;


registerStart(start, 3);
function start() {
  // Godot.events.onKeyboardInput((input) => { updateKeyboardString(input); });

  initializeKeyboardMenu();

  hide();
}


/**
 * Array for each row, where [leftOffsetMultiplier, default, shifted].
 */
const keyboardRows: [number, string, string][] = [
  [0, "`1234567890-=", "~!@#$%^&*()_+"],
  [1.5, "qwertyuiop[]\\", "QWERTYUIOP{}|"],
  [1.75, "asdfghjkl;'", 'ASDFGHJKL:"'],
  [2.25, "zxcvbnm,./", "ZXCVBNM<>?"],
];

// Still need: Space Bar, Backspace, Shift, Caps, Tab?, Enter

let buttonSizeX = 0;
let perButtonSpaceX = 0;
let buttonSizeY = 0;
let perButtonSpaceY = 0;

function initializeKeyboardMenu() {
  const width = 1024;
  const height = 400;

  menu = new Menu(new Vector3(0, 1, -1), Quaternion.fromEuler(new Vector3(Math.PI * 0.25, 0, 0)), width, height, DefaultMenuStyles.sleek.getLight());
  page = menu.createPage();

  menu.setCloseButtonVisibility(false);
  menu.getLayer('Background')?.visibility.set(false);

  const bgLayer = page.createLayer('Background');
  bgLayer.containers[0].isContainerDrawn = true;
  bgLayer.containers[0].position = new Vector2(0.5, 0.5);
  bgLayer.containers[0].scale = new Vector2(0.95, 0.95);
  bgLayer.containers[0].styleOverrides = { shape: { roundness: 48 }, border: { width: 2 } };

  buttonSizeX = 53 / width;
  const spacingX = 10 / width;
  perButtonSpaceX = buttonSizeX + spacingX;

  buttonSizeY = 53 / height;
  const spacingY = 10 / height;
  perButtonSpaceY = buttonSizeY + spacingY;

  keyboardRows.forEach(([leftOffsetMultiplier, defaultChars, shiftedChars], rowIndex) => {
    const defaultCharsArray = [...defaultChars];
    const shiftedCharsArray = [...shiftedChars];

    if (defaultCharsArray.length === shiftedCharsArray.length) {
      defaultCharsArray.forEach((char, charIndex) => {
        // Need to come back and adjust this if is shifted or caps lock
        // Or just update text values for all when pressing shift/caps

        addKey(char, 25, (leftOffsetMultiplier + charIndex), rowIndex, 1, undefined, undefined, shiftedCharsArray[charIndex]);
      });
    }
  });

  addKey('⬅', 50, 13, 0, 1.5, -40, undefined);
  addKey('    Tab', 20, 0, 1, 1.5, undefined, 'Left');
  addKey('    Caps', 20, 0, 2, 1.75, undefined, 'Left');
  addKey('Enter    ', 20, 12.75, 2, 1.75, undefined, 'Right');
  addKey('    Shift', 20, 0, 3, 2.25, undefined, 'Left');
  addKey('Shift    ', 20, 12.25, 3, 2.25, undefined, 'Right');
  addKey(' ', 13, 3.25, 4.25, 8, undefined, undefined);

  page.redrawThisPage();
}

let isCapsOn = false;
let isShiftOn = false;
const layerKeyMap = new Map<MenuLayer, { lower: string, shifted: string }>();

function addKey(char: string, fontSize: number, xUnits: number, row: number, xUnitWidth: number, topMargin: number | undefined, align: UITextAlignment | undefined, shiftedChar: string = char) {
  const layer = page?.createLayer(char);

  if (layer) {
    layer.containers[0].isContainerDrawn = true;
    layer.containers[0].text = char;
    layer.containers[0].styleOverrides = { shape: { roundness: 48 }, text: { fontSize: fontSize, topMargin: topMargin, alignment: align }, border: { width: 0 }, background: { lightingEffect: { spotlightIntensity: 0 } } };
    layer.containers[0].position = new Vector2(perButtonSpaceX * (0.9 + (xUnitWidth / 2) + xUnits), (perButtonSpaceY * (1.2 + row)));
    layer.containers[0].scale = new Vector2(buttonSizeX * xUnitWidth, buttonSizeY);

    layer.click.isClickable = true;

    layerKeyMap.set(layer, { lower: char, shifted: shiftedChar });

    let timeElapsedSeconds = -0.5;
    let canBeHeld = false;

    layer.click.onClick = (rayHit) => {
      canBeHeld = true;

      if (char === '⬅') {
        updateKeyboardString('Backspace');
      }
      else if (char.toLowerCase() === 'enter    ') {
        updateKeyboardString('Enter');
      }
      else if (char.toLowerCase() === '    caps') {
        isCapsOn = !isCapsOn;

        updateKeys();
      }
      else if (char.toLowerCase().indexOf('shift') >= 0) {
        isShiftOn = !isShiftOn;
        updateKeys();
      }
      else if (char.toLowerCase() === '    tab') {
        updateKeyboardString('Tab');
      }
      else {
        updateKeyboardString(layer.containers[0].text ?? '');

        if (isShiftOn) {
          isShiftOn = false;
          updateKeys();
        }
      }

      if (layer.containers[0].styleOverrides.background) {
        layer.containers[0].styleOverrides.background.alphaMultiplier = 2;
      }

      layer.redraw();
    };

    layer.click.onHeld = (rayHit, isWithinBounds, deltaTime) => {
      if (char === '⬅') {
        if (canBeHeld && isWithinBounds) {
          timeElapsedSeconds += deltaTime;
          if (timeElapsedSeconds > 0.15) {
            timeElapsedSeconds = 0;

            if (Keyboard.keyboardEntry.length > 0) {
              PlayAudio.atPos(DefaultAudio.filePaths.hgSFX.buttonTap, rayHit.pos, {});
              updateKeyboardString('Backspace');
            }
          }
        }
      }

      if (!isWithinBounds && canBeHeld === true) {
        canBeHeld = false;
        layer.click.onRelease(rayHit.uv ?? Vector2.zero, isWithinBounds);
      }
    };

    layer.click.onRelease = (lastUv, isWithinBounds) => {
      timeElapsedSeconds = -0.5;

      let turnOffBackgroundHighlight = true;

      if (isCapsOn && char.toLowerCase() === '    caps') {
        turnOffBackgroundHighlight = false;
      }
      else if (isShiftOn && char.toLowerCase().indexOf('shift') >= 0) {
        turnOffBackgroundHighlight = false;
      }

      if (turnOffBackgroundHighlight && layer.containers[0].styleOverrides.background) {
        layer.containers[0].styleOverrides.background.alphaMultiplier = 1;
      }

      layer.redraw();
    };
  }
}

function updateKeys() {
  layerKeyMap.forEach((payload, layer) => {
    let key = isShiftOn ? payload.shifted : payload.lower;

    if (isCapsOn && (payload.lower === payload.shifted.toLowerCase())) {
      key = payload.shifted;
    }

    layer.containers[0].text = key;

    if (!isShiftOn && payload.lower.toLowerCase().indexOf('shift') >= 0) {
      if (layer.containers[0].styleOverrides.background) {
        layer.containers[0].styleOverrides.background.alphaMultiplier = 1;
      }
    }

    layer.redraw();
  });
}

function updateStyle(style: MenuStyle) {
  menu?.updateStyle(style);
}

// When calling keyboard you can optionally provide a location and rotation to place it nicely, or just let it spawn in front of the player.


let isShown = false;

function show(defaultText: string = "", position: Vector3 | undefined = undefined, rotation: Quaternion | undefined = undefined) {
  isShown = true;

  Keyboard.keyboardEntry = defaultText;

  if (menu) {
    if (position === undefined || rotation === undefined) {
      const playerPos = Player.head.position.get();
      const playerForward = Player.forward.get();

      if (playerPos && playerForward) {
        const keyboardPos = playerPos.add(playerForward).add(new Vector3(0, -0.5, 0));

        menu.entity.pos = keyboardPos;
        menu.entity.rot = Quaternion.lookFromTo(keyboardPos, playerPos, Vector3.up);
      }
    }

    if (position) {
      menu.entity.pos = position;
    }

    if (rotation) {
      menu.entity.rot = rotation;
    }
  }

  menu?.entity.visible.set(true);
  menu?.entity.collidable.set(true);

  callSubscribedFunctions(false);
}

function hide() {
  isShown = false;

  menu?.entity.visible.set(false);
  menu?.entity.collidable.set(false);
}

function setClipboard(text: string) {
  Godot.clipboard.set(text);
}

function getClipboard(): string {
  return Godot.clipboard.get() ?? '';
}


let asyncID = 0;
function updateKeyboardString(input: string) {
  if (input === 'Backspace') {
    Keyboard.keyboardEntry = Keyboard.keyboardEntry.substring(0, Keyboard.keyboardEntry.length - 1);
  }
  else if (input.length === 1) {
    Keyboard.keyboardEntry += input;
  }
  else if (input === 'Tab') {
    Keyboard.keyboardEntry += '  ';
  }

  Async.clearTimer(asyncID);
  asyncID = Async.setTimeout(() => {
    if (isShown) {
      if (input === 'Enter') {
        hide();
      }

      callSubscribedFunctions(input === 'Enter');
    }
  }, 25);
}


const keyboardInputCallbackMap = new Map<number, (input: string, isEnterKey: boolean) => void>();
let callbackID = 0;

/**
 * Subscribe a function to receive keyboard input (input being the string displayed on the keyboard preview)
 * Enter key is a bool, but can be much better now that we rewrote this whole keyboard mechanic to be internal to the Yuu Online app
 * @param func to use
 * @returns number id that can be used to unsubscribe
 */
function onKeyboardInput(func: (input: string, isEnterKey: boolean) => void): number {
  callbackID++;
  keyboardInputCallbackMap.set(callbackID, func);

  return callbackID;
}

/**
 * Using the id returned by subscribing to onKeyboardInput, you can unsubscribe
 * @param id to unsubscribe
 * @returns true if the id existed and has been removed, or false if the id does not exist.
 */
function unsubscribe(id: number): boolean {
  return keyboardInputCallbackMap.delete(id);
}


function callSubscribedFunctions(isEnterKey: boolean) {
  keyboardInputCallbackMap.forEach((func) => {
    func(Keyboard.keyboardEntry, isEnterKey);
  });
}