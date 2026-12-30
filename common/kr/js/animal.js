/* 한국 동물보육원 연합회 메인 */
$(function () {
  const pad = (n) => String(n).padStart(2, "0");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isPc = () => window.matchMedia("(min-width: 1025px)").matches;

  gsap.registerPlugin(ScrollTrigger);

  /* [ header ] */
  const $body = $("body");
  const $nav = $(".nav");
  const $gnb = $nav.find("> ul > li");

  const syncExpanded = () => $gnb.each(function () {
    $(this).children(".btn-dep1").attr("aria-expanded", $(this).is(".on, .open"));
  });
  $gnb.on("mouseenter focusin", function () {
    if (!isPc()) return;
    $nav.addClass("on");
    $(this).addClass("on").siblings().removeClass("on");
    syncExpanded();
  });
  const closeGnb = () => {
    $nav.removeClass("on");
    $gnb.removeClass("on");
    syncExpanded();
  };
  $(".header").on("mouseleave", closeGnb);
  $nav.on("focusout", (e) => {
    if (isPc() && !$nav[0].contains(e.relatedTarget)) closeGnb();
  });

  const toggleMenu = (open) => {
    $body.toggleClass("menu-open", open);
    $(".btn-m").attr("aria-expanded", open).find(".blind").text(open ? "전체메뉴 닫기" : "전체메뉴 열기");
    if (!open) $gnb.removeClass("open");
    syncExpanded();
  };
  $(".btn-m").on("click", () => toggleMenu(!$body.hasClass("menu-open")));
  /* 터치 기기의 PC 메뉴 : 첫 터치는 하위 메뉴 열기, 두 번째 터치는 이동 */
  let touchFirst = false;
  $(".btn-dep1").on("touchstart", function () {
    touchFirst = isPc() && !$(this).parent().hasClass("on");
  });
  $(".btn-dep1").on("click", function (e) {
    if (isPc()) {
      if (touchFirst) e.preventDefault();
      touchFirst = false;
      return;
    }
    e.preventDefault();
    $(this).parent().toggleClass("open").siblings().removeClass("open");
    syncExpanded();
  });
  $(document).on("touchstart", (e) => {
    if (isPc() && !$(e.target).closest(".header").length) closeGnb();
  });
  syncExpanded();
  $(document).on("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeGnb();
    toggleMenu(false);
  });

  let lastY = window.scrollY;
  $(window).on("scroll", () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) < 5) return;
    $(".header").toggleClass("down", y > lastY && y > 200);
    if (y > lastY) closeGnb();
    lastY = y;
  });

  /* [ 탭 선택 표시 ] */
  const activeTab = ($btn) => $btn.addClass("active").attr("aria-pressed", true).siblings().removeClass("active").attr("aria-pressed", false);
  $(".tabs .active").each(function () {
    activeTab($(this));
  });

  /* [ 자동재생 버튼 ] */
  const playStop = ($btn, swiper, onChange) => {
    let paused = reduce;
    const apply = () => {
      paused ? swiper.autoplay.stop() : swiper.autoplay.start();
      $btn.toggleClass("paused", paused).find(".blind").text(paused ? "슬라이드 재생" : "슬라이드 정지");
      if (onChange) onChange(paused);
    };
    $btn.on("click", () => {
      paused = !paused;
      apply();
    });
    apply();
  };

  /* [ 메인 비주얼 ] */
  const $visual = $(".main-visual");
  const DELAY = 5000;
  let barTween = null;
  let visualPaused = false;

  const runBar = () => {
    if (barTween) barTween.kill();
    gsap.set(".main-visual .bar em", {scaleX: 0});
    if (!visualPaused) barTween = gsap.to(".main-visual .bar em", {scaleX: 1, duration: DELAY / 1000, ease: "none"});
  };
  const visualChange = (sw) => {
    $visual.find(".num1").text(pad(sw.realIndex + 1));
    $visual.toggleClass("on-dark", $(sw.slides[sw.activeIndex]).hasClass("dark"));
    runBar();
  };
  const visualSwiper = new Swiper(".main-visual .swiper", {
    effect: "fade",
    fadeEffect: {crossFade: true},
    loop: true,
    speed: 750,
    autoplay: {delay: DELAY, disableOnInteraction: false},
    on: {init: visualChange, slideChange: visualChange},
  });
  playStop($visual.find(".play-stop"), visualSwiper, (paused) => {
    visualPaused = paused;
    runBar();
  });

  /* [ 활동소식 · 입양 동물 ] */
  $(".main-practice .slider").each(function () {
    new Swiper($(this).find(".swiper")[0], {
      slidesPerView: 1.7,
      spaceBetween: 16,
      pagination: {el: $(this).find(".swiper-pagination")[0], type: "progressbar"},
      navigation: {prevEl: $(this).find(".btn-prev")[0], nextEl: $(this).find(".btn-next")[0]},
      breakpoints: {601: {slidesPerView: 3, spaceBetween: 20}, 1025: {slidesPerView: 4, spaceBetween: 20}},
    });
  });
  $(".main-practice .tabs button").on("click", function () {
    activeTab($(this));
    $(".main-practice .slider").removeClass("active").eq($(this).index()).addClass("active");
    $("#moreLink").attr("href", $(this).data("url")).find("span").text($(this).data("text"));
  });

  /* [ 주요 서비스 ] */
  const $miracle = $(".main-miracle");
  const $miracleTabs = $miracle.find(".tabs button");
  const miracleSwiper = new Swiper(".main-miracle .swiper", {
    slidesPerView: "auto",
    spaceBetween: 20,
    loop: true,
    loopedSlides: 6,
    speed: 600,
    autoplay: {delay: 4000, disableOnInteraction: false},
    navigation: {prevEl: ".main-miracle .btn-prev", nextEl: ".main-miracle .btn-next"},
    breakpoints: {1025: {spaceBetween: 48}},
    on: {
      slideChange(sw) {
        const $tab = $miracleTabs.eq(sw.realIndex);
        activeTab($tab);
        const wrap = $tab.parent()[0];
        $miracle.find(".current").text(pad(sw.realIndex + 1));
        if (!isPc()) wrap.scrollTo({left: $tab[0].offsetLeft - wrap.offsetLeft - 16, behavior: "smooth"});
      },
    },
  });
  $miracleTabs.on("click", function () {
    miracleSwiper.slideToLoop($(this).index());
  });
  playStop($miracle.find(".play-stop"), miracleSwiper);

  $miracle.find(".swiper-wrapper")
    .on("mousemove", (e) => gsap.to(".pointer", {x: e.clientX, y: e.clientY, duration: 0.3}))
    .on("mouseenter", () => $(".pointer").addClass("on"))
    .on("mouseleave", () => $(".pointer").removeClass("on"));

  /* [ 함께하는 방법 : 스크롤에 따라 카드가 원을 그리며 회전 ] */
  const $cercle = $(".cercle").first().addClass("active").end();
  const LAST = $cercle.length - 1;
  const touchMedia = gsap.matchMedia();
  touchMedia.add("(min-width: 769px)", () => {
    ScrollTrigger.create({
      trigger: ".touch-wrap",
      start: "top top",
      end: "bottom+=300% bottom",
      pin: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        const progress = Math.max(0, (self.progress - 0.1) / 0.9);
        gsap.to(".cercle-in", {rotation: -15 * LAST * progress, duration: 0.5, overwrite: true});
        $cercle.removeClass("active").eq(Math.round(progress * LAST)).addClass("active");
      },
    });
    return () => {
      gsap.killTweensOf(".cercle-in");
      gsap.set(".cercle-in", {clearProps: "transform"});
    };
  });
  touchMedia.add("(max-width: 768px)", () => {
    const touchSwiper = new Swiper(".cercle-box", {
      slidesPerView: 1.3,
      centeredSlides: true,
      spaceBetween: 30,
      speed: 1000,
      breakpoints: {440: {slidesPerView: 2.5, spaceBetween: 50}},
    });
    return () => touchSwiper.destroy(true, true);
  });

  /* [ 지부 시설 ] */
  $(".main-branch .tabs button").on("click", function () {
    activeTab($(this));
    $(".branch-box .box").removeClass("active").eq($(this).index()).addClass("active");
  });

  /* [ 스크롤 등장, 숫자 카운트 ] */
  const once = (selector, fn, threshold) => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        fn(en.target);
      });
    }, {threshold});
    document.querySelectorAll(selector).forEach((el) => io.observe(el));
  };
  once(".motion", (el) => el.classList.add("active"), 0.1);
  if (!reduce) {
    once(".num[data-num]", (el) => {
      const count = {v: 0};
      gsap.to(count, {v: +el.dataset.num, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(count.v))});
    }, 0.5);
  }

  /* [ quick menu ] */
  $(".btn-top, .go-top").on("click", (e) => {
    e.preventDefault();
    window.scrollTo({top: 0, behavior: reduce ? "auto" : "smooth"});
  });

  $(window).on("load", () => ScrollTrigger.refresh());
});
