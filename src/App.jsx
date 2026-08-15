import { useEffect, useRef, useState } from "react";
import "./App.css";

import poster from "./assets/poster.png";

// IMPORTANT:
// music.mp3 = உன்னோட already இருக்கும் music filename.
// filename வேறனா இந்த ஒரு line மட்டும் change பண்ணு.
import music from "./assets/patriotic-cinematic-original.wav";

function App() {
  const [name, setName] = useState("");
  const [stage, setStage] = useState("intro");
  const [count, setCount] = useState(3);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [showFinal, setShowFinal] = useState(false);

  const audioRef = useRef(null);
  const canvasRef = useRef(null);

  // =========================================
  // START EXPERIENCE
  // =========================================
  const startExperience = () => {
    const cleanName = name.trim();

    if (!cleanName) return;

    setName(cleanName);
    setStage("countdown");
    setCount(3);
    setShowFinal(false);

    // MUSIC START
    const audio = audioRef.current;

    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 1;

      audio
        .play()
        .then(() => {
          console.log("🎵 MUSIC PLAYING");
        })
        .catch((error) => {
          console.error("❌ MUSIC ERROR:", error);

          // Try again
          setTimeout(() => {
            audio.play().catch((err) => {
              console.error("❌ SECOND MUSIC ERROR:", err);
            });
          }, 300);
        });
    }

    // COUNTDOWN
    setTimeout(() => {
      setCount(2);
    }, 900);

    setTimeout(() => {
      setCount(1);
    }, 1800);

    // REVEAL
    setTimeout(() => {
      setStage("reveal");
    }, 2700);

    // NAME
    setTimeout(() => {
      setStage("name");
    }, 3900);

    // CELEBRATION
    setTimeout(() => {
      setStage("celebration");
    }, 5100);

    // VOICE
    setTimeout(() => {
      speakGreeting(cleanName);
    }, 6500);

    // FINAL
    setTimeout(() => {
      setShowFinal(true);
    }, 12500);
  };

  // =========================================
  // MUSIC FADE
  // =========================================

  const fadeAudioIn = () => {
    let volume = 0;

    const interval = setInterval(() => {
      volume += 0.025;

      if (audioRef.current) {
        audioRef.current.volume = Math.min(volume, 0.35);
      }

      if (volume >= 0.35) {
        clearInterval(interval);
      }
    }, 100);
  };

  // =========================================
  // TAMIL VOICE
  // =========================================

  const speakGreeting = (personName) => {
    if (!("speechSynthesis" in window)) {
      return;
    }

    window.speechSynthesis.cancel();

    const message =
      `அன்பிற்கினிய ${personName} அவர்களுக்கு. ` +
      `Darshan Store சார்பாக, ` +
      `சுதந்திர தின நல்வாழ்த்துக்கள். ` +
      `வந்தே மாதரம். ஜெய் ஹிந்த்.`;

    const speech =
      new SpeechSynthesisUtterance(message);

    speech.lang = "ta-IN";
    speech.rate = 0.72;
    speech.pitch = 1;
    speech.volume = 1;

    const voices =
      window.speechSynthesis.getVoices();

    const tamilVoice = voices.find(
      (voice) =>
        voice.lang
          ?.toLowerCase()
          .includes("ta") ||
        voice.name
          ?.toLowerCase()
          .includes("tamil")
    );

    if (tamilVoice) {
      speech.voice = tamilVoice;
    }

    speech.onstart = () => {
      setVoicePlaying(true);
    };

    speech.onend = () => {
      setVoicePlaying(false);
    };

    window.speechSynthesis.speak(speech);
  };

  // =========================================
  // LOAD VOICES
  // =========================================

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      return;
    }

    window.speechSynthesis.getVoices();

    const handleVoices =
      () => window.speechSynthesis.getVoices();

    window.speechSynthesis.onvoiceschanged =
      handleVoices;

    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // =========================================
  // FIREWORKS
  // =========================================

  useEffect(() => {
    if (
      stage !== "reveal" &&
      stage !== "name" &&
      stage !== "celebration"
    ) {
      return;
    }

    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      const dpr =
        window.devicePixelRatio || 1;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
      );
    };

    resize();

    window.addEventListener(
      "resize",
      resize
    );

    const fireworks = [];
    const particles = [];

    class Firework {
      constructor(
        x,
        y,
        targetX,
        targetY
      ) {
        this.x = x;
        this.y = y;

        this.targetX = targetX;
        this.targetY = targetY;

        this.speed = 7;

        this.angle = Math.atan2(
          targetY - y,
          targetX - x
        );

        this.distance = Math.hypot(
          targetX - x,
          targetY - y
        );

        this.traveled = 0;
        this.trail = [];
      }

      update() {
        this.trail.push({
          x: this.x,
          y: this.y,
        });

        if (this.trail.length > 8) {
          this.trail.shift();
        }

        const vx =
          Math.cos(this.angle) *
          this.speed;

        const vy =
          Math.sin(this.angle) *
          this.speed;

        this.x += vx;
        this.y += vy;

        this.traveled += this.speed;

        if (
          this.traveled >=
          this.distance
        ) {
          explode(
            this.x,
            this.y
          );

          return true;
        }

        return false;
      }

      draw() {
        if (!this.trail.length) return;

        ctx.beginPath();

        ctx.moveTo(
          this.trail[0].x,
          this.trail[0].y
        );

        ctx.lineTo(
          this.x,
          this.y
        );

        ctx.strokeStyle = "#ff9933";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    class Particle {
      constructor(
        x,
        y,
        angle,
        speed,
        color
      ) {
        this.x = x;
        this.y = y;

        this.angle = angle;
        this.speed = speed;

        this.color = color;

        this.alpha = 1;

        this.gravity = 0.045;
        this.friction = 0.985;

        this.size =
          Math.random() * 2.2 + 1;
      }

      update() {
        this.speed *= this.friction;

        this.x +=
          Math.cos(this.angle) *
          this.speed;

        this.y +=
          Math.sin(this.angle) *
          this.speed;

        this.speed +=
          this.gravity;

        this.alpha -= 0.012;

        return this.alpha <= 0;
      }

      draw() {
        ctx.globalAlpha =
          this.alpha;

        ctx.beginPath();

        ctx.arc(
          this.x,
          this.y,
          this.size,
          0,
          Math.PI * 2
        );

        ctx.fillStyle =
          this.color;

        ctx.fill();

        ctx.globalAlpha = 1;
      }
    }

    const explode = (x, y) => {
      const colors = [
        "#ff9933",
        "#ffffff",
        "#138808",
        "#123488",
      ];

      for (let i = 0; i < 65; i++) {
        const angle =
          (Math.PI * 2 * i) / 65;

        const speed =
          Math.random() * 5 + 2;

        const color =
          colors[
            Math.floor(
              Math.random() *
              colors.length
            )
          ];

        particles.push(
          new Particle(
            x,
            y,
            angle,
            speed,
            color
          )
        );
      }
    };

    const launchFirework = () => {
      fireworks.push(
        new Firework(
          Math.random() * width,
          height + 20,
          Math.random() * width,
          Math.random() *
            height *
            0.55 +
            60
        )
      );
    };

    let animationId;

    const fireworkTimer =
      setInterval(() => {
        launchFirework();
      }, 850);

    const animate = () => {
      ctx.fillStyle =
        "rgba(255,255,255,0.13)";

      ctx.fillRect(
        0,
        0,
        width,
        height
      );

      for (
        let i = fireworks.length - 1;
        i >= 0;
        i--
      ) {
        const finished =
          fireworks[i].update();

        if (!finished) {
          fireworks[i].draw();
        } else {
          fireworks.splice(i, 1);
        }
      }

      for (
        let i = particles.length - 1;
        i >= 0;
        i--
      ) {
        const finished =
          particles[i].update();

        if (!finished) {
          particles[i].draw();
        } else {
          particles.splice(i, 1);
        }
      }

      animationId =
        requestAnimationFrame(
          animate
        );
    };

    animate();

    return () => {
      cancelAnimationFrame(
        animationId
      );

      clearInterval(
        fireworkTimer
      );

      window.removeEventListener(
        "resize",
        resize
      );
    };
  }, [stage]);

  // =========================================
  // SHARE
  // =========================================

  const shareExperience =
    async () => {
      const shareText =
        `${name} அவர்களுக்கு ` +
        `Darshan Store-ன் ` +
        `சுதந்திர தின சிறப்பு வாழ்த்துகள் 🇮🇳`;

      if (
        navigator.share
      ) {
        try {
          await navigator.share({
            title:
              "DARSHAN STORE 🇮🇳",

            text: shareText,

            url:
              window.location.href,
          });
        } catch {
          // cancelled
        }

        return;
      }

      try {
        await navigator.clipboard.writeText(
          window.location.href
        );

        alert(
          "வாழ்த்து link copied!"
        );
      } catch {
        alert(
          window.location.href
        );
      }
    };

  return (
    <div className="app">

      {/* =================================
          EXISTING MUSIC
      ================================= */}

      <audio
        ref={audioRef}
        src={music}
        loop
        preload="auto"
      />

      {/* FIREWORK CANVAS */}

      <canvas
        ref={canvasRef}
        className="fireworksCanvas"
      />

      {/* FLOATING PARTICLES */}

      <div className="particles">
        {Array.from({
          length: 35,
        }).map((_, i) => (
          <span
            key={i}
            className="particle"
            style={{
              left:
                `${Math.random() * 100}%`,

              animationDelay:
                `${Math.random() * 5}s`,

              animationDuration:
                `${4 + Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* =================================
          INTRO
      ================================= */}

      {stage === "intro" && (
        <section className="introScreen">

          <div className="topDecor">
            <span />

            <div className="chakraSmall">
              ☸
            </div>

            <span />
          </div>

          <div className="introFlag">
            🇮🇳
          </div>

          <div className="introContent">

            <p className="centerName">
              DARSHAN STORE
            </p>

            <div className="goldLine" />

            <p className="eyebrow">
              ஒரு சிறப்பு வாழ்த்து...
            </p>

            <h1>
              இந்த வாழ்த்து
              <br />
              <span>
                உங்களுக்காக.
              </span>
            </h1>

            <p className="introDescription">
              உங்கள் பெயரை உள்ளிடுங்கள்.
              <br />
              உங்களுக்காக உருவாக்கப்பட்ட
              ஒரு சிறப்பு சுதந்திர தின
              அனுபவத்தைப் பெறுங்கள்.
            </p>

            <div className="nameCard">

              <label>
                உங்கள் பெயர்
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) =>
                  setName(
                    e.target.value
                  )
                }
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    name.trim()
                  ) {
                    startExperience();
                  }
                }}
                placeholder="பெயரை உள்ளிடுங்கள்"
                autoComplete="name"
              />

              <button
                onClick={
                  startExperience
                }
                disabled={
                  !name.trim()
                }
              >
                <span>
                  வாழ்த்தைப் பெறுக
                </span>

                <b>
                  →
                </b>
              </button>

            </div>

            <p className="bottomHint">
              🇮🇳 இந்தியாவின் பெருமையை
              கொண்டாடுவோம்
            </p>

          </div>

          <div className="bottomWave">
            <div className="waveOrange" />
            <div className="waveWhite" />
            <div className="waveGreen" />
          </div>

        </section>
      )}

      {/* =================================
          COUNTDOWN
      ================================= */}

      {stage === "countdown" && (
        <section className="countdownScreen">

          <div className="countdownGlow" />

          <div className="countdownChakra">
            ☸
          </div>

          <p>
            உங்கள் சிறப்பு வாழ்த்து
            தயாராகிறது...
          </p>

          <div
            key={count}
            className="countNumber"
          >
            {count}
          </div>

          <div className="countLine">
            <span />
          </div>

        </section>
      )}

      {/* =================================
          REVEAL
      ================================= */}

      {stage === "reveal" && (
        <section className="revealScreen">

          <div className="revealLight orange" />

          <div className="revealLight green" />

          <div className="massiveChakra">
            ☸
          </div>

          <div className="tricolorSweep orangeSweep" />

          <div className="tricolorSweep greenSweep" />

          <p className="revealText">
            சுதந்திரத்தின்
          </p>

          <h2>
            கொண்டாட்டம்
          </h2>

        </section>
      )}

      {/* =================================
          NAME REVEAL
      ================================= */}

      {stage === "name" && (
        <section className="nameReveal">

          <div className="nameLight" />

          <p>
            அன்பிற்கினிய
          </p>

          <h1>
            {name}
          </h1>

          <div className="nameUnderline">

            <span />

            <b>
              ☸
            </b>

            <span />

          </div>

          <p className="nameEnding">
            அவர்களுக்கு...
          </p>

        </section>
      )}

      {/* =================================
          CELEBRATION
      ================================= */}

      {stage === "celebration" && (
        <section className="celebration">

          {/* =========================
              FLYING DOVES
          ========================= */}

          <div className="doves">

            <div className="dove dove1">
              🕊️
            </div>

            <div className="dove dove2">
              🕊️
            </div>

            <div className="dove dove3">
              🕊️
            </div>

            <div className="dove dove4">
              🕊️
            </div>

            <div className="dove dove5">
              🕊️
            </div>

            <div className="dove dove6">
              🕊️
            </div>

          </div>

          {/* =========================
              BALLOONS
          ========================= */}

          <div className="balloon b1">
            <i />
          </div>

          <div className="balloon b2">
            <i />
          </div>

          <div className="balloon b3">
            <i />
          </div>

          <div className="balloon b4">
            <i />
          </div>

          <div className="balloon b5">
            <i />
          </div>

          {/* =========================
              SPARKS
          ========================= */}

          <div className="spark spark1">
            ✦
          </div>

          <div className="spark spark2">
            ✦
          </div>

          <div className="spark spark3">
            ✦
          </div>

          <div className="spark spark4">
            ✦
          </div>

          {/* HEADER */}

          <header className="celebrationHeader">

            <div className="miniFlag">
              🇮🇳
            </div>

            <div>
              <strong>
                DARSHAN STORE
              </strong>

              <small>
                சுதந்திர தின சிறப்பு வாழ்த்துகள்
              </small>
            </div>

            <div className="miniFlag">
              🇮🇳
            </div>

          </header>

          {/* PERSONAL NAME */}

          <div className="personalName">

            <p>
              அன்பிற்கினிய
            </p>

            <h2>
              {name}
            </h2>

            <span>
              அவர்களுக்கு
            </span>

          </div>

          {/* =========================
              ORIGINAL POSTER
          ========================= */}

          <div className="posterContainer">

            <div className="posterAura" />

            <div className="posterFrame">

              <div className="posterTopGlow" />

              <img
                src={poster}
                alt="DARSHAN STORE"
              />

              <div className="posterBottomGlow" />

            </div>

          </div>

          {/* =========================
              VOICE
          ========================= */}

          <div className="voiceBox">

            <div className="voiceCircle">
              🔊
            </div>

            <div className="voiceText">

              <strong>
                {voicePlaying
                  ? "உங்களுக்கான வாழ்த்து..."
                  : "சிறப்பு வாழ்த்து"}
              </strong>

              <span>
                DARSHAN STORE
              </span>

            </div>

            <div className="voiceBars">

              <i />
              <i />
              <i />
              <i />
              <i />

            </div>

          </div>

          {/* =========================
              FINAL CARD
          ========================= */}

          {showFinal && (
            <div className="finalCard">

              <div className="finalChakra">
                ☸
              </div>

              <p>
                DARSHAN STORE-ன்
                சார்பாக
              </p>

              <h1>
                சுதந்திர தின
                <br />

                <span>
                  நல்வாழ்த்துக்கள்!
                </span>
              </h1>

              <div className="finalDivider">

                <span />

                🇮🇳

                <span />

              </div>

              <div className="patrioticWords">

                <strong>
                  வந்தே மாதரம்!
                </strong>

                <b>
                  ஜெய் ஹிந்த்! 🇮🇳
                </b>

              </div>

              <p className="shareText">
                இந்த அழகான வாழ்த்தை
                <br />
                உங்கள் நண்பர்களுக்கும்
                பகிருங்கள் ❤️
              </p>

              <button
                className="shareButton"
                onClick={
                  shareExperience
                }
              >
                <span>
                  ↗
                </span>

                வாழ்த்தைப் பகிருங்கள்
              </button>

              <div className="xyronCTA">
                <p>
                  உங்களுக்கும் இதுபோல் ஒரு
                  <br />
                  wishes website வேண்டுமா?
                </p>

                <a
                  href="https://xron-web-tech.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="xyronButton"
                >
                  <span>
                    உங்கள் website-ஐ உருவாக்குங்கள்
                  </span>

                  <b>
                    ↗
                  </b>
                </a>
              </div>

            </div>
          )}

        </section>
      )}

    </div>
  );
}

export default App;