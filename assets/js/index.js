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
