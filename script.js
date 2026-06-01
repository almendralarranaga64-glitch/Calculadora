/* 
   script.js - Calculadora
   Actividad Evaluativa EPE1
   Contiene toda la lógica de conversión y
   el manejo de eventos del DOM. */


// OBJETO de conversiones: cada tipo tiene sus
// unidades con un factor respecto a la unidad base
// Longitud base: metro | Peso base: gramo
// Temperatura: conversión directa por fórmulas

const CONVERSIONES = {
    longitud: {
        label: "Longitud",
        unidades: {
            "milímetro":  0.001,
            "centímetro": 0.01,
            "metro":      1,
            "kilómetro":  1000
        }
    },
    peso: {
        label: "Peso / Masa",
        unidades: {
            "gramo":      1,
            "kilogramo":  1000,
            "libra":      453.592,
            "onza":       28.3495
        }
    },
    temperatura: {
        label: "Temperatura",
        unidades: {
            "Celsius":    "C",
            "Fahrenheit": "F",
            "Kelvin":     "K"
        }
    }
};


// REFERENCIAS al DOM

const selTipo         = document.getElementById("sel-tipo");
const selOrigen       = document.getElementById("sel-unidad-origen");
const selDestino      = document.getElementById("sel-unidad-destino");
const inpValor        = document.getElementById("inp-valor");
const inpResultado    = document.getElementById("inp-resultado");
const btnCalcular     = document.getElementById("btn-calcular");
const btnLimpiar      = document.getElementById("btn-limpiar");
const msgError        = document.getElementById("msg-error");

// Secciones de navegación
const secCalc  = document.getElementById("seccion-calculadora");
const secHome  = document.getElementById("seccion-home");
const secImc   = document.getElementById("seccion-imc");

// Links del menú lateral
const navLinks = document.querySelectorAll("#sidebar nav a");


// FUNCIÓN: cargar unidades según tipo seleccionado
// Se ejecuta al cambiar el <select> de tipo

function cargarUnidades() {
    const tipo = selTipo.value;
    selOrigen.innerHTML  = "";
    selDestino.innerHTML = "";

    if (!tipo) return;

    const unidades = Object.keys(CONVERSIONES[tipo].unidades);
    unidades.forEach(function(u) {
        const optO = document.createElement("option");
        optO.value = u;
        optO.textContent = u;
        selOrigen.appendChild(optO);

        const optD = document.createElement("option");
        optD.value = u;
        optD.textContent = u;
        selDestino.appendChild(optD);
    });

    // Seleccionar segunda opción como destino por defecto
    if (selDestino.options.length > 1) {
        selDestino.selectedIndex = 1;
    }

    inpResultado.value = "";
    msgError.textContent = "";
}


// FUNCIÓN: convertir temperatura
// Recibe valor numérico, unidad origen y destino
// Retorna el valor convertido

function convertirTemperatura(valor, origen, destino) {
    // Primero convertir a Celsius como unidad puente
    let celsius;
    switch (origen) {
        case "Celsius":    celsius = valor; break;
        case "Fahrenheit": celsius = (valor - 32) * 5 / 9; break;
        case "Kelvin":     celsius = valor - 273.15; break;
    }
    // Luego de Celsius al destino
    switch (destino) {
        case "Celsius":    return celsius;
        case "Fahrenheit": return celsius * 9 / 5 + 32;
        case "Kelvin":     return celsius + 273.15;
    }
}


// FUNCIÓN PRINCIPAL: calcular conversión
// Se ejecuta al presionar el botón "Calcular"

function calcular() {
    msgError.textContent = "";
    inpResultado.value   = "";

    const tipo    = selTipo.value;
    const origen  = selOrigen.value;
    const destino = selDestino.value;
    const valor   = parseFloat(inpValor.value);

    // Validaciones
    if (!tipo) {
        msgError.textContent = "Selecciona un tipo de conversión.";
        return;
    }
    if (isNaN(valor)) {
        msgError.textContent = "Ingresa un valor numérico válido.";
        inpValor.focus();
        return;
    }
    if (origen === destino) {
        inpResultado.value = valor.toString();
        return;
    }

    let resultado;

    if (tipo === "temperatura") {
        resultado = convertirTemperatura(valor, origen, destino);
    } else {
        // Conversión por factores: valor → unidad base → destino
        const factores   = CONVERSIONES[tipo].unidades;
        const enBase     = valor * factores[origen];
        resultado        = enBase / factores[destino];
    }

    // Redondear a 6 decimales y eliminar ceros finales
    resultado = parseFloat(resultado.toFixed(6));
    inpResultado.value = resultado.toString();
}


// FUNCIÓN: limpiar campos del formulario

function limpiar() {
    inpValor.value       = "";
    inpResultado.value   = "";
    msgError.textContent = "";
    selTipo.selectedIndex = 0;
    selOrigen.innerHTML  = "";
    selDestino.innerHTML = "";
    inpValor.focus();
}


// FUNCIÓN: mostrar sección de navegación
// Oculta las demás y muestra la indicada

function mostrarSeccion(seccion) {
    secCalc.style.display = "none";
    secHome.style.display = "none";
    secImc.style.display  = "none";

    if (seccion === "calc") secCalc.style.display = "block";
    if (seccion === "home") secHome.style.display = "block";
    if (seccion === "imc")  secImc.style.display  = "block";

    // Actualizar clase activa en menú
    navLinks.forEach(function(link) { link.classList.remove("activo"); });
    const activo = document.querySelector(`[data-seccion="${seccion}"]`);
    if (activo) activo.classList.add("activo");
}


// EVENTOS

// Cambio de tipo de conversión → recargar unidades
selTipo.addEventListener("change", cargarUnidades);

// Clic en Calcular
btnCalcular.addEventListener("click", calcular);

// Clic en Limpiar
btnLimpiar.addEventListener("click", limpiar);

// Enter en el input de valor también calcula
inpValor.addEventListener("keydown", function(e) {
    if (e.key === "Enter") calcular();
});

// Navegación lateral
navLinks.forEach(function(link) {
    link.addEventListener("click", function(e) {
        e.preventDefault();
        const sec = this.getAttribute("data-seccion");
        mostrarSeccion(sec);
    });
});

// INICIALIZACIÓN al cargar la página

window.addEventListener("DOMContentLoaded", function() {
    mostrarSeccion("calc");
    // No precargar unidades hasta que el usuario elija tipo
});
