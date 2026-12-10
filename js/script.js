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

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
const animate = hasGsap && !reduceMotion;

let lenis = null;
let projectsScroll = null; // ScrollTrigger dos projetos fixados na horizontal (só no desktop)
let motionReady = false; // vira true depois que os textos foram divididos para animar
const splitAnimations = new Map(); // texto dividido -> animação dele (refeita ao trocar o idioma)


/* ---------------------------------------------------------
   Idioma (PT / EN)
   o português é o texto original do HTML; aqui fica só o inglês.
   - data-i18n="chave"                -> troca o conteúdo do elemento
   - data-i18n-attr="atributo:chave"  -> troca atributos (alt, aria-label, placeholder...)
   --------------------------------------------------------- */
const I18N_EN = {
    "meta.description": "Portfolio of Gabriel Almeida, junior developer in Osasco, Brazil. I work with Angular, TypeScript and PrimeNG, as well as Python and FastAPI.",

    "header.logo": "Gabriel Almeida, back to top",
    "header.nav": "Main menu",
    "nav.home": "Home",
    "nav.projects": "Projects",
    "nav.about": "About",
    "nav.contact": "Contact",

    "role.junior": "Junior Developer",
    "hero.status": "Open to opportunities",
    "hero.intro": "I build web applications, from crafting <em>interfaces</em> to implementing <em>APIs</em> and integrations between systems.",
    "hero.cta": "See projects",
    "cv.short": "Resume",
    "cv.long": "Resume (PDF)",
    "cv.href": "curriculo/resume-gabriel-almeida.pdf",
    "hero.scroll": "Scroll down",

    "projects.title": "Selected work",
    "projects.intro": "Personal and freelance projects where I practice what I use every day.",
    "common.code": "Code",
    "common.viewSite": "View site",

    "p1.mediaLabel": "Hospital Flow source code on GitHub",
    "p1.alt": "Hospital Flow project dashboard",
    "p1.tag": "Personal project — Nov 2026",
    "p1.status": "In progress",
    "p1.text": "Full-stack hospital management web system, with departments, beds and a dashboard, built to practice integrating Angular with a REST API in Python.",

    "p2.mediaLabel": "View the Oficina do Alemão website",
    "p2.alt": "Home page of the Oficina do Alemão website",
    "p2.tag": "Freelance — Jun 2026",
    "p2.text": "A real website for an auto repair shop in Piranguinho-MG, focused on showcasing its services, bringing in contacts via WhatsApp and building an online presence.",

    "p3.mediaLabel": "View the Church Project website",
    "p3.alt": "Home page of the Church Project",
    "p3.tag": "Personal project — May 2025",
    "p3.title": "Church Project",
    "p3.text": "Institutional website for a church, with a fictional schedule, events and contact details, built to practice creating a complete, responsive website.",

    "about.label": "About me",
    "about.statement": "I'm a junior developer at Lemar Transportes, building screens and features with Angular, TypeScript and PrimeNG, integrated with C# APIs and SQL Server databases.",
    "about.photoAlt": "Photo of Gabriel Almeida smiling",
    "about.text": "I have a degree in Systems Analysis and Development from UNIP, with a full ProUni scholarship. Before moving into development, I was an administrative apprentice, where I worked with an ERP and a company's day-to-day processes.",
    "about.name": "Name",
    "about.city": "City",
    "about.english": "English",
    "about.intermediate": "Intermediate",
    "about.connect": "Connect with me",

    "exp.title": "Experience",
    "exp.lemarDate": "Sep 2025 — present",
    "exp.promotion": "Promotion",
    "exp.juniorDate": "Jun 2026 — present",
    "exp.task1": "Built the AI assistant for the company's customer service platform (WhatsApp, Messenger and Instagram), integrated with Google Gemini: if a model fails, it switches to another on its own so users always get an answer. Each user can also create their own AI specialists, set up through a 3-question walkthrough.",
    "exp.task2": "Created this assistant's scheduled automations, which run tasks on their own at the times the user sets (every few minutes or hours, or daily at a set time, like a report every morning) and send a notification.",
    "exp.task3": "ACT integration (tracking): new API that fetches vehicle positions through an RPA bot, with a fallback when the fleet doesn't respond.",
    "exp.apprentice": "Apprentice — Software Development",
    "exp.apprenticeDate": "Sep 2025 — Jun 2026",
    "exp.polenghiDate": "Mar 2025 — Aug 2025",
    "exp.adminApprentice": "Administrative Apprentice",
    "exp.task4": "Entering return and pallet invoices in the TOTVS ERP.",
    "exp.task5": "Managing information in spreadsheets and communicating by email.",

    "edu.title": "Education",
    "edu.degreeDate": "Feb 2024 — Dec 2025",
    "edu.degree": "Systems Analysis and Development",
    "edu.scholarship": "Full scholarship (ProUni)",
    "edu.englishDate": "Feb 2022 — Mar 2025",
    "edu.level": "Intermediate level",

    "courses.title": "Courses",
    "c1.name": "Databases for Data Science",
    "c1.meta": "SENAI | Feb 2026 — Mar 2026 | 40h",
    "c1.text": "Designing and building relational databases in SQL Server, SQL queries, backup and recovery routines, security practices and data visualizations.",
    "c2.name": "Web Interface Design",
    "c2.meta": "SENAI | Feb 2025 — Mar 2025 | 60h",
    "c2.text": "Building interfaces focused on usability and user experience: visual design, layout organization and UI best practices.",
    "c3.name": "Web Development",
    "c3.meta": "Instituto Muda Brasil | Jun 2022 — Dec 2022",
    "c3.text": "Bolsa Tech program: HTML, CSS, JavaScript and Bootstrap, building responsive pages and version control with Git.",

    "skills.title": "Technologies I use",
    "skills.db": "Databases",
    "skills.tools": "Tools",

    "contact.line1": "Let's",
    "contact.line2": "talk?",
    "contact.text": "Have an opportunity, project or idea? Reach out — I reply quickly.",
    "form.email": "Email",
    "form.message": "Message",
    "form.namePh": "Enter your name",
    "form.emailPh": "your@email.com",
    "form.messagePh": "Type your message",
    "form.send": "Send",

    "footer.backTop": "Back to top"
};

// textos usados só pelo JS
const UI_TEXT = {
    pt: {
        title: "Gabriel Almeida | Desenvolvedor Júnior",
        langButton: "Switch to English",
        themeLight: "Ativar tema claro",
        themeDark: "Ativar tema escuro",
        menuOpen: "Abrir menu",
        menuClose: "Fechar menu",
        formSending: "Enviando...",
        formSuccess: "Mensagem enviada! Obrigado pelo contato.",
        formError: "Não foi possível enviar. Tente de novo ou me mande um e-mail."
    },
    en: {
        title: "Gabriel Almeida | Junior Developer",
        langButton: "Mudar para português",
        themeLight: "Switch to light theme",
        themeDark: "Switch to dark theme",
        menuOpen: "Open menu",
        menuClose: "Close menu",
        formSending: "Sending...",
        formSuccess: "Message sent! Thanks for reaching out.",
        formError: "Couldn't send your message. Please try again or send me an email."
    }
};

const toggleLang = document.getElementById("toggleLang");
const langLabel = document.getElementById("langLabel");
const i18nTextEls = document.querySelectorAll("[data-i18n]");
const i18nAttrEls = document.querySelectorAll("[data-i18n-attr]");
const originalTexts = new Map();
const originalAttrs = new Map();

// "alt:p1.alt;aria-label:p1.label" -> [["alt", "p1.alt"], ["aria-label", "p1.label"]]
function parseI18nAttrs(el) {
    return el.dataset.i18nAttr.split(";").map(pair => pair.split(":").map(s => s.trim()));
}

// guarda o português original antes de qualquer mudança
i18nTextEls.forEach(el => originalTexts.set(el, el.innerHTML));
i18nAttrEls.forEach(el => {
    const values = {};
    parseI18nAttrs(el).forEach(([attr]) => { values[attr] = el.getAttribute(attr); });
    originalAttrs.set(el, values);
});

let lang = "pt";
try { if (localStorage.getItem("lang") === "en") lang = "en"; } catch (e) { }

function uiText(key) {
    return UI_TEXT[lang][key];
}

function applyLanguage() {
    const isEn = lang === "en";

    rootHtml.setAttribute("lang", isEn ? "en" : "pt-br");
    document.title = uiText("title");

    i18nTextEls.forEach(el => {
        const text = isEn ? I18N_EN[el.dataset.i18n] : originalTexts.get(el);
        if (text === undefined) return;

        el.innerHTML = text;
        if (motionReady && el.dataset.split) resplit(el);
    });

    i18nAttrEls.forEach(el => {
        const original = originalAttrs.get(el);
        parseI18nAttrs(el).forEach(([attr, key]) => {
            const value = isEn ? I18N_EN[key] : original[attr];
            if (value !== undefined) el.setAttribute(attr, value);
        });
    });

    // o botão mostra o idioma para o qual vai trocar
    langLabel.textContent = isEn ? "PT" : "EN";
    langLabel.setAttribute("lang", isEn ? "pt-br" : "en");
    toggleLang.setAttribute("aria-label", uiText("langButton"));

    updateThemeButton(rootHtml.getAttribute("data-theme"));
    menuToggle.setAttribute("aria-label", header.classList.contains("menu-open") ? uiText("menuClose") : uiText("menuOpen"));
    formStatus.textContent = "";
    formStatus.className = "form-status";

    // os textos mudaram de tamanho: recalcula as animações de scroll
    if (motionReady) ScrollTrigger.refresh();
}

toggleLang.addEventListener("click", () => {
    lang = lang === "pt" ? "en" : "pt";
    try { localStorage.setItem("lang", lang); } catch (e) { }
    applyLanguage();
});

if (lang === "en") applyLanguage();


/* ---------------------------------------------------------
   Tema
   o tema inicial já é aplicado pelo script no <head>
   --------------------------------------------------------- */
function updateThemeButton(theme) {
    themeIcon.className = theme === "dark" ? "bi bi-sun" : "bi bi-moon-stars";
    toggleTheme.setAttribute("aria-label", theme === "dark" ? uiText("themeLight") : uiText("themeDark"));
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
    menuToggle.setAttribute("aria-label", open ? uiText("menuClose") : uiText("menuOpen"));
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
    formStatus.textContent = uiText("formSending");

    try {
        const response = await fetch(contactForm.action, {
            method: "POST",
            body: new FormData(contactForm),
            headers: { Accept: "application/json" }
        });

        if (!response.ok) throw new Error(response.statusText);

        contactForm.reset();
        formStatus.textContent = uiText("formSuccess");
        formStatus.classList.add("success");
    } catch (error) {
        formStatus.textContent = uiText("formError");
        formStatus.classList.add("error");
    } finally {
        submitButton.disabled = false;
    }
});


/* ---------------------------------------------------------
   Sem GSAP (CDN fora do ar) ou com movimento reduzido:
   mostra tudo sem animação
   --------------------------------------------------------- */
if (animate) initMotion();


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

    // espera as fontes carregarem para medir tudo certo (no máximo 0,8s)
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const maxWait = new Promise(resolve => setTimeout(resolve, 800));
    Promise.race([fontsReady, maxWait]).then(() => {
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
            // links que voltam ao início ("GA", "Início" do menu e "Voltar ao topo") pulam com fade
            // para não atravessar os projetos; os outros links continuam com o scroll suave
            const useJump = id === "#inicio" && crossesProjects(target);
            useJump ? jumpTo(target) : lenis.scrollTo(target, { duration: 1.6 });
            history.replaceState(null, "", id);
        });
    });
}

/* o caminho até o destino passa pelos projetos fixados na horizontal?
   (rolar por ali faz os projetos andarem para o lado no meio do caminho) */
function crossesProjects(target) {
    if (!projectsScroll) return false;

    const from = window.scrollY;
    const to = target.getBoundingClientRect().top + from;
    return Math.min(from, to) < projectsScroll.end && Math.max(from, to) > projectsScroll.start;
}

/* troca de seção com um fade rápido, sem atravessar a página rolando */
function jumpTo(target) {
    let fade = document.querySelector(".page-fade");
    if (!fade) {
        fade = document.createElement("div");
        fade.className = "page-fade";
        fade.setAttribute("aria-hidden", "true");
        document.body.appendChild(fade);
    }

    gsap.timeline()
        .to(fade, { autoAlpha: 1, duration: 0.3, ease: "power2.in" })
        .add(() => {
            lenis.scrollTo(target, { immediate: true, force: true });
            ScrollTrigger.update();
        })
        .to(fade, { autoAlpha: 0, duration: 0.5, ease: "power2.out" }, "+=0.1");
}


/* ---------------------------------------------------------
   Divide textos em letras/palavras para animar
   o texto original fica para leitores de tela
   --------------------------------------------------------- */
function splitAll() {
    document.querySelectorAll("[data-split]").forEach(splitElement);
    motionReady = true;
}

function splitElement(el) {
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
}

/* animações presas às palavras de um texto dividido;
   ao trocar o idioma, a animação antiga é descartada e criada de novo */
function animateSplit(el, build) {
    splitAnimations.set(el, { build, tween: build() });
}

function resplit(el) {
    const entry = splitAnimations.get(el);
    if (entry) {
        if (entry.tween.scrollTrigger) entry.tween.scrollTrigger.kill();
        entry.tween.kill();
    }

    splitElement(el);
    if (entry) entry.tween = entry.build();
}


/* ---------------------------------------------------------
   Entrada do hero: letras do nome sobem e os textos aparecem
   --------------------------------------------------------- */
function buildIntro() {
    const title = document.querySelector(".hero-title");
    const chars = title.querySelectorAll(".split-char");
    const fades = document.querySelectorAll("[data-hero-fade]");

    // começa no topo (a não ser que o link tenha #secao)
    if (!location.hash) {
        if ("scrollRestoration" in history) history.scrollRestoration = "manual";
        window.scrollTo(0, 0);
    }

    // o CSS deixa o título escondido; aqui ele volta a aparecer, mas com as letras para baixo
    gsap.set(chars, { yPercent: 115 });
    gsap.set(title, { visibility: "visible" });
    gsap.set(fades, { autoAlpha: 0, y: 24 });

    return gsap.timeline({ paused: true, delay: 0.1 })
        .to(chars, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.035 })
        .to(fades, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, "-=1");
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

        projectsScroll = horizontal.scrollTrigger;

        return () => {
            projectsScroll = null;
            section.classList.remove("is-horizontal");
        };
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
        animateSplit(title, () => gsap.from(title.querySelectorAll(".split-word"), {
            yPercent: 110,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger: title, start: "top 85%" }
        }));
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

    animateSplit(statement, () => gsap.fromTo(statement.querySelectorAll(".split-word"),
        { opacity: 0.14 },
        {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: statement, start: "top 80%", end: "bottom 45%", scrub: true }
        }));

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
