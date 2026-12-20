import test from "node:test";
import assert from "node:assert/strict";
import {searchProducts} from "../src/utils/searchProducts.js";
const catalogue=[
 {id:1,title:"Spring jacket",description:"Comfortable wearing",category:"clothing"},
 {id:2,title:"Gold jewellery",description:"An engagement ring",category:"jewellery"},
 {id:3,title:"Gold ring",description:"Wedding gift",category:"jewellery"},
 {id:4,title:"Earrings",description:"Silver earrings",category:"jewellery"},
 {id:5,title:"Silver rings",description:"Silver",category:"jewellery"}
];
const ids=(query)=>searchProducts(catalogue,query).map(p=>p.id);
test("whole words and plurals, ranked by title",()=>assert.deepEqual(ids("Ring"),[3,5,2]));
test("plural query and case insensitive",()=>assert.deepEqual(ids("RINGS"),[3,5,2]));
test("multi-word searches require all terms",()=>assert.deepEqual(ids("gold ring"),[3,2]));
test("matching category spelling",()=>assert.deepEqual(ids("jewelry"),[2,3,4,5]));
test("empty search and no results",()=>{assert.deepEqual(ids(""),[1,2,3,4,5]);assert.deepEqual(ids("television"),[]);});
