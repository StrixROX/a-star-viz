const canvas = document.getElementById('target')
const ctx = canvas.getContext('2d')
const size = canvas.width // == canvas.height (assumed)

let Nx = 10
let Ny = 10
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
    const _ctx = _canvas.getContext('2d')
    _ctx.drawImage(img,0,0)
    const imgData = _ctx.getImageData(0,0,img.width,img.height).data
    console.log(imgData)

    Nx = img.width
    Ny = img.height
    start = null
    goal = null
    scene = imgData
    adjList = {}

    // for (let k = 1; k <= Nx*Ny; k += 1) {
    //   if (getAvgColor(k) < 255) continue
    
    //   const [j,i] = toCoords(k)

    //   const neighbors = [
    //     [j+1,i],
    //     [j,i+1],
    //     [j-1,i],
    //     [j,i-1],
    //   ]
    
    //   adjList[k] = (
    //     neighbors
    //     .filter(([x,y]) => {
    //       return !(getAvgColor(toCell(x,y)) < 255) && x > 0 && x < Nx + 1 && y > 0 && y < Ny + 1
    //     })
    //     .map(([x,y]) => toCell(x,y))
    //   )
    // }

    _canvas.remove()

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

      if (getAvgColor(cell+1) < 240) {
        ctx.fillStyle = '#000'
      }
      else {
        ctx.fillStyle = '#ddd'
      }
      ctx.fillRect((j-1)*size/Nx,(i-1)*size/Ny,size/Nx,size/Ny)

    }
  }
}