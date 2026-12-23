// The same destinations remain available from every 3D view.
(() => {
  const byId = (id) => document.getElementById(id);
  // Keep the map and lab usable even if the optional 3D engine cannot start.
  // Offer the 2D journey if downloading the optional renderer takes a while.
  const loading = setTimeout(() => {
    byId("error").hidden = false;
  }, 1800);
  import("./atlas.js")
    .then(() => {
      clearTimeout(loading);
      byId("error").hidden = true;
      byId("hud").hidden = false;
    })
    .catch((error) => {
      clearTimeout(loading);
      byId("flightStatus").textContent =
        "3D flight is unavailable. It requires WebGL and the 3D library.";
      byId("sky").hidden = true;
      byId("error").hidden = false;
      console.warn("3D flight is unavailable", error);
    });
  const directory = byId("directory");
  byId("explore").onclick = () => {
    const flying = !byId("pilot6").hidden;
    byId("free6").hidden = flying;
    byId("launch").hidden = flying || !byId("bridge").hidden;
    byId("worlds").querySelector("small").textContent = flying
      ? "See your progress or fly to a different model."
      : "Choose a mathematical object to examine.";
    byId("worlds").firstChild.textContent = byId("pilot6").hidden
      ? "Model library"
      : "Flight atlas";
    directory.showModal();
  };
  // Close before the destination handler opens another modal or takes focus.
  directory.addEventListener(
    "click",
    (event) => {
      if (event.target.closest("button")) directory.close();
    },
    true,
  );
  const tools = byId("toolbox");
  tools.addEventListener(
    "click",
    (event) => {
      if (event.target.closest("button")) tools.hidePopover();
    },
    true,
  );
  // Keep the compact menu clear of the active controls on short screens.
  tools.addEventListener("beforetoggle", (event) => {
    if (event.newState === "open")
      tools.style.bottom =
        innerHeight - byId("vMore").getBoundingClientRect().top + 10 + "px";
  });
})();
