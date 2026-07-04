# Snake Arcade

A modern, highly polished web-based Snake game built with a retro arcade machine aesthetic. Experience smooth animations, responsive controls, and vintage CRT display effects.

![Snake Game Screenshot](https://raw.githubusercontent.com/YashGajjar-19/snake-game/main/screenshot.png) *(Note: Placeholder image link)*

---

## Features

- **Retro CRT Screen Effects:** Immersive arcade experience featuring radial vignette gradients, glass glare shadows, and custom scanline overlays.
- **Score Roll-Up Animations:** Fluid number-ticking transitions for score and high score updates powered by GSAP.
- **Particle Explosion Effects:** Visual feedback with dynamic spark explosions when the snake eats food.
- **Local High Score Storage:** Saves your high score using `localStorage` to keep track of your best runs.
- **Responsive & Mobile-Ready:** Fully functional keyboard controls for desktop, plus an elegant touch controller overlay for mobile gameplay.
- **Clean Architecture:** Lightweight structure with separation of concerns between structure, logic, and custom styles.

---

## Technology Stack

- **Structure:** [HTML5](https://developer.mozilla.org/en-US/docs/Web/HTML) (using semantic elements like `<header>`, `<main>`, `<section>`)
- **Styling:** [CSS3 Variables](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties) & [Tailwind CSS](https://tailwindcss.com) (utility structure)
- **Animations:** [GSAP (GreenSock Animation Platform)](https://greensock.com/gsap/)
- **Logic:** Vanilla JavaScript (ES6+)

---

## How to Play

### Desktop
Use the arrow keys on your keyboard to navigate:
- **&uarr; Up Arrow:** Move snake Up
- **&darr; Down Arrow:** Move snake Down
- **&larr; Left Arrow:** Move snake Left
- **&rarr; Right Arrow:** Move snake Right

### Mobile / Tablet
Use the on-screen arcade direction pad (d-pad) below the game board to control the snake.

---

## Running the Project Locally

No installation or build steps are required. Simply open `index.html` directly in your browser or run a local development server.

### Option 1: Open Directly
Double-click `index.html` or open it with your web browser of choice.

### Option 2: Live Server (Recommended)
If using VS Code, you can install the **Live Server** extension to host the project locally with automatic hot-reloading:
1. Install **Live Server** from the VS Code Extensions marketplace.
2. Click the **Go Live** button in the bottom status bar.