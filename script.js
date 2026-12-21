document.addEventListener("DOMContentLoaded", function(){

/* ============================
   HEADER: SOMBRA AL HACER SCROLL
============================ */

const header = document.querySelector("header");

// Mide el alto del encabezado para que las secciones queden bien al usar el menú
function medirHeader(){
    document.documentElement.style.setProperty("--alto-header", header.offsetHeight + "px");
}
medirHeader();
window.addEventListener("load", medirHeader);
window.addEventListener("resize", medirHeader);
if(window.ResizeObserver){ new ResizeObserver(medirHeader).observe(header); }

window.addEventListener("scroll", function(){
    if(window.scrollY > 50){
        header.style.boxShadow = "0 10px 30px rgba(0,0,0,.12)";
    }else{
        header.style.boxShadow = "0 5px 20px rgba(0,0,0,.05)";
    }
});


/* ============================
   ANIMACION AL SCROLL
============================ */

const elementos = document.querySelectorAll(
    ".card-tratamiento, .testimonio-card, .caso-card"
);

const observer = new IntersectionObserver(function(entradas){
    entradas.forEach(function(entrada){
        if(entrada.isIntersecting){
            entrada.target.style.opacity = "1";
            entrada.target.style.transform = "translateY(0)";
        }
    });
}, { threshold: 0.15 });

elementos.forEach(function(elemento){
    elemento.style.opacity = "0";
    elemento.style.transform = "translateY(40px)";
    elemento.style.transition = "all .7s ease";
    observer.observe(elemento);
});
/* ============================
   PROCESO: PASOS DE A UNO
============================ */

const pasos = document.querySelectorAll(".paso");
const grillaPasos = document.querySelector(".proceso-grid");

if(pasos.length && grillaPasos){

    const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Estado inicial puesto desde JS (no depende de las reglas del CSS)
    pasos.forEach(function(p){
        p.style.opacity = "0";
        p.style.transform = reducirMovimiento ? "none" : "translateY(30px)";
        p.style.transition = "opacity 1.2s ease, transform 1.2s cubic-bezier(.2,.8,.2,1)";
        p.style.transitionDelay = "0s";
    });

    const observerPasos = new IntersectionObserver(function(entradas){
        if(entradas[0].isIntersecting){
            pasos.forEach(function(p, i){
                setTimeout(function(){
                    p.classList.add("visible");
                    p.style.opacity = "1";
                    p.style.transform = "none";
                }, i * 900);
            });
            observerPasos.disconnect();
        }
    }, { threshold: 0.15 });

    observerPasos.observe(grillaPasos);

}

/* ============================
   OPINIONES: CARRUSEL (de a dos)
============================ */

const carrusel = document.getElementById("opinionesCarrusel");

if(carrusel){

    const pista = carrusel.querySelector(".opiniones-pista");
    const opiniones = Array.from(carrusel.querySelectorAll(".opinion"));
    const contPuntos = document.getElementById("opinionesPuntos");
    const barra = carrusel.querySelector(".opiniones-progreso span");
    const progresoOp = carrusel.querySelector(".opiniones-progreso");
    const navOp = carrusel.querySelector(".opiniones-nav");
    const DURACION = 9000;   // milisegundos que se ve cada pareja de opiniones
    let porPagina = 2;
    let paginas = 1;
    let actualOp = 0;
    let timerOp = null;
    let visibleOp = false;
    let pausadoOp = false;

    function reiniciarBarra(){
        barra.style.animation = "none";
        void barra.offsetWidth;
        barra.style.animation = "opinionBarra " + DURACION + "ms linear forwards";
    }

    function pausarOp(){
        clearTimeout(timerOp);
        barra.style.animationPlayState = "paused";
    }

    function programar(){
        clearTimeout(timerOp);
        if(paginas < 2 || !visibleOp || pausadoOp){ barra.style.animationPlayState = "paused"; return; }
        reiniciarBarra();
        timerOp = setTimeout(function(){ irAPagina(actualOp + 1); }, DURACION);
    }

    function irAPagina(n){
        actualOp = (n + paginas) % paginas;
        opiniones.forEach(function(o, i){
            const enPagina = Math.floor(i / porPagina) === actualOp;
            o.classList.toggle("activa", enPagina);
            o.setAttribute("aria-hidden", enPagina ? "false" : "true");
        });
        contPuntos.querySelectorAll("button").forEach(function(p, i){
            p.classList.toggle("activo", i === actualOp);
        });
        programar();
    }

    // Arma las parejas (1 sola opinión por vez en celular)
    function armar(){
        porPagina = window.innerWidth <= 768 ? 1 : 2;
        paginas = Math.ceil(opiniones.length / porPagina);
        pista.style.gridTemplateColumns = "repeat(" + porPagina + ", minmax(0, 1fr))";

        opiniones.forEach(function(o, i){
            const ultimaSola = porPagina === 2
                && opiniones.length % 2 === 1
                && i === opiniones.length - 1;
            o.style.setProperty("--k", String(i % porPagina));
            o.style.gridColumn = ultimaSola ? "1 / -1" : String(i % porPagina + 1);
            o.style.justifySelf = ultimaSola ? "center" : "stretch";
            o.style.width = ultimaSola ? "calc(50% - 14px)" : "";
        });

        contPuntos.innerHTML = "";
        for(let p = 0; p < paginas; p++){
            const b = document.createElement("button");
            b.type = "button";
            b.setAttribute("aria-label", "Ver opiniones " + (p + 1));
            b.addEventListener("click", function(){ irAPagina(p); });
            contPuntos.appendChild(b);
        }

        const mostrarNav = paginas > 1 ? "" : "none";
        navOp.style.display = mostrarNav;
        progresoOp.style.display = mostrarNav;
    }

    armar();
    irAPagina(0);

    document.getElementById("opinionPrev").addEventListener("click", function(){ irAPagina(actualOp - 1); });
    document.getElementById("opinionNext").addEventListener("click", function(){ irAPagina(actualOp + 1); });

    // Pausa al pasar el mouse o enfocar con teclado
    carrusel.addEventListener("mouseenter", function(){ pausadoOp = true; pausarOp(); });
    carrusel.addEventListener("mouseleave", function(){ pausadoOp = false; programar(); });
    carrusel.addEventListener("focusin", function(){ pausadoOp = true; pausarOp(); });
    carrusel.addEventListener("focusout", function(){ pausadoOp = false; programar(); });

    // Deslizar con el dedo en celular
    let inicioX = null;
    carrusel.addEventListener("touchstart", function(e){ inicioX = e.touches[0].clientX; }, { passive: true });
    carrusel.addEventListener("touchend", function(e){
        if(inicioX === null){ return; }
        const dif = e.changedTouches[0].clientX - inicioX;
        if(Math.abs(dif) > 50){ irAPagina(actualOp + (dif < 0 ? 1 : -1)); }
        inicioX = null;
    });

    // Solo avanza cuando la sección está a la vista
    new IntersectionObserver(function(entradas){
        visibleOp = entradas[0].isIntersecting;
        programar();
    }, { threshold: 0.3 }).observe(carrusel);

    // Si cambia el tamaño de la ventana (de 2 a 1 por vez), se rearma
    let esperaOp = null;
    window.addEventListener("resize", function(){
        clearTimeout(esperaOp);
        esperaOp = setTimeout(function(){
            const antes = porPagina;
            if((window.innerWidth <= 768 ? 1 : 2) !== antes){ armar(); irAPagina(0); }
        }, 200);
    });

}

/* ============================
   TECNOLOGÍA: VISOR DE EQUIPOS
============================ */

const visorTec = document.getElementById("tecVisor");

if(visorTec){

    const slidesTec = Array.from(visorTec.querySelectorAll(".tec-slide"));
    const contTabs = visorTec.querySelector(".tec-tabs");
    const MS_TEC = 6500;   // milisegundos que se ve cada equipo
    let actualTec = 0;
    let timerTec = null;
    let visibleTec = false;
    let pausadoTec = false;

    visorTec.style.setProperty("--tec-ms", MS_TEC + "ms");

    // Una pestaña por cada foto (el nombre corto sale de data-corto)
    slidesTec.forEach(function(s, i){
        const img = s.querySelector("img");
        s.style.setProperty("--bg", "url('" + img.getAttribute("src") + "')");
        const b = document.createElement("button");
        b.type = "button";
        b.className = "tec-tab";
        b.setAttribute("aria-label", "Ver " + (s.dataset.corto || "equipo " + (i + 1)));
        b.innerHTML = "<b>0" + (i + 1) + "</b><span>" + (s.dataset.corto || "") + "</span><i></i>";
        b.addEventListener("click", function(){ irATec(i); });
        contTabs.appendChild(b);
    });

    const tabsTec = Array.from(contTabs.querySelectorAll(".tec-tab"));

    function programarTec(){
        clearTimeout(timerTec);
        // reinicia la barra dorada de la pestaña activa
        const t = tabsTec[actualTec];
        t.classList.remove("activo");
        void t.offsetWidth;
        t.classList.add("activo");
        if(!visibleTec || pausadoTec){
            visorTec.classList.add("pausa");
            return;
        }
        visorTec.classList.remove("pausa");
        timerTec = setTimeout(function(){ irATec(actualTec + 1); }, MS_TEC);
    }

    function irATec(n){
        actualTec = (n + slidesTec.length) % slidesTec.length;
        slidesTec.forEach(function(s, i){
            s.classList.toggle("activa", i === actualTec);
            s.setAttribute("aria-hidden", i === actualTec ? "false" : "true");
        });
        tabsTec.forEach(function(t, i){
            if(i !== actualTec){ t.classList.remove("activo"); }
        });
        programarTec();
    }

    // Pausa al pasar el mouse
    visorTec.addEventListener("mouseenter", function(){ pausadoTec = true; clearTimeout(timerTec); visorTec.classList.add("pausa"); });
    visorTec.addEventListener("mouseleave", function(){ pausadoTec = false; programarTec(); });

    // Deslizar con el dedo en celular
    let inicioTecX = null;
    visorTec.addEventListener("touchstart", function(e){ inicioTecX = e.touches[0].clientX; }, { passive: true });
    visorTec.addEventListener("touchend", function(e){
        if(inicioTecX === null){ return; }
        const dif = e.changedTouches[0].clientX - inicioTecX;
        if(Math.abs(dif) > 50){ irATec(actualTec + (dif < 0 ? 1 : -1)); }
        inicioTecX = null;
    });

    // Solo avanza cuando la sección está a la vista
    new IntersectionObserver(function(entradas){
        visibleTec = entradas[0].isIntersecting;
        programarTec();
    }, { threshold: 0.3 }).observe(visorTec);

    irATec(0);

}

/* ============================
   CONTACTO: FOTOS DE LA CLÍNICA
============================ */

const visorRecep = document.getElementById("recepcionVisor");

if(visorRecep){

    const fotosRecep = Array.from(visorRecep.querySelectorAll(".recepcion-marco img"));
    const contPuntosRecep = document.getElementById("recepcionPuntos");
    const MS_RECEP = 5500;   // milisegundos que se ve cada foto
    let actualRecep = 0;
    let timerRecep = null;
    let visibleRecep = false;
    let pausadoRecep = false;

    fotosRecep.forEach(function(f, i){
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Ver foto " + (i + 1));
        b.addEventListener("click", function(){ irARecep(i); });
        contPuntosRecep.appendChild(b);
    });

    const puntosRecep = contPuntosRecep.querySelectorAll("button");

    function programarRecep(){
        clearTimeout(timerRecep);
        if(!visibleRecep || pausadoRecep || fotosRecep.length < 2){ return; }
        timerRecep = setTimeout(function(){ irARecep(actualRecep + 1); }, MS_RECEP);
    }

    function irARecep(n){
        actualRecep = (n + fotosRecep.length) % fotosRecep.length;
        fotosRecep.forEach(function(f, i){ f.classList.toggle("activa", i === actualRecep); });
        puntosRecep.forEach(function(p, i){ p.classList.toggle("activo", i === actualRecep); });
        programarRecep();
    }

    visorRecep.addEventListener("mouseenter", function(){ pausadoRecep = true; clearTimeout(timerRecep); });
    visorRecep.addEventListener("mouseleave", function(){ pausadoRecep = false; programarRecep(); });

    let inicioRecepX = null;
    visorRecep.addEventListener("touchstart", function(e){ inicioRecepX = e.touches[0].clientX; }, { passive: true });
    visorRecep.addEventListener("touchend", function(e){
        if(inicioRecepX === null){ return; }
        const dif = e.changedTouches[0].clientX - inicioRecepX;
        if(Math.abs(dif) > 50){ irARecep(actualRecep + (dif < 0 ? 1 : -1)); }
        inicioRecepX = null;
    });

    new IntersectionObserver(function(entradas){
        visibleRecep = entradas[0].isIntersecting;
        programarRecep();
    }, { threshold: 0.3 }).observe(visorRecep);

    irARecep(0);

}

/* ============================
   WHATSAPP
============================ */

const whatsappButtons = document.querySelectorAll(".whatsapp, .floating-whatsapp");

whatsappButtons.forEach(function(boton){
    boton.addEventListener("click", function(e){
        e.preventDefault();
        const numero = "5491151243014";
        const mensaje = "Hola Dr. Fabián Córdoba, conocí su web y quisiera solicitar una agendar una primera visita .";
        window.open(
            "https://wa.me/" + numero + "?text=" + encodeURIComponent(mensaje),
            "_blank"
        );
    });
});


/* ============================
   LINKS SUAVES
============================ */

const links = document.querySelectorAll("nav a");

links.forEach(function(link){
    link.addEventListener("click", function(e){
        const destino = this.getAttribute("href");
        if(destino.startsWith("#") && destino.length > 1){
            e.preventDefault();
            document.querySelector(destino).scrollIntoView({ behavior: "smooth" });
        }
    });
});


/* ============================
   BOTÓN VOLVER ARRIBA
============================ */

const botonSubir = document.querySelector(".back-to-top");

window.addEventListener("scroll", function(){
    botonSubir.classList.toggle("visible", window.scrollY > 400);
});
/* ============================
   EQUIPO: TELÓN
============================ */

const btnEquipo = document.getElementById("btnEquipo");
const equipo = document.getElementById("equipo");

equipo.querySelectorAll(".miembro").forEach(function(m, i){
    m.style.setProperty("--d", (0.35 + i * 0.15) + "s");
});

// Foto que falta: se muestra un monograma con las iniciales
equipo.querySelectorAll(".miembro-foto img").forEach(function(img){
    function monograma(){
        const palabras = img.alt.split(" ");
        const ini = (palabras[0][0] + (palabras[1] ? palabras[1][0] : "")).toUpperCase();
        const caja = document.createElement("div");
        caja.className = "miembro-vacia";
        caja.textContent = ini;
        img.parentNode.insertBefore(caja, img);
        img.remove();
    }
    if(img.complete && img.naturalWidth === 0){ monograma(); }
    else{ img.addEventListener("error", monograma); }
});

// En celular/tablet: tocar la foto muestra u oculta la especialidad
if(window.matchMedia("(hover: none)").matches){
    equipo.querySelectorAll(".miembro[tabindex]").forEach(function(m){
        m.addEventListener("click", function(){
            const yaActivo = m.classList.contains("activo");
            equipo.querySelectorAll(".miembro.activo").forEach(function(x){ x.classList.remove("activo"); });
            if(!yaActivo){ m.classList.add("activo"); }
        });
    });
}

btnEquipo.addEventListener("click", function(e){
    e.preventDefault();
    const abierto = equipo.classList.toggle("abierto");
    btnEquipo.setAttribute("aria-expanded", String(abierto));
    btnEquipo.textContent = abierto ? "Cerrar equipo" : "Nuestro equipo de especialistas";
    if(abierto){
        setTimeout(function(){ equipo.scrollIntoView({ behavior: "smooth", block: "start" }); }, 500);
    }
});

/* ============================
   HERO: IMÁGENES ALTERNADAS
============================ */

const heroFotos = document.querySelectorAll("#heroSlider img");
const heroEtiqueta = document.getElementById("heroEtiqueta");
let heroActual = 0;

if(heroFotos.length > 1){
    setInterval(function(){
        heroEtiqueta.classList.add("oculta");
        heroFotos[heroActual].classList.remove("activa");
        heroActual = (heroActual + 1) % heroFotos.length;
        heroFotos[heroActual].classList.add("activa");
        setTimeout(function(){
            heroEtiqueta.textContent = heroFotos[heroActual].dataset.et;
            heroEtiqueta.classList.remove("oculta");
        }, 900);
    }, 7000);
}
/* ============================
   TRATAMIENTOS: VENTANA (MODAL)
============================ */

// Número de WhatsApp de los botones "Consultar por este tratamiento"
const WHATSAPP_NUMERO = "5491151243014";

// Textos de cada tratamiento. Para sumar otro, copiá un bloque
// y poné la misma clave que en data-trat de su tarjeta.
const TRATAMIENTOS = {

    laser: {
        titulo: "Tecnología Láser",
        intro: "Láser de erbio y láser de diodo: dos tecnologías que permiten tratar con mayor precisión, más confort y una recuperación más rápida.",
        grupos: [
            {
                titulo: "Láser de erbio",
                items: [
                    ["Eliminación de caries sin torno", "Menos vibración y mayor confort."],
                    ["Restauraciones estéticas precisas", "Mayor conservación del tejido dental sano y mejor adhesión."],
                    ["Cirugía gingival (gingivectomía)", "Menos sangrado, menor inflamación y recuperación más rápida."],
                    ["Tratamiento periodontal y lesiones bucales", "Desinfección profunda, mejor cicatrización y alivio de aftas y herpes."]
                ]
            },
            {
                titulo: "Láser de diodo",
                items: [
                    ["Cirugía oral y periodontal", "Mayor precisión y menos necesidad de suturas."],
                    ["Descontaminación en endodoncia", "Elimina bacterias del sistema de conductos radiculares."],
                    ["Tratamientos de ATM", "Estimula la regeneración y reduce la inflamación articular."],
                    ["Control de la hipersensibilidad dental", "Bloquea la transmisión del dolor."],
                    ["Regeneración de aftas y herpes", "Acelera la cicatrización y disminuye el malestar."],
                    ["Descontaminación de tejidos periodontales", "Complementa el tratamiento de gingivitis y periodontitis."]
                ]
            }
        ],
        imagenes: [
            { src: "img/laser-premium.webp", alt: "Láser de erbio LiteTouch" },
            { src: "img/consultorio.webp", alt: "Consultorio del Dr. Fabián Córdoba con equipo láser" }
        ],
        mensaje: "Hola Dr. Fabián Córdoba, quisiera consultar por los tratamientos con Tecnología Láser que figuran en su nuevo sitio web."
    },

    implantes: {
        titulo: "Implantes",
        intro: "",
        grupos: [
            {
                titulo: "¿Para qué sirven los implantes dentales?",
                items: [
                    "Reemplazan dientes perdidos de forma permanente.",
                    "Se ven y funcionan como dientes naturales.",
                    "No se mueven al hablar ni al comer.",
                    "Mejoran la fuerza de mordida.",
                    "Ayudan a conservar el hueso maxilar.",
                    "No requieren adhesivos ni retirarlos para dormir.",
                    "No desgastan dientes sanos vecinos.",
                    "Ofrecen mayor comodidad que las prótesis removibles.",
                    "Brindan una solución duradera y confiable.",
                    "Mejoran la estética y la confianza al sonreír."
                ]
            }
        ],
        video: { src: "img/video-implante.mp4", poster: "img/tratamiento-implante.webp", alt: "Video sobre implantes dentales" },
        mensaje: "Hola Dr. Fabián Córdoba, quisiera consultar por los implantes dentales que figuran en su nuevo sitio web."
    },

    blanqueamiento: {
        titulo: "Blanqueamiento",
        intro: "",
        ancho: true,
        grupos: [
            {
                titulo: "Los beneficios del blanqueamiento dental son notables:",
                items: [
                    "Aclara el color de los dientes de forma segura y durable.",
                    "Elimina manchas producidas por café, té, vino o tabaco.",
                    "Mejora la estética de la sonrisa.",
                    "Es un tratamiento rápido y mínimamente invasivo.",
                    "Ayuda a conseguir una apariencia más joven y saludable.",
                    "Los resultados pueden apreciarse desde las primeras sesiones.",
                    
                ]
            }
        ],
        video: { src: "img/video/phillips-zoom.mp4", alt: "Blanqueamiento con Philips Zoom" },
        foto: { src: "img/blanqueamiento-lujo.webp", alt: "Paciente en blanqueamiento en el consultorio" },
        placa: { titulo: "Un espacio exclusivo para tu blanqueamiento<br>con Tecnología Philips Zoom", detalle: "Confort premium en cada sesión" },
        mensaje: "Hola Dr. Fabián Córdoba, quisiera consultar por el blanqueamiento dental que figura en su nuevo sitio web."
    },

    sonrisa: {
        titulo: "Diseño de Sonrisa",
        intro: "",
        grupos: [
            {
                titulo: "Un diseño pensado para vos",
                items: [
                    "Armoniza proporciones y contornos dentales.",
                    "Personaliza cada detalle según tus rasgos faciales.",
                    "Corrige forma, tamaño y alineación.",
                    "Integra función y armonía en cada caso.",
                    "Resultados diseñados a tu medida."
                ]
            }
        ],
        nota: "Los tiempos varían según la complejidad de cada caso y se optimizan según los objetivos en la planificación.",
        imagenes: [
            { src: "img/sonrisa-diseno-modal.webp", alt: "Planificación digital del diseño de sonrisa" },
            { src: "img/sonrisa-escaner-modal.webp", alt: "Escáner intraoral digital del consultorio" }
        ],
        mensaje: "Hola Dr. Fabián Córdoba, quisiera consultar por el diseño de sonrisa que figura en su nuevo sitio web."
    },

    ortodoncia: {
        titulo: "Ortodoncia",
        intro: "",
        grupos: [],
        slides: [
            {
                titulo: "Invisalign® y Quick Align®",
                textos: [
                    "Diseñar el futuro de tu sonrisa es un proceso preciso. Invisalign® permite escanear tu sonrisa en 3D y planificar cada movimiento dental antes de comenzar. Sus alineadores transparentes corrigen la posición de los dientes de forma cómoda, discreta y removible.",
                    "Para ajustes estéticos más puntuales, Quick Align® ofrece una solución rápida y casi imperceptible.",
                    "Gracias a la planificación digital, podés visualizar el resultado esperado desde el inicio y hacer un tratamiento preciso, cómodo y adaptado a tu estilo de vida."
                ],
                src: "img/ortodoncia-alineadores-modal.webp",
                alt: "Alineadores transparentes Invisalign"
            },
            {
                titulo: "Ortodoncia con brackets",
                textos: [
                    "La adolescencia es una etapa ideal para alinear los dientes y favorecer una mordida saludable a largo plazo.",
                    "Los brackets metálicos siguen siendo una opción muy resistente y precisa para corregir cualquier posición, y permiten trabajar con eficacia mientras la mandíbula termina de crecer.",
                    "No es solo un tratamiento: es una inversión en la seguridad con la que vas a sonreír mañana. Un proceso guiado por especialistas para que el resultado sea preciso, funcional y estético."
                ],
                src: "img/ortodoncia-brackets-modal.webp",
                alt: "Ortodoncia con brackets metálicos"
            }
        ],
        mensaje: "Hola Dr. Fabián Córdoba, quisiera consultar por las opciones de ortodoncia que figuran en su nuevo sitio web."
    },

    rehabilitacion: {
        titulo: "Rehabilitación Oral",
        intro: "Juntos elegimos la mejor opción para tu sonrisa.",
        horizontal: true,
        ms: 9000,
        grupos: [],
        slides: [
            {
                titulo: "Prótesis fijas y removibles",
                textos: [
                    "<strong>Prótesis fija</strong>Coronas o puentes cementados. Estéticas, firmes y funcionan como dientes naturales.",
                    "<strong>Removible parcial</strong>Sustituye algunos dientes faltantes. Se apoya en los restantes y se retira para limpiar.",
                    "<strong>Removible completa</strong>Reemplaza todos los dientes de un maxilar. Devuelve estética y función."
                ],
                src: "img/rehabilitacion-laboratorio-modal.webp",
                alt: "Trabajo artesanal de una prótesis dental"
            },
            {
                titulo: "Soluciones sobre implantes",
                textos: [
                    "<strong>Prótesis fija sobre implantes</strong>Se colocan sobre implantes que actúan como raíces artificiales. Gran estabilidad.",
                    "<strong>Prótesis sobre implantes</strong>Fijas o removibles, sostenidas en implantes. Mejoran la mordida y la estabilidad.",
                    "<strong>Rehabilitación oral completa</strong>Combina distintas prótesis para recuperar función, estética y salud."
                ],
                src: "img/rehabilitacion-tomografia-modal.webp",
                alt: "Tomografía 3D para planificar la rehabilitación"
            }
        ],
        mensaje: "Hola Dr. Fabián Córdoba, quisiera consultar por la rehabilitación oral que figura en su nuevo sitio web."
    }
};

const modal = document.getElementById("modalTrat");
const claves = [];
const imagenes = {};
let actual = -1;
let disparador = null;
let temporizador = null;

document.querySelectorAll(".card-content a").forEach(function(enlace){

    const clave = enlace.dataset.trat;
    const tieneContenido = clave && TRATAMIENTOS[clave];

    if(tieneContenido){
        const img = enlace.closest(".card-tratamiento").querySelector("img");
        imagenes[clave] = { src: img.getAttribute("src"), alt: img.alt };
        claves.push(clave);
    }

    enlace.addEventListener("click", function(e){
        e.preventDefault();
        if(tieneContenido){
            disparador = enlace;
            abrir(clave);
        }
    });

});

function mostrar(clave){

    const t = TRATAMIENTOS[clave];
    let html = "";

    t.grupos.forEach(function(g){
        html += "<h4>" + g.titulo + "</h4><ul>";
        g.items.forEach(function(i){
            html += typeof i === "string"
                ? "<li>" + i + "</li>"
                : "<li><strong>" + i[0] + "</strong><span>" + i[1] + "</span></li>";
        });
        html += "</ul>";
    });

    // Ortodoncia y Rehabilitación: textos que cambian junto con la imagen
    if(t.slides){
        t.slides.forEach(function(s, i){
            html += '<div class="slide-texto' + (i === 0 ? ' activo' : '') + '"><h4>' + s.titulo + '</h4>';
            s.textos.forEach(function(p){ html += '<p>' + p + '</p>'; });
            html += '</div>';
        });
    }

    armarGaleria(clave);
    modal.querySelector(".modal-caja").classList.toggle("modal-ancha", !!t.ancho);
    modal.querySelector(".modal-caja").classList.toggle("modal-horiz", !!t.horizontal);
    document.getElementById("modalTitulo").textContent = t.titulo;
    document.getElementById("modalIntro").textContent = t.intro;
    document.getElementById("modalDetalle").innerHTML = html;
    document.getElementById("modalNota").textContent = t.nota || "";

    // Blanqueamiento: lista repartida a los dos lados del video
    if(t.ancho){
        const izq = document.querySelector("#modalDetalle ul");
        const der = document.createElement("ul");
        izq.className = "col-izq";
        der.className = "col-der";
        Array.from(izq.children).slice(3).forEach(function(li){ der.appendChild(li); });
        izq.after(der);
    }

    document.getElementById("modalWhats").href =
        "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(t.mensaje);
    document.getElementById("modalNav").style.display = claves.length > 1 ? "flex" : "none";

    actual = claves.indexOf(clave);
    modal.querySelector(".modal-contenido").scrollTop = 0;

}

function abrir(clave){
    mostrar(clave);
    modal.classList.add("abierto");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal-cerrar").focus();
}

function cerrar(){
    modal.classList.remove("abierto");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    clearInterval(temporizador);
    const video = document.querySelector("#modalGaleria video");
    if(video){ video.pause(); }
    if(disparador){ disparador.focus(); }
}

function anterior(){ mostrar(claves[(actual - 1 + claves.length) % claves.length]); }
function siguiente(){ mostrar(claves[(actual + 1) % claves.length]); }

const ICONO_SIN_SONIDO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M23 9l-6 6M17 9l6 6"/></svg>';
const ICONO_CON_SONIDO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>';

function armarVideo(t){

    const cont = document.getElementById("modalGaleria");

    clearInterval(temporizador);
    cont.innerHTML = "";

    const v = document.createElement("video");
    v.className = "modal-video";
    v.src = t.video.src;
    if(t.video.poster){ v.poster = t.video.poster; }
    v.setAttribute("aria-label", t.video.alt);
    v.muted = true;
    v.loop = !t.foto;
    v.playsInline = true;
    v.preload = "metadata";
    cont.appendChild(v);

    // Efecto "Luz Zoom": video -> foto -> video
    if(t.foto){
        const foto = document.createElement("img");
        foto.className = "luz-foto";
        foto.src = t.foto.src;
        foto.alt = t.foto.alt;
        const haz = document.createElement("div");
        haz.className = "luz-haz";
        cont.appendChild(foto);
        cont.appendChild(haz);

        // Placa con la leyenda (aparece junto con la foto)
        if(t.placa){
            const placa = document.createElement("div");
            placa.className = "luz-placa";
            placa.innerHTML = "<strong>" + t.placa.titulo + "</strong><small>" + t.placa.detalle + "</small>";
            cont.appendChild(placa);
        }

        v.addEventListener("ended", function(){
            haz.className = "luz-haz ida";
            cont.classList.add("ver-foto");

            temporizador = setTimeout(function(){
                haz.className = "luz-haz vuelta";
                cont.classList.remove("ver-foto");
                v.currentTime = 0;
                v.play().catch(function(){});
            }, 6000);
        });
    }

    v.play().catch(function(){});

    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "video-sonido";
    boton.setAttribute("aria-label", "Activar sonido");
    boton.setAttribute("aria-pressed", "false");
    boton.innerHTML = ICONO_SIN_SONIDO;

    boton.addEventListener("click", function(){
        v.muted = !v.muted;
        boton.setAttribute("aria-pressed", String(!v.muted));
        boton.setAttribute("aria-label", v.muted ? "Activar sonido" : "Silenciar");
        boton.innerHTML = v.muted ? ICONO_SIN_SONIDO : ICONO_CON_SONIDO;
        if(v.paused && !v.ended){ v.play(); }
    });

    cont.appendChild(boton);

}

function armarGaleria(clave){

    document.getElementById("modalGaleria").classList.remove("ver-foto");

    const t = TRATAMIENTOS[clave];
    if(t.video){ armarVideo(t); return; }

    const fotos = t.slides
        ? t.slides
        : ((t.imagenes && t.imagenes.length) ? t.imagenes : [imagenes[clave]]);
    const ms = t.ms || (t.slides ? 14000 : 5500);
    const cont = document.getElementById("modalGaleria");
    let html = "";

    fotos.forEach(function(f){
        html += '<img src="' + f.src + '" alt="' + f.alt + '">';
    });

    if(fotos.length > 1){
        html += '<div class="galeria-puntos">';
        fotos.forEach(function(f, i){
            html += '<button type="button" aria-label="Ver imagen ' + (i + 1) + '" data-i="' + i + '"></button>';
        });
        html += '</div>';
    }

    cont.innerHTML = html;
    void cont.offsetWidth;
    irAFoto(0);

    cont.querySelectorAll(".galeria-puntos button").forEach(function(b){
        b.addEventListener("click", function(){
            irAFoto(Number(b.dataset.i));
            iniciarRotacion(ms);
        });
    });

    iniciarRotacion(ms);

}

function irAFoto(n){

    document.querySelectorAll("#modalGaleria img").forEach(function(im, i){
        im.classList.toggle("activa", i === n);
    });

    document.querySelectorAll("#modalGaleria .galeria-puntos button").forEach(function(p, i){
        p.classList.toggle("activo", i === n);
    });

    // Ortodoncia y Rehabilitación: el texto cambia junto con la imagen
    document.querySelectorAll("#modalDetalle .slide-texto").forEach(function(s, i){
        s.classList.toggle("activo", i === n);
    });

}

function iniciarRotacion(ms){

    clearInterval(temporizador);

    const fotos = document.querySelectorAll("#modalGaleria img");
    if(fotos.length < 2){ return; }

    temporizador = setInterval(function(){
        const actualFoto = Array.from(fotos).findIndex(function(im){ return im.classList.contains("activa"); });
        irAFoto((actualFoto + 1) % fotos.length);
    }, ms || 5500);

}

document.getElementById("modalPrev").addEventListener("click", anterior);
document.getElementById("modalNext").addEventListener("click", siguiente);

modal.querySelectorAll("[data-cerrar]").forEach(function(el){
    el.addEventListener("click", cerrar);
});

document.addEventListener("keydown", function(e){

    if(!modal.classList.contains("abierto")){ return; }

    if(e.key === "Escape"){ cerrar(); }
    if(e.key === "ArrowRight" && claves.length > 1){ siguiente(); }
    if(e.key === "ArrowLeft" && claves.length > 1){ anterior(); }

    // Mantener el foco dentro de la ventana
    if(e.key === "Tab"){
        const items = modal.querySelectorAll("button, a[href]");
        const visibles = Array.from(items).filter(function(el){ return el.offsetParent !== null; });
        const primero = visibles[0];
        const ultimo = visibles[visibles.length - 1];
        if(e.shiftKey && document.activeElement === primero){
            e.preventDefault(); ultimo.focus();
        }else if(!e.shiftKey && document.activeElement === ultimo){
            e.preventDefault(); primero.focus();
        }
    }

});
/* ============================
   MENÚ HAMBURGUESA
============================ */

const menuToggle = document.getElementById("menuToggle");
const menuNav = document.getElementById("menuNav");

function cerrarMenu(){
    menuNav.classList.remove("abierto");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
}

menuToggle.addEventListener("click", function(){
    const abierto = menuNav.classList.toggle("abierto");
    menuToggle.setAttribute("aria-expanded", String(abierto));
    menuToggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
});

menuNav.querySelectorAll("a").forEach(function(a){
    a.addEventListener("click", cerrarMenu);
});

document.addEventListener("click", function(e){
    if(!e.target.closest("header")){ cerrarMenu(); }
});

document.addEventListener("keydown", function(e){
    if(e.key === "Escape"){ cerrarMenu(); }
});

window.addEventListener("resize", function(){
    if(window.innerWidth > 1024){ cerrarMenu(); }
});

/* ============================
   EQUIPO: CINTA QUE SE CORRE CON EL MOUSE
============================ */

const cintaEquipo = document.querySelector("#equipo .equipo-grid");

if(cintaEquipo && window.matchMedia("(hover: hover) and (pointer: fine)").matches){
    let objetivoCinta = 0;
    let rafCinta = null;

    function pasoCinta(){
        const dif = objetivoCinta - cintaEquipo.scrollLeft;
        if(Math.abs(dif) < 1){ rafCinta = null; return; }
        cintaEquipo.scrollLeft += dif * 0.08;
        rafCinta = requestAnimationFrame(pasoCinta);
    }

    cintaEquipo.addEventListener("mousemove", function(e){
        const r = cintaEquipo.getBoundingClientRect();
        // zona central 10%-90%: así se llega a los extremos sin pegarse al borde
        const p = Math.min(1, Math.max(0, ((e.clientX - r.left) / r.width - 0.1) / 0.8));
        objetivoCinta = p * (cintaEquipo.scrollWidth - cintaEquipo.clientWidth);
        if(!rafCinta){ rafCinta = requestAnimationFrame(pasoCinta); }
    });
}

/* ============================
   CÓMO LLEGAR: FOTO DEL EDIFICIO
============================ */

const btnComoLlegar = document.getElementById("btnComoLlegar");
const modalEdificio = document.getElementById("modalEdificio");
const videoEdificio = document.getElementById("videoEdificio");

function abrirEdificio(){
    modalEdificio.classList.add("abierto");
    modalEdificio.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalEdificio.querySelector(".modal-cerrar").focus();
    videoEdificio.play().catch(function(){});
}

function cerrarEdificio(){
    modalEdificio.classList.remove("abierto");
    modalEdificio.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    videoEdificio.pause();
    btnComoLlegar.focus();
}

if(btnComoLlegar && modalEdificio){
    btnComoLlegar.addEventListener("click", abrirEdificio);
    modalEdificio.querySelectorAll("[data-cerrar-edif]").forEach(function(el){
        el.addEventListener("click", cerrarEdificio);
    });
    document.addEventListener("keydown", function(e){
        if(e.key === "Escape" && modalEdificio.classList.contains("abierto")){ cerrarEdificio(); }
    });
}
});