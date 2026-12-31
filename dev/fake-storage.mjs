const M=new Map();
export async function put(p,b,o){if(o.access!='private')throw Error('access');if(M.has(p)&&!o.allowOverwrite)throw Error('This blob already exists');M.set(p,Buffer.from(b));return{pathname:p}}
export async function get(p){const b=M.get(p);return b?{statusCode:200,stream:new Blob([b]).stream(),blob:{}}:null}
export async function del(ps){[ps].flat().forEach(p=>M.delete(p))}
