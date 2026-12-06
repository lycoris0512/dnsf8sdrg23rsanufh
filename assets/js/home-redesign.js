(() => {
    const header = document.querySelector(".site-header");
    const spotlight = document.querySelector(".cursor-spotlight");
    const motionWindow = document.querySelector(".motion-window");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasDesktopPointer =
        window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches ||
        window.innerWidth > 980;

    // 1. GPU-composited cursor spotlight (0 layout, 0 paint)
    if (!prefersReducedMotion && hasDesktopPointer && spotlight) {
        let spotFrame = 0;
        let lastX = -999;
        let lastY = -999;
        document.addEventListener("pointermove", (e) => {
            if (e.pointerType === "touch") return;
            lastX = e.clientX;
            lastY = e.clientY;
            if (spotFrame) return;
            spotFrame = requestAnimationFrame(() => {
                spotFrame = 0;
                spotlight.style.transform = `translate3d(${lastX - 230}px, ${lastY - 230}px, 0)`;
            });
        }, { passive: true });
    }

    // 2. Marquee: smooth speed on BOTH PC and Mobile, immune to mobile URL-bar height resize
    let lastMarqueeWidth = 0;
    const initMarquee = (force = false) => {
        const w = window.innerWidth || document.documentElement.clientWidth || 0;
        if (!force && Math.abs(w - lastMarqueeWidth) < 2) return;
        lastMarqueeWidth = w;

        document.querySelectorAll(".marquee-track").forEach((track) => {
            const inner = track.querySelector(".marquee-inner");
            if (!inner) return;

            const baseItems = Array.from(inner.children)
                .filter((item) => item.dataset.marqueeClone !== "true");
            if (!baseItems.length) return;

            inner.querySelectorAll("[data-marquee-clone='true']").forEach((item) => item.remove());

            const baseWidth = baseItems.reduce((sum, item) => sum + item.getBoundingClientRect().width, 0);
            const gap = Number.parseFloat(window.getComputedStyle(inner).columnGap) || 42;
            const segmentWidth = baseWidth + gap * Math.max(baseItems.length - 1, 0);
            if (!segmentWidth) return;

            const distance = segmentWidth + gap;
            const cloneSets = Math.max(2, Math.ceil((Math.max(track.clientWidth, w) * 2.2) / distance));
            const frag = document.createDocumentFragment();
            for (let setIndex = 0; setIndex < cloneSets; setIndex += 1) {
                baseItems.forEach((item) => {
                    const clone = item.cloneNode(true);
                    clone.dataset.marqueeClone = "true";
                    frag.appendChild(clone);
                });
            }
            inner.appendChild(frag);

            const pxPerSec = w <= 768 ? 58 : 68;
            const duration = Math.max(5, distance / pxPerSec);
            inner.style.setProperty("--marquee-distance", `${distance.toFixed(1)}px`);
            inner.style.setProperty("--marquee-duration", `${duration.toFixed(2)}s`);
        });
    };

    initMarquee(true);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => initMarquee(true)).catch(() => {});
    }
    let marqueeResizeFrame = 0;
    window.addEventListener("resize", () => {
        if (marqueeResizeFrame) cancelAnimationFrame(marqueeResizeFrame);
        marqueeResizeFrame = requestAnimationFrame(() => initMarquee(false));
    }, { passive: true });

    // 3. Bidirectional scroll lift (both scrolling down AND scrolling back up) with hysteresis (0 flicker, 0 blur lag)
    const revealSections = Array.from(document.querySelectorAll(".reveal:not(.hero-section)"));
    const heroReveal = document.querySelector(".hero-section.reveal");
    if (heroReveal) heroReveal.classList.add("is-visible");

    const scrollPanels = Array.from(
        document.querySelectorAll(".content-panel, .skill-block, .project-card, .pay-card, .contact-card")
    );
    scrollPanels.forEach((panel, index) => {
        panel.classList.add("scroll-panel", index % 2 === 0 ? "from-right" : "from-left");
        const siblings = panel.parentElement ? Array.from(panel.parentElement.children) : [];
        const localIndex = Math.max(0, siblings.indexOf(panel));
        panel.style.setProperty("--panel-delay", `${Math.min((localIndex % 3) * 45, 90)}ms`);
    });

    const skillClouds = Array.from(document.querySelectorAll(".skill-cloud"));
    skillClouds.forEach((cloud) => {
        Array.from(cloud.querySelectorAll(".skill-pill")).forEach((pill, idx) => {
            pill.style.setProperty("--pill-delay", `${Math.min(idx * 26, 156)}ms`);
        });
    });

    if (!prefersReducedMotion && "IntersectionObserver" in window) {
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const el = entry.target;
                if (entry.isIntersecting && entry.intersectionRatio >= 0.06) {
                    el.classList.add("is-visible");
                } else if (!entry.isIntersecting && entry.intersectionRatio === 0) {
                    el.style.setProperty("--reveal-y", entry.boundingClientRect.top < 0 ? "-24px" : "26px");
                    el.classList.remove("is-visible");
                }
            });
        }, { threshold: [0, 0.06] });
        revealSections.forEach((el) => sectionObserver.observe(el));

        const panelObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const panel = entry.target;
                if (entry.isIntersecting && entry.intersectionRatio >= 0.08) {
                    panel.classList.add("is-visible");
                } else if (!entry.isIntersecting && entry.intersectionRatio === 0) {
                    panel.style.setProperty("--panel-y", entry.boundingClientRect.top < 0 ? "-32px" : "34px");
                    panel.classList.remove("is-visible");
                }
            });
        }, { threshold: [0, 0.08] });
        scrollPanels.forEach((panel) => panelObserver.observe(panel));

        const cloudObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const pills = entry.target.querySelectorAll(".skill-pill");
                if (entry.isIntersecting && entry.intersectionRatio >= 0.08) {
                    pills.forEach((pill) => pill.classList.add("is-visible"));
                } else if (!entry.isIntersecting && entry.intersectionRatio === 0) {
                    pills.forEach((pill) => pill.classList.remove("is-visible"));
                }
            });
        }, { threshold: [0, 0.08] });
        skillClouds.forEach((cloud) => cloudObserver.observe(cloud));
    } else {
        revealSections.forEach((el) => el.classList.add("is-visible"));
        scrollPanels.forEach((panel) => panel.classList.add("is-visible"));
        document.querySelectorAll(".skill-pill").forEach((pill) => pill.classList.add("is-visible"));
    }

    // 4. rAF-throttled 3D tilt + lift on PC (works on touchscreen Windows laptops too)
    if (!prefersReducedMotion && hasDesktopPointer) {
        document.querySelectorAll("[data-tilt]").forEach((card) => {
            let tiltFrame = 0;
            let clientX = 0;
            let clientY = 0;

            card.addEventListener("pointerenter", (event) => {
                if (event.pointerType === "touch") return;
                card.classList.add("is-tilting");
            }, { passive: true });

            card.addEventListener("pointermove", (event) => {
                if (event.pointerType === "touch") return;
                clientX = event.clientX;
                clientY = event.clientY;
                if (tiltFrame) return;
                tiltFrame = requestAnimationFrame(() => {
                    tiltFrame = 0;
                    const rect = card.getBoundingClientRect();
                    if (!rect.width || !rect.height) return;
                    const x = (clientX - rect.left) / rect.width - 0.5;
                    const y = (clientY - rect.top) / rect.height - 0.5;
                    card.style.transform = `perspective(900px) rotateX(${(y * -7.5).toFixed(2)}deg) rotateY(${(x * 7.5).toFixed(2)}deg) translate3d(0, -5px, 0)`;
                });
            }, { passive: true });

            card.addEventListener("pointerleave", () => {
                if (tiltFrame) {
                    cancelAnimationFrame(tiltFrame);
                    tiltFrame = 0;
                }
                card.classList.remove("is-tilting");
                card.style.transform = "";
            }, { passive: true });
        });
    }

    // 5. Header sticky state, Hero parallax & active section link (single rAF scroll handler)
    const activeSectionLinks = Array.from(document.querySelectorAll(".header-nav a[href^='#']"));
    const sections = activeSectionLinks
        .map((link) => ({
            link,
            hash: link.getAttribute("href"),
            section: document.querySelector(link.getAttribute("href")),
            top: 0
        }))
        .filter((item) => item.section);

    let headerHeight = 72;
    let activeHash = null;
    let isNotTop = null;
    let navScrollFrame = 0;
    let clickLockUntil = 0;

    const measureSections = () => {
        headerHeight = header ? header.offsetHeight : 72;
        const scrollY = window.scrollY || window.pageYOffset || 0;
        sections.forEach((item) => {
            item.top = item.section.getBoundingClientRect().top + scrollY;
        });
    };

    const setActiveLink = (hash) => {
        if (hash === activeHash) return;
        activeHash = hash;
        activeSectionLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === hash);
        });
    };

    const syncScrollState = () => {
        navScrollFrame = 0;
        const y = window.scrollY || window.pageYOffset || 0;
        const nextNotTop = y > 12;
        if (header && nextNotTop !== isNotTop) {
            isNotTop = nextNotTop;
            header.classList.toggle("not-top", nextNotTop);
        }

        // Smooth GPU vertical parallax on hero motion window
        if (motionWindow && !prefersReducedMotion && y < 960) {
            motionWindow.style.transform = `translate3d(0, ${(y * -0.05).toFixed(1)}px, 0)`;
        }

        if (!sections.length || Date.now() < clickLockUntil) return;

        const scrollLine = y + headerHeight + 50;
        if (scrollLine < sections[0].top - 90) {
            setActiveLink("");
            return;
        }

        let current = null;
        for (let i = 0; i < sections.length; i++) {
            if (sections[i].top <= scrollLine) current = sections[i];
        }
        setActiveLink(current ? current.hash : "");
    };

    const queueScrollSync = () => {
        if (!navScrollFrame) navScrollFrame = requestAnimationFrame(syncScrollState);
    };

    activeSectionLinks.forEach((link) => {
        link.addEventListener("click", () => {
            clickLockUntil = Date.now() + 850;
            setActiveLink(link.getAttribute("href"));
            window.setTimeout(queueScrollSync, 880);
        });
    });

    measureSections();
    syncScrollState();
    window.addEventListener("scroll", queueScrollSync, { passive: true });
    window.addEventListener("resize", () => {
        measureSections();
        queueScrollSync();
    }, { passive: true });
    window.addEventListener("load", () => {
        measureSections();
        queueScrollSync();
    }, { once: true });

    // 6. Falling heart rain: active on BOTH PC and Mobile!
    const heartLayer = document.querySelector("[data-heart-rain]");
    const heartColors = ["#ff5c8a", "#ff799e", "#ffb1c8", "#f05d7c"];
    let heartTimer = 0;

    const spawnHeart = () => {
        if (!heartLayer || document.hidden) return;
        if (heartLayer.childElementCount >= 8) return;

        const heart = document.createElement("span");
        const vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
        const vh = window.innerHeight || 800;
        const isCompact = vw <= 768;
        const heartSize = (isCompact ? 9.5 : 10.5) + Math.random() * 7;
        const minRatio = isCompact ? 0.35 : 0.62;
        const startLeft = Math.min(
            vw - heartSize - 8,
            Math.max(8, vw * (minRatio + Math.random() * (0.94 - minRatio)))
        );
        const driftX = -(60 + Math.random() * Math.min(200, vw * 0.5));

        heart.className = "falling-heart";
        heart.textContent = "♥";
        heart.style.setProperty("--heart-left", `${startLeft.toFixed(1)}px`);
        heart.style.setProperty("--heart-size", `${heartSize.toFixed(1)}px`);
        heart.style.setProperty("--heart-x", `${driftX.toFixed(1)}px`);
        heart.style.setProperty("--heart-y", `${(vh + 80 + Math.random() * 100).toFixed(0)}px`);
        heart.style.setProperty("--heart-rotate", `${(-26 + Math.random() * 52).toFixed(1)}deg`);
        heart.style.setProperty("--heart-duration", `${(3.8 + Math.random() * 1.9).toFixed(2)}s`);
        heart.style.setProperty("--heart-color", heartColors[Math.floor(Math.random() * heartColors.length)]);
        heartLayer.appendChild(heart);

        const cleanup = () => heart.remove();
        heart.addEventListener("animationend", cleanup, { once: true });
        window.setTimeout(cleanup, 6500);
    };

    const spawnHearts = () => {
        if (document.hidden) return;
        const compact = (window.innerWidth || 0) <= 640;
        const count = compact ? (Math.random() < 0.55 ? 2 : 1) : (2 + Math.floor(Math.random() * 2));
        for (let i = 0; i < count; i += 1) {
            spawnHeart();
        }
    };

    const scheduleHeart = () => {
        heartTimer = window.setTimeout(() => {
            spawnHearts();
            scheduleHeart();
        }, 1650 + Math.random() * 550);
    };

    if (!prefersReducedMotion && heartLayer) {
        spawnHearts();
        scheduleHeart();
    }

    window.addEventListener("beforeunload", () => {
        if (heartTimer) window.clearTimeout(heartTimer);
    });
})();
