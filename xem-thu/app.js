// The frame around the demo. round.json says what is in this version; the client's notes stay on
// their own device until they send them. Nothing here can read what others wrote.
(async () => {
  const $ = (i) => document.getElementById(i), frame = document.querySelector("iframe"), stage = $("stage")
  const wide = matchMedia("(min-width:1620px)")
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("gopy:" + k)) ?? d } catch { return d } },
    set(k, v) { try { localStorage.setItem("gopy:" + k, JSON.stringify(v)) } catch {} },
  }
  const uid = () => crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("")
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e }
  const latest = async () => { const r = await fetch("round.json?t=" + Date.now(), { cache: "no-store" }); if (!r.ok) throw 0; return r.json() }

  // The private link carries the client's key and the address of the script. The part after # is never sent to the page's host.
  const inLink = new URLSearchParams(location.hash.slice(1))
  let access = store.get("access", null)
  if (/^[A-Za-z0-9]{20,64}$/.test(inLink.get("k") || "") && /^[A-Za-z0-9_-]{20,120}$/.test(inLink.get("s") || "")) store.set("access", access = { k: inLink.get("k"), s: inLink.get("s") })
  let can = !!access

  let R
  try { R = await latest() } catch { return news("Chưa tải được bản xem thử. Kiểm tra mạng rồi thử lại nhé.", "Tải lại", () => location.reload()) }

  const STOPS = R.changes.flatMap((c) => (c.spots ? c.spots.map((s, i) => ({ ...c, ...s, spots: null, key: `${c.n}-${i}`, name: s.name })) : [{ ...c, key: String(c.n) }])).map((s) => ({ ...s, old: s.r < R.round }))
  let notes = store.get("notes", []), sent = store.get("sent", []), ok = store.get("ok", 0)
  let desk = innerWidth >= 900, zoom = 1, cur = "", writing = null, path = "/", busy = false
  const tell = (m) => frame.contentWindow.postMessage(m, "*")
  const handled = (batch) => (R.handled || []).includes(batch)
  const waiting = () => sent.some((b) => !handled(b.id))
  const approved = () => ok === R.round

  // ---- the server ----
  async function ask(m) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 45000)
    try {
      // A plain-text body keeps this a simple request, which the script can answer from another site.
      const r = await fetch(`https://script.google.com/macros/s/${access.s}/exec`, { method: "POST", body: JSON.stringify({ ...m, k: access.k }), signal: stop.signal })
      return await r.json()
    } catch { return { ok: false, why: "net" } } finally { clearTimeout(t) }
  }
  const WHY = {
    net: "Chưa gửi được, có thể do mạng. Góp ý vẫn còn ở đây, bấm gửi lại nhé.",
    busy: "Hệ thống đang bận. Góp ý vẫn còn ở đây, chờ một chút rồi bấm lại nhé.",
    slow: "Vừa gửi nhiều lần quá. Góp ý vẫn còn ở đây, khoảng một tiếng nữa gửi lại nhé.",
    paused: "Đang tạm ngưng nhận góp ý. Góp ý vẫn còn ở đây, để gửi sau nhé.",
    key: "Link này không còn dùng để góp ý được. Mở link mới nhất đã nhận nhé.",
    old: "Đã có bản mới hơn. Tải lại trang để xem bản mới rồi duyệt nhé.",
    waiting: "Còn góp ý đang được sửa. Đợi bản mới rồi duyệt nhé.",
  }
  const why = (r) => WHY[r.why] || "Có lỗi khi gửi. Góp ý vẫn còn ở đây, thử lại sau nhé."

  // ---- what the page says ----
  function news(text, action, run) {
    const n = $("news"), b = n.querySelector("button")
    n.hidden = !text
    n.querySelector("span").textContent = text || ""
    b.hidden = !action
    b.textContent = action || ""
    b.onclick = run || null
  }
  let newer = false
  function status() {
    $("round").textContent = `Bản ${R.round}, ngày ${R.date}`
    $("review").textContent = notes.length ? `Gửi (${notes.length})` : "Gửi, duyệt"
    $("review").classList.toggle("go", notes.length > 0)
    $("start").classList.toggle("go", !notes.length)
    $("start").hidden = $("review").hidden = $("csay").hidden = !can
    $("bar").style.gridTemplateColumns = can ? "" : "1fr"
    if (newer) news("Đã có bản mới.", "Xem bản mới", () => location.reload())
    else if (R.live) news("Bản này đã lên website thật.")
    else if (!can) news("Đây là bản xem thử. Muốn góp ý thì mở đúng link riêng đã nhận nhé.")
    else if (approved()) news("Đã duyệt bản này. Cảm ơn nhiều!")
    else if (waiting()) news("Đã nhận góp ý và đang sửa. Bản mới sẽ hiện ở đúng link này.")
    else news("")
    tell({ demo: "notes", notes: notes.filter((n) => n.spot && n.round === R.round).map((n) => ({ id: n.id, text: n.text, ...n.spot })) })
  }

  // ---- the list of changes ----
  function list() {
    const box = $("items")
    const group = (title, cs) => {
      if (!cs.length) return
      if (title) box.append(el("h3", title))
      const ol = el("ol")
      for (const c of cs) {
        const li = el("li"), b = el("button"), t = el("span")
        b.dataset.k = c.spots ? c.n + "-0" : c.n
        b.append(el("i", c.n, "no" + (c.r < R.round ? " old" : "")), t)
        t.append(el("b", c.title), el("small", c.note))
        li.append(b)
        if (c.spots) {
          const s = el("div", null, "spots")
          c.spots.forEach((x, i) => { const y = el("button", x.name); y.dataset.k = c.n + "-" + i; s.append(y) })
          li.append(s)
        }
        ol.append(li)
      }
      box.append(ol)
    }
    const fresh = R.changes.filter((c) => c.r === R.round), old = R.changes.filter((c) => c.r < R.round)
    group(old.length ? "Mới trong bản này" : "", fresh)
    if (R.waiting?.length) {
      box.append(el("h3", "Chưa đổi, đang hỏi lại"))
      for (const w of R.waiting) { const d = el("div", null, "wait"); d.append(el("b", w.title), el("small", w.note)); box.append(d) }
    }
    group("Từ các bản trước", old)
  }
  const at = (k) => STOPS.findIndex((s) => s.key === k)
  const open = (v) => { document.body.classList.toggle("list", v); $("see").setAttribute("aria-expanded", v) }
  const show = (k) => {
    cur = k
    const i = at(k), s = STOPS[i]
    $("cn").textContent = s.n; $("cn").className = "no" + (s.old ? " old" : "")
    $("ct").textContent = s.title + (s.name ? `: ${s.name.toLowerCase()}` : ""); $("cx").textContent = s.note
    $("prev").disabled = i === 0; $("next").disabled = i === STOPS.length - 1; $("card").hidden = false
    for (const b of document.querySelectorAll("[data-k]")) b.setAttribute("aria-current", b.dataset.k === k)
    if (wide.matches) document.querySelector(`[data-k="${k}"]`)?.scrollIntoView({ block: "nearest" })
  }
  const go = (k) => {
    open(false); picking(false)
    if (!$("marks").checked) { $("marks").checked = true; tell({ demo: "marks", on: true }) }
    show(k); tell({ demo: "go", key: k })
  }
  const step = (d) => go(STOPS[Math.max(0, Math.min(STOPS.length - 1, at(cur) + d))].key)

  // ---- writing ----
  const PAGES = { "/": "Trang chủ", "/explore": "Tìm tour", "/tour": "Chi tiết tour", "/services": "Dịch vụ", "/car-rental": "Thuê xe" }
  const pageName = (p) => PAGES[p] || p
  const short = (s, n) => (s.length > n ? s.slice(0, n).trimEnd() + "…" : s)
  const KIND = { img: "Hình ảnh", svg: "Biểu tượng", input: "Ô điền", textarea: "Ô điền", select: "Ô chọn", video: "Video" }
  const spotName = (s) => (KIND[s.tag] ? KIND[s.tag] + (s.words ? `: ${short(s.words, 60)}` : "") : s.words ? `“${short(s.words, 70)}”` : s.part ? `Phần “${short(s.part, 60)}”` : "Chỗ vừa chọn")
  function picking(v) {
    document.body.classList.toggle("pick", v)
    $("pickbar").hidden = !v; $("bar").hidden = v
    if (v) { open(false); $("card").hidden = true }
    tell({ demo: "picking", on: v })
  }
  function write(n) {
    writing = n
    const fresh = !notes.some((x) => x.id === n.id)
    $("wh").textContent = fresh ? "Góp ý của mình" : "Sửa góp ý"
    $("wp").textContent = n.place + (n.page && n.spot ? ` (${pageName(n.page)})` : "")
    $("wt").value = n.text; $("wdel").hidden = fresh
    $("write").showModal(); $("wt").focus()
    if (n.spot) setTimeout(() => tell({ demo: "lift" }), 60)
  }
  const blank = (o) => ({ id: uid(), round: R.round, page: path, place: "Góp ý chung", text: "", spot: null, ...o })
  const keep = () => { store.set("notes", notes); status() }
  $("write").addEventListener("close", () => { tell({ demo: "release" }); writing = null })
  $("write").querySelector("form").onsubmit = (e) => {
    e.preventDefault()
    const text = $("wt").value.trim()
    if (!text) return $("wt").focus()
    // A changed note gets a new id if it may already have been saved by a send that seemed to fail.
    const n = { ...writing, text, ...(writing.tried && writing.text !== text ? { id: uid(), tried: false } : {}) }, i = notes.findIndex((x) => x.id === writing.id)
    if (i < 0) notes.push(n); else notes[i] = n
    keep(); $("write").close(); picking(false)
    if ($("send").open) review()
  }
  $("wdel").onclick = () => { notes = notes.filter((n) => n.id !== writing.id); keep(); $("write").close(); if ($("send").open) review() }
  $("wno").onclick = () => $("write").close()

  // ---- sending ----
  function review(message) {
    const n = notes.length, w = waiting()
    $("sh").textContent = n ? `${n} góp ý chưa gửi` : approved() ? "Đã duyệt bản này" : w ? "Đã nhận góp ý" : "Chưa có góp ý nào"
    $("sp").textContent = n ? "Xem lại rồi gửi một lần. Gửi xong vẫn viết thêm được." : approved() ? "Cảm ơn nhiều!" : w ? "Đang sửa. Bản mới sẽ hiện ở đúng link này." : "Bấm Viết góp ý rồi chạm vào chỗ muốn sửa."
    $("mine").replaceChildren(...notes.map((x) => {
      const li = el("li"), b = el("button", "Sửa")
      b.onclick = () => write(x)
      li.append(el("small", x.place + (x.spot ? ` (${pageName(x.page)})` : "")), el("span", x.text, "t"), b)
      return li
    }))
    $("sgo").hidden = !n; $("sgo").disabled = busy; $("sgo").textContent = busy ? "Đang gửi…" : "Gửi góp ý"
    $("smore").textContent = n ? "Viết thêm" : "Viết góp ý"; $("smore").disabled = busy
    $("okbox").hidden = approved() || !!R.live
    $("okgo").disabled = n > 0 || w || busy
    $("okp").textContent = n ? "Muốn duyệt thì gửi hoặc xóa góp ý ở trên trước." : w ? "Khi có bản mới thì duyệt được ở đây." : "Mọi thứ đều ổn, không cần sửa gì nữa?"
    $("err").hidden = !message; $("err").textContent = message || ""
    if (!$("send").open) $("send").showModal()
  }
  $("sgo").onclick = async () => {
    if (busy) return
    busy = true
    const out = notes.slice(0, 40), batch = uid()
    out.forEach((n) => (n.tried = true)); store.set("notes", notes)
    review()
    const r = await ask({ a: "send", batch, round: R.round, device: innerWidth < 900 ? "điện thoại" : "máy tính", comments: out.map((n) => ({ id: n.id, round: n.round, page: pageName(n.page), place: n.place, text: n.text, spot: n.spot })) })
    busy = false
    if (r.ok) {
      const gone = new Set(out.map((n) => n.id))
      notes = notes.filter((n) => !gone.has(n.id))
      if (r.saved) { sent.push({ id: batch, round: R.round }); store.set("sent", sent) }
      keep()
      if (!r.saved) await sync()
    }
    review(r.ok ? "" : why(r))
  }
  $("okgo").onclick = () => { $("uerr").hidden = true; $("sure").showModal() }
  $("ugo").onclick = async () => {
    if (busy) return
    busy = true; $("ugo").disabled = true; $("ugo").textContent = "Đang gửi…"
    const r = await ask({ a: "approve", batch: uid(), round: R.round, device: innerWidth < 900 ? "điện thoại" : "máy tính" })
    busy = false; $("ugo").disabled = false; $("ugo").textContent = "Duyệt hết"
    if (r.ok) { store.set("ok", ok = R.round); $("sure").close(); status(); review() }
    else { $("uerr").hidden = false; $("uerr").textContent = why(r).replace(" Góp ý vẫn còn ở đây, bấm", " Bấm").replace(" Góp ý vẫn còn ở đây,", "") }
  }
  $("uno").onclick = () => $("sure").close()
  $("sno").onclick = () => $("send").close()
  $("smore").onclick = () => { $("send").close(); picking(true) }

  // Another device with the same link may have sent or approved, so ask; the answer holds no text.
  async function sync() {
    if (!can) return
    const r = await ask({ a: "state", round: R.round })
    if (r.why === "key") { can = false; picking(false) }
    if (r.ok) {
      for (const id of r.batches) if (!sent.some((b) => b.id === id)) sent.push({ id, round: R.round })
      if (r.approved) ok = R.round
      store.set("sent", sent); store.set("ok", ok)
    }
    status()
  }
  setInterval(async () => {
    if (document.hidden || newer) return
    try { const now = await latest(); if (now.round > R.round || (now.live && !R.live)) { newer = true; status() } } catch {}
  }, 60000)

  // ---- the frame ----
  const fit = () => {
    const w = stage.clientWidth, h = stage.clientHeight, W = desk ? Math.max(1280, w) : Math.min(390, w), z = zoom = desk ? Math.max(w / W, 0.5) : 1
    Object.assign(frame.style, { width: W + "px", height: h / z + "px", transform: `scale(${z})`, margin: desk ? "0" : "0 auto", marginRight: desk ? -(W - W * z) + "px" : "auto" })
    $("desk").setAttribute("aria-pressed", desk); $("phone").setAttribute("aria-pressed", !desk)
  }
  new ResizeObserver(fit).observe(stage)
  $("desk").onclick = () => { desk = true; fit() }; $("phone").onclick = () => { desk = false; fit() }
  $("see").onclick = () => open(!document.body.classList.contains("list")); $("shut").onclick = () => open(false)
  $("start").onclick = () => picking(true); $("quit").onclick = () => picking(false)
  $("whole").onclick = () => write(blank({}))
  $("review").onclick = () => { open(false); review() }
  $("csay").onclick = () => { const s = STOPS[at(cur)]; write(blank({ place: `Số ${s.n}: ${$("ct").textContent}`, page: s.page === "*" ? path : s.page, change: s.n })) }
  $("marks").onchange = (e) => { tell({ demo: "marks", on: e.target.checked }); if (!e.target.checked) $("card").hidden = true }
  $("items").onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) go(b.dataset.k) }
  $("cshut").onclick = () => { $("card").hidden = true }; $("prev").onclick = () => step(-1); $("next").onclick = () => step(1)
  addEventListener("keydown", (e) => { if (e.key === "Escape") { open(false); picking(false) } })
  addEventListener("message", (e) => {
    if (e.source !== frame.contentWindow || !e.data) return
    const m = e.data
    if (m.demo === "ready") { tell({ demo: "stops", stops: STOPS }); tell({ demo: "marks", on: $("marks").checked }); status() }
    if (m.demo === "pick" && at(m.key) >= 0) { open(false); show(m.key) }
    if (m.demo === "at") { const l = m.left * zoom, w = stage.clientWidth; stage.scrollLeft = Math.min(m.right * zoom, l + w - 60) - w + 40 > 0 ? l - 40 : 0 }
    if (m.demo === "page") { path = m.path; const t = R.notes?.[m.path]; $("tip").hidden = !t; $("tip").textContent = t || "" }
    if (m.demo === "spot" && can) write(blank({ spot: m.spot, page: m.spot.page, place: spotName(m.spot) }))
    if (m.demo === "note") { const n = notes.find((x) => x.id === m.id); if (n) write(n) }
  })
  frame.onload = () => { frame.style.visibility = ""; $("load").hidden = true }
  list(); status(); fit()
  frame.src = "site.html?r=" + R.round + "-" + (R.siteSha256 || "").slice(0, 8) + "&lang=vi"
  sync()
})()
