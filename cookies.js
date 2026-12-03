/* cookies.js: aviso de cookies de Google Analytics (consentimiento previo, RGPD / LSSI).
 *
 * La etiqueta de GA4 (seo.GA4) arranca con el modo de consentimiento de Google:
 * en el EEE, Reino Unido y Suiza analytics_storage empieza «denied» (sin cookies) y
 * solo pasa a «granted» si el lector acepta aquí. Fuera de esas regiones GA funciona
 * como siempre y no se pregunta.
 *
 * El aviso se enseña a quien no ha elegido todavía y (a) tiene una zona horaria de
 * Europa o de Canarias, o (b) está en /es/ o /herramientas/, las secciones para España.
 * La elección se guarda en localStorage («zw-cookies» = «si» | «no»).
 * Cualquier elemento con data-cookies-cambiar vuelve a abrir el aviso.
 */
(function () {
  "use strict";
  var CLAVE = "zw-cookies";

  var lee = function () {
    try { return localStorage.getItem(CLAVE); } catch (e) { return null; }
  };
  var guarda = function (v) {
    try { localStorage.setItem(CLAVE, v); } catch (e) {}
  };
  var consiente = function (si) {
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", { analytics_storage: si ? "granted" : "denied" });
    }
  };
  // al rechazar, borra las cookies _ga que hubiera de una aceptación anterior
  var borraGa = function () {
    var dominios = ["", location.hostname, "." + location.hostname.replace(/^www\./, "")];
    document.cookie.split(";").forEach(function (c) {
      var nombre = c.split("=")[0].trim();
      if (nombre.indexOf("_ga") !== 0) return;
      dominios.forEach(function (d) {
        document.cookie = nombre + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
      });
    });
  };

  var enEuropa = function () {
    try {
      var z = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      return z.indexOf("Europe/") === 0 || z === "Atlantic/Canary" || z === "Atlantic/Madeira"
        || z === "Atlantic/Azores" || z === "Atlantic/Reykjavik" || z === "Africa/Ceuta";
    } catch (e) { return false; }
  };
  var seccionEspana = /^\/(es|herramientas)(\/|$)/.test(location.pathname);
  var es = (document.documentElement.lang || "").toLowerCase().indexOf("es") === 0;

  var TEXTOS = es ? {
    texto: "Usamos cookies de Google Analytics para contar las visitas y saber qué artículos se leen. Solo se instalan si las aceptas.",
    si: "Aceptar", no: "Rechazar", mas: "Política de privacidad", masNota: " (en inglés)", etiqueta: "Aviso de cookies"
  } : {
    texto: "We use Google Analytics cookies to count visits and see which articles are read. They are only set if you accept.",
    si: "Accept", no: "Reject", mas: "Privacy policy", masNota: "", etiqueta: "Cookie notice"
  };

  var aviso = null;
  var cierra = function () {
    if (aviso && aviso.parentNode) aviso.parentNode.removeChild(aviso);
    aviso = null;
  };
  var elige = function (si) {
    guarda(si ? "si" : "no");
    consiente(si);
    if (!si) borraGa();
    cierra();
  };

  var muestra = function () {
    if (aviso) return;
    aviso = document.createElement("section");
    aviso.className = "aviso-cookies";
    aviso.setAttribute("role", "region");
    aviso.setAttribute("aria-label", TEXTOS.etiqueta);
    var p = document.createElement("p");
    p.className = "aviso-cookies-texto";
    p.appendChild(document.createTextNode(TEXTOS.texto + " "));
    var a = document.createElement("a");
    a.href = "/privacy-policy/";
    a.textContent = TEXTOS.mas;
    p.appendChild(a);
    if (TEXTOS.masNota) p.appendChild(document.createTextNode(TEXTOS.masNota));
    p.appendChild(document.createTextNode("."));
    var botones = document.createElement("div");
    botones.className = "aviso-cookies-botones";
    [[TEXTOS.no, false], [TEXTOS.si, true]].forEach(function (b) {
      var boton = document.createElement("button");
      boton.type = "button";
      boton.className = "aviso-cookies-boton";
      boton.textContent = b[0];
      boton.addEventListener("click", function () { elige(b[1]); });
      botones.appendChild(boton);
    });
    aviso.appendChild(p);
    aviso.appendChild(botones);
    document.body.appendChild(aviso);
  };

  var arranca = function () {
    document.querySelectorAll("[data-cookies-cambiar]").forEach(function (el) {
      el.hidden = false;
      el.addEventListener("click", function (e) {
        e.preventDefault();
        try { localStorage.removeItem(CLAVE); } catch (err) {}
        muestra();
      });
    });
    if (lee() === null && (enEuropa() || seccionEspana)) muestra();
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arranca);
  else arranca();
})();
