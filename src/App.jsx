import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

function App() {
  const [perfil, setPerfil] = useState(() => {
    const guardado = localStorage.getItem('habitflow_perfil')
    return guardado ? JSON.parse(guardado) : null
  })

  // Hábitos con soporte para frecuencia semanal y seguimiento de horas/sesiones
  const [habitos, setHabitos] = useState(() => {
    const guardados = localStorage.getItem('habitflow_habitos')
    return guardados ? JSON.parse(guardados) : [
      { id: 1, nombre: 'Gimnasio / Entrenamiento', completado: false, racha: 2, categoria: 'salud', tipoMeta: 'sesiones', metaSemanal: 3, acumuladoSemana: 2, horasSemana: 3 },
      { id: 2, nombre: 'Lectura / Estudio', completado: true, racha: 5, categoria: 'estudio', tipoMeta: 'horas', metaSemanal: 7, acumuladoSemana: 4, horasSemana: 4 },
      { id: 3, nombre: 'Tomar 2L de agua', completado: true, racha: 4, categoria: 'salud', tipoMeta: 'sesiones', metaSemanal: 7, acumuladoSemana: 5, horasSemana: 0 }
    ]
  })

  const [eventosSemana, setEventosSemana] = useState(() => {
    const guardados = localStorage.getItem('habitflow_eventos')
    return guardados ? JSON.parse(guardados) : [
      { id: 1, dia: 'Lunes', horaInicio: 8, horaFin: 10, titulo: 'Cirugía', categoria: 'estudio', fechaEspecifica: null },
      { id: 2, dia: 'Miércoles', horaInicio: 8, horaFin: 10, titulo: 'Cirugía', categoria: 'estudio', fechaEspecifica: null }
    ]
  })

  const [historial, setHistorial] = useState(() => {
    const guardado = localStorage.getItem('habitflow_historial')
    return guardado ? JSON.parse(guardado) : {
      '2026-08-11': 80,
      '2026-08-10': 60,
      '2026-08-09': 100,
      '2026-08-08': 40
    }
  })

  const fechaHoy = new Date()
  const hoyStr = fechaHoy.toISOString().split('T')[0]

  const [nuevoHabito, setNuevoHabito] = useState('')
  const [tipoMetaForm, setTipoMetaForm] = useState('sesiones')
  const [metaNumForm, setMetaNumForm] = useState(3)
  const [categoria, setCategoria] = useState('salud')
  const [vista, setVista] = useState('chat')
  const [notificacion, setNotificacion] = useState('')

  // Control del Calendario
  const [subVistaCalendario, setSubVistaCalendario] = useState('semana')
  const [diaSeleccionadoFiltro, setDiaSeleccionadoFiltro] = useState('Lunes')
  const [mesNavegacion, setMesNavegacion] = useState(new Date(fechaHoy.getFullYear(), fechaHoy.getMonth(), 1))

  // Modales
  const [eventoEditando, setEventoEditando] = useState(null)
  const [celdaSeleccionada, setCeldaSeleccionada] = useState(null)
  const [diaMesSeleccionado, setDiaMesSeleccionado] = useState(null)
  const [nuevoTituloGrilla, setNuevoTituloGrilla] = useState('')
  const [categoriaNueva, setCategoriaNueva] = useState('general')
  const [horaInicioManual, setHoraInicioManual] = useState(9)
  const [horaFinManual, setHoraFinManual] = useState(10)

  // Selector de Comparación en Progreso: 'dia' | 'semana' | 'mes'
  const [periodoComparativo, setPeriodoComparativo] = useState('semana')

  const [mensajes, setMensajes] = useState([
    {
      emisor: 'bot',
      texto: '¡Hola! Soy tu **Organizador Inteligente**. Decime qué querés agendar o qué hábito querés sumar:\n\n• "Clase de cirugía de 8 a 10 los lunes"\n• "El 30 de octubre tengo una fiesta"\n• "Quiero ir al gimnasio 3 veces por semana"',
      eventosSugeridos: null,
      habitoSugerido: null,
      tipoIntencion: null
    }
  ])
  const [inputChat, setInputChat] = useState('')

  const [pasoOnboarding, setPasoOnboarding] = useState(1)
  const [nombreInput, setNombreInput] = useState('')
  const [metasSeleccionadas, setMetasSeleccionadas] = useState([])

  const DIAS_SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
  const HORAS_GRILLA = Array.from({ length: 16 }, (_, i) => i + 7)
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

  const COLORES_CATEGORIA = {
    salud: { bg: '#064e3b', border: '#10b981', text: '#a7f3d0', bar: '#10b981' },
    estudio: { bg: '#3b0764', border: '#a855f7', text: '#e9d5ff', bar: '#a855f7' },
    trabajo: { bg: '#1e3a8a', border: '#3b82f6', text: '#bfdbfe', bar: '#3b82f6' },
    bienestar: { bg: '#7c2d12', border: '#f97316', text: '#ffedd5', bar: '#f97316' },
    general: { bg: '#27272a', border: '#71717a', text: '#e4e4e7', bar: '#71717a' }
  }

  useEffect(() => {
    if (perfil) localStorage.setItem('habitflow_perfil', JSON.stringify(perfil))
    localStorage.setItem('habitflow_habitos', JSON.stringify(habitos))
    localStorage.setItem('habitflow_eventos', JSON.stringify(eventosSemana))
    localStorage.setItem('habitflow_historial', JSON.stringify(historial))
  }, [perfil, habitos, eventosSemana, historial])

  useEffect(() => {
    if (habitos.length > 0) {
      const completados = habitos.filter(h => h.completado).length
      const pct = Math.round((completados / habitos.length) * 100)
      setHistorial(prev => ({ ...prev, [hoyStr]: pct }))
    }
  }, [habitos])

  const mostrarNotificacion = (texto) => {
    setNotificacion(texto)
    setTimeout(() => setNotificacion(''), 3000)
  }

  const parsearHora = (numStr, esPM, esAM) => {
    let h = parseInt(numStr, 10)
    if (esPM && h < 12) h += 12
    if (esAM && h === 12) h = 0
    return h
  }

  const detectarCategoria = (texto) => {
    const t = texto.toLowerCase()
    if (t.includes('gimnasio') || t.includes('gym') || t.includes('sangre') || t.includes('salud') || t.includes('agua') || t.includes('entrenar')) return 'salud'
    if (t.includes('examen') || t.includes('parcial') || t.includes('cirugia') || t.includes('clase') || t.includes('estudiar') || t.includes('leer')) return 'estudio'
    if (t.includes('trabajo') || t.includes('reunion') || t.includes('oficina')) return 'trabajo'
    if (t.includes('fiesta') || t.includes('cumpleaños') || t.includes('meditar')) return 'bienestar'
    return 'general'
  }

  const procesarIntencionYContenido = (texto) => {
    const t = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    const matchFecha = t.match(/(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/)
    const palabrasHabito = ['habito', 'todos los dias', 'veces por semana', 'veces a la semana', 'diario', 'quiero empezar', 'tomar', 'entrenar']
    const tieneHorario = /(\d{1,2})\s*(am|pm)?\s*(a|hasta|-)\s*(\d{1,2})/.test(t) || /(a las|las)\s*\d{1,2}/.test(t)

    let esHabito = palabrasHabito.some(p => t.includes(p)) && !tieneHorario && !matchFecha
    const cat = detectarCategoria(texto)

    if (esHabito) {
      let nombreHabito = texto
        .replace(/\b(quiero|empezar|el|un|habito|de|nuevo|todos|los|dias|cada|dia|diario|veces|semana)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
      
      if (!nombreHabito) nombreHabito = texto
      nombreHabito = nombreHabito.charAt(0).toUpperCase() + nombreHabito.slice(1)

      return {
        tipo: 'habito',
        habito: { nombre: nombreHabito, categoria: cat, metaSemanal: 3, tipoMeta: 'sesiones' }
      }
    } else {
      let diaNombre = 'Lunes'
      let fechaEsp = null

      if (matchFecha) {
        const numDia = matchFecha[1].padStart(2, '0')
        const nombreMes = matchFecha[2]
        const idxMes = MESES.findIndex(m => m.toLowerCase() === nombreMes)
        const numMes = String(idxMes + 1).padStart(2, '0')
        
        fechaEsp = `${fechaHoy.getFullYear()}-${numMes}-${numDia}`
        const objFecha = new Date(fechaHoy.getFullYear(), idxMes, parseInt(numDia, 10))
        const diasRef = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
        diaNombre = diasRef[objFecha.getDay()]
      }

      let hInicio = 9
      let hFin = 10
      const matchRango = t.match(/(\d{1,2})\s*(am|pm)?\s*(a|hasta|-)\s*(\d{1,2})\s*(am|pm)?/)

      if (matchRango) {
        hInicio = parsearHora(matchRango[1], matchRango[2] === 'pm', matchRango[2] === 'am')
        hFin = parsearHora(matchRango[4], matchRango[5] === 'pm' || matchRango[2] === 'pm', matchRango[5] === 'am')
      }

      let titulo = texto
        .replace(/(\d{1,2})\s*(am|pm)?\s*(a|hasta|-)\s*(\d{1,2})\s*(am|pm)?/gi, '')
        .replace(/\d{1,2}\s*(am|pm)/gi, '')
        .replace(/(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/gi, '')
        .replace(/\b(lunes|martes|miércoles|miercoles|jueves|viernes|sábado|sabado|domingo)\b/gi, '')
        .replace(/\b(tengo|un|examen|final|parcial|clase|fiesta|de|el|la|los|las|a las)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim()

      if (!titulo || titulo.length < 2) titulo = 'Evento Especial'
      titulo = titulo.charAt(0).toUpperCase() + titulo.slice(1)

      return {
        tipo: 'calendario',
        eventos: [{
          dia: diaNombre, horaInicio: hInicio, horaFin: hFin, titulo, categoria: cat, fechaEspecifica: fechaEsp, seleccionado: true
        }],
        habitoAlternativo: titulo
      }
    }
  }

  const enviarMensajeChat = (e) => {
    e.preventDefault()
    if (!inputChat.trim()) return

    const mensajeTexto = inputChat.trim()
    setInputChat('')

    const nuevosMensajes = [...mensajes, { emisor: 'usuario', texto: mensajeTexto }]
    const resultado = procesarIntencionYContenido(mensajeTexto)

    if (resultado.tipo === 'habito') {
      setMensajes([
        ...nuevosMensajes,
        {
          emisor: 'bot',
          texto: `Detecté que querés crear un nuevo **Hábito**:`,
          tipoIntencion: 'habito',
          habitoSugerido: resultado.habito
        }
      ])
    } else {
      const esFecha = resultado.eventos[0]?.fechaEspecifica
      setMensajes([
        ...nuevosMensajes,
        {
          emisor: 'bot',
          texto: esFecha 
            ? `Detecté un **Evento para el ${resultado.eventos[0].fechaEspecifica}**:`
            : `Detecté un **Evento de Calendario**:`,
          tipoIntencion: 'calendario',
          eventosSugeridos: resultado.eventos,
          habitoSugerido: { nombre: resultado.habitoAlternativo, categoria: resultado.eventos[0]?.categoria || 'general' }
        }
      ])
    }
  }

  const cambiarTipoIntencionChat = (msgIndex, nuevoTipo) => {
    const copiaMsgs = [...mensajes]
    copiaMsgs[msgIndex].tipoIntencion = nuevoTipo
    setMensajes(copiaMsgs)
  }

  const agregarEventosAlPlan = (listaEventos) => {
    const seleccionados = listaEventos.filter(ev => ev.seleccionado !== false)
    if (seleccionados.length === 0) return

    const nuevosEventos = seleccionados.map(ev => ({
      id: Date.now() + Math.random(),
      dia: ev.dia, horaInicio: ev.horaInicio, horaFin: ev.horaFin, titulo: ev.titulo,
      categoria: ev.categoria || 'general', fechaEspecifica: ev.fechaEspecifica || null
    }))

    setEventosSemana([...eventosSemana, ...nuevosEventos])
    mostrarNotificacion(`✨ ${nuevosEventos.length} evento(s) guardado(s)`)
  }

  const agregarHabitoDesdeChat = (habitoObj) => {
    setHabitos([
      ...habitos,
      {
        id: Date.now(), nombre: habitoObj.nombre, completado: false, racha: 0,
        categoria: habitoObj.categoria || 'general', tipoMeta: 'sesiones', metaSemanal: 3, acumuladoSemana: 0, horasSemana: 0
      }
    ])
    mostrarNotificacion(`🎯 Hábito "${habitoObj.nombre}" creado`)
  }

  const registrarProgresoHabito = (id, deltaSesion = 1, deltaHoras = 0) => {
    setHabitos(habitos.map(h => {
      if (h.id === id) {
        const nuevoAcum = Math.max(0, (h.acumuladoSemana || 0) + deltaSesion)
        const nuevasHoras = Math.max(0, (h.horasSemana || 0) + deltaHoras)
        return {
          ...h,
          acumuladoSemana: nuevoAcum,
          horasSemana: nuevasHoras,
          completado: nuevoAcum >= (h.metaSemanal || 1)
        }
      }
      return h
    }))
    mostrarNotificacion('📈 Progreso de hábito actualizado')
  }

  const toggleHabito = (id) => {
    setHabitos(habitos.map(h => {
      if (h.id === id) {
        const estadoNuevo = !h.completado
        const rachaActual = h.racha || 0
        return {
          ...h,
          completado: estadoNuevo,
          racha: estadoNuevo ? rachaActual + 1 : Math.max(0, rachaActual - 1),
          acumuladoSemana: estadoNuevo ? Math.max((h.acumuladoSemana || 0), 1) : 0
        }
      }
      return h
    }))
  }

  const agregarHabitoManual = (e) => {
    e.preventDefault()
    if (!nuevoHabito.trim()) return

    setHabitos([
      ...habitos,
      {
        id: Date.now(), nombre: nuevoHabito.trim(), completado: false, racha: 0,
        categoria, tipoMeta: tipoMetaForm, metaSemanal: Number(metaNumForm), acumuladoSemana: 0, horasSemana: 0
      }
    ])
    setNuevoHabito('')
    mostrarNotificacion('🎯 Hábito añadido correctamente')
  }

  // Generación de Datos para el Gráfico Desglosado
  const obtenerDatosDesglosadosPorHabito = () => {
    const dias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
    return dias.map((dia, idx) => {
      const objetoDia = { dia }
      habitos.forEach(h => {
        // Simulación visual proporcional al progreso de la semana
        const valorBase = Math.round((h.acumuladoSemana || 1) * (1 + (idx % 3) * 0.3))
        objetoDia[h.nombre] = Math.min(valorBase, 5)
      })
      return objetoDia
    })
  }

  // Cálculos para la Comparativa Temporal
  const calcularComparativa = () => {
    if (periodoComparativo === 'dia') {
      const ayerStr = new Date(fechaHoy.setDate(fechaHoy.getDate() - 1)).toISOString().split('T')[0]
      const hoyPct = historial[hoyStr] || 80
      const ayerPct = historial[ayerStr] || 60
      const dif = hoyPct - ayerPct
      return { actual: `${hoyPct}%`, previo: `${ayerPct}% (Ayer)`, dif: `${dif >= 0 ? '+' : ''}${dif}%`, positivo: dif >= 0, label: 'Hoy vs Ayer' }
    } else if (periodoComparativo === 'semana') {
      const actual = 78
      const previo = 65
      const dif = actual - previo
      return { actual: `${actual}%`, previo: `${previo}% (Semana Ant.)`, dif: `+${dif}%`, positivo: true, label: 'Esta Semana vs Semana Pasada' }
    } else {
      const actual = 82
      const previo = 74
      const dif = actual - previo
      return { actual: `${actual}%`, previo: `${previo}% (Mes Ant.)`, dif: `+${dif}%`, positivo: true, label: 'Este Mes vs Mes Pasado' }
    }
  }

  const obtenerMatrizMes = (year, monthIndex) => {
    const primerDia = new Date(year, monthIndex, 1)
    const ultimoDia = new Date(year, monthIndex + 1, 0)
    let diaSemanaInicio = primerDia.getDay() - 1
    if (diaSemanaInicio === -1) diaSemanaInicio = 6

    const dias = []
    for (let i = 0; i < diaSemanaInicio; i++) dias.push(null)
    for (let d = 1; d <= ultimoDia.getDate(); d++) {
      const mStr = String(monthIndex + 1).padStart(2, '0')
      const dStr = String(d).padStart(2, '0')
      dias.push({ numero: d, fechaStr: `${year}-${mStr}-${dStr}` })
    }
    return dias
  }

  const cambiarMes = (delta) => {
    setMesNavegacion(new Date(mesNavegacion.getFullYear(), mesNavegacion.getMonth() + delta, 1))
  }

  if (!perfil) {
    return (
      <div style={{ backgroundColor: '#09090b', minHeight: '100vh', color: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: '-apple-system, sans-serif' }}>
        <div style={{ width: '100%', maxWidth: '400px', backgroundColor: '#121215', padding: '32px', borderRadius: '16px', border: '1px solid #27272a' }}>
          <h2 style={{ fontSize: '1.8rem', margin: '0 0 6px 0', fontWeight: '800' }}>HabitFlow ⚡</h2>
          <p style={{ color: '#a1a1aa', fontSize: '0.88rem', marginBottom: '24px' }}>Organizador personal interactivo</p>

          {pasoOnboarding === 1 && (
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.88rem', color: '#e4e4e7' }}>¿Cómo querés que te llamemos?</label>
              <input
                type="text" placeholder="Ingresá tu nombre..." value={nombreInput} onChange={e => setNombreInput(e.target.value)}
                style={{ width: '100%', padding: '12px', backgroundColor: '#09090b', border: '1px solid #27272a', color: '#fff', borderRadius: '8px', marginBottom: '20px', outline: 'none', boxSizing: 'border-box' }}
              />
              <button disabled={!nombreInput.trim()} onClick={() => setPasoOnboarding(2)} style={{ width: '100%', padding: '12px', backgroundColor: '#fff', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                Comenzar →
              </button>
            </div>
          )}

          {pasoOnboarding === 2 && (
            <div>
              <label style={{ display: 'block', marginBottom: '12px', fontSize: '0.9rem', fontWeight: '600', color: '#e4e4e7' }}>¿Qué áreas querés potenciar?</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                {[
                  { id: 'fitness', titulo: 'Entrenamiento y Salud', emoji: '💪' },
                  { id: 'estudio', titulo: 'Estudio y Exámenes', emoji: '📚' },
                  { id: 'productividad', titulo: 'Trabajo y Proyectos', emoji: '⚡' },
                  { id: 'bienestar', titulo: 'Bienestar y Eventos', emoji: '🧘' }
                ].map(item => {
                  const selec = metasSeleccionadas.includes(item.id)
                  return (
                    <button
                      key={item.id}
                      onClick={() => setMetasSeleccionadas(prev => selec ? prev.filter(m => m !== item.id) : [...prev, item.id])}
                      style={{ padding: '12px 14px', borderRadius: '8px', backgroundColor: selec ? '#ffffff' : '#09090b', color: selec ? '#000' : '#fff', border: '1px solid #27272a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                    >
                      <span>{item.emoji} {item.titulo}</span>
                      <span>{selec ? '✓' : '+'}</span>
                    </button>
                  )
                })}
              </div>
              <button disabled={metasSeleccionadas.length === 0} onClick={() => setPerfil({ nombre: nombreInput, metas: metasSeleccionadas })} style={{ width: '100%', padding: '12px', backgroundColor: '#fff', color: '#000', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                Entrar a mi Panel 🚀
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  const total = habitos.length
  const completados = habitos.filter((h) => h.completado).length
  const porcentaje = total > 0 ? Math.round((completados / total) * 100) : 0
  const compData = calcularComparativa()

  return (
    <div style={{ backgroundColor: '#09090b', minHeight: '100vh', color: '#fafafa', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', display: 'flex' }}>
      
      {/* NOTIFICACIÓN FLOTANTE */}
      {notificacion && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', backgroundColor: '#ffffff', color: '#000000', padding: '12px 20px', borderRadius: '8px', fontWeight: '600', fontSize: '0.88rem', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', zIndex: 1000 }}>
          {notificacion}
        </div>
      )}

      {/* BARRA LATERAL */}
      <aside style={{ width: '250px', backgroundColor: '#121215', borderRight: '1px solid #27272a', padding: '24px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <div style={{ padding: '0 12px 20px 12px', borderBottom: '1px solid #27272a', marginBottom: '20px' }}>
            <h1 style={{ fontSize: '1.3rem', fontWeight: '800', margin: 0, color: '#fff' }}>HabitFlow</h1>
            <p style={{ margin: '4px 0 0 0', color: '#a1a1aa', fontSize: '0.82rem' }}>{perfil.nombre}</p>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {[
              { id: 'chat', label: '💬 Organizador Inteligente' },
              { id: 'planificar', label: '📅 Mi Calendario' },
              { id: 'habitos', label: '✅ Mis Hábitos' },
              { id: 'graficos', label: '📊 Mi Progreso & Analytics' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setVista(tab.id)}
                style={{
                  padding: '12px 14px', borderRadius: '8px', textAlign: 'left',
                  backgroundColor: vista === tab.id ? '#27272a' : 'transparent',
                  color: vista === tab.id ? '#ffffff' : '#a1a1aa',
                  border: 'none', fontWeight: vista === tab.id ? '600' : '400',
                  fontSize: '0.88rem', cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div style={{ borderTop: '1px solid #27272a', paddingTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.78rem', color: '#71717a' }}>HabitFlow v2.2</span>
          <button onClick={() => { if(confirm('¿Reiniciar aplicación?')) { localStorage.clear(); window.location.reload(); } }} style={{ background: 'none', border: 'none', color: '#a1a1aa', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }}>
            Salir
          </button>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL */}
      <main style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>

        {/* 1. SECCIÓN MI PROGRESO & ANALYTICS AVANZADO */}
        {vista === 'graficos' && (
          <div style={{ maxWidth: '900px' }}>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.5rem', margin: 0, fontWeight: '700' }}>Mi Progreso y Análisis de Hábitos</h2>
              <p style={{ color: '#71717a', fontSize: '0.88rem', margin: '4px 0 0 0' }}>Seguimiento individual, horas acumuladas y comparativa histórica</p>
            </div>

            {/* A. TARJETAS DE COMPARACIÓN TEMPORAL */}
            <div style={{ backgroundColor: '#121215', border: '1px solid #27272a', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1.05rem', margin: 0, fontWeight: '600' }}>Comparativa Histórica</h3>
                <div style={{ display: 'flex', backgroundColor: '#09090b', padding: '3px', borderRadius: '6px', border: '1px solid #27272a' }}>
                  {['dia', 'semana', 'mes'].map(p => (
                    <button
                      key={p}
                      onClick={() => setPeriodoComparativo(p)}
                      style={{
                        padding: '4px 12px', borderRadius: '4px', fontSize: '0.78rem', fontWeight: 'bold', border: 'none', cursor: 'pointer',
                        backgroundColor: periodoComparativo === p ? '#fff' : 'transparent',
                        color: periodoComparativo === p ? '#000' : '#a1a1aa'
                      }}
                    >
                      {p === 'dia' ? 'Día vs Ayer' : p === 'semana' ? 'Esta Semana' : 'Este Mes'}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                <div style={{ backgroundColor: '#09090b', padding: '16px', borderRadius: '8px', border: '1px solid #27272a' }}>
                  <span style={{ fontSize: '0.8rem', color: '#71717a', display: 'block' }}>Rendimiento Actual</span>
                  <span style={{ fontSize: '1.8rem', fontWeight: '800', color: '#fff' }}>{compData.actual}</span>
                </div>
                <div style={{ backgroundColor: '#09090b', padding: '16px', borderRadius: '8px', border: '1px solid #27272a' }}>
                  <span style={{ fontSize: '0.8rem', color: '#71717a', display: 'block' }}>Período Anterior</span>
                  <span style={{ fontSize: '1.8rem', fontWeight: '800', color: '#a1a1aa' }}>{compData.previo}</span>
                </div>
                <div style={{ backgroundColor: '#09090b', padding: '16px', borderRadius: '8px', border: '1px solid #27272a' }}>
                  <span style={{ fontSize: '0.8rem', color: '#71717a', display: 'block' }}>Diferencia / Evolución</span>
                  <span style={{ fontSize: '1.8rem', fontWeight: '800', color: compData.positivo ? '#10b981' : '#ef4444' }}>
                    {compData.dif}
                  </span>
                </div>
              </div>
            </div>

            {/* B. TRACKING INDIVIDUAL HÁBITO POR HÁBITO */}
            <div style={{ backgroundColor: '#121215', border: '1px solid #27272a', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1.05rem', margin: '0 0 16px 0', fontWeight: '600' }}>Metas Individuales de esta Semana</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {habitos.map(h => {
                  const meta = h.metaSemanal || 3
                  const actual = h.acumuladoSemana || 0
                  const pct = Math.min(100, Math.round((actual / meta) * 100))
                  const estiloCat = COLORES_CATEGORIA[h.categoria] || COLORES_CATEGORIA.general

                  return (
                    <div key={h.id} style={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', padding: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <div>
                          <span style={{ fontWeight: '700', fontSize: '0.95rem', color: '#fff' }}>{h.nombre}</span>
                          <span style={{ marginLeft: '10px', fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', backgroundColor: estiloCat.bg, color: estiloCat.text }}>
                            {h.categoria}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: actual >= meta ? '#10b981' : '#a1a1aa' }}>
                            {actual} de {meta} {h.tipoMeta === 'horas' ? 'horas' : 'veces'}
                          </span>
                          <button
                            onClick={() => registrarProgresoHabito(h.id, 1, h.tipoMeta === 'horas' ? 1 : 0)}
                            style={{ backgroundColor: '#18181b', color: '#fff', border: '1px solid #3f3f46', borderRadius: '6px', padding: '4px 10px', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 'bold' }}
                          >
                            + Registrar
                          </button>
                        </div>
                      </div>

                      {/* BARRA DE PROGRESO INDIVIDUAL */}
                      <div style={{ width: '100%', height: '8px', backgroundColor: '#18181b', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', backgroundColor: estiloCat.bar, transition: 'width 0.4s ease' }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* C. GRÁFICO DE APORTES POR HÁBITO */}
            <div style={{ backgroundColor: '#121215', border: '1px solid #27272a', borderRadius: '12px', padding: '24px' }}>
              <h3 style={{ fontSize: '1.05rem', margin: '0 0 16px 0', fontWeight: '600' }}>Distribución Semanal de Hábitos</h3>
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={obtenerDatosDesglosadosPorHabito()}>
                    <XAxis dataKey="dia" stroke="#71717a" tickLine={false} fontSize={13} />
                    <YAxis hide={true} />
                    <Tooltip contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }} />
                    <Legend wrapperStyle={{ paddingTop: '10px' }} />
                    {habitos.map((h, i) => {
                      const colores = ['#10b981', '#a855f7', '#3b82f6', '#f97316', '#e4e4e7']
                      return <Bar key={h.id} dataKey={h.nombre} stackId="a" fill={colores[i % colores.length]} radius={i === habitos.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]} />
                    })}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        )}

        {/* 2. CALENDARIO */}
        {vista === 'planificar' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '1.5rem', margin: 0, fontWeight: '700' }}>Calendario</h2>
                <p style={{ color: '#71717a', fontSize: '0.88rem', margin: '4px 0 0 0' }}>Planificación de rutina y eventos especiales</p>
              </div>

              <div style={{ display: 'flex', backgroundColor: '#18181b', padding: '4px', borderRadius: '8px', border: '1px solid #27272a' }}>
                <button onClick={() => setSubVistaCalendario('semana')} style={{ padding: '6px 14px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 'bold', border: 'none', cursor: 'pointer', backgroundColor: subVistaCalendario === 'semana' ? '#fff' : 'transparent', color: subVistaCalendario === 'semana' ? '#000' : '#a1a1aa' }}>
                  Semana
                </button>
                <button onClick={() => setSubVistaCalendario('dia')} style={{ padding: '6px 14px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 'bold', border: 'none', cursor: 'pointer', backgroundColor: subVistaCalendario === 'dia' ? '#fff' : 'transparent', color: subVistaCalendario === 'dia' ? '#000' : '#a1a1aa' }}>
                  Día ({diaSeleccionadoFiltro})
                </button>
                <button onClick={() => setSubVistaCalendario('mes')} style={{ padding: '6px 14px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 'bold', border: 'none', cursor: 'pointer', backgroundColor: subVistaCalendario === 'mes' ? '#fff' : 'transparent', color: subVistaCalendario === 'mes' ? '#000' : '#a1a1aa' }}>
                  Vista Mensual
                </button>
              </div>
            </div>

            {subVistaCalendario === 'semana' && (
              <div style={{ backgroundColor: '#121215', border: '1px solid #27272a', borderRadius: '12px', padding: '20px', overflowX: 'auto' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '70px repeat(7, minmax(120px, 1fr))', gap: '8px' }}>
                  <div style={{ padding: '10px', color: '#71717a', fontSize: '0.75rem', fontWeight: 'bold' }}>HORA</div>
                  {DIAS_SEMANA.map(dia => (
                    <button key={dia} onClick={() => { setDiaSeleccionadoFiltro(dia); setSubVistaCalendario('dia'); }} style={{ padding: '10px', textAlign: 'center', backgroundColor: '#18181b', color: '#fff', borderRadius: '6px', fontWeight: '700', fontSize: '0.85rem', border: '1px solid #27272a', cursor: 'pointer' }}>
                      {dia} 🔍
                    </button>
                  ))}

                  {HORAS_GRILLA.map(hora => (
                    <div key={hora} style={{ display: 'contents' }}>
                      <div style={{ padding: '12px 0', color: '#71717a', fontSize: '0.78rem', fontWeight: '600', borderTop: '1px solid #27272a' }}>
                        {`${hora.toString().padStart(2, '0')}:00`}
                      </div>

                      {DIAS_SEMANA.map(dia => {
                        const evs = eventosSemana.filter(e => e.dia.toLowerCase() === dia.toLowerCase() && e.horaInicio <= hora && hora < e.horaFin)
                        return (
                          <div key={dia} onClick={() => { setCeldaSeleccionada({ dia, hora }); setHoraInicioManual(hora); setHoraFinManual(hora + 1); }} style={{ minHeight: '48px', borderTop: '1px solid #27272a', backgroundColor: '#09090b', borderRadius: '4px', padding: '4px', cursor: 'pointer' }}>
                            {evs.map(ev => {
                              if (ev.horaInicio === hora) {
                                const estiloCat = COLORES_CATEGORIA[ev.categoria] || COLORES_CATEGORIA.general
                                return (
                                  <div key={ev.id} onClick={(e) => { e.stopPropagation(); setEventoEditando(ev); }} style={{ backgroundColor: estiloCat.bg, borderLeft: `3px solid ${estiloCat.border}`, borderRadius: '4px', padding: '6px 8px', marginBottom: '4px' }}>
                                    <div style={{ fontSize: '0.8rem', fontWeight: '600', color: estiloCat.text }}>{ev.titulo}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#a1a1aa' }}>{ev.horaInicio}:00 - {ev.horaFin}:00 hs</div>
                                  </div>
                                )
                              }
                              return null
                            })}
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {subVistaCalendario === 'dia' && (
              <div style={{ backgroundColor: '#121215', border: '1px solid #27272a', borderRadius: '12px', padding: '24px' }}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                  {DIAS_SEMANA.map(d => (
                    <button key={d} onClick={() => setDiaSeleccionadoFiltro(d)} style={{ padding: '8px 14px', borderRadius: '6px', fontSize: '0.82rem', border: '1px solid #27272a', cursor: 'pointer', backgroundColor: diaSeleccionadoFiltro === d ? '#fff' : '#09090b', color: diaSeleccionadoFiltro === d ? '#000' : '#fff' }}>
                      {d}
                    </button>
                  ))}
                </div>
                <h3 style={{ marginTop: 0, marginBottom: '16px' }}>Agenda del {diaSeleccionadoFiltro}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {HORAS_GRILLA.map(hora => {
                    const evs = eventosSemana.filter(e => e.dia.toLowerCase() === diaSeleccionadoFiltro.toLowerCase() && e.horaInicio <= hora && hora < e.horaFin)
                    return (
                      <div key={hora} onClick={() => { setCeldaSeleccionada({ dia: diaSeleccionadoFiltro, hora }); setHoraInicioManual(hora); setHoraFinManual(hora + 1); }} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px', backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', cursor: 'pointer' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#71717a', width: '60px' }}>{`${hora.toString().padStart(2, '0')}:00`}</span>
                        <div style={{ flex: 1 }}>
                          {evs.length === 0 ? <span style={{ fontSize: '0.8rem', color: '#3f3f46' }}>+ Agregar actividad</span> : evs.map(ev => (
                            <div key={ev.id} onClick={(e) => { e.stopPropagation(); setEventoEditando(ev); }} style={{ backgroundColor: COLORES_CATEGORIA[ev.categoria]?.bg || '#27272a', borderLeft: `4px solid ${COLORES_CATEGORIA[ev.categoria]?.border || '#fff'}`, padding: '8px 12px', borderRadius: '6px' }}>
                              <div style={{ fontWeight: 'bold', color: '#fff' }}>{ev.titulo}</div>
                              <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>{ev.horaInicio}:00 - {ev.horaFin}:00 hs</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {subVistaCalendario === 'mes' && (
              <div style={{ backgroundColor: '#121215', border: '1px solid #27272a', borderRadius: '12px', padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <button onClick={() => cambiarMes(-1)} style={{ backgroundColor: '#18181b', color: '#fff', border: '1px solid #27272a', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>← Anterior</button>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>{MESES[mesNavegacion.getMonth()]} {mesNavegacion.getFullYear()}</h3>
                  <button onClick={() => cambiarMes(1)} style={{ backgroundColor: '#18181b', color: '#fff', border: '1px solid #27272a', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Siguiente →</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
                  {DIAS_SEMANA.map(d => (
                    <div key={d} style={{ textAlign: 'center', padding: '8px', backgroundColor: '#18181b', color: '#a1a1aa', fontWeight: 'bold', fontSize: '0.8rem', borderRadius: '4px' }}>
                      {d.slice(0, 3)}
                    </div>
                  ))}

                  {obtenerMatrizMes(mesNavegacion.getFullYear(), mesNavegacion.getMonth()).map((celda, idx) => {
                    if (!celda) return <div key={idx} style={{ height: '90px' }} />
                    const esHoy = celda.fechaStr === hoyStr
                    const eventosEsaFecha = eventosSemana.filter(e => e.fechaEspecifica === celda.fechaStr)

                    return (
                      <div key={idx} onClick={() => setDiaMesSeleccionado(celda)} style={{ height: '90px', backgroundColor: '#09090b', border: esHoy ? '2px solid #3b82f6' : '1px solid #27272a', borderRadius: '6px', padding: '6px', cursor: 'pointer' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: esHoy ? '#3b82f6' : '#a1a1aa' }}>{celda.numero}</span>
                          {esHoy && <span style={{ fontSize: '0.65rem', backgroundColor: '#3b82f6', color: '#fff', padding: '1px 4px', borderRadius: '4px' }}>Hoy</span>}
                        </div>
                        <div style={{ marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px', overflowY: 'auto', maxHeight: '55px' }}>
                          {eventosEsaFecha.map(ev => (
                            <div key={ev.id} onClick={(e) => { e.stopPropagation(); setEventoEditando(ev); }} style={{ backgroundColor: COLORES_CATEGORIA[ev.categoria]?.bg || '#27272a', borderLeft: `2px solid ${COLORES_CATEGORIA[ev.categoria]?.border || '#fff'}`, padding: '2px 4px', borderRadius: '3px', fontSize: '0.68rem', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              📌 {ev.titulo}
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODAL EDITAR EVENTO */}
        {eventoEditando && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
            <div style={{ backgroundColor: '#141414', border: '1px solid #27272a', padding: '24px', borderRadius: '12px', width: '340px' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem' }}>Editar Actividad</h3>
              <form onSubmit={(e) => { e.preventDefault(); setEventosSemana(eventosSemana.map(ev => ev.id === eventoEditando.id ? eventoEditando : ev)); setEventoEditando(null); mostrarNotificacion('Cambios guardados'); }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input type="text" value={eventoEditando.titulo} onChange={e => setEventoEditando({ ...eventoEditando, titulo: e.target.value })} style={{ width: '100%', padding: '10px', backgroundColor: '#000', border: '1px solid #333', color: '#fff', borderRadius: '6px' }} />
                <select value={eventoEditando.categoria || 'general'} onChange={e => setEventoEditando({ ...eventoEditando, categoria: e.target.value })} style={{ width: '100%', padding: '10px', backgroundColor: '#000', border: '1px solid #333', color: '#fff', borderRadius: '6px' }}>
                  <option value="salud">💪 Salud / Fitness</option>
                  <option value="estudio">📚 Estudio / Examen</option>
                  <option value="trabajo">⚡ Trabajo</option>
                  <option value="bienestar">🧘 Bienestar / Evento</option>
                  <option value="general">📌 General</option>
                </select>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" onClick={() => { setEventosSemana(eventosSemana.filter(e => e.id !== eventoEditando.id)); setEventoEditando(null); }} style={{ padding: '10px', backgroundColor: 'transparent', border: '1px solid #ef4444', color: '#ef4444', borderRadius: '6px' }}>Eliminar</button>
                  <button type="submit" style={{ flex: 1, padding: '10px', backgroundColor: '#fff', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 'bold' }}>Guardar</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL AGENDAR EN GRILLA */}
        {celdaSeleccionada && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
            <div style={{ backgroundColor: '#141414', border: '1px solid #27272a', padding: '24px', borderRadius: '12px', width: '340px' }}>
              <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem' }}>Agendar evento manual</h3>
              <p style={{ margin: '0 0 16px 0', fontSize: '0.8rem', color: '#a1a1aa' }}>{celdaSeleccionada.dia} a las {celdaSeleccionada.hora}:00 hs</p>
              <form onSubmit={(e) => { e.preventDefault(); if(!nuevoTituloGrilla.trim()) return; setEventosSemana([...eventosSemana, { id: Date.now(), dia: celdaSeleccionada.dia, horaInicio: horaInicioManual, horaFin: horaFinManual, titulo: nuevoTituloGrilla.trim(), categoria: categoriaNueva }]); setCeldaSeleccionada(null); setNuevoTituloGrilla(''); mostrarNotificacion('Actividad guardada'); }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input type="text" placeholder="Ej: Sacar sangre, Gimnasio..." value={nuevoTituloGrilla} onChange={e => setNuevoTituloGrilla(e.target.value)} autoFocus style={{ width: '100%', padding: '10px', backgroundColor: '#000', border: '1px solid #333', color: '#fff', borderRadius: '6px' }} />
                <select value={categoriaNueva} onChange={e => setCategoriaNueva(e.target.value)} style={{ padding: '10px', backgroundColor: '#000', border: '1px solid #333', color: '#fff', borderRadius: '6px' }}>
                  <option value="salud">💪 Salud / Médico</option>
                  <option value="estudio">📚 Estudio / Clase</option>
                  <option value="trabajo">⚡ Trabajo</option>
                  <option value="bienestar">🧘 Bienestar / Fiesta</option>
                  <option value="general">📌 General</option>
                </select>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" onClick={() => setCeldaSeleccionada(null)} style={{ flex: 1, padding: '10px', backgroundColor: 'transparent', border: '1px solid #333', color: '#a1a1aa', borderRadius: '6px' }}>Cancelar</button>
                  <button type="submit" style={{ flex: 1, padding: '10px', backgroundColor: '#fff', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 'bold' }}>Agendar</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL AGENDAR FECHA DESDE MES */}
        {diaMesSeleccionado && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
            <div style={{ backgroundColor: '#141414', border: '1px solid #27272a', padding: '24px', borderRadius: '12px', width: '340px' }}>
              <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem' }}>Agendar evento para fecha</h3>
              <p style={{ margin: '0 0 16px 0', fontSize: '0.8rem', color: '#3b82f6', fontWeight: 'bold' }}>📅 Fecha: {diaMesSeleccionado.fechaStr}</p>
              <form onSubmit={(e) => { e.preventDefault(); if(!nuevoTituloGrilla.trim()) return; setEventosSemana([...eventosSemana, { id: Date.now(), dia: 'Lunes', horaInicio: 18, horaFin: 20, titulo: nuevoTituloGrilla.trim(), categoria: categoriaNueva, fechaEspecifica: diaMesSeleccionado.fechaStr }]); setDiaMesSeleccionado(null); setNuevoTituloGrilla(''); mostrarNotificacion(`Evento guardado para ${diaMesSeleccionado.fechaStr}`); }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input type="text" placeholder="Ej: Fiesta 30 de octubre, Examen..." value={nuevoTituloGrilla} onChange={e => setNuevoTituloGrilla(e.target.value)} autoFocus style={{ width: '100%', padding: '10px', backgroundColor: '#000', border: '1px solid #333', color: '#fff', borderRadius: '6px' }} />
                <select value={categoriaNueva} onChange={e => setCategoriaNueva(e.target.value)} style={{ padding: '10px', backgroundColor: '#000', border: '1px solid #333', color: '#fff', borderRadius: '6px' }}>
                  <option value="bienestar">🧘 Bienestar / Fiesta / Evento</option>
                  <option value="estudio">📚 Estudio / Examen</option>
                  <option value="salud">💪 Salud / Médico</option>
                  <option value="trabajo">⚡ Trabajo</option>
                  <option value="general">📌 General</option>
                </select>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" onClick={() => setDiaMesSeleccionado(null)} style={{ flex: 1, padding: '10px', backgroundColor: 'transparent', border: '1px solid #333', color: '#a1a1aa', borderRadius: '6px' }}>Cancelar</button>
                  <button type="submit" style={{ flex: 1, padding: '10px', backgroundColor: '#fff', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 'bold' }}>Agendar en el Mes</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 3. CHAT INTELIGENTE */}
        {vista === 'chat' && (
          <div style={{ maxWidth: '750px', margin: '0 auto', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', backgroundColor: '#121215', border: '1px solid #27272a', borderRadius: '12px', padding: '20px', boxSizing: 'border-box' }}>
            <div style={{ marginBottom: '12px' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0, fontWeight: '700' }}>Organizador Inteligente</h3>
              <p style={{ color: '#71717a', fontSize: '0.8rem', margin: '2px 0 0 0' }}>Escribí tus eventos o hábitos y los organizamos automáticamente</p>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px', paddingRight: '6px' }}>
              {mensajes.map((msg, msgIdx) => (
                <div key={msgIdx} style={{ alignSelf: msg.emisor === 'usuario' ? 'flex-end' : 'flex-start', maxWidth: '85%', backgroundColor: msg.emisor === 'usuario' ? '#fff' : '#18181b', color: msg.emisor === 'usuario' ? '#000' : '#fff', padding: '12px 16px', borderRadius: '12px', fontSize: '0.88rem' }}>
                  <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{msg.texto}</p>

                  {msg.emisor === 'bot' && (msg.eventosSugeridos || msg.habitoSugerido) && (
                    <div style={{ marginTop: '12px' }}>
                      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                        <button onClick={() => cambiarTipoIntencionChat(msgIdx, 'calendario')} style={{ flex: 1, padding: '6px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold', backgroundColor: msg.tipoIntencion === 'calendario' ? '#3b82f6' : '#27272a', color: msg.tipoIntencion === 'calendario' ? '#fff' : '#a1a1aa', border: 'none', cursor: 'pointer' }}>
                          📅 Evento Calendario
                        </button>
                        <button onClick={() => cambiarTipoIntencionChat(msgIdx, 'habito')} style={{ flex: 1, padding: '6px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold', backgroundColor: msg.tipoIntencion === 'habito' ? '#10b981' : '#27272a', color: msg.tipoIntencion === 'habito' ? '#fff' : '#a1a1aa', border: 'none', cursor: 'pointer' }}>
                          🎯 Hábito Diario
                        </button>
                      </div>

                      {msg.tipoIntencion === 'calendario' && msg.eventosSugeridos && (
                        <div style={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', padding: '12px' }}>
                          {msg.eventosSugeridos.map((ev, evIdx) => (
                            <div key={evIdx} style={{ fontSize: '0.83rem', color: '#fff', marginBottom: '6px' }}>
                              📌 <b>{ev.titulo}</b><br />
                              <span style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>📅 {ev.dia} {ev.fechaEspecifica ? `(${ev.fechaEspecifica})` : ''} | ⏰ {ev.horaInicio}:00 hs</span>
                            </div>
                          ))}
                          <button onClick={() => agregarEventosAlPlan(msg.eventosSugeridos)} style={{ width: '100%', marginTop: '8px', backgroundColor: '#fff', color: '#000', border: 'none', borderRadius: '6px', padding: '8px', fontSize: '0.8rem', fontWeight: 'bold', cursor: 'pointer' }}>
                            + Confirmar y Agregar al Calendario
                          </button>
                        </div>
                      )}

                      {msg.tipoIntencion === 'habito' && msg.habitoSugerido && (
                        <div style={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', padding: '12px' }}>
                          <div style={{ fontSize: '0.85rem', color: '#fff', marginBottom: '8px' }}>🎯 <b>{msg.habitoSugerido.nombre}</b></div>
                          <button onClick={() => agregarHabitoDesdeChat(msg.habitoSugerido)} style={{ width: '100%', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px', fontSize: '0.8rem', fontWeight: 'bold', cursor: 'pointer' }}>
                            + Guardar como Hábito
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={enviarMensajeChat} style={{ display: 'flex', gap: '10px', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #27272a' }}>
              <input type="text" placeholder="Ej: Ir al gimnasio 3 veces por semana..." value={inputChat} onChange={e => setInputChat(e.target.value)} style={{ flex: 1, backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', padding: '12px 16px', color: '#fff', fontSize: '0.88rem', outline: 'none' }} />
              <button type="submit" disabled={!inputChat.trim()} style={{ backgroundColor: '#fff', color: '#000', border: 'none', borderRadius: '8px', padding: '0 20px', fontWeight: 'bold', cursor: 'pointer', opacity: !inputChat.trim() ? 0.5 : 1 }}>
                Enviar
              </button>
            </form>
          </div>
        )}

        {/* 4. MIS HÁBITOS */}
        {vista === 'habitos' && (
          <div style={{ maxWidth: '750px' }}>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.5rem', margin: 0, fontWeight: '700' }}>Hábitos Diarios y Metas</h2>
              <p style={{ color: '#71717a', fontSize: '0.88rem', margin: '4px 0 0 0' }}>Configurá objetivos por veces a la semana u horas dedicadas</p>
            </div>

            <form onSubmit={agregarHabitoManual} style={{ display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: '#121215', padding: '18px', borderRadius: '12px', border: '1px solid #27272a', marginBottom: '24px' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text" placeholder="Nombre del hábito (ej: Gimnasio, Estudiar...)" value={nuevoHabito} onChange={(e) => setNuevoHabito(e.target.value)}
                  style={{ flex: 1, backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px', padding: '12px 16px', color: '#fff', fontSize: '0.88rem', outline: 'none' }}
                />
                <select value={categoria} onChange={e => setCategoria(e.target.value)} style={{ backgroundColor: '#09090b', color: '#a1a1aa', border: '1px solid #27272a', borderRadius: '8px', padding: '0 12px', fontSize: '0.85rem' }}>
                  <option value="estudio">📚 Estudio</option>
                  <option value="salud">💪 Salud</option>
                  <option value="trabajo">⚡ Trabajo</option>
                  <option value="bienestar">🧘 Bienestar</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', color: '#a1a1aa' }}>Objetivo semanal:</span>
                <input type="number" min="1" max="50" value={metaNumForm} onChange={e => setMetaNumForm(e.target.value)} style={{ width: '70px', backgroundColor: '#09090b', border: '1px solid #27272a', color: '#fff', borderRadius: '6px', padding: '8px', fontSize: '0.85rem' }} />
                <select value={tipoMetaForm} onChange={e => setTipoMetaForm(e.target.value)} style={{ backgroundColor: '#09090b', color: '#a1a1aa', border: '1px solid #27272a', borderRadius: '6px', padding: '8px', fontSize: '0.85rem' }}>
                  <option value="sesiones">Sesiones / Veces por semana</option>
                  <option value="horas">Horas totales por semana</option>
                </select>
                <button type="submit" style={{ marginLeft: 'auto', backgroundColor: '#fff', color: '#000', border: 'none', borderRadius: '8px', padding: '10px 20px', fontWeight: 'bold', cursor: 'pointer' }}>
                  Añadir Hábito
                </button>
              </div>
            </form>

            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {habitos.map((habito) => (
                <li key={habito.id} style={{ backgroundColor: '#121215', border: '1px solid #27272a', borderRadius: '10px', padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div onClick={() => toggleHabito(habito.id)} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', flex: 1 }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '6px', border: habito.completado ? '1px solid #fff' : '1px solid #52525b', backgroundColor: habito.completado ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: 'bold', fontSize: '13px' }}>
                      {habito.completado ? '✓' : ''}
                    </div>
                    <span style={{ color: habito.completado ? '#52525b' : '#fafafa', textDecoration: habito.completado ? 'line-through' : 'none', fontSize: '0.95rem', fontWeight: '500' }}>
                      {habito.nombre}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontSize: '0.8rem', backgroundColor: '#27272a', color: '#fff', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold' }}>
                      {habito.acumuladoSemana || 0} / {habito.metaSemanal || 3} {habito.tipoMeta === 'horas' ? 'hrs' : 'veces'}
                    </span>
                    <button onClick={() => setHabitos(habitos.filter(h => h.id !== habito.id))} style={{ background: 'none', border: 'none', color: '#52525b', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

      </main>
    </div>
  )
}

export default App