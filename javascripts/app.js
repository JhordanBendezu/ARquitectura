import { createClient } from 'https://esm.sh/@supabase/supabase-js'

const SUPABASE_URL = 'https://bxjqdsnekmbldvfnjvpg.supabase.co'
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ4anFkc25la21ibGR2Zm5qdnBnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4NjUyODUsImV4cCI6MjA3NDQ0MTI4NX0.ibjF_Icj3C81g5fRO6yuOhCxCyCzN7M_SCSjvUXSPwc'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

const form = document.getElementById('formPerfil')
const tabla = document.getElementById('tablaPerfiles')
const msgBox = document.getElementById('msg')

window.logout = function () {
  localStorage.clear()
  window.location.href = 'index.html'
}

function pseudoEncrypt(text) {
  return btoa(text.split('').reverse().join(''))
}

function pseudoDecrypt(text) {
  try {
    return atob(text).split('').reverse().join('')
  } catch {
    return '(ilegible)'
  }
}

function ocultarParcial(password) {
  if (!password || password.length < 2) return '***'
  return password.slice(0, 2) + '***'
}

function showMessage(msg, type) {
  msgBox.textContent = msg
  msgBox.className = 'msg ' + type
}

async function cargarPerfiles() {
  const { data, error } = await supabase.from('perfil').select('*').order('created_at', { ascending: false })

  if (error) return showMessage('❌ Error al cargar perfiles', 'error')

  tabla.innerHTML = ''
  data.forEach((p) => {
    const decodificada = p.password ? pseudoDecrypt(p.password) : ''
    const passwordMostrada = ocultarParcial(decodificada)

    const fila = document.createElement('tr')
    fila.innerHTML = `
      <td>${p.nombre}</td>
      <td>${p.email}</td>
      <td>${p.role}</td>
      <td>${passwordMostrada}</td>
      <td><button class="btn-delete" onclick="eliminarPerfil('${p.id}')">Eliminar</button></td>
    `
    tabla.appendChild(fila)
  })
}

function generarCorreo() {
  const nombreInput = document.getElementById('nombre').value.trim().toLowerCase()
  const apellidoInput = document.getElementById('apellido').value.trim().toLowerCase()
  const rol = document.getElementById('rol').value.trim().toLowerCase()
  const emailField = document.getElementById('email')

  if (!nombreInput || !apellidoInput || !rol) {
    emailField.value = ''
    return
  }

  const primerNombre = nombreInput.split(' ')[0]
  const inicialApellido = apellidoInput.charAt(0)

  let dominio = ''
  if (rol === 'docente') dominio = '@institutocajas.edu.pe'
  else if (rol === 'evaluador') dominio = '@evainstitutocajas.edu.pe'
  else if (rol === 'admin') dominio = '@adinstitutocajas.edu.pe'

  emailField.value = inicialApellido + primerNombre + dominio
}

document.getElementById('nombre').addEventListener('input', generarCorreo)
document.getElementById('apellido').addEventListener('input', generarCorreo)
document.getElementById('rol').addEventListener('change', generarCorreo)

form.addEventListener('submit', async (e) => {
  e.preventDefault()

  const nombre = document.getElementById('nombre').value.trim()
  const apellido = document.getElementById('apellido').value.trim()
  const email = document.getElementById('email').value.trim()
  const rol = document.getElementById('rol').value.trim().toLowerCase()
  const passwordPlano = document.getElementById('password').value.trim()

  const password = pseudoEncrypt(passwordPlano)
  const nombreCompleto = `${nombre} ${apellido}`

  const { error } = await supabase.from('perfil').insert([{ nombre: nombreCompleto, email, password, role: rol }])

  if (error) showMessage('❌ Error al registrar perfil', 'error')
  else {
    showMessage(`Perfil registrado. Correo generado: ${email}`, 'success')
    form.reset()
    document.getElementById('email').value = ''
    cargarPerfiles()
  }
})

window.eliminarPerfil = async (id) => {
  if (confirm('¿Seguro que deseas eliminar este perfil?')) {
    const { error } = await supabase.from('perfil').delete().eq('id', id)
    if (error) showMessage('❌ Error al eliminar', 'error')
    else {
      showMessage('Perfil eliminado', 'success')
      cargarPerfiles()
    }
  }
}

cargarPerfiles()

// Botón mostrar/ocultar tabla
const tablaElement = document.querySelector('table')
const btnMostrar = document.getElementById('btnMostrarRegistros')

btnMostrar.addEventListener('click', () => {
  if (tablaElement.style.display === 'none') {
    tablaElement.style.display = 'table'
    btnMostrar.textContent = 'Ocultar registros'
  } else {
    tablaElement.style.display = 'none'
    btnMostrar.textContent = 'Mostrar registros'
  }
})
