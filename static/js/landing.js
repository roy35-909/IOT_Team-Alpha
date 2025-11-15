// 🌄 Automatic Image Slider
let slideIndex = 0;
showSlides();

function showSlides() {
  const slides = document.getElementsByClassName("slides");
  for (let i = 0; i < slides.length; i++) {
    slides[i].style.display = "none";
  }
  slideIndex++;
  if (slideIndex > slides.length) { slideIndex = 1; }
  slides[slideIndex - 1].style.display = "block";
  setTimeout(showSlides, 4000); // Change every 4s
}

// ✨ Animated Tagline Text Cycling
const texts = [
  "Smart • Simple • Sustainable",
  "Powered by Technology",
  "Connecting People • Building Futures"
];

let textIndex = 0;
const animatedText = document.getElementById("animatedText");

setInterval(() => {
  textIndex = (textIndex + 1) % texts.length;
  animatedText.textContent = texts[textIndex];
}, 3500);
