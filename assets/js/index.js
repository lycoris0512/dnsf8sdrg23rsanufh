!function () {
    function setCookie(name, value, days) {
        const expires = new Date(Date.now() + 864e5 * days).toUTCString();
        document.cookie = `${name}=${value}; expires=${expires}; path=/`;
    }

    function getCookie(name) {
        const cookies = document.cookie ? document.cookie.split("; ") : [];
        for (let i = 0; i < cookies.length; i++) {
            const parts = cookies[i].split("=");
            if (parts[0] === name) return parts.slice(1).join("=");
        }
        return undefined;
    }

    function applyTheme(mode) {
        const sun = $(".ri-sun-line");
        const moon = $(".ri-moon-clear-line");
        if (mode === "light") {
            $("html").removeClass("dark").addClass("light");
            moon.hide();
            sun.show();
            setCookie("theme", "light", 365);
        } else {
            $("html").removeClass("light").addClass("dark");
            sun.hide();
            moon.show();
            setCookie("theme", "dark", 365);
        }
    }

    applyTheme(getCookie("theme") === "light" ? "light" : "dark");

    $("body").on("click", ".change-theme", function () {
        applyTheme($("html").hasClass("dark") ? "light" : "dark");
    });

    if (getCookie("toast") === "close") {
        $("#toast-prompt").hide();
    }

    $("body").on("click", ".close-btn", function () {
        $("#toast-prompt").slideUp("fast", function () {
            const expires = new Date(Date.now() + 6e5).toUTCString();
            document.cookie = `toast=close; expires=${expires}; path=/`;
        });
        if (window.FuiToast) FuiToast.success("Không hiển thị lại trong 10 phút.");
    });

    // Lock screen: load only the video matching current screen size & allow browser caching
    const titleLoader = $("html").attr("data-title-loader") || "Màn Hình Khoá";
    $("body").append(
        `<div id="fui-toast"></div>` +
        `<div class="td-lock-screen">` +
            `<section class="td-welcome">` +
                `<div class="medias">` +
                    `<video class="pc item_video" loop muted playsinline preload="metadata" data-src="./assets/video/pc.mp4?v=1"></video>` +
                    `<video class="mobile item_video" loop muted playsinline preload="metadata" data-src="./assets/video/mb.mp4?v=1"></video>` +
                    `<div class="date"></div>` +
                `</div>` +
                `<div class="infos">` +
                    `<div class="logo-web-title">` +
                        `<img class="logo-ws" src="./assets/img/avatar.gif" alt="Lycoris" decoding="async">` +
                        `<span class="web-title">${titleLoader}</span>` +
                    `</div>` +
                    `<span class="web_desc"></span>` +
                    `<div><i class="ri-arrow-down-line close-lockscreen"></i></div>` +
                `</div>` +
            `</section>` +
        `</div>`
    );

    const lockScreenEl = document.querySelector(".td-lock-screen");
    let lockHidden = false;

    const pauseAllLockVideos = () => {
        if (!lockScreenEl) return;
        lockScreenEl.querySelectorAll("video.item_video").forEach((video) => {
            video.pause();
        });
    };

    const syncLockScreenVideos = () => {
        if (!lockScreenEl || lockHidden) {
            pauseAllLockVideos();
            return;
        }
        lockScreenEl.querySelectorAll("video.item_video").forEach((video) => {
            const isVisible = window.getComputedStyle(video).display !== "none";
            video.muted = true;
            video.playsInline = true;
            if (isVisible) {
                const targetSrc = video.getAttribute("data-src");
                if (targetSrc && !video.getAttribute("src")) {
                    video.setAttribute("src", targetSrc);
                    video.load();
                }
                video.play().catch(() => {});
            } else {
                video.pause();
            }
        });
    };

    const hideLockScreen = () => {
        if (!lockScreenEl || lockHidden) return;
        lockHidden = true;
        lockScreenEl.classList.add("is-hidden");
        window.setTimeout(pauseAllLockVideos, 580);
    };

    const showLockScreen = () => {
        if (!lockScreenEl || !lockHidden) return;
        lockHidden = false;
        lockScreenEl.classList.remove("is-hidden");
        syncLockScreenVideos();
    };

    syncLockScreenVideos();

    let resizeVideoFrame = 0;
    window.addEventListener("resize", () => {
        if (resizeVideoFrame) cancelAnimationFrame(resizeVideoFrame);
        resizeVideoFrame = requestAnimationFrame(syncLockScreenVideos);
    }, { passive: true });

    if (lockScreenEl) {
        lockScreenEl.addEventListener("click", hideLockScreen);

        // Smooth touch swipe up / left on lockscreen for mobile
        let touchStartY = 0;
        let touchStartX = 0;
        lockScreenEl.addEventListener("touchstart", (e) => {
            if (!e.touches.length) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        lockScreenEl.addEventListener("touchend", (e) => {
            if (!e.changedTouches.length) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (dy < -36 || dx < -48) {
                hideLockScreen();
            }
        }, { passive: true });
    }

    // Pause hero background video when scrolled out of view to save GPU/CPU on mobile & PC
    const heroVideo = document.querySelector(".hero-video");
    if (heroVideo && "IntersectionObserver" in window) {
        const heroVideoObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    heroVideo.play().catch(() => {});
                } else {
                    heroVideo.pause();
                }
            });
        }, { threshold: 0.01 });
        heroVideoObserver.observe(heroVideo);
    }

    // Magic stars: active on BOTH PC and Mobile, zero forced reflow (uses animationiteration)
    const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const placeStar = (star) => {
        star.style.setProperty("--star-left", `${randInt(-6, 98)}%`);
        star.style.setProperty("--star-top", `${randInt(-32, 78)}%`);
    };

    const magicStars = document.getElementsByClassName("magic-star");
    for (let idx = 0; idx < magicStars.length; idx++) {
        const star = magicStars[idx];
        placeStar(star);
        star.style.animationDelay = `${(idx * 0.45).toFixed(2)}s`;
        const svg = star.querySelector("svg");
        if (svg) svg.style.animationDelay = `${(idx * 0.45).toFixed(2)}s`;
        star.addEventListener("animationiteration", () => placeStar(star), { passive: true });
    }

    // Scroll-to-top button: passive + rAF + cached document height (no layout thrash)
    const scrollTopBtn = document.getElementById("croll-to-top");
    if (scrollTopBtn) {
        const percentText = scrollTopBtn.querySelector(".text");
        const arrowIcon = scrollTopBtn.querySelector("i");
        let maxScroll = 1;
        let scrollFrame = 0;
        let isBtnVisible = false;

        const measureDoc = () => {
            maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        };

        const updateScrollBtn = () => {
            scrollFrame = 0;
            const y = window.scrollY || window.pageYOffset || 0;
            const pct = Math.min(100, Math.max(0, Math.round((y / maxScroll) * 100)));
            if (percentText) percentText.textContent = pct;
            const shouldShow = y > 24;
            if (shouldShow !== isBtnVisible) {
                isBtnVisible = shouldShow;
                scrollTopBtn.style.display = shouldShow ? "block" : "none";
            }
        };

        measureDoc();
        updateScrollBtn();

        window.addEventListener("resize", () => {
            measureDoc();
            if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollBtn);
        }, { passive: true });

        window.addEventListener("load", measureDoc, { once: true });

        window.addEventListener("scroll", () => {
            if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollBtn);
        }, { passive: true });

        scrollTopBtn.addEventListener("mouseenter", () => {
            if (percentText) percentText.style.display = "none";
            if (arrowIcon) arrowIcon.style.display = "inline-block";
        });

        scrollTopBtn.addEventListener("mouseleave", () => {
            if (percentText) percentText.style.display = "inline-block";
            if (arrowIcon) arrowIcon.style.display = "none";
        });

        scrollTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // Chặn chuột phải + phím tắt F12 / DevTools / View Source trên trình duyệt (0% CPU)
    document.addEventListener("contextmenu", (e) => {
        e.preventDefault();
    });

    document.addEventListener("keydown", (e) => {
        const key = (e.key || "").toUpperCase();
        const ctrlOrCmd = e.ctrlKey || e.metaKey;
        const isF12 = e.key === "F12" || e.keyCode === 123;
        const isInspect =
            (ctrlOrCmd && e.shiftKey && (key === "I" || key === "J" || key === "C" || key === "K")) ||
            (e.metaKey && e.altKey && (key === "I" || key === "J" || key === "C" || key === "U"));
        const isViewOrSave = ctrlOrCmd && !e.shiftKey && (key === "U" || key === "S");

        if (isF12 || isInspect || isViewOrSave) {
            e.preventDefault();
            e.stopPropagation();
            return false;
        }
    }, true);

    // Live clocks (#real-time & lockscreen .date)
    const clockEls = document.querySelectorAll("#real-time, .td-lock-screen .date");
    const updateClocks = () => {
        const now = new Date();
        const text =
            String(now.getHours()).padStart(2, "0") + ":" +
            String(now.getMinutes()).padStart(2, "0") + ":" +
            String(now.getSeconds()).padStart(2, "0");
        clockEls.forEach((el) => {
            el.textContent = text;
        });
    };
    updateClocks();
    setInterval(updateClocks, 1000);

    if ($("[data-fancybox]").length && window.Fancybox) {
        Fancybox.bind("[data-fancybox]", {});
    }

    // Greeting message on loader
    const getGreeting = () => {
        const hour = new Date().getHours();
        const list = hour >= 3 && hour <= 10
            ? [
                "Chúc các bạn có một buổi sáng vui vẻ, và may mắn 😇",
                "Sáng nay thật đẹp, hãy bắt đầu một ngày mới tràn đầy năng lượng nhé! ☀️",
                "Chào buổi sáng, đừng quên ăn sáng để có năng lượng cho cả ngày!"
            ]
            : hour >= 11 && hour <= 15
            ? [
                "Buổi trưa này, đừng quên ăn uống đầy đủ đấy nhé 🤤",
                "Trưa nay hơi nóng, nhớ nghỉ ngơi đầy đủ nhé 🌤️",
                "Chúc bạn có một buổi nghỉ trưa tràn đầy sức khoẻ!"
            ]
            : hour >= 16 && hour <= 18
            ? [
                "Chúc bạn có một buổi chiều thư giãn sau những giờ làm việc căng thẳng.",
                "Chúc buổi chiều tràn đầy năng lượng tích cực! 🌅"
            ]
            : hour >= 19 && hour <= 21
            ? [
                "Chúc các bạn có một buổi tối tràn đầy hạnh phúc!",
                "Buổi tối là lúc để thư giãn và tận hưởng cuộc sống 🌙"
            ]
            : [
                "Onichan~ sao giờ này chưa ngủ nữa ୧(๑•̀⌄•́๑)૭",
                "Khuya rồi, hãy đi ngủ để mơ những giấc mơ thật đẹp nhé 🌌"
            ];
        return list[Math.floor(Math.random() * list.length)];
    };

    const waitingLoader = document.getElementById("waiting-loader");
    if (waitingLoader) {
        waitingLoader.textContent = getGreeting();
    }

    // Lock screen rotating descriptions (paused when lock screen is hidden)
    const descriptions = [
        "Gọi em là công chúa vì hoàng tử đang đứng chờ em nè!",
        "Chưa được sự cho phép mà đã tự ý thích em, anh xin lỗi nhé công chúa!",
        "Trái Đất quay quanh Mặt Trời, còn em thì quay mãi trong tâm trí anh!",
        "Vector chỉ có một chiều, anh dân chuyên toán chỉ yêu một người.",
        "Vũ trụ của người ta là màu đen huyền bí, còn vũ trụ của anh bé tí, thu nhỏ lại là em.",
        "Anh bận với tất cả mọi điều, nhưng vẫn luôn rảnh để nhớ đến em.",
        "Với thế giới em chỉ là một người, nhưng với anh, em là cả thế giới.",
        "Cảm lạnh có thể do gió, nhưng cảm nắng thì chắc chắn do em.",
        "Cafe đắng thêm đường sẽ ngọt, còn cuộc đời anh thêm em sẽ hạnh phúc.",
        "Giữa cuộc đời hàng ngàn cám dỗ, nhưng anh vẫn chỉ cần bến đỗ là em.",
        "Uống nhầm một ánh mắt, cơn say theo cả đời, thương nhầm một nụ cười, cả một đời phiêu lãng."
    ];
    const webDescEl = $(".web_desc");
    const rotateDescription = () => {
        if (lockHidden || document.hidden || !webDescEl.length) return;
        const msg = descriptions[Math.floor(Math.random() * descriptions.length)];
        webDescEl.fadeOut(320, function () {
            webDescEl.html(msg).fadeIn(320);
        });
    };
    if (webDescEl.length) {
        webDescEl.html(descriptions[Math.floor(Math.random() * descriptions.length)]);
        setInterval(rotateDescription, 7000);
    }

    // Fast, non-blocking loading screen finish
    let loaderFinished = false;
    const finishLoading = () => {
        if (loaderFinished) return;
        loaderFinished = true;
        document.body.classList.remove("loading");
        window.WsLoaded = true;
        const loader = document.querySelector(".td-loading-v2");
        if (loader) {
            loader.classList.add("is-done");
            window.setTimeout(() => {
                loader.style.display = "none";
            }, 360);
        }
        const paceEl = document.querySelector(".pace");
        if (paceEl) {
            paceEl.classList.remove("pace-active");
            paceEl.classList.add("pace-inactive");
        }
    };

    if (document.readyState === "complete" || document.readyState === "interactive") {
        window.setTimeout(finishLoading, 180);
    } else {
        document.addEventListener("DOMContentLoaded", () => window.setTimeout(finishLoading, 180), { once: true });
    }
    window.addEventListener("load", finishLoading, { once: true });
    window.setTimeout(finishLoading, 900);

    console.log(
        "%c My Discord %c https://discord.com/users/958392171130675250",
        "color:#fff;background:linear-gradient(90deg,#448bff,#44e9ff);padding:5px 0;",
        "color:#000;background:linear-gradient(90deg,#44e9ff,#ffffff);padding:5px 10px 5px 0px;"
    );

    // GPU Sprite-Strip Animated Elysia Cursor (immune to Windows prefers-reduced-motion, 12fps stationary + moving)
    (function initElysiaCursor() {
        const canHover =
            window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches ||
            window.innerWidth > 980;
        if (!canHover) return;

        const FRAME_W = 40;
        const TOTAL_FRAMES = 12;
        const STRIPS = {
            default: "data:image/png;base64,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",
            pointer: "data:image/png;base64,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",
            text: "data:image/png;base64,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"
        };
        const HOTSPOTS = {
            default: [0, 0],
            pointer: [5, 0],
            text: [5, 11]
        };

        Object.values(STRIPS).forEach((src) => {
            const img = new Image();
            img.src = src;
        });

        const root = document.documentElement;
        const cursorEl = document.createElement("div");
        cursorEl.className = "elysia-cursor";
        cursorEl.dataset.mode = "default";
        cursorEl.setAttribute("aria-hidden", "true");
        cursorEl.style.setProperty("--elysia-strip-default", 'url("' + STRIPS.default + '")');
        cursorEl.style.setProperty("--elysia-strip-pointer", 'url("' + STRIPS.pointer + '")');
        cursorEl.style.setProperty("--elysia-strip-text", 'url("' + STRIPS.text + '")');
        cursorEl.innerHTML = '<div class="elysia-cursor-press"><span class="elysia-cursor-strip"></span></div>';
        document.body.appendChild(cursorEl);

        const stripEl = cursorEl.querySelector(".elysia-cursor-strip");
        const POINTER_SEL = 'a, button, select, summary, .cursor-pointer, [role="button"], [data-ws-copy], #discord-widget, .hero-secret, .close-lockscreen, .td-lock-screen:not(.is-hidden), input[type="range"]';
        const TEXT_SEL = 'input:not([type="range"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';

        let hotX = 0;
        let hotY = 0;
        let lastX = -100;
        let lastY = -100;
        let visible = false;
        let currentFrame = -1;

        // Drive 12-frame sprite via rAF timestamp so Windows reduced-motion settings can NEVER freeze it
        const tickSprite = (now) => {
            if (visible && !document.hidden) {
                const f = Math.floor(now / 83.33) % TOTAL_FRAMES;
                if (f !== currentFrame) {
                    currentFrame = f;
                    stripEl.style.transform = `translate3d(-${f * FRAME_W}px, 0, 0)`;
                }
            }
            requestAnimationFrame(tickSprite);
        };
        requestAnimationFrame(tickSprite);

        const applyPos = () => {
            cursorEl.style.transform = `translate3d(${lastX - hotX}px, ${lastY - hotY}px, 0)`;
        };

        const setMode = (mode) => {
            if (cursorEl.dataset.mode === mode) return;
            cursorEl.dataset.mode = mode;
            const hot = HOTSPOTS[mode] || HOTSPOTS.default;
            hotX = hot[0];
            hotY = hot[1];
            if (visible) applyPos();
        };

        const detectMode = (target) => {
            if (!target || target.nodeType !== 1) return "default";
            if (target.closest(TEXT_SEL)) return "text";
            if (target.closest(POINTER_SEL)) return "pointer";
            return "default";
        };

        const showAt = (x, y) => {
            lastX = x;
            lastY = y;
            if (!visible) {
                visible = true;
                cursorEl.style.opacity = "1";
                root.classList.add("elysia-cursor-on");
            }
            applyPos();
        };

        const onMove = (e) => {
            if (e.pointerType === "touch") {
                if (visible) {
                    visible = false;
                    cursorEl.style.opacity = "0";
                    root.classList.remove("elysia-cursor-on");
                }
                return;
            }
            showAt(e.clientX, e.clientY);
        };

        if ("onpointerrawupdate" in window) {
            window.addEventListener("pointerrawupdate", onMove, { passive: true });
        }
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("mousemove", (e) => showAt(e.clientX, e.clientY), { passive: true });
        window.addEventListener("wheel", (e) => {
            showAt(e.clientX, e.clientY);
            const under = document.elementFromPoint(e.clientX, e.clientY);
            if (under) setMode(detectMode(under));
        }, { passive: true });

        document.addEventListener("pointerover", (e) => {
            if (e.pointerType === "touch") return;
            showAt(e.clientX, e.clientY);
            setMode(detectMode(e.target));
        }, { passive: true });

        window.addEventListener("pointerdown", (e) => {
            if (e.pointerType === "touch") return;
            showAt(e.clientX, e.clientY);
            cursorEl.classList.add("is-down");
            window.setTimeout(() => {
                const under = document.elementFromPoint(lastX, lastY);
                if (under) setMode(detectMode(under));
            }, 80);
        }, { passive: true });

        window.addEventListener("pointerup", () => {
            cursorEl.classList.remove("is-down");
        }, { passive: true });

        document.addEventListener("mouseleave", () => {
            visible = false;
            cursorEl.style.opacity = "0";
        });

        window.addEventListener("blur", () => {
            cursorEl.classList.remove("is-down");
        });
    })();

    // Copy button handler
    $("body").on("click", "[data-ws-copy]", function (e) {
        e.preventDefault();
        const text = $(this).data("ws-copy");
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(function () {
                if (window.FuiToast) FuiToast.success("Đã sao chép vào bộ nhớ tạm!");
            }, function (err) {
                if (window.FuiToast) FuiToast.error("Sao chép thất bại: " + err);
            });
        } else {
            const temp = $("<textarea>").val(text).appendTo("body").select();
            try {
                document.execCommand("copy");
                if (window.FuiToast) FuiToast.success("Đã sao chép vào bộ nhớ tạm!");
            } catch (err) {
                if (window.FuiToast) FuiToast.error("Sao chép thất bại: " + err);
            }
            temp.remove();
        }
    });
}();
