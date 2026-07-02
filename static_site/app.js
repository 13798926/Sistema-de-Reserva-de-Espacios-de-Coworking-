function byId(id){return document.getElementById(id)}

function loadReservas(){
  const raw = localStorage.getItem('reservas') || '[]'
  return JSON.parse(raw)
}

function saveReservas(arr){
  localStorage.setItem('reservas', JSON.stringify(arr))
}

function showAlert(msg, type='success'){
  const a = document.createElement('div')
  a.className = `alert alert-${type} alert-dismissible`
  a.innerHTML = `${msg}<button class="btn-close" data-bs-dismiss="alert"></button>`
  byId('alerts').appendChild(a)
  setTimeout(()=>a.remove(), 4000)
}

function render(tableData){
  const tbody = document.querySelector('#tblReservas tbody')
  tbody.innerHTML = ''
  if(!tableData.length){
    tbody.innerHTML = '<tr><td colspan="7">No hay reservas.</td></tr>'
    return
  }
  for(const r of tableData){
    const tr = document.createElement('tr')
    tr.innerHTML = `<td><strong>${r.cliente}</strong></td><td>${r.sala}</td><td>${r.fecha}</td><td>${r.inicio}</td><td>${r.fin}</td><td><span class="badge bg-light text-dark">${r.estado}</span></td><td><button class="btn btn-sm btn-outline-primary" onclick="edit(${r.id})">Editar</button> <button class="btn btn-sm btn-outline-danger" onclick="remove(${r.id})">Eliminar</button></td>`
    tbody.appendChild(tr)
  }
}

function nextId(){
  const id = parseInt(localStorage.getItem('lastId')||'0',10)+1
  localStorage.setItem('lastId', id)
  return id
}

function validateReserva(obj){
  if(!obj.cliente||!obj.sala||!obj.fecha||!obj.inicio||!obj.fin||!obj.estado) return 'Todos los campos son obligatorios.'
  const si = obj.inicio
  const sf = obj.fin
  if(si>=sf) return 'La hora de inicio debe ser menor que la de finalización.'
  // comprobar solapamientos
  const arr = loadReservas()
  for(const r of arr){
    if(r.sala===obj.sala && r.fecha===obj.fecha){
      if(obj.id && r.id===obj.id) continue
      if(Math.max(si, r.inicio) < Math.min(sf, r.fin)) return 'Conflicto: solapamiento en misma sala.'
    }
  }
  return null
}

document.addEventListener('DOMContentLoaded', ()=>{
  render(loadReservas())
  updateStats()

  byId('formReserva').addEventListener('submit', (e)=>{
    e.preventDefault()
    const id = byId('resId').value ? parseInt(byId('resId').value,10):null
    const obj = {id:id,cliente:byId('cliente').value.trim(),sala:byId('sala').value.trim(),fecha:byId('fecha').value,inicio:byId('inicio').value,fin:byId('fin').value,estado:byId('estado').value}
    const err = validateReserva(obj)
    if(err){ showAlert(err,'danger'); return }
    const arr = loadReservas()
    if(id){
      const idx = arr.findIndex(x=>x.id===id)
      if(idx>=0) arr[idx]=obj
      showAlert('Reserva actualizada','success')
    } else {
      obj.id = nextId()
      arr.push(obj)
      showAlert('Reserva registrada','success')
    }
    saveReservas(arr)
    render(arr)
    updateStats()
    byId('formReserva').reset()
    byId('formTitle').innerText='Registrar Reserva'
    byId('resId').value=''
  })

  byId('btnClear').addEventListener('click', ()=>{ byId('formReserva').reset(); byId('resId').value=''; byId('formTitle').innerText='Registrar Reserva' })
  byId('btnBuscar').addEventListener('click', ()=>{
    const qc = byId('qCliente').value.trim().toLowerCase()
    const qs = byId('qSala').value.trim().toLowerCase()
    let arr = loadReservas()
    if(qc) arr = arr.filter(r=>r.cliente.toLowerCase().includes(qc))
    if(qs) arr = arr.filter(r=>r.sala.toLowerCase().includes(qs))
    render(arr)
  })
  byId('btnMostrarTodos').addEventListener('click', ()=>{ render(loadReservas()) })
})

function updateStats(){
  const arr = loadReservas()
  byId('totalCount').innerText = arr.length
  byId('countReserved').innerText = arr.filter(x=>x.estado==='Reservada').length
}

function edit(id){
  const arr = loadReservas()
  const r = arr.find(x=>x.id===id)
  if(!r) return
  byId('resId').value = r.id
  byId('cliente').value = r.cliente
  byId('sala').value = r.sala
  byId('fecha').value = r.fecha
  byId('inicio').value = r.inicio
  byId('fin').value = r.fin
  byId('estado').value = r.estado
  byId('formTitle').innerText = 'Editar Reserva'
}

function remove(id){
  if(!confirm('Eliminar reserva?')) return
  let arr = loadReservas()
  arr = arr.filter(x=>x.id!==id)
  saveReservas(arr)
  render(arr)
  showAlert('Reserva eliminada','success')
}
