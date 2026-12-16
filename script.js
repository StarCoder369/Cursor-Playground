const colors = [
  "#ff4d6d",
  "#ffbe0b",
  "#3a86ff",
  "#8338ec",
  "#06d6a0",
  "#ffffff",
];

let isTitleContainerVisible = true;

const startupContainerDiv = document.querySelector(".startup-container");
startupContainerDiv.hidden;

document.addEventListener("click", (e) => {
  const x = e.clientX;
  const y = e.clientY;

  if (isTitleContainerVisible) {
    isTitleContainerVisible = false;
    startupContainerDiv.hidden = true;
  }

  for (let i = 0; i < 25; i++) {
    const particle = document.createElement("div");
    particle.classList.add("particle");

    const size = Math.random() * 8 + 3;
    const color = colors[Math.floor(Math.random() * colors.length)];

    particle.style.width = size + "px";
    particle.style.height = size + "px";
    particle.style.background = color;

    particle.style.left = x + "px";
    particle.style.top = y + "px";

    document.body.appendChild(particle);

    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 120 + 40;

    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;

    const animation = particle.animate(
      [
        {
          transform: "translate(-50%, -50%) scale(1)",
          opacity: 1,
        },
        {
          transform: `translate(
                    calc(-50% + ${dx}px),
                    calc(-50% + ${dy}px)
                ) scale(0)`,
          opacity: 0,
        },
      ],
      {
        duration: 700 + Math.random() * 500,
        easing: "cubic-bezier(0, .7, .3, 1)",
      },
    );

    animation.onfinish = () => {
      particle.remove();
    };
  }
});
