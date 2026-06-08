// Draws curved connector arrows on the subagent schematic:
//   spawn:  main task() tool block  ->  subagent system block
//   return: subagent final message  ->  main tool result block
//
// Positions are measured in layout space (offset* walked up to the container)
// so reveal.js's CSS-transform scaling never distorts the curves.

const SVGNS = "http://www.w3.org/2000/svg";
const SPAWN_COLOR = "#b482ff";
const RETURN_COLOR = "#ffc832";

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("subagent-schematic");
  if (!container) return;

  const svg = makeSvg(container);

  function draw() {
    // Skip while the slide is hidden (reveal removes it from layout flow).
    if (!container.offsetWidth || !container.offsetHeight) return;

    const w = container.offsetWidth;
    const h = container.offsetHeight;
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);

    svg.replaceChildren(); // clear previous draw
    curve(svg, ".arrow-spawn-from", "right", ".arrow-spawn-to", "left", SPAWN_COLOR);
    curve(svg, ".arrow-return-from", "left", ".arrow-return-to", "right", RETURN_COLOR);
  }

  function curve(svg, fromSel, fromSide, toSel, toSide, color) {
    const a = container.querySelector(fromSel);
    const b = container.querySelector(toSel);
    if (!a || !b) return;
    const p0 = anchor(a, fromSide);
    const p3 = anchor(b, toSide);
    const dx = p3.x - p0.x;
    const c = Math.max(Math.abs(dx) * 0.5, 40); // horizontal pull for the bend
    const c1x = fromSide === "right" ? p0.x + c : p0.x - c;
    const c2x = toSide === "left" ? p3.x - c : p3.x + c;
    // Tangent at the end points from c2 -> p3, so the arrowhead aligns with it.
    const c2 = { x: c2x, y: p3.y };
    // Stop the line a little short so it meets the base of the arrowhead.
    const HEAD = 11;
    const ang = Math.atan2(p3.y - c2.y, p3.x - c2.x);
    const end = { x: p3.x - HEAD * Math.cos(ang), y: p3.y - HEAD * Math.sin(ang) };
    const d = `M ${p0.x} ${p0.y} C ${c1x} ${p0.y}, ${c2x} ${p3.y}, ${end.x} ${end.y}`;

    const path = document.createElementNS(SVGNS, "path");
    path.setAttribute("d", d);
    path.setAttribute("stroke", color);
    path.setAttribute("stroke-width", "2.5");
    path.style.setProperty("fill", "none", "important");
    svg.appendChild(path);

    arrowhead(svg, p3, ang, color);
  }

  // Filled triangle at `tip`, pointing along `ang`. fill forced via inline
  // style so no theme stylesheet can blank it out (the marker-element route did).
  function arrowhead(svg, tip, ang, color) {
    const LEN = 12;
    const HALF = 6;
    const bx = tip.x - LEN * Math.cos(ang);
    const by = tip.y - LEN * Math.sin(ang);
    const px = -Math.sin(ang) * HALF;
    const py = Math.cos(ang) * HALF;
    const pts = `${tip.x},${tip.y} ${bx + px},${by + py} ${bx - px},${by - py}`;
    const tri = document.createElementNS(SVGNS, "polygon");
    tri.setAttribute("points", pts);
    tri.style.setProperty("fill", color, "important");
    tri.style.setProperty("stroke", "none", "important");
    svg.appendChild(tri);
  }

  // Position of an element's left/right edge mid-point, relative to container.
  function anchor(el, side) {
    let x = 0,
      y = 0,
      node = el;
    while (node && node !== container) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent;
    }
    // Nudge the left-column (right-edge) endpoints a few px right.
    return {
      x: side === "right" ? x + el.offsetWidth + 4 : x,
      y: y + el.offsetHeight / 2,
    };
  }

  function makeSvg(container) {
    const svg = document.createElementNS(SVGNS, "svg");
    svg.classList.add("connector-svg");
    container.appendChild(svg);
    return svg;
  }

  // Redraw whenever the layout might have changed.
  if (window.Reveal) {
    Reveal.on("ready", draw);
    Reveal.on("slidechanged", draw);
    Reveal.on("resize", draw);
  }
  window.addEventListener("resize", draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  setTimeout(draw, 300);
  draw();
});
