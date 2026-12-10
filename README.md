# 🟢 Mastering GSAP Animations in React

Welcome to the ultimate guide and reference repository for integrating **GSAP (GreenSock Animation Platform)** with **React**. This guide covers modern best practices, specifically utilizing the official `@gsap/react` package to ensure clean, leak-free, and performant animations.

---

## 📚 Table of Contents

1. [Installation & Setup](#-installation--setup)
2. [The Golden Rule: `useGSAP()`](#-the-golden-rule-usegsap)
3. [Core Concepts](#-core-concepts)
   - [Tweens (`to`, `from`, `fromTo`)](#tweens)
   - [Timelines (`gsap.timeline`)](#timelines)
   - [Targeting Elements (Refs vs. Selectors)](#targeting-elements-refs-vs-selectors)
4. [Interactive Animations (State & Events)](#-interactive-animations-state--events)
5. [Scroll Animations (`ScrollTrigger`)](#-scroll-animations-scrolltrigger)
6. [Performance & Best Practices](#-performance--best-practices)
7. [Learning Roadmap & Exercises](#-learning-roadmap--exercises)

---

## 🚀 Installation & Setup

Install both the core `gsap` library and the official React helper package `@gsap/react`:

```bash
npm install gsap @gsap/react
```

### Registering Plugins
Always register GSAP plugins (like `ScrollTrigger` or `Flip`) at the top level of your component or in a dedicated setup file before using them:

```jsx
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);
```

---

## 🏆 The Golden Rule: `useGSAP()`

In React 18+, `useEffect` runs twice in Strict Mode during development, which can cause animations to break or duplicate if not properly cleaned up. 

**Never use `useEffect` for GSAP.** Instead, use the `useGSAP()` hook. It acts as a drop-in replacement for `useEffect` and automatically handles `gsap.context()` cleanup when the component unmounts.

```jsx
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

export default function AnimatedBox() {
  const container = useRef();

  useGSAP(() => {
    // All GSAP code here is automatically reverted on unmount!
    gsap.to('.box', { x: 200, rotation: 360, duration: 1.5 });
  }, { scope: container }); // <-- Scope limits selector searches to this component

  return (
    <div ref={container} className="wrapper">
      <div className="box">Animate Me</div>
    </div>
  );
}
```

---

## 🧠 Core Concepts

### Tweens
A **Tween** is a single animation movement.
* `gsap.to(target, vars)` — Animates *from* the current state *to* the specified values.
* `gsap.from(target, vars)` — Animates *from* the specified values *to* the current state (great for entrance animations).
* `gsap.fromTo(target, fromVars, toVars)` — Explicitly defines both start and end states.

```jsx
useGSAP(() => {
  // Fade in and slide up on mount
  gsap.from('.hero-title', {
    y: 50,
    opacity: 0,
    duration: 1,
    ease: 'power3.out',
  });
}, { scope: container });
```

### Timelines
A **Timeline** is a container for sequencing multiple tweens one after another (or overlapping them) without manually calculating `delay` properties.

```jsx
useGSAP(() => {
  const tl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.8 } });

  tl.from('.header', { y: -50, opacity: 0 })
    .from('.subtitle', { y: 20, opacity: 0 }, '-=0.4') // Starts 0.4s before previous finishes
    .from('.cta-button', { scale: 0.8, opacity: 0 }, '<'); // Starts at the exact same time as previous
}, { scope: container });
```

### Targeting Elements (Refs vs. Selectors)
* **Scoped Selectors (Recommended for multiple elements):** Pass `{ scope: containerRef }` to `useGSAP()`. You can then safely use standard CSS classes (`.card`, `.btn`) without accidentally animating elements in other components.
* **Direct Refs (Recommended for single elements):** Pass `boxRef.current` directly to GSAP when animating a single specific DOM node.

---

## 🖱️ Interactive Animations (State & Events)

### 1. Responding to State Changes
Pass a `dependencies` array to the `useGSAP` config object, just like `useEffect`.

```jsx
const [isActive, setIsActive] = useState(false);

useGSAP(() => {
  gsap.to('.toggle-box', {
    x: isActive ? 150 : 0,
    backgroundColor: isActive ? '#10b981' : '#3b82f6',
    duration: 0.5,
  });
}, { dependencies: [isActive], scope: container });
```

### 2. Event Handlers (Clicks, Hovers)
Animations triggered *after* initial render (like `onClick` or `onMouseEnter`) are not automatically tracked by `useGSAP` unless wrapped with `contextSafe`.

```jsx
export default function InteractiveButton() {
  const container = useRef();
  const { contextSafe } = useGSAP({ scope: container });

  const handleMouseEnter = contextSafe(() => {
    gsap.to('.btn', { scale: 1.1, duration: 0.2, ease: 'back.out(2)' });
  });

  const handleMouseLeave = contextSafe(() => {
    gsap.to('.btn', { scale: 1, duration: 0.2 });
  });

  return (
    <div ref={container}>
      <button 
        className="btn" 
        onMouseEnter={handleMouseEnter} 
        onMouseLeave={handleMouseLeave}
      >
        Hover Me
      </button>
    </div>
  );
}
```

---

## 📜 Scroll Animations (`ScrollTrigger`)

`ScrollTrigger` links animations directly to the user's scroll position.

```jsx
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function ScrollSection() {
  const container = useRef();

  useGSAP(() => {
    gsap.from('.scroll-card', {
      y: 100,
      opacity: 0,
      stagger: 0.2, // Animates each card 0.2s apart
      duration: 0.8,
      scrollTrigger: {
        trigger: '.cards-grid',
        start: 'top 80%', // When top of trigger hits 80% down the viewport
        end: 'bottom 20%',
        toggleActions: 'play none none reverse', // onEnter, onLeave, onEnterBack, onLeaveBack
        // scrub: true, // Uncomment to tie animation progress directly to scrollbar
        // markers: true, // Uncomment during development to see trigger points!
      },
    });
  }, { scope: container });

  return (
    <div ref={container} className="cards-grid">
      <div className="scroll-card">Card 1</div>
      <div className="scroll-card">Card 2</div>
      <div className="scroll-card">Card 3</div>
    </div>
  );
}
```

---

## ⚡ Performance & Best Practices

1. **Animate GPU-Accelerated Properties:** Stick to `x`, `y`, `scale`, `rotation`, and `opacity`. Avoid animating layout properties like `width`, `height`, `top`, `left`, or `margin`, as they trigger expensive browser reflows.
2. **Use `autoAlpha` instead of `opacity`:** `autoAlpha: 0` sets `opacity: 0` *and* `visibility: hidden` once finished, preventing invisible elements from blocking clicks.
3. **Avoid FOUC (Flash of Unstyled Content):** When using `gsap.from()`, elements may briefly flash on screen before JS loads. Set `visibility: hidden` in CSS and use `gsap.fromTo('.el', { autoAlpha: 0 }, { autoAlpha: 1 })`.
4. **Always Scope Selectors:** Never omit `{ scope: container }` when using class selectors inside `useGSAP`.

---

## 🗺️ Learning Roadmap & Exercises

Check these off as you build small sandboxes to practice each concept:

- [ ] **Level 1: The Basics** — Build a hero banner that fades and slides in on page load using `gsap.from()`.
- [ ] **Level 2: Choreography** — Create a staggered card grid using `stagger: 0.1` and a `gsap.timeline()`.
- [ ] **Level 3: Micro-interactions** — Build an interactive modal or accordion menu driven by React `useState` and `useGSAP` dependencies.
- [ ] **Level 4: Hover Physics** — Create a magnetic button or 3D tilt card using `contextSafe` and `onMouseMove`.
- [ ] **Level 5: Scroll Storytelling** — Build a pinned horizontal scroll section or a scrubbed progress bar using `ScrollTrigger`.
- [ ] **Level 6: Layout Transitions** — Explore the `Flip` plugin to smoothly animate elements when their position in the DOM/CSS Grid changes.