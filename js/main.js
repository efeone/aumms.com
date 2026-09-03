/* ==========================================================================
   AuMMS — site behaviour
   Navigation, scroll-spy, reveals, copyable install commands, FAQ accordion.
   ========================================================================== */

(function () {
	"use strict";

	var MOBILE_BREAKPOINT = 900;
	var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	/* --- Nav: dark over the hero, light over the body --------------------- */

	var nav = document.getElementById("nav");
	var hero = document.getElementById("home");

	function syncNavTheme() {
		// Switch once the hero has all but scrolled past the sticky bar.
		var threshold = hero ? hero.offsetHeight - nav.offsetHeight : 80;
		nav.classList.toggle("is-scrolled", window.scrollY > threshold);
	}

	/* --- Nav: mobile menu -------------------------------------------------- */

	var toggle = document.getElementById("navToggle");
	var links = document.getElementById("navLinks");

	function closeMenu() {
		links.classList.remove("is-open");
		toggle.setAttribute("aria-expanded", "false");
	}

	toggle.addEventListener("click", function () {
		var isOpen = links.classList.toggle("is-open");
		toggle.setAttribute("aria-expanded", String(isOpen));
	});

	links.addEventListener("click", function (event) {
		if (event.target.closest("a")) {
			closeMenu();
		}
	});

	document.addEventListener("keydown", function (event) {
		if (event.key === "Escape" && links.classList.contains("is-open")) {
			closeMenu();
			toggle.focus();
		}
	});

	// Leaving mobile width with the menu open would strand the open state.
	window.addEventListener("resize", function () {
		if (window.innerWidth > MOBILE_BREAKPOINT) {
			closeMenu();
		}
	});

	/* --- Nav: scroll-spy --------------------------------------------------- */

	var navLinks = Array.prototype.slice.call(links.querySelectorAll(".nav__link"));
	var sections = navLinks
		.map(function (link) {
			return document.querySelector(link.getAttribute("href"));
		})
		.filter(Boolean);

	function syncActiveLink() {
		// The section whose top has most recently passed under the nav wins.
		var marker = window.scrollY + nav.offsetHeight + 24;
		var activeIndex = -1;

		sections.forEach(function (section, index) {
			if (section.offsetTop <= marker) {
				activeIndex = index;
			}
		});

		// Snap to the last link once the page is scrolled to the bottom, since
		// a short final section may never reach the marker on its own.
		var atBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 2;
		if (atBottom) {
			activeIndex = sections.length - 1;
		}

		navLinks.forEach(function (link, index) {
			link.classList.toggle("is-active", index === activeIndex);
		});
	}

	/* --- Scroll listener (rAF-throttled) ----------------------------------- */

	var ticking = false;

	function onScroll() {
		if (ticking) {
			return;
		}
		ticking = true;
		window.requestAnimationFrame(function () {
			syncNavTheme();
			syncActiveLink();
			ticking = false;
		});
	}

	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", onScroll);
	syncNavTheme();
	syncActiveLink();

	/* --- Reveal on scroll --------------------------------------------------- */

	var revealables = document.querySelectorAll(".reveal");

	if (prefersReducedMotion || !("IntersectionObserver" in window)) {
		revealables.forEach(function (el) {
			el.classList.add("is-visible");
		});
	} else {
		var observer = new IntersectionObserver(
			function (entries) {
				entries.forEach(function (entry) {
					if (entry.isIntersecting) {
						entry.target.classList.add("is-visible");
						observer.unobserve(entry.target);
					}
				});
			},
			{ threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
		);

		revealables.forEach(function (el) {
			observer.observe(el);
		});
	}

	/* --- Install commands: click to copy ------------------------------------ */

	var copyHint = document.getElementById("copyHint");
	var hintTimer;

	function flashHint(message) {
		if (!copyHint) {
			return;
		}
		copyHint.textContent = message;
		clearTimeout(hintTimer);
		hintTimer = setTimeout(function () {
			copyHint.textContent = "Click a line to copy";
		}, 1800);
	}

	function copyText(text) {
		if (navigator.clipboard && window.isSecureContext) {
			return navigator.clipboard.writeText(text);
		}

		// Fallback for file:// and plain http, where the async API is unavailable.
		return new Promise(function (resolve, reject) {
			var field = document.createElement("textarea");
			field.value = text;
			field.setAttribute("readonly", "");
			field.style.position = "fixed";
			field.style.opacity = "0";
			document.body.appendChild(field);
			field.select();

			try {
				document.execCommand("copy") ? resolve() : reject();
			} catch (error) {
				reject(error);
			} finally {
				document.body.removeChild(field);
			}
		});
	}

	document.querySelectorAll(".cmd").forEach(function (cmd) {
		var copyIcon = cmd.querySelector(".cmd__copy");
		var checkIcon =
			'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
			'stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m20 6-11 11-5-5"/></svg>';
		var originalIcon = copyIcon ? copyIcon.innerHTML : "";
		var resetTimer;

		cmd.addEventListener("click", function () {
			var text = cmd.querySelector(".cmd__text").textContent.trim();

			copyText(text).then(
				function () {
					cmd.classList.add("is-copied");
					if (copyIcon) {
						copyIcon.innerHTML = checkIcon;
					}
					flashHint("Copied");

					clearTimeout(resetTimer);
					resetTimer = setTimeout(function () {
						cmd.classList.remove("is-copied");
						if (copyIcon) {
							copyIcon.innerHTML = originalIcon;
						}
					}, 1800);
				},
				function () {
					flashHint("Press ⌘C to copy");
				}
			);
		});
	});

	/* --- FAQ accordion ------------------------------------------------------ */

	document.querySelectorAll(".faq__q").forEach(function (question) {
		question.addEventListener("click", function () {
			var item = question.closest(".faq__item");
			var isOpen = item.classList.toggle("is-open");
			question.setAttribute("aria-expanded", String(isOpen));
		});
	});
})();
