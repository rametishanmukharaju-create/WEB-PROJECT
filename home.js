const workouts = {
  chest: {
    title: "Chest",
    copy: "Bodyweight pressing and chest development",
    exercises: [
      ["Standard push-up", "Middle chest", "3", "6–15"],
      ["Feet-elevated push-up", "Upper chest", "3", "6–12"],
      ["Hands-elevated push-up", "Middle chest · easier variation", "3", "8–15"],
      ["Wide push-up", "Outer chest", "3", "6–15"],
      ["Close-grip push-up", "Chest and triceps", "3", "6–12"]
    ]
  },
  triceps: {
    title: "Triceps",
    copy: "Close-grip pressing and arm extensions",
    exercises: [
      ["Close-grip push-up", "All triceps heads", "3", "6–12"],
      ["Diamond push-up", "Inner and lateral triceps", "3", "5–12"],
      ["Chair dip", "Lateral and medial heads", "3", "6–12"],
      ["Overhead water-bottle extension", "Long triceps head", "3", "10–15"],
      ["Bodyweight triceps kickback", "Triceps with a light backpack", "3", "10–15 / side"]
    ]
  },
  biceps: {
    title: "Biceps",
    copy: "Backpack and water-bottle curling",
    exercises: [
      ["Backpack curl", "Overall biceps", "3", "10–15"],
      ["Wide-grip bottle curl", "Short biceps head", "3", "10–15"],
      ["Narrow-grip backpack curl", "Long biceps head", "3", "10–15"],
      ["Hammer bottle curl", "Biceps and brachialis", "3", "10–15"],
      ["Towel isometric curl", "Biceps tension", "3", "20–30 sec"]
    ]
  },
  back: {
    title: "Back",
    copy: "Rows, posture and upper-back control",
    exercises: [
      ["One-arm backpack row", "Lats", "3", "8–15 / side"],
      ["Bent-over backpack row", "Upper and mid-back", "3", "10–15"],
      ["Reverse snow angel", "Upper back", "3", "8–12"],
      ["Prone Y raise", "Traps and upper back", "3", "8–12"],
      ["Bird-dog", "Lower back and trunk", "3", "8 / side"]
    ]
  },
  legs: {
    title: "Legs",
    copy: "Squat, lunge and lower-body strength",
    exercises: [
      ["Bodyweight squat", "Quads and glutes", "4", "10–20"],
      ["Reverse lunge", "Quads and glutes", "3", "8–12 / side"],
      ["Bulgarian split squat", "Single-leg strength", "3", "8–12 / side"],
      ["Glute bridge", "Glutes and hamstrings", "3", "12–20"],
      ["Standing calf raise", "Calves", "4", "12–20"]
    ]
  },
  forearms: {
    title: "Forearms",
    copy: "Grip strength and wrist control",
    exercises: [
      ["Towel hang", "Forearm grip", "3", "20–40 sec"],
      ["Backpack wrist curl", "Forearm flexors", "3", "12–20"],
      ["Backpack reverse wrist curl", "Forearm extensors", "3", "12–20"],
      ["Plate or bottle wrist rotation", "Forearm control", "3", "10–15 / side"],
      ["Towel twist", "Grip strength", "3", "10–15"]
    ]
  },
  abs: {
    title: "ABS",
    copy: "Core stability and abdominal strength",
    exercises: [
      ["Crunch", "Upper abs", "3", "10–15"],
      ["Reverse crunch", "Lower abs", "3", "8–15"],
      ["Dead bug", "Deep core", "3", "8 / side"],
      ["Side plank", "Obliques", "3", "20–40 sec / side"],
      ["Mountain climber", "Full core", "3", "20–30 sec"]
    ]
  }
};

const exerciseVideos = {
  "Standard push-up": "4Bc1tPaYkOo",
  "Feet-elevated push-up": "SOu-3_YyX2c",
  "Hands-elevated push-up": "iy6wgxfUI7s",
  "Wide push-up": "JScZgCrcJQU",
  "Close-grip push-up": "CZT3gEobyOo",
  "Diamond push-up": "PPTj-MW2tcs",
  "Chair dip": "4ua3MzaU0QU",
  "Overhead water-bottle extension": "jZnQPr_UzpU",
  "Bodyweight triceps kickback": "WhBxKbe1-NU",
  "Backpack curl": "QK99B1z3-8g",
  "Wide-grip bottle curl": "p8wMK8GsiBs",
  "Narrow-grip backpack curl": "Bu99GoInZ9s",
  "Hammer bottle curl": "M2u5Q2J6xDQ",
  "Towel isometric curl": "9YrTANkzU4U",
  "One-arm backpack row": "sMcuqnrgkEQ",
  "Bent-over backpack row": "c1nGZDEWc9U",
  "Reverse snow angel": "R4iO4gXC_TY",
  "Prone Y raise": "_uvCj0C1NA0",
  "Bird-dog": "QABW99qPiNM",
  "Bodyweight squat": "n_xLyzPEX7A",
  "Reverse lunge": "38xlLGfguz4",
  "Bulgarian split squat": "or1frhkjBDc",
  "Glute bridge": "LEdVLzF6kR0",
  "Standing calf raise": "sNqa1ad2qIQ",
  "Towel hang": "FKZEY_jXPQs",
  "Backpack wrist curl": "mwrUu2Brf84",
  "Backpack reverse wrist curl": "B699nq91i_w",
  "Plate or bottle wrist rotation": "lp9izMkM_fw",
  "Towel twist": "8N-fMQk90ao",
  "Crunch": "ZKw4t23ERuw",
  "Reverse crunch": "eX9vjAsdWvY",
  "Dead bug": "GbSC02oU3To",
  "Side plank": "Ye7G1wQCMgk",
  "Mountain climber": "7W4JEfEKuC4"
};

const buttons = document.querySelectorAll(".muscle-options button");
const plan = document.getElementById("home-plan");
const title = document.getElementById("selected-muscle-title");
const copy = document.getElementById("selected-muscle-copy");
const exerciseList = document.getElementById("exercise-list");

function showMuscle(muscle) {
  const workout = workouts[muscle];
  if (!workout) return;

  buttons.forEach((button) => {
    const active = button.dataset.muscle === muscle;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  title.textContent = `${workout.title} workout`;
  copy.textContent = workout.copy;
  exerciseList.innerHTML = workout.exercises.map(([name, target, sets, reps]) => `
    <div class="exercise">
      <div>
        <div class="exercise-name">${name}</div>
        <div class="exercise-target">${target}</div>
        <a class="exercise-demo"
           href="#video-player-dialog"
           data-video-id="${exerciseVideos[name]}"
           data-video-title="${name}"
           aria-label="Play the ${name} real exercise video">Watch exercise video ↗</a>
      </div>
      <div class="exercise-value"><span>Sets</span>${sets}</div>
      <div class="exercise-value"><span>Reps</span>${reps}</div>
    </div>
  `).join("");

  plan.hidden = false;
  plan.scrollIntoView({ behavior: "smooth", block: "start" });
}

buttons.forEach((button) => {
  button.addEventListener("click", () => showMuscle(button.dataset.muscle));
});

const videoDialog = document.getElementById("video-player-dialog");
const videoFrame = document.getElementById("video-player-frame");
const videoTitle = document.getElementById("video-player-title");
const videoClose = document.getElementById("video-player-close");

function openLinkedVideo(event) {
  const link = event.target.closest(".exercise-demo, .warmup-video");
  if (!link) return;

  event.preventDefault();
  videoTitle.textContent = link.dataset.videoTitle;
  videoFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(link.dataset.videoId)}?autoplay=1&rel=0`;
  videoDialog.showModal();
}

exerciseList.addEventListener("click", openLinkedVideo);
document.querySelector(".home-video-list").addEventListener("click", openLinkedVideo);

videoClose.addEventListener("click", () => videoDialog.close());
videoDialog.addEventListener("close", () => {
  videoFrame.src = "";
});
