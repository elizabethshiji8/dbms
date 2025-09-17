const api = '/api/vehicles'
document.addEventListener('DOMContentLoaded', ()=>{
  const form = document.getElementById('add-form')
  const back = document.getElementById('back')
  const notify = document.getElementById('notify')

  back.addEventListener('click', ()=> location.href='/')

  const logoutBtn = document.getElementById('logoutBtn')
  if(logoutBtn){
    logoutBtn.addEventListener('click', async ()=>{
      await fetch('/api/logout', {method:'POST'});
      location.href = '/login'
    })
  }

  form.addEventListener('submit', async (e)=>{
    e.preventDefault()
    const fd = new FormData(e.target)
    const obj = Object.fromEntries(fd.entries())
    obj.year = Number(obj.year)
  const res = await fetch(api, {method:'POST', headers:{'Content-Type':'application/json'}, credentials: 'same-origin', body: JSON.stringify(obj)})
    const data = await res.json()
    if(res.status === 201){
      notify.style.color='green'
      notify.innerText = 'Added. Redirecting to search...'
      // redirect to search page and pre-populate query with the registration number
      const reg = encodeURIComponent(obj.registration_number || '')
      setTimeout(()=> location.href=`/search?q=${reg}`, 600)
    } else {
      notify.style.color='crimson'
      notify.innerText = data.message || data.error || 'Failed'
    }
  })
})
