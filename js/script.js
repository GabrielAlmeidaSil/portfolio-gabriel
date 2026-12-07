/* =========================================================
   Portfólio Gabriel Almeida
   Scroll suave (Lenis) + animações no scroll (GSAP ScrollTrigger)
   ========================================================= */

const rootHtml = document.documentElement;
const header = document.querySelector(".header");
const toggleTheme = document.getElementById("toggleTheme");
const themeIcon = document.getElementById("themeIcon");
const menuToggle = document.querySelector(".menu-toggle");
const menuLinks = document.querySelectorAll("#menuNav .nav-link");
const sections = document.querySelectorAll("main section[id]");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const preloader = document.querySelector(".preloader");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
const animate = hasGsap && !reduceMotion;

let lenis = null;


/* ---------------------------------------------------------
   Tema
   o tema inicial já é aplicado pelo script no <head>
   --------------------------------------------------------- */
function updateThemeButton(theme) {
    themeIcon.className = theme === "dark" ? "bi bi-sun" : "bi bi-moon-stars";
    toggleTheme.setAttribute("aria-label", theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro");
}

function changeTheme() {
    const newTheme = rootHtml.getAttribute("data-theme") === "dark" ? "light" : "dark";

    rootHtml.setAttribute("data-theme", newTheme);
    try { localStorage.setItem("theme", newTheme); } catch (e) { }

    themeIcon.classList.remove("animate");
    void themeIcon.offsetWidth; // reinicia a animação do ícone
    themeIcon.classList.add("animate");
    setTimeout(() => updateThemeButton(newTheme), 300);
}

updateThemeButton(rootHtml.getAttribute("data-theme"));
toggleTheme.addEventListener("click", changeTheme);


/* ---------------------------------------------------------
   Menu mobile
   --------------------------------------------------------- */
function setMenu(open) {
    header.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    if (lenis) open ? lenis.stop() : lenis.start();
}

menuToggle.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
menuLinks.forEach(link => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && header.classList.contains("menu-open")) {
        setMenu(false);
        menuToggle.focus();
    }
});


/* ---------------------------------------------------------
   Cabeçalho: fundo ao rolar e esconde ao descer
   --------------------------------------------------------- */
let lastScroll = 0;

function onScrollHeader() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);

    const goingDown = y > lastScroll && y > window.innerHeight * 0.8;
    header.classList.toggle("is-hidden", goingDown && !header.classList.contains("menu-open"));
    lastScroll = y;
}

window.addEventListener("scroll", onScrollHeader, { passive: true });
onScrollHeader();

// mostra o cabeçalho quando algo dentro dele recebe foco pelo teclado
header.addEventListener("focusin", () => header.classList.remove("is-hidden"));


/* ---------------------------------------------------------
   Link ativo no menu
   --------------------------------------------------------- */
const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        menuLinks.forEach(link => {
            const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
            link.classList.toggle("active", isCurrent);
            isCurrent ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current");
        });
    });
}, { rootMargin: "-45% 0px -50% 0px" });

sections.forEach(section => sectionObserver.observe(section));


/* ---------------------------------------------------------
   Formulário de contato
   envia pro Formspree sem sair da página
   --------------------------------------------------------- */
contactForm.addEventListener("submit", async event => {
    event.preventDefault();

    const submitButton = contactForm.querySelector("button[type='submit']");
    submitButton.disabled = true;
    formStatus.className = "form-status";
    formStatus.textContent = "Enviando...";

    try {
        const response = await fetch(contactForm.action, {
            method: "POST",
            body: new FormData(contactForm),
            headers: { Accept: "application/json" }
        });

        if (!response.ok) throw new Error(response.statusText);

        contactForm.reset();
        formStatus.textContent = "Mensagem enviada! Obrigado pelo contato.";
        formStatus.classList.add("success");
    } catch (error) {
        formStatus.textContent = "Não foi possível enviar. Tente de novo ou me mande um e-mail.";
        formStatus.classList.add("error");
    } finally {
        submitButton.disabled = false;
    }
});


/* ---------------------------------------------------------
   Sem GSAP (CDN fora do ar) ou com movimento reduzido:
   mostra tudo sem animação
   --------------------------------------------------------- */
if (!animate) {
    if (preloader) preloader.remove();
} else {
    initMotion();
}


/* =========================================================
   ANIMAÇÕES
   ========================================================= */
function initMotion() {
    gsap.registerPlugin(ScrollTrigger);

    initSmoothScroll();
    splitAll();
    initCursor();

    const intro = buildIntro();
    initHeroScroll();
    initMarquee();
    initProjects();
    initReveals();
    initAbout();
    initStack();
    initContact();
    initFooter();

    // espera as fontes carregarem para medir tudo certo
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    fontsReady.then(() => {
        ScrollTrigger.refresh();
        intro.play();
    });
    window.addEventListener("load", () => ScrollTrigger.refresh());
}


/* Scroll suave com Lenis, ligado ao ScrollTrigger */
function initSmoothScroll() {
    if (typeof window.Lenis === "undefined") return;

    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // links internos (#secao) usam o scroll suave
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", event => {
            const id = link.getAttribute("href");
            const target = id === "#" ? null : document.querySelector(id);
            if (!target) return;

            event.preventDefault();
            lenis.scrollTo(target, { duration: 1.6 });
            history.replaceState(null, "", id);
        });
    });
}


/* ---------------------------------------------------------
   Divide textos em letras/palavras para animar
   o texto original fica para leitores de tela
   --------------------------------------------------------- */
function splitAll() {
    document.querySelectorAll("[data-split]").forEach(el => {
        const type = el.dataset.split;
        const text = el.textContent.trim().replace(/\s+/g, " ");
        const words = text.split(" ");

        // texto acessível (o h1 do hero já tem aria-label)
        const accessible = el.closest("[aria-label]") ? "" : `<span class="visually-hidden">${text}</span>`;

        let html = "";
        if (type === "chars") {
            html = words.map(word =>
                `<span class="split-word">${[...word].map(c => `<span class="split-char">${c}</span>`).join("")}</span>`
            ).join(" ");
        } else if (type === "words") {
            html = words.map(word =>
                `<span class="split-mask"><span class="split-word">${word}</span></span>`
            ).join(" ");
        } else {
            html = words.map(word => `<span class="split-word">${word}</span>`).join(" ");
        }

        el.innerHTML = `${accessible}<span aria-hidden="true">${html}</span>`;
    });
}


/* ---------------------------------------------------------
   Preloader + entrada do hero
   --------------------------------------------------------- */
function buildIntro() {
    const chars = document.querySelectorAll(".hero-title .split-char");
    const fades = document.querySelectorAll("[data-hero-fade]");
    const num = preloader.querySelector(".preloader-num");
    const bar = preloader.querySelector(".preloader-bar span");
    const counter = { value: 0 };

    // começa no topo (a não ser que o link tenha #secao)
    if (!location.hash) {
        if ("scrollRestoration" in history) history.scrollRestoration = "manual";
        window.scrollTo(0, 0);
    }
    if (lenis) lenis.stop();

    gsap.set(chars, { yPercent: 115 });
    gsap.set(fades, { autoAlpha: 0, y: 24 });

    const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
            preloader.remove();
            if (lenis) lenis.start();
        }
    });

    tl.to(counter, {
        value: 100,
        duration: 1.6,
        ease: "power2.inOut",
        onUpdate: () => {
            num.textContent = Math.round(counter.value);
            bar.style.transform = `scaleX(${counter.value / 100})`;
        }
    })
        .to(preloader, { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, "+=0.15")
        .to(chars, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.035 }, "-=0.45")
        .to(fades, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, "-=1");

    return tl;
}


/* Hero: as linhas do nome se separam ao rolar */
function initHeroScroll() {
    const tl = gsap.timeline({
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });

    tl.to(".hero-line-1", { xPercent: -14, ease: "none" }, 0)
        .to(".hero-line-2", { xPercent: 10, ease: "none" }, 0)
        .to(".hero-bottom, .hero-meta", { y: -80, autoAlpha: 0.2, ease: "none" }, 0);
}


/* Faixa de tecnologias: anda sozinha e acelera/inverte com o scroll */
function initMarquee() {
    const track = document.querySelector(".marquee-track");
    if (!track) return;

    const wrap = gsap.utils.wrap(-50, 0);
    let x = 0;
    let direction = 1;
    let boost = 0;
    let visible = false;

    ScrollTrigger.create({
        trigger: ".marquee",
        start: "top bottom",
        end: "bottom top",
        onToggle: self => { visible = self.isActive; },
        onUpdate: self => {
            direction = self.direction;
            boost = Math.min(Math.abs(self.getVelocity()) / 2500, 0.8);
        }
    });

    gsap.ticker.add((time, deltaTime) => {
        if (!visible) return;
        boost *= 0.93;
        x = wrap(x - direction * (0.03 + boost) * (deltaTime / 16.67));
        gsap.set(track, { xPercent: x });
    });
}


/* ---------------------------------------------------------
   Projetos: scroll horizontal fixado (desktop)
   --------------------------------------------------------- */
function initProjects() {
    const section = document.querySelector(".projects");
    const pin = section.querySelector(".projects-pin");
    const track = section.querySelector(".projects-track");
    const progress = section.querySelector(".projects-progress span");
    const projects = section.querySelectorAll(".project");
    const mm = gsap.matchMedia();

    mm.add("(min-width: 900px)", () => {
        section.classList.add("is-horizontal");

        const distance = () => track.scrollWidth - window.innerWidth;

        const horizontal = gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
                trigger: pin,
                pin: true,
                scrub: 1,
                start: "top top",
                end: () => `+=${distance()}`,
                invalidateOnRefresh: true,
                anticipatePin: 1,
                onUpdate: self => gsap.set(progress, { scaleX: self.progress })
            }
        });

        projects.forEach(project => {
            const media = project.querySelector(".project-media");
            const img = media.querySelector("img");
            const info = project.querySelectorAll(".project-info > *");

            // a imagem "abre" ao entrar na tela
            gsap.fromTo(media,
                { clipPath: "inset(8% 0% 8% 30% round 18px)" },
                {
                    clipPath: "inset(0% 0% 0% 0% round 18px)",
                    ease: "none",
                    scrollTrigger: {
                        trigger: project,
                        containerAnimation: horizontal,
                        start: "left right",
                        end: "left 35%",
                        scrub: true
                    }
                });

            // parallax da imagem dentro da moldura
            gsap.fromTo(img,
                { scale: 1.2, xPercent: 6 },
                {
                    scale: 1.2,
                    xPercent: -6,
                    ease: "none",
                    scrollTrigger: {
                        trigger: project,
                        containerAnimation: horizontal,
                        start: "left right",
                        end: "right left",
                        scrub: true
                    }
                });

            gsap.from(info, {
                y: 30,
                autoAlpha: 0,
                duration: 0.9,
                ease: "expo.out",
                stagger: 0.06,
                scrollTrigger: {
                    trigger: project,
                    containerAnimation: horizontal,
                    start: "left 70%",
                    toggleActions: "play none none reverse"
                }
            });
        });

        return () => section.classList.remove("is-horizontal");
    });

    // celular: projetos em coluna, revelados ao rolar
    mm.add("(max-width: 899.98px)", () => {
        projects.forEach(project => {
            const media = project.querySelector(".project-media");

            gsap.from(media, {
                clipPath: "inset(15% 10% 15% 10% round 18px)",
                duration: 1.2,
                ease: "expo.out",
                scrollTrigger: { trigger: media, start: "top 85%" }
            });

            gsap.from(project.querySelectorAll(".project-info > *"), {
                y: 30,
                autoAlpha: 0,
                duration: 0.9,
                ease: "expo.out",
                stagger: 0.06,
                scrollTrigger: { trigger: project.querySelector(".project-info"), start: "top 88%" }
            });
        });
    });
}


/* Títulos sobem palavra por palavra e blocos aparecem ao rolar */
function initReveals() {
    document.querySelectorAll('[data-split="words"]').forEach(title => {
        gsap.from(title.querySelectorAll(".split-word"), {
            yPercent: 110,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger: title, start: "top 85%" }
        });
    });

    const items = gsap.utils.toArray("[data-reveal]");
    gsap.set(items, { autoAlpha: 0, y: 40 });

    ScrollTrigger.batch(items, {
        start: "top 90%",
        once: true,
        onEnter: batch => gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.08,
            clearProps: "transform"
        })
    });
}


/* Sobre: frase acende palavra por palavra + foto com parallax */
function initAbout() {
    const statement = document.querySelector('[data-split="words-scrub"]');

    gsap.fromTo(statement.querySelectorAll(".split-word"),
        { opacity: 0.14 },
        {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: statement, start: "top 80%", end: "bottom 45%", scrub: true }
        });

    const photo = document.querySelector(".about-photo-inner");

    gsap.from(photo, {
        y: 80,
        autoAlpha: 0,
        duration: 1.3,
        ease: "expo.out",
        scrollTrigger: { trigger: photo, start: "top 80%" }
    });
}


/* Skills: cada cartão encolhe quando o próximo passa por cima */
function initStack() {
    const cards = gsap.utils.toArray(".stack-card");

    cards.forEach((card, index) => {
        const next = cards[index + 1];
        if (!next) return;

        gsap.to(card, {
            scale: 0.9 + index * 0.02,
            ease: "none",
            scrollTrigger: { trigger: next, start: "top bottom", end: "top 25%", scrub: true }
        });
    });
}


/* Contato: o título vai sendo "pintado" ao rolar */
function initContact() {
    document.querySelectorAll("[data-fill]").forEach(line => {
        gsap.fromTo(line,
            { "--fill": "0%" },
            {
                "--fill": "100%",
                ease: "none",
                scrollTrigger: { trigger: line, start: "top 85%", end: "top 40%", scrub: true }
            });
    });
}


/* Rodapé: nome sobe no fim da página */
function initFooter() {
    gsap.from(".footer-name", {
        yPercent: 70,
        ease: "none",
        scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true }
    });
}


/* ---------------------------------------------------------
   Etiqueta que segue o mouse sobre as imagens dos projetos
   ("Ver site" / "Código"). O cursor normal continua igual.
   --------------------------------------------------------- */
function initCursor() {
    if (!finePointer) return;

    rootHtml.classList.add("has-cursor");

    const label = document.querySelector(".cursor-label");
    const labelText = label.querySelector("span");
    const moveX = gsap.quickTo(label, "x", { duration: 0.35, ease: "power3" });
    const moveY = gsap.quickTo(label, "y", { duration: 0.35, ease: "power3" });

    window.addEventListener("pointermove", event => {
        moveX(event.clientX);
        moveY(event.clientY);
    });

    document.addEventListener("pointerover", event => {
        const target = event.target.closest("[data-cursor]");
        if (target) labelText.textContent = target.dataset.cursor;
        label.classList.toggle("is-visible", Boolean(target));
    });

    document.addEventListener("pointerleave", () => label.classList.remove("is-visible"));
}
