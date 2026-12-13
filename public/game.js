const photo = document.getElementById("photo");
const wrapper = document.getElementById("photo-wrapper");
const targetBox = document.getElementById("target-box");
const menu = document.getElementById("menu");

// Fake characters, just to test the dropdown
const testCharacters = ["Waldo", "Wizard", "Odlaw"];

function showTarget(xPercent, yPercent) {
  // Put the box where the user clicked (percentages keep it correct on any screen size)
  targetBox.style.left = xPercent + "%";
  targetBox.style.top = yPercent + "%";
  targetBox.hidden = false;

  // Flip the menu if we're near the right or bottom edge so it doesn't fall off-screen
  menu.classList.toggle("flip", xPercent > 70);
  menu.classList.toggle("flip-up", yPercent > 80);

  menu.innerHTML = "";
  testCharacters.forEach((name) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.addEventListener("click", () => {
      console.log("You picked", name);
      hideTarget();
    });
    menu.appendChild(button);
  });
}

function hideTarget() {
  targetBox.hidden = true;
}

photo.addEventListener("click", (event) => {
  // getBoundingClientRect tells us where the image is on screen right now
  const rect = photo.getBoundingClientRect();
  const xPercent = ((event.clientX - rect.left) / rect.width) * 100;
  const yPercent = ((event.clientY - rect.top) / rect.height) * 100;
  showTarget(xPercent, yPercent);
});

// Clicking anywhere outside the photo area removes the box
document.addEventListener("click", (event) => {
  if (!wrapper.contains(event.target)) {
    hideTarget();
  }
});

// Pressing Escape also removes it
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideTarget();
  }
});