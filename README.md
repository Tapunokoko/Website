# tranthanhphuhoang.us.com

Personal portfolio of **Tran Thanh Phu Hoang (Phu)**, an electrical engineering student at Iron Range Engineering (Minnesota State University, Mankato). The site shows my projects, experience, leadership, and resume.

**Live site:** https://tranthanhphuhoang.us.com

## What is on the site

- **Projects** with full write-ups that open in pop-up panels: the Singing Stepper Motor, an AC detector tested stage by stage on a 4-channel oscilloscope, a truss bridge load test, a repeatable sauna heat-up test with a Python analysis for Lamppa Manufacturing, a balloon powered car, Arduino breadboard circuits, and a personal finance dashboard
- An interactive coil explorer that steps through a stepper motor's wave, full step, and half step drive modes
- The full Arduino code for the Singing Stepper Motor and the AC detector, with syntax highlighting and a copy button
- Experience, leadership, skills, and a downloadable resume

## How it is built

The site is plain HTML, CSS, and JavaScript with no framework or build step, hosted on GitHub Pages.

- **Dark circuit-board theme with a light mode switch:** a background of PCB-style traces with signal pulses running along them, a live PWM scope trace under my title, a short boot screen, a scroll progress bar, sections that fade in as you scroll, and numbers that count up
- **Single-page layout** with a sticky menu that highlights the section you are reading as you scroll
- **Rotor menu:** a floating, draggable dial for jumping between sections; it remembers where you left it
- **Project pop-ups** written from scratch as accessible dialogs (`role="dialog"`, focus handling, Escape to close) with tabs inside
- **Responsive design** from phone to desktop using CSS grid, `clamp()` type sizes, and media queries
- **Light and fast:** the page itself is about 60 KB; photos and videos load lazily from `assets/`
- **Direct project links:** `tranthanhphuhoang.us.com/stepper` (also `/ac-detector`, `/bridge`, `/sauna`, `/balloon-car`, `/arduino`, `/dashboard`) opens that project's pop-up right away, and each link shows its own preview card when shared
- **Code highlighting** with [Prism.js](https://prismjs.com/)
- **Link previews** with Open Graph tags, so shared links show a card with my photo

## Folder structure

```
.
├── index.html            Page content
├── css/
│   ├── style.css         Layout and component styles
│   └── theme.css         Dark and light color themes, glow and animation styles
├── js/
│   ├── main.js           Menu, scrolling, dialogs, video, code viewer, resume links
│   └── effects.js        Boot screen, theme switch, circuit background, scope trace, scroll effects
├── assets/
│   ├── img/              Photos, diagrams, graphs, favicon, link preview image
│   ├── video/            Project videos (MP4 and WebM)
│   └── docs/             Resume PDF
├── code/
│   ├── singing_stepper.ino   Arduino code for the Singing Stepper Motor
│   └── ac_detector.ino       Arduino test signal code for the AC detector
├── stepper/, ac-detector/, bridge/, sauna/, balloon-car/, arduino/, dashboard/
│                         Short links to each project, each with its own link preview
├── 404.html              Sends mistyped links to the right part of the page
└── CNAME                 Custom domain for GitHub Pages
```

## Run it locally

```bash
git clone https://github.com/Tapunokoko/Website.git
cd Website
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Contact

phu.hoang@ire.minnstate.edu · [LinkedIn](https://www.linkedin.com/in/phu-hoang-engineer)
