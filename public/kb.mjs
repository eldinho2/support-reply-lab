// Synthetic product documentation. No customer records or external writes.
export const ARTICLES = Object.freeze([
  {id:"KB-101", title:"AI Wallet connection",category:"Getting started",tags:["wallet","connect","extension","approve","connection"],summary:"Connect a visitor-owned AI account before starting a conversation.",steps:["Open the AI Wallet extension or TensorPass app.","Select an AI provider account already connected to your wallet.","Approve the site's connection request. If the request was declined, start again from the connect control."],escalate:"If approval keeps failing, collect browser, extension version and the visible error code; never request a password or provider token."},
  {id:"KB-102", title:"Missing wallet or unsupported browser",category:"Getting started",tags:["wallet","missing","browser","install","extension"],summary:"Use a supported desktop browser or the official mobile app.",steps:["Confirm the browser supports AI Wallet or use the TensorPass app on mobile.","Install from the official store if necessary.","Return to the site and use its connect control."],escalate:"If the wallet is installed but not detected, provide the browser and wallet version to support."},
  {id:"KB-103", title:"Rate limit or temporary provider failure",category:"Troubleshooting",tags:["rate","limit","429","retry","provider","error","quota"],summary:"Rate limits and temporary service failures can prevent a reply.",steps:["Read the error text and distinguish an account limit from a temporary service problem.","Wait for any Retry-After interval shown, then retry once.","Check your provider account's available usage before switching providers."],escalate:"If the issue remains, share the timestamp and non-sensitive error text with support."},
  {id:"KB-104", title:"Disconnect a site safely",category:"Privacy",tags:["disconnect","revoke","privacy","access","wallet"],summary:"Remove a site's authorization without sharing your account credentials.",steps:["Use the site's disconnect control or remove the site's authorization in your wallet.","Reopen the site to verify it asks for approval again."],escalate:"If a revoked site appears connected, stop sending requests and contact wallet support."},
  {id:"KB-105", title:"Tool answers are missing or outdated",category:"Troubleshooting",tags:["tools","mcp","missing","outdated","result","search"],summary:"Site tool data comes from the site, not from the AI account.",steps:["Check whether the same information is visible in the site's normal interface.","Retry the question using a precise title or identifier.","If the website data is stale or missing, escalate to the site's owner."],escalate:"Provide the tool name, a sanitized query and the visible error; do not copy private customer data."}
]);
const normalize = value => value.normalize("NFKD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const stop=new Set(["a","an","the","i","my","is","it","and","to","for","what","how","do","can","of","with","why","in","on","me","does","not","have","has","please","site"]);
export function searchArticles(query,limit=3){
  if(typeof query!=="string" || query.trim().length<2 || query.length>160) throw Error("Query must contain 2–160 characters.");
  if(!Number.isInteger(limit)||limit<1||limit>5) throw Error("Limit must be an integer from 1 to 5.");
  const tokens=[...new Set(normalize(query).split(" ").filter(w=>w.length>1&&!stop.has(w)))];
  if(!tokens.length)return [];
  return ARTICLES.map(a=>{
    const tags=normalize(a.tags.join(" ")).split(" "), title=normalize(a.title).split(" "), body=normalize([a.summary,...a.steps].join(" ")).split(" ");
    const relevance=tokens.reduce((sum,t)=>sum+(tags.includes(t)?4:0)+(title.includes(t)?3:0),0);
    const score=relevance ? relevance+tokens.reduce((sum,t)=>sum+(body.includes(t)?1:0),0) : 0;
    return {article:a,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.article.id.localeCompare(b.article.id)).slice(0,limit).map(({article:a})=>({id:a.id,title:a.title,category:a.category,summary:a.summary}));
}
export function getArticle(id){
  if(typeof id!=="string" || !/^KB-10[1-5]$/.test(id)) throw Error("Unknown article ID.");
  const result=ARTICLES.find(a=>a.id===id);
  if(!result)throw Error("Unknown article ID.");
  return structuredClone(result);
}
const definitions=[
  {name:"search_support_articles",description:"Find matching fictional product support articles using keywords. Use before answering any product question.",inputSchema:{type:"object",properties:{query:{type:"string",minLength:2,maxLength:160},limit:{type:"integer",minimum:1,maximum:5}},required:["query"],additionalProperties:false}},
  {name:"read_support_article",description:"Read complete troubleshooting steps and escalation advice for a known KB ID returned by search.",inputSchema:{type:"object",properties:{id:{type:"string",pattern:"^KB-10[1-5]$"}},required:["id"],additionalProperties:false}}
];
function validateArgs(args,allowed){
  if(!args||typeof args!=="object"||Array.isArray(args)||Object.keys(args).some(key=>!allowed.includes(key))) throw Error("Invalid tool arguments.");
}
export const supportTools={
  async listTools(){return structuredClone(definitions)},
  async callTool(name,args){
    switch(name){
      case "search_support_articles":
        validateArgs(args,["query","limit"]);return JSON.stringify({articles:searchArticles(args.query,args.limit??3)});
      case "read_support_article":
        validateArgs(args,["id"]);return JSON.stringify(getArticle(args.id));
      default:throw Error("Unknown tool.");
    }
  }
};
