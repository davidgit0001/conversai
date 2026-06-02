const root = document.documentElement
const themeToggle = document.querySelector("#theme-toggle")

function applyTheme(theme) {
  root.dataset.theme = theme
  const isDark = theme === "dark"
  themeToggle.setAttribute("aria-pressed", String(isDark))
  if (isDark) {
    themeToggle.textContent = "Tema chiaro"
  } else {
    themeToggle.textContent = "Tema scuro"
  }
}

// Stato iniziale
applyTheme("light")

themeToggle.addEventListener("click", () => {
  if (root.dataset.theme === "dark") {
    applyTheme("light")
  } else {
    applyTheme("dark")
  }
})
