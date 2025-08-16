const options = {
  xdiv: 10,
  ydiv: 10,
  colors: {
    start: "#f00",
    goal: "#0f0",
    open: "#fff",
    blocked: "#000",
    searching: "#bbb",
    path: "#07f"
  }
}

const canvas = document.getElementById('target')
const ctx = canvas.getContext('2d')
const size = canvas.width // == canvas.height (assumed)

let Nx = options.xdiv ?? 10
let Ny = options.ydiv ?? 10
let scene = null
let adjList = null

let start = null
let goal = null

const getAvgColor = (k) => (scene[4*k-4] + scene[4*k-3] + scene[4*k-2])/3

const sceneUpload = document.getElementById('sceneUpload')
sceneUpload.addEventListener('change', (e) => {
  const img = new Image()
  img.src = URL.createObjectURL(e.target.files[0])
  img.onload = () => {
    const _canvas = document.createElement('canvas')
    _canvas.width = img.width
    _canvas.height = img.height
    const _ctx = _canvas.getContext('2d')
  
    _ctx.drawImage(img,0,0)
    const imgData = _ctx.getImageData(0,0,img.width,img.height).data

    Nx = img.width
    Ny = img.height
    start = null
    goal = null
    scene = imgData
    adjList = {}

    for (let k = 1; k <= Nx*Ny; k += 1) {
      if (getAvgColor(k) < 240) continue
    
      const [j,i] = toCoords(k)
    
      const neighbors = [
        [j+1,i],
        [j,i+1],
        [j-1,i],
        [j,i-1],
      ]
    
      adjList[k] = (
        neighbors
        .filter(([x,y]) => {
          return !(getAvgColor(toCell(x,y)) < 240) && x > 0 && x < Nx + 1 && y > 0 && y < Ny + 1
        })
        .map(([x,y]) => toCell(x,y))
      )
    }

    draw()
  }
})

const toCell = (x,y) => (x - 1) + Nx*(y - 1) + 1
const toCoords = (n) => [(n - 1) % Nx + 1, Math.floor((n - 1) / Nx) + 1]

function draw() {

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 1; i <= Ny; i += 1) {
    for (let j = 1; j <= Nx; j += 1) {

      const cell = toCell(j,i)

      if (getAvgColor(cell) < 240) {
        ctx.fillStyle = options.colors.blocked
      }
      else {
        ctx.fillStyle = options.colors.open
      }
      ctx.fillRect((j-1)*size/Nx,(i-1)*size/Ny,size/Nx,size/Ny)

    }
  }

  if (!!start) {
    ctx.fillStyle = options.colors.start
    const [x,y] = toCoords(start)
    ctx.fillRect((x-1)*size/Nx,(y-1)*size/Ny,size/Nx,size/Ny)
  }

  if (!!goal) {
    ctx.fillStyle = options.colors.goal
    const [x,y] = toCoords(goal)
    ctx.fillRect((x-1)*size/Nx,(y-1)*size/Ny,size/Nx,size/Ny)
  }

  // ctx.strokeStyle = "white"
  // for (let i = 1; i < Ny; i += 1) {
  //   ctx.beginPath()
  //   ctx.moveTo(0, i*size/Ny)
  //   ctx.lineTo(size, i*size/Ny)
  //   ctx.stroke()
  // }
  // for (let j = 1; j < Nx; j += 1) {
  //   ctx.beginPath()
  //   ctx.moveTo(j*size/Nx, 0)
  //   ctx.lineTo(j*size/Nx, size)
  //   ctx.stroke()
  // }
}

function setStart() {
  if (!scene) {
    alert('No scene provided')
    return
  }

  const controller = new AbortController()
  canvas.addEventListener('click', (e) => {
    e.preventDefault()

    const paddingX = Number(canvas.style.paddingLeft.split('px')[0])
    const paddingY = Number(canvas.style.paddingTop.split('px')[0])

    const mouseX = e.offsetX - paddingX
    const mouseY = e.offsetY - paddingY

    if (mouseX <= 0 || mouseY <= 0 || mouseX >= canvas.width || mouseY >= canvas.height) return

    const i = Math.trunc(mouseY/(size/Ny))
    const j = Math.trunc(mouseX/(size/Nx))

    start = toCell(j+1,i+1)
    draw()

    controller.abort()
  }, controller)
}
function setGoal() {
  if (!scene) {
    alert('No scene provided')
    return
  }

  const controller = new AbortController()
  canvas.addEventListener('click', (e) => {
    e.preventDefault()

    const paddingX = Number(canvas.style.paddingLeft.split('px')[0])
    const paddingY = Number(canvas.style.paddingTop.split('px')[0])

    const mouseX = e.offsetX - paddingX
    const mouseY = e.offsetY - paddingY

    if (mouseX <= 0 || mouseY <= 0 || mouseX >= canvas.width || mouseY >= canvas.height) return

    const i = Math.trunc(mouseY/(size/Ny))
    const j = Math.trunc(mouseX/(size/Nx))

    goal = toCell(j+1,i+1)
    draw()

    controller.abort()
  }, controller)
}
function run() {
  if (!scene) {
    alert('No scene provided')
    return
  }
  else if (!start) {
    alert('No start location provided')
    return
  }
  else if (!goal) {
    alert('No goal location provided')
    return
  }

  const algo = document.getElementById('algorithm').value
  const path = algorithms[algo].apply(this, [Nx, Ny, start, goal, adjList])
  path.then(res => {
    // for (let i = 1; i < res.length; i += 1) {
    //   const [x1,y1] = toCoords(res[i-1])
    //   const [x2,y2] = toCoords(res[i])

    //   ctx.strokeStyle = options.colors.path
    //   ctx.strokeWidth = 2
    //   ctx.beginPath()
    //   ctx.moveTo((x1 - 0.5)*size/Nx,(y1 - 0.5)*size/Ny)
    //   ctx.lineTo((x2 - 0.5)*size/Nx,(y2 - 0.5)*size/Ny)
    //   ctx.stroke()
    // }
    for (let k of res) {
      const [x,y] = toCoords(k)
  
      ctx.fillStyle = options.colors.path
      ctx.fillRect((x-0.75)*size/Nx,(y-0.75)*size/Ny,size/Nx*0.5,size/Ny*0.5)
    }

    if (res.length === 0) {
      alert('No path found')
    }
  })
}