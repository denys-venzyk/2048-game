# 2048 Game

An interactive browser implementation of the classic **2048** sliding tile puzzle game. Players merge matching numbered tiles on a 4×4 grid to reach the 2048 tile, featuring smooth tile transitions, real-time score tracking, and full support for both desktop keyboard controls and mobile touch swipes.

## Live Demo

Experience the live game: [2048 Game Demo](https://denys-venzyk.github.io/2048-game/)

## Technologies Used 💻

### Core
- **HTML5** – Semantic game board and status layout
- **SCSS (Sass)** – Modular styling with variables, responsive mixins, and state modifiers
- **JavaScript (ES6+)** – Object-oriented game engine (`Game` class), DOM rendering, and touch gesture handling

### Animation & UI
- **GSAP (GreenSock Animation Platform)** – GPU-accelerated tile sliding, spawn scaling, merge pulses, and status transitions

### Development & Deployment
- **Parcel** – Module bundler and local development server
- **Stylelint & ESLint** – Code quality and style consistency
- **GitHub Pages** – Hosting and deployment

## Getting Started

1. Clone the repository:
   ```bash
   git clone [https://github.com/denys-venzyk/2048-game.git](https://github.com/denys-venzyk/2048-game.git)
   cd 2048-game
   ```
2. Install dependencies:
  ```bash
  npm install
  # or
  yarn install
  ```
3. Run the project locally:
  ```bash
  npm start
  # or
  yarn start
  ```
