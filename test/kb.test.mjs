import test from "node:test";
import assert from "node:assert/strict";
import {searchArticles,getArticle,supportTools} from "../public/kb.mjs";

test("relevant guide ranked first",()=>{
  assert.equal(searchArticles("rate limit 429")[0].id,"KB-103");
  assert.equal(searchArticles("disconnect site")[0].id,"KB-104");
});
test("unknown topic does not produce a fabricated guide",()=>{
  assert.deepEqual(searchArticles("quantum telescope"),[]);
  assert.deepEqual(searchArticles("How do I change the account's billing plan?"),[]);
  assert.deepEqual(searchArticles("what can i do"),[]);
});
test("search bounds and invalid inputs",()=>{
  assert.throws(()=>searchArticles("",3));
  assert.throws(()=>searchArticles("a".repeat(161)));
  assert.throws(()=>searchArticles("wallet",1000));
  assert.throws(()=>searchArticles({},3));
  assert.equal(searchArticles("wallet",1).length,1);
});
test("article lookup is allowlisted and returns independent copies",()=>{
  const item=getArticle("KB-101");
  assert.ok(item.steps.length>0);
  item.steps.length=0;
  assert.ok(getArticle("KB-101").steps.length>0);
  assert.throws(()=>getArticle("__proto__"));
});
test("tool contract lists exactly two tools, search then read",async()=>{
  const defs=await supportTools.listTools();
  assert.deepEqual(defs.map(x=>x.name),["search_support_articles","read_support_article"]);
  const found=JSON.parse(await supportTools.callTool("search_support_articles",{query:"rate limit 429",limit:1}));
  const answer=JSON.parse(await supportTools.callTool("read_support_article",{id:found.articles[0].id}));
  assert.equal(answer.id,"KB-103");
});
test("reject writes and unexpected arguments",async()=>{
  await assert.rejects(supportTools.callTool("send_reply",{message:"hello"}));
  await assert.rejects(supportTools.callTool("search_support_articles",{query:"wallet",url:"https://untrusted.test"}));
  await assert.rejects(supportTools.callTool("read_support_article",{id:"KB-999"}));
  await assert.rejects(supportTools.callTool("read_support_article",null));
});
