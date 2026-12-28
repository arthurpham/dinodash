import { DurableObject } from 'cloudflare:workers'

// A family has two independently versioned saves. Only ciphertext reaches storage.
export class Family extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.sql = ctx.storage.sql
    this.sql.exec('CREATE TABLE IF NOT EXISTS saves (kid INTEGER PRIMARY KEY, version TEXT, payload TEXT)')
  }
  sync(op) {
    const read = () => this.sql.exec('SELECT version,payload FROM saves ORDER BY kid').toArray()
    const rows = read()
    if (op.action === 'create' && !rows.length) {
      op.slots.forEach(({version,payload},i) => this.sql.exec('INSERT INTO saves VALUES(?,?,?)',i,version,payload))
    } else if (op.action === 'save' && rows[op.kid]?.version === op.base) {
      this.sql.exec('UPDATE saves SET version=?,payload=? WHERE kid=?',op.slot.version,op.slot.payload,op.kid)
    } else return rows
    return read()
  }
}

function valid(slot) {
  return typeof slot?.version==='string' && /^[a-f0-9]{32}$/.test(slot.version) &&
    typeof slot.payload==='string' && slot.payload.length<=32000 && /^[A-Za-z0-9+/]+=*$/.test(slot.payload)
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname !== '/api/sync') return new Response(null,{status:404})
    const token=request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
    if (!token || request.method!=='POST' || request.headers.get('Origin')!==url.origin ||
        request.headers.get('Content-Type')!=='application/json' || !(Number(request.headers.get('Content-Length')??Infinity)<66000))
      return new Response(null,{status:403})
    const op=await request.json().catch(()=>null)
    if (!(op?.action==='read' ||
         (op?.action==='create' && Array.isArray(op.slots) && op.slots.length===2 && op.slots.every(valid)) ||
         (op?.action==='save' && [0,1].includes(op.kid) && valid(op.slot) && typeof op.base==='string')))
      return new Response(null,{status:400})
    const rows=await env.FAMILIES.getByName(token).sync(op)
    return Response.json(rows,{headers:{'Cache-Control':'no-store'}})
  }
}
