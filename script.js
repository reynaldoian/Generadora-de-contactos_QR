document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const form = document.getElementById('contact-form');
    const nombreInput = document.getElementById('nombre');
    const telefonoInput = document.getElementById('telefono');
    const emailInput = document.getElementById('email');
    const empresaInput = document.getElementById('empresa');
    const cargoInput = document.getElementById('cargo');
    const generarBtn = document.getElementById('generar-btn');
    const limpiarBtn = document.getElementById('limpiar-btn');
    const qrContainer = document.getElementById('qr-container');
    const qrcodeDiv = document.getElementById('qrcode');
    const descargarBtn = document.getElementById('descargar-btn');
    const nuevoQrBtn = document.getElementById('nuevo-qr-btn');
    const notification = document.getElementById('notification');
    
    // Elementos de error
    const nombreError = document.getElementById('nombre-error');
    const telefonoError = document.getElementById('telefono-error');
    const emailError = document.getElementById('email-error');
    
    // Event Listeners
    generarBtn.addEventListener('click', generarQR);
    limpiarBtn.addEventListener('click', limpiarFormulario);
    descargarBtn.addEventListener('click', descargarQR);
    nuevoQrBtn.addEventListener('click', function() {
        form.scrollIntoView({ behavior: 'smooth' });
    });
    
    // Validación en tiempo real
    nombreInput.addEventListener('input', function() {
        validateNombre();
    });
    
    telefonoInput.addEventListener('input', function() {
        validateTelefono();
    });
    
    emailInput.addEventListener('input', function() {
        validateEmail();
    });
    
    // Funciones de validación
    function validateNombre() {
        const nombre = nombreInput.value.trim();
        if (!nombre) {
            showError(nombreError, 'El nombre es obligatorio');
            return false;
        } else {
            hideError(nombreError);
            return true;
        }
    }
    
    function validateTelefono() {
        const telefono = telefonoInput.value.trim();
        if (!telefono) {
            showError(telefonoError, 'El teléfono es obligatorio');
            return false;
        } else if (!/^\d{7,15}$/.test(telefono.replace(/\s/g, ''))) {
            showError(telefonoError, 'El teléfono debe contener solo números (7-15 dígitos)');
            return false;
        } else {
            hideError(telefonoError);
            return true;
        }
    }
    
    function validateEmail() {
        const email = emailInput.value.trim();
        if (email && !isValidEmail(email)) {
            showError(emailError, 'Por favor, introduce un email válido');
            return false;
        } else {
            hideError(emailError);
            return true;
        }
    }
    
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
    
    function showError(element, message) {
        element.textContent = message;
        element.classList.add('show');
    }
    
    function hideError(element) {
        element.textContent = '';
        element.classList.remove('show');
    }
    
    // Función principal para generar el QR
    function generarQR() {
        const isNombreValid = validateNombre();
        const isTelefonoValid = validateTelefono();
        const isEmailValid = validateEmail();
        
        if (!isNombreValid || !isTelefonoValid || !isEmailValid) {
            showNotification('Por favor, corrige los errores en el formulario', 'error');
            return;
        }
        
        const nombre = nombreInput.value.trim();
        const telefono = telefonoInput.value.trim();
        const email = emailInput.value.trim();
        const empresa = empresaInput.value.trim();
        const cargo = cargoInput.value.trim();
        
        // Separar el nombre en Nombre / Apellidos
        const partes = nombre.split(" ");
        const apellido = partes.slice(1).join(" ") || "";
        const nombreSolo = partes[0];
        
        // Formato vCard COMPLETO (compatible Android + iPhone)
        let vcard = `BEGIN:VCARD
VERSION:3.0
N:${apellido};${nombreSolo};;;
FN:${nombre}`;
        
        if (empresa) vcard += `\nORG:${empresa}`;
        if (cargo) vcard += `\nTITLE:${cargo}`;
        
        vcard += `\nTEL;TYPE=CELL:${telefono}`;
        
        if (email) vcard += `\nEMAIL:${email}`;
        
        vcard += `\nEND:VCARD`;
        
        // Limpiar QR previo
        qrcodeDiv.innerHTML = "";
        
        // Generar QR con animación de carga
        showNotification('Generando código QR...', 'success');
        
        setTimeout(() => {
            // Generar QR
            new QRCode(qrcodeDiv, {
                text: vcard,
                width: 250,
                height: 250,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });
            
            // Mostrar contenedor del QR
            qrContainer.classList.remove('hidden');
            qrContainer.scrollIntoView({ behavior: 'smooth' });
            
            showNotification('Código QR generado correctamente', 'success');
        }, 500);
    }
    
    function limpiarFormulario() {
        form.reset();
        hideError(nombreError);
        hideError(telefonoError);
        hideError(emailError);
        qrContainer.classList.add('hidden');
        showNotification('Formulario limpiado', 'success');
    }
    
    function descargarQR() {
        const canvas = qrcodeDiv.querySelector('canvas');
        if (canvas) {
            const link = document.createElement('a');
            link.download = `contacto-qr-${Date.now()}.png`;
            link.href = canvas.toDataURL();
            link.click();
            showNotification('Código QR descargado', 'success');
        }
    }
    
    function showNotification(message, type) {
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
});