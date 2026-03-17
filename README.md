# Minesweeper (Vanilla Web)

A classic **Minesweeper** implementation built with **HTML/CSS/JavaScript** (no frameworks). Includes **Easy / Medium / Hard** difficulty, a **timer**, **right-click flagging**, **pause/resume**, **sound controls**, and the ability to **resume the last saved game** via `localStorage`.

## Features

- **3 difficulty levels**
  - Easy: 9×9, 10 mines
  - Medium: 16×16, 40 mines
  - Hard: 16×30, 99 mines
- **Timer** (HH:MM:SS)
- **Flagging** with right click
- **Pause / resume**
- **Mute / unmute** game sounds
- **Win / Game Over** screens + restart
- **Continue “Last Game”** using browser `localStorage`

## How to run

1. Download/clone the project.
2. Open `pages/html/homePage.html` in your browser.

No build step is required.

## How to play (controls)

- **Left click**: reveal a cell
- **Right click**: place/remove a flag
- **Restart button**: restart the current level
- **Pause button**: pause/resume the game
- **Sound button**: mute/unmute audio
- **Last Game** (home page): resumes the most recent saved board (if available)

## Project structure

- `pages/html/`
  - `homePage.html` – choose difficulty / last game / instructions
  - `game.html` – the game board
  - `instructions.html` – how to play
- `pages/js/script.js` – game logic (board generation, clicks, flags, timer, save/restore)
- `pages/css/` – styling
- `fonts/` – custom fonts used by the UI

## Notes

- Game state (board, timer, and revealed/flagged cells) is stored in **browser `localStorage`** so you can continue later from the home page.

