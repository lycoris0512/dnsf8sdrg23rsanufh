(() => {
    const root = document.documentElement;
    const body = document.body;

    if (!body || !body.classList.contains("home-page")) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasFinePointer =
        window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches ||
        window.innerWidth > 980;
    const hasGsap = Boolean(window.gsap);
    const selectAll = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

    root.classList.add("premium-ui");

    // 1. Surface hover glow (rAF-throttled on pointer-fine devices)
    const attachSurfaceGlow = () => {
        const surfaces = selectAll(".content-panel, .skill-block, .project-card, .pay-card, .contact-card");
        surfaces.forEach((surface) => {
            let glowFrame = 0;
            let cx = 0;
            let cy = 0;
            surface.addEventListener("pointermove", (event) => {
                cx = event.clientX;
                cy = event.clientY;
                if (glowFrame) return;
                glowFrame = requestAnimationFrame(() => {
                    glowFrame = 0;
                    const rect = surface.getBoundingClientRect();
                    if (!rect.width || !rect.height) return;
                    surface.style.setProperty("--mx", `${(((cx - rect.left) / rect.width) * 100).toFixed(1)}%`);
                    surface.style.setProperty("--my", `${(((cy - rect.top) / rect.height) * 100).toFixed(1)}%`);
                });
            }, { passive: true });
        });
    };

    // 2. Ambient cyber sparks: active on BOTH PC and Mobile (driven by pure CSS compositor keyframes!)
    const createAmbientSparks = () => {
        const layer = document.querySelector(".ambient-grid");
        if (!layer) return;

        layer.querySelectorAll(".cyber-spark").forEach((el) => el.remove());
        const vw = window.innerWidth || 1024;
        const count = vw > 1200 ? 16 : vw > 768 ? 12 : 9;
        const frag = document.createDocumentFragment();

        for (let index = 0; index < count; index += 1) {
            const spark = document.createElement("span");
            spark.className = "cyber-spark";
            spark.setAttribute("aria-hidden", "true");
            spark.style.setProperty("--x", `${(6 + Math.random() * 88).toFixed(1)}%`);
            spark.style.setProperty("--y", `${(6 + Math.random() * 88).toFixed(1)}%`);
            spark.style.setProperty("--w", `${(30 + Math.random() * 64).toFixed(0)}px`);
            spark.style.setProperty("--r", `${(-24 + Math.random() * 48).toFixed(1)}deg`);
            spark.style.setProperty("--tx", `${(22 + Math.random() * 46).toFixed(0)}px`);
            spark.style.setProperty("--ty", `${(-16 - Math.random() * 38).toFixed(0)}px`);
            spark.style.setProperty("--d", `${(2.6 + Math.random() * 2.2).toFixed(2)}s`);
            spark.style.setProperty("--delay", `${(-Math.random() * 3.5).toFixed(2)}s`);
            frag.appendChild(spark);
        }

        layer.appendChild(frag);
    };

    // 3. Magnetic buttons: adds .is-magnetic while active so CSS transform transition never lags behind GSAP
    const attachMagneticButtons = () => {
        const targets = selectAll(
            ".primary-action, .secondary-action, .project-link, .contact-card a, .contact-actions a, .bank-info button, .music-consent-accept, .music-consent-decline, .theme-toggle, .music-toggle, .social-strip a, .header-nav a"
        );

        targets.forEach((target) => {
            let magFrame = 0;
            let px = 0;
            let py = 0;

            target.addEventListener("pointerenter", () => {
                target.classList.add("is-magnetic");
            }, { passive: true });

            target.addEventListener("pointermove", (event) => {
                px = event.clientX;
                py = event.clientY;
                if (magFrame) return;
                magFrame = requestAnimationFrame(() => {
                    magFrame = 0;
                    const rect = target.getBoundingClientRect();
                    const x = (px - rect.left - rect.width / 2) * 0.16;
                    const y = (py - rect.top - rect.height / 2) * 0.22;

                    if (hasGsap) {
                        window.gsap.to(target, {
                            x,
                            y,
                            scale: 1.02,
                            duration: 0.24,
                            ease: "power2.out",
                            overwrite: "auto"
                        });
                    } else {
                        target.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
                    }
                });
            }, { passive: true });

            target.addEventListener("pointerleave", () => {
                if (magFrame) {
                    cancelAnimationFrame(magFrame);
                    magFrame = 0;
                }
                if (hasGsap) {
                    window.gsap.to(target, {
                        x: 0,
                        y: 0,
                        scale: 1,
                        duration: 0.36,
                        ease: "power3.out",
                        overwrite: "auto",
                        onComplete: () => target.classList.remove("is-magnetic")
                    });
                } else {
                    target.classList.remove("is-magnetic");
                    target.style.transform = "";
                }
            }, { passive: true });
        });
    };

    // 4. Secret text reveal (click / tap / keyboard)
    const attachSecretReveal = () => {
        selectAll("[data-secret-reveal]").forEach((target) => {
            const reveal = () => target.classList.add("is-revealed");
            target.addEventListener("pointerdown", reveal, { passive: true });
            target.addEventListener("click", reveal);
            target.addEventListener("keydown", (event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                reveal();
            });
        });
    };

    // 5. Crisp, snappy Hero & Lock Screen intro on BOTH PC and Mobile (zero blur filter lag)
    const initIntroMotion = () => {
        const { gsap } = window;
        root.classList.add("premium-motion");

        const clearIntroProps = () => {
            gsap.set(".site-header, .hero-copy > *, .hero-visual, .signal-board", {
                clearProps: "transform,opacity,visibility"
            });
        };

        const intro = gsap.timeline({
            delay: 0.05,
            defaults: { ease: "power3.out" },
            onComplete: clearIntroProps
        });

        intro
            .fromTo(".site-header", {
                y: -16,
                autoAlpha: 0
            }, {
                y: 0,
                autoAlpha: 1,
                duration: 0.45
            })
            .from(".hero-copy > *", {
                y: 18,
                autoAlpha: 0,
                stagger: 0.055,
                duration: 0.46
            }, "-=0.28")
            .from(".hero-visual", {
                y: 20,
                autoAlpha: 0,
                scale: 0.98,
                duration: 0.52
            }, "-=0.36")
            .from(".signal-board", {
                y: 12,
                autoAlpha: 0,
                duration: 0.38
            }, "-=0.32");

        window.setTimeout(() => {
            intro.kill();
            clearIntroProps();
        }, 1500);

        gsap.from(".td-lock-screen .logo-web-title", {
            y: 22,
            autoAlpha: 0,
            scale: 0.97,
            duration: 0.48,
            delay: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity,visibility"
        });

        gsap.from(".td-lock-screen .web_desc", {
            y: 14,
            autoAlpha: 0,
            duration: 0.42,
            delay: 0.22,
            ease: "power3.out",
            clearProps: "transform,opacity,visibility"
        });
    };

    if (hasFinePointer && !reduceMotion) {
        attachSurfaceGlow();
        attachMagneticButtons();
    }
    attachSecretReveal();

    if (reduceMotion) {
        root.classList.add("premium-reduced");
        return;
    }

    createAmbientSparks();

    if (hasGsap) {
        initIntroMotion();
    }
})();
