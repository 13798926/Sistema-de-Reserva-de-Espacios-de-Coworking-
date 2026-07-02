function $(id){return document.getElementById(id)}

document.addEventListener('DOMContentLoaded', ()=>{
  const btnClear = $('btnClear')
  if(btnClear) btnClear.addEventListener('click', ()=>{ $('formReserva').reset(); })

  const btnCancel = $('btnCancelEdit')
  if(btnCancel) btnCancel.addEventListener('click', ()=>{ $('editPanel').style.display='none'; })

  const btnSave = $('btnSaveEdit')
  if(btnSave) btnSave.addEventListener('click', async ()=>{
    const id = $('edit_id').value
    const form = document.getElementById('formEdit')
    form.action = `/reservations/${id}/update`
    form.method = 'post'
    form.submit()
  })
})

async function fillEdit(id){
  const res = await fetch(`/api/reservations/${id}`)
  const data = await res.json()
  $('edit_id').value = data.id
  $('edit_cliente').value = data.cliente
  $('edit_sala').value = data.sala
  $('edit_fecha').value = data.fecha
  $('edit_inicio').value = data.inicio
  $('edit_fin').value = data.fin
  $('edit_estado').value = data.estado
  $('editPanel').style.display = 'block'
  window.scrollTo({top: document.body.scrollHeight, behavior:'smooth'})
}
