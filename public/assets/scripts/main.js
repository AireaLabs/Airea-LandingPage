document.addEventListener("DOMContentLoaded", function () {
    iniciarMenu(); iniciarMenuLateral(); iniciarPreguntas(); iniciarContrasenas(); iniciarRegistro(); iniciarLogin(); revisarSesion(); cerrarSesion(); iniciarActualizacion(); cargarDatos(); iniciarPlanificacion(); });
// Funciones generales
function porId(id) { return document.getElementById(id); }
function ponerTexto(selector, valor) { document.querySelectorAll(selector).forEach(function (elemento) { elemento.textContent = valor; }); }
function mostrarMensaje(id, mensaje, tipo) { var elemento = porId(id); if (elemento) { elemento.textContent = mensaje; elemento.className = "form-message" + (tipo ? " " + tipo : ""); } }
function obtenerUsuarios() { try { return JSON.parse(localStorage.getItem("aireaUsuarios")) || []; } catch (error) { return []; } }
function revisarContrasena(valor) { return { largo: valor.length >= 8, mayuscula: /[A-Z]/.test(valor), minuscula: /[a-z]/.test(valor), numero: /[0-9]/.test(valor) }; }
//menus y navegación
function iniciarMenu() {
    var menu = porId("menu-toggle"), icono = document.querySelector(".menu-icon .material-symbols-rounded");
    if (!menu) { return; }
    function actualizarMenu() {
        menu.setAttribute("aria-expanded", String(menu.checked)); menu.setAttribute("aria-label", menu.checked ? "Cerrar menú" : "Abrir menú de navegación");
        if (icono) { icono.textContent = menu.checked ? "close" : "menu"; }
    }
    menu.addEventListener("change", actualizarMenu);
    document.querySelectorAll(".nav-links a").forEach(function (enlace) {
        enlace.addEventListener("click", function (evento) {
            var destino = enlace.getAttribute("href");
            var seccion = destino && destino.charAt(0) === "#" ? document.querySelector(destino) : null;
            if (seccion) { evento.preventDefault(); seccion.scrollIntoView({ behavior: "smooth" }); }
            menu.checked = false; actualizarMenu();
        });
    });
}
function iniciarMenuLateral() {
    var boton = document.querySelector("[data-sidebar-toggle]"), barra = porId("sidebar"); if (!boton || !barra) { return; }
    function cerrar() {
        barra.classList.remove("sidebar-open"); document.body.classList.remove("sidebar-open");
        boton.setAttribute("aria-expanded", "false"); boton.setAttribute("aria-label", "Abrir menú"); var icono = boton.querySelector(".material-symbols-rounded"); if (icono) { icono.textContent = "menu"; }
    }
    boton.addEventListener("click", function () {
        var abierto = !barra.classList.contains("sidebar-open"); barra.classList.toggle("sidebar-open", abierto); document.body.classList.toggle("sidebar-open", abierto);
        boton.setAttribute("aria-expanded", String(abierto)); boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú"); var icono = boton.querySelector(".material-symbols-rounded"); if (icono) { icono.textContent = abierto ? "close" : "menu"; }
    });
    barra.querySelectorAll(".sidebar-links a").forEach(function (enlace) { enlace.addEventListener("click", cerrar); });
    document.addEventListener("click", function (evento) { if (barra.classList.contains("sidebar-open") && !barra.contains(evento.target) && !boton.contains(evento.target)) { cerrar(); } });
    document.addEventListener("keydown", function (evento) { if (evento.key === "Escape") { cerrar(); } });
}
function iniciarPreguntas() {
    document.querySelectorAll(".faq-question").forEach(function (pregunta) { pregunta.addEventListener("click", function () {
        var respuesta = pregunta.nextElementSibling, icono = pregunta.querySelector(".faq-icon"), abierta = pregunta.getAttribute("aria-expanded") === "true";
        pregunta.setAttribute("aria-expanded", String(!abierta)); if (respuesta) { respuesta.hidden = abierta; } if (icono) { icono.textContent = abierta ? "add" : "remove"; }
    }); });
}
function iniciarContrasenas() {
    document.querySelectorAll("[data-password-toggle]").forEach(function (boton) { boton.addEventListener("click", function () {
        var campo = porId(boton.getAttribute("data-password-toggle")), icono = boton.querySelector(".material-symbols-rounded"); if (!campo) { return; }
        campo.type = campo.type === "password" ? "text" : "password"; var visible = campo.type === "text"; if (icono) { icono.textContent = visible ? "visibility_off" : "visibility"; } boton.setAttribute("aria-label", visible ? "Ocultar contraseña" : "Mostrar contraseña");
    }); });
}
// Registro e inicio de sesión
function actualizarRequisitos() {
    var campo = porId("register-password"); if (!campo) { return; }
    var requisitos = revisarContrasena(campo.value), nombres = ["largo", "mayuscula", "minuscula", "numero"];
    document.querySelectorAll("[data-rule]").forEach(function (regla, indice) {
        var icono = regla.querySelector(".material-symbols-rounded"), valido = requisitos[nombres[indice]];
        regla.classList.toggle("valid", valido); if (icono) { icono.textContent = valido ? "check_circle" : "radio_button_unchecked"; }
    });
}
function iniciarRegistro() {
    var formulario = porId("register-form"), campo = porId("register-password"); if (!formulario || !campo) { return; }
    campo.addEventListener("input", actualizarRequisitos); formulario.addEventListener("submit", function (evento) {
        evento.preventDefault(); if (!formulario.checkValidity()) { formulario.reportValidity(); return; }
        var nombre = porId("full-name").value.trim(), correo = porId("register-email").value.trim().toLowerCase(), contrasena = campo.value, reglas = revisarContrasena(campo.value), confirmar = porId("confirm-password").value;
        if (!reglas.largo || !reglas.mayuscula || !reglas.minuscula || !reglas.numero) { mostrarMensaje("register-message", "La contraseña no cumple todos los requisitos.", "error"); return; }
        if (contrasena !== confirmar) { mostrarMensaje("register-message", "Las contraseñas no coinciden.", "error"); return; }
        var usuarios = obtenerUsuarios(); if (usuarios.some(function (usuario) { return usuario.email === correo; })) { mostrarMensaje("register-message", "Este correo ya está registrado. Inicia sesión.", "error"); return; }
        usuarios.push({ name: nombre, email: correo, password: contrasena }); localStorage.setItem("aireaUsuarios", JSON.stringify(usuarios));
        sessionStorage.setItem("aireaSesion", JSON.stringify({ name: nombre, email: correo })); window.location.href = "inicio.html";
    });
}
function iniciarLogin() {
    var formulario = porId("login-form"); if (!formulario) { return; }
    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault(); if (!formulario.checkValidity()) { formulario.reportValidity(); return; }
        var correo = porId("email").value.trim().toLowerCase(), contrasena = porId("password").value;
        var usuario = obtenerUsuarios().find(function (item) { return item.email === correo && item.password === contrasena; });
        if (!usuario) { mostrarMensaje("login-message", "El correo o la contraseña son incorrectos.", "error"); return; }
        sessionStorage.setItem("aireaSesion", JSON.stringify({ name: usuario.name, email: usuario.email })); window.location.href = "inicio.html";
    });
}
function revisarSesion() {
    if (document.body.getAttribute("data-private-page") !== "true") { return; }
    var sesion = sessionStorage.getItem("aireaSesion"); if (!sesion) { window.location.href = "login.html"; return; }
    try {
        var usuario = JSON.parse(sesion); ponerTexto("[data-user-name]", usuario.name); ponerTexto("[data-user-initial]", usuario.name.charAt(0).toUpperCase());
        var saludo = document.querySelector("[data-user-first]"); if (saludo) { saludo.textContent = usuario.name.split(" ")[0]; }
    } catch (error) { sessionStorage.removeItem("aireaSesion"); window.location.href = "login.html"; }
}
function cerrarSesion() { document.querySelectorAll("[data-logout]").forEach(function (boton) { boton.addEventListener("click", function () { sessionStorage.removeItem("aireaSesion"); window.location.href = "../index.html"; }); }); }
function iniciarActualizacion() { var boton = document.querySelector("[data-refresh]"); if (boton) { boton.addEventListener("click", function () { window.location.reload(); }); } }
// Datos de calidad del aire
function obtenerDistritoActual(datos) { var nombre = localStorage.getItem("aireaDistrito") || "San Isidro"; return datos.distritos.find(function (distrito) { return distrito.nombre === nombre; }) || datos.distritos[0]; }
function datosAqi(aqi) {
    if (aqi <= 50) { return ["Bueno", "status-good"]; }
    if (aqi <= 100) { return ["Moderado", "status-moderate"]; }
    if (aqi <= 150) { return ["Dañino para grupos sensibles", "status-sensitive"]; }
    if (aqi <= 200) { return ["Dañino", "status-unhealthy"]; }
    if (aqi <= 300) { return ["Muy dañino", "status-hazard"]; }
    return ["Peligroso", "status-dangerous"];
}
function ponerColorAqi(elemento, aqi) {
    elemento.classList.remove("status-good", "status-moderate", "status-sensitive", "status-unhealthy", "status-hazard", "status-dangerous", "status-bad"); elemento.classList.add(datosAqi(aqi)[1]);
}
function mostrarNivel(elementos, aqi) {
    var nivel = datosAqi(aqi); elementos.forEach(function (elemento) { elemento.textContent = nivel[0]; ponerColorAqi(elemento, aqi); }); document.querySelectorAll(".aqi-value").forEach(function (elemento) { ponerColorAqi(elemento, aqi); });
}
function crearTarjeta(hora, aqi, descripcion, clase) {
    var tarjeta = document.createElement("div"), tiempo = document.createElement("span"), valor = document.createElement("strong"), nivel = document.createElement("small");
    tarjeta.className = "forecast-item " + datosAqi(aqi)[1] + (clase ? " " + clase : ""); tiempo.textContent = hora; valor.textContent = aqi; nivel.textContent = descripcion;
    tarjeta.appendChild(tiempo); tarjeta.appendChild(valor); tarjeta.appendChild(nivel); return tarjeta;
}
function mostrarDatosInicio(datos) {
    var distrito = obtenerDistritoActual(datos), resumen = document.querySelector("[data-air-summary]"), pronostico = document.querySelector("[data-home-forecast]");
    ponerTexto("[data-aqi]", distrito.aqi); ponerTexto("[data-district-name]", distrito.nombre); mostrarNivel(document.querySelectorAll("[data-level]"), distrito.aqi); ponerTexto("[data-update-date]", datos.actualizacion.fecha); ponerTexto("[data-update-time]", datos.actualizacion.hora);
    if (resumen) { resumen.textContent = distrito.aqi <= 50 ? "Condiciones favorables para actividades al aire libre." : "Se recomienda revisar las condiciones antes de realizar actividades prolongadas."; }
    if (pronostico) { pronostico.innerHTML = ""; datos.pronostico.forEach(function (item) { pronostico.appendChild(crearTarjeta(item.hora, item.aqi, datosAqi(item.aqi)[0])); }); }
}
function mostrarDatosCalidad(datos) {
    var d = obtenerDistritoActual(datos), valores = { "[data-pm25]": d.pm25, "[data-pm10]": d.pm10, "[data-pm25-row]": d.pm25 + " µg/m³", "[data-pm10-row]": d.pm10 + " µg/m³", "[data-no2]": d.no2 + " ppb", "[data-o3]": d.o3 + " ppb" };
    Object.keys(valores).forEach(function (selector) { ponerTexto(selector, valores[selector]); }); }
function mostrarDatosRecomendaciones(datos) {
    var d = obtenerDistritoActual(datos), titulo = document.querySelector("[data-recommendation-title]"), texto = document.querySelector("[data-recommendation-text]"), exterior = document.querySelector("[data-outdoor-advice]"), sensibles = document.querySelector("[data-sensitive-advice]");
    if (!titulo || !texto) { return; }
    var mensaje = d.aqi <= 50
        ? ["Condiciones favorables", "La calidad del aire es favorable para las actividades habituales al aire libre.", "Puedes mantener tu actividad habitual y revisar las condiciones antes de salir.", "Mantén las precauciones habituales y presta atención a posibles molestias."]
        : d.aqi <= 100
            ? ["Condiciones moderadas", "La calidad del aire es aceptable para la mayoría; las personas sensibles pueden requerir mayor precaución.", "Considera reducir esfuerzos prolongados si notas molestias.", "Evalúa limitar la duración de actividades intensas al aire libre."]
            : ["Se recomienda reducir la exposición", "El nivel actual señala condiciones menos favorables. Considera cambiar el horario o reducir la duración.", "Evalúa posponer actividades intensas o realizarlas en un espacio interior.", "Conviene prestar especial atención a las condiciones y reducir la exposición."];
    titulo.textContent = mensaje[0]; texto.textContent = mensaje[1]; if (exterior) { exterior.textContent = mensaje[2]; } if (sensibles) { sensibles.textContent = mensaje[3]; } }
function cargarDatos() {
    var ruta = document.body.getAttribute("data-air-data"); if (!ruta) { return; } fetch(ruta).then(function (respuesta) { if (!respuesta.ok) { throw new Error("No se pudo cargar el archivo de datos."); } return respuesta.json(); })
        .then(function (datos) { window.datosAirea = datos; mostrarDatosInicio(datos); mostrarDatosCalidad(datos); mostrarDatosRecomendaciones(datos); iniciarMapa(datos); mostrarDatosPlanificacion(datos); })
        .catch(function () { var mensaje = porId("map-message"); if (mensaje) { mensaje.textContent = "No se pudieron cargar los indicadores. Abre el proyecto con Live Server."; } });
}
// Mapa y selección de distrito
function iniciarMapa(datos) {
    var contenedor = porId("map"); if (!contenedor) { return; }
    var lista = porId("district-list"), tabla = porId("district-table"), mensaje = porId("map-message"), fallback = porId("map-fallback"), mapa = null, marcadores = [];
    function seleccionar(distrito) {
        localStorage.setItem("aireaDistrito", distrito.nombre); ponerTexto("[data-map-aqi]", "AQI " + distrito.aqi + " · " + datosAqi(distrito.aqi)[0]);
        var indicador = document.querySelector("[data-map-aqi]"); if (indicador) { ponerColorAqi(indicador, distrito.aqi); }
        if (mensaje) { mensaje.textContent = distrito.nombre + " · AQI " + distrito.aqi + " · " + datosAqi(distrito.aqi)[0]; } if (lista) { lista.querySelectorAll(".district-button").forEach(function (boton) { boton.classList.toggle("active", boton.getAttribute("data-district-name") === distrito.nombre); }); }
        if (mapa) { mapa.setView([distrito.lat, distrito.lng], 14); marcadores.forEach(function (item) { if (item.nombre === distrito.nombre) { item.marcador.openPopup(); } }); }
        else if (fallback) { fallback.src = "https://www.openstreetmap.org/export/embed.html?bbox=-77.13%2C-12.17%2C-76.88%2C-11.97&layer=mapnik&marker=" + distrito.lat + "%2C" + distrito.lng; }
    }
    if (lista) { lista.innerHTML = ""; datos.distritos.forEach(function (d) {
        var boton = document.createElement("button"), nombre = document.createElement("span"), valor = document.createElement("strong");
        boton.type = "button"; boton.className = "district-button"; boton.setAttribute("data-district-name", d.nombre);
        nombre.textContent = d.nombre; valor.textContent = "AQI " + d.aqi; valor.className = datosAqi(d.aqi)[1]; boton.appendChild(nombre); boton.appendChild(valor);
        boton.addEventListener("click", function () { seleccionar(d); }); lista.appendChild(boton);
    }); }
    if (tabla) { tabla.innerHTML = ""; datos.distritos.forEach(function (d) {
        var fila = document.createElement("div"), detalle = document.createElement("div"), nombre = document.createElement("strong"), zona = document.createElement("small"), nivel = document.createElement("span"), enlace = document.createElement("a");
        fila.className = "district-row"; nombre.textContent = d.nombre; zona.textContent = d.zona; detalle.appendChild(nombre); detalle.appendChild(zona);
        nivel.className = "status-pill " + datosAqi(d.aqi)[1]; nivel.textContent = "AQI " + d.aqi + " · " + datosAqi(d.aqi)[0];
        enlace.className = "outline-button"; enlace.href = "calidad.html"; enlace.textContent = "Ver detalle"; enlace.addEventListener("click", function () { localStorage.setItem("aireaDistrito", d.nombre); });
        fila.appendChild(detalle); fila.appendChild(nivel); fila.appendChild(enlace); tabla.appendChild(fila);
    }); }
    var actual = obtenerDistritoActual(datos);
    if (typeof L === "undefined") { if (fallback) { fallback.hidden = false; } if (mensaje) { mensaje.textContent = "El mapa interactivo no pudo cargarse. Se usará OpenStreetMap como alternativa."; } }
    else {
        mapa = L.map("map").setView([actual.lat, actual.lng], 12);
        var capa = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(mapa);
        capa.on("tileerror", function () { if (fallback) { fallback.hidden = false; } if (mensaje) { mensaje.textContent = "No se pudieron cargar las imágenes del mapa. Se usará OpenStreetMap como alternativa."; } });
        datos.distritos.forEach(function (d) { var marcador = L.marker([d.lat, d.lng]).addTo(mapa); marcador.bindPopup("<strong>" + d.nombre + "</strong><br>AQI: " + d.aqi + "<br>Nivel: " + datosAqi(d.aqi)[0]); marcador.on("click", function () { seleccionar(d); }); marcadores.push({ nombre: d.nombre, marcador: marcador }); });
        setTimeout(function () { mapa.invalidateSize(); }, 250);
    }
    var formulario = porId("district-form");
    if (formulario) { formulario.addEventListener("submit", function (evento) {
        evento.preventDefault(); var busqueda = porId("district-search").value.trim().toLowerCase(), encontrado = datos.distritos.find(function (d) { return d.nombre.toLowerCase().indexOf(busqueda) !== -1; });
        if (encontrado) { seleccionar(encontrado); } else if (mensaje) { mensaje.textContent = "No se encontró el distrito. Verifica el nombre ingresado."; }
    }); }
    var volver = document.querySelector("[data-home-location]"); if (volver) { volver.addEventListener("click", function () { porId("district-search").value = ""; seleccionar(datos.distritos[0]); }); }
    seleccionar(actual);
}
// Planificación de actividades
function mostrarDatosPlanificacion(datos) {
    var horas = document.querySelector("[data-planning-hours]"), rutas = document.querySelector("[data-planning-routes]");
    if (horas) { horas.innerHTML = ""; datos.horarios.forEach(function (item) { horas.appendChild(crearTarjeta(item.hora, item.aqi, item.aqi === 38 ? "Mejor horario" : datosAqi(item.aqi)[0], item.aqi === 38 ? "best-time" : "")); }); }
    if (rutas) { rutas.innerHTML = ""; datos.rutas.forEach(function (ruta, indice) {
        var tarjeta = document.createElement("article"), etiqueta = document.createElement("span"), nombre = document.createElement("h3"), aqi = document.createElement("strong"), descripcion = document.createElement("p");
        tarjeta.className = "route-option" + (indice === 0 ? " route-recommended" : ""); etiqueta.className = "route-tag" + (indice === 0 ? "" : " route-alt");
        etiqueta.textContent = ruta.tipo; nombre.textContent = ruta.nombre; aqi.textContent = "AQI " + ruta.aqi; aqi.className = datosAqi(ruta.aqi)[1]; descripcion.textContent = ruta.descripcion;
        tarjeta.appendChild(etiqueta); tarjeta.appendChild(nombre); tarjeta.appendChild(aqi); tarjeta.appendChild(descripcion); rutas.appendChild(tarjeta);
    }); }
}
function iniciarPlanificacion() {
    var formulario = porId("planning-form"); if (!formulario) { return; }
    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault(); if (!formulario.checkValidity()) { formulario.reportValidity(); return; }
        ponerTexto("#summary-activity", porId("activity-type").value); ponerTexto("#summary-duration", porId("duration").value + " minutos"); ponerTexto("#summary-time", porId("activity-time").value); ponerTexto("#summary-context", porId("context").value); ponerTexto("#summary-origin", porId("origin").value.trim()); ponerTexto("#summary-destination", porId("destination").value.trim());
        var actividad = porId("activity-type").value, resultado = porId("planning-result");
        if (resultado) { resultado.textContent = "Se compararon horarios y rutas para " + actividad.toLowerCase() + ". Revisa las alternativas antes de salir."; }
        mostrarMensaje("planning-message", "Se actualizó el resumen de tu actividad.", "success");
    });
}
