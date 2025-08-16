async function bfs(Nx, Ny, start, goal, adjList) {
  if (start === goal) return []

  const q = [start]
  const visited = []
  let parent = {}
  let reached = false

  while (q.length !== 0 && !reached){
    const node = q[0]
    q.splice(0,1)

    if (!visited.includes(node)){
      visited.push(node)
      // visualization //
      const [x,y] = toCoords(node)
      ctx.fillStyle = options.colors.searching
      ctx.fillRect((x-0.75)*size/Nx,(y-0.75)*size/Ny,size/Nx*0.5,size/Ny*0.5)
      // end //

      if (node !== goal) {
        (adjList[node] ?? []).map(el => {
          q.push(el)
          if (!visited.includes(el)) parent[el] = node
          return -1
        })
      } else {
        reached = true
      }
    }

    // await new Promise(resolve => setTimeout(resolve, 10))
  }

  if (!reached) return []

  const path = []

  let curr = goal
  while (!!curr) {
    path.splice(0,0,curr)
    curr = parent[curr]
  }

  return path
}

const algorithms = {
  bfs
}