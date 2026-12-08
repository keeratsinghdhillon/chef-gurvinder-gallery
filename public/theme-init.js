// Runs before first paint so the saved theme never flashes.
try {
  if (localStorage.getItem("theme") === "light") document.documentElement.classList.remove("dark");
} catch (e) {}
