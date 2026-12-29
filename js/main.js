/* =========================================================
   FLASEEK Main (PC)
   1. 헤더 고정 시 그림자
   2. 히어로 슬라이더 (Swiper)
   3. 베스트 탭 필터
   4. 체형별 후기 키 칩
   5. 혜택 띠 무한 흐름
   6. AOS
   ========================================================= */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. 헤더 고정 시 그림자 ---------- */
  const header = document.getElementById('header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-stuck', header.getBoundingClientRect().top <= 0 && window.scrollY > 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 검색: 데모이므로 페이지 이동 막기 */
  const searchForm = document.getElementById('searchForm');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => e.preventDefault());
  }

  /* 모바일 검색창 펼침: 헤더 검색 아이콘 + 하단 내비 검색 버튼이 같은 검색창을 연다 */
  const searchToggles = ['searchToggle', 'bottomSearch']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const searchInput = document.getElementById('searchInput');
  const headerToggle = document.getElementById('searchToggle');

  if (header && searchToggles.length) {
    const setSearchOpen = (open) => {
      header.classList.toggle('is-search-open', open);
      searchToggles.forEach((btn) => btn.setAttribute('aria-expanded', String(open)));
      if (headerToggle) headerToggle.setAttribute('aria-label', open ? '검색창 닫기' : '검색창 열기');
      if (open && searchInput) searchInput.focus();
    };

    searchToggles.forEach((btn) => {
      btn.addEventListener('click', () => {
        setSearchOpen(!header.classList.contains('is-search-open'));
      });
    });

    // Esc로 닫고 헤더 검색 아이콘으로 포커스 되돌리기
    header.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && header.classList.contains('is-search-open')) {
        setSearchOpen(false);
        if (headerToggle) headerToggle.focus();
      }
    });
  }

  /* 카테고리 메뉴(1023px 이하 가로 스크롤): 더 넘길 메뉴가 있으면 오른쪽 그라데이션 표시 */
  const gnb = document.querySelector('.gnb');
  const gnbList = gnb && gnb.querySelector('.gnb__list');
  if (gnbList) {
    const updateGnbFade = () => {
      const max = gnbList.scrollWidth - gnbList.clientWidth;
      gnb.classList.toggle('has-more', gnbList.scrollLeft < max - 1);
    };
    gnbList.addEventListener('scroll', updateGnbFade, { passive: true });
    window.addEventListener('resize', updateGnbFade);
    // 웹폰트 적용 후 메뉴 폭이 바뀌므로 한 번 더 계산
    if (document.fonts) document.fonts.ready.then(updateGnbFade);
    updateGnbFade();
  }

  /* 모바일 SET 특가 가로 스크롤: 좌우 화살표로 카드 1장씩 이동, 끝에 닿으면 해당 화살표 숨김 */
  const setCards = document.getElementById('setSaleCards');
  const setPrev = document.querySelector('.set-sale__prev');
  const setNext = document.querySelector('.set-sale__next');

  if (setCards && setPrev && setNext) {
    const updateSetArrows = () => {
      const max = setCards.scrollWidth - setCards.clientWidth;
      setPrev.setAttribute('aria-disabled', String(setCards.scrollLeft <= 1));
      setNext.setAttribute('aria-disabled', String(setCards.scrollLeft >= max - 1));
    };

    const scrollSetCards = (dir) => {
      const card = setCards.querySelector('.card');
      if (!card) return;
      const gap = parseFloat(getComputedStyle(setCards).columnGap) || 0;
      setCards.scrollBy({
        left: dir * (card.offsetWidth + gap),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    };

    setPrev.addEventListener('click', () => {
      if (setPrev.getAttribute('aria-disabled') !== 'true') scrollSetCards(-1);
    });
    setNext.addEventListener('click', () => {
      if (setNext.getAttribute('aria-disabled') !== 'true') scrollSetCards(1);
    });
    setCards.addEventListener('scroll', updateSetArrows, { passive: true });
    window.addEventListener('resize', updateSetArrows);
    updateSetArrows();
  }

  /* ---------- 2. 히어로 슬라이더 ---------- */
  if (window.Swiper && document.querySelector('.hero')) {
    // 안 보이는 슬라이드의 링크에 Tab 포커스가 가지 않게 함
    const syncInert = (swiper) => {
      swiper.slides.forEach((slide, i) => { slide.inert = i !== swiper.activeIndex; });
    };

    const hero = new Swiper('.hero', {
      on: { init: syncInert, slideChange: syncInert },
      effect: 'fade',
      fadeEffect: { crossFade: true },
      speed: 700,
      rewind: true, // 3장이라 loop 대신 rewind 사용 (끝 → 처음으로 자연스럽게)
      autoplay: prefersReducedMotion
        ? false
        : { delay: 4000, disableOnInteraction: false }, // 마우스를 올려두거나 버튼을 눌러도 계속 넘어감
      navigation: {
        prevEl: '.hero__prev',
        nextEl: '.hero__next',
      },
      pagination: {
        el: '.hero__pagination',
        type: 'fraction', // "1 / 3"
      },
      keyboard: { enabled: true, onlyInViewport: true },
      a11y: {
        prevSlideMessage: '이전 슬라이드',
        nextSlideMessage: '다음 슬라이드',
        firstSlideMessage: '첫 번째 슬라이드',
        lastSlideMessage: '마지막 슬라이드',
        slideLabelMessage: '{{index}} / {{slidesLength}}',
        containerRoleDescriptionMessage: 'carousel',
        itemRoleDescriptionMessage: 'slide',
      },
    });

    // 키보드로 슬라이더 안에 있는 동안은 자동 넘김을 멈춤
    if (!prefersReducedMotion) {
      hero.el.addEventListener('focusin', (e) => {
        if (e.target.matches(':focus-visible')) hero.autoplay.stop();
      });
      hero.el.addEventListener('focusout', (e) => {
        if (!hero.el.contains(e.relatedTarget) && !hero.autoplay.running) hero.autoplay.start();
      });
    }
  }

  /* ---------- 3. 베스트 탭 필터 ----------
     - 전체: SET 전용 카드(data-category="set")와 분류 탭 전용 카드(data-tab-only)를 제외한 기본 6개
     - 그 외: data-category에 해당 값이 있는 카드만 */
  const tabList = document.querySelector('.best .tabs');
  const panel = document.getElementById('bestPanel');

  if (tabList && panel) {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
    const cards = Array.from(panel.querySelectorAll('[data-category]'));

    const filterCards = (filter) => {
      cards.forEach((card) => {
        const categories = card.dataset.category.split(' ');
        const visible = filter === 'all'
          ? !categories.includes('set') && !('tabOnly' in card.dataset)
          : categories.includes(filter);
        card.hidden = !visible;
      });
    };

    const selectTab = (tab, { focus = false } = {}) => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', tab.id);
      filterCards(tab.dataset.filter);
      if (focus) tab.focus();
      if (window.AOS) window.AOS.refresh();
    };

    tabList.addEventListener('click', (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (tab) selectTab(tab);
    });

    // 좌우 화살표 / Home / End 키로 탭 이동
    tabList.addEventListener('keydown', (e) => {
      const current = tabs.indexOf(document.activeElement);
      if (current < 0) return;
      let next = null;
      if (e.key === 'ArrowRight') next = tabs[(current + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(current - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        selectTab(next, { focus: true });
      }
    });
  }

  /* ---------- 4. 체형별 후기 키 칩 (선택한 키대의 후기만 표시) ---------- */
  const chipGroup = document.querySelector('.review__chips');
  if (chipGroup) {
    chipGroup.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      chipGroup.querySelectorAll('.chip').forEach((c) => {
        c.setAttribute('aria-pressed', String(c === chip));
      });
      document.querySelectorAll('.review__cards > li').forEach((card) => {
        card.hidden = card.dataset.height !== chip.dataset.height;
      });
    });
  }

  /* ---------- 5. 혜택 띠 무한 흐름 ----------
     화면보다 넓어질 때까지 목록을 복제한 뒤, 같은 묶음을 한 번 더 이어 붙여
     -50% 이동 시 끊김 없이 반복되게 한다. 복제본은 스크린리더에서 숨김. */
  const benefit = document.querySelector('.benefit');
  const startMarquee = () => {
    const track = benefit.querySelector('.benefit__track');
    const source = track.querySelector('.benefit__list');

    const cloneList = () => {
      const clone = source.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    };

    // 절반(한 묶음)이 넓은 화면(최대 2560px)도 덮도록 채우기
    const minHalfWidth = Math.max(window.screen.width, 2560);
    let lists = 1;
    while (source.offsetWidth * lists < minHalfWidth && lists < 20) {
      cloneList();
      lists += 1;
    }
    // 같은 묶음을 한 번 더 → 트랙 = [묶음][묶음]
    for (let i = 0; i < lists; i += 1) cloneList();

    // 흐르는 속도를 폭과 무관하게 일정하게 (초당 약 60px)
    const duration = (source.offsetWidth * lists) / 60;
    track.style.animationDuration = `${duration}s`;
    benefit.classList.add('is-running');
  };

  if (benefit && !prefersReducedMotion) {
    // 웹폰트 적용 후 폭을 재야 복제 개수·속도가 정확함
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(startMarquee);
  }

  /* ---------- 6. AOS ---------- */
  if (window.AOS) {
    window.AOS.init({
      duration: 600,
      easing: 'ease-out',
      once: true,
      offset: 60,
      disable: prefersReducedMotion,
    });
  }
})();
