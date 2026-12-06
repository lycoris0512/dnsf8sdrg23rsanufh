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

    // Animated Elysia Cursor (12-frame Normal Cursor: Normal + Link + Text, paused during active scroll)
    (function initElysiaCursor() {
        const canHover =
            window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches ||
            window.innerWidth > 980;
        if (!canHover || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const CURSOR_DATA = {"default":{"hot":[0,0],"frames":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3/6Pfpnsf/9/zOe7Pfu8nJi7vv2+T8/Pz/zbzztdj/sZ2kc8eKMH6PT3pLHUVdHpz/////6dvrx97FuvzY2Oa4UeD7zP/j2f6hT5T19f/9uP//0cryn432wbbs5v/uttjYxNn/pfzv1sDRm4Pxz/3avfu5oPPr3+r/+/yUbsO5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB9ZdJzAAAAMnRSTlMA/////////////////////////////////////////////////////////////////5BaZwMAAAGaSURBVHjahZPtdpswDIareJVlRwEKpUvSLmnYQvfVdLv/m9srQUaaH1QcJGM9ll/Lhxsiupk1WgT6APiAoMWneYIWt/MEgNvZXaAB+TkghHAuQJNdEkReAJEne98dW0ER0yL2wnGMV5tSApCzATln5nRFeD7GEOPgOKV3wJhny7u3EnxB0FIBYFU0l5ziCdDlcqUczwA7wBOgy2JVqBVgB1yIAaMK1VWxUv2vke2UHMwlJ9TXh7ELHKSUMADnhiqMq8ByByBUUoIIFTZRHTTU1uIqhKaxhDRDTACiToCE+7Zt0Wb49j4EccCJugCAmebh88MahtBksc7pJiUQ9ZY4hyo/Pn15MgDhMYudU0EYsKMqV7J/PhwOBiA8V6aKNGnyPQgXKPuuQ/brt/W66zqRVBFr2rhKiBAS2U8GdYlwZh00FEVBRzSl79vy5fuPnyXmN9G6RuoatyCOdY/8r98mwvJ97GW8rnq3BXKsUeL1tbwrT2+avJyXcAnbHR7CmenP6eX0dvrrYyPG+67NfLIdzMd0/dtffl+O/wHoSR7aYbtpVwAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3/6Pfpnsf/9/zOe7PJi7vfu8nv2+T8/Pykc8fztdj/zbzs5v//sZ2KMH7rx97FuvyPT3pLHUXj2f5dHpz/////6dvY2Oa4UeD7zP+hT5T19f/9uP//0cryn432wbbxz/3avfvutti5oPPr3+r/+/yUbsPYxNm5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAy4CkrAAAAL3RSTlMA/////////////////////////////////////////////////////////////3o3pygAAAGESURBVHjahZKNVoMwDIXJqk1KhZYJiDp1Dn/mpr7/43nTMs88Ksthydr7kaShBREVs0YLQyeAEwQtzuYJWpzPEwDOZ6ugB+hzgDHmRBNEUwI6sl+M/uyR/RofMVsrIsnBO/5JkINelmUCNLifRNItW8M8OaQ4Jog9dKe7Lnm2+kyE9xfVhbeqJYATkDtVxNdVVWsCZOCUgQ8AuwRUVeW9LjlJbA46UuQSeN+kdfaS/wPyuYeA16Nqen5rpBFdGAfAKxKWpICxcgnARGlAGBMVYOeLUCuALWlbHSJCq4BoiU6BvifoYq6GYWiaBn64AucSkEpcUyxjlPbm9mYFQ2hL0YPE3EMRSEp8gLv7h3sFEO5KSTom5zNApawfN5uNAgiPEd8iRupyibqmnmQ9jlCfnlercRw9JhrJ5lP2fV8vlyC+zSN3xyR5kuE6EXrNhpdXreE7XfBWplmHHgh1aIjemstmt/d5sZUpRRGA5L333cduv/ucABCHKxNCSCUO9s/d/tu+AOdGHO8WJK5uAAAAAElFTkSuQmCC","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3/6Pfpnsf/9/zOe7PJi7vfu8nv2+T8/Pzztdj/zbykc8f/sZ3rx97Fuvzs5v+KMH7j2f6PT3pLHUX/6du4UeD7zP+hT5T19f/9uP//0cryn432wbbuttjxz/3avfu5oPPr3+r/+/zRm4OUbsPYxNm5mcPUvtUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABxOKPVAAAALnRSTlMA////////////////////////////////////////////////////////////UpfwUgAAAYNJREFUeNqFko12wiAMhY1MCKCl2NrZOrWbm+73/V9vN7ROnZ4aj+HA/UguOR0R0WgwaKzoDnCHoPHDMEHjyTABYDLYBR6gDwFKqTsmiPoCdBZXjCR9FtfjI6M1M6eEbMz/IhaAcwlwTmtrL4mkG60MQhKIC6DTLU6NTVl66D/Cj2jqtWgJMFZKmOQ0MX46nXm5clbBpKcYK4CfZbOsB4wA6qjrronPspn36ULyaDjJCn/fW8D9IHt5v1acs2wUMN8R0QugNM8BqMA5CKWCBWCEiBlmjCOez2WI0E9AASKWC4KOX1XlEhVW4aVFYQE8lqQdKi/rum6aBrleOmYrJpOJWFJwgV21eloBaLBULr0keJtcRmLcWG+2260AWDZB5ECFtBCTTI7XbQv1+aVp2rbFg22grkUsy4wWRLw+hfeYKHE3SZgsswwE7erXN+nR+AI7s+N+1rEEQoW1tN/n8/zwfvBpt+O+xCgCSUcfn4cv6N8/HQDi+EXEGFG0PsXtb/t2/AJnhBxP54o/SQAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3/6Pfpnsf/9/zOe7Pfu8nJi7vv2+T8/Pz/zbzztdj/sZ2kc8frx97Fuvz/6dvj2f6KMH6hT5SPT3pLHUX/0cryn432wbbs5v/uttjxz/3avfu5oPPr3+r/+/zRm4OUbsPYxNm5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAw6YTcAAAAKXRSTlMA/////////////////////////////////////////////////////0LHzqgAAAFxSURBVHjahZKJcsIwDEQRLrZsRDC5gKQtLfT6/y/sSgnDNRM0EyXWvshrJTMimk0GzR09AZ4QNH+ZJmi+mCYALCZ3gQfoU4Bz7okJonMDusQDY8lf4nF8FFBm1gvJh3DfJAJIyYCUFLgloAMIDnVLPsYHALq+Fywr4K8IWgr0iCpSGLr5CyDL5eoK8AbYSWjUi1VhgDaP0Y06CgaIrIqViFbMY2B7tBZDA3vfjVPwjtfsBkBktIDw2XneAHCZ1yBcxjYSBqLUEWfnADjTDYgKGFEWCjD0DaasugKsQFVFEGVN1rm5isQ6OJEBaMknl1Oz3Zq4xT2xnlSiRNuDcsq823edEtuu6/ZZXZHESgaT+H6863vIr29N0/c9c8ykLWyLoiAm5t0lYD8SzkxiHmsQ75j7ofv4NBfwVoUDj6Ms2xqIAt3xuN6sT18niYrrXG3WZd3WLVUx0vfP6Rf6n9gKxPi9S4SVunPY6u7Xvl1erf4B5KsaKPwmH3EAAAAASUVORK5CYII=","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3pnsf/6PfOe7P/9/zfu8nJi7vv2+T8/Pz/zbz/sZ3ztdikc8f/6dvrx96KMH6hT5SPT3pLHUX/0cryn432wbbuttjYxNn/pfzv1sDRm4PFuvzs5v/xz/3avfvj2f65oPPr3+r/+/yUbsO5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADFNZMRAAAAK3RSTlMA////////////////////////////////////////////////////////5f2bkQAAAXdJREFUeNqFk4lygjAQhl23khAWMBwKrba1Ldr2/R+w/4ZjUDu4w5HZ/8tehBURrRaN1kwPgAcErZ+WCVpvlgkAm8UsqAH6EsDMUwCabE4QDQGIosmuI4YdQTa4zD+EQhbeWIE4xsraG4IcAMsQLFt7D5ADEPxQ9XY3RB8g6CNwVQUlAr9DGDx0t0abEZKkM4A12lUjkmSZIINKAAx0VmCqQtIsFR2C0R5MbrgHIjcQkqWJcGS2mAJ7BdhDFhknXgiMuQdMnoPwqFOsDCkKHXIAWAMEAM2IHYigo4CyNEafePdANQPYx2Vdq4hXXcYerYpUTgYAW3b7plGibppm77VVcdIDK/KxN7u2hfz8UpZt26Ja78VVMhaJT2x2M/POe4pGosgyMmQMHZr8+Pr2nqN8p8eHhhTFCcQHQf/8CmVipz3ouaKhiw4EADqf821++b5ggmT15I2D7LpTR5Vz9HM5Qv8N6wNyjl+zgAVn01tY3/31c8d8/Qf2AhliKVWJ0wAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3pnsf/6Pf/9/zOe7Pfu8nJi7vv2+T8/Pz/zbz/sZ3ztdikc8eKMH6PT3pLHUXrx964UeD7zP//6duhT5T19f/9uP//0cryn432wbbuttjYxNn/pfzv1sDRm4PFuvzs5v/xz/3avfvj2f65oPPr3+r/+/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACDA1YGAAAALXRSTlMA///////////////////////////////////////////////////////////weBRqAAABfklEQVR42oWTjXaCMAyFjZmEYAULovOHTbfh5vT9n283RUDdORg4bU7zNU1uYUREo0GjMdMT4AlB45dhgsaTYQLAZPAU1ID4EMDMXQLq7JYgahLAiTq7z2g7mqjgFXPixzNJY8QSA5IkAfBAIA4gZgRiNlcfiJDAXpgNjwBNHdbVljWMkW3oCTedOexW7YG7Ttw0TW8A1ibed+Jm6RRApCgPgLXJd4RLZwEICrBkwldAuxQwjmQOgL0B7FGGc63iuYnI3ACSZSACELu2ySgARWFbpbDZoxkXX4m8uYVFWZYigrFcsKATt9QeYJ8Uq9fVGoapSALQEgCEZbPd7XYGYNp6gRRO3TUF+cTLpqoQfXtfr6uqEo28d7p0bRe4Ytl0hurUe4paIk9TEjz7fZkdPj6/nOoytu+HmiPyugZxJNqX3z9WRABiU5WaBKe6PqbHHN/dbzbPzhcIiGymeyvk6VSfalqq0vlwvpyDZ0R33blZWDaVyuDR/7++X7mL/QHZyRr9m26YWgAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3/6Pfpnsf/9/zOe7Pfu8nJi7vv2+T8/Pz/zbzztdj/sZ2kc8eKMH6PT3pLHUVdHpz/////6dvrx97FuvzY2Oa4UeD7zP/j2f6hT5T19f/9uP//0cryn432wbbs5v/uttjYxNn/pfzv1sDRm4Pxz/3avfu5oPPr3+r/+/yUbsO5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB9ZdJzAAAAMnRSTlMA/////////////////////////////////////////////////////////////////5BaZwMAAAGaSURBVHjahZPtdpswDIareJVlRwEKpUvSLmnYQvfVdLv/m9srQUaaH1QcJGM9ll/Lhxsiupk1WgT6APiAoMWneYIWt/MEgNvZXaAB+TkghHAuQJNdEkReAJEne98dW0ER0yL2wnGMV5tSApCzATln5nRFeD7GEOPgOKV3wJhny7u3EnxB0FIBYFU0l5ziCdDlcqUczwA7wBOgy2JVqBVgB1yIAaMK1VWxUv2vke2UHMwlJ9TXh7ELHKSUMADnhiqMq8ByByBUUoIIFTZRHTTU1uIqhKaxhDRDTACiToCE+7Zt0Wb49j4EccCJugCAmebh88MahtBksc7pJiUQ9ZY4hyo/Pn15MgDhMYudU0EYsKMqV7J/PhwOBiA8V6aKNGnyPQgXKPuuQ/brt/W66zqRVBFr2rhKiBAS2U8GdYlwZh00FEVBRzSl79vy5fuPnyXmN9G6RuoatyCOdY/8r98mwvJ97GW8rnq3BXKsUeL1tbwrT2+avJyXcAnbHR7CmenP6eX0dvrrYyPG+67NfLIdzMd0/dtffl+O/wHoSR7aYbtpVwAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3/6Pfpnsf/9/zOe7PJi7vfu8nv2+T8/Pykc8fztdj/zbzs5v//sZ2KMH7rx97FuvyPT3pLHUXj2f5dHpz/////6dvY2Oa4UeD7zP+hT5T19f/9uP//0cryn432wbbxz/3avfvutti5oPPr3+r/+/yUbsPYxNm5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAy4CkrAAAAL3RSTlMA/////////////////////////////////////////////////////////////3o3pygAAAGESURBVHjahZKNVoMwDIXJqk1KhZYJiDp1Dn/mpr7/43nTMs88Ksthydr7kaShBREVs0YLQyeAEwQtzuYJWpzPEwDOZ6ugB+hzgDHmRBNEUwI6sl+M/uyR/RofMVsrIsnBO/5JkINelmUCNLifRNItW8M8OaQ4Jog9dKe7Lnm2+kyE9xfVhbeqJYATkDtVxNdVVWsCZOCUgQ8AuwRUVeW9LjlJbA46UuQSeN+kdfaS/wPyuYeA16Nqen5rpBFdGAfAKxKWpICxcgnARGlAGBMVYOeLUCuALWlbHSJCq4BoiU6BvifoYq6GYWiaBn64AucSkEpcUyxjlPbm9mYFQ2hL0YPE3EMRSEp8gLv7h3sFEO5KSTom5zNApawfN5uNAgiPEd8iRupyibqmnmQ9jlCfnlercRw9JhrJ5lP2fV8vlyC+zSN3xyR5kuE6EXrNhpdXreE7XfBWplmHHgh1aIjemstmt/d5sZUpRRGA5L333cduv/ucABCHKxNCSCUO9s/d/tu+AOdGHO8WJK5uAAAAAElFTkSuQmCC","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3/6Pfpnsf/9/zOe7PJi7vfu8nv2+T8/Pzztdj/zbykc8f/sZ2KMH7rx97Fuvzs5v+PT3pLHUXj2f5dHpz/////6dvY2Oa4UeD7zP+hT5T19f/9uP//0cryn432wbbuttjxz/3avfu5oPPr3+r/+/zRm4OUbsPYxNm5mcPUvtUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACnzSbQAAAAMXRSTlMA////////////////////////////////////////////////////////////////6hDi1gAAAYdJREFUeNqFkotSwjAQRVkiySaBpqEtVEQFqij4/P+v825aXuqUnelmknuye7PTARENeoOGiq4AVwga3vQTNBz1EwBGvV3gAXofoJS6YoKoK0Bn8YeRpM/i7/jIaM3MKSEb87uIBeBcApzT2tpLIulGK4OQBOICaHWLU2NTlh76SPgBjb0WLQHGSgmTnCbGj8cTL1fOKpj0FGMF8JNsknWAEUAddN028Vk28T5dSB4NJ1nh850F3A+yl/drxTnLRgHzLRG9AErzFIAKnINQKlgARoiYYcY44qKQIWIpjkAJIlYzgs5qXtd1nufI9Vx4aVFaALcVaYfKxeJusURgKRyzFZPJRKwouMDu/uHxQQAs9y69JHibXEZi3FitN5uNAFjWQeRApbQQk0yOV00D9el5uWyaBg+2gdoWsaoymhHx6hTeY6LE7SRhssoyELStX16lx9KX2Jktd7OOFRAqraXdLp/m+7e9T7stdyUGEUg6ev/Yf0L/+m4BEIc/IsaIovUp/v+3/48feB0dewEwxzMAAAAASUVORK5CYII=","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3/6Pfpnsf/9/zOe7Pfu8nJi7vv2+T8/Pz/zbzztdj/sZ2kc8eKMH6PT3pLHUXrx97FuvxdHpz/////6dvj2f7Y2Oa4UeD7zP+hT5T19f/9uP//0cryn432wbbs5v/uttjxz/3avfu5oPPr3+r/+/zRm4OUbsPYxNm5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACNyhA3AAAAMHRSTlMA///////////////////////////////////////////////////////////////Kz59dAAABg0lEQVR42oWSgVLbMAyGUTVs2VVTk5CEtbDSbGOjg/H+b8cvJVwLvUt1FznW/0WS5VwR0dWs0YLpAnCBoMW3eYIW1/MEgOvZKugB+hzAzBeaIPpIQEc7Y9yFo52PjyLCIvbAhRi/JkkAcnYgZwM+E9ABREbcXUjpDIBu30X3BoQTgpYKPSEKF8ds4Qjocrk6AYIDfhKa9GpVOWDJU+JJR8AB1VW1UrWI9xjFXz3FmMC/52kKgWUtPAKqUwuwUDjIDQAusgbBBWU0jkRtIy7MTWOCNOOaDHCirgwQvm3bFmOGb2+ZxYCuSyDqnjxzc/f9bgPD0mSxwamOwJZC5pLvH348GIDlPoudVJMmr0ElF9k97vd7A7A8FuuKNHU6Non7k90wQP35a7MZhkEkFbIUXqKqSEhkdzS0nwhnJvUeexC/Mfen9s9fq7FBb118kmmU9bYHYkD7/Ly+WR/+HTQZbnP1Wdf9tt9SlxK9vB7+Q39T34GY7ruGeaj9MN99+bU/b0927yDOHKUcL+C9AAAAAElFTkSuQmCC","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3pnsf/6PfOe7P/9/zfu8nJi7vv2+T8/Pz/zbz/sZ3ztdikc8eKMH6PT3pLHUVdHpz/////6dvrx97Y2Oa4UeD7zP+hT5T19f/9uP//0cryn432wbbuttjYxNn/pfzv1sDRm4PFuvzs5v/xz/3avfvj2f65oPPr3+r/+/yUbsO5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSQyfIAAAAMnRSTlMA/////////////////////////////////////////////////////////////////5BaZwMAAAGESURBVHjahZOLUsJADEUJ0Wa7hNZtKRYRqeIDFVD//+e86YMp6JQMdHdyz+bV7YiIRoNGY6YLwAWCxlfDBI2vhwkA14NZUAP0IYCZjwHoaH2CqA1AFB3tNGJ9opYFP/mHMMjBGxsQx9g5d0aQB+AYgmPn/gLkAdR+qPb3Z0QToNY74KQKmij8HmHwsNMWrUfoZNoD2KKdNKKTJFFkMAmAQGcDjlXoNJmqDUGsB0mFGyDyLaHJdKIcyQ2mwMEADpBVu4lnCmPOcwMkx8oBdarTNkVmQ+ZZURQ4imcx44Bm1LVErUeSz2/nIlJiyRtg0QM4xHfL+2UJw3IXB7SquvDaAki6eliv1wZgeQjWqnptgBGFOMiqqqA+PpVlVVWoNgT1C+2KxCuWVc+CD4GijsiShIREaFOkzy+vbynK93Z9qE2RbUG8E/SPTyuixEm3sXtFbRc7EABov09v0sPXARMkZzevG+Rut93Rwnv6PjxD/6n3G+Ts3mYGq51FY/X+z1ffd/T3v9r0HGCtLb3WAAAAAElFTkSuQmCC","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYn19fX4weHYrf/7ifr/0e3pnsf/6Pf/9/zOe7Pfu8nJi7vv2+T8/Pz/zbz/sZ3ztdikc8eKMH6PT3pLHUVdHpz/////6dvrx97Y2Oa4UeD7zP+hT5T19f/9uP//0cryn432wbbuttjYxNn/pfzv1sDRm4PFuvzs5v/xz/3avfvj2f65oPPr3+r/+/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABxeHg4AAAAMHRSTlMA///////////////////////////////////////////////////////////////Kz59dAAABhElEQVR42oWTjXaCMAyFFzMJwYoWxPkzJ5tuw83p+7/dboqAunNY4LQ5zdc0uYUHInroNRow/QP8Q9DgsZ+gwbCfADDsPQU1IN4HMHObgFq7JojqBHCi1m4z2o46KnjFnPj+TNIYscSAJEkA3BGIA4gZgZjN1TsiJLAXZsM9QCOHdbVlDWNkGzrCjcYOu1U74KYTN0rTK4C1jneduHE6AhApygNgbfIN4dJxAIICLBPhC6BtChhHMgXA3gD2KMO5RvHMRGTOcwMkx1wDsWuatHQ8K4oCWzEWM/ZoxsUXIqtvIZ8/zUVkgSlnQSduqR3APlmtn9cLGKZVEoCGACAsm5ftdmsAphcvkMKpu6Qgn3jZlCWir2+LRVmWopH3Tpeu6QJXLJvWUJ16T1FDZGlKgme3Kyb7949Pp7qM7fuh+oisqkAciHbF17cVEYDYVKU6wbGqDukhw3f3M5lOTmcIiGymeyPk8VgdK1qq0ml/Op+CZ0R73ZlZWDYZi+DR37++W7mJ/QIpFBxPktT9xAAAAABJRU5ErkJggg=="]},"pointer":{"hot":[4,0],"frames":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYnYxNnr3+r/+/ytZp38/Py1iJ7v2+T/0e3pnsf/6PfOe7P/9/z4weHJi7vfu8n/zbzztdj/sZ2kc8eKMH6PT3pLHUVdHpz7+/v/6dvrx97FuvzY2Oa4UeD7zP/j2f79uP/19f//0cqhT5QpEBLuttj/pfzv1sDRm4Py6u7o4eXW0NPxz/3avfu5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC0N8yVAAAAMHRSTlMA///////////////////////////////////////////////////////////////Kz59dAAABp0lEQVR42oWT7XabMAyGI2w8JGMr0FCaJqVJs6Zdtm73f3eTRDikHyd9f8gc+0F6JfBiIQJYXBUUxXUCnPsG8F6BsrwOlOEaUAAEAb5MAqCAE+TH4qsk4F3hvTOkCiWc9S6/816Dg1DipBkBP0kBQiSSgDF+JhyUtQJ1XSOmmZgA8RBzFGnAlC5SFKMgop5b1BQIF42qorwVNSSjcAZ4uawY4wSgATgDvAxVEECODDAjCpxdMFehYtbOxiPtErOGZATb+7phA8jUUB6BaaAswjYj3QiQW2qEyK0UYR49rEDoNueu0wPqxjUJEHkGKN/2fS9jltjf5kwGGLEKAshOd7e+uxfJ0tWUtMQmJSFWW8Ba/DwMj4MCsjzUpH2yEArsoAVhYb/fKyDLU6uugBMnqwFkwOF+1OFwIEotIKeNuRQTJCV+zhJ3CaRnHj2EEJ71Yx2PfVO8vP5qZH8TdWrA5nEbnk+n0+8/0L/91RJ6foxHOn+u1W4LMOyHYZAkzU3jPCdLZynGORXOrdfOueJNHr37Z5aVgOmPmgGdY2/A5b8P8OE2XN6L/75CIe0dornjAAAAAElFTkSuQmCC","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYnYxNnr3+qtZp3/+/z8/Pzv2+S1iJ7/0e3pnsf/9/z/6PfOe7P4weHJi7ukc8fztdj/zbzs5v//sZ2KMH7rx97FuvyPT3pLHUXj2f5dHpz7+/v/6du4UeD7zP/Y2Ob19f/9uP+hT5T/0copEBLy6u7o4eXW0NPxz/3avfvutti5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACE4qwfAAAALXRSTlMA///////////////////////////////////////////////////////////weBRqAAABmklEQVR42o2SAVvcIAyGm1LoCBy0nXdYPbt51tv0/P+/zy/QejrnbXnaBJqXD5JSVf9jRP/I1/VlgpSiqmkuAFpTY5qvGQEMAHMBqInab18ARAIoIH8HSKtaa5WRht7sg77SWpyixr7ZGSG9miJmtpazd/4zoWizyYAEdyZWAGewwXtfHCTORF2MnHx12Xsrz0LE5eDIZcBnoJxUkGja1kSLJQ6vKPgV8C4DbdvGKFOfUz6seUiULbA+5HnxXMaAYjlDh+W95KR+G3hgmQQHIArSfScBguUrAKHnAUQIvQDexaozAuATb7fSRIStACxb7ARIiSyjoOtxHIdhgB+vwbkM5C1uqKedc3S7v72DIWw3LIX05QxVR5yB6cckAMLPDec8OhcXAHZ/OBwEQLjv8S966JYtjKFE/DDPd8XmeY7oaE+2VJlSMo8i8bBahPbOE5dOdjcpPR6Px1+/aXx6FgUU53Ynf+Kl110img7TNEFkuBqUjk7+7+nEiwTug1L7vVKqfsJQq5eYixKCqj+BMVsG3t3tz5f93fAVrt8hVdsXfP4AAAAASUVORK5CYII=","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYnYxNnr3+qtZp3/+/z8/Pzv2+S1iJ7/0e3pnsf/6PfOe7P/9/z4weHJi7vztdj/zbykc8f/sZ2KMH7rx97Fuvzs5v+PT3pLHUXj2f5dHpz7+/v/6dvY2Oa4UeD7zP/9uP/19f//0cqhT5QpEBLuttjxz/3avfvy6u7o4eXW0NO5mcPUvtUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADk+19mAAAALnRSTlMA////////////////////////////////////////////////////////////UpfwUgAAAaBJREFUeNqtku12mzAMhiMMpraRDRRoWcNYli1ttvb+b6+vBC05J8v2ZzrHH6DH0ivZu91/MaJ/+LPs7wQZAyDPbwNFQbvc5jcZAXILwN4GMiJb3v0ZIBLAACltTh92edxkRWEUyd2nbQiJt5DJUO69c97LHAJtwGqGqkqBqnKO+Zow5GKAyQTiCoAG/A3MMksOR1un1YhZgcASIqhSZdJaWeAtQtBSAguQSlvaJDEZA0D88LslSbK2TEkPqMbg1R0x0qIh4Xwt31K/i77x8hGBpYVokwDR+XsAsfYNiBhrBhCEaC3hcIy+66SJ8G9AD6IdHgh+Hx/HcYSz6bpOCFGSegbwZSBXIXL3tH+apgnY+Fh5zyJSRbQD1RXa8HX+NgOYsHSVVlInVpUteeqZ6XA4CIDley3umnpJISIX4DgtdjweUTDXtKRoh8GSAj8+LSV0lPzSSYgc7E+5i9P4/KIhIJ77cPJrryGSzufzr99gmvsGLyuxXN3JryFw3WY+zPNssmdsC/P6phlPIGh9D8bs98YIMKopcPG26eqxX2zfAQvtIJEizIxAAAAAAElFTkSuQmCC","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYmtZp3YxNn8/Pzr3+r/+/zv2+S1iJ7fu8n/0e3pnsf/6PfOe7P4weH/9/zJi7v/zbzztdj/sZ2kc8eKMH6PT3pLHUXrx97FuvxdHpz7+/v/6dvj2f7Y2Oa4UeD7zP+hT5T19f/9uP//0cryn432wbbxz/3avfvutti5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACft12+AAAAK3RSTlMA////////////////////////////////////////////////////////5f2bkQAAAYtJREFUeNrNkm1vgzAMhGtI6JpAEigU+rKxDrau+/8/cGcTaFWp+7yTiFDuwb6YrFb/RES8JslTP01BJOo5oDUliQLwpAhlGSml1i8r9Qew2WzWa5VQ1COQEmrAN7PuEOAAtCCJNcZaLCbPaflcp1mmBUkKAYqCgZkgdjNeNOUO+7IY7++AKE38HcwImEdCE3ZzPFjRwzwCyDABRgA5Cc2TFpHn4t676JvcCxBCnI0xkjHnUxonJaRAwICCbMgAnC2tm4AQphABMpUzdgvAVbYE4Sq0CflE1CgOwDUNG/AF8AwIUSsGrNu1bYsxlxNgGeg6D6Lek1RuDsfDKaqwnluECXglU7iqeOvfezabpgHAJw0+eOlBVVHZ88cwDOyj067iVBR8F6aQ+H/2PI6wP79Op3EcrfUVcQlpodQ0qPMixPeEM1OQjHtFiOs9tZdviYhsXX61cZT1654WldsS94JnD8DGWdeU6n7o+16nF7xm+odQj64g5v+dan08as1AyxLg/mrfWtw2ljv9C6KZH+oGMAtzAAAAAElFTkSuQmCC","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYnYxNnr3+qtZp3/+/z8/Pzv2+S1iJ7/0e3pnsfOe7P/6Pf4weH/9/zJi7v/zbzfu8n/sZ3ztdikc8eKMH6PT3pLHUVdHpz7+/v/6dvrx97Y2Oa4UeD7zP+hT5T19f/9uP//0cryn432wbbuttj/pfzv1sDRm4PFuvwpEBLxz/3avfvy6u7o4eXW0NMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACr2L9mAAAAMHRSTlMA///////////////////////////////////////////////////////////////Kz59dAAABjUlEQVR42r2TW3fbIBCEvUJCAQGrBiuK5Sip1aq31O3//3eZxSh2dHJ5yzxwpDMfMLvAZvM5IvrAL4r3CVJKgLJ8E6gqKstSvwtoqESYRWugIKrrK6xjsuiyBAGUIFcagLUvCapUUVUqIToBTQPfOTqvr6pKBkXwnXPeuRWQpSj5TgYTXiEUJX8BzBpAhoB5Ichs4y5yotNJ8BPgg1uVmnvjxAJg4XsBnlNwrWs20gGpwbbWnwATMsG6/sLe2Gu0yEcBfITNvHR8y5D3XSeAbVsQETnZcd5iS+D9Td/3XhZIAIphl4nkG9vd7m6ttQOUgf0F4GNzN96P4nZdNzQRpTLvA2cAUx6+Hg4H8bHTTZRSOfAJ2FBs0IZpgv3t+zBM04S0MXLY8xKS9iHQw1kxxEhmIbZaJ4Dmvi1+/PzVIj7+0Oq8xfa3/iOtnvvHv5JywEw3y72ipQo6Ho///oNpr1u5ODgXJzePltNU42EcR1U84hO+7DfP1p6PW6ndTikBUGN/CnR59dev4cWzeAKydB4whOOhqQAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYnYxNnr3+r/+/ytZp38/Py1iJ7/0e3pnsf/6PfOe7P4weH/9/zJi7vfu8nv2+T/zbz/sZ3ztdikc8eKMH6PT3pLHUVdHpz7+/v/6dvrx97Y2Oa4UeD7zP/19f/9uP//0cryn432wbahT5QpEBLuttj/pfzv1sDRm4PFuvzy6u7o4eXW0NPxz/3avfvj2f4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABP829cAAAAMXRSTlMA////////////////////////////////////////////////////////////////6hDi1gAAAY1JREFUeNqNkwFzgjAMhQ2ltYWmihVRGBtu0226uf3/X7ekUsWdp3t3cBzv62sSymj0HwHc8ZPkNgFC3AHSlAEpbwFSSnULSAAUAVdDABgQhIxHSkKv4XKRpKkIyFhJ3QuG+SJN+SZASaO1MQxkMAB6RSDPcwKuEAKkJSOzWaY1nokIUA28kFy+cBiRHAXIrzHc6RoU2ndG3hm46MRNlHIU3wMWj/65EzdVEwI0UnkEcJv2gnBqGoAwAWsKY3sATxEkq82MAOsZsJ7KcC5OfA680palCQEFEQHIXOyC4+yiqirLAQGgZlzWEyFAm3K5WhpjapKxhjpxDZ4B6/OH9rFltyzLOg9AJAgwNKenruvYp50W3tAoHLo+Ajw0iLAm+/mlrtfrtUHtvcPGxS4C8BpF1aH3oCMxV2rD32K7rYrk7f3DITYZUGFw3GK+2232+/3nF1SHb64yABlPFY4BPwBt17YthRSzQqQOOY7nDvE8CLFaCSGSAz2mwoWKiDgdqQFQsQIwPPoAf/6GofkLii4d8jaFbKEAAAAASUVORK5CYII=","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYnYxNnr3+r/+/ytZp38/Py1iJ7v2+T/0e3pnsf/6PfOe7P/9/z4weHJi7vfu8n/zbzztdj/sZ2kc8eKMH6PT3pLHUVdHpz7+/v/6dvrx97FuvzY2Oa4UeD7zP/j2f79uP//0cryn432wbahT5QpEBLuttj/pfzv1sDRm4Py6u7o4eXW0NPxz/3avfu5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABfC2uQAAAAMXRSTlMA////////////////////////////////////////////////////////////////6hDi1gAAAaRJREFUeNqFk2tXgzAMhhdaKmlpM3AMdxG3eZk6nf7/X2cSxmFeznw/5HCah+RNCpMJC2ByUZBllwkw5h/AWgHy/DKQu0tABuAY+LMIgACGkavJX0XAmsxao0jhcjjpW31jrQQDLsdBIwJ2kAAe0XsOGMJvwkBeClCWJWIciQFgDyEFlgSM8axE1gsCSl6jlEA4G1QU+K0gISqFI0DTaUEYBgAVwBGgqSscA5xSQI0IcHJBVLiCSCbrUzIlJglRCdL35UAXkHzlUw8MCyUW1gn9NQOp9hUTqeYmRL2HGTBdp9Q0kuC8ApGBQCPg07xtW15z1QNeASVmjgE+aW4WN8uTSh+lxSpGJmZrwJL93HZ3nSSbpmFA5iQmBNhADczCdruVPHea1+IKKFLUHuAV2HH6/mG53O123scakOJKXbIJzy0eR7G7CDwz9R6cc09yWft9W2XPL68Vn6+CbA1IPa7d0+FweHuH9vghLiW/D3t/uq7ZZg3Qbbuu4yLVdWUsRS2nJfo9ZcYsFsaY7MiP1nyqZSFg+KJGoBUpcP7tA/z4G87/iy9PTCGq1/igVgAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYnYxNnr3+qtZp3/+/z8/Pzv2+S1iJ7/0e3pnsf/9/z/6PfOe7P4weHJi7ukc8fztdj/zbzs5v//sZ2KMH7rx97FuvyPT3pLHUXj2f5dHpz7+/v/6du4UeD7zP/19f/9uP+hT5T/0cryn432wbYpEBLy6u7o4eXW0NPxz/3avfvutti5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADXWuefAAAALnRSTlMA////////////////////////////////////////////////////////////UpfwUgAAAZ5JREFUeNqN0g1bozAMAGBCabFp1wLKKjrQiTrP2/3/v3dJCs6Pc2eerS3kJf2AovhJAPwnX5bnBSgFRVWdAVpDZarvDQNDwJwBJUB98Q0AYKCI/BuAVqXWSkgFb/GhvtKaGwWVfYsTAb2GAkS0FqV1/qtQsNkI4M6dxApoDTZ473NDJU6izAGO7zppveXfIuKycMoJ8ALySplEU9cmWnrE0Z8r+BV4J6Cu6xj50kvKhzVPJfIU9HyQ69xiHhOKeQ0NPd5yjvdvA3bIF8ERiEyaS2AQLF4RCC12JEJoGXgXi8YwoFvY93yIlBeAPMWWQUpgkTZ0PQwDJbu+7ztyToBMcQMtbJ2D293tOI7EhusN8kbavIaiARQw3U0ERur6DUqeTi4ugOJ+v98zoO6+pXfRUt08hTGQAB/mmbKPT+M4z3OkE23B5l2mlMwzl3hYI1LtrQfMJ9ncpPR8OBxefsHw+pvnoM257dEfcTnrJgFM+2maqEh31SkdHb/f4xGXEvQ9KLXbKaXKVxpq9SfKplhA8RkMEgLefdtfP/Z3w79sOyEpUXMmYgAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYnYxNnr3+qtZp3/+/z8/Pzv2+S1iJ7/0e3pnsf/6PfOe7P/9/z4weHJi7vztdj/zbykc8f/sZ2KMH7rx97Fuvzs5v+PT3pLHUXj2f5dHpz7+/v/6dvY2Oa4UeD7zP/9uP/19f//0cr2uaj5z8OhT5QpEBLuttjxz/3avfvy6u7o4eXW0NO5mcPUvtUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABVEMz4AAAAMHRSTlMA///////////////////////////////////////////////////////////////Kz59dAAABo0lEQVR42q2S7XabMAyGIwymlpENFFhYk7IsbZcs+7j/u9srQ5Ock2X7U52DDOix9Er2avUhRvSfeJb9myBjAOT5faAoaJXb/C6jQG4B2PtARmTLh78DRAoYIKXN6d2ut5usKExCcne2C0IaLdQZypmdY1bvPV2AxQxVVQKqyjmRW8KQCx6mDsQNAA3460XUaw1Hl0knI5EEeNEUPilNTFw683LJ4FMrXhSIpS1t1JyCB0B4j7u5SLS2jDFtSBo9p3DAE2cNEftr/db+XeCG9SMAizPRRgWC40cAoeYGRAi1APBKtJawOQTuOh0ilu4M9CDa4RMhzmE9jmPTNPDjWnkt0QuAzwO5Cpm7p83TFoalq5hFRSYR7UB1hTE8T18mBbA8V6mTOkpS2RJTL0K73U4BLF9rDdfUawkVOQN7RF9et9v9fo+Gpaa5RDsMlhLwdrYYMVHieZIQOdhvehaH8fhda2whXnp/4GXWEEmn0+nHTzDNY4ObFUWP7sBLChy3mXbTNJnsiNfC/PqdKh5A0HIfjNlsjFFgTJaAq7tNN5f96vUPfsMhDrwAiZkAAAAASUVORK5CYII=","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYmtZp3YxNn8/Pzr3+r/+/zv2+S1iJ7fu8n/0e3pnsf/6PfOe7P4weH/9/zJi7v/zbzztdj/sZ2kc8eKMH6PT3pLHUXrx97FuvxdHpz7+/v/6dvj2f7Y2Oa4UeD7zP+hT5T19f/9uP//0crxz/3avfvutti5mcMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACTGpGiAAAAKXRSTlMA/////////////////////////////////////////////////////0LHzqgAAAGKSURBVHjazZLrkoIwDIUNtLg20FYE8bqsiuu+/xPuSQrqOOP+3syQMs3HSXrobPZPgkhylr2t5zmIzLwHrKUsMwDeiFBRkDFm/jEzfwCLxWI+NxmN8QrkBA3U3RRPCHAAVpGMnWNGcmVJ989tXhRWkaxSoKoEmAiSaiHJUumxr8mF8ASMYUm+Q3EE3CthCbslHmT0cK8AZkiAU0BPQpPTGhREPAQ/1l0ZFIhx9MY5nbGUUzqvEioQYVDUDTXA85J9AmJMQ0SEq73jFQBf8xKEr9EmloloIA7At60UuE1rEECJxgjAft11HWxG7tbeswCbTQDRbEmV291+d0BgaSsO0iIm4Eiu8nX12X/1AmD5rFhOGkMM2oPqqubT+XK5CIDlXMtUFMMmpiHx//g0DIcUwzAwh5pEQlsYk4w63QPjB8KZKeqMW0MYNwTqrt8qgdk25Y1HK5vjlu6xXC1xL8R7ADx63VBu+0vf9za/4rWwPwQ9uoGY/ndu7X5vrQBiU6fA89V+tHhs3O/0LxYRIEDvrAHVAAAAAElFTkSuQmCC","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYnYxNnr3+qtZp3/+/z8/Pzv2+S1iJ7/0e3pnsfOe7P/6Pf4weH/9/zJi7v/zbzfu8n/sZ3ztdikc8eKMH6PT3pLHUVdHpz7+/v/6dvrx97Y2Oa4UeD7zP+hT5T19f/9uP//0cruttj/pfzv1sDRm4PFuvwpEBLxz/3avfvy6u7o4eXW0NMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABCWAm6AAAALnRSTlMA////////////////////////////////////////////////////////////UpfwUgAAAYdJREFUeNq9k9tWgzAQRTsEgglJBk0R24pa8F79/9/zTABbWV7ePA8JrLOTuSRZrf5HRH/4WfY7QUoJkOc/AkVBeZ7rXwEN5Uhm1hLIiMryDPuYSXRaggBKkDMNwNqvBBUqKwqVEJ2AqoLvHB33V0UhgyL4zjnv3AKYpCj5TgYTviEUJX8GzBJADgHrQpDVxp3kiU4nwU+AD25R6tQbJxYAC98L8JkFl7pkIx2QGmxt/QiYMBGsy3P2xl6gRT4K4CNs5rnja4a8bxoBbIPZR+TJjqcQawLvL9u2xVKM7aWPKIbdRCTf2OZqc2Wt3WJqRmB3AvhYXXc33RbCdF1FlMq8CzwBCHp7t9/vBcB0F6VUDjwCK4oV2tD321F93yPbGDnseE6SdiHQ7VExxEhmJtZaJ4CGts7uHx5rpI8/tHoKsX7Sz9LqoX15TTGw0g1yr2iugg6Hw9s7mPqilouDc3Fy82g+TdXtu65T2Qs+4Uu8YbD2eNxKbTZKCSB9HBM6vfrL1/DlWXwAQXkegnPFqAwAAAAASUVORK5CYII=","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAACUTYnYxNnr3+r/+/ytZp38/Py1iJ7/0e3pnsf/6PfOe7P4weH/9/zJi7vfu8nv2+T/zbz/sZ3ztdikc8eKMH6PT3pLHUVdHpz7+/v/6dvrx97Y2Oa4UeD7zP/19f/9uP//0cqhT5QpEBLuttj/pfzv1sDRm4PFuvzy6u7o4eXW0NPxz/3avfvj2f4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC/inYtAAAAL3RSTlMA/////////////////////////////////////////////////////////////3o3pygAAAGMSURBVHjajZMNc4IwDIYNpbWFpn5UREUmTrfp5vb/f96SQgV3nu69a8uRp2+TUEaj/wjgSTxJHhMgxBMgTRmQ8hEgpVSPgARAEXDXBIABQch4pCR0Gm4XSZqKgIyV1J1g6C/SlCcBShqtjWEggwHQKQJ5nhNwhxAgLQUym2VaY09EgHLgjRTlgUOLpBUgv8Yw0xgk2lVGsR64qcRNlHJk3wEW23hfiZuqCQEaKT0CuEx7Qzg1DUDogDUzYzsArxYkq82cAOsZsJ7ScC52fAG80xYFA6agtQUyF6tgO7ssy5K20lwuradiXNYRwUCbYrVeGWM2tBTWUCWuwh6wPt/WL/WGRMs2D0AkCDDUp13TNAzQsvOGWuHQdRbgoUKE/abVfr83qL13WLlYRQBeoyg79B50JBZKHfhbHI/lLHl7/3CIVQaUGLRHLE6nw/l8/vyC8vLNRwQg465Ca/ADUDd1XZPJbD4TqUO2475DvA9CrNdCiORCj6lwISMirldqAHAfywAMrz7An79hGPwF/iIeKd+Q4RsAAAAASUVORK5CYII="]},"text":{"hot":[4,9],"frames":["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/Pzv2+S1iJ7fu8mUTYn/0e3y5Lb/6PfbvprOe7P4weHJi7v/zbzztdj/sZ2kc8eKMH6PT3pLHUX/6dvrx97FuvyKK3RdG4//5+r/08nj2f6hT5T1wtG4QLj/ubP/vbmlQGrs5v//jpv/eJb/rq7uttgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlpJhhAAAAKnRSTlMA//////////////////////////////////////////////////////8nT+wUAAABk0lEQVR42n2SiXKDMAxE44Ni1bUdl1z0CEmhNPz/D3YlIC2TSXYGGayHtD5WatbqjpQedR+A9KMKUkSyxjwGjH0IGGMB3CkCAGlbPK3sXaCwZVkWhTVu0g1QcglraNYCAfBcWJZRRFgxAO/dAngpmDCBgRACkf5PcAvIGB89xIG0XgIGwjTnJXIJcv+AMqEt/vIctFC0AIpEfgZIAJqB62FxSgAxwsDo4nrcNNrzxKukyEG7qYKId4Azaq3iCMwbmiDKkdQrgJjVGkTMaJLS6LFyoHOMAKLkBdAAfPoDVFSbDXdabzCCFkCIygLAzHa32+33e8TdNijNLQ5ag6hqRyHm8Pb+8f4JYXgLiteZQDBwdDlk1ZzO5/MXhOGU2ZVLOmnp4XCAqmnbz1Ft22LvsqOkD+ISJpRTqmm6rpOngTvtsOY0esBFcN/YlK7vf7rL5dJh/uB511wSjzWI72pAvu8vPVP6MPhBTcdVHWsgXKGf9IP3YRikhFioj/XRYcluzvO7ENOFqKAb4Obu82c3arVI/QLWASNcQK7qXgAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/Pzv2+S1iJ7fu8mUTYn/0e3y5Lb/6PfbvprOe7P4weHJi7ukc8fztdj/zbzs5v//sZ3rx97FuvyKMH7j2f6PT3pLHUX/6duKK3RdG4//5+r/08mhT5T1wtG4QLj/ubP/vbmlQGruttj/jpv/eJb/rq4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADtHHe8AAAAKnRSTlMA//////////////////////////////////////////////////////8nT+wUAAABiklEQVR42n2Si1LCMBBFu0kqibF58CgKKohtgf//Qe9uWgVn6IXZTHLP7G6yrWhS9UCkih4DkJrLIEngaj0PaKMfMwC0AWBmAGNM/TQPLBb1LLBACqPtr/4Di7pGFe1+dYcAeK4hjddwjiQqb++AF9i6aRoBeFG3BADYznkXvB8DUvwR/A4RvuJTJdE7/o9E5CajY08AL0Dp1N4MCx4gzuAnwCt7M25JygqTjxTjuKlczQU5JYkBUCw9JDSY2SsQLYk3QQGIjKSVZSA4WgMImZYgQsgMeBWrZBjAEa3XUmpZAOISGwba1sLHb7tdsrZY+WYCSIlXm5uc6W232+33e8TdW0N8kVx6qJKlBgN4//j8OEBY3hsSH7ePBbANHb9Op9M3hOUrYxY5200pYYxtLR277lDUdV3Ei2bryi3btjWrFYi+749HjhG5N95Secn0KsRg+/P5Avd6vfbwBz/Q+NapBYK5nSG4iBfshmGgMUWVUms3Sgkhkp0Q0yeT7oCL7P5927zpJ1W31g+nlCOP9I7rfwAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/Pzv2+S1iJ7fu8mUTYn/0e3y5Lb/6PfbvprOe7P4weHJi7vztdj/zbykc8f/sZ3rx97Fuvzs5v/j2f7/6duKMH6PSHBLGj//08mhT5SKJme4QLj/ytH/ubP/vbmlQGruttj/jpv/eJb/rq4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADYH18iAAAAKHRSTlMA////////////////////////////////////////////////////ejy08AAAAYxJREFUeNp9kolywjAMRJFtilzXByah5Qhtc5T//8OuHFJIZ8jOxEf2WZKP1YpGrZ6KlGgJIFKLESTGoj0BWi8D2uinjADaADDPAfhm/bIAGLPZbNZG86T/AExI2z/NEACvayE0kbVyrNY6xzPgbQ1p7wvgvbVKPRAAxNbOBgdJA2IOaK2tU/jrVGklh+XHIqMVrwBOSQhXKuX7ZQlwj+DKVpzi+3UXwAkQJt+OSW4PRhaUGh0VO+CLYwnRRJtkXqhAW5JJABZHIkcBgqUdgJBoCyKEpAA4IbJhLA6BdruSa/sAVCByvWf4JMB2kvCSolIA3mu2HpE/DocP0QG9x9alyFJErjn5RP54Op3O5zPa09GXnaSoSpWZCSuay+fX5zeE7pLETlxJCimS2FPTtudRbdtiwyrxmCLXteE9MzVN13Xla2LEiTKNJ4kia2P2PXM3DD/d9XrtULyqXE+3s841kH3fwx+G6yCUilUP4BZilQXBzQ43/WDci4imF5EzIypPvoz/v+0y7UbNrV+sFiHvkhwFQAAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/Pzv2+S1iJ7fu8mUTYn/0e3y5Lb/6PfbvprOe7P4weHJi7v/zbzztdj/sZ2kc8frx97Fuvz/6dvj2f7/08mKK3ShT5SPP2RLFzmKJmf/ubP/vbmlQGr/jpv/eJb/rq7s5v/uttgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADPgc1XAAAAJnRSTlMA/////////////////////////////////////////////////zh/NaUAAAGDSURBVHjajdKBcoMgDAZgE3DCmFCmXVvnqq7z/V9xf6K7tevVW9qjFD5DAIuiIIliI4iZNwHE9vy/gTHbwNhNYIwFeJAEANO2fCrsQ1DaqqrK0hq3xh2oJIU1/iduCMBzaSUMeY9jBQjB3YCXUoSpFdS1gCshSyCMCRHj2njmW2AQPshzQVsB3l2BKiErLi2gCWjxz9+A8gp4BboT93vdCiQ5c1znMaAg6QuTZERrDKRdTaEJEg4o6YAeQKQdxQWktJSQED5HT68AMdMOImYsk8IiGgedYwSIOq+ABahorADC/KsUs1sACWhbhmj2TjO/XUVNLEukBRycr2Ouj6fTUeKE35pkp4kT6xou15m6977/OJ/PH33fv2epyiVu01Ik7o+6YTiOo3yHYSDi7CSFLmGtI0fUdeP0OV4uY9ehfHbYs0ta4x7iC+c+TtN0mYBQWxtmWo+yOexBvpp5FjAp4HYGoPWsm/1BPkixAvTSjCBa77uRcC3zIrR3/2rrwCjxZ+ob5qcfiad7pmQAAAAASUVORK5CYII=","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/PyUTYnv2+S1iJ7/0e3fu8ny5LbOe7P/6Pfbvpr4weHJi7v/zbz/sZ3ztdikc8f/6dvrx97/08mKK3ShT5SPP2RLFzmKJmf/ubP/vbmlQGr/jpv/rq7/eJbFuvzs5v/uttjj2f5LHUXr3+oAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACpUS62AAAAKHRSTlMA////////////////////////////////////////////////////ejy08AAAAX1JREFUeNrNk+lygzAMhPEhhxTXoiYHIcEkKWnf/w27AtNJk5n87nJoBn3CKyOKoiiUUsVLKf1vAGNeAcYY+wowFjIF/eoRcNY6tyJjyix6BNaQW1kASj0RAN7wCotLgKpC3nv6A7w7N7lAwgfvnwHnnMt5L7dS3xPSxaQpvwDlH2DNeK416rSW6tLf+5Ql7oCg/UOrACzDl6QAKOSDAL8uMDAOAHZAelC1CjNQ6kywdWsOpfrAFoUoQIhIMy873jAUwgyougYR4ZM95yUaAj8BQV4wAWiGfSamPAxsNjCDO+IMbO+AEKvdfr8T7RGriFaZt5ozgJL20HXH0+l07LruEKVV1jwDBcUqqrbvdynJ2fc93MbIesuLSXxi1bZtGtI5IbZRx0jlQjTWkiKlKA3DebikGvY1wRjlJZoriE+iEcAAYINKP8pcUe7iBuKzGb8y8I1C72Xylo283a44MMpCJETN4zhizeVrNiLaak2X4TLFr+fRn3+JlNJj6gc+DhzYtQNq6QAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/Pzv2+S1iJ6UTYnfu8n/0e3y5Lb/6PfbvprOe7P4weHJi7v/zbz/sZ3ztdikc8eKMH7/6dvrx96PSHBLGj//08mhT5SKJme4QLj/ytH/ubP/vbmlQGruttj/jpv/eJb/rq7Fuvzs5v/j2f5LHUUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADE4V7AAAAKXRSTlMA/////////////////////////////////////////////////////0LHzqgAAAGBSURBVHjajdINd4IgFAZguUDEnNCwWVqbH8vc//+Fey9qszrz7JYfBx7gXjBJEsGRrIQgolUAsd7/byDlGpBSqjUgFUL+NQmAVlrrTaKkmeIJbBF6o6SdwjyAF40ltJLCWiEYpOYevGods2CQZRnAUvASmoV06EhdmlpLS8FVxOCB6OXrEWw92ombKd5xLRLlJTxG49Bu4K4SALUAjsb+WyXxuAEsIT0ALtMtRfxgGMQdcGIn3ARoXsQjnBVvAC4wcAFpeD/veG54pBuB2O0gIkj9NAH3j8DxBBGgGJ9OIk6ABPZ7TuZ9j6cTqMQX9AtcyA7H47EsS9yPhyyCWQBgSHU6f5w/EXicgsBWePLTFCZkQVR1XY5R17UgG4Knws9V4IhFVVVNw/8K2VEIxs4iV8oI/Nqm+2oul8YTFalBYmZcIu97iKsxTdd1lw6IQcq7asYJhr6/qmveMugi8N9ty/s+b+Qw9EOPL3kCeAOAuB13jjAF0Sji2/OnH1sajoe+HxULHxhnpidqAAAAAElFTkSuQmCC","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/Pzv2+S1iJ7fu8mUTYn/0e3y5Lb/6PfbvprOe7P4weHJi7v/zbzztdj/sZ2kc8eKMH6PT3pLHUX/6dvrx97FuvyKK3RdG4//5+r/08nj2f6hT5T1wtG4QLj/ubP/vbmlQGrs5v//jpv/eJb/rq7uttgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlpJhhAAAAKnRSTlMA//////////////////////////////////////////////////////8nT+wUAAABlElEQVR42n2SC3eDIAyFDeCEMaDMvtyjttO5+v//4G6i3erpae85DZZ8JjdgUdCk4q5IsR4BROphBa4haa0fA9o8BLQ2AO4UAYC0KZ8KcxcoTVVVZWm0nXUDVFzCaHfRAgHwXBqWJucwMgDv7QJ4KZnQgYEQgnPqmuAWkNY+eoiDU2oJaAjbnJfIJZy9AqqEtnjLc1BCuQVQJucvgBPA/QHzZXEBJ4AYYWB2MV83TzaleEoXOSg7V6BpdgmRVhQn4HKgCXI5OnoFEDOtQMSMJilNJmoLOscIIEpeAAXAp3+AIq3X3Gq1xgpaACFqAwA7m+12u9vtELebQIpb7JUCUTfWhZjD2/vH+yeE5S0Qz5lAMHCwOWRqj6fT6QvCcszsyiaVlPSwuEBqu+5zUtd1OLtsXVJ7cQkTZInatu97+bVwpyxmTpMHfAj2G4fSD8NPfz6fe+zvPZ+aTeKxAfFdj8gPw3lgSu1HP9J8XfWhAcIVhlk/eB7HUUqIhebQHCxGtpc8Pwsx33cN3QA33z7/7ScVi9Qv3JYjZ2yyLNgAAAAASUVORK5CYII=","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/Pzv2+S1iJ7fu8mUTYn/0e3y5Lb/6PfbvprOe7P4weHJi7ukc8fztdj/zbzs5v//sZ3rx97FuvyKMH7j2f6PT3pLHUX/6duKK3RdG4//5+r/08mhT5T1wtG4QLj/ubP/vbmlQGruttj/jpv/eJb/rq4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADtHHe8AAAAKnRSTlMA//////////////////////////////////////////////////////8nT+wUAAABiklEQVR42n2Si1LCMBBFu0kqibF58CgKKohtgf//Qe9uWgVn6IXZTHLP7G6yrWhS9UCkih4DkJrLIEngaj0PaKMfMwC0AWBmAGNM/TQPLBb1LLBACqPtr/4Di7pGFe1+dYcAeK4hjddwjiQqb++AF9i6aRoBeFG3BADYznkXvB8DUvwR/A4RvuJTJdE7/o9E5CajY08AL0Dp1N4MCx4gzuAnwCt7M25JygqTjxTjuKlczQU5JYkBUCw9JDSY2SsQLYk3QQGIjKSVZSA4WgMImZYgQsgMeBWrZBjAEa3XUmpZAOISGwba1sLHb7tdsrZY+WYCSIlXm5uc6W232+33e8TdW0N8kVx6qJKlBgN4//j8OEBY3hsSH7ePBbANHb9Op9M3hOUrYxY5200pYYxtLR277lDUdV3Ei2bryi3btjWrFYi+749HjhG5N95Secn0KsRg+/P5Avd6vfbwBz/Q+NapBYK5nSG4iBfshmGgMUWVUms3Sgkhkp0Q0yeT7oCL7P5927zpJ1W31g+nlCOP9I7rfwAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/Pzv2+S1iJ7fu8mUTYn/0e3y5Lb/6PfbvprOe7P4weHJi7vztdj/zbykc8f/sZ3rx97Fuvzs5v+KMH7j2f6PT3pLHUX/6duKK3RdG4//5+r/08mhT5T1wtG4QLj/ubP/vbmlQGruttj/jpv/eJb/rq4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADEOTdeAAAAKnRSTlMA//////////////////////////////////////////////////////8nT+wUAAABkElEQVR42n2SCXPCIBCFXcC6lHKIibbaI7U59P//wb4lxonO6MsEQt7H7nIsaNLigUiNegxA6lmEEuSZewW0fg5oox8yAmgDwDwG4JvlyxPAmNVqtTSaJ90DMCFtr7pBALwuhdBE1sqeWOsc3wBvS0h7XwDvrVVqRgAQWzsbHCQNiFtAa22dwl+nSis5LM+LjFa8AjglIVyplGeH5eYRXFmKUzw7bgGcAGHybUlyvTCYUGp0VOyAN44lRBNtkrFANtCaZBCAxZHIUYBgaQMgJFqDCCEpAE6IbBiTQ6DNpqRaz4AKRK63DB/PbrcW7dALLykqBeC9ZusR+WO/3x8OB7T7D4+lS5GliFxz8on859f31w+E7tOXlaSoSpWZCTOa3+Px+Aeh+01iJ64khRRJ7Klp259RbdtiwSrxmCLXteEtMzVN13XlbWLEjjKNO4kia2O2PXM3DKfufD53KF5VrqfLXucayLbv4Q/DeRBKxaoHcAmxyILgZIeLTvjuRUTTjciZEZUnX77v73YZdqNurX99ZCL/baJyIwAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/Pzv2+S1iJ7fu8mUTYn/0e3y5Lb/6PfbvprOe7P4weHJi7v/zbzztdj/sZ2kc8eKMH7rx97FuvyPT3pLHUX/6dvj2f6KK3RdG4//5+r/08mhT5T1wtG4QLj/ubP/vbmlQGr/jpv/eJb/rq7s5v/uttgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA98gddAAAAKnRSTlMA//////////////////////////////////////////////////////8nT+wUAAABjUlEQVR42n2SjXaCMAyFTVtGu47WDvF/ogOmvP8L7iag03nkymlL+nmTpszoqtkLkRr0GoDUlIOYTO3+AVpPA9pMAlobAC9MAGDbZG8z8xLITJ7nWWa0HfUE5GxhtLvqAQHwnhmWJufQEgDe2wfgI2NCFwIUBQN3BKeAtPYBcRmcUo+Ahpzn/3kZGXD2DsgjXHFlHoPHiDc3ArfLugFOADmJvb9uAGyuVBj3EbCjgwgRqdHzygWxkBwRDYoSGCCaUxiAGIcaI+RScPQJICSagwgJaaIfiNKCTiEACLIvgGJAiNIwQIEWCy5lvsAMmoGqUiDKpRXn1Xq93mw2GNerghSniAOwta4Iqdjtv/YHCNOuID5pVFFJDpuKRPXxdDp9Q5iOiauyUVVxKBL3R3XTHNqWn6Zp0Nxk2UJSGGPJEtV12/2053Nb1yhfWZzZRqlxCeKCvrdd1507QKit8j2NrSy3SyCXsu8Z6ARQVQ+Axl6Xyy3/YDECWMUeIho/iJJlK6UGQlbPn7YEWta/rV/vtCEuGDIYhgAAAABJRU5ErkJggg==","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/PyUTYnv2+S1iJ7/0e3fu8ny5LbOe7P/6Pfbvpr4weHJi7v/zbz/sZ3ztdikc8eKMH6PT3pLHUXrx96KK3RdG4//5+r/08mhT5T1wtG4QLj/ubP/vbmlQGr/jpv/rq7/eJbFuvzs5v/uttj/6dvj2f7r3+oAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADFLSr+AAAAK3RSTlMA////////////////////////////////////////////////////////5f2bkQAAAYdJREFUeNqVk4tygjAQRc1jI5Y0S4OiVmoJPqj9/w/sDQTGx+hML5CdYU/C3WSZiVGzJxJy0HMAkq9W6Bd5lf0HoNQrQCmlXwFKQ2pGk+4Bo7Uxc1IqS6J7YAGZuQYgxAMB4A1LaDwRyHPkraUb4N2Y3gUS1ln7CBhjTMrbOGTymohV9OrzI5DdAAvGexyZxRBnZ3byOR3WBDhpr0udjhuA6wGBvIvA4GJqmLgDsQZRCDcAmUw2WJsFu0x8AHI+As4jzTzueMmQcwMgigKEh0+2nKooCbxzy2WcKpYxehTDNhF9PhOrqqpgBWO1GoD1FeB8vtl+bncQwib3KJV5LTkBWLP+2u/33xDCl4+lsuQBmJHPvaibZhdCvJumgVvvWa55NIkjFnVdhzYcAmLtpfeUjUSpNQkSgkLbHtpjKGBfEoxR+kR5AnEm6gC0AH4w03axryhVcQFxLrsqAb+YaG3c+3EjL5cTLrRyJAKi5K7r8M2xH8ooWktJx/bYx+qx9YdfIoRwn/oDtjceZxFZtP8AAAAASUVORK5CYII=","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAADAFBMVEUAAADpnsf/9/ytZp38/Pzv2+S1iJ6UTYnfu8n/0e3y5Lb/6PfbvprOe7P4weHJi7v/zbz/sZ3ztdikc8eKMH6PT3pLHUXrx96KK3RdG4//5+r/08mhT5T1wtG4QLj/ubP/vbmlQGruttj/jpv/eJb/rq7Fuvzs5v/j2f4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABIl84DAAAAKXRSTlMA/////////////////////////////////////////////////////0LHzqgAAAGDSURBVHjafZKLdsIgDIYNF5GxgqNadVbX2ll9/yfcH0qr06N/y+WQj5AEZjRq9kIkBr0GIPHOQ3LyznoDpHwHSCnVO0AqSL5yAkArrfV8pqTJegIWkJ4rabPMA/ChcYRWkqwlYsCZ/8Cn1ikKBoqiAHBP8BGaCelhcN45a8U9wVkk8UZYuT0Ci4B1wcsi9Wh3gfIRAbtxZRNwy2S6rAnwYrDnTKbrRmAIz6WZ9TdiejC5Ap6W5DMgxigC5C19AfCRAR8RRghjxUvDO/0A0HIJIgEuZAdsB7Ba8VZa8RiRTHCZSA4srauqQijoq7UnZBI24gb4WGx337s9hGFbJGAkAJCn+nA8Hn8gDIdIKEUQIbswsYhUN81+UNM0JGyMQWzCmAWumOq6blv+a0QnYjR2JEqlDOE7td1vez63QYiNMwjMDEeUfQ/iYkzbdd25A8SA46qawcG17y/qUp4Y6BIQqtOJ6z4W8nrtrz1ecgYwAwBieg8lZDZCDESaPT/9tNKyHmx/3nMfyOBkou0AAAAASUVORK5CYII="]}};
        const totalFrames = CURSOR_DATA.default.frames.length;
        const prebuiltCss = new Array(totalFrames);

        for (let i = 0; i < totalFrames; i++) {
            const dUrl = CURSOR_DATA.default.frames[i];
            const pUrl = CURSOR_DATA.pointer.frames[i];
            const tUrl = CURSOR_DATA.text.frames[i];
            const img1 = new Image(); img1.src = dUrl;
            const img2 = new Image(); img2.src = pUrl;
            const img3 = new Image(); img3.src = tUrl;
            prebuiltCss[i] =
                'html,body{cursor:url("' + dUrl + '") 0 0,url("./assets/css/cursor/default.cur?v=2"),default!important;}' +
                'a,a *,button,button *,select,summary,.cursor-pointer,[role="button"],[data-ws-copy],#discord-widget,#discord-widget *,.hero-secret,.close-lockscreen,.td-lock-screen,input[type="range"]{cursor:url("' + pUrl + '") 4 0,url("./assets/css/cursor/link.cur?v=2"),pointer!important;}' +
                'input:not([type="range"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]),textarea,[contenteditable="true"]{cursor:url("' + tUrl + '") 4 9,url("./assets/css/cursor/Text-Select.cur?v=2"),text!important;}';
        }

        const styleEl = document.createElement('style');
        styleEl.id = 'elysia-animated-cursor';
        styleEl.textContent = prebuiltCss[0];
        document.head.appendChild(styleEl);

        let frame = 0;
        let scrollingUntil = 0;
        window.addEventListener('scroll', () => {
            scrollingUntil = performance.now() + 140;
        }, { passive: true });

        window.setInterval(() => {
            if (document.hidden || performance.now() < scrollingUntil) return;
            frame = (frame + 1) % totalFrames;
            styleEl.textContent = prebuiltCss[frame];
        }, 85);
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
