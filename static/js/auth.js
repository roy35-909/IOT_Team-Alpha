document.addEventListener("DOMContentLoaded", () => {
  const btns = document.querySelectorAll(".btn");
  btns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      btn.classList.add("btn-click");
      setTimeout(() => btn.classList.remove("btn-click"), 200);
    });
  });
});
