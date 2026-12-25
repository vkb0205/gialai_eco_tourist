// Runs inside site.html: puts the numbered marks on the page and talks to index.html.
{
  const say = (m) => parent.postMessage(m, "*")
  const css = document.createElement("style")
  css.textContent = `#marks{position:fixed;inset:0;z-index:90;pointer-events:none}
#marks button{position:absolute;left:0;top:0;width:44px;height:44px;margin:-8px;padding:0;border:0;background:none;pointer-events:auto;cursor:pointer}
#marks span{display:grid;place-items:center;width:28px;height:28px;margin:8px;border-radius:50%;background:#c4161c;color:#fff;border:2px solid #fff;box-shadow:0 1px 5px #0006;font:600 13px/1 'Be Vietnam Pro',sans-serif}
#marks .on span{background:#16211b}#marks button:focus-visible{outline:3px solid #c4161c;border-radius:50%}
#marks i{position:absolute;left:0;top:0;border:3px solid #c4161c;border-radius:10px}`
  document.head.append(css)
  const layer = document.createElement("div")
  layer.id = "marks"
  const ring = document.createElement("i")
  ring.hidden = true
  layer.append(ring)
  document.body.append(layer)
  let on = true, current = "", until = 0, path = ""
  const pins = STOPS.map((c) => {
    const b = document.createElement("button")
    b.setAttribute("aria-label", `Thay đổi ${c.n}: ${c.title}`)
    b.innerHTML = `<span>${c.n}</span>`
    b.onclick = () => { pick(c.key); say({ demo: "pick", key: c.key }) }
    layer.append(b)
    return b
  })
  const here = () => "/" + (location.hash.replace(/^#\/?/, "").split("?")[0].replace(/^(about|story|contact|home|experiences)$/, ""))
  const seen = (e) => e.getClientRects().length && e.getBoundingClientRect().width > 0
  const find = (c) => {
    if (c.page !== "*" && c.page !== here()) return null
    for (const s of c.at) for (const e of document.querySelectorAll(s)) if (seen(e)) return e
    return null
  }
  // Headings and the company name are measured by their words, not by the full width of their box.
  const box = (e) => {
    if (e.children.length || !e.matches("h1, header a, footer a")) return e.getBoundingClientRect()
    const t = document.createRange()
    t.selectNodeContents(e)
    return t.getBoundingClientRect()
  }
  const pick = (key) => { current = key; until = Date.now() + 2600; draw() }
  function draw() {
    const head = document.querySelector("header.fixed")
    const low = head ? head.getBoundingClientRect().bottom : 0
    const W = document.documentElement.clientWidth, H = innerHeight
    ring.hidden = true
    STOPS.forEach((c, i) => {
      const e = find(c), b = pins[i]
      const r = e && box(e), inHead = e && head && head.contains(e)
      const live = on && r && (inHead || (r.top > low - 6 && r.top < H - 20))
      b.hidden = !live
      b.style.display = live ? "" : "none"
      b.className = c.key === current ? "on" : ""
      if (!r) return
      if (c.key === current && Date.now() < until && r.bottom > 0 && r.top < H) {
        ring.hidden = false
        Object.assign(ring.style, { left: r.left - 6 + "px", top: r.top - 6 + "px", width: r.width + 12 + "px", height: r.height + 12 + "px" })
      }
      if (!live) return
      const name = e.matches(".brand-line"), side = e.matches("footer a"), clear = inHead || name || side // never on top of the letters
        const right = (c.corner === "right" || side) && r.right + (clear ? 38 : 20) < W, above = name && !inHead && !right
        const word = e.matches("header nav a"), under = c.corner === "under-right" || (c.corner === "bottom" && !side) || (c.corner === "right" && !right)
      const mid = name && inHead && !right, logo = inHead && e.matches("img") && !c.corner
      const x = c.corner === "in" ? r.left + 8 : mid ? r.left + r.width / 2 : c.corner === "under-right" ? r.right - 24 : right ? r.right + (clear ? 6 : -12) : above ? r.right - 26 : r.left - (inHead ? 6 : 16), y = c.corner === "in" ? r.bottom - 38 : e.matches(".brand-details") && right ? (r.top + r.bottom) / 2 - 14 : above ? r.top - 32 : logo ? r.top + 2 : under ? r.bottom - (word ? -4 : inHead && c.at[0].includes("nav") ? 8 : 2) : r.top - 14
      b.style.transform = `translate(${Math.max(2, Math.min(W - 30, x))}px,${Math.max(2, y)}px)`
    })
    if (here() !== path) say({ demo: "page", path: (path = here()) })
  }
  addEventListener("scroll", () => requestAnimationFrame(draw), { passive: true })
  addEventListener("resize", draw)
  setInterval(draw, 250)
  addEventListener("message", (e) => {
    if (e.source !== parent || !e.data) return
    if (e.data.demo === "marks") { on = e.data.on; if (!on) { until = 0; current = "" } draw() }
    if (e.data.demo === "go") {
      const c = STOPS.find((x) => x.key === e.data.key)
      if (!c) return
      if (c.page !== "*" && here() !== c.page) location.hash = c.go || "#" + c.page
      let tries = 0
      const wait = setInterval(() => {
        const el = find(c)
        if (!el && ++tries < 40) return
        clearInterval(wait)
        if (!el) return
        const go = () => {
          if (!el.closest("header.fixed")) {
            const r = el.getBoundingClientRect()
            scrollTo({ top: scrollY + r.top - Math.max(130, (innerHeight - Math.min(r.height, innerHeight * 0.6)) / 3), behavior: "instant" })
          }
          pick(c.key)
          const r = box(el)
          say({ demo: "at", left: r.left, right: r.right })
        }
        go(); setTimeout(go, 350)
      }, 100)
    }
  })
  say({ demo: "ready" })
}
