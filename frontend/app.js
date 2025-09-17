const api = '/api/vehicles'

async function fetchVehicles(q){
  const url = q ? `${api}?q=${encodeURIComponent(q)}` : api
  const res = await fetch(url)
  const data = await res.json()
  const tbody = document.querySelector('#vehicles-table tbody')
  tbody.innerHTML = ''
  for(const v of data){
    const tr = document.createElement('tr')
    tr.innerHTML = `
      <td>${v.id}</td>
      <td>${v.registration_number}</td>
      <td>${v.owner_name}</td>
      <td>${v.make}</td>
      <td>${v.model}</td>
      <td>${v.year}</td>
      <td>${v.color||''}</td>
      <td>
        <button data-id="${v.id}" class="edit">Edit</button>
        <button data-id="${v.id}" class="delete">Delete</button>
      </td>
    `
    tbody.appendChild(tr)
  }
}

document.addEventListener('DOMContentLoaded', ()=>{
  const searchInput = document.getElementById('search-input')
  const searchBtn = document.getElementById('search-btn')
  const clearBtn = document.getElementById('clear-btn')
  const tabSearch = document.getElementById('tab-search')
  const tabAdd = document.getElementById('tab-add')
  const searchSection = document.getElementById('search-section')
  const addSection = document.getElementById('add-section')

  function showSearch(){ searchSection.style.display='block'; addSection.style.display='none' }
  function showAdd(){ searchSection.style.display='none'; addSection.style.display='block' }

  function doFetch(){ fetchVehicles(searchInput.value.trim()) }

  // default view
  showSearch()
  tabSearch.classList.add('active')
  doFetch()

  tabSearch.addEventListener('click', ()=>{ 
    showSearch(); 
    tabSearch.classList.add('active')
    tabAdd.classList.remove('active')
    doFetch()
  })
  tabAdd.addEventListener('click', ()=>{ 
    showAdd(); 
    tabAdd.classList.add('active')
    tabSearch.classList.remove('active')
    // focus first input in add form for convenience
    const first = document.querySelector('#add-form input[name=registration_number]')
    if(first) first.focus()
  })

  searchBtn.addEventListener('click', doFetch)
  clearBtn.addEventListener('click', ()=>{ searchInput.value=''; doFetch() })

  const notify = document.getElementById('notify')
  function showMessage(msg, isError){
    if(!notify) return
    notify.style.color = isError ? 'crimson' : 'green'
    notify.innerText = msg
    setTimeout(()=>{ notify.innerText = '' }, 3500)
  }

  document.getElementById('add-form').addEventListener('submit', async (e)=>{
    e.preventDefault()
    const fd = new FormData(e.target)
    const obj = Object.fromEntries(fd.entries())
    obj.year = Number(obj.year)
    const submitBtn = e.target.querySelector('button[type=submit]')
    if(submitBtn) submitBtn.disabled = true
    try{
      const res = await fetch(api, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(obj)})
      const data = await res.json()
      if(res.status === 201){
        e.target.reset()
        showMessage('Vehicle added', false)
        // switch to search and refresh list
        tabSearch.click()
        fetchVehicles()
      } else {
        showMessage(data.message || data.error || 'Failed to add vehicle', true)
      }
    }catch(err){
      showMessage(err.message || 'Network error', true)
    }finally{
      if(submitBtn) submitBtn.disabled = false
    }
  })

  document.querySelector('#vehicles-table').addEventListener('click', async (e)=>{
    const id = e.target.dataset.id
    if(!id) return
    if(e.target.classList.contains('delete')){
      if(!confirm('Delete vehicle '+id+'?')) return
      await fetch(`${api}/${id}`, {method:'DELETE'})
      fetchVehicles()
    }
    if(e.target.classList.contains('edit')){
      const row = e.target.closest('tr')
      const cells = row.querySelectorAll('td')
      const newOwner = prompt('Owner name', cells[2].innerText)
      if(newOwner === null) return
      await fetch(`${api}/${id}`, {method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({owner_name: newOwner})})
      fetchVehicles()
    }
  })
})
