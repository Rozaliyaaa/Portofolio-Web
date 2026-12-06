// Set the stored palette before the stylesheet can paint the page.
document.documentElement.classList.add("js");
try {
  if (localStorage.getItem("portfolio-theme") === "light") {
    document.documentElement.dataset.theme = "light";
    document.querySelector('meta[name="theme-color"]').content = "#F5F4F0";
  }
} catch (error) {
  // The dark palette also works when storage is disabled.
}
