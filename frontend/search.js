const api = '/api/vehicles'
document.addEventListener('DOMContentLoaded', ()=>{
  const input = document.getElementById('search-input')
  const btn = document.getElementById('search-btn')
  const back = document.getElementById('back')
  const results = document.getElementById('results')
  function getQueryParam(name){
    const params = new URLSearchParams(window.location.search)
    return params.get(name) || ''
  }

  async function doSearch(q){
    const query = (typeof q === 'undefined') ? input.value.trim() : q
  const res = await fetch(query ? `${api}?q=${encodeURIComponent(query)}` : api, {credentials: 'same-origin'})
    const data = await res.json()
    if(!Array.isArray(data)) { results.innerText = 'No results'; return }
    const rows = data.map(v=>{
      return `<tr><td>${v.id}</td><td>${v.registration_number}</td><td>${v.owner_name}</td><td><button data-id="${v.id}" class="del">Delete</button></td></tr>`
    }).join('')
    results.innerHTML = '<table border="1"><tr><th>ID</th><th>Registration</th><th>Owner</th><th>Actions</th></tr>' + rows + '</table>'

    // attach delete handlers
    results.querySelectorAll('.del').forEach(b=>{
      b.addEventListener('click', async (ev)=>{
        const id = ev.target.dataset.id
        if(!confirm('Delete vehicle id '+id+'?')) return
  const r = await fetch(`${api}/${id}`, {method:'DELETE', credentials: 'same-origin'})
        if(r.status === 200){
          doSearch(input.value)
        } else if(r.status === 403){
          const d = await r.json()
          alert(d.message || 'Forbidden')
        } else if(r.status === 401){
          alert('Login required')
          location.href = '/login'
        } else {
          const d = await r.json()
          alert(d.error || 'Delete failed')
        }
      })
    })
  }

  btn.addEventListener('click', ()=> doSearch())
  back.addEventListener('click', ()=> location.href='/')

  // auto-run if q param is present
  const q0 = getQueryParam('q')
  if(q0){ input.value = q0; doSearch(q0) } else { doSearch('') }

  // logout button
  const logoutBtn = document.getElementById('logoutBtn')
  if(logoutBtn){
    logoutBtn.addEventListener('click', async ()=>{
      await fetch('/api/logout', {method:'POST'});
      location.href = '/login'
    })
  }
})
