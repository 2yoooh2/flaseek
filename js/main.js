(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 헤더 고정 시 그림자 ---------- */
  const header = document.getElementById('header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-stuck', header.getBoundingClientRect().top <= 0 && window.scrollY > 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 검색 ---------- */
  const searchForm = document.getElementById('searchForm');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => e.preventDefault()); // 데모이므로 이동하지 않음
  }

  // 모바일: 헤더 아이콘과 하단 내비 버튼이 같은 검색창을 여닫음
  const headerToggle = document.getElementById('searchToggle');
  const bottomToggle = document.getElementById('bottomSearch');
  const searchInput = document.getElementById('searchInput');

  if (header && headerToggle && bottomToggle && searchInput) {
    const searchToggles = [headerToggle, bottomToggle];
    const setSearchOpen = (open) => {
      header.classList.toggle('is-search-open', open);
      searchToggles.forEach((btn) => btn.setAttribute('aria-expanded', String(open)));
      headerToggle.setAttribute('aria-label', open ? '검색창 닫기' : '검색창 열기');
      if (open) searchInput.focus();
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
        headerToggle.focus();
      }
    });
  }

  /* ---------- 카테고리 메뉴: 더 넘길 메뉴가 있으면 오른쪽 그라데이션 표시 ---------- */
  const gnb = document.querySelector('.gnb');
  const gnbList = document.querySelector('.gnb__list');
  if (gnb && gnbList) {
    const updateGnbFade = () => {
      const max = gnbList.scrollWidth - gnbList.clientWidth;
      gnb.classList.toggle('has-more', gnbList.scrollLeft < max - 1);
    };
    gnbList.addEventListener('scroll', updateGnbFade, { passive: true });
    window.addEventListener('resize', updateGnbFade);
    // 웹폰트 적용 후 메뉴 폭이 바뀌므로 한 번 더 계산
    document.fonts.ready.then(updateGnbFade);
    updateGnbFade();
  }

  /* ---------- SET SALE 더보기 (접힘은 모바일 CSS에서만 적용) ---------- */
  const setGrid = document.getElementById('setSaleGrid');
  const setMore = document.getElementById('setSaleMore');
  if (setGrid && setMore) {
    setGrid.classList.add('is-collapsed');
    setMore.hidden = false;
    setMore.addEventListener('click', () => {
      setGrid.classList.remove('is-collapsed');
      setMore.setAttribute('aria-expanded', 'true');
      // 버튼이 사라지므로 새로 나온 첫 상품으로 포커스를 옮김
      setGrid.querySelector('.card:nth-child(5) a').focus({ preventScroll: true });
      setMore.hidden = true;
      if (window.AOS) window.AOS.refresh();
    });
  }

  /* ---------- 히어로 슬라이더 ---------- */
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
      rewind: true,
      autoplay: prefersReducedMotion
        ? false
        : { delay: 4000, disableOnInteraction: false },
      pagination: {
        el: '.hero__pagination',
        clickable: true,
      },
      keyboard: { enabled: true, onlyInViewport: true },
      a11y: {
        paginationBulletMessage: '{{index}}번째 슬라이드로 이동',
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

  /* ---------- 베스트 탭 필터 (data-tab-only 카드는 전체 탭에서 제외) ---------- */
  const tabList = document.querySelector('.best .tabs');
  const panel = document.getElementById('bestPanel');

  if (tabList && panel) {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
    const cards = Array.from(panel.querySelectorAll('[data-category]'));

    const filterCards = (filter) => {
      cards.forEach((card) => {
        const visible = filter === 'all'
          ? !('tabOnly' in card.dataset)
          : card.dataset.category.split(' ').includes(filter);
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

  /* ---------- 체형별 후기 필터 ---------- */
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

  /* ---------- 혜택 띠 무한 흐름 ----------
     화면보다 넓게 목록을 복제하고 같은 묶음을 한 번 더 붙여, -50% 이동 시 끊김 없이 반복 */
  const benefit = document.querySelector('.benefit');
  const startMarquee = () => {
    const track = benefit.querySelector('.benefit__track');
    const source = track.querySelector('.benefit__list');

    const cloneList = () => {
      const clone = source.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    };

    const minHalfWidth = Math.max(window.screen.width, 2560);
    let lists = 1;
    while (source.offsetWidth * lists < minHalfWidth && lists < 20) {
      cloneList();
      lists += 1;
    }
    for (let i = 0; i < lists; i += 1) cloneList();

    track.style.animationDuration = `${(source.offsetWidth * lists) / 60}s`; // 초당 60px
    benefit.classList.add('is-running');
  };

  if (benefit && !prefersReducedMotion) {
    // 웹폰트 적용 후 폭을 재야 복제 개수·속도가 정확함
    document.fonts.ready.then(startMarquee);
  }

  /* ---------- AOS ---------- */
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
