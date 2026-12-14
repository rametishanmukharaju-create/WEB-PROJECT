    const videoIds = {
      "incline dumbbell press upper chest exercise demonstration": "8fXfwG4ftaQ",
      "incline barbell press upper chest proper form": "JgP9JJnmsjc",
      "flat barbell bench press chest proper form": "hWbUlkb5Ms4",
      "dumbbell chest fly middle chest form": "trk8YayRoTRQ",
      "decline press lower chest exercise form": "a-UFQE4oxWY",
      "high to low cable fly lower chest form": "CYviQI1Mnwg",
      "overhead cable triceps extension long head form": "9Ark9S11uXw",
      "lying dumbbell triceps extension long head tutorial": "b_r_LW4HEcM",
      "rope triceps pressdown lateral head form": "1FoWlRS2Edc",
      "triceps straight bar pressdown lateral head form": "XTkr3yXrAHc",
      "reverse grip triceps pressdown medial head form": "8IK6BkC0lWE",
      "close grip push up triceps proper form": "CZT3gEobyOo",
      "wide grip lat pulldown upper lats form": "ijHB_x6dOZM",
      "assisted pull up lat exercise proper form": "CdO5BvP6Ti8",
      "single arm lat pulldown elbow to hip form": "CHyEi1kZMv0",
      "straight arm cable pulldown lat form": "hAMcfubonDc",
      "chest supported row rhomboids form": "2ByilQ4NaAs",
      "seated cable row scapular retraction rhomboids": "WeuUILDvjxs",
      "bird dog exercise lower back proper form": "SlGbhW99wAM",
      "back extension exercise safe form lower back": "Y--TP9HkEgY",
      "incline dumbbell bicep curl long head form": "X4e-05mrqO0",
      "bayesian cable curl long head biceps form": "_Z8Afknw_Fc",
      "preacher curl biceps short head form": "bHqV1ANmGwo",
      "wide grip ez bar curl short head form": "GAg-b6EGcIA",
      "cable crunch upper abs proper form": "VKn9Zj6F4MM",
      "weighted crunch exercise upper abs form": "_6rSz20GLxo",
      "reverse crunch lower abs proper form": "eX9vjAsdWvY",
      "hanging knee raise lower abs form": "2n4UqRIJyk4",
      "pallof press obliques proper form": "aqh6L6s3ZhI",
      "side plank obliques proper form": "N_s9em1xTqU",
      "seated dumbbell shoulder press front delts form": "k6tzKisR3NY",
      "dumbbell front raise shoulders proper form": "9ThlTL25DH8",
      "dumbbell lateral raise side delts proper form": "Kl3LEzQ5Zqs",
      "single arm cable lateral raise side delt form": "lMJUXEvcMkQ",
      "reverse pec deck rear delt form": "7tgx6QHB0-A",
      "face pull rear delts proper form": "IeOqdw9WI90",
      "dumbbell shrug traps proper form": "rFsSeClGnNA",
      "farmer carry traps exercise form": "1uOs1hP3u4A",
      "goblet squat quadriceps proper form": "lRYBbchqxtI",
      "leg extension quadriceps proper form": "uM86QE59Tgc",
      "dumbbell romanian deadlift hamstrings form": "hu3jRvTc_po",
      "seated leg curl hamstrings proper form": "3tcjzbziRk0",
      "barbell hip thrust glutes proper form": "7oZ_S73UdXU",
      "bulgarian split squat glutes form": "uBSoEWZu07k",
      "standing calf raise proper form gym": "wdOkFomQNp8",
      "seated calf raise proper form gym": "60XGTGOjdXA"
    };

    const videoDialog = document.querySelector("#video-player-dialog");
    const videoFrame = document.querySelector("#video-player-frame");
    const videoTitle = document.querySelector("#video-player-title");
    const videoLinks = Array.from(document.querySelectorAll(".video-options:not(.warmup-options) a"));
    const libraryToggle = document.querySelector(".library-toggle");

    if (libraryToggle) {
      const libraryGroups = document.getElementById(libraryToggle.getAttribute("aria-controls"));
      libraryToggle.addEventListener("click", () => {
        const expanded = libraryToggle.getAttribute("aria-expanded") === "true";
        libraryToggle.setAttribute("aria-expanded", String(!expanded));
        libraryGroups.hidden = expanded;
      });
    }

    function normalizeVideoTitle(title) {
      return title.toLowerCase().replace(/^▶\s*/, "").replace(/[·–-]/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
    }

    videoLinks.forEach((link, index) => {
      const searchQuery = new URL(link.href).searchParams.get("search_query");
      const videoId = searchQuery && videoIds[searchQuery];
      if (videoId) {
        link.dataset.videoId = videoId;
        link.dataset.videoTitle = normalizeVideoTitle(link.textContent);
      }
      link.textContent = `▶ EXERCISE VIDEO · ${link.textContent.replace(/^▶\s*/, "")}`;
      link.href = "#video-player-dialog";
      link.removeAttribute("target");
      link.removeAttribute("rel");
    });

    function findVideoForExercise(exerciseName) {
      const words = normalizeVideoTitle(exerciseName).split(" ").filter((word) => word.length > 2);
      let bestMatch = null;
      let bestScore = 0;

      videoLinks.forEach((link) => {
        if (!link.dataset.videoId) return;
        const titleWords = new Set(link.dataset.videoTitle.split(" "));
        const score = words.reduce((total, word) => total + (titleWords.has(word) ? 1 : 0), 0);
        if (score > bestScore) {
          bestMatch = link;
          bestScore = score;
        }
      });

      return bestMatch;
    }

    document.querySelectorAll(".exercise").forEach((exercise) => {
      const name = exercise.querySelector(".exercise-name");
      const target = exercise.querySelector(".exercise-target");
      if (!name || !target) return;

      const exerciseName = name.textContent.trim();
      const matchingVideo = findVideoForExercise(exerciseName);
      const videoLink = document.createElement("a");
      videoLink.className = "exercise-demo";
      videoLink.href = "#video-player-dialog";
      if (matchingVideo) {
        videoLink.dataset.videoId = matchingVideo.dataset.videoId;
        videoLink.dataset.videoTitle = exerciseName;
      }
      videoLink.setAttribute("aria-label", `Play a video demonstration for ${exerciseName}`);
      videoLink.textContent = "▶ EXERCISE VIDEO";
      target.insertAdjacentElement("afterend", videoLink);
    });

    function openVideo(title, videoId) {
      if (!videoId) return;
      videoTitle.textContent = title;
      videoFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
      videoDialog.showModal();
    }

    document.addEventListener("click", (event) => {
      const link = event.target.closest(".video-options a, .exercise-demo");
      if (!link) return;
      event.preventDefault();
      openVideo(link.dataset.videoTitle || link.textContent.replace(/^▶.*?·\s*/, "").trim(), link.dataset.videoId);
    });

    document.querySelector("#video-player-close").addEventListener("click", () => videoDialog.close());
    videoDialog.addEventListener("close", () => {
      videoFrame.src = "";
    });

    const dayNav = document.querySelector(".week-nav");
    if (dayNav) {
      const dayLinks = dayNav.querySelectorAll("a");
      const planSection = document.querySelector("#plan-section");
      const dayCards = document.querySelectorAll(".day-card");
      const dayIds = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

      function showDay(dayId) {
        if (!dayIds.includes(dayId)) return;
        const selectedCard = document.getElementById(dayId);
        if (!selectedCard) return;

        planSection.hidden = false;
        dayCards.forEach((card) => {
          card.hidden = card !== selectedCard;
        });

        dayLinks.forEach((link) => {
          if (link.getAttribute("href") === `#${dayId}`) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      }

      dayNav.addEventListener("click", (event) => {
        const link = event.target.closest("a[href^='#']");
        if (link && dayNav.contains(link)) {
          showDay(link.getAttribute("href").slice(1));
        }
      });

      window.addEventListener("hashchange", () => {
        const hash = window.location.hash.slice(1);
        if (dayIds.includes(hash)) showDay(hash);
      });

      const initialDay = window.location.hash.slice(1);
      showDay(dayIds.includes(initialDay) ? initialDay : "monday");
    }
